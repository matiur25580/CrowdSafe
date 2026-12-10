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

`.env.example` contains a development-only secret so the local prototype can start. Never deploy that value. Production startup requires an explicitly supplied `AUTH_SECRET` of at least 32 characters and rejects the known development fallback and recognizable placeholders. Generate a unique value with `openssl rand -base64 48` and inject it through your deployment secret manager. Docker Compose also requires `AUTH_SECRET` to be present in `.env` or the shell environment.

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
- Production API startup fails closed when `AUTH_SECRET` is missing, too short, or a known development/placeholder value. Keep production secrets in managed secret storage; never commit them.\n- Rate limiting, MFA, SSO, password reset, account recovery and session/device management are not implemented.
- Organization bootstrap spans multiple MongoDB writes without a transaction; production should use a replica-set transaction and idempotent provisioning.
- Audit events are append-oriented by application convention, not tamper-proof or immutable; restrict DB credentials and add external retention/WORM controls before relying on them.
- Capacity plan version allocation is not concurrency-serialized; production should enforce atomic version allocation.
- API integration tests currently cover authentication primitives and unauthenticated boundaries; add MongoDB-backed tenant-isolation, concurrency and lifecycle tests before production use.
- No live ticketing, access-control, occupancy sensor, dispatch, public-address, messaging or emergency-services integration exists.

See [Architecture](docs/ARCHITECTURE.md), [API](docs/API.md), [Safety & Security](docs/SAFETY-AND-SECURITY.md) and [Security Test Matrix](docs/security-test-matrix.md).

- **M3 — Live operations & incident coordination:** guarded incident response lifecycle, manual zone occupancy observations, latest per-zone occupancy and operator planning-threshold comparison.

- **M4 — Emergency coordination & drill assurance:** venue-authored approved procedures, incident-linked action tracking, controlled activation closure and aggregate drill after-action records.


---

## Enterprise project guide

### Product positioning
Venue operators and event safety teams coordinate capacity, zones, safety plans, staffing, incident response, readiness checks and post-event learning.

### Capability map
- Crowd safety command center
- Venue and event portfolio
- Capacity and zone register
- Event safety plan review
- Risk and hazard register
- Staffing and steward deployment
- Incident and near-miss log
- Emergency readiness checklist
- Crowd observation reports
- Corrective action tracking
- Event-day operations timeline
- Post-event assurance report

### Architecture and engineering approach
Build on the repository's existing React, TypeScript, Express and MongoDB/Mongoose foundation. Keep domain rules and authorization in the API, validate untrusted input at boundaries, and preserve tenant scope and auditable workflow decisions where implemented.

### Security and operational guidance
- Keep production secrets outside source control; use managed secret injection and HTTPS.
- Apply least privilege, bounded pagination, validated lifecycle transitions and server-side authorization.
- Treat the frontend as a user-experience layer, not a security boundary.
- The feature and integration boundaries documented in the milestone notes remain authoritative.

### Quality gates
Run the repository's documented typecheck, test, lint/format and build commands before release. Verify CI against the exact commit being reviewed.

### Industry-aligned roadmap candidates
Potential future investments include SSO/MFA, lifecycle-based provisioning, event-driven integrations with retry/idempotency contracts, richer observability and service objectives, accessibility verification, retention controls, recovery exercises and threat-model review. These are candidates, not claims of delivered functionality.

## Illustrative dashboard gallery
The 12 dashboard concepts below are arranged in a **single vertical column**. All records, counts and chart values are fictional sample data. These are illustrative mockups, not captured product screenshots, live metrics or proof that every pictured workflow is implemented.

![CrowdSafe — 12 illustrative dashboard concepts](docs/assets/dashboard-gallery.svg)

1. **Crowd safety command center** — A concept view showing the workflow context, operational signals and review priorities for crowd safety command center.
2. **Venue and event portfolio** — A concept view showing the workflow context, operational signals and review priorities for venue and event portfolio.
3. **Capacity and zone register** — A concept view showing the workflow context, operational signals and review priorities for capacity and zone register.
4. **Event safety plan review** — A concept view showing the workflow context, operational signals and review priorities for event safety plan review.
5. **Risk and hazard register** — A concept view showing the workflow context, operational signals and review priorities for risk and hazard register.
6. **Staffing and steward deployment** — A concept view showing the workflow context, operational signals and review priorities for staffing and steward deployment.
7. **Incident and near-miss log** — A concept view showing the workflow context, operational signals and review priorities for incident and near-miss log.
8. **Emergency readiness checklist** — A concept view showing the workflow context, operational signals and review priorities for emergency readiness checklist.
9. **Crowd observation reports** — A concept view showing the workflow context, operational signals and review priorities for crowd observation reports.
10. **Corrective action tracking** — A concept view showing the workflow context, operational signals and review priorities for corrective action tracking.
11. **Event-day operations timeline** — A concept view showing the workflow context, operational signals and review priorities for event-day operations timeline.
12. **Post-event assurance report** — A concept view showing the workflow context, operational signals and review priorities for post-event assurance report.
