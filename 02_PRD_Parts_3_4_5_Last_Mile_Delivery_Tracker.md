# Product Requirements Document (PRD)
# Part 3 — User Journeys, UX Flows, Permissions, Notifications, Acceptance Criteria, Risks

> Reviewed against SRS v1.1. Changes: Journey 2 and 3 updated for the assignment-acceptance step; Permissions Matrix adds Cancel Order and PII-masking notes; Notification Matrix replaced to match SRS FR-13 exactly (previously inconsistent); Edge Cases cross-referenced to concrete limits now defined in the SRS; Risks table gets two new rows.

---

# Part 3 — User Journeys & UX Flows

## 19. User Journeys

### Journey 1 — Customer Places an Order
1. Register/Login
2. Open "Create Order"
3. Enter pickup and drop addresses
4. Enter package dimensions and weight
5. Select B2B/B2C
6. Select Prepaid/COD
7. System calculates charges
8. Review quotation (15-min validity)
9. Confirm order
10. Order created
11. Assignment nomination begins
12. Customer receives notifications
13. Customer tracks delivery
14. Order delivered

### Journey 2 — Admin Creates Order
1. Login
2. Select customer
3. Enter order details
4. Review quotation
5. Create order
6. Assign manually (nomination) or trigger auto-assignment
7. Agent accepts nomination *(added — see SRS FR-8a)*

### Journey 3 — Delivery Agent
1. Login
2. View assigned orders (nominations pending acceptance)
3. **Accept or decline nomination within the acceptance window** *(clarified — this is the authoritative "accept assignment" step referenced ambiguously in v1.0)*
4. Pick up package
5. Update delivery statuses
6. Mark delivered or failed

### Journey 4 — Failed Delivery
1. Agent marks Failed
2. Failure reason captured
3. Customer notified
4. Customer selects new delivery date (if attempts remain — cap of 3)
5. System requests reassignment
6. New delivery attempt begins

### Journey 5 — Cancellation **[NEW]**
1. Customer (pre-Assigned) or Admin (any non-terminal state) initiates cancellation
2. System validates current status permits cancellation
3. Order moves to `Cancelled`, tracking event recorded
4. Customer and admin notified

---

# 20. UX Flows

## Customer
```
Home
 ├── Login
 ├── Register
 └── Dashboard
      ├── Create Order
      ├── Active Orders
      ├── Order History
      ├── Profile
      └── Addresses
```

## Admin
```
Dashboard
 ├── Orders
 ├── Customers
 ├── Agents
 ├── Zones
 ├── Rate Cards
 ├── Audit Logs
 └── Settings
```

## Delivery Agent
```
Dashboard
 ├── Assigned Orders (incl. Pending Acceptance)
 ├── Active Delivery
 ├── Completed
 └── Profile
```

---

# 21. Permissions Matrix

| Feature | Customer | Agent | Admin |
|----------|:--------:|:-----:|:-----:|
| Register/Login | ✓ | ✓ | ✓ |
| Create Order | ✓ | ✗ | ✓ |
| Cancel Order | ✓ (pre-Assigned only) | ✗ | ✓ (any non-terminal) |
| View Own Orders | ✓ | ✗ | ✓ |
| View Assigned Orders | ✗ | ✓ | ✓ |
| Accept/Decline Assignment | ✗ | ✓ | ✗ |
| Update Status | ✗ | ✓ | ✓ |
| Override Status | ✗ | ✗ | ✓ |
| Manage Zones | ✗ | ✗ | ✓ |
| Manage Rate Cards | ✗ | ✗ | ✓ |
| Assign Agents | ✗ | ✗ | ✓ |
| Audit Logs | ✗ | ✗ | ✓ |

**PII note [NEW]:** Agents may view customer name, drop address, and phone (needed for delivery execution) but not email or payment details; admin has full visibility. This follows SRS §14 "Sensitive Data Masking."

---

# 22. Notification Matrix

**(Replaces v1.0 table, which conflicted with SRS FR-13. This is now identical to PRD Part 2 §16.9 and SRS FR-13 — kept here as the single reference; do not re-derive elsewhere.)**

| Event | Customer | Agent | Admin |
|-------|----------|-------|-------|
| Order Confirmed | Email/SMS | – | Dashboard |
| Agent Assigned | Email/SMS | Dashboard | Dashboard |
| Picked Up | Email | Dashboard | Dashboard |
| In Transit | Email | Dashboard | Dashboard |
| Out for Delivery | Email/SMS | Dashboard | Dashboard |
| Delivered | Email/SMS | Dashboard | Dashboard |
| Failed | Email/SMS | Dashboard | Dashboard |
| Rescheduled | Email/SMS | Dashboard | Dashboard |
| Cancelled | Email | – | Dashboard |

