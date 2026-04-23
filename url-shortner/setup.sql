CREATE TABLE IF NOT EXISTS urls (
    id BIGSERIAL PRIMARY KEY,
    short_code VARCHAR(10) UNIQUE NOT NULL,
    long_url TEXT NOT NULL
);

-- Optimization: Fast lookup for short codes
CREATE INDEX IF NOT EXISTS idx_short_code ON urls(short_code);
