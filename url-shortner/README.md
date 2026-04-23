# 🔗 Scalable URL Shortener System

A high-performance, production-grade URL shortening service designed for **high read throughput, low latency, and horizontal scalability**. Built with a modern microservices stack featuring multi-layer caching, rate limiting, and full observability.

---

## 📐 System Architecture

```mermaid
graph TD
    Client[User Client] -->|HTTP Requests| Nginx{Nginx Load Balancer}
    
    subgraph "Traffic Management"
    Nginx -->|Rate Limiting| Nginx
    Nginx -->|Round Robin| AppPool[Node.js Instance Pool]
    end

    subgraph "Backend Instances (Stateless)"
    AppPool --> App1[App Instance 1]
    AppPool --> App2[App Instance 2]
    AppPool --> AppN[App Instance 6]
    end

    subgraph "Data Layer"
    App1 & App2 & AppN -->|Cache Check / Set| Redis[(Redis Cache)]
    App1 & App2 & AppN -->|Slow Path Lookup| Postgres[(PostgreSQL DB)]
    Postgres -->|B-Tree Index| SC[short_code]
    end

    subgraph "Observability Stack"
    App1 & App2 & AppN -->|OTel Metrics| Prom[Prometheus]
    Prom -->|Data Source| Grafana[Grafana Dashboards]
    end
```

---

## 🚀 Key Features

*   **✂️ Shorten URL**: Converts long URLs into unique **Base62** encoded short codes.
*   **🔁 Fast Redirects**: High-speed redirection using a **Cache-Aside** pattern.
*   **⚖️ Horizontal Scaling**: Stateless backend instances served by an Nginx load balancer.
*   **🛡️ Security & Protection**: 
    *   Nginx-level **Rate Limiting** (5 req/sec for redirects, 1 req/sec for creation).
    *   **URL Validation** & Input Sanitization.
*   **🧠 Intelligent Caching**: Redis integration with TTL for hot-path optimization.
*   **🪵 Production Logging**: Structured telemetry using Winston logger.
*   **📊 Full Observability**: Built-in OpenTelemetry instrumentation with Prometheus & Grafana.

---

## ⚙️ Tech Stack

| Component | Technology | Role |
| :--- | :--- | :--- |
| **Backend** | Node.js (Express) | Business Logic & API |
| **Database** | PostgreSQL 15 | Persistent Storage |
| **Caching** | Redis 7 | Hot-path Storage |
| **Load Balancer** | Nginx | Reverse Proxy & Traffic Control |
| **Monitoring** | Prometheus | Metrics Collection |
| **Visualization** | Grafana | Performance Dashboards |
| **Observability** | OpenTelemetry | Distributed Instrumentation |

---

## 🔄 Core Logic: Base62 Encoding

Instead of random strings, we use a deterministic **Base62** algorithm mapped to the Database's auto-incrementing `BIGINT` ID. This ensures:
1.  **Compactness**: Very short links even for billions of records.
2.  **No Collisions**: Database IDs are unique, so codes are unique.
3.  **Speed**: Extremely fast conversion without multiple DB lookups.

---

## 🚦 Getting Started

### Prerequisites
*   Docker & Docker Compose
*   WSL2 (if on Windows)

### Running the Stack
```bash
docker compose up -d --build
```

### Accessing Services
*   **URL Shortener**: `http://localhost/`
*   **Prometheus**: `http://localhost:9090`
*   **Grafana**: `http://localhost:3100` (User: `admin` / Pass: `admin`)

---

## 📈 Scalability Table

| Bottleneck | Our Solution |
| :--- | :--- |
| **High Read Volume** | Redis Cache + Indexed Postgres Lookups |
| **High Write Volume** | Connection Pooling (max: 20) |
| **Traffic Spikes** | Horizontal Scaling via Docker Replicas |
| **Abuse / Botnet** | Nginx `api_limit` & `shorten_limit` Zones |

---

## 🧠 Design Principles
*   **Statelessness**: Every app instance can handle any request.
*   **Failover**: Nginx automatically skips unhealthy backend containers.
*   **Monitoring First**: Instrumentation is active from the first line of code.

---

## 🎤 Interview / Revision Script

### 🧠 1. Problem Statement
“I’ll design a URL shortener that converts long URLs into short, unique links and redirects users efficiently. The system should be highly available, low latency, and able to handle a large number of read requests.”

### 📌 2. Requirements
**Functional:**
* Shorten a long URL
* Redirect using short URL

**Non-functional:**
* Low latency (fast redirects)
* High availability
* Scalable (read-heavy system)

### 📐 3. High-Level Design
“At a high level, the system consists of a CDN, load balancer, application servers, cache, and database.”

**Flow:** Client → CDN → Load Balancer → App Servers → Redis → Database

### ⚙️ 4. Core Components
**CDN (Edge Cache):** Caches popular URLs near users; reduces latency and backend load.  
**Load Balancer:** Distributes traffic across multiple servers; handles SSL termination and rate limiting.  
**Application Servers:** Stateless Node.js services handling creation and redirection.  
**Redis Cache:** Stores frequently accessed mappings to reduce database reads.  
**Database (PostgreSQL):** Persistent `short_code` → `long_url` mapping; indexed on `short_code`.

### 🔄 5. Core Flows
**URL Shortening Flow:** 
1. Client sends URL -> 2. Server generates unique ID -> 3. Convert ID to Base62 -> 4. Store in DB -> 5. Return short URL.

**Redirect Flow (critical path):** 
1. Client hits URL -> 2. Check Redis (if hit, return) -> 3. Else query DB -> 4. Cache in Redis -> 5. Redirect user (302).

### ⚡ 6. Key Design Decisions
* System is **read-heavy**, so caching is critical.
* Use **multi-layer caching** (Redis + potential CDN).
* Keep servers **stateless** for easy scaling.
* Use **Base62 encoding** for compact short URLs.

### 📈 7. Scaling Strategy
* **Horizontal scaling**: add more app servers behind Nginx.
* **Database scaling**: Read replicas for heavy traffic.
* **Caching**: Redis reduces DB load significantly.

### 🚨 8. Bottlenecks & Solutions
* **DB overload** → use Redis + replicas.
* **Hot URLs** → cache at edge/cache level.
* **Cache miss storm** → TTL tuning.
* **ID generation bottleneck** → use distributed ID generators (e.g., Snowflake).

### 🔐 9. Security & Reliability
* Rate limiting (Nginx) to prevent abuse.
* Input validation for URLs.
* Stateless services for high availability.

### 🧠 10. Conclusion
“This design ensures low latency and high scalability by using layered caching, stateless services, and optimized database access. It handles read-heavy traffic efficiently and can scale horizontally as demand grows.”