---

# Part 4 — Acceptance Criteria, Error Handling & Policies

# 23. Acceptance Criteria

## Authentication
User can register. User can log in. Invalid credentials are rejected. Account locks after 5 failed attempts (SRS FR-1).

## Order Creation
Quote shown before confirmation. Order created only after confirmation. Duplicate submission (same Idempotency-Key) does not create a second order.

## Pricing
Uses higher of actual and volumetric weight. Correct rate card selected. COD surcharge applied when required. Expired quotes force re-quoting.

## Assignment
Manual and automatic assignment both supported. Nearest eligible available agent selected. Agent must accept within the window or the assignment is re-attempted.

## Cancellation **[NEW]**
Customer cancellation is rejected once status passes `Confirmed`. Admin cancellation is accepted for any non-terminal status.

## Tracking
Every state change recorded. History immutable.

## Notifications
Triggered for every major event per the channel policy in §22. Failures retried asynchronously with bounded retry count.

---

# 24. Error Handling

| Scenario | Expected Behaviour |
|----------|--------------------|
| Invalid address | Show validation error |
| Missing rate card | Prevent order creation |
| No available agent | Queue for assignment |
| Assignment declined/expired | Auto re-attempt assignment |
| Notification failure | Retry in background, bounded attempts, then mark failed and alert admin |
| Database timeout | Retry/return graceful error |
| Duplicate request | Reject idempotently (return original result for matching key) |
| Reschedule limit exceeded | Reject; order remains `Failed` pending admin action |

---

# 25. Edge Cases

*(v1.0 list retained; each item below now has a defined system behavior via the referenced SRS rule where previously undefined.)*

- Pickup and drop in same zone → intra-zone pricing
- Pickup equals drop (same address ID) → rejected at validation (SRS §10)
- Missing rate card → order creation blocked
- Agent becomes unavailable during assignment → excluded from ranking; if already nominated, treated as decline
- Multiple equally-near agents → deterministic tiebreak (e.g., lowest agent ID) to keep assignment reproducible
- Duplicate status update → rejected (idempotent no-op if identical, error if conflicting)
- Concurrent admin overrides → optimistic locking on Order (version column) rejects the stale writer with 409
- Quote expires before confirmation → re-quote required (SRS BR-18)
- Customer refreshes payment/confirmation page → idempotency key prevents duplicate order
- Notification provider outage → queued retry, bounded attempts
- Zone removed while active orders exist → soft-delete only, historical orders unaffected (SRS FR-16)
- Rate card modified during checkout → quote snapshot honored until expiry (SRS FR-17)
- Reschedule requested beyond attempt cap → rejected (SRS FR-14/BR-15)

---

# 26. Product Policies
Immutable tracking history; soft delete for operational entities; audit every administrative action; configuration over hardcoding; stateless APIs; asynchronous notifications; principle of least privilege.

---

# Part 5 — Risks, Roadmap & Final Consolidation

# 27. Risks

| Risk | Mitigation |
|------|------------|
| Incorrect zone mapping | Validation and admin tools; reject unmapped postal codes at order creation rather than silently misassigning |
| Pricing misconfiguration | Versioned rate cards with DB-enforced non-overlapping active ranges |
| Notification outage | Retry queue with bounded attempts and admin alerting |
| Agent overload | Availability checks + concurrent-assignment cap per agent |
| High traffic | Horizontal scaling, stateless API tier |
| Assignment thrashing from repeated declines **[NEW]** | Bounded re-attempt count before falling back to Pending Assignment queue for manual handling |
| Race conditions on concurrent order/agent writes **[NEW]** | Optimistic locking (version column) on Order and OrderAssignment |

---

# 28. Assumptions
Zone data is maintained by administrators. Agents update availability and location honestly. External providers remain reasonably available. Customers provide accurate package dimensions.

---

# 29. Product Roadmap

## Release 1
Authentication, Orders (incl. cancellation), Pricing, Assignment (incl. acceptance), Tracking, Notifications.

## Release 2
Analytics, Reports, Bulk operations, Map visualization.

## Release 3
AI route optimization, Mobile apps, Push notifications, ETA prediction.

---

# 30. Appendix

## Glossary
COD — Cash on Delivery. B2B — Business to Business. B2C — Business to Consumer. RBAC — Role-Based Access Control. SLA — Service Level Agreement.

---

# 31. PRD Sign-off Checklist
Product goals defined. User personas documented. User journeys completed. Feature scope finalized. Acceptance criteria documented. Risks identified. Roadmap established. Cross-document consistency verified against SRS v1.1.

---

# End of Product Requirements Document