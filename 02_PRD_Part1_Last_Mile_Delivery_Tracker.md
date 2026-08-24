# Product Requirements Document (PRD)
## Last-Mile Delivery Tracker

**Version:** 1.1 (Reviewed)
**Status:** Approved for Implementation
**Document Owner:** Product Team
**Target Audience:** Product Managers, Software Architects, Backend Engineers, Frontend Engineers, QA Engineers, DevOps Engineers, AI Coding Agents

> Reviewed against SRS v1.1. No structural changes required in this part; §9 (Product Scope) is annotated with two clarifications for consistency with SRS FR-11 (Cancelled status) and FR-8a (assignment acceptance).

---

# Part 1 — Product Vision, Goals, Personas & Success Metrics

## 1. Document Purpose

This Product Requirements Document (PRD) translates the Software Requirements Specification (SRS) into a product blueprint. While the SRS defines **what** the system must do, this PRD explains why the product exists, who will use it, how users interact with it, what business problems it solves, how features should behave, and how engineering teams should prioritize implementation.

---

## 2. Product Overview

### Product Name
**Last-Mile Delivery Tracker**

### Product Category
Enterprise Logistics Platform

### Target Industry
Courier Services, Hyperlocal Delivery, E-commerce Logistics, Retail Distribution, Warehouse Operations, Third-Party Logistics (3PL)

### Vision Statement
> Build a modern, scalable, and configurable logistics platform that automates pricing, intelligent delivery assignment, delivery tracking, and customer communication while remaining flexible enough to support future business growth without requiring code changes.

### Product Mission
Reduce manual logistics operations through automation while providing complete transparency to customers and administrators.

---

## 3. Problem Statement

Traditional logistics systems suffer from manual pricing, hardcoded business rules, manual delivery assignment, poor delivery visibility, limited customer communication, lack of auditability, and difficult operational management. These issues result in higher operational costs, delivery delays, incorrect pricing, customer dissatisfaction, and reduced scalability. The proposed system addresses these problems through configurable automation and intelligent workflows.

---

## 4. Product Goals

### Primary Goals
- Automate delivery charge calculation.
- Automate delivery agent assignment.
- Provide real-time delivery tracking.
- Improve customer communication.
- Provide configurable pricing without code changes.
- Maintain complete audit history.
- Scale to enterprise workloads.

---

## 5. Business Objectives

Reduce operational effort; increase delivery transparency; minimize pricing mistakes; improve delivery success rate; reduce assignment time; improve customer satisfaction; enable business rule flexibility.

---

## 6. Success Metrics (KPIs)

| KPI | Target |
|------|--------|
| Pricing Accuracy | 99.99% |
| Auto Assignment Success | 95% |
| Average Assignment Time | < 1 second |
| Notification Success | 99% |
| Delivery Success Rate | 95% |
| Failed Delivery Rescheduling | 100% |
| Average API Response | < 300 ms |
| System Availability | 99.9% |
| Tracking Accuracy | 100% |
| Rate Configuration | No deployment required |
| Assignment Acceptance Rate | ≥ 90% within acceptance window *(new — tracks FR-8a health)* |

---

## 7. Target Users

### Customer
Needs: simple booking, transparent pricing, real-time tracking, reliable communication, easy rescheduling.

### Delivery Agent
Needs: simple workflow, clear assignments, minimal clicks, fast status updates, the ability to decline an assignment that doesn't fit their route.

### Administrator
Needs: operational control, visibility, configuration, monitoring, reporting.

---

## 8. User Personas

### Rahul — Customer
Wants quick booking, accurate pricing, live tracking.

### Priya — Operations Admin
Manages deliveries, configures pricing, assigns agents.

### Arjun — Delivery Agent
Wants nearby deliveries, a simple dashboard, updates delivery status.

---

## 9. Product Scope

### Included
- Authentication
- Order Creation
- Rate Calculation
- Zone Detection
- Auto Assignment (with agent acceptance step — SRS FR-8a)
- Manual Assignment
- Order Cancellation (customer pre-Assigned, admin any non-terminal state — SRS FR-11) *(clarified)*
- Delivery Tracking
- Tracking Timeline
- Notifications
- Failed Delivery Rescheduling (capped at 3 attempts — SRS FR-14) *(clarified)*
- Admin Dashboard
- Agent Dashboard
- Rate Card Management
- Zone Management
- Audit Logs

### Excluded
Payment Gateway, Warehouse Management, Fleet Management, Route Optimization, Inventory, Mobile Apps, International Deliveries.

---

## 10. Product Principles
Simple, Configurable, Transparent, Reliable, Secure, Scalable, Extensible.

---

## 11. Product Features

### Customer
Register/Login, Manage Profile, Manage Addresses, Create Order, View Price Quote, Confirm Order, Cancel Order, Track Delivery, View Order History, Reschedule Failed Delivery.

### Administrator
Dashboard, Customer Management, Agent Management, Zone Management, Rate Card Management, Manual & Auto Assignment, Order Monitoring, Status Override, Order Cancellation, Audit Logs.

### Delivery Agent
Login, View Assigned Orders, Accept/Decline Assignment, Update Delivery Status, Toggle Availability, Update Current Location.

---

## 12. Feature Priority (MoSCoW)

### Must Have
Authentication, Orders, Pricing Engine, Tracking, Assignment (incl. acceptance flow), Notifications, RBAC, Rate Cards, Zones.

### Should Have
Analytics, Order Export, Advanced Filters, Retry Notifications.

### Could Have
Dark Mode, Maps, CSV Import, Bulk Assignment.

### Won't Have
AI Route Optimization, Warehouse Module, Inventory Module, Native Mobile Apps.

---

## 13. Product Constraints
No hardcoded pricing, no hardcoded business rules, immutable tracking history, asynchronous notifications, horizontal scalability, auditable admin actions.

---

## 14. Assumptions
Accurate zones maintained by admins; agents update location; customers provide valid package details; external notification providers are available; payments are handled externally.

---

## 15. Product Success Definition

The product is successful when customers complete end-to-end booking, pricing is calculated correctly, agents are assigned successfully, notifications are delivered, tracking history is complete and immutable, administrators configure the system without code changes, and the platform demonstrates production-grade scalability, security, and reliability.