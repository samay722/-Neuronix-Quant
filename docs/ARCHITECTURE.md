# 🏗 Neuronix Quant Architecture

Neuronix Quant is a full-stack, AI-powered quantitative research platform. It leverages a modern microservices-style architecture deployed via Docker. 

## High-Level Diagram

```mermaid
graph TD
    User([User / Browser])
    NGINX[NGINX Reverse Proxy]
    
    subgraph Frontend
        Dashboard[Next.js Dashboard Port 3000]
    end
    
    subgraph Backend
        API[FastAPI Backend Port 8000]
        CeleryWorker[Celery Worker Background Jobs]
        CeleryBeat[Celery Beat Scheduler]
    end
    
    subgraph Data & State
        Postgres[(PostgreSQL Relational Data)]
        Redis[(Redis Cache & Broker)]
        Chroma[(ChromaDB Vector Store)]
    end
    
    subgraph AI & External
        Groq[Groq LLM LLaMA 3]
        YFinance[Yahoo Finance Data]
    end

    User -->|HTTPS/WSS| NGINX
    NGINX -->|Route /api & /ws| API
    NGINX -->|Route /| Dashboard
    
    Dashboard -->|API Calls| API
    
    API --> Postgres
    API --> Redis
    API --> Chroma
    API --> Groq
    API --> YFinance
    
    CeleryWorker --> Redis
    CeleryWorker --> Postgres
    CeleryWorker --> YFinance
    CeleryBeat --> Redis
```

## Component Breakdown

### 1. Frontend: Next.js Dashboard
- **Framework:** Next.js (App Router), React, TailwindCSS.
- **Role:** Delivers a high-density, Bloomberg-terminal-like user interface.
- **State Management:** React Hooks, local storage for tokens.
- **Real-time:** Uses WebSockets for live market data streaming (e.g., Options flow).

### 2. Backend: FastAPI (Python)
- **Framework:** FastAPI running on Gunicorn with Uvicorn workers.
- **Role:** Handles all business logic, AI orchestration, PDF generation, and database interactions.
- **Database ORM:** SQLAlchemy (Async).
- **AI Integration:** Uses `groq` SDK for fast, cheap inference with LLaMA 3 models.

### 3. Background Processing: Celery
- **Broker:** Redis.
- **Workers:** Executes heavy, long-running tasks asynchronously (e.g., mass scraping, model training, scheduled portfolio rebalancing).
- **Beat:** Schedules recurring tasks like morning market briefings or end-of-day portfolio updates.

### 4. Databases
- **PostgreSQL:** Stores user accounts, portfolio snapshots, transaction history, and system settings.
- **Redis:** Serves as the Celery message broker and in-memory cache for fast data retrieval (e.g., caching heavy Yahoo Finance queries).
- **ChromaDB:** A vector database used for Retrieval-Augmented Generation (RAG). Stores SEC filings and company reports as embeddings so the AI Copilot can search them semantically.

### 5. Infrastructure & Deployment
- **Docker Compose:** All services are orchestrated via a single `docker-compose.yml` file.
- **NGINX:** Acts as the gateway, handling rate limiting, WebSocket proxying, and static asset caching.
- **Monitoring:** Prometheus scrapes metrics from the API and Host, which Grafana visualizes in real-time dashboards.
