require("./instrumentation");
const express = require("express");
const { Pool } = require("pg");
const Redis = require("ioredis");
const logger = require("./logger");
const validator = require("validator"); // Needs install

const app = express();
app.use(express.json());

// 🔹 DB Optimization: Connection Pooling
const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "urlshortener",
  password: process.env.DB_PASSWORD || "password",
  port: 5432,
  max: 20, // Max connections in the pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

const redis = new Redis({
  host: process.env.REDIS_HOST || "localhost",
  port: 6379,
});

const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function encodeBase62(num) {
  let str = "";
  while (num > 0) {
    str = chars[num % 62] + str;
    num = Math.floor(num / 62);
  }
  return str || "0";
}

// ✂️ 5️⃣ Create Short URL (Stateless & Secure)
app.post("/shorten", async (req, res) => {
  const { url } = req.body;

  // 🔐 7️⃣ Security: Validate URL input
  if (!url || !validator.isURL(url, { require_protocol: true })) {
    logger.warn(`Invalid URL attempt: ${url}`);
    return res.status(400).json({ error: "Please provide a valid URL starting with http:// or https://" });
  }

  // Prevent malicious/too long URLs (DoS protection)
  if (url.length > 2048) {
    return res.status(400).json({ error: "URL too long" });
  }

  try {
    const result = await pool.query(
      "INSERT INTO urls (long_url, short_code) VALUES ($1, '') RETURNING id",
      [url]
    );

    const id = parseInt(result.rows[0].id);
    const shortCode = encodeBase62(id);

    await pool.query(
      "UPDATE urls SET short_code = $1 WHERE id = $2",
      [shortCode, id]
    );

    logger.info(`URL Shortened: ${url} -> ${shortCode}`);
    res.json({ shortUrl: `http://localhost/${shortCode}` });
  } catch (err) {
    logger.error(`Database Error: ${err.message}`);
    res.status(500).send("Internal Server Error");
  }
});

// 🔁 6️⃣ Redirect API
app.get("/:code", async (req, res) => {
  const { code } = req.params;

  // Basic sanitation
  const sanitizedCode = validator.escape(code);

  try {
    const cached = await redis.get(sanitizedCode);
    if (cached) {
      logger.info(`Cache HIT: ${sanitizedCode}`);
      return res.redirect(cached);
    }

    const result = await pool.query(
      "SELECT long_url FROM urls WHERE short_code = $1",
      [sanitizedCode]
    );

    if (result.rows.length === 0) {
      logger.warn(`Short code Not Found: ${sanitizedCode}`);
      return res.status(404).send("Not found");
    }

    const longUrl = result.rows[0].long_url;
    await redis.set(sanitizedCode, longUrl, "EX", 60);

    logger.info(`Cache MISS: ${sanitizedCode}. Redirecting...`);
    res.redirect(longUrl);
  } catch (err) {
    logger.error(`Redirect Error: ${err.message}`);
    res.status(500).send("Internal Server Error");
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => logger.info(`Server running on port ${PORT}`));
