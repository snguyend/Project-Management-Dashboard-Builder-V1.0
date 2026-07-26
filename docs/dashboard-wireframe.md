# Dashboard Wireframes & UI — PMO Dashboard (Phase 1 MVP)

> **Phase 0 · Planning** — Document 9 of 12
> Covers: Complete screen list · Navigation structure · Low-fi wireframes ·
> Fluent + shadcn/ui layout notes · Component inventory.

Design language: **Microsoft Fluent** aesthetic implemented with **Tailwind +
shadcn/ui**. Clean, dense, information-first; RAG colors reserved for status.

---

## 1. Complete Screen List

| # | Screen | Route | Primary role access |
|---|--------|-------|---------------------|
| S1 | Login | `/login` | Public |
| S2 | Dashboard (Portfolio) | `/` or `/dashboard` | All |
| S3 | Data Entry / Import | `/import` | Contributor+ (write); Viewer read-only |
| S4 | Import Preview | `/import/[importId]/preview` | Contributor+ |
| S5 | Import History | `/import/history` | Admin/PM |
| S6 | Projects List | `/projects` | All |
| S7 | Project Detail | `/projects/[code]` | All |
| S8 | Tasks | `/tasks` | All |
| S9 | Risks | `/risks` | All |
| S10 | Resources | `/resources` | All |
| S11 | Budget | `/budget` | All |
| S12 | Reports / Export | `/reports` | All (Viewer export ok) |
| S13 | Members & Roles | `/settings/members` | Owner/Admin |
| S14 | Organization Settings | `/settings/org` | Owner |
| S15 | Error / Empty / 403 states | (shared) | All |

---

## 2. Navigation Structure

```mermaid
flowchart TD
    L[Login] --> D[Dashboard]
    subgraph Sidebar
      D
      IMP[Data Entry / Import]
      PR[Projects]
      TA[Tasks]
      RI[Risks]
      RE[Resources]
      BU[Budget]
      RP[Reports]
      SET[Settings]
    end
    IMP --> IPV[Import Preview]
    IMP --> IHS[Import History]
    PR --> PD[Project Detail]
    SET --> MEM[Members & Roles]
    SET --> ORG[Org Settings]
```

**Global chrome:**
- **Left sidebar** (collapsible): Dashboard, Data Entry, Projects, Tasks, Risks,
  Resources, Budget, Reports, Settings.
- **Top bar:** org/team switcher, global search, current user + role badge,
  sign-out.
- Settings visible only to Owner/Admin.

---

## 3. Wireframes (low-fidelity)

### S2 — Dashboard (Portfolio)
```
┌───────────────────────────────────────────────────────────────┐
│ Topbar: [Org ▾] [Team ▾]           🔍 search      (Priya · Admin ▾)│
├───────────┬───────────────────────────────────────────────────┤
│ Sidebar   │  Portfolio Dashboard            [Filters ▾] [Export ▾]│
│ • Dashboard│ ┌─────────┬─────────┬─────────┬─────────┬─────────┐ │
│ • Data Entry│ │Projects │On-Track │At-Risk  │Off-Track│Budget Δ │ │
│ • Projects │ │   24    │  67%    │   5 🟡  │  3 🔴   │ +4.2%   │ │
│ • Tasks    │ └─────────┴─────────┴─────────┴─────────┴─────────┘ │
│ • Risks    │ ┌──────────────────────┐ ┌──────────────────────┐  │
│ • Resources│ │ Status distribution  │ │ Risk severity heatmap│  │
│ • Budget   │ │  [donut chart]       │ │  [5x5 grid]          │  │
│ • Reports  │ └──────────────────────┘ └──────────────────────┘  │
│ • Settings │ ┌───────────────────────────────────────────────┐  │
│           │ │ Project Health (table)                         │  │
│           │ │ Code│Name    │PM   │RAG│Health│%Cmp│Budget Δ    │  │
│           │ │ P-001 Apollo  Marco 🟢  82   55%   +3%          │  │
│           │ │ P-002 Zephyr  Marco 🟡  71   40%   -8%          │  │
│           │ │ P-003 Orion   Priya 🔴  44   20%  -22%          │  │
│           │ └───────────────────────────────────────────────┘  │
└───────────┴───────────────────────────────────────────────────┘
```

