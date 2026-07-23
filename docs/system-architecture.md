# System Architecture — PMO Dashboard (Phase 1 MVP)

> **Phase 0 · Planning** — Document 11 of 12
> Covers: Architecture diagram · Layers · Deployment · Security ·
> Non-functional targets · Technical risk register + mitigations.

---

## 1. Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui, Fluent design language |
| Backend | Next.js API Routes (Node runtime) |
| Database | Supabase (PostgreSQL) |
| ORM | Prisma |
| Auth | Supabase Auth (JWT) + Postgres Row-Level Security |
| Excel import | SheetJS (xlsx) |
| Excel export | ExcelJS |
| PDF export | jsPDF |
| Hosting | Vercel (app) + Supabase (DB/Auth/Storage) |

Single Next.js app hosts both UI and API — minimal moving parts for fast MVP
delivery and easy maintenance.

---

## 2. High-Level Architecture

```mermaid
flowchart TB
    subgraph Client [Browser]
      UI[Next.js React UI\nTailwind + shadcn/ui + Fluent]
    end
    subgraph Vercel [Next.js App]
      RSC[Server Components / Pages]
      API[API Routes]
      subgraph Services
        PARSE[Import Parser - SheetJS]
        VALID[Validator]
        CALC[KPI / Health Engine]
        EXPORT[Export - ExcelJS / jsPDF]
      end
    end
    subgraph Supabase
      AUTH[(Auth)]
      DB[(PostgreSQL + RLS)]
      STORE[(Storage - optional file archive)]
    end

    UI -->|HTTPS| RSC
    UI -->|fetch JSON / multipart| API
    API --> PARSE --> VALID --> CALC
    API --> EXPORT
    API -->|Prisma| DB
    UI -->|auth SDK| AUTH
    API -->|verify JWT| AUTH
    API -.archive.-> STORE
```

---

## 3. Logical Layers

1. **Presentation** — React Server/Client Components; shadcn/ui components;
   `RoleGuard` hides unauthorized actions (cosmetic — real enforcement is
   server-side).
2. **API / Application** — Next.js route handlers: auth + role check → orchestrate
   services → shape responses per `api-design.md`.
3. **Domain Services** — Parser (SheetJS), Validator (rules from
   `validation-rules.md`), Calculation engine (`calculations.md`), Export
   (ExcelJS/jsPDF). Pure, testable, framework-light.
4. **Data Access** — Prisma client; transactional upserts; queries run under the
   authenticated Supabase role so RLS applies.
5. **Persistence** — PostgreSQL with RLS policies (`database-design.md`).

---

## 4. Key Flows (architecture view)

- **Import:** UI → `POST /api/import` → SheetJS parse → Validator → (preview or
  422) → `commit` → Prisma `$transaction` upsert + Import log → cache invalidate.
- **Dashboard:** UI → `GET /api/dashboard` → Prisma reads → Calculation engine →
  JSON. Computed on read (no stored metrics) with short-lived cache.
- **Export:** UI → `GET /api/export/*` → read + shape → ExcelJS/jsPDF → binary
  stream.

---

## 5. Deployment

```mermaid
flowchart LR
    Dev[Local dev\nnext dev + Supabase branch] --> CI[CI: typecheck/lint/test]
    CI --> Prev[Vercel Preview]
    Prev --> Prod[Vercel Production]
    Prod --> SB[(Supabase Prod)]
```

- **Environments:** local → preview → production; each with its own Supabase
  project/branch and env vars.
- **Config:** `.env` for Supabase URL/keys, DB URL (pooled), size limits, health
  weights. No secrets in the client bundle.
- **Migrations:** Prisma Migrate; RLS policies versioned as SQL migrations.
- **Observability (MVP):** Vercel logs + Supabase logs; structured server logs on
  import/commit/export.

---

## 6. Security Architecture

| Control | Implementation |
|---------|----------------|
| Authentication | Supabase Auth (JWT), session cookies |
| Authorization | Server-side role checks in every mutating route |
| Data isolation | Postgres RLS scoped by `orgId` via membership |
| Least privilege | User-scoped JWT role for reads; service role only server-side/admin |
| Upload safety | MIME + size validation; server-only parsing; no macro execution |
| Transport | HTTPS everywhere |
| Auditability | Import history + `updatedBy/updatedAt/importId` per record |
| Input validation | Central validator; typed DTOs (TS) end-to-end |

Defense in depth: even if a client bypasses UI guards, API role checks **and**
RLS both must pass.

---

## 7. Non-functional Targets

Mirrors `project-scope.md` §4; engineering view:

| NFR | Target | Approach |
|-----|--------|----------|
| Import perf (NFR-1) | ≤ 2,000 rows < 30s | batch upserts, single transaction, server parse |
| Dashboard perf (NFR-2) | FMP < 2s | RSC, indexed queries, cached KPIs |
| Scalability (NFR-3) | 100+ projects / 10k tasks | proper indexes, pagination |
| Reliability (NFR-6) | atomic imports | `$transaction`, all-or-nothing |
| Security (NFR-4/5) | RLS + role + upload checks | see §6 |
| Maintainability (NFR-9) | one source per rule/formula | shared service modules |
| Portability (NFR-10) | Vercel + Supabase | env-based config |

---

## 8. Technical Risk Register

| ID | Risk | Likelihood | Impact | Mitigation |
|----|------|-----------|--------|------------|
| TR-1 | Users submit messy/edited Excel that breaks parsing | High | High | Strict template + structural checks + full error report; reject cleanly |
| TR-2 | RLS + role model slows "speed" goal / misconfig leaks data | Med | High | Templated policies, unit tests per role, staging verification before prod |
| TR-3 | Large workbook parsing exhausts memory / times out | Med | Med | Row/size limits, stream/batch, background-safe design, clear limits in UI |
| TR-4 | Calculation drift vs. legacy Excel erodes trust | Med | High | Single formula source (`calculations.md`), worked-example tests, side-by-side check |
| TR-5 | Prisma + Supabase connection/pooling issues under load | Med | Med | Pooled connection string, connection limits, retries |
| TR-6 | Duplicate/ambiguous natural keys on import | Med | Med | `DUP-001` rejection + DB unique constraint |
| TR-7 | PDF/Excel export layout inconsistencies | Low | Med | Template-based export, snapshot review, keep MVP report simple |
| TR-8 | Scope creep beyond MVP | Med | Med | Charter/scope gating; "future enhancements" backlog |
| TR-9 | No delete-on-import may leave stale rows | Low | Low | Documented; add opt-in "full-sync" mode later |
| TR-10 | Auth/session edge cases (token expiry mid-import) | Low | Med | Re-auth prompt, resumable via `importId` |

---

## 9. Architectural Decisions (summary)

- **Monolithic Next.js** app (UI + API) — fewer parts, faster MVP.
- **Compute metrics on read** — one source of truth, no denormalization drift.
- **All-or-nothing imports** — data integrity over partial convenience.
- **RLS + API role checks** — security without a separate auth service.
- **Excel as data entry** — minimal change management vs. building full forms.

---

_Related: `database-design.md`, `api-design.md`, `workflows.md`,
`project-scope.md`, `sprint-plan.md`._
