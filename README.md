# 🚀 System Design Repository

This repository contains my hands-on implementations of real-world system design problems.  
Each project focuses on **scalability, reliability, and production-level architecture** — not just theory.

---

## 📌 Projects

### 1. 🔗 URL Shortener

A scalable URL shortening service (like Bitly) that converts long URLs into short, shareable links.

#### ✨ Features
- Generate unique short URLs
- Redirect to original URLs
- High read throughput optimized
- Collision handling
- Scalable ID generation
- Fault-tolerant design

---

## 🏗️ Architecture Overview

Client
↓
Load Balancer
↓
Application Servers
↓
Cache (Redis)
↓
Database (PostgreSQL)

## ⚙️ Tech Stack

- **Backend:** Node.js, Express
- **Database:** PostgreSQL
- **Cache:** Redis
- **ORM:** Prisma
- **Deployment:** (Add yours if deployed)

---

## 🔑 Key Design Decisions

### 1. ID Generation Strategy
- Used **Base62 encoding** for generating short URLs
- Ensures compact, URL-friendly IDs

### 2. Database Schema
- Table: `urls`
  - `id` (primary key)
  - `short_code`
  - `long_url`
  - `created_at`

### 3. Caching Strategy
- Frequently accessed URLs cached in Redis
- Reduces database load significantly

### 4. Read vs Write Optimization
- System is **read-heavy**
- Optimized for fast redirection using caching

---

## 🔄 Request Flow

### URL Creation

Client → API → Generate ID → Store in DB → Return short URL


### Redirection

Client → Short URL → Cache lookup
→ (hit) return long URL
→ (miss) DB lookup → Cache → Redirect


---

## 📈 Scalability Considerations

- Horizontal scaling of application servers
- Database indexing on `short_code`
- Redis for caching hot URLs
- CDN support (future enhancement)

---

## ⚠️ Trade-offs

- **Consistency vs Availability**
  - Prioritized availability (eventual consistency acceptable)

- **Cache Invalidation**
  - TTL-based eviction used

- **ID Generation**
  - Centralized vs distributed trade-off considered

---

## 🔮 Future Improvements

- Rate limiting (prevent abuse)
- Analytics (click tracking)
- Custom aliases
- Expiring URLs
- Distributed ID generation (Snowflake)
- Multi-region deployment

---

## 📚 What I'm Learning

This repo is part of my journey to master:
- Distributed Systems
- Backend Engineering
- High-scale architecture
- Real-world trade-offs

---

## 🤝 Contributing

This is a personal learning repository, but suggestions and improvements are always welcome!

---

## ⭐ Next Systems Coming

- News Feed System
- Rate Limiter
- Ride Matching System (Uber)
- Search System (Elasticsearch)
