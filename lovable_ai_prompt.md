# Customer Management System (CMS) – Product Requirements and SRS

This document consolidates and clarifies the project requirements for the Customer Management System (CMS), aligning them with an actionable, engineering-ready specification. It fixes typos, standardizes terminology, and adds critical details (workflows, SLAs, billing, security, non-functional targets, and operations) to reduce ambiguity during implementation.


## 1. Introduction
The Customer Management System (CMS) is a centralized web platform that digitizes the full customer-service lifecycle. It enables customers to register, request services, track progress, make payments, receive notifications, and rate delivered work. Internal users manage, allocate, and execute service requests across multiple departments through structured workflows with approvals and automated communications.

Goal: Improve operational efficiency, transparency, customer satisfaction, and revenue integrity through process automation.


## 2. Objectives
- Provide customers with a self-service portal for account and service management.
- Digitize and track service request workflows end-to-end.
- Automate routing/assignment across departments and roles.
- Enable approvals, escalations, and SLA tracking.
- Integrate billing/invoicing and payment recording (and online payment integration as a phase).
- Send notifications for workflow, approvals, billing, and other events.
- Monitor service usage (e.g., bandwidth) for network-related services.
- Collect ratings/feedback for performance and accountability.
- Provide dashboards and analytics for operational oversight.


## 3. Scope
Included Modules:
- Customer Registration & Authentication
- Service Catalog & Service Requests (with tracking IDs)
- Departmental Workflow Execution (steps, assignments, approvals)
- Billing & Invoicing, Payment Recording (online integration optional in Phase 2)
- Notifications (email, in-app; optional future SMS)
- Usage Monitoring (for networking services)
- Ratings & Feedback
- Administration (users, departments, roles, services, SLAs)
- Reporting & Analytics
- Audit Logging

Out of Scope (initial MVP):
- Mobile applications, chat support, advanced analytics, asset management (Phase 3)


## 4. Actors and Roles
- Customer: Creates service requests, makes payments, views usage, rates services.
- Office User: Reviews and forwards/assigns requests to departments.
- Department Admin: Oversees department requests, assigns tasks to staff, resolves/escalates.
- Staff/Engineer: Executes tasks and updates status/deliverables.
- Account/Finance: Handles invoicing, payments, reconciliation.
- Admin: System configuration, user/role management, full visibility.


## 5. Glossary
- Service: An offering customers can request (e.g., Network Installation).
- Service Request (SR): A customer-initiated request for a service; has a unique Tracking ID.
- Workflow: A predefined sequence of steps that an SR follows, possibly with branches.
- Workflow Instance: The runtime execution of a Workflow for a specific SR.
- Step: A unit of work in a workflow; may require human action, approval, or automated checks.
- Ticket: Interchangeable term with SR for support/issue handling; use “Service Request” consistently.
- Approval: A decision step (approve/reject) required by role(s) before proceeding.
- SLA: Service Level Agreement targets (e.g., respond in X hours, resolve in Y hours).
- Notification: Email or in-app alert triggered by events.
- Rating: Customer feedback (1–5) and comments after completion.


## 6. High-Level Process
1) Customer registers and logs in.
2) Submits a Service Request (SR) for a selected service.
3) System generates a Tracking ID and creates a Workflow Instance.
4) Office reviews and routes to the relevant department.
5) Department Admin assigns tasks to Staff; steps progress with updates.
6) Approvals occur where required (financial, technical, management).
7) Billing/Invoice issued when applicable; payment recorded.
8) Service delivered/activated; status updated to Completed.
9) Customer receives notifications and submits ratings.


## 7. Workflow Specification
7.1 States (suggested baseline; extendable per workflow):
- Draft → Submitted → Under Review → In Progress → Pending Approval → Awaiting Payment → Activated/Delivered → Completed → Closed → Cancelled

7.2 Step Types:
- Task: Execution by Staff/Engineer (with due date, assignee).
- Approval: Decision by approver role(s); records decision, comments, timestamp.
- Payment Gate: Invoice issuance and payment check before proceeding.
- Automation: System-generated actions (notifications, data sync).

