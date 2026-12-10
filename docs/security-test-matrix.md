# CrowdSafe security test matrix

This matrix separates current automated evidence from recommended assurance work. Listed gaps are not claims of confirmed vulnerabilities.

## Automated evidence in this change

| Area | Automated coverage | Boundary |
|---|---|---|
| HTTP foundation | Liveness, MongoDB-disconnected readiness, public platform metadata, 404 envelope, malformed JSON | No connected MongoDB integration test |
| Authentication primitives | Salted password hashing, password verification, access-token signature verification, token tamper rejection, refresh-token digest hashing | Does not cover full login/refresh/logout persistence flow |\n| Production configuration | Rejects missing, short, known development and recognizable placeholder `AUTH_SECRET` values; accepts an explicitly configured production secret | Does not verify deployment secret-manager configuration or rotation |
| Tenant route boundary | Unauthenticated requests rejected for every currently mounted operational route/method | Does not prove two-tenant isolation or active-membership revocation |
| Authorization configuration | Role gates are visible in route handlers and documented by endpoint | Full positive/negative role matrix requires database-backed tests |
| Lifecycle rules | Incident response and emergency action-step transitions; independent emergency-procedure approval rule | Does not prove concurrent persistence behavior or the database-backed approval endpoint end-to-end |
| Error handling | Stable 404 and malformed JSON rejection | Oversized body, CORS origin and error-redaction coverage remain gaps |

## P0 — before production use

- MongoDB-backed two-organization isolation tests for venues, zones, capacity plans, incidents, observations, procedures, activations, drills and audit events.
- Verify tenant header tampering, user membership suspension/removal, cross-tenant related-record IDs and object-level authorization on every route.
- Full role matrix: viewer read-only; venue_operator operational writes but not approvals/audit; safety_manager and owner approval privileges; preparer cannot approve own capacity plan or emergency procedure.
- Refresh-token rotation race/reuse, expiry, logout revocation, replay and multi-device session behavior tests.
- Registration provisioning atomicity/idempotency; current organization/user/membership/session creation spans multiple writes without a transaction.
- Concurrency tests for capacity-plan version allocation, incident state transitions, activation step updates and duplicate procedure activations.
- Threat model and qualified venue safety review; validate operator-authored emergency procedures outside the software.
- Privacy review and strict synthetic-data boundary before collecting attendee or staff personal information.

## P1 — high-value assurance

- Positive/negative endpoint role matrix including owner/safety_manager-only procedure approval, activation closure, drill management and audit history.
- Validation tests for strict request schemas, planning-limit source requirement, zone/venue scope mismatch, incident note requirements and emergency step/closure prerequisites.
- CORS allowlist behavior, security headers, request-ID validation/propagation, body-size limit and production error-message redaction.
- Audit actor/organization attribution and verification that secrets/tokens are never written to audit metadata or logs.
- Refresh session expiry cleanup and handling of simultaneous refresh attempts.
- Occupancy observation date/number bounds, latest-per-zone aggregation, historical threshold snapshot and venue filter correctness.
- Pagination bounds, invalid identifiers, duplicate codes and unique-index conflict behavior.

## P2 — operational hardening

- MFA/SSO, rate limiting, password reset/recovery, account/session management and security notifications.
- Replace browser localStorage token storage with Secure, HttpOnly, SameSite cookies and appropriate CSRF protections if cookie sessions are adopted.
- MongoDB replica-set transactions for multi-document provisioning and critical audit/domain writes.
- Atomic capacity-plan version allocation and idempotency keys for retryable writes.
- External append-only/WORM audit retention, backup/restore drills, structured log redaction and alerting.
- Dependency/container scanning, secret rotation, request tracing, service objectives and disaster recovery exercises.
- Accessibility verification and independent penetration testing.

## Validation commands

Run `npm run typecheck`, `npm test`, `npm run build` and `npm audit --omit=dev` at repository root. CI evidence applies only to the exact PR head SHA. No deployment, emergency-service integration, safety certification or regulatory approval is implied.


## Account revocation regression coverage

- Protected tenant requests now verify that the user account still exists after bearer-token verification; deleting the account invalidates existing access tokens even if a dangling active membership document remains.
- The tenant middleware continues to resolve active membership and current role from MongoDB on every request.
- MongoDB-backed tests cover account deletion and membership suspension; CI provisions MongoDB 8 for these cases.


## Production secret configuration

- Production configuration has no implicit authentication-secret fallback. A missing, short, known development or recognizable placeholder `AUTH_SECRET` causes startup validation to fail.
- The development fallback is retained only for non-production local/test configuration.
- Docker Compose requires `AUTH_SECRET` to be supplied by the shell or the local `.env` file. The checked-in `.env.example` value is development-only and must never be used in production.