### S3 — Data Entry / Import
```
┌───────────────────────────────────────────────────────────────┐
│ Data Entry                                                       │
│                                                                  │
│  [⬇ Download Master Template]   [⬇ Per-entity (coming soon)]     │
│                                                                  │
│  ┌───────────────────────────────────────────────┐              │
│  │   Drag & drop .xlsx here  or  [Browse…]        │              │
│  │   Max {N} MB · sheets: Projects/Tasks/Risks/…  │              │
│  └───────────────────────────────────────────────┘              │
│                                                                  │
│  Recent imports: 2026-07-20 master.xlsx · COMMITTED · by Marco   │
└───────────────────────────────────────────────────────────────┘
```

### S4 — Import Preview (validation result)
```
┌───────────────────────────────────────────────────────────────┐
│ Import Preview — master.xlsx                    [Cancel] [Commit]│
│ Summary: Projects +3/△5 · Tasks +40/△12 · Risks +8 · Budget △6   │
│                                                                  │
│ ⚠ 1 warning · ✖ 0 blocking      (Commit enabled)                 │
│ ┌──────┬────┬────────────┬────────┬─────────────────────────┐    │
│ │Sheet │Row │Column      │Code    │Message                  │    │
│ │Resrc │ 3  │AllocationPct│BUS-003│Tara over-allocated 120% │    │
│ └──────┴────┴────────────┴────────┴─────────────────────────┘    │
└───────────────────────────────────────────────────────────────┘
```
*(If blocking errors exist, Commit is disabled and the table lists them.)*

### S7 — Project Detail
```
┌───────────────────────────────────────────────────────────────┐
│ P-001 · Apollo                          RAG 🟢  Health 82        │
│ PM: Marco   Status: IN_PROGRESS   Jan 01 → Jun 30   %Cmp 55%     │
│ Budget: 100k planned · 60k actual · Δ +3%      [Export ▾][Edit ✎]│
│ ┌ Tabs: Overview | Tasks | Risks | Resources | Budget ┐          │
│ │ Tasks (42)  ▸ overdue 3 🔴                            │         │
│ │ Code  Name        Status      %   Due       Owner     │         │
│ │ T-014 API layer   IN_PROGRESS 60  2026-05-10 Tara     │         │
│ └──────────────────────────────────────────────────────┘        │
└───────────────────────────────────────────────────────────────┘
```

Entity list screens (S8–S11) share the same pattern: title, filter bar,
sortable table, export button, empty state.

---

## 4. Component Inventory (shadcn/ui + custom)

| Component | Use |
|-----------|-----|
| `AppShell` (Sidebar + Topbar) | Global layout |
| `KpiCard` | Dashboard header metrics |
| `RagBadge` | 🟢🟡🔴 status pill (from `calculations.md`) |
| `HealthScore` | Numeric + mini gauge |
| `DataTable` (TanStack + shadcn table) | Sortable/filterable tables |
| `FilterBar` | Status/PM/date filters, URL-synced |
| `FileDropzone` | Import upload |
| `ImportSummary` / `ErrorTable` | Preview + validation report |
| `Chart` (donut/bar/heatmap) | Status, budget, risk visuals |
| `ExportMenu` | Excel / PDF actions |
| `RoleGuard` | Hide/disable actions by role |
| `EmptyState` / `ErrorState` / `Forbidden403` | Shared states |
| shadcn primitives | Button, Card, Dialog, Tabs, Select, Toast, Badge, Table |

---

## 5. Fluent / Design Notes

- **Layout:** 12-col grid, generous whitespace, 4/8px spacing scale; content max
  width for readability.
- **Color:** neutral Fluent grays for chrome; RAG colors (green/amber/red) used
  **only** for status/health to preserve signal.
- **Typography:** Segoe UI / system stack; clear hierarchy (page title → section
  → table).
- **Density:** tables default to compact; toggle for comfortable.
- **Feedback:** toasts for import success/failure; inline validation table for
  errors; skeleton loaders on data fetch (NFR-2).
- **Accessibility:** keyboard nav, ARIA labels, ≥ 4.5:1 contrast, focus rings
  (NFR-8).
- **Responsive:** sidebar collapses to icons < 1024px; tables scroll
  horizontally; dashboard cards wrap. (Full mobile app is out of scope.)

---

## 6. Screen → Story/Feature Traceability

S2↔US-9/10/11 (DASH) · S3/S4/S5↔US-4/5/6/8 (DATA) · S6/S7↔US-12/19 (PROJ) ·
S8↔US-13 · S9↔US-14 · S10↔US-15 · S11↔US-16 · S12↔US-17/18 (REP) ·
S13/S14↔US-2/3 (PLAT).

---

_Related: `user-stories.md`, `calculations.md`, `api-design.md`._
