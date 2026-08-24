# 06_BACKEND_ARCHITECTURE.md
# Backend Architecture

## Style

- Modular Monolith
- Clean Architecture
- DDD-inspired

---

# Modules

- auth
- users
- addresses
- orders
- pricing
- zones
- rate-cards
- agents
- assignments
- tracking
- notifications
- audit

Each module contains:

- controller
- service
- repository
- dto
- validator
- entity
- mapper
- tests

---

# Request Flow

HTTP
→ Controller
→ Validation
→ Use Case
→ Repository
→ Database

---

# Background Jobs

- Email
- SMS
- Retry
- Assignment Retry

---

# Cross-Cutting Concerns

- Logging
- Metrics
- RBAC
- Validation
- Exception Filters
- Transactions

---

# Design Principles

- SOLID
- Dependency Injection
- Configuration over hardcoding
- Immutable history
- Idempotent write operations where applicable
