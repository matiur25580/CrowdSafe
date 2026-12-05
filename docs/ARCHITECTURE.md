# CrowdSafe architecture — Milestone 2

## Service boundaries
- `apps/web`: React operator workspace.
- `apps/api`: Express API, authentication, tenant context, domain routes.
- MongoDB/Mongoose: organizations, users, memberships, refresh sessions, venues, zones, capacity plans and audit events.

## Identity and tenancy
Passwords are hashed with Node scrypt and per-password random salts. Access tokens are short-lived HMAC-SHA256 signed tokens. Refresh tokens are random opaque values; only SHA-256 digests are persisted, and refresh rotates/revokes the previous session. API tenant selection uses `X-Organization-Id`, but every request revalidates the authenticated user's active membership before accessing organization data.

Roles: owner, safety_manager, venue_operator, viewer. Venue/zone/capacity-plan writes are role-gated. Approval requires a submitted plan and a different actor from its preparer.

## Domain model
- Organization and membership: tenant boundary and organization role.
- Venue: organization-scoped venue record with a tenant-unique code.
- Zone: venue-scoped operational area with optional operator-provided planning limit and source reference.
- CapacityPlan: versioned planning record with zone attendance assumptions, draft/submitted/approved lifecycle and approval reference.
- AuditEvent: organization-scoped actor/action/entity event.

## Safety semantics
A planning limit is operator-entered metadata with a recorded source. The service does not infer safe occupancy, validate crowd flow, or provide emergency guidance. An approved plan state means an internal reviewer recorded an approval reference; it is not regulatory approval or certification.

## Remaining production work
Use HttpOnly cookies and CSRF protection, rate limits and account recovery, transactional organization provisioning, atomic plan versioning, stronger immutable audit retention, Mongo-backed tenant-isolation/concurrency tests, threat modelling, disaster recovery and qualified venue safety review.
