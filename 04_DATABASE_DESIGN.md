# 05_DATABASE_DESIGN.md
# Last-Mile Delivery Tracker — Database Design

**Version:** 1.1 (Reviewed)

> v1.0 named entities and relationships but omitted the fields needed to actually implement the assignment, zone-detection, and rate-versioning logic defined in the SRS. This revision adds entity attribute lists, cascade/delete rules, composite indexes needed for the <1s assignment and <50ms pricing targets, and explicit constraint definitions. Structure (entity list, relationship summary, migration order) is preserved.

## Purpose
Defines the logical data model, relationships, indexing strategy, and integrity rules. Target RDBMS: PostgreSQL (assumed for JSONB support in audit logs, partial/composite unique indexes, and range-type support for rate card effective dates).

---

# Core Entities & Key Attributes

## User
`id (UUID PK)`, `email (unique)`, `phone (unique)`, `password_hash`, `role (CUSTOMER|AGENT|ADMIN)`, `is_active`, `failed_login_count`, `locked_until`, `created_at`, `updated_at`, `deleted_at (soft delete)`

## CustomerProfile
`id (UUID PK)`, `user_id (FK → User, unique)`, `name`, `default_address_id (FK → Address, nullable)`

## AgentProfile
`id (UUID PK)`, `user_id (FK → User, unique)`, `name`, `zone_id (FK → Zone)` — operational zone, `availability (AVAILABLE|UNAVAILABLE)`, `is_active`, `current_lat (nullable)`, `current_lng (nullable)`, `location_updated_at (nullable)`, `max_concurrent_assignments (default configurable, e.g. 5)`

## AdminProfile
`id (UUID PK)`, `user_id (FK → User, unique)`, `name`

## Address
`id (UUID PK)`, `user_id (FK → User)`, `line1`, `line2`, `city`, `state`, `postal_code`, `country`, `is_default`, `deleted_at (soft delete)`

## Zone
`id (UUID PK)`, `name (unique)`, `is_active`, `deleted_at (soft delete)`

## Area
`id (UUID PK)`, `zone_id (FK → Zone)`, `postal_code (unique, indexed)`, `name`

## RateCard
`id (UUID PK)`, `order_type (B2B|B2C)`, `zone_type (INTRA|INTER)`, `cod_surcharge_basis (FLAT|PERCENT)`, `cod_surcharge_value`, `is_active`, `effective_from`, `effective_to (nullable = open-ended)`, `created_by (FK → User)`

## RateCardRule
`id (UUID PK)`, `rate_card_id (FK → RateCard)`, `min_weight_kg`, `max_weight_kg`, `rate_per_kg` or `flat_rate` — weight-slab pricing rows

## Order
`id (UUID PK)`, `customer_id (FK → User)`, `created_by (FK → User)` — supports admin-created orders, `pickup_address_snapshot (JSONB)`, `drop_address_snapshot (JSONB)` — denormalized at confirmation so later address edits/deletes don't mutate history, `pickup_zone_id (FK → Zone)`, `drop_zone_id (FK → Zone)`, `length_cm`, `width_cm`, `height_cm`, `actual_weight_kg`, `volumetric_weight_kg`, `billable_weight_kg`, `order_type (B2B|B2C)`, `payment_type (PREPAID|COD)`, `base_charge`, `cod_surcharge`, `total_charge`, `rate_card_id (FK → RateCard, nullable once superseded — retain for audit)`, `status (enum — see SRS FR-11)`, `quote_generated_at`, `quote_expires_at`, `idempotency_key (nullable, indexed)`, `failed_attempt_count (default 0)`, `version (int, optimistic lock)`, `created_at`, `updated_at`

## OrderAssignment
`id (UUID PK)`, `order_id (FK → Order)`, `agent_id (FK → AgentProfile)`, `status (PENDING_ACCEPTANCE|ACTIVE|EXPIRED|DECLINED|COMPLETED)`, `assignment_type (MANUAL|AUTO)`, `nominated_at`, `acceptance_deadline`, `responded_at (nullable)`, `created_at`

## TrackingEvent
`id (UUID PK)`, `order_id (FK → Order)`, `previous_status`, `new_status`, `actor_id (FK → User)`, `actor_role`, `remarks (nullable)`, `latitude (nullable)`, `longitude (nullable)`, `created_at` — append-only, no `updated_at`, no update/delete permitted at the application layer