7.3 Transitions and Guards:
- Define allowed transitions per role. Example: Only Department Admin can move from Under Review to In Progress; only Finance can move from Awaiting Payment to Activated after payment confirmation.
- Enforce constraints and validations (e.g., cannot complete if required approvals missing).

7.4 Escalations and SLAs:
- Per step/service, configure target response/resolution times.
- Auto-escalate on breach to next-level role; send breach notifications.

7.5 Concurrency and Versioning:
- Use optimistic locking or version checks on workflow updates.
- Version workflows; in-flight instances continue on the version they started.

7.6 Audit Logging:
- Log state transitions, assignments, approvals, escalations, invoice/payment changes, and notifications sent.


## 8. Functional Requirements by Module
A) Customer Portal
- Register/Login; Update Profile
- Browse services; Create SRs; Track SR via Tracking ID
- Receive notifications (email + in-app)
- View invoices; Make/record payments (online in Phase 2)
- View usage data (where applicable)
- Rate completed services

B) Service Request Management
- Create SR with service type, description, target department
- Auto-generate Tracking ID
- Office review and routing (manual or rules-based)
- Timeline and status history view
- Internal notes and customer-visible comments
- Close request after completion (with rating flow enabled)

C) Department Workflow
- Department-scoped visibility of SRs
- Assignment to Staff; status updates and deliverables
- Escalation to other departments/levels
- Completion report

D) Approvals
- Configurable approval chains per service/workflow
- Multi-step, multi-role approvals (financial, technical, management)
- Approve/Reject with reason; timestamps

E) Billing & Payments
- Auto invoice generation rules (triggered by approval or step)
- Invoice numbering series; currency; due dates; VAT/tax support
- Record payments (offline in MVP; online integration in Phase 2)
- Payment-to-invoice mapping; partial payments and credit notes (Phase 2)
- Payment status reflected in SR and dashboards

F) Notifications
- Triggers: SR submission, state changes, approvals, completion, payment due/confirmation, SLA breach
- Channels: Email, in-app; SMS optional future
- Templates and variables; user notification preferences
- Delivery logging; retries/backoff for failed sends

G) Usage Monitoring (network services)
- Data ingestion from external system (pull or webhook)
- Metrics: bandwidth usage, over-capping
- Aggregation windows; retention policy
- Thresholds and alerts/notifications

H) Ratings & Feedback
- Allow rating (1–5) and comments post-completion
- Store feedback linked to SR; report aggregates by department/service

I) Administration
- Manage users, roles, departments
- Manage services and workflow definitions/steps
- Configure approvals and SLAs
- Financial dashboard, analytics, audit logs


## 9. Data Model Considerations (Add/verify tables)
- Service, ServiceRequest, Workflow, WorkflowStep, WorkflowInstance, Task
- ApprovalRequest, ApprovalDecision
- Invoice, InvoiceItem, Payment, PaymentReceipt
- NotificationTemplate, Notification, UserNotificationPreference
- SLAConfig, SLABreachLog
- UsageMetric (time-series), UsageAggregate
- Comment (visibility: internal/customer), Attachment (metadata)
- AuditLog (comprehensive action log)


## 10. API and Behavior Requirements
- Auth & RBAC: Enforce role-based permissions per route/action.
- SR Lifecycle: Create, assign, change status, escalate, close; validation per workflow rules.
- Workflow Transitions: Validate allowed transitions and concurrency with version checks.
- Approvals: Approve/reject endpoints with required fields and audit entries.
- Billing: Invoice creation rules, due dates; offline payment recording; online gateway hooks/webhooks in Phase 2.
- Notifications: Triggered sends, templating; read receipts for in-app; user preferences.
- Usage: Ingestion endpoints, aggregation, chart/query endpoints.
- Ratings: Post-completion submission; edit policy (immutable after submission or within short window).


## 11. SLAs and KPIs
- SLA Types: First response time, resolution time, step-specific times.
- Configuration: Per service/department/workflow step.
- Breach Handling: Notifications, escalations, breach logs.
- KPIs: SR volume, on-time rate, average handling time, approval turnaround, invoice cycle times, payment collection, CSAT rating, usage overage rates.


