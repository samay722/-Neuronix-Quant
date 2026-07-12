<div align="center">
  
# 🧠 Neuronix Quant

**The AI-Powered Institutional Investment Operating System**

<!-- Badges Section -->
<p align="center">
  <a href="https://github.com/samay722/Neurnonix-Quant/actions">
    <img src="https://img.shields.io/github/actions/workflow/status/samay722/Neurnonix-Quant/ci-cd.yml?style=for-the-badge&logo=github" alt="Build Status">
  </a>
  <a href="https://www.docker.com/">
    <img src="https://img.shields.io/badge/docker-ready-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker">
  </a>
  <a href="https://fastapi.tiangolo.com">
    <img src="https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi" alt="FastAPI">
  </a>
  <a href="https://nextjs.org/">
    <img src="https://img.shields.io/badge/Next.js-black?style=for-the-badge&logo=next.js" alt="Next.js">
  </a>
  <a href="https://tailwindcss.com/">
    <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS">
  </a>
  <a href="https://www.python.org/">
    <img src="https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python">
  </a>
  <a href="https://nodejs.org/">
    <img src="https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js">
  </a>
  <a href="https://github.com/samay722/Neurnonix-Quant/blob/main/LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge" alt="License">
  </a>
</p>

**Neuronix Quant** is a state-of-the-art quantitative research platform designed to bring **Bloomberg-terminal-grade analytics** and **autonomous multi-agent AI workflows** to retail and professional investors. Built with a stunning dark-mode UI, it merges real-time market data with advanced LLM analysis (powered by Groq/Llama-3) to surface insights in milliseconds.

</div>

---

## 📑 Table of Contents

- [🌟 Core Modules](#-core-modules)
  - [Real-Time Market Intelligence](#-1-real-time-market-intelligence)
  - [Advanced AI Agents](#-2-advanced-ai-agents)
- [🏗 System Architecture](#-system-architecture)
- [📚 Technical Documentation](#-technical-documentation)
- [🚀 Quick Start Guide](#-quick-start-guide)
  - [Requirements](#1-requirements)
  - [Environment Setup](#2-environment-setup)
  - [Run Locally (Native)](#3-run-locally-native)
- [🛡 Security & Enterprise Features](#-security--enterprise-features)

---

## 🌟 Core Modules

### 📡 1. Real-Time Market Intelligence
- **Global Market Heatmap:** Live SVG bubble map tracking 20+ international indices and top gainers/losers.
- **Unusual Options Flow:** Real-time tracking of massive institutional block trades, sweeps, and dark pool activity.
- **AI Earnings Calendar:** Volatility modeling that predicts expected moves and beat/miss probabilities using forward EPS.
- **Live Macro Dashboard:** Live streaming of Treasury Yields, DXY (Dollar Index), VIX, Gold, and Crude Oil.
- **Institutional Feeds:** Built-in streaming views for Bloomberg, CNBC, and Sky News.

### 🤖 2. Advanced AI Agents
- **Multi-Agent War Room:** Enter a ticker to trigger a simulated institutional investment committee. Independent Llama-3 agents debate the Bull vs. Bear thesis before a "CIO Judge" delivers a final verdict and confidence score.
- **Portfolio Digital Twin:** Subject your live portfolio to extreme macroeconomic stress tests (e.g., "Fed Rate Hike", "Recession") to measure maximum drawdowns and identify required hedges.
- **Portfolio Copilot:** A conversational AI assistant that understands your exact holdings, risk tolerance, and exposure, acting as your personal quantitative analyst.
- **Event Impact Engine:** Predicts forward-looking market reactions to critical upcoming events like CPI prints, FOMC meetings, and Non-Farm Payrolls.

---

## 🏗 System Architecture

Neuronix is built for speed, scale, and rate-limit resilience. 

- **Frontend:** Next.js 15 (App Router), Tailwind CSS v4, Framer Motion for micro-animations, and Lucide Icons.
- **Backend:** FastAPI (Python) with SQLAlchemy.
- **Load Reduction Engine:** Features an intelligent in-memory TTL caching layer and **Multi-Key Groq API Rotation** to seamlessly distribute requests across multiple API keys, bypassing strict TPM/RPM rate limits.
- **Data Sources:** yfinance, Polygon.io (optional), Financial Modeling Prep.

<details>
<summary><b>📂 View Directory Structure</b></summary>

```text
neuronix-quant/
├── apps/
│   ├── api/                    # FastAPI Backend
│   │   ├── app/
│   │   │   ├── agents/         # Autonomous AI logic
│   │   │   ├── api/            # REST API Routes
│   │   │   ├── core/           # Security, Caching, and Groq proxy
│   │   │   ├── db/             # PostgreSQL schemas
│   │   │   ├── models/         # SQLAlchemy ORM
│   │   │   └── services/       # Core business logic
│   │   └── main.py
│   │
│   └── apps/
│       └── dashboard/          # Next.js Frontend
│           ├── src/
│           │   ├── app/        # App Router Pages
│           │   ├── components/ # Reusable UI, Global Market Globe, etc.
│           │   ├── context/    # React Context (WebSockets)
│           │   └── lib/        # API and utility functions
│           └── tailwind.config.js
├── docs/                       # Architecture & API References
└── docker-compose.yml          # Production deployment orchestration
```
</details>

---

## 📚 Technical Documentation

Detailed documentation is available in the `docs/` directory:

1. **[Architecture Overview](docs/ARCHITECTURE.md)** - System design, tech stack, and data flow.
2. **[Deployment Guide](docs/DEPLOYMENT.md)** - How to deploy locally via Docker or in production using CI/CD.
3. **[API Reference](docs/API_REFERENCE.md)** - Comprehensive guide to the FastAPI endpoints.

---

## 🚀 Quick Start Guide

### 1. Requirements
- Node.js 20+ (for local frontend dev)
- Python 3.11+ (for local backend dev)
- Docker & Docker Compose (optional, for containerized deployment)

### 2. Environment Setup

Clone the repository and set up your environment variables:
```bash
git clone https://github.com/samay722/Neurnonix-Quant.git
cd Neurnonix-Quant

# Copy the example environment file and add your API keys:
cp .env.example .env
# Edit .env to add:
# GROQ_API_KEY=your_key_here
# NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 3. Run Locally (Native)

**Start the Backend (FastAPI):**
```bash
cd apps/api
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Start the Frontend (Next.js):**
```bash
cd apps/apps/dashboard
npm install
npm run dev
```

Visit **http://localhost:3000** to access the dashboard.
API docs are available at **http://localhost:8000/docs**.

---

## 🛡 Security & Enterprise Features

- **Stateless Architecture:** JWT-based authentication combined with Google OAuth2 allows infinite horizontal scaling.
- **Smart Memoization:** 90% reduction in external API calls via strategic TTL caching layers on expensive endpoints.
- **Automated CI/CD:** Ready for deployment with GitHub Actions pipelines including vulnerability scanning.

---
<div align="center">
  <i>Built for the future of quantitative analysis by Samay.</i>
</div>