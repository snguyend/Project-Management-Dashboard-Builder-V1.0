# User Stories — PMO Dashboard (Phase 1 MVP)

> **Phase 0 · Planning** — Document 4 of 12
> Covers: Personas · Epics · User Stories with Acceptance Criteria · MoSCoW
> priority. Stories reference feature IDs from `project-scope.md`.

---

## 1. Personas & Roles

| Persona | App Role | Goals | Permissions (summary) |
|---------|----------|-------|-----------------------|
| **Priya** – PMO Lead | Owner / Admin | Portfolio health, governance, manage users | Full: manage org/users, import, export, correct records |
| **Marco** – Project Manager | PM | Keep his projects current, report status | Import, export, correct records on own projects |
| **Tara** – Team Member | Contributor | Provide task/risk updates via Excel | Download template, upload, view |
| **Ellen** – Executive Sponsor | Viewer | See portfolio status, get decks | View + export only |

Role → permission matrix is authoritative in `database-design.md` §Roles.

MoSCoW: **M**ust / **S**hould / **C**ould / **W**on't (this phase).

---

## 2. Epics

| Epic | Description | Modules |
|------|-------------|---------|
| E1 Access & Roles | Sign in, org/team membership, role-based access | PLAT |
| E2 Import Data | Download template, upload, validate, preview, commit | DATA |
| E3 View Portfolio | Dashboard KPIs, health, charts, filters | DASH |
| E4 Explore Entities | Projects/Tasks/Risks/Resources/Budget views | PROJ/TASK/RISK/RES/BUD |
| E5 Report Out | Export Excel + PDF | REP |
| E6 Maintain Data | Light corrections, import history | DATA/PROJ |

---

## 3. User Stories

### E1 — Access & Roles

**US-1 (M, PLAT-1)** As a user, I want to sign in with email/password so that my
access is secure.
- **AC:** Given valid credentials, I am authenticated and routed to the
  dashboard; invalid credentials show a clear error; sessions persist per
  Supabase Auth.

**US-2 (M, PLAT-2/3/4)** As an Admin, I want data scoped to my organization and
role so that people only see and change what they should.
- **AC:** A Viewer cannot access any write/import/export-write endpoint; queries
  return only rows within the user's org/team (RLS enforced); role is checked
  server-side on every mutating request.

**US-3 (S, PLAT-3)** As an Owner, I want to assign roles to members so that I can
delegate PM responsibilities.
- **AC:** Owner/Admin can change a member's role; change takes effect on next
  request; non-admins cannot reach the role-management action.

### E2 — Import Data

**US-4 (M, DATA-1)** As a Contributor, I want to download the master Excel
template so that I enter data in the correct structure.
- **AC:** Template contains sheets Projects, Tasks, Risks, Resources, Budget with
  headers, data types, example row, and a hidden validation/reference sheet.

**US-5 (M, DATA-3/4)** As a Contributor, I want to upload my filled workbook and
see exactly what's wrong so that I can fix it fast.
- **AC:** Upload accepts `.xlsx` within size limit; validation returns a report
  listing sheet, row, column, error code, and message; nothing is stored while
  errors exist.

**US-6 (M, DATA-5/6)** As a PM, I want to preview what will change before
committing so that I don't overwrite data by mistake.
- **AC:** Preview shows counts of new vs. updated records per entity; I can
  cancel; commit is a single atomic transaction (all-or-nothing).

**US-7 (M, DASH-5)** As a PM, I want the dashboard to reflect my upload
immediately so that reporting is always current.
- **AC:** After a successful commit, KPIs/health recompute and the dashboard
  shows the new data without a manual rebuild.

**US-8 (S, DATA-7)** As an Admin, I want an import history so that I can audit
who changed the portfolio and when.
- **AC:** Each commit logs user, timestamp, filename, per-entity counts, and
  status; list is filterable and viewable by Admin/PM.

### E3 — View Portfolio

**US-9 (M, DASH-1/2)** As an Executive, I want a portfolio KPI header and a
project health table so that I understand status at a glance.
- **AC:** Header shows total projects, on-track %, at-risk count, budget
  variance; table shows each project's RAG status + health score per
  `calculations.md`.

**US-10 (M, DASH-3/4)** As an Executive, I want charts for status, risk severity,
and budget so that I can spot problems visually.
- **AC:** Status distribution, risk heat/severity, and budget vs. actual charts
  render from committed data.

**US-11 (S, DASH-6)** As a PM, I want to filter the portfolio by status, PM, and
date range so that I focus on relevant projects.
- **AC:** Filters update table and charts; filter state is shareable via URL
  query.

### E4 — Explore Entities

**US-12 (M, PROJ-1/2)** As a PM, I want a project list and detail view so that I
can review a project's tasks, risks, and budget together.
- **AC:** List supports search/filter; detail shows overview, health, and linked
  tasks/risks/budget/resources.

**US-13 (M, TASK-1/2)** As a PM, I want to see task status and overdue flags so
that I know what's slipping.
- **AC:** Task list shows status, %complete, dates, owner; overdue and due-soon
  are visually flagged.

**US-14 (M, RISK-1/2)** As a PM, I want a risk register with severity so that I
can prioritize mitigation.
- **AC:** Severity = probability × impact (per `calculations.md`); a heat/summary
  view groups by severity band.

**US-15 (S, RES-1/2)** As a PM, I want resource allocation with over-allocation
flags so that I can balance the team.
- **AC:** Resource list shows role, allocation %, project; anyone > 100% total is
  flagged.

**US-16 (M, BUD-1/2)** As a PM, I want budget lines with variance so that I can
track spend.
- **AC:** Lines show planned/actual/forecast; variance computed and rolled up to
  the project and portfolio.

### E5 — Report Out

**US-17 (M, REP-1/2)** As an Executive, I want to export the dashboard to Excel
and PDF so that I can share a status deck.
- **AC:** Excel export mirrors dashboard tables/KPIs; PDF export is a formatted
  one/two-page summary; both reflect current filters where applicable.

**US-18 (S, REP-3)** As a PM, I want to export a filtered entity table to Excel
so that I can work offline.
- **AC:** Current filter/sort is applied; file downloads as `.xlsx`.

### E6 — Maintain Data

**US-19 (S, PROJ-3/DATA-… )** As a PM, I want to correct a single field without
re-uploading so that small fixes are quick.
- **AC:** Admin/PM can edit one allowed field on a record; change is audited;
  Viewer/Contributor cannot.

**US-20 (C, DATA-2)** As a Contributor, I want to upload just one entity's sheet
so that I don't touch unrelated data. *(Future — see scope §5.)*
- **AC:** Documented as future; not built in MVP.

---

## 4. Priority Summary (MoSCoW)

| Priority | Stories |
|----------|---------|
| **Must** | US-1, US-2, US-4, US-5, US-6, US-7, US-9, US-10, US-12, US-13, US-14, US-16, US-17 |
| **Should** | US-3, US-8, US-11, US-15, US-18, US-19 |
| **Could** | US-20 |
| **Won't (this phase)** | Notifications, integrations, editable Gantt, mobile app |

---

_Related: `project-scope.md`, `workflows.md`, `dashboard-wireframe.md`,
`api-design.md`._
