# Workflows — PMO Dashboard (Phase 1 MVP)

> **Phase 0 · Planning** — Document 5 of 12
> Covers: Primary import→export workflow, sequence + swimlane diagrams,
> validation/error paths, dashboard refresh.

---

## 1. Primary Workflow (happy path)

```mermaid
flowchart LR
    A[Download Excel template] --> B[Update project info in Excel]
    B --> C[Upload .xlsx file]
    C --> D[System validates data]
    D -->|valid| E[Import preview]
    E -->|confirm| F[Store records - atomic upsert]
    F --> G[Recalculate KPIs & health]
    G --> H[Dashboard auto-refreshes]
    H --> I[Export report - Excel / PDF]
    D -->|errors| X[Show row-level error report]
    X --> B
    E -->|cancel| B
```

**Narrative:** Download → fill in Excel → upload → validate → preview → commit →
recalculate → dashboard refresh → export. Errors loop the user back to Excel with
a precise report; nothing is stored until a clean, confirmed commit.

---

## 2. Import Sequence (system view)

```mermaid
sequenceDiagram
    actor U as User (PM/Contributor)
    participant UI as Web UI (Next.js)
    participant API as API Route
    participant P as Parser (SheetJS)
    participant V as Validator
    participant DB as Supabase (Prisma)

    U->>UI: Select & upload workbook
    UI->>API: POST /api/import (multipart)
    API->>API: Auth + role check (RLS context)
    API->>P: Parse sheets -> rows
    P-->>API: Structured rows per entity
    API->>V: Validate rows (rules)
    alt has blocking errors
        V-->>API: Error report
        API-->>UI: 422 + errors[]
        UI-->>U: Row-level error report
    else valid
        V-->>API: Normalized records
        API-->>UI: 200 preview (adds/updates) + importId
        U->>UI: Confirm commit
        UI->>API: POST /api/import/{importId}/commit
        API->>DB: BEGIN; upsert by natural key; import log; COMMIT
        DB-->>API: OK (counts)
        API->>API: Recompute KPIs/health (or on read)
        API-->>UI: 200 committed summary
        UI-->>U: Success + dashboard refresh
    end
```

---

## 3. Swimlane (roles & responsibilities)

```mermaid
flowchart TB
    subgraph User
      U1[Download template]
      U2[Fill data]
      U3[Upload]
      U4[Review errors / preview]
      U5[Confirm commit]
      U6[View dashboard / export]
    end
    subgraph System_Frontend
      F1[Serve template]
      F2[Send file to API]
      F3[Render errors/preview]
      F4[Trigger commit]
      F5[Refresh dashboard]
    end
    subgraph System_Backend
      B1[Parse workbook]
      B2[Validate rules]
      B3[Build preview]
      B4[Atomic upsert + log]
      B5[Recalculate metrics]
    end

    U1-->F1
    U2-->U3-->F2-->B1-->B2
    B2-->|errors|F3-->U4-->U2
    B2-->|valid|B3-->F3-->U4-->U5-->F4-->B4-->B5-->F5-->U6
```

---

## 4. Validation & Error Handling Path

1. **Structural check** — required sheets/headers present; else reject file.
2. **Row validation** — required fields, types, formats, ranges, enums.
3. **Referential check** — child rows (Task/Risk/Budget/Resource) reference an
   existing/incoming Project key.
4. **Business rules** — e.g., end date ≥ start date, actual ≥ 0.
5. **Aggregation** — collect **all** errors (do not stop at first) → single
   report.
6. **Decision** — any *blocking* error ⇒ reject whole upload (FR-5); warnings may
   proceed with acknowledgment.

Error report shape (see `validation-rules.md` for codes):

| Sheet | Row | Column | Code | Message |
|-------|-----|--------|------|---------|
| Tasks | 14 | ProjectCode | REF-001 | Project code "P-999" not found |
| Budget | 8 | Actual | NUM-002 | Actual must be ≥ 0 |

---

## 5. Commit & Upsert Strategy

- **Natural keys:** `Project.code`, `Task.code`, `Risk.code`, `Resource.code`,
  `BudgetLine.code` (see `database-design.md`). Upsert = insert or update by key
  within the org.
- **Atomicity:** single DB transaction; failure ⇒ rollback, prior data intact
  (FR-6, NFR-6).
- **Deletes:** MVP does **not** delete rows missing from the workbook (safe
  default). Removal is a documented future option ("full-sync mode").
- **Audit:** each committed record stamps `updatedBy`, `updatedAt`, `importId`.

---

## 6. Dashboard Refresh

- KPIs and health scores are computed **on read** from committed data (simplest,
  always-consistent) with light caching; a successful commit invalidates the
  cache so the next dashboard load shows fresh numbers (FR-8/FR-9).
- No manual "recalculate" button needed for MVP.

---

## 7. Export Workflow

```mermaid
flowchart LR
    D[Dashboard / entity view] --> C{Choose format}
    C -->|Excel| E[ExcelJS builds .xlsx from current data/filters]
    C -->|PDF| P[jsPDF renders formatted summary]
    E --> DL[Download]
    P --> DL[Download]
```

Exports respect the current filter/sort where applicable (US-17/US-18) and role
permissions (Viewer may export, cannot write).

---

## 8. Alternate / Edge Flows

| Flow | Handling |
|------|----------|
| Wrong file type / oversized | Reject at upload with clear message (NFR-5) |
| Missing required sheet | Structural rejection before row validation |
| Duplicate natural key in file | Last row wins? → **reject** as `DUP-001` (explicit) |
| Partial edit correction | `PATCH` single field (US-19), audited, no file |
| Concurrent uploads | Last committed wins per key; import log preserves history |

---

_Related: `validation-rules.md`, `calculations.md`, `api-design.md`,
`database-design.md`._