## Notification
`id (UUID PK)`, `order_id (FK → Order, nullable for non-order notifications)`, `user_id (FK → User)`, `channel (EMAIL|SMS)`, `event_type`, `status (PENDING|SENT|FAILED)`, `retry_count`, `last_attempted_at`, `created_at`

## AuditLog
`id (UUID PK)`, `actor_id (FK → User)`, `action`, `entity_type`, `entity_id`, `before_state (JSONB, nullable)`, `after_state (JSONB, nullable)`, `created_at` — immutable, no update/delete

---

# Relationship Summary

- User 1:N Address
- User 1:N Order (as customer)
- User 1:N Order (as creator, for admin-created orders)
- Zone 1:N Area
- Zone 1:N AgentProfile (operational zone)
- Order 1:N TrackingEvent
- Order 1:N OrderAssignment
- Order 1:N Notification
- Agent 1:N OrderAssignment
- RateCard 1:N RateCardRule
- User 1:1 CustomerProfile / AgentProfile / AdminProfile (via role)

---

# Primary Key Strategy
UUID v4 for all entities. Foreign keys enforced. Soft delete where appropriate (`deleted_at`). Immutable tracking and audit records (no `updated_at`, application enforces append-only).

---

# Cascade / Delete Rules **[NEW — unspecified in v1.0]**

| Parent | Child | On Parent Delete |
|---|---|---|
| User | Address | Soft-delete cascades (address hidden, not physically removed) |
| User | Order | Restrict — a user with any order cannot be hard-deleted; soft-delete only |
| Zone | Area | Restrict if Area rows exist; soft-delete Zone instead |
| Zone | AgentProfile.zone_id | Restrict — reassign agents before deactivating a zone |
| Order | TrackingEvent | Restrict (never cascade-delete; tracking is permanent) |
| Order | OrderAssignment | Restrict |
| RateCard | RateCardRule | Cascade (rules are owned by the card) |
| RateCard | Order.rate_card_id | Set NULL on hard-delete (not expected in practice — rate cards are deactivated, never deleted) |

No entity referenced by `Order`, `TrackingEvent`, or `AuditLog` is ever hard-deleted in normal operation; all "delete" operations in the admin UI are soft deletes.

---

# Suggested Indexes

**v1.0 base set (retained):**
- users(email), users(phone)
- orders(status), orders(customer_id), orders(agent_id) *(note: agent reference lives on `OrderAssignment`, not `Order` — see composite index below)*
- orders(created_at)
- tracking_events(order_id, created_at)
- notifications(status)

**Added [NEW — required to hit stated performance targets]:**
- `areas(postal_code)` — unique, required for <50ms zone detection
- `rate_cards(order_type, zone_type, is_active, effective_from, effective_to)` — composite, required for <50ms rate lookup
- `agent_profiles(zone_id, availability, is_active)` — composite, required for <1s auto-assignment candidate search
- `order_assignments(order_id, status)` — enforce/query single active assignment per order
- `order_assignments(agent_id, status)` — agent's current load for concurrency cap check
- `orders(idempotency_key)` — unique partial index where not null
- `notifications(order_id, event_type, channel)` — for retry/lookup

---

# Constraints

- One active (`PENDING_ACCEPTANCE` or `ACTIVE`) `OrderAssignment` per order — enforced via partial unique index on `(order_id) WHERE status IN ('PENDING_ACCEPTANCE','ACTIVE')`.
- Active rate card uniqueness: no two `RateCard` rows with the same `(order_type, zone_type)` may have overlapping `[effective_from, effective_to)` ranges while `is_active = true` — enforced via a PostgreSQL exclusion constraint (`EXCLUDE USING gist`) or equivalent application-level transactional check.
- Positive dimensions and weight: CHECK constraints (`length_cm > 0 AND length_cm <= 200`, etc., matching SRS §10 bounds).
- Valid status transitions only — enforced in the service layer (Order aggregate), not at the DB constraint level, since transition validity depends on the full state machine.
- `orders.version` optimistic-lock column incremented on every update; concurrent conflicting writes are rejected (addresses "Concurrent admin overrides" edge case).
- `areas.postal_code` unique — one postal code maps to exactly one Area/Zone (SRS assumption, §15).

---

# Migration Strategy

1. Users
2. Addresses
3. Zones
4. Areas
5. Rate Cards (+ RateCardRules)
6. Agent/Customer/Admin Profiles
7. Orders
8. Assignments
9. Tracking
10. Notifications
11. Audit Logs