# 05_API_CONTRACT.md
# REST API Contract

## Standards

- RESTful
- JSON
- JWT Authentication
- RFC7807-style error responses
- Versioned: /api/v1

---

# Authentication

POST /auth/register
POST /auth/login
POST /auth/refresh
POST /auth/logout

---

# Customers

GET /customers/me
PATCH /customers/me

---

# Orders

POST /orders
GET /orders
GET /orders/{id}
PATCH /orders/{id}/confirm
POST /orders/{id}/reschedule

---

# Tracking

GET /orders/{id}/tracking

---

# Assignments

POST /orders/{id}/assign
POST /orders/{id}/auto-assign

---

# Agent

GET /agent/orders
PATCH /agent/orders/{id}/status

---

# Admin

CRUD /zones
CRUD /areas
CRUD /rate-cards
CRUD /agents

---

# Common Response

{
  "success": true,
  "data": {},
  "meta": {},
  "errors": []
}

---

# HTTP Status Codes

200 OK
201 Created
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
422 Validation Error
500 Internal Server Error
