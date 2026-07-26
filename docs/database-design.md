# Database Design — PMO Dashboard (Phase 1 MVP)

> **Phase 0 · Planning** — Document 7 of 12
> Covers: Entities · ERD · Fields/types · Relationships · Org/Role/RLS model ·
> Indexes · Prisma-ready notes. Names here are reused verbatim in
> `api-design.md`, `validation-rules.md`, and the Excel template.

Database: **Supabase (PostgreSQL)** · ORM: **Prisma** · Auth: **Supabase Auth**
· Isolation: **Row-Level Security (RLS)**.

---

## 1. Entity Overview

| Entity | Purpose | Natural key (per org) |
|--------|---------|-----------------------|
| Organization | Tenant boundary | — |
| Team | Sub-group within an org | — |
| User | Auth principal (mirrors Supabase auth user) | email |
| Membership | User↔Org/Team + role | (userId, orgId) |
| Project | Portfolio project | `code` |
| Task | Work item under a project | `code` |
| Risk | Risk register entry | `code` |
| Resource | Person/role allocation | `code` |
| BudgetLine | Budget line item | `code` |
| Import | Upload/commit audit record | id |
| ImportError | Row-level validation error (per import) | id |

---

## 2. ERD

```mermaid
erDiagram
    Organization ||--o{ Team : has
    Organization ||--o{ Membership : has
    Organization ||--o{ Project : owns
    Organization ||--o{ Import : logs
    User ||--o{ Membership : belongs
    Team ||--o{ Membership : includes
    Project ||--o{ Task : contains
    Project ||--o{ Risk : has
    Project ||--o{ Resource : staffs
    Project ||--o{ BudgetLine : budgets
    Import ||--o{ ImportError : reports
    User ||--o{ Import : performs

    Organization {
      uuid id PK
      string name
      timestamptz createdAt
    }
    Team {
      uuid id PK
      uuid orgId FK
      string name
    }
    User {
      uuid id PK
      string email
      string fullName
    }
    Membership {
      uuid id PK
      uuid userId FK
      uuid orgId FK
      uuid teamId FK
      enum role
    }
    Project {
      uuid id PK
      uuid orgId FK
      string code
      string name
      enum status
      string manager
      date startDate
      date endDate
      numeric plannedBudget
      int percentComplete
    }
    Task {
      uuid id PK
      uuid orgId FK
      uuid projectId FK
      string code
      string name
      enum status
      int percentComplete
      date startDate
      date dueDate
      string owner
    }
    Risk {
      uuid id PK
      uuid orgId FK
      uuid projectId FK
      string code
      string title
      int probability
      int impact
      enum status
      string mitigation
    }
    Resource {
      uuid id PK
      uuid orgId FK
      uuid projectId FK
      string code
      string name
      string role
      int allocationPct
      date startDate
      date endDate
    }
    BudgetLine {
      uuid id PK
      uuid orgId FK
      uuid projectId FK
      string code
      string category
      numeric planned
      numeric actual
      numeric forecast
    }
    Import {
      uuid id PK
      uuid orgId FK
      uuid userId FK
      string filename
      enum status
      jsonb counts
      timestamptz createdAt
    }
    ImportError {
      uuid id PK
      uuid importId FK
      string sheet
      int row
      string column
      string code
      string message
    }
```

---

## 3. Enumerations

| Enum | Values |
|------|--------|
| `Role` | OWNER, ADMIN, PM, CONTRIBUTOR, VIEWER |
| `ProjectStatus` | NOT_STARTED, IN_PROGRESS, ON_HOLD, COMPLETED, CANCELLED |
| `TaskStatus` | TODO, IN_PROGRESS, BLOCKED, DONE |
| `RiskStatus` | OPEN, MITIGATING, CLOSED |
| `ImportStatus` | PENDING, VALIDATED, FAILED, COMMITTED |

RAG status and risk severity band are **computed** (`calculations.md`), not
stored.

---

## 4. Field Detail (key columns)

Common audit columns on all business entities: `createdAt`, `updatedAt`,
`updatedBy` (uuid→User), `importId` (uuid→Import, nullable).

### Project
| Field | Type | Notes |
|-------|------|-------|
| code | text | Natural key, unique per org (e.g., `P-001`) |
| name | text | Required |
| status | ProjectStatus | Required |
| manager | text | PM display name (email match optional) |
| startDate | date | Required |
| endDate | date | Required, ≥ startDate |
| plannedBudget | numeric(14,2) | ≥ 0 |
| percentComplete | int | 0–100, optional (derived if absent) |

