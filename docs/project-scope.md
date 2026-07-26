# Project Scope — PMO Dashboard (Phase 1 MVP)

> **Phase 0 · Planning** — Document 3 of 12
> Covers: MVP Feature List · Functional Requirements · Non-functional
> Requirements · Future Enhancements

---

## 1. MVP Feature List

Grouped by the 8 business modules. Each feature has a stable ID reused across
`user-stories.md`, `api-design.md`, and `sprint-plan.md`.

### 1.1 Dashboard (`DASH`)
| ID | Feature |
|----|---------|
| DASH-1 | Portfolio KPI header (total projects, on-track %, at-risk, budget variance) |
| DASH-2 | Project health table with RAG status + health score |
| DASH-3 | Status distribution + risk severity charts |
| DASH-4 | Budget vs. actual summary chart |
| DASH-5 | Auto-refresh after a successful import |
| DASH-6 | Portfolio filters (status, PM, date range) |

### 1.2 Data Entry — Import/Export (`DATA`)
| ID | Feature |
|----|---------|
| DATA-1 | Download **master** Excel template (multi-sheet) |
| DATA-2 | Download **per-entity** template *(future — stub documented)* |
| DATA-3 | Upload workbook (drag-and-drop / file picker) |
| DATA-4 | Server-side validation with row-level error report |
| DATA-5 | Import preview (summary of adds/updates) before commit |
| DATA-6 | Commit import → upsert records transactionally |
| DATA-7 | Import history log (who, when, file, result) |

### 1.3 Projects (`PROJ`)
| ID | Feature |
|----|---------|
| PROJ-1 | List/table of projects with search + filter |
| PROJ-2 | Project detail view (overview, health, linked tasks/risks/budget) |
| PROJ-3 | Light inline correction of a single field *(Admin/PM only)* |

### 1.4 Tasks (`TASK`)
| ID | Feature |
|----|---------|
| TASK-1 | Task list per project (status, %complete, dates, owner) |
| TASK-2 | Overdue / due-soon indicators |

### 1.5 Risks (`RISK`)
| ID | Feature |
|----|---------|
| RISK-1 | Risk register per project (probability × impact = severity) |
| RISK-2 | Risk heat map / severity summary |

### 1.6 Resources (`RES`)
| ID | Feature |
|----|---------|
| RES-1 | Resource list (role, allocation %, project) |
| RES-2 | Allocation summary (over-allocation flag) |

### 1.7 Budget (`BUD`)
| ID | Feature |
|----|---------|
| BUD-1 | Budget line items per project (planned, actual, forecast) |
| BUD-2 | Variance calculation + roll-up to portfolio |

### 1.8 Reports (`REP`)
| ID | Feature |
|----|---------|
| REP-1 | Export portfolio dashboard to **Excel** |
| REP-2 | Export portfolio/project summary to **PDF** |
| REP-3 | Export filtered entity tables to Excel |

### 1.9 Platform / Access (`PLAT`)
| ID | Feature |
|----|---------|
| PLAT-1 | Email/password auth (Supabase Auth) |
| PLAT-2 | Organization + team membership |
| PLAT-3 | Role-based permissions (Owner, Admin, PM, Contributor, Viewer) |
| PLAT-4 | Row-Level Security scoping data to the user's org/team |

---

## 2. In Scope vs. Out of Scope

### In Scope (MVP)
- All features listed in §1.
- Master multi-sheet workbook import/export.
- Multi-user, org/team, 5-role permission model with RLS.
- Excel + PDF export.

### Out of Scope (MVP) → see §5 Future Enhancements
- Full in-app CRUD forms / spreadsheet-style editing.
- Interactive/editable Gantt charts.
- External integrations (Jira, MS Project, Azure DevOps, Teams).
- Email/push notifications, scheduled reports.
- Native mobile apps.
- Custom/ad-hoc report builder, saved views per user.
- Multi-organization (multi-tenant) management UI.
- Real-time collaborative editing.

---

## 3. Functional Requirements

Referenced as `FR-n`. Mapped to features and to `api-design.md`.

