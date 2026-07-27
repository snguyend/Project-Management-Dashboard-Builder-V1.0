# Project Management Dashboard

Phase 1 MVP for a governed PMO portfolio dashboard. The authoritative product and engineering design is in [`docs/`](docs/README.md).

## Sprint 0 Status

- Next.js App Router, React, strict TypeScript, Tailwind CSS, and shadcn-compatible UI primitives.
- Public MVP workspace with no sign-in requirement; account authentication is deferred to a future scale-out phase.
- Prisma schema for Organization, Team, User, Membership, Project, Task, Risk, Resource, BudgetLine, Import, and ImportError.
- Future-ready organization, membership, RLS, and role capabilities for OWNER, ADMIN, PM, CONTRIBUTOR, and VIEWER.
- Fluent-style AppShell and empty-state routes for screens S1 through S15.
- Final Import / Export workspace with multi-file `.xlsx` intake checks and the required Projects, Tasks, Risks, Resources, and Budget workbook contract.
- Persistent Default, Dark, Rose, Green, Orange, Red, and Violet themes plus a custom palette builder with live preview, light/dark appearance, validation, save, and reset controls.
- Gradient navigation/header icons with reduced-motion-aware hover animation.
- Editable project detail with Overview, Tasks, Risks, Resources, Budget, and year-selectable Gantt Chart tabs.
- Global multi-keyword portfolio search across pages, projects, tasks, risks, resources, and budget records.
- ESLint, Prettier, TypeScript, Vitest, and GitHub Actions CI.

## Local Setup

Prerequisites: Node.js 22+, npm, and access to Supabase project `pxecjtsyjdhaxzlpyygi`.

1. Install dependencies:

	```powershell
	npm install
	```

2. Create `.env.local` from `.env.example`. The public URL is already set to the selected project. Add the project's anon key and PostgreSQL connection strings from Supabase **Project Settings > Database**.

	- `DATABASE_URL`: pooled connection string used by the deployed app.
	- `DIRECT_URL`: direct connection string used by Prisma Migrate.
	- Never expose `SUPABASE_SERVICE_ROLE_KEY` in browser code.

3. Generate the Prisma client and apply the schema migration:

	```powershell
	npm run db:generate
	npm run db:migrate
	```

4. Link the Supabase CLI and apply the RLS migration. Authenticate directly in your terminal; do not paste the access token into chat.

	```powershell
	npx supabase login
	npx supabase link --project-ref pxecjtsyjdhaxzlpyygi
	npx supabase db push
	```