## 12. Non-Functional Requirements (measurable targets)
- Performance: p95 API read < 300 ms; write < 800 ms; dashboard initial load < 2 s.
- Availability: 99.9%.
- Security: OWASP ASVS L2; HTTPS/TLS; PII minimization; encryption at rest (where applicable); password policy and optional MFA; session timeout and refresh.
- Compliance & Audit: Full audit trail for admin and financial actions; data retention policies.
- Scalability: Support target concurrency/users and daily SR/notification volumes (define per deployment).
- Maintainability: Code style, linting, and unit/integration test coverage goals.
- Observability: Structured logs, metrics (latency, error rates), tracing for critical flows.


## 13. Operational Considerations
- Environments: Dev, Test, Prod; seeded demo data for evaluation.
- CI/CD: Lint, test, build; migration management.
- Backups: Database backups and restore procedures.
- Monitoring/Alerting: Uptime, error rates, queue/backoff metrics.
- Configuration: Environment variables for secrets/keys, SMTP/gateway configs.


## 14. Reporting & Analytics
- Standard dashboards: Revenue, outstanding payments, SR throughput, approval turnaround, department KPIs, ticket trends, CSAT.
- Exports: CSV/PDF; scheduled reports (Phase 2).


## 15. Roadmap
- MVP
  - Auth + RBAC (Customer, Office, Department Admin, Staff, Admin)
  - Service catalog + SRs with tracking IDs
  - Basic workflow instance: assign/update/close
  - Notifications: email + in-app (basic)
  - Billing: invoice generation + offline payment recording
  - Ratings post-completion
  - Role-based dashboards
  - Audit logs for key actions
- Phase 2
  - Approval chains, escalations, SLA timers and breach notifications
  - Online payment gateway and reconciliation
  - Usage monitoring integration and charts
  - Advanced reporting/analytics and exports
  - Notification templates, preferences, retries
- Phase 3
  - Mobile app, chat support, advanced analytics, AI recommendations, asset management


## 16. Acceptance Criteria (samples)
- Service Request creation
  - Given an authenticated Customer, when submitting a valid SR, then a unique Tracking ID is generated, it becomes visible to Office role, and the customer receives email and in-app notifications within 30 seconds.
- Workflow transition
  - Given an assigned Staff, when updating status from In Progress to Completed, then the system records a timestamp, triggers completion notifications, and enables rating.
- Billing
  - Given an approved SR requiring billing, when generating an invoice, then the invoice has a unique sequential number, due date per policy, and appears in the customer dashboard; recording payment updates status to Paid and logs an audit event.


## 17. Naming and Consistency Notes (for repo alignment)
- Standardize model filenames to PascalCase (e.g., Service.js, ServiceRequest.js).
- Correct misspellings to avoid confusion:
  - AuitLog.js → AuditLog.js
  - billinController.js → billingController.js
- Use consistent terminology in code and docs: “Service Request” (SR), “Workflow Instance”, “Approval”.


## 18. Audit and Security Requirements
- Log: authentication events, RBAC changes, SR transitions, approvals, invoice/payment updates, notification sends, data exports.
- Permissions: Route-level and action-level checks; department scoping.
- Data Protection: Sanitize inputs, prevent IDOR, CSRF on forms, rate-limit sensitive endpoints.


## 19. Known Future Enhancements
- SLA enforcement dashboard; breach forecasts
- Mobile apps (iOS/Android)
- Chat support
- Advanced analytics and ML-based recommendations
- Asset management


## 20. Original Problem Statement (Context)
Galaxy ITT relies on manual processes for managing customer interactions, causing delays, lack of visibility, errors, and difficulty coordinating customer-facing tasks. The CMS addresses this by automating tasks, tracking issues, generating invoices, storing service history, and providing real-time visibility into operations.


## 21. Change Log
- v1.1 (This revision): Structured SRS; added glossary, workflow specification, SLAs, billing & notifications details, security, non-functional and operational requirements; fixed typos.
