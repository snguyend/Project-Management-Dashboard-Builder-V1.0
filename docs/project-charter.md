# Project Charter — PMO Dashboard

> **Phase 0 · Planning** — Document 2 of 12
> Status: Draft · Owner: PMO / Product

---

## 1. Purpose

Replace an advanced Excel PMO workbook with a **browser-based Project Management
Dashboard**. The application provides project portfolio reporting through a
web app where users **import** data from an Excel template, the system
**validates and stores** it, the **dashboard refreshes automatically**, and
**reports are exported** to Excel and PDF.

The Phase 1 release is a **Minimum Viable Product (MVP)** optimized for rapid
delivery, maintainability, and future scalability.

## 2. Problem Statement

The current PMO workbook is powerful but has structural limits:

| Pain point | Impact |
|------------|--------|
| Single-file Excel is hard to share safely | Version conflicts, broken links, "final_v7.xlsx" |
| Formulas break when rows/sheets change | Reporting errors, low trust in numbers |
| No role separation | Anyone can overwrite anything |
| No consolidated portfolio view | Manual copy/paste to build status decks |
| No audit of who changed what | Governance gaps |

## 3. Vision

> A single, always-current portfolio dashboard that any authorized team member
> can refresh by uploading a familiar Excel template — with the numbers,
> health scores, and reports generated automatically and consistently.

We keep Excel as the **data-entry surface** (low change-management cost) while
moving **storage, calculation, and reporting** into a governed web application.

## 4. Objectives (Phase 1)

1. Let users update the portfolio by uploading a validated Excel workbook.
2. Provide a real-time **portfolio dashboard** with KPIs and project health.
3. Manage **Projects, Tasks, Risks, Resources, Budget** as first-class records.
4. Support **multi-user access with org/team sharing and roles**.
5. Export **Excel and PDF** reports on demand.

## 5. Success Metrics

| Metric | Target (MVP) |
|--------|--------------|
| Time to refresh portfolio after upload | < 30 seconds for a 5-sheet workbook |
| Valid upload success rate | ≥ 95% on second attempt (clear errors) |
| Manual status-deck effort | Eliminated (export replaces copy/paste) |
| Data trust | Single source of truth; zero broken formulas |
| Onboarding effort | New user productive using existing Excel skills |

## 6. Scope Summary

**In scope (MVP):** Dashboard, Data Entry (import/export), Projects, Tasks,
Risks, Resources, Budget, Reports; multi-user auth with org/team + roles.

**Out of scope (MVP):** In-app inline editing beyond light corrections, Gantt
editing, integrations (Jira/MS Project/Teams), notifications/email, mobile app,
custom report builder. See `project-scope.md` for the full list.

## 7. Stakeholders & Roles

| Role | Interest | App role mapping |
|------|----------|------------------|
| PMO Lead | Portfolio health, governance | Owner / Admin |
| Project Manager | Their projects' status | PM |
| Team Member | Provide task/risk updates | Contributor |
| Executive / Sponsor | Read-only portfolio view | Viewer |
| Solution Architect / Engineer | Build & maintain the system | (system) |

Role permissions are defined in `database-design.md` (RLS) and `api-design.md`.

## 8. High-Level Technical Risks

Detailed register lives in `system-architecture.md`. Top items:

| Risk | Mitigation (summary) |
|------|----------------------|
| Messy/edited Excel breaks import | Strict template + validation layer; reject with clear errors |
| RLS + roles add complexity vs. "speed" | Ship simple role matrix; RLS templated, expanded later |
| Large workbook performance | Batch inserts, server-side parse, size limits |
| Calculation drift vs. old workbook | Single documented formula source (`calculations.md`) |
| Scope creep beyond MVP | Charter + scope docs gate new features to "future" |

## 9. Constraints & Assumptions

- **Constraint:** Data entry stays Excel-based for Phase 1 (no complex forms).
- **Constraint:** Stack fixed to Next.js + Supabase + Prisma (see README).
- **Assumption:** Users have basic Excel skills and use the provided template.
- **Assumption:** One organization per deployment initially; multi-org is a
  natural extension of the org model.

## 10. Guiding Principles

1. **Simplicity first** — no feature that is not required for MVP.
2. **One source of truth** — for data and for formulas.
3. **Fail loudly on import** — never store partially-valid data silently.
4. **Design for later** — schema and API shaped for scale, not over-built.

---

_Related: `project-scope.md`, `system-architecture.md`, `README.md`._
