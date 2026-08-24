# CONTEXT.md

# Last-Mile Delivery Tracker

## AI Implementation Context

---

# 1. Project Overview

This project is a production-grade Last-Mile Delivery Tracker that simulates the workflow of a real logistics company.

The application enables:

- Customers to create and track deliveries
- Admins to manage logistics operations
- Delivery Agents to execute deliveries

The system must support:

- Intelligent pricing
- Dynamic agent assignment
- Real-time tracking
- Immutable tracking history
- Email notifications
- Failed delivery rescheduling
- Role-based authentication
- Production-ready architecture

The objective is **maintainability, scalability, correctness, and clean architecture**.

Every implementation decision must align with these goals.

---

# 2. Technology Stack

## Frontend

- React
- TypeScript
- Vite
- TailwindCSS
- Shadcn/UI
- TanStack Query
- React Router
- React Hook Form
- Zod

---

## Backend

- Node.js
- Express
- TypeScript
- Prisma ORM

---

## Database

- PostgreSQL

---

## Authentication

- JWT Access Token
- Refresh Token

---

## Notifications

- Resend Email API
- Twilio SMS (optional)

---

## Deployment

Frontend

- Vercel

Backend

- Railway / Render

Database

- Neon PostgreSQL

---

# 3. Architecture Principles

The project follows Clean Architecture.

```
Client

↓

Routes

↓

Controllers

↓

Services

↓

Repositories

↓

Database
```

Rules:

- Controllers NEVER contain business logic.
- Services contain all business logic.
- Repositories only interact with Prisma.
- Routes only define endpoints.
- DTOs validate requests.
- Middleware handles cross-cutting concerns.
- Utilities remain stateless.
- Shared helpers must not depend on business modules.

---

# 4. Core Business Rules

## Order Pricing

Delivery charge is determined by:

1. Detect Pickup Zone
2. Detect Drop Zone
3. Calculate Volumetric Weight

```
(L × B × H) / 5000
```

4. Billable Weight

```
max(actualWeight, volumetricWeight)
```

5. Select Rate Card

Depends on

- B2B / B2C

AND

- Intra Zone / Inter Zone

6. Multiply

```
Billable Weight × Rate
```

7. Apply COD surcharge

If payment type = COD

Final charge

```
Base Charge + COD Surcharge
```

NO HARDCODED VALUES.

Everything comes from database tables.

---

## Agent Assignment

Manual assignment

OR

Auto Assignment

Auto Assignment rules

- Agent must be active
- Agent must be available
- Agent belongs to pickup zone
- If location exists:
  choose nearest available agent
- If no location:
  choose least busy available agent

---

## Order Lifecycle

Allowed status flow

```
CREATED

↓

ASSIGNED

↓

PICKED_UP

↓

IN_TRANSIT

↓

OUT_FOR_DELIVERY

↓

DELIVERED
```

Failure flow

```
OUT_FOR_DELIVERY

↓

FAILED

↓

RESCHEDULED

↓

ASSIGNED

↓

PICKED_UP
```

Status cannot move backwards.

Illegal transitions must be rejected.

---

## Tracking History

Every status update creates an immutable record.

Never update history rows.

Never delete history.

Every history record stores

- timestamp
- actor
- role
- old status
- new status
- remarks

---

# 5. Authentication Rules

Three roles exist.

```
ADMIN

CUSTOMER

DELIVERY_AGENT
```

Authentication

JWT

Authorization

Role Based

Every protected endpoint requires middleware.

Never trust client role.

Always verify using JWT.

---

# 6. API Principles

RESTful naming only.

Examples

Good

```
POST /orders

GET /orders/:id

PATCH /orders/:id/status
```

Bad

```
/createOrder

/getAllOrders

/updateStatus
```

Response format

```json
{
  "success": true,
  "message": "",
  "data": {}
}
```

Errors

```json
{
  "success": false,
  "message": "",
  "errors": []
}
```

---

# 7. Database Principles

Every table

- UUID Primary Key
- createdAt
- updatedAt

Soft delete only if required.

Indexes

Add indexes on

- status
- zoneId
- customerId
- deliveryAgentId
- email

Use foreign keys everywhere.

Never duplicate data.

Normalize.

---

# 8. Validation Rules

Validation belongs at API boundary.

Use Zod.

Validate

- request body
- params
- query

Never trust frontend.

---

# 9. Logging

Every request logs

- request id
- endpoint
- method
- response time
- user id

Errors

Must include

- stack trace
- request id

Never log

- passwords
- JWT
- secrets

---

# 10. Error Handling

Single global error middleware.

Never expose stack traces.

Return proper HTTP codes.

400

Validation

401

Unauthorized

403

Forbidden

404

Not Found

409

Conflict

422

Business Rule Failure

500

Unexpected Error

---

# 11. Code Style

Prefer

Small functions

Single responsibility

Early return

Dependency injection

Avoid

Nested conditionals

Huge controllers

Duplicate logic

Magic strings

Hardcoded business rules

---

# 12. Naming Conventions

Variables

camelCase

Functions

camelCase

Components

PascalCase

Files

kebab-case

Database

snake_case

Enums

UPPER_CASE

Constants

UPPER_CASE

---

# 13. Testing Standards

Every feature requires

Unit Tests

Integration Tests

Validation Tests

Permission Tests

Edge Case Tests

Business Rule Tests

---

# 14. Git Rules

Small commits only.

Examples

```
feat(auth)

feat(rate-engine)

feat(order-service)

fix(agent-assignment)

refactor(notification-service)
```

---

# 15. AI Coding Rules

Before modifying code

Read related files.

Never rewrite entire files.

Reuse existing utilities.

Never duplicate logic.

Never hardcode configuration.

Never ignore TypeScript errors.

Run linting after every change.

Run tests before completion.

Explain every modified file.

If requirements are ambiguous,

STOP

Ask for clarification.

Never assume.

---

# 16. Definition of Success

The implementation is successful when

- No business rules are hardcoded.
- Architecture follows Clean Architecture.
- Every endpoint is documented.
- All validation exists.
- Status history is immutable.
- Pricing engine is configurable.
- Agent assignment is deterministic.
- Authentication is secure.
- UI is responsive.
- Tests pass.
- Documentation remains synchronized with implementation.