# API Design — PMO Dashboard (Phase 1 MVP)

> **Phase 0 · Planning** — Document 12 of 12 (design tier)
> Covers: Endpoints · Methods · Request/response shapes · Auth · Error contract ·
> Import/export APIs. Built on **Next.js API Routes**; entity names per
> `database-design.md`.

---

## 1. Conventions

- Base path: `/api`. JSON in/out except file up/downloads (multipart / binary).
- **Auth:** Supabase JWT (bearer / cookie session). Every route resolves
  `auth.uid()` → org membership + role; RLS enforces data scope in Postgres.
- **Versioning:** implicit v1 for MVP (`/api/...`); future `/api/v2`.
- **Idempotency:** commit uses a server-issued `importId`; re-posting the same
  commit is a no-op after success.
- IDs in paths use natural keys where user-facing (`/projects/{code}`).

### Standard Error Contract
```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Human readable summary.",
    "details": [ /* optional, e.g. validation errors[] */ ]
  }
}
```

| HTTP | When |
|------|------|
| 200 | Success |
| 201 | Resource created |
| 400 | Malformed request |
| 401 | Not authenticated |
| 403 | Authenticated but role/RLS forbids |
| 404 | Not found (or not in user's org) |
| 409 | Conflict (duplicate key / stale commit) |
| 422 | Validation failed (import errors) |
| 500 | Unexpected server error |

---

## 2. Auth & Session

| Method | Path | Role | Description |
|--------|------|------|-------------|
| POST | `/api/auth/login` | public | Email/password → session (delegates to Supabase Auth) |
| POST | `/api/auth/logout` | auth | End session |
| GET | `/api/auth/me` | auth | Current user + memberships + active role |

*(Auth may be handled largely by Supabase client SDK; these routes wrap
server-side needs.)*

---

## 3. Import / Data Entry

| Method | Path | Role | Description |
|--------|------|------|-------------|
| GET | `/api/template?type=master` | Contributor+ | Download master `.xlsx` template (binary). `type=project\|task\|...` reserved (future) |
| POST | `/api/import` | Contributor+ | Upload workbook (multipart). Parses + validates. Returns `importId`, preview, errors |
| GET | `/api/import/{importId}` | Contributor+ | Get validation result / preview for an import |
| POST | `/api/import/{importId}/commit` | PM+ | Atomically upsert validated records; recompute cache |
| GET | `/api/import/history` | PM+ | List past imports (paginated) |

**POST `/api/import` — success (validated, no blocking errors):**
```json
{
  "importId": "imp_123",
  "status": "VALIDATED",
  "preview": {
    "projects": { "add": 3, "update": 5 },
    "tasks":    { "add": 40, "update": 12 },
    "risks":    { "add": 8,  "update": 0 },
    "resources":{ "add": 4,  "update": 1 },
    "budget":   { "add": 0,  "update": 6 }
  },
  "summary": { "blocking": 0, "warning": 1 },
  "errors": [ /* warnings only */ ]
}
```

**POST `/api/import` — 422 (blocking errors):** body follows the error report in
`validation-rules.md` §11.

**POST `/api/import/{importId}/commit` — 200:**
```json
{ "importId": "imp_123", "status": "COMMITTED",
  "counts": { "projects": 8, "tasks": 52, "risks": 8, "resources": 5, "budget": 6 },
  "committedAt": "2026-07-22T06:40:00Z" }
```

---

## 4. Dashboard & KPIs

| Method | Path | Role | Description |
|--------|------|------|-------------|
| GET | `/api/dashboard` | All | Portfolio KPIs + health table + chart datasets. Supports filters |

Query params: `?status=&manager=&from=&to=`.

**GET `/api/dashboard` — 200:**
```json
{
  "kpis": {
    "totalProjects": 24, "onTrackPct": 67, "atRisk": 5, "offTrack": 3,
    "budgetVariance": 42000, "budgetVariancePct": 4.2,
    "utilizationPct": 61.0, "avgHealth": 73,
    "openHighCriticalRisks": 9, "overdueTasks": 14
  },
  "projects": [
    { "code": "P-001", "name": "Apollo", "manager": "Marco",
      "rag": "GREEN", "health": 82, "percentComplete": 55,
      "budgetVariancePct": 3.0 }
  ],
  "charts": {
    "statusDistribution": [ { "status": "IN_PROGRESS", "count": 12 } ],
    "riskSeverity": [ { "band": "HIGH", "count": 4 } ],
    "budget": [ { "code": "P-001", "planned": 100000, "actual": 60000 } ]
  }
}
```
All numbers computed per `calculations.md`.

---

## 5. Entity Read APIs

List endpoints support `?page=&pageSize=&sort=&order=` plus entity filters.
All are org-scoped by RLS.

| Method | Path | Role | Description |
|--------|------|------|-------------|
| GET | `/api/projects` | All | List projects (search, filter) |
| GET | `/api/projects/{code}` | All | Project detail + linked tasks/risks/resources/budget + computed health |
| PATCH | `/api/projects/{code}` | PM+ | Correct a single allowed field (US-19); audited |
| GET | `/api/tasks` | All | List tasks (`?projectCode=&status=&overdue=`) |
| GET | `/api/risks` | All | List risks (`?projectCode=&band=&status=`) |
| GET | `/api/resources` | All | List resources (`?projectCode=&overAllocated=`) |
| GET | `/api/budget` | All | List budget lines (`?projectCode=`) |

**PATCH `/api/projects/{code}` — request:**
```json
{ "field": "status", "value": "ON_HOLD" }
```
Server whitelists patchable fields; rejects others with 400; enforces PM-owns-
project rule (403 otherwise).

---

## 6. Reports / Export

| Method | Path | Role | Description |
|--------|------|------|-------------|
| GET | `/api/export/excel?scope=dashboard` | All | Portfolio → `.xlsx` (ExcelJS). Respects filters |
| GET | `/api/export/excel?scope={entity}` | All | Filtered entity table → `.xlsx` |
| GET | `/api/export/pdf?scope=dashboard` | All | Portfolio summary → `.pdf` (jsPDF) |

Responses stream binary with `Content-Disposition: attachment`.

---

## 7. Members & Org (Admin)

| Method | Path | Role | Description |
|--------|------|------|-------------|
| GET | `/api/members` | Owner/Admin | List org members + roles |
| POST | `/api/members` | Owner/Admin | Invite/add member |
| PATCH | `/api/members/{userId}` | Owner/Admin | Change role |
| DELETE | `/api/members/{userId}` | Owner/Admin | Remove member |
| GET | `/api/org` | Owner/Admin | Org + teams |
| PATCH | `/api/org` | Owner | Update org/team settings |

---

## 8. Endpoint → Requirement Map

| Endpoint | FR / Story |
|----------|------------|
| `/api/template` | FR-1 / US-4 |
| `/api/import` | FR-2,3,4,5,6 / US-5,6 |
| `/api/import/{id}/commit` | FR-7,10 / US-6,7 |
| `/api/import/history` | FR-10 / US-8 |
| `/api/dashboard` | FR-8,9,11,13 / US-9,10,11 |
| `/api/projects*` | FR-12,18 / US-12,19 |
| `/api/tasks|risks|resources|budget` | FR-12,13 / US-13,14,15,16 |
| `/api/export/*` | FR-14,15 / US-17,18 |
| `/api/members`,`/api/org` | FR-16,17 / US-2,3 |

---

## 9. Security Notes

- Role checks run **before** DB access in each route; RLS is the backstop.
- File uploads: enforce MIME/type + size (NFR-5) before parsing; parse
  server-side only.
- No secrets client-side; Supabase service role used only in trusted server
  contexts, never for user-scoped reads.
- Rate-limit `/api/import` and `/api/export/*` to protect resources.

---

_Related: `database-design.md`, `validation-rules.md`, `calculations.md`,
`workflows.md`, `system-architecture.md`._
