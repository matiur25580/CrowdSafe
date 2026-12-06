# CrowdSafe architecture — foundation

## Product boundary
CrowdSafe is an event-operations coordination workspace. This milestone establishes a secure technical foundation and a non-live dashboard shell; it does not implement operational safety decision-making.

## Monorepo
- `apps/web`: React, TypeScript and Vite operator interface.
- `apps/api`: Express, TypeScript and Mongoose service.
- MongoDB: configured as the persistence dependency for later domain milestones.

## API baseline
- Helmet security headers and explicit CORS origin.
- JSON request body limit (256 KiB).
- Request correlation IDs and structured Pino logging with sensitive-field redaction.
- Liveness and MongoDB readiness endpoints.
- Stable 404 and error response envelopes.
- Zod-validated environment configuration.

## Planned domain boundaries
Venue/zone registry, capacity plan records, staff assignments, incident intake and emergency procedure references will be implemented in later milestones. Domain workflows must not infer safe occupancy or issue emergency instructions without approved venue-specific rules and qualified human oversight.

## Data handling
Use synthetic data in development. Do not store attendee identity, health data, payment data, or sensitive personal information in this foundation. No live telemetry, sensor, dispatch or emergency-services integrations exist.