### Task
| code, name, status, percentComplete (0–100), startDate, dueDate (≥ startDate),
owner |; FK `projectId` resolved from `Project.code`.

### Risk
| code, title, probability (1–5), impact (1–5), status, mitigation | severity is
computed.

### Resource
| code, name, role, allocationPct (0–100), startDate, endDate |.

### BudgetLine
| code, category, planned (≥0), actual (≥0), forecast (≥0) |.

Full type/format/range rules: `validation-rules.md`.

---

## 5. Relationships & Keys

- Every business row carries `orgId` (denormalized) for fast RLS predicates.
- Children reference parent via `projectId`; during import the parent is
  resolved by `Project.code` within the org.
- Unique constraints: `(orgId, code)` on Project/Task/Risk/Resource/BudgetLine.
- `Membership` unique on `(userId, orgId)`.

---

## 6. Roles & Permission Matrix

| Action | OWNER | ADMIN | PM | CONTRIBUTOR | VIEWER |
|--------|:----:|:----:|:--:|:-----------:|:------:|
| View data | ✅ | ✅ | ✅ | ✅ | ✅ |
| Download template | ✅ | ✅ | ✅ | ✅ | ✅ |
| Upload / validate | ✅ | ✅ | ✅ | ✅ | ❌ |
| Commit import | ✅ | ✅ | ✅ | ❌ | ❌ |
| Correct single field | ✅ | ✅ | ✅ (own projects) | ❌ | ❌ |
| Export Excel/PDF | ✅ | ✅ | ✅ | ✅ | ✅ |
| Manage members/roles | ✅ | ✅ | ❌ | ❌ | ❌ |
| Manage org/teams | ✅ | ❌ | ❌ | ❌ | ❌ |

Enforced twice: server-side role check in API routes **and** Postgres RLS.

---

## 7. Row-Level Security (RLS) Model

Principle: a user can only touch rows in an org they are a member of; writes
additionally require an adequate role.

```sql
-- Enable RLS
ALTER TABLE "Project" ENABLE ROW LEVEL SECURITY;

-- Helper: current user's org memberships
-- (auth.uid() provided by Supabase)

-- READ: member of the org
CREATE POLICY project_select ON "Project"
FOR SELECT USING (
  "orgId" IN (
    SELECT m."orgId" FROM "Membership" m WHERE m."userId" = auth.uid()
  )
);

-- WRITE: member with role in (OWNER, ADMIN, PM, CONTRIBUTOR for upload;
-- commit narrows to OWNER/ADMIN/PM at the API layer)
CREATE POLICY project_write ON "Project"
FOR ALL USING (
  "orgId" IN (
    SELECT m."orgId" FROM "Membership" m
    WHERE m."userId" = auth.uid()
      AND m.role IN ('OWNER','ADMIN','PM')
  )
);
```

The same pattern applies to Task, Risk, Resource, BudgetLine, Import,
ImportError (scoped through `orgId`, ImportError via its `Import.orgId`).

**MVP simplification:** policies are generated from one template; fine-grained
"PM only own projects" is enforced at the API layer for MVP and can be pushed
into RLS later without schema change.

---

## 8. Indexes

| Table | Index |
|-------|-------|
| Project | unique `(orgId, code)`; `(orgId, status)` |
| Task | `(projectId)`; `(orgId, dueDate)` |
| Risk | `(projectId)`; `(orgId, status)` |
| Resource | `(projectId)` |
| BudgetLine | `(projectId)` |
| Membership | unique `(userId, orgId)`; `(orgId, role)` |
| Import | `(orgId, createdAt desc)` |
| ImportError | `(importId)` |

---

## 9. Prisma Notes

- Use `@@unique([orgId, code])` for natural keys and `@@index` per §8.
- Map enums to Prisma `enum`. Use `Decimal` for money, `DateTime @db.Date` for
  date-only fields.
- Upsert in a transaction: `prisma.$transaction([...])`, `upsert` keyed on the
  composite unique `(orgId, code)`.
- Connect Prisma to Supabase via pooled connection string; run RLS as the
  authenticated Postgres role (Supabase JWT) — service role only for admin jobs.
- Keep computed metrics **out** of the schema (calculated on read).

---

_Related: `validation-rules.md`, `api-design.md`, `calculations.md`,
`system-architecture.md`._
