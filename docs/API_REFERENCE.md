# 📡 API Reference

Neuronix Quant exposes a RESTful API powered by FastAPI.

> All endpoints are documented dynamically via Swagger UI. Once deployed, visit `/docs` on the API server for interactive testing.

## Core Services

### AI Deep Features (Phase 2 & 3)

#### 1. Portfolio Digital Twin
- **Endpoint:** `POST /portfolio-twin/stress-test`
- **Description:** Runs a macro stress test on an existing portfolio.
- **Payload:**
  ```json
  {
    "portfolio_id": "uuid",
    "scenario": "recession" // e.g., "recession", "tech_crash", "interest_rate_hike"
  }
  ```
- **Returns:** Estimated drawdowns, hedge suggestions, and narrative analysis.

#### 2. Portfolio Copilot
- **Endpoint:** `POST /portfolio-copilot/ask`
- **Description:** Ask conversational questions about your specific portfolio allocations.
- **Payload:**
  ```json
  {
    "portfolio_id": "uuid",
    "query": "Am I overexposed to AI?"
  }
  ```
- **Returns:** Contextual AI response analyzing holdings.

#### 3. Autonomous Research Agent
- **Endpoint:** `POST /research-agent/research`
- **Description:** Conducts deep, multi-ticker analysis based on natural language prompts.
- **Payload:**
  ```json
  {
    "prompt": "Research all Indian AI and Semiconductor companies."
  }
  ```
- **Returns:** Structured markdown report, extracted tickers, and comparative data.

#### 4. Event Impact Engine
- **Endpoint:** `GET /events/calendar`
- **Description:** Fetches upcoming macro events and AI analysis of their expected market impact.

#### 5. Institutional PDF Reports
- **Endpoint:** `GET /reports/{symbol}/pdf`
- **Description:** Generates a real-time, dark-themed PDF research report for a specific ticker.
- **Returns:** `application/pdf` binary stream.

---

### Core Data Services (Phase 1)

#### 1. AI Market Radar
- **Endpoint:** `GET /radar/briefing`
- **Description:** Fetches the daily pre-market briefing, top movers, and sector rotation analysis.

#### 2. Macro Dashboard
- **Endpoint:** `GET /macro/indicators`
- **Description:** Returns real-time Treasury Yields, VIX, DXY, and macroeconomic indicators.

#### 3. Options Flow
- **Endpoint:** `GET /options/flow`
- **Description:** Streams recent unusual options activity (sweeps, blocks).

#### 4. Earnings Calendar
- **Endpoint:** `GET /earnings/calendar`
- **Description:** Lists upcoming earnings reports with AI beat/miss probability estimations.

---

### Authentication

- **Endpoint:** `POST /auth/login`
- **Description:** Issues JWT tokens.
- **Auth Scheme:** Bearer Token. Include `Authorization: Bearer <token>` in the headers for protected routes.
