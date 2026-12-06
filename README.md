# CrowdSafe

**Event safety operations workspace for venues and event organizers.** CrowdSafe coordinates venue records, operational zones, operator-provided planning assumptions, staff assignments, incident reports and emergency procedure references for high-attendance environments.

## Milestone 2 — Organization and venue operations

M2 adds organization registration/login, signed short-lived access tokens, hashed refresh sessions with rotation/revocation, membership-based tenant authorization, role checks, tenant-scoped venue and zone records, versioned capacity-plan records, independent approval workflow and organization-scoped audit events.

### Technology
- Frontend: React 19, TypeScript, Vite
- API: Node.js 22, Express 5, TypeScript
- Data: MongoDB 8, Mongoose 8
- Validation/security: Zod, Helmet, CORS, scrypt password hashing, HMAC-SHA256 access tokens
- Quality: Vitest, Supertest, GitHub Actions

## Getting started

Requirements: Node.js 22+, npm 10+, MongoDB 8+.

```bash
cp .env.example .env
npm install
npm run dev
```

Set a unique random `AUTH_SECRET` of at least 32 characters before any production deployment. The example secret is for local development only.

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

## M2 API outline

- `POST /api/v1/auth/register` — create user, organization and owner membership
- `POST /api/v1/auth/login` — authenticate and issue access/refresh tokens
- `POST /api/v1/auth/refresh` — rotate a refresh session
- `POST /api/v1/auth/logout` — revoke a refresh session
- `GET/POST /api/v1/venues` — list/create organization venues
- `GET/POST /api/v1/venues/:venueId/zones` — list/create venue zones
- `GET/POST /api/v1/capacity-plans` — list/create planning records
- `PATCH /api/v1/capacity-plans/:planId/submit` — submit a draft
- `PATCH /api/v1/capacity-plans/:planId/approve` — independent review/approval
- `GET /api/v1/audit-events` — owner/safety-manager audit history

Tenant API requests require a bearer access token and an `X-Organization-Id` header. The server verifies active membership for the authenticated user on each request; the header alone never grants tenant access.

## Safety and product boundaries

Capacity plans store operator-entered attendance assumptions and documented planning references. CrowdSafe does not determine safe occupancy, calculate evacuation capacity, simulate crowd movement, validate routes, direct emergency response, send public alerts or replace a qualified venue safety assessment. An approval in this prototype is an internal workflow state, not a safety certification or regulatory sign-off. Use synthetic data only.

## Known hardening gaps

- Frontend stores access and refresh tokens in localStorage for this prototype; production should use Secure, HttpOnly, SameSite cookies with CSRF protection.
- Rate limiting, MFA, SSO, password reset, account recovery and session/device management are not implemented.
- Organization bootstrap spans multiple MongoDB writes without a transaction; production should use a replica-set transaction and idempotent provisioning.
- Audit events are append-oriented by application convention, not tamper-proof or immutable; restrict DB credentials and add external retention/WORM controls before relying on them.
- Capacity plan version allocation is not concurrency-serialized; production should enforce atomic version allocation.
- API integration tests currently cover authentication primitives and unauthenticated boundaries; add MongoDB-backed tenant-isolation, concurrency and lifecycle tests before production use.
- No live ticketing, access-control, occupancy sensor, dispatch, public-address, messaging or emergency-services integration exists.

See [Architecture](docs/ARCHITECTURE.md), [API](docs/API.md) and [Safety & Security](docs/SAFETY-AND-SECURITY.md).

- **M3 — Live operations & incident coordination:** guarded incident response lifecycle, manual zone occupancy observations, latest per-zone occupancy and operator planning-threshold comparison.

- **M4 — Emergency coordination & drill assurance:** venue-authored approved procedures, incident-linked action tracking, controlled activation closure and aggregate drill after-action records.
