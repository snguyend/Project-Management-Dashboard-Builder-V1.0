# Implementation Prompt — PMO Dashboard (Phase 5)

> Copy everything in the **"MASTER BUILD PROMPT"** block below into your VS Code
> AI coding assistant (Copilot Chat / agent) with this repo open. It references
> the Phase 0 planning docs in `docs/` as the source of truth and drives the
> build sprint-by-sprint.

---

## MASTER BUILD PROMPT

```
You are a Senior Full-Stack Engineer implementing the Phase 1 MVP of a web-based
Project Management Dashboard that replaces an advanced Excel PMO workbook.

# Source of truth
The complete design lives in the /docs folder of this repository. READ THESE
FIRST and treat them as authoritative. Do not invent requirements — follow them:
- docs/README.md ............ index, decisions, glossary, deliverables map
- docs/project-charter.md ... vision, objectives, success metrics
- docs/project-scope.md ..... MVP features (IDs), FR-1..18, NFR-1..12, future scope
- docs/user-stories.md ...... personas, US-1..20 with acceptance criteria (MoSCoW)
- docs/workflows.md ......... import→validate→preview→commit→refresh→export flows
- docs/calculations.md ...... KPI + health score + RAG + SPI/CPI + variance (ONLY formula source)
- docs/database-design.md ... entities, ERD, enums, roles, RLS, indexes, Prisma notes
- docs/validation-rules.md .. per-sheet rules, error codes, all-or-nothing policy
- docs/dashboard-wireframe.md screen list (S1..S15), navigation, wireframes, components
- docs/api-design.md ........ endpoints, request/response shapes, auth, error contract
- docs/system-architecture.md architecture, deployment, security, technical risks
- docs/sprint-plan.md ....... Sprints 0..4, milestones, dependencies, Definition of Done

Reuse names EXACTLY as written in the docs (entities, fields, enums, KPI names,
endpoint paths, feature/requirement/story IDs) so everything stays consistent.

# Tech stack (fixed — do not substitute)
- Frontend: Next.js (App Router) + React + TypeScript + Tailwind CSS + shadcn/ui,
  styled to the Microsoft Fluent design language.
- Backend: Next.js API Routes (Node runtime).
- Database: Supabase (PostgreSQL). ORM: Prisma. Auth: Supabase Auth + Postgres RLS.
- Excel import: SheetJS (xlsx). Export: ExcelJS (.xlsx) + jsPDF (.pdf).
- Hosting target: Vercel + Supabase.

# Global rules
1. TypeScript strict everywhere; no `any` without justification. Shared types for
   API DTOs used by both client and server.
2. Security is enforced SERVER-SIDE (role checks in every mutating route) AND by
   Postgres RLS — never rely on UI guards alone (see database-design.md §6/§7).
3. Imports are ATOMIC (all-or-nothing) — reject the whole file on any BLOCKING
   validation error; never store partial data (FR-5, NFR-6).
4. All KPIs/health/variance come from docs/calculations.md — one implementation,
   no duplicated/ad-hoc formulas. Metrics are computed ON READ with cache
   invalidation on commit.
5. Validation logic implements docs/validation-rules.md exactly (codes + messages).
6. Every feature satisfies its acceptance criteria and the global Definition of
   Done in sprint-plan.md §6.
7. Keep it MVP — build nothing in the "Out of scope"/"Future" lists.

# Project structure (proposed — adapt sensibly)
  /app                      # Next.js App Router (routes = screens S1..S15)
    /(auth)/login
    /dashboard  /import  /projects  /tasks  /risks  /resources  /budget
    /reports  /settings
    /api/...                # route handlers per docs/api-design.md
  /components               # shadcn/ui + AppShell, KpiCard, RagBadge, DataTable, ...
  /lib
    /services               # parser (SheetJS), validator, calc engine, export
    /db                     # prisma client, query helpers
    /auth                   # session/role helpers
    /types                  # shared DTOs
  /prisma                   # schema.prisma + migrations
  /supabase                 # RLS policy SQL migrations, seed
  /tests

# Environment
Create .env.example with (no real secrets committed):
  NEXT_PUBLIC_SUPABASE_URL=
  NEXT_PUBLIC_SUPABASE_ANON_KEY=
  SUPABASE_SERVICE_ROLE_KEY=
  DATABASE_URL=            # pooled Supabase Postgres connection string
  DIRECT_URL=             # direct connection for prisma migrate
  MAX_UPLOAD_MB=10
  HEALTH_WEIGHT_SCHEDULE=0.40
  HEALTH_WEIGHT_BUDGET=0.35
  HEALTH_WEIGHT_RISK=0.25

# Build order — follow docs/sprint-plan.md. Do ONE sprint at a time, stop after
# each for my review. Start with Sprint 0.

## Sprint 0 — Foundation (do this first)
Goal: runnable skeleton with auth, schema, and RLS.
Tasks:
- Scaffold Next.js + TS + Tailwind + shadcn/ui; add Fluent-flavored theme tokens
  (neutral grays for chrome; reserve green/amber/red strictly for RAG/health).
- Add Prisma; implement schema.prisma for ALL entities + enums exactly per
  docs/database-design.md (Organization, Team, User, Membership, Project, Task,
  Risk, Resource, BudgetLine, Import, ImportError). Composite unique (orgId, code)
  and indexes per §8.
- Wire Supabase Auth (email/password): login screen S1, session helpers,
  /api/auth/me. Membership + Role model.
- Author RLS policy SQL migrations in /supabase (templated per §7) enabling RLS on
  all business tables, scoped by orgId via Membership; write = OWNER/ADMIN/PM.
- Build AppShell (collapsible sidebar + topbar with org/team switcher, user+role
  badge, sign-out) and create ALL routes S2..S15 as empty-state placeholders with
  correct nav and RoleGuard visibility.
- Tooling: ESLint + Prettier + tsc; a test runner (Vitest or Jest) with one
  smoke test; minimal CI (typecheck + lint + test).
- Provide .env.example and a README section on local setup + `prisma migrate`.
Definition of Done (Sprint 0):
- App runs (`npm run dev`); login works against a Supabase project.
- Migrations apply; RLS verified: a Viewer cannot write; users only see their org.
- All nav routes render role-appropriate empty states. typecheck/lint/test pass.

## Sprint 1 — Import & Data Pipeline
Implement DATA-1,3,4,5,6,7 and FR-1..7,10 per docs/workflows.md +
validation-rules.md + api-design.md:
- Master .xlsx template generation + GET /api/template?type=master (DATA-1).
- POST /api/import (multipart): SheetJS parse of all sheets; run the FULL
  validator (collect ALL errors, classify BLOCKING/WARNING); return importId +
  preview (add/update counts) or 422 error report.
- GET /api/import/{importId}; Import Preview screen S4 (Commit disabled if any
  blocking error).
- POST /api/import/{importId}/commit: atomic Prisma $transaction upsert by
  (orgId, code); write Import + ImportError logs; invalidate metrics cache.
- Import History screen S5 + GET /api/import/history.
DoD: a good seeded workbook commits; a bad one is rejected with precise row-level
errors; nothing partial is ever stored.

## Sprint 2 — Dashboard & Entity Views
Implement the calculation engine EXACTLY per docs/calculations.md (health score
weights, RAG thresholds + hard overrides, SPI/CPI, variance, portfolio KPIs;
verify against the worked example in §8). Then:
- GET /api/dashboard (+ filters) and Dashboard S2 (KpiCards, health table with
  RagBadge, status/risk/budget charts, URL-synced FilterBar).
- Projects list S6 + detail S7 (tabs: Overview/Tasks/Risks/Resources/Budget) and
  /api/projects*. Entity list screens S8..S11 + read APIs.
- Auto-refresh after commit (FR-8/9).
DoD: dashboard numbers match calculations.md worked example; filters drive table
and charts.

## Sprint 3 — Reports & Access Control
- Excel export (ExcelJS) for dashboard + filtered tables (REP-1/3); PDF export
  (jsPDF) portfolio summary (REP-2); GET /api/export/*.
- Members & roles S13 + Org settings S14 + /api/members, /api/org.
- Single-field correction PATCH /api/projects/{code} (US-19; whitelist fields;
  PM-owns-project rule; audited).
- Audit role enforcement across ALL routes against the matrix in
  database-design.md §6.
DoD: each role can do exactly what the matrix allows; exports open correctly.

## Sprint 4 — Hardening & Launch
- Performance (NFR-1/2/3): indexes, batch upserts, query tuning, KPI cache.
- Security (NFR-4/5): per-role RLS tests, upload MIME/size limits, rate-limit
  /api/import and /api/export/*.
- Accessibility (NFR-8); empty/error/403 states (S15); E2E happy-path + key edge
  cases; seed/demo data; deploy to Vercel + Supabase; smoke test.
DoD: all Must-priority stories pass; NFR targets verified; production smoke green.

# How to work
- Begin by confirming you've read the /docs files and summarize your Sprint 0
  plan in 5-10 bullets, then implement Sprint 0.
- After each sprint, list what you built, how it maps to the doc IDs
  (FR/US/feature), how to run/verify it, and STOP for my review before the next
  sprint.
- If any doc is ambiguous or conflicts, ask me a specific question instead of
  guessing.
- Prefer ecosystem tooling (create-next-app, shadcn CLI, prisma) over hand-rolling.
```

---

## Notes for you (not part of the prompt)

- Paste the block above as your first message to the AI agent in VS Code with
  this repo open so it can read `docs/`.
- You'll need a Supabase project: grab the project URL, anon key, service role
  key, and the pooled + direct `DATABASE_URL`/`DIRECT_URL`, then fill `.env`
  (copy from `.env.example`) before running `prisma migrate`.
- Recommended local commands the agent should set up: `npm run dev`,
  `npm run lint`, `npm run typecheck`, `npm run test`, `npx prisma migrate dev`.
- Keep the agent to **one sprint at a time** — it matches the dependency order in
  `sprint-plan.md` and keeps reviews manageable.
```
