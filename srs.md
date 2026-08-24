# Software Requirements Specification (SRS)
# Last-Mile Delivery Tracker

**Version:** 1.1 (Reviewed)
**Document Type:** Software Requirements Specification (SRS)

> Changes from v1.0 are marked inline. Additions close gaps found during architecture review: zone-detection mechanism, agent geolocation model, assignment-acceptance semantics, reschedule limits, and concrete security/validation parameters. Unchanged sections are preserved as-is.

---

# 1. Introduction

## 1.1 Purpose

The Last-Mile Delivery Tracker is a production-grade logistics management platform that enables customers, delivery agents, and administrators to manage the entire last-mile delivery lifecycle.

The system automates:

- Order creation
- Pricing calculation
- Zone detection
- Agent assignment
- Delivery tracking
- Customer notifications
- Failed delivery handling

The platform must be configurable without code changes and scalable enough to support millions of users.

---

# 2. Objectives

The system shall:

- Eliminate manual charge calculation
- Automatically determine pricing using configurable business rules
- Assign delivery agents intelligently
- Track every order event permanently
- Notify customers throughout delivery
- Allow administrators complete operational control

---

# 3. Stakeholders

## Customer
Places deliveries and tracks them.

## Delivery Agent
Executes deliveries and updates statuses.

## Administrator
Configures the system and manages operations.

## Logistics Company
Owns the platform.

## Notification Provider
Email/SMS service.

---

# 4. User Roles

## Customer

### Permissions

- Register
- Login
- Manage profile
- Manage saved addresses
- Create orders
- View quotations
- Confirm order
- Track deliveries
- View order history
- Reschedule failed deliveries
- Cancel own order (only while status is `Created` or `Confirmed`, before `Assigned`) **[NEW]**

## Delivery Agent

### Permissions

- Login
- View assigned orders
- Accept or decline an assignment within the acceptance window **[NEW — resolves ambiguity in PRD Journey 3]**
- Update delivery status
- Update availability
- Update current location

## Administrator

### Permissions

- Manage customers
- Manage delivery agents
- Manage zones
- Configure rate cards
- Configure COD surcharge
- Create orders
- Override order status
- Assign agents manually
- Trigger auto-assignment
- Cancel any order (any pre-`Delivered` state) **[NEW]**
- View analytics
- View tracking logs

---

# 5. Functional Requirements

## FR-1 Authentication

The system shall support:

- Customer registration
- Customer login
- Admin login
- Delivery agent login
- Password reset **[EXPANDED]**: user requests reset via email → system issues a single-use token (JWT or opaque, 15-minute expiry) → user submits new password with token → all existing refresh tokens for the account are revoked.
- JWT authentication: access token TTL = 15 minutes; refresh token TTL = 30 days, rotated on use (refresh-token rotation, old token invalidated).
- Role-based authorization (RBAC): roles are `CUSTOMER`, `AGENT`, `ADMIN`; a user has exactly one role.
- Account lockout: 5 consecutive failed login attempts locks the account for 15 minutes (both values admin-configurable).

## FR-2 Customer Management

Customer shall be able to:

- Update profile
- Manage addresses
- View previous deliveries
- View active deliveries

## FR-3 Order Creation

Every order shall contain:

### Pickup Information
- Pickup Address

### Delivery Information
- Drop Address

### Package Details
- Length, Width, Height (cm) — each `0 < value ≤ 200` (configurable max) **[NEW bound]**
- Actual Weight (kg) — `0 < value ≤ 50` (configurable max) **[NEW bound]**

### Order Information
- Order Type (B2B / B2C)
- Payment Type (Prepaid / COD)
- Optional notes

### Idempotency **[NEW]**
Order creation requests must accept an `Idempotency-Key` header; a duplicate key within a 24-hour window returns the original result rather than creating a second order (addresses "Duplicate request" error case and "Customer refreshes confirmation page" edge case).

## FR-4 Zone Detection

**Mechanism (clarified — was unspecified in v1.0):** Zone detection is deterministic, not geofencing/polygon-based. Every `Address` carries a mandatory `postal_code`. Every `postal_code` is mapped by an administrator to exactly one `Area`, and every `Area` belongs to exactly one `Zone`. Zone detection for an order = a lookup of `Address.postal_code → Area → Zone` for both pickup and drop addresses. If a postal code has no `Area` mapping, order creation fails with a validation error ("Zone not serviceable") rather than proceeding with an unknown zone.

