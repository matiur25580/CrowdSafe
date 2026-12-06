# API reference — M2

All paths are prefixed with `/api/v1`. Auth endpoints are public. All other endpoints require `Authorization: Bearer <accessToken>` and `X-Organization-Id: <organization ObjectId>`. Membership is rechecked server-side on every request.

## Authentication
- `POST /auth/register`: `{ organizationName, displayName, email, password }`; password length 12–128.
- `POST /auth/login`: `{ email, password }`.
- `POST /auth/refresh`: `{ refreshToken }`; rotates the old refresh session.
- `POST /auth/logout`: `{ refreshToken }`; revokes the session.

Auth response includes a 15-minute bearer access token and opaque refresh token with a 30-day expiry.

## Venue registry
- `GET /venues`
- `POST /venues`: `{ name, code, description?, addressLabel?, timezone? }`
- `GET /venues/:venueId/zones`
- `POST /venues/:venueId/zones`: `{ name, code, zoneType?, levelLabel?, operatorProvidedPlanningLimit?, planningLimitSource?, notes? }`

A planning limit must include its source. Codes are unique within their organization/venue scope.

## Capacity plans
- `GET /capacity-plans?page=1&limit=20&venueId=&status=`
- `POST /capacity-plans`: `{ venueId, title, zones: [{ zoneId, plannedAttendance, operatorProvidedLimit?, rationale? }], notes? }`
- `PATCH /capacity-plans/:planId/submit`
- `PATCH /capacity-plans/:planId/approve`: `{ approvalReference }`

Approval requires owner/safety_manager role and a reviewer different from the plan preparer.

## Audit
- `GET /audit-events?page=1&limit=25` (owner/safety_manager)

Errors use `{ error: { code, message } }`. All list endpoints are tenant-filtered. Pagination is bounded to 100 records per page.


## Incident coordination & occupancy observations
- `GET /api/v1/incidents?venueId=&status=&severity=&page=&limit=` — organization-scoped incident register.
- `POST /api/v1/incidents` — report a venue-wide or zone-linked incident. Mutations require owner, safety_manager or venue_operator.
- `PATCH /api/v1/incidents/:incidentId/status` — advance reported → acknowledged → response_in_progress → contained → closed, or record false_alarm where allowed. Every transition requires an operator note.
- `POST /api/v1/occupancy/observations` — record a manual occupancy observation for an organization-owned venue zone.
- `GET /api/v1/occupancy/current?venueId=` — latest manual observation per zone with venue-level recorded totals.
- `GET /api/v1/occupancy/observations?venueId=&zoneId=&page=&limit=` — paginated observation history.

Occupancy observations snapshot the operator-provided planning limit and report whether the recorded count exceeds that limit. Such limits are not certified safe capacities, legal limits or fire-code determinations. No live sensor, ticketing, Wi-Fi, CCTV, emergency dispatch or public-alert integration is connected. Occupancy totals are not a guaranteed complete headcount.
