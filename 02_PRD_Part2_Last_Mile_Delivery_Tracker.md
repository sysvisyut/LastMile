# Product Requirements Document (PRD)
# Part 2 — Feature Specifications & Functional Workflows

> Reviewed against SRS v1.1. Changes: §16.6 now reflects the assignment-acceptance step (FR-8a); §16.7 adds Cancelled transitions and attempt-limit note; §16.9 aligns notification channels with SRS FR-13 (email-for-all, SMS-for-critical); §18 adds cancellation and idempotency rules. All other sections unchanged.

---

# 16. Feature Specifications

## 16.1 Customer Registration
*(unchanged — see v1.0)*

### Objective
Allow new customers to create an account securely.

### Flow
1. User opens registration page.
2. Enters name, email, phone, password.
3. System validates input.
4. Account is created.
5. Verification email is sent.
6. User logs in.

### Validation
Email unique. Phone unique. Strong password (min 8 chars, upper/lower/digit — matches SRS security baseline).

### Success
Customer account is active.

---

## 16.2 Login
*(unchanged)*

1. Enter email and password.
2. Credentials validated.
3. JWT issued (access + refresh — see SRS FR-1).
4. Redirect to dashboard.

### Failure Cases
Invalid credentials, Locked account (SRS FR-1 lockout), Unverified account.

---

## 16.3 Address Management

Customer can add, edit, delete (unused), mark default address.

**"Unused" defined [clarified]:** an address is deletable only if it is not referenced by any order in a non-terminal status (i.e., not `Created`, `Confirmed`, `Assigned`, `Picked Up`, `In Transit`, `Out For Delivery`). Addresses referenced only by terminal-state orders (`Delivered`, `Failed`, `Cancelled`) may be deleted; historical orders retain a denormalized address snapshot so tracking history is unaffected (see Database Design).

Validation: required address fields, valid postal code (must resolve to a mapped Area — SRS FR-4), address belongs to customer.

---

## 16.4 Create Order

### Inputs
Pickup address, drop address, length, width, height, weight, order type, payment type.

### Workflow
1. Validate input.
2. Detect pickup zone.
3. Detect drop zone.
4. Calculate volumetric weight.
5. Determine billable weight.
6. Lookup active rate card.
7. Apply COD surcharge if applicable.
8. Show quotation (valid 15 minutes — SRS BR-18).
9. Customer confirms (idempotent via Idempotency-Key — SRS BR-17).
10. Order created in status `Created`, immediately moved to `Confirmed`.

---

## 16.5 Pricing Engine
*(unchanged — see SRS FR-5 for authoritative detail)*

Displayed breakdown: actual weight, volumetric weight, billable weight, base rate, COD surcharge, final charge.

---

## 16.6 Agent Assignment

### Manual
Admin selects an eligible agent. The selected agent still goes through the acceptance step below (FR-8a) — manual assignment is a *nomination*, not an unconditional bind.

### Automatic
System:
1. Finds available, active agents whose zone covers the pickup zone and who are under their concurrent-assignment cap.
2. Ranks by distance to pickup (fresh location data) or zone match (fallback).
3. Nominates the best candidate.
4. Records the nomination as `PENDING_ACCEPTANCE`.

### Acceptance step **[NEW — was missing in v1.0, contradicted by PRD Journey 3 which described "Agent accepts assignment"]**
5. Agent has a configurable window (default 5 min) to accept or decline.
6. Accept → order status becomes `Assigned`.
7. Decline / timeout → nomination expires, candidate excluded from re-search, system retries auto-assignment.

If no candidate is found (initially or after repeated declines): move order to Pending Assignment.

---

## 16.7 Delivery Status

Supported transitions:

```
Created → Confirmed → Assigned → Picked Up → In Transit → Out For Delivery → Delivered
```

Failure path:
```
Out For Delivery → Failed → Rescheduled → Assigned
```

Cancellation path **[NEW]**:
```
Created | Confirmed → Cancelled   (customer or admin)
Assigned | Picked Up | In Transit | Out For Delivery | Failed → Cancelled   (admin only)
```

Cancelled and Delivered are terminal — no further transitions (SRS BR-9, BR-13).

A `Failed` order may only return to `Rescheduled → Assigned` up to the configured attempt limit (default 3 — SRS FR-14/BR-15); beyond that it remains `Failed` pending manual admin resolution.

Invalid transitions must be rejected.

---

## 16.8 Tracking Timeline

Every event stores timestamp, previous status, new status, actor, remarks, location (optional). Timeline is immutable.

---

## 16.9 Notifications

**Channel policy (aligned with SRS FR-13 — this replaces the v1.0 matrix, which was inconsistent):**

| Event | Email | SMS |
|---|:---:|:---:|
| Order Confirmed | ✓ | ✓ |
| Assignment | ✓ | ✓ |
| Pickup | ✓ | – |
| Transit | ✓ | – |
| Out for delivery | ✓ | ✓ |
| Delivered | ✓ | ✓ |
| Failed | ✓ | ✓ |
| Rescheduled | ✓ | ✓ |
| Cancelled | ✓ | – |

Delivery must be asynchronous (queued, not inline with the triggering request). Retries attempted on provider failure (see §18 for retry policy).

---

## 16.10 Failed Delivery

Store failure reason, attempt number, timestamp. Customer chooses a new delivery date (must be a future date). System creates a new assignment request, notifies admin, notifies customer. Subject to the 3-attempt cap (SRS FR-14).

---

# 17. Business Workflows

## Workflow A — Customer Order
Customer → Create Order → View Quote → Confirm → Assignment Nomination → Agent Accepts → Delivery → Tracking → Delivered

## Workflow B — Admin Order
Admin → Create Order → Customer Selected → Assignment Nomination → Agent Accepts → Delivery

## Workflow C — Failed Delivery
Delivery Attempt → Failed → Notify Customer → Customer Reschedules (if attempts remain) → New Assignment → Delivery Retry

## Workflow D — Cancellation **[NEW]**
Order (pre-Assigned) → Customer/Admin Cancels → Notify Customer/Admin → Terminal

---

# 18. Product Rules

- Quotes expire after 15 minutes (default, configurable).
- Order data becomes read-only after confirmation except allowed fields (delivery date on reschedule, admin override fields).
- Only one active (`ACTIVE` or `PENDING_ACCEPTANCE`) assignment per order at a time.
- Tracking events are append-only.
- Notification failures never roll back business operations; failed sends are retried with exponential backoff up to a configured max attempt count, then marked `FAILED` and surfaced to admin.
- Order creation is idempotent per (Customer, Idempotency-Key) for 24 hours. **[NEW]**
- Maximum 3 failed-delivery attempts per order before manual admin resolution is required. **[NEW]**

---

# End of Part 2