System shall automatically detect:
- Pickup Zone
- Drop Zone

Users cannot manually select zones.

## FR-5 Rate Calculation Engine

System shall automatically calculate:

### Volumetric Weight
Length × Width × Height ÷ 5000

### Billable Weight
Higher of:
- Actual Weight
- Volumetric Weight

Determine:
- Intra-Zone (pickup zone = drop zone)
- Inter-Zone (pickup zone ≠ drop zone)

Select:
Correct Rate Card based on
- B2B/B2C
- Zone Type (Intra/Inter)
- Weight Slab (the slab containing the billable weight)

Add:
- COD surcharge if Payment Type = COD (see BR-6 for surcharge basis)

Return final quotation. **Quotes expire 15 minutes after generation (default, admin-configurable) — see BR-18.**

## FR-6 Order Confirmation

Customer shall review:
- Total Charges
- Billable Weight
- Pickup Zone
- Drop Zone
- COD Charges

before confirming.

No order shall exist until confirmation. If the quote has expired at confirmation time, the system shall re-price and require re-confirmation rather than confirming a stale price.

## FR-7 Admin Order Creation

Administrator may create an order on behalf of any customer.

## FR-8 Agent Assignment

System shall support:
- Manual Assignment
- Automatic Assignment

Both create an `OrderAssignment` record in `PENDING_ACCEPTANCE` state (see FR-8a).

## FR-8a Assignment Acceptance **[NEW — resolves conflict between SRS (silent auto-bind) and PRD Journey 3 ("agent accepts assignment")]**

- On assignment (manual or automatic), the agent has a configurable acceptance window (default 5 minutes) to accept or decline.
- Accept → assignment becomes `ACTIVE`, order status moves to `Assigned`.
- Decline, or window expiry with no response → assignment becomes `EXPIRED`, the agent is excluded from the next candidate search for this order, and the system re-runs auto-assignment (or the order returns to Pending Assignment for manual handling if no candidates remain).

## FR-9 Auto Assignment

System shall:
1. Find agents that are `is_active = true` and `availability = AVAILABLE`.
2. Filter to agents whose assigned operational zone includes the order's pickup zone.
3. Filter out agents already at their configured maximum concurrent active assignments.
4. Rank remaining agents by distance from the agent's last known location to the pickup address (haversine distance) when location data is fresh (updated within a configurable staleness threshold, default 30 minutes); if no agent has fresh location data, rank by zone-only match (arbitrary/first-available tiebreak).
5. Assign the closest/highest-ranked eligible agent (subject to FR-8a acceptance).

If no eligible agent is found, move the order into the Pending Assignment queue for retry/manual assignment.

## FR-10 Agent Dashboard

Agent shall view:
- Assigned Orders
- Pending Pickups
- Current Deliveries
- Completed Deliveries
- Failed Deliveries

## FR-11 Order Status Lifecycle

Supported statuses:
- Created
- Confirmed
- Assigned
- Picked Up
- In Transit
- Out For Delivery
- Delivered
- Failed
- Cancelled
- Rescheduled

**Cancellation rule [NEW]:** Customers may cancel only while status ∈ {Created, Confirmed}. Administrators may cancel any order not already `Delivered` or `Cancelled`. Cancellation is logged as a tracking event and is terminal (BR-13).

## FR-12 Tracking Timeline

Every status update shall create an immutable tracking event containing:
- Timestamp
- Actor
- Location
- Remarks

Tracking history must never be editable.

## FR-13 Notifications

**Channel policy (clarified — v1.0 was internally inconsistent: FR-13 said "Email and SMS for every event" while the PRD Notification Matrix restricted SMS to a subset).** The rule below is authoritative; the PRD's Notification Matrix (§22) must match it.

- Email: sent for every event in the list below.
- SMS: sent only for customer-critical events — Order Created, Agent Assigned, Out For Delivery, Delivered, Failed, Rescheduled. In-transit/pickup updates are email-only to limit SMS cost.

Events:
- Order Created
- Agent Assigned
- Picked Up
- In Transit
- Out For Delivery
- Delivered
- Failed Delivery
- Rescheduled Delivery

## FR-14 Failed Delivery Flow

When delivery fails:

