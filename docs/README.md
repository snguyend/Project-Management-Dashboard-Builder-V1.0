# PMO Dashboard — Planning Documentation

> **Project:** Project Management Dashboard Builder · **Version:** 1.0
> **Phase:** 0 — Planning (Markdown) · **Status:** Complete

A web-based **Project Management Dashboard** that replaces an advanced Excel PMO
workbook. Users download an Excel template, fill it in, upload it; the system
**validates → stores → auto-refreshes the dashboard**, and **exports** reports to
Excel and PDF. This folder holds the complete Phase 0 planning set that
blueprints the Phase 1 MVP.

---

## 1. Planning Flow

```
Phase 0  Planning Documents (Markdown)   ← you are here (this folder)
   ↓
Phase 1  Database Design        → database-design.md
   ↓
Phase 2  UI Wireframes          → dashboard-wireframe.md
   ↓
Phase 3  API Design             → api-design.md
   ↓
Phase 4  Development Sprint Plan → sprint-plan.md
   ↓
Phase 5  Implementation         → (code, guided by all docs)
```

---

## 2. Document Index & Reading Order

Read top-to-bottom for a full understanding; each links to related docs.

| # | Document | What it defines |
|---|----------|-----------------|
| 1 | [README.md](./README.md) | This index, phase flow, stack, glossary |
| 2 | [project-charter.md](./project-charter.md) | Vision, objectives, success metrics, stakeholders, top risks |
| 3 | [project-scope.md](./project-scope.md) | **MVP features**, functional + non-functional requirements, future enhancements |
| 4 | [user-stories.md](./user-stories.md) | Personas, epics, user stories + acceptance criteria (MoSCoW) |
| 5 | [workflows.md](./workflows.md) | Import→validate→store→refresh→export flows (diagrams) |
| 6 | [calculations.md](./calculations.md) | **KPI definitions**, **health score**, RAG, variance formulas |
| 7 | [database-design.md](./database-design.md) | Entities, ERD, roles, RLS, indexes, Prisma notes |
| 8 | [validation-rules.md](./validation-rules.md) | Per-sheet rules, error codes, rejection policy |
| 9 | [dashboard-wireframe.md](./dashboard-wireframe.md) | Screen list, navigation, wireframes, components |
| 10 | [sprint-plan.md](./sprint-plan.md) | Roadmap, sprint breakdown, milestones, DoD |
| 11 | [system-architecture.md](./system-architecture.md) | Architecture, deployment, security, technical risks |
| 12 | [api-design.md](./api-design.md) | Endpoints, request/response, auth, error contract |

**Deliverables coverage (15/15):** MVP Feature List → scope · User Stories →
user-stories · Functional & Non-functional Reqs → scope (+architecture) · Screen
List & Navigation → wireframe · DB Entities → database-design · API Endpoints →
api-design · Validation Rules → validation-rules · KPI Definitions & Health Score
→ calculations · Roadmap & Sprint Breakdown → sprint-plan · Technical Risks →
architecture (+charter) · Future Enhancements → scope (+§5 below).

---

## 3. Technology Stack

| Area | Choice |
|------|--------|
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui, Microsoft **Fluent** design |
| Backend | Next.js API Routes |
| Database | Supabase (PostgreSQL) |
| ORM | Prisma |
| Auth | Supabase Auth + Postgres Row-Level Security |
| Import | SheetJS |
| Export | ExcelJS (Excel) · jsPDF (PDF) |
| Hosting | Vercel + Supabase |

---

## 4. Key Decisions (Phase 0)

- **Access model:** Multi-user with **organization/team sharing and 5 roles**
  (Owner, Admin, PM, Contributor, Viewer), enforced by API checks **and** RLS.
- **Import model:** **Master multi-sheet workbook** now (Projects, Tasks, Risks,
  Resources, Budget); **per-entity** templates documented as a future
  enhancement.
- **Data integrity:** imports are **all-or-nothing**; validation rejects the
  whole file on any blocking error.
- **Metrics:** computed **on read** from committed data — one formula source, no
  drift.
- **Priority:** simplicity + implementation speed; nothing beyond MVP.

---

## 5. Future Enhancements (post-MVP)

Per-entity template import · in-app CRUD forms · notifications & scheduled
reports · editable Gantt · integrations (Jira/MS Project/Azure DevOps) · custom
report builder & saved views · multi-organization management · baseline/trend
snapshots · real-time collaboration · mobile app. (Full list in
`project-scope.md` §5.)

---

## 6. Glossary

| Term | Meaning |
|------|---------|
| **RAG** | Red/Amber/Green status derived from health score |
| **Health Score** | 0–100 blend of schedule, budget, and risk (see calculations.md) |
| **SPI / CPI** | Simplified Schedule / Cost Performance Indicators |
| **Natural key** | Business identifier (`code`) used to upsert on import |
| **RLS** | Row-Level Security — Postgres policies scoping data by org |
| **Upsert** | Insert-or-update a record by its natural key |
| **Master workbook** | Single `.xlsx` with all entity sheets |
| **Blocking / Warning** | Validation severities; blocking rejects the upload |
| **MoSCoW** | Must / Should / Could / Won't prioritization |

---

## 7. Conventions Across Docs

- Entity, field, KPI, and endpoint names are **identical everywhere** so Phase 5
  can copy them directly.
- Diagrams use **Mermaid** (rendered) with ASCII wireframes where clearer.
- Feature IDs (`DASH-1`…), requirement IDs (`FR-n`, `NFR-n`), and story IDs
  (`US-n`) provide end-to-end traceability.

---

_Phase 0 planning is complete. Proceed to Phase 5 implementation following
`sprint-plan.md`, starting with Sprint 0 (Foundation)._
