# 🛡️ ATIG — Automated Threat Intelligence Gateway

A full-stack cybersecurity automation platform that detects bots in real time, scores threat signals, rate-limits abusive IPs, and visualizes live traffic — fully containerized with Docker Compose.

---

## Architecture
```
Browser (bot-detect.js)
    ↓  17 fingerprint checks
Gateway (Node.js + Express)
    ├── Rate Limiter (Redis)     → block after 30 req/min
    ├── Risk Scorer              → weighted flag scoring 0–100
    └── Persistence (PostgreSQL) → full audit log
          ↓
Dashboard (React + Vite)        → live charts, signal feed, top IPs
```

---

## Stack

| Layer | Tech |
|---|---|
| Bot Signals | [dobiadi/bot-detect](https://github.com/dobiadi/bot-detect) |
| Gateway | Node.js + Express + TypeScript |
| Rate Limiting | Redis (ioredis) |
| Database | PostgreSQL |
| Dashboard | React + Vite + Recharts |
| Infrastructure | Docker Compose |

---

## Features

- **17 browser fingerprint checks** — detects Puppeteer, Playwright, Selenium, ChromeDriver, PhantomJS and more
- **Weighted risk scorer** — each flag carries a weight, score capped at 100
- **Automated actions** — score ≥ 80 → block, 50–80 → challenge, < 50 → allow
- **Redis rate limiter** — auto-blocks IPs exceeding 30 requests per 60 seconds
- **PostgreSQL audit log** — every signal persisted with IP, flags, score, action
- **Auth-protected stats API** — Bearer token required for dashboard endpoints
- **Live dashboard** — auto-refreshes every 5 seconds, 4 panels

---

## Quick Start

### Prerequisites
- Docker Desktop running

### 1. Clone the repo
```bash
git clone https://github.com/iambaig010/bot-detect-.git
cd bot-detect-
```

### 2. Create your .env file
```bash
cp .env.example .env
```

### 3. Start everything
```bash
docker compose up --build
```

### 4. Open in browser
| Service | URL |
|---|---|
| Dashboard | http://localhost:5173 |
| Gateway API | http://localhost:3000 |
| Demo scan page | http://localhost:8080 *(run separately)* |

---

## API Reference

### POST /api/signal
Receives bot detection signals from the browser.
```json
{
  "flags": ["chromeDriver", "webdriver"],
  "verdict": "bot",
  "userAgent": "HeadlessChrome/110",
  "timestamp": 1710000000000
}
```

Response:
```json
{
  "ip": "1.2.3.4",
  "verdict": "bot",
  "score": 50,
  "action": "challenge",
  "flags": ["chromeDriver", "webdriver"],
  "timestamp": "2026-03-11T00:00:00.000Z"
}
```

### GET /api/stats/signals
Returns latest 20 signals. Requires auth header.
```bash
curl http://localhost:3000/api/stats/signals \
  -H "Authorization: Bearer <your_token>"
```

### GET /api/stats/actions
Action breakdown counts (allow / challenge / block).

### GET /api/stats/scores
Score distribution across buckets (0, 1-25, 26-50, 51-75, 76-100).

### GET /api/stats/top-ips
Top 10 IPs by hit count with max score and block count.

---

## Scoring Logic

| Flag | Weight |
|---|---|
| chromeDriver | 25 |
| webdriver | 25 |
| errorTrapPuppeteer | 20 |
| errorTrapPlaywright* | 20 |
| errorTrapSeleniumChrome | 20 |
| toStringSpoofed | 15 |
| inconsistentChromeObject | 15 |
| iframeChromeRuntime | 15 |
| inconsistentPermissions | 15 |
| wrongChromeOrder | 10 |
| phantomWindow | 10 |
| playwrightOrientation | 10 |
| oldSelenium | 10 |
| firefoxDevTools | 5 |
| hiddenScroll | 5 |
| webGLDisabled | 5 |

Score is capped at 100. If bot-detect verdict is `bot`, score is floored at 50.

---

## Rate Limiting

- **Window:** 60 seconds
- **Threshold:** 30 requests per IP
- **Response on breach:** `HTTP 429` with `retryAfter: 60`

---

## Project Structure
```
atig/
├── docker-compose.yml
├── .env.example
├── gateway/
│   ├── Dockerfile
│   ├── src/
│   │   ├── index.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts
│   │   │   └── rateLimiter.ts
│   │   ├── routes/
│   │   │   ├── signal.ts
│   │   │   └── stats.ts
│   │   └── services/
│   │       ├── db.ts
│   │       ├── redis.ts
│   │       └── scorer.ts
├── dashboard/
│   ├── Dockerfile
│   └── src/
│       ├── App.tsx
│       ├── api.ts
│       └── index.css
└── client/
    └── demo/
        └── index.html
```

---

## License
MIT