| ID | Requirement |
|----|-------------|
| FR-1 | The system shall let an authenticated user download the current master Excel template. |
| FR-2 | The system shall accept an uploaded `.xlsx` file up to a configured size limit. |
| FR-3 | The system shall parse all known sheets (Projects, Tasks, Risks, Resources, Budget) from the workbook. |
| FR-4 | The system shall validate every row against `validation-rules.md` and produce a per-row error report. |
| FR-5 | The system shall reject the **entire** upload if any blocking error exists (no partial commit). |
| FR-6 | The system shall present an import **preview** (records to add/update) before committing. |
| FR-7 | The system shall upsert validated records by natural key within a single transaction. |
| FR-8 | The system shall recalculate KPIs and health scores after a successful commit. |
| FR-9 | The dashboard shall reflect the latest committed data without a manual page rebuild. |
| FR-10 | The system shall record an import history entry (user, timestamp, filename, counts, status). |
| FR-11 | The system shall display portfolio KPIs, project health, and charts on the dashboard. |
| FR-12 | The system shall provide list + detail views for Projects, and list views for Tasks, Risks, Resources, Budget. |
| FR-13 | The system shall compute risk severity, budget variance, schedule variance, and project health score per `calculations.md`. |
| FR-14 | The system shall export the portfolio to Excel and to PDF. |
| FR-15 | The system shall export any filtered entity table to Excel. |
| FR-16 | The system shall authenticate users and scope all data to their organization/team via RLS. |
| FR-17 | The system shall enforce role permissions on every write and export action. |
| FR-18 | Admin/PM users shall be able to correct a single field on a record without re-uploading. |

---

## 4. Non-functional Requirements

Referenced as `NFR-n`. Targets are MVP-level and revisited in
`system-architecture.md`.

| ID | Category | Requirement |
|----|----------|-------------|
| NFR-1 | Performance | A 5-sheet workbook (≤ 2,000 total rows) validates + commits in < 30s. |
| NFR-2 | Performance | Dashboard first meaningful paint < 2s on committed data. |
| NFR-3 | Scalability | Schema + queries support ≥ 100 projects / 10k tasks without redesign. |
| NFR-4 | Security | All data access gated by Supabase Auth + Postgres RLS; role checks server-side. |
| NFR-5 | Security | Uploaded files scanned for type/size; parsing sandboxed server-side. |
| NFR-6 | Reliability | Imports are atomic (all-or-nothing); failure leaves prior data intact. |
| NFR-7 | Usability | Errors reference the sheet, row, column, and a human-readable message. |
| NFR-8 | Accessibility | Meet WCAG 2.1 AA basics (contrast, keyboard nav, labels) via Fluent/shadcn. |
| NFR-9 | Maintainability | One documented source per formula and validation rule; typed end-to-end (TS). |
| NFR-10 | Portability | Deployable to Vercel + Supabase with environment-based config. |
| NFR-11 | Auditability | Import history and last-modified metadata retained per record. |
| NFR-12 | Compatibility | Import supports `.xlsx`; export produces `.xlsx` and `.pdf`. |

---

## 5. Future Enhancements (post-MVP)

Prioritized rough order; detail duplicated in `README.md` roadmap section.

1. **Per-entity template import** (`DATA-2`) — upload one sheet at a time.
2. In-app CRUD forms for all entities (reduce dependence on Excel).
3. Notifications + scheduled report email.
4. Editable Gantt / timeline view.
5. External integrations (Jira, MS Project, Azure DevOps).
6. Custom report builder + saved user views.
7. Multi-organization management + billing.
8. Baseline vs. actual snapshots / trend history.
9. Real-time collaboration and comments.
10. Mobile-optimized / native app.

---

## 6. Traceability

Every FR maps to ≥ 1 feature ID and ≥ 1 endpoint in `api-design.md`; every
feature maps to ≥ 1 user story in `user-stories.md`. The `sprint-plan.md`
sequences delivery by these IDs.

---

_Related: `project-charter.md`, `user-stories.md`, `validation-rules.md`,
`calculations.md`, `api-design.md`._
