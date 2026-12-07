# CrowdSafe API reference

Base path: `/api/v1`. Public health/platform and authentication routes are listed separately. All operational routes require a valid `Authorization: Bearer <accessToken>` and `X-Organization-Id: <organization ObjectId>`. The API verifies active membership for the authenticated user on each tenant request; the header alone never grants access.

## Health and platform

| Method | Path | Access | Contract |
|---|---|---|---|
| GET | `/health/live` | Public | Process liveness; does not imply database readiness |
| GET | `/health/ready` | Public | Returns 200 when MongoDB is connected, otherwise 503 |
| GET | `/platform` | Public | Product/version and implemented capability metadata |

## Authentication

| Method | Path | Access | Contract |
|---|---|---|---|
| POST | `/auth/register` | Public | Creates user, organization, owner membership and refresh session; body: `organizationName`, `displayName`, `email`, `password` (12–128 chars) |
| POST | `/auth/login` | Public | Authenticates email/password and issues access/refresh tokens |
| POST | `/auth/refresh` | Public, refresh token required | Rotates the supplied refresh session and returns replacement tokens |
| POST | `/auth/logout` | Public, refresh token required | Revokes the supplied refresh session; returns 204 |

Access tokens are short-lived (15 minutes); refresh sessions expire after 30 days and store a one-way token digest. Passwords use salted scrypt hashing. Roles: `owner`, `safety_manager`, `venue_operator`, `viewer`. Organization membership is checked server-side for every tenant API request. Set a unique `AUTH_SECRET` (at least 32 characters) outside source control.

## Venue and zone registry

| Method | Path | Roles | Contract |
|---|---|---|---|
| GET | `/venues` | Any active member | Lists venues in the selected organization |
| POST | `/venues` | owner, safety_manager, venue_operator | Creates venue; requires name/code, optional description/address label/timezone |
| GET | `/venues/:venueId/zones` | Any active member | Lists zones for an organization-owned venue |
| POST | `/venues/:venueId/zones` | owner, safety_manager, venue_operator | Creates a venue zone; optional operator-provided planning limit must include its source |

Venue codes are unique within an organization; zone codes are unique within a venue/organization. Planning limits are operator-provided references, not certified safe capacities or legal occupancy limits.

## Capacity planning records

| Method | Path | Roles | Contract |
|---|---|---|---|
| GET | `/capacity-plans?page=&limit=&venueId=&status=` | Any active member | Lists organization capacity plans; page size is bounded to 100 |
| POST | `/capacity-plans` | owner, safety_manager, venue_operator | Creates a draft plan for an organization-owned venue; every zone must belong to that venue and organization |
| PATCH | `/capacity-plans/:planId/submit` | owner, safety_manager | Transitions a draft to submitted |
| PATCH | `/capacity-plans/:planId/approve` | owner, safety_manager | Approves submitted plan with approvalReference; preparer cannot approve own plan |

Plan versions are organization/venue scoped. Version allocation is not concurrency-serialized in the current implementation.

## Incident coordination

| Method | Path | Roles | Contract |
|---|---|---|---|
| GET | `/incidents?venueId=&status=&severity=&page=&limit=` | Any active member | Lists organization incidents with bounded pagination |
| POST | `/incidents` | owner, safety_manager, venue_operator | Reports venue/zone incident; requires incidentCode, incidentType, severity and description |
| PATCH | `/incidents/:incidentId/status` | owner, safety_manager, venue_operator | Advances response state; every transition requires an operator note |
| POST | `/incidents/:incidentId/activate-procedure` | owner, safety_manager, venue_operator | Activates an approved same-venue procedure for an acknowledged/in-progress incident |

Incident lifecycle: reported → acknowledged → response_in_progress → contained → closed. False-alarm closure is supported from reported, acknowledged or response_in_progress. Updates use a state-conditional write to reject stale transitions.

## Manual occupancy observations

| Method | Path | Roles | Contract |
|---|---|---|---|
| POST | `/occupancy/observations` | owner, safety_manager, venue_operator | Records manual zone count and snapshots any operator-provided planning threshold/source |
| GET | `/occupancy/current?venueId=` | Any active member | Returns latest recorded manual observation per zone and aggregate recorded counts |
| GET | `/occupancy/observations?venueId=&zoneId=&page=&limit=` | Any active member | Lists organization observation history |

These are manual observations, not live sensor readings or a complete headcount. Threshold comparisons are informational only and do not establish safe capacity.

## Venue-authored emergency procedures

| Method | Path | Roles | Contract |
|---|---|---|---|
| GET | `/emergency-procedures?venueId=&status=` | Any active member | Lists organization procedures |
| POST | `/emergency-procedures` | owner, safety_manager | Creates a draft procedure with venue, code, version, scenario, assembly-point reference and action steps |
| PATCH | `/emergency-procedures/:procedureId/approve` | owner, safety_manager | Approves a draft containing at least one action step; the approver must differ from the procedure author |

Procedure content is authored and approved by venue personnel; the author cannot approve their own draft. CrowdSafe does not generate, validate or certify emergency instructions.

## Emergency activations

| Method | Path | Roles | Contract |
|---|---|---|---|
| GET | `/emergency-activations?venueId=&status=` | Any active member | Lists organization activations |
| PATCH | `/emergency-activations/:activationId/steps/:stepCode` | owner, safety_manager, venue_operator | Updates a step to in_progress, completed or skipped; notes required |
| PATCH | `/emergency-activations/:activationId/close` | owner, safety_manager | Closes activation only after every step is completed or explicitly skipped; closureNotes required |

Activation records coordinate internal tasks only. They do not dispatch responders, control venue access, issue public alerts or contact emergency services.

## Drill assurance

| Method | Path | Roles | Contract |
|---|---|---|---|
| GET | `/drills?venueId=&status=` | Any active member | Lists organization drills |
| POST | `/drills` | owner, safety_manager | Schedules a drill against an approved procedure for the same venue |
| PATCH | `/drills/:drillId/complete` | owner, safety_manager | Completes a scheduled drill with aggregate participant count, observations, after-action findings and follow-up items |

Drill records use aggregate counts only and should not contain participant identity information.

## Audit history

| Method | Path | Roles | Contract |
|---|---|---|---|
| GET | `/audit-events?page=&limit=` | owner, safety_manager | Lists organization-scoped audit events; page size bounded to 100 |

Audit events are append-oriented by application convention, not cryptographically immutable or tamper-proof.

## Cross-cutting behavior and limitations

- Tenant data queries and related-record lookups are constrained by the authenticated organization; related venue/zone/procedure references are checked against the same tenant.
- Membership status is rechecked per request. Role checks are applied to write and approval endpoints as listed.
- Errors use `{ error: { code, message } }`; common statuses include 400 validation/invalid ID, 401 unauthenticated, 403 forbidden, 404 not found, 409 invalid lifecycle/state conflict, 422 domain validation and 500 internal error.
- Helmet, configured-origin CORS, JSON body limit (256 KB) and request IDs are enabled.
- Use synthetic data only. Do not submit attendee, patient, employee or other personal information.
- No live ticketing, access-control, occupancy sensor, CCTV, public-address, messaging, dispatch or emergency-services integration is implemented.
- This is an operational coordination prototype, not emergency dispatch, life-safety engineering, fire-code certification or a substitute for qualified venue safety planning.