5. Start the app:

	```powershell
	npm run dev
	```

	Open [http://localhost:3000](http://localhost:3000).

## Access Mode

The Phase 1 MVP opens directly to the portfolio dashboard. Email/password authentication, user membership assignment, and role-specific UI restrictions remain represented in the schema and policy files but are deferred from the active application flow until a future scale-out phase.

## Data Exchange Formats

- Import structured portfolio data as Excel `.xlsx` master workbooks. Multiple files can be queued, and each workbook remains an independent atomic import.
- Browser import parses the five governed sheets, validates required headers, keys, dates, enum/range rules, duplicate codes, and project references, then shows per-entity new/update counts and row-level issues before commit.
- A clean preview can be committed atomically to the browser portfolio; Import History records validated, failed, cancelled, and committed sessions locally with status/search filters.
- Apple Numbers files must be exported to `.xlsx` before import.
- PowerPoint and Apple Keynote are presentation outputs, not structured data inputs.
- PDF is available through Print / Save PDF. The live Reports page generates a dashboard PNG for leadership distribution, and the editable `.pptx` report template opens in both Microsoft PowerPoint and Apple Keynote. Direct `.key` generation is not browser-portable.

### Enhanced PMO Master Workbook

The canonical workbook is written to both [`PMO-Master-Workbook.xlsx`](PMO-Master-Workbook.xlsx) and [`public/templates/PMO-Master-Workbook.xlsx`](public/templates/PMO-Master-Workbook.xlsx). It contains:

- `Dashboard`: executive KPI cards, project progress/Gantt snapshot, status mix, budget vs actual, risk heat map, resource allocation, milestone tracking, delayed tasks, and overall health.
- `Data Entry`: linked navigation/update hub plus monthly portfolio budget and completion trend.
- `Projects`: required import fields followed by client, region, department, priority, location, actual/forecast, SPI/CPI, risk exposure, health, variance, and milestone formulas.
- `Tasks`: required import fields followed by project/department lookup, priority, milestone, overdue, and duration tracking.
- `Risks`: category/status dropdowns, mitigation ETA, calculated risk score/severity, owner/response fields, status colors, and a 5×5 heat map.
- `Resources`: department/status dropdowns, capacity/allocated hours, calculated utilization/assigned tasks, status colors, and a utilization chart.
- `Budget`: required import fields followed by monthly PV/EV/AC, CPI, SPI, EAC, completion trend, and budget-vs-actual chart.
- `Instructions`: concise operating guide matching the workbook workflow.

The first required columns on the five import sheets remain unchanged for web-app compatibility. All calculated metrics follow [`docs/calculations.md`](docs/calculations.md).

### Editable Web Portfolio

- Dashboard and Projects use one shared typed portfolio store seeded from the enhanced workbook sample records.
- Project Overview, Tasks, Risks, Resources, and Budget fields auto-save to browser `localStorage`.
- Tasks, Risks, Resources, Budget rows and Projects support add/delete behavior; deleting a project also removes its related child rows.
- The Gantt Chart recalculates from edited task dates and completion percentages, provides complete January–December timelines, and supports year selection from 2026 through 2028 plus any additional years present in project data.
- Header search supports multi-keyword matching across all portfolio entities and quick navigation with `/`, `Ctrl/Cmd+K`, arrow keys, Enter, and Escape.
- Data Entry provides live record counts, data-readiness checks, one-click row creation, register navigation, workbook download, Import / Export access, and a JSON backup of browser-edited data.
- Dashboard KPIs, project health, budget insights, risk heat map, resource utilization, and status views recalculate immediately after edits.
- Dashboard visualization includes a health gauge with RAG distribution, grouped project budget chart, labeled 5×5 risk matrix, icon-led status donut, and planned/actual/forecast finance chart.
- Portfolio health rows use persistent 12px completion tracks, gradient fills, visible percentage badges, and health labels in every theme.
- Risk heat map uses explicit Impact/Likelihood axes, 25 clickable cells, score labels, severity legend, and theme-independent colors; selecting a populated cell allows likelihood edits that immediately update exposure KPIs.
- Project status mix combines the category donut with icons, counts, percentages, and category progress bars.
- Resource workload, Portfolio finances, and Top risks panels include direct navigation to their editable registers.
- Projects use progress-band colors: red `<25%`, amber `25–49%`, blue `50–74%`, and green `≥75%`.
- Portfolio-wide Tasks, Risks, Resources, and Budget routes mirror the enhanced workbook columns and support adding, editing, deleting, filtering by project assignment, and live visual summaries.
- Risk registers use controlled category/status options, color-coded OPEN/MITIGATING/CLOSED states, and editable mitigation ETA. Resource registers use controlled department/status options with editable color-coded AVAILABLE/BALANCED/OVERLOADED states.
- Members & Roles provides an editable roster and persistent color-coded RACI matrix (`R`, `A`, `C`, `I`). The workbook contains the same roster, activities, assignments, and color meanings on its `RACI Matrix` sheet.
- Reports generates a live 1600×1000 Dashboard PNG for download, native Apple sharing, Outlook web compose, or Print / PDF. Native sharing can attach the PNG when supported; Outlook and `mailto:` require attaching the downloaded file manually because browsers cannot silently add local attachments.
- Organization Settings auto-saves the organization profile, reporting defaults, health-score weights, and teams, and updates the global header and report defaults immediately.
- **Reset workbook sample** restores the original demonstration portfolio.

This browser persistence is the public-MVP editing layer. It is local to the current browser; database-backed multi-user commits remain part of the later Supabase import/data pipeline.

Regenerate the versioned template artifacts after changing their source generators:

```powershell
npm run artifacts:workbook
npm run artifacts:presentation
```

## Verification

```powershell
npm run typecheck
npm run lint
npm test
npm run build
```

Remote RLS verification requires users for at least two organizations plus a VIEWER and PM/ADMIN role. Confirm that the Viewer cannot insert/update/delete and that each user sees only rows belonging to their organization.
