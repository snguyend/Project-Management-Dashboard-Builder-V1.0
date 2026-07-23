# Sprint Plan & Roadmap — PMO Dashboard (Phase 1 MVP)

> **Phase 0 · Planning** — Document 10 of 12
> Covers: Development roadmap · Sprint breakdown · Milestones · Dependencies ·
> Definition of Done. Work is sequenced by **dependency and scope**, not
> calendar dates.

---

## 1. Roadmap Overview

```mermaid
flowchart LR
    S0[Sprint 0\nFoundation] --> S1[Sprint 1\nImport & Data]
    S1 --> S2[Sprint 2\nDashboard & Entities]
    S2 --> S3[Sprint 3\nReports & Access]
    S3 --> S4[Sprint 4\nHardening & Launch]
```

Delivery follows the phase flow: DB (Phase 1) → UI wireframes (Phase 2) → API
(Phase 3) are already *designed* in these docs; the sprints below are Phase 5
**implementation**, front-loaded with the import pipeline (highest value + risk).

---

## 2. Milestones

| Milestone | Achieved when |
|-----------|---------------|
| M0 App skeleton | Auth works, schema migrated, RLS live, empty dashboard renders |
| M1 Import works | Valid workbook uploads, validates, commits atomically |
| M2 Insight | Dashboard + entity views show real committed data with health/RAG |
| M3 Reporting & roles | Excel/PDF export + full role/permission enforcement |
| M4 Launch-ready | NFR targets met, tested, deployed to production |

---

## 3. Sprint Breakdown

### Sprint 0 — Foundation *(enables everything)*
**Goal:** Runnable skeleton with auth, schema, and RLS.
- Scaffold Next.js + TS + Tailwind + shadcn/ui; Fluent theme tokens.
- Prisma schema for all entities + enums (`database-design.md`); migrate to
  Supabase.
- Supabase Auth wiring; `Membership` + `Role`; RLS policies (templated).
- `AppShell` (sidebar/topbar), routing for all screens (empty states).
- CI: typecheck, lint, test.
- **Delivers:** PLAT-1..4 (baseline). **Milestone:** M0.
- **DoD:** user can log in, see role-gated nav, RLS verified per role.

### Sprint 1 — Import & Data Pipeline *(highest risk first — TR-1/3/6)*
**Goal:** End-to-end Excel import.
- Master template generation + `GET /api/template` (DATA-1).
- Upload route `POST /api/import`; SheetJS parse (DATA-3).
- Validator implementing all rules (`validation-rules.md`) → error report
  (DATA-4).
- Import preview screen S4 + `GET /api/import/{id}` (DATA-5).
- Atomic commit `POST /api/import/{id}/commit` (DATA-6, FR-7).
- Import history S5 + `GET /api/import/history` (DATA-7).
- **Delivers:** DATA-1,3,4,5,6,7; FR-1..7,10. **Milestone:** M1.
- **DoD:** a seeded workbook commits; a bad workbook is rejected with a precise
  report; nothing partial is stored.

### Sprint 2 — Dashboard & Entity Views
**Goal:** Turn committed data into insight.
- Calculation engine (`calculations.md`): health, RAG, KPIs, variance, severity.
- `GET /api/dashboard` + Dashboard S2 (KPIs, health table, charts, filters).
- Projects list S6 + detail S7 (`/api/projects*`); tabs for tasks/risks/
  resources/budget.
- Entity list screens S8–S11 + read APIs.
- Auto-refresh after commit (cache invalidation, FR-8/9).
- **Delivers:** DASH-1..6, PROJ-1/2, TASK-1/2, RISK-1/2, RES-1/2, BUD-1/2;
  FR-8,9,11,12,13. **Milestone:** M2.
- **DoD:** dashboard numbers match `calculations.md` worked example; filters
  drive table + charts.

### Sprint 3 — Reports & Access Control
**Goal:** Share out + lock down.
- Excel export (ExcelJS) for dashboard + filtered tables (REP-1/3).
- PDF export (jsPDF) portfolio summary (REP-2).
- Members & roles S13, Org settings S14 + `/api/members`,`/api/org`.
- Single-field correction `PATCH /api/projects/{code}` (PROJ-3, US-19).
- Full server-side role enforcement audit across all routes (FR-16,17).
- **Delivers:** REP-1,2,3; PROJ-3; PLAT-2,3 (full). **Milestone:** M3.
- **DoD:** each role can do exactly what the matrix in `database-design.md` §6
  allows; exports open correctly in Excel/PDF.

### Sprint 4 — Hardening & Launch
**Goal:** Meet NFRs and ship.
- Performance pass (NFR-1/2/3): indexes, batch upserts, query tuning, caching.
- Security review (NFR-4/5): RLS tests per role, upload limits, rate limiting.
- Accessibility pass (NFR-8), empty/error/403 states (S15).
- E2E happy-path + key edge cases; seed/demo data; docs/readme for ops.
- Deploy to production; smoke test.
- **Milestone:** M4 (launch-ready).
- **DoD:** all Must stories pass; NFR targets verified; production smoke test
  green.

---

## 4. Dependencies

```mermaid
flowchart TD
    Auth[Auth + RLS - S0] --> Import[Import pipeline - S1]
    Schema[Prisma schema - S0] --> Import
    Import --> Calc[Calc engine + dashboard - S2]
    Calc --> Reports[Exports - S3]
    Auth --> Roles[Role enforcement - S3]
    Reports --> Hardening[Hardening - S4]
    Roles --> Hardening
```

- Calculation engine (S2) depends on committed data from S1.
- Exports (S3) depend on the data/shape produced in S2.
- Everything depends on S0 (auth, schema, RLS).

---

## 5. Story → Sprint Allocation

| Sprint | Must | Should/Could |
|--------|------|--------------|
| S0 | US-1, US-2 (baseline) | — |
| S1 | US-4, US-5, US-6, US-7 | US-8 |
| S2 | US-9, US-10, US-12, US-13, US-14, US-16 | US-11, US-15 |
| S3 | US-17 | US-3, US-18, US-19; US-20 (documented, not built) |
| S4 | (hardening of all) | — |

---

## 6. Definition of Done (global)

A feature is Done when:
1. Meets its acceptance criteria (`user-stories.md`).
2. Enforces role/RLS on server (not just UI).
3. Typed end-to-end; lint + typecheck pass.
4. Has at least happy-path + one edge-case test.
5. Numbers trace to `calculations.md`; validation traces to
   `validation-rules.md`.
6. No regression to prior sprint's DoD.

---

## 7. Sequencing Rationale

- **Import first (S1):** it is the core value *and* the biggest technical risk
  (TR-1/3/6); validating it early de-risks the rest.
- **Insight before reporting (S2 → S3):** exports are only meaningful once
  calculations and views exist.
- **Roles hardened in S3:** baseline auth exists from S0; full matrix
  enforcement is layered once features are present to protect.
- **Hardening last (S4):** optimize and secure against a complete feature set.

---

_Related: `project-scope.md`, `user-stories.md`, `api-design.md`,
`system-architecture.md`, `README.md`._