System shall store:
- Failure reason
- Attempt number
- Timestamp

Customer shall receive notification.

Customer shall select a new delivery date (must be a future date; see Validation Rules).

System shall trigger reassignment.

**Attempt limit [NEW]:** Maximum 3 delivery attempts (default, admin-configurable) per order. On exceeding the limit, the order transitions to `Failed` permanently (no further reschedule offered) and both customer and admin are notified; the order does not auto-cancel — an admin must explicitly cancel or otherwise resolve it.

## FR-15 Admin Dashboard

Administrator shall:
- Search Orders
- Filter Orders
- Sort Orders
- Export Orders

Supported Filters:
- Status
- Zone
- Customer
- Agent
- Order Type
- Payment Type
- Date Range

All list endpoints are paginated (see API Contract §Pagination).

## FR-16 Zone Management

Administrator shall manage:
- Zones
- Areas
- Zone Mappings (Area ↔ postal code, Area ↔ Zone)

Deleting a Zone or Area that has active (non-terminal-state) orders or active agent assignments referencing it is rejected; it must be soft-deleted only, and soft-deleted zones are excluded from future zone detection while existing orders retain their historical zone reference.

## FR-17 Rate Card Management

Administrator shall configure:
- B2B Rates
- B2C Rates
- Intra-Zone Rates
- Inter-Zone Rates
- Weight Slabs
- Pricing
- COD Surcharge
- Effective Dates

At most one rate card may be `active` for a given (Order Type, Zone Type) combination at any point in time (BR-5, enforced at the database level — see Database Design §Constraints). A rate card modified/deactivated after a quote was generated but before confirmation does not retroactively change the quote (the quote snapshot is authoritative until it expires — see FR-6).

## FR-18 Agent Management

Administrator shall:
- Create agents
- Disable agents
- Update availability
- Assign operational zones

## FR-19 Audit Logs

System shall record:
- Every admin action
- Configuration changes
- Assignments
- Status overrides
- Authentication events (login, failed login, lockout, password reset)

---

# 6. Business Rules

## BR-1
Billable Weight = Maximum of Actual Weight, Volumetric Weight.

## BR-2
Volumetric Weight = Length × Width × Height ÷ 5000.

## BR-3
Customer cannot modify package details after confirmation.

## BR-4
Rates must never be hardcoded.

## BR-5
Only active rate cards may be used; uniqueness enforced per (Order Type, Zone Type, effective date range) — no overlapping active ranges.

## BR-6
COD surcharge depends on Order Type; surcharge is configured as either a flat amount or a percentage of the base charge (admin-selectable per rate card); if both are configured, they are not combined — one basis applies per rate card.

## BR-7
Only available agents participate in auto-assignment.

## BR-8
Agent can update only assigned orders currently in an `ACTIVE` assignment.

## BR-9
Delivered orders cannot transition to another status.

## BR-10
Tracking history cannot be modified.

## BR-11
Every status update triggers notifications.

## BR-12
Failed orders require rescheduling before reassignment.

## BR-13
Cancelled orders cannot be resumed.

## BR-14
Every admin override must be permanently logged.

## BR-15 **[NEW]**
Maximum delivery attempts per order = 3 (default, configurable). See FR-14.

## BR-16 **[NEW]**
Assignment acceptance window = 5 minutes (default, configurable). Non-response is treated as decline. See FR-8a.

## BR-17 **[NEW]**
Order creation is idempotent per (Customer, Idempotency-Key) for 24 hours.

## BR-18 **[NEW]**
Quotes expire 15 minutes after generation (default, configurable). Confirmation after expiry requires re-quoting.

---

# 7. Non-Functional Requirements

## Scalability
Support 10 Million+ Customers, 100,000+ Daily Deliveries. Application must support horizontal scaling.

## Availability
Minimum uptime: 99.9%.

## Reliability
No order loss. No tracking history loss.

## Maintainability
Architecture shall follow Clean Architecture, Layered Design, Dependency Injection, Configuration-driven Business Rules.

## Performance

| Operation | Target |
|-----------|--------|
| API Response | <300 ms |
| Rate Calculation | <50 ms |
| Agent Assignment | <1 second |
| Search | <2 seconds |
| Dashboard Load | <3 seconds |

## Observability
System shall provide Metrics, Tracing, Structured Logs, Alerts.

