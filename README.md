# CrowdSafe

**Event safety operations workspace for venues and event organizers.** CrowdSafe is designed to coordinate venue zones, capacity plans, staff assignments, incident reports, emergency procedure references and operational status updates for high-attendance environments.

## Milestone 1 — Enterprise foundation

This release establishes a TypeScript MERN-style monorepo, secure API baseline, responsive event operations dashboard, local development environment, Docker assets, CI and foundation tests.

### Technology
- Frontend: React 19, TypeScript, Vite
- API: Node.js 22, Express 5, TypeScript
- Data: MongoDB 8, Mongoose 8 (connection foundation)
- Validation/security: Zod, Helmet, CORS, bounded JSON parsing
- Observability: Pino structured logging and request correlation IDs
- Quality: Vitest, Supertest, GitHub Actions

## Getting started

Requirements: Node.js 22+, npm 10+, MongoDB 8+.

```bash
cp .env.example .env
npm install
npm run dev
```

Web: http://localhost:5173  
API: http://localhost:4000  
Liveness: http://localhost:4000/api/v1/health/live  
Readiness: http://localhost:4000/api/v1/health/ready

Run checks:

```bash
npm run typecheck
npm test
npm run build
npm audit --omit=dev
```

## Docker

Create a local `.env` from `.env.example`, then run `docker compose up --build`. The API waits for MongoDB health before starting. The web container serves the static frontend; configure a reverse proxy/API route before using the stack outside local development.

## Product roadmap
1. Enterprise foundation (this milestone)
2. Organization identity, venue/zone registry and capacity-plan records
3. Staff assignment, shift coordination and role-based operations
4. Incident intake, response timelines and audit history
5. Operational dashboards, exports and integration boundaries

## Important safety boundary
CrowdSafe is an operational coordination prototype, not an emergency dispatch service, certified crowd simulation, evacuation engineering tool, public warning system, or substitute for trained safety personnel and venue-approved emergency plans. No live occupancy/sensor data, emergency-service integrations, validated safety calculations or regulatory certification are provided. Use synthetic data only.

See [Architecture](docs/ARCHITECTURE.md) and [Safety & Security](docs/SAFETY-AND-SECURITY.md).
