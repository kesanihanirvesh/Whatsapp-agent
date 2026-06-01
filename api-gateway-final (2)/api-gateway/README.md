# API Gateway Management System

A production-ready API Gateway with full-stack dashboard. Manage organizations, projects and routes visually; the backend proxies traffic with rate limiting, caching, circuit breakers, and health monitoring.

## Quick Start

### Prerequisites
- Node.js 18+, PostgreSQL 14+, Redis 6+ (optional)

### Local Development

```bash
# Backend
cd backend
cp .env.example .env   # edit with your DB URL and JWT secrets
npm install
#npx prisma db push
node src/index.js      # :4000

# Frontend (new terminal)
cd frontend
npm install
npm run dev            # :3000
```

### Docker
```bash
cp backend/.env.example backend/.env  # edit
docker-compose up -d
```

## Environment Variables (backend/.env)

```
DATABASE_URL="postgresql://postgres:password@localhost:5432/apigateway"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="long-random-secret"
JWT_REFRESH_SECRET="another-long-random-secret"
PORT=4000
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
# Optional email alerts:
SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, ALERT_EMAIL
```

## Gateway Usage

```
ALL /gateway/:projectId/*

Headers:
  X-API-Key: gw_...          # project API key
  Authorization: Bearer ...  # if route requires auth
```

## Gateway Features
- JWT validation middleware
- Redis sliding-window rate limiting (per route, per IP)
- Response caching (GET, configurable TTL)
- Circuit breaker (auto-opens after 5 failures, resets after 60s)
- Retry logic (3 attempts, exponential backoff)
- Request timeout enforcement
- Full request logging to PostgreSQL

## Tech Stack
- **Frontend**: React 18 + Tailwind CSS + React Router + Zustand + Recharts
- **Backend**: Node.js + Express + Prisma ORM
- **Database**: PostgreSQL
- **Cache/RateLimit**: Redis
- **Auth**: JWT (access + refresh tokens)