## Extensibility
Architecture shall support future addition of new pricing models, new order types, new notification providers without major code rewrites.

---

# 8. User Stories

(Unchanged from v1.0 — US-1 through US-7. See original PRD/SRS journeys for full detail.)

### US-1 — Customer: know delivery charges before ordering
### US-2 — Customer: track order progress
### US-3 — Customer: reschedule failed deliveries without support
### US-4 — Agent: nearby delivery assignments
### US-5 — Agent: simple dashboard
### US-6 — Admin: configurable pricing without deployment
### US-7 — Admin: override delivery statuses

### US-8 **[NEW]**
As a delivery agent, I want to accept or decline an assignment so that I am not forced into a delivery I cannot fulfill.

### US-9 **[NEW]**
As a customer, I want to cancel an order before it is picked up so that I am not billed for a delivery I no longer need.

---

# 9. Acceptance Criteria

(Unchanged — Order Creation, Rate Calculation, COD, Agent Assignment, Tracking, Failed Delivery — see v1.0 text.)

### Agent Assignment — Acceptance **[NEW]**
**Given** an agent is assigned an order, **When** the agent does not respond within the acceptance window, **Then** the assignment expires and the system attempts reassignment.

### Order Cancellation **[NEW]**
**Given** an order in status `Created` or `Confirmed`, **When** the customer cancels, **Then** the order moves to `Cancelled` and no further status transitions are permitted.

---

# 10. Validation Rules

- Length, Width, Height > 0 and ≤ 200 cm (configurable)
- Weight > 0 and ≤ 50 kg (configurable)
- Pickup Address is mandatory
- Drop Address is mandatory
- Pickup and Drop addresses cannot be identical (same address ID; identical postal code with different address is permitted and yields an intra-zone order)
- Email must be valid; unique per account
- Phone number must be valid (E.164 format); unique per account
- Payment Type is mandatory
- Order Type is mandatory
- Delivery date (for reschedule) cannot be in the past
- Pickup Zone must exist (resolvable via postal code → Area → Zone)
- Drop Zone must exist
- Matching active rate card must exist for (Order Type, Zone Type)
- Assigned agent must be active and available at assignment time

---

# 11. Edge Cases

(All v1.0 edge cases retained.) Additional:

- Agent declines assignment after acceptance window nearly expires (race with system auto-expiry) **[NEW]**
- Idempotency key reused with a different payload **[NEW]** — reject with 409 Conflict
- Order exceeds maximum reschedule/failed-attempt count **[NEW — now has a concrete limit, BR-15]**

---

# 12. Failure Scenarios

(Unchanged from v1.0.)

---

# 13. Performance Expectations

(Unchanged from v1.0 — table and concurrency figures retained.)

---

# 14. Security Requirements

(v1.0 list retained, with concrete parameters added:)

- JWT Authentication — access token 15 min, refresh token 30 days with rotation
- Role-Based Authorization (RBAC)
- Password Hashing — bcrypt/argon2, cost factor per current OWASP guidance
- HTTPS Only
- Input Validation
- SQL Injection Prevention (parameterized queries / ORM only)
- XSS Protection
- CSRF Protection (for cookie-based sessions, if used)
- API Rate Limiting — 100 req/min per IP (unauthenticated), 1000 req/min per authenticated user (both configurable)
- Request Throttling
- Secure Secret Management (env-based secrets, no secrets in source control)
- Encrypted Credentials
- Immutable Audit Logs
- Sensitive Data Masking (e.g., mask phone/email in agent-facing order views to protect customer PII — see Permissions Matrix note)
- Session Expiration
- Refresh Tokens
- Brute Force Protection — account lockout per FR-1
- Account Lockout — 5 attempts / 15 min lock (configurable)
- Secure HTTP Headers (HSTS, CSP, X-Content-Type-Options, etc.)
- Least Privilege Access

---

# 15. Assumptions

(Unchanged, plus:)

- Postal codes uniquely and unambiguously map to a single Area; overlapping/ambiguous postal codes are an operational data-quality issue for admins to resolve, not a system responsibility.
- Agent devices report location periodically (client responsibility); the backend does not poll devices.

---

# 16. Constraints

(Unchanged from v1.0.)

---

# 17. Future Enhancements (Out of Scope)

(Unchanged from v1.0.)

---

# End of Document