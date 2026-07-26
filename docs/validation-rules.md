# Validation Rules — Excel Import

> **Phase 0 · Planning** — Document 8 of 12
> Covers: Per-sheet validation rules · Required/format/referential/business
> rules · Error codes & messages · Upload rejection policy.
> Entity/field names match `database-design.md`; used by the workflow in
> `workflows.md` §4.

---

## 1. Rejection Policy

- Validation collects **all** errors across all sheets (never stops at first).
- Errors are classified **BLOCKING** or **WARNING**.
- **Any BLOCKING error ⇒ the entire upload is rejected** (no partial commit —
  FR-5, NFR-6).
- WARNINGS are shown; user may proceed after acknowledgment in the preview.
- Result returned as a structured list: `{ sheet, row, column, code, severity,
  message }`.

---

## 2. Error Code Catalog

| Prefix | Category | Examples |
|--------|----------|----------|
| `STR` | Structural (file/sheet/header) | STR-001 missing sheet, STR-002 missing column |
| `REQ` | Required field missing | REQ-001 |
| `TYP` | Wrong data type | TYP-001 not a number, TYP-002 not a date |
| `FMT` | Format invalid | FMT-001 code pattern, FMT-002 date format |
| `NUM` | Numeric range | NUM-001 out of range, NUM-002 negative |
| `ENU` | Invalid enum value | ENU-001 |
| `REF` | Referential integrity | REF-001 parent project not found |
| `BUS` | Business rule | BUS-001 end < start |
| `DUP` | Duplicate natural key | DUP-001 |

---

## 3. File / Structural Rules (BLOCKING)

| Code | Rule | Message |
|------|------|---------|
| STR-000 | File must be `.xlsx`, ≤ size limit | "File must be .xlsx and under {max} MB." |
| STR-001 | Master workbook must contain sheets: Projects, Tasks, Risks, Resources, Budget | "Missing required sheet: {sheet}." |
| STR-002 | Each sheet must contain its required header columns | "Sheet {sheet} is missing column: {column}." |
| STR-003 | At least the Projects sheet has ≥ 1 data row | "Projects sheet has no data rows." |

---

## 4. Common Field Rules

Applied to every field per its type:

| Code | Rule |
|------|------|
| REQ-001 | Required field must be non-empty |
| TYP-001 | Numeric field must parse as a number |
| TYP-002 | Date field must parse as a valid date |
| FMT-001 | Code fields match pattern `^[A-Z]+-\d{3,}$` (e.g., `P-001`, `T-014`) |
| FMT-002 | Dates use `YYYY-MM-DD` (or Excel date serial) |
| ENU-001 | Enum fields must be one of the allowed values (case-insensitive) |
| DUP-001 | Natural `code` must be unique within its sheet |

---

## 5. Sheet: **Projects**

Required columns: `Code, Name, Status, Manager, StartDate, EndDate,
PlannedBudget` · Optional: `PercentComplete`.

| Field | Rules | Codes | Severity |
|-------|-------|-------|----------|
| Code | required, pattern, unique | REQ/FMT/DUP | BLOCKING |
| Name | required | REQ-001 | BLOCKING |
| Status | required, enum {NOT_STARTED, IN_PROGRESS, ON_HOLD, COMPLETED, CANCELLED} | ENU-001 | BLOCKING |
| Manager | required | REQ-001 | BLOCKING |
| StartDate | required, date | TYP-002 | BLOCKING |
| EndDate | required, date, **≥ StartDate** | BUS-001 | BLOCKING |
| PlannedBudget | number, **≥ 0** | NUM-002 | BLOCKING |
| PercentComplete | number 0–100 | NUM-001 | WARNING (defaults/derived if blank) |

Business: `BUS-001` "EndDate must be on or after StartDate."

---

## 6. Sheet: **Tasks**

Required: `Code, ProjectCode, Name, Status, StartDate, DueDate` · Optional:
`PercentComplete, Owner`.

| Field | Rules | Codes | Severity |
|-------|-------|-------|----------|
| Code | required, pattern, unique | REQ/FMT/DUP | BLOCKING |
| ProjectCode | required, **must match a Project in file or DB** | REF-001 | BLOCKING |
| Name | required | REQ-001 | BLOCKING |
| Status | enum {TODO, IN_PROGRESS, BLOCKED, DONE} | ENU-001 | BLOCKING |
| StartDate | date | TYP-002 | BLOCKING |
| DueDate | date, **≥ StartDate** | BUS-001 | BLOCKING |
| PercentComplete | 0–100 | NUM-001 | WARNING |
| Owner | free text | — | — |

`REF-001` "Project code \"{code}\" not found in file or existing data."

---

## 7. Sheet: **Risks**

Required: `Code, ProjectCode, Title, Probability, Impact, Status` · Optional:
`Mitigation`.

| Field | Rules | Codes | Severity |
|-------|-------|-------|----------|
| Code | required, pattern, unique | REQ/FMT/DUP | BLOCKING |
| ProjectCode | required, referential | REF-001 | BLOCKING |
| Title | required | REQ-001 | BLOCKING |
| Probability | integer **1–5** | NUM-001 | BLOCKING |
| Impact | integer **1–5** | NUM-001 | BLOCKING |
| Status | enum {OPEN, MITIGATING, CLOSED} | ENU-001 | BLOCKING |
| Mitigation | required **if** Status ≠ CLOSED and severity ≥ High | BUS-002 | WARNING |

`BUS-002` "High/Critical open risk should include a mitigation."

---

## 8. Sheet: **Resources**

Required: `Code, ProjectCode, Name, Role, AllocationPct` · Optional: `StartDate,
EndDate`.

| Field | Rules | Codes | Severity |
|-------|-------|-------|----------|
| Code | required, pattern, unique | REQ/FMT/DUP | BLOCKING |
| ProjectCode | required, referential | REF-001 | BLOCKING |
| Name | required | REQ-001 | BLOCKING |
| Role | required | REQ-001 | BLOCKING |
| AllocationPct | number 0–100 | NUM-001 | BLOCKING |
| EndDate | if present, ≥ StartDate | BUS-001 | WARNING |

Cross-row WARNING `BUS-003`: a resource's total allocation across projects > 100%
→ "Resource {name} is over-allocated ({total}%)."

---

## 9. Sheet: **Budget**

Required: `Code, ProjectCode, Category, Planned, Actual` · Optional: `Forecast`.

| Field | Rules | Codes | Severity |
|-------|-------|-------|----------|
| Code | required, pattern, unique | REQ/FMT/DUP | BLOCKING |
| ProjectCode | required, referential | REF-001 | BLOCKING |
| Category | required | REQ-001 | BLOCKING |
| Planned | number, ≥ 0 | NUM-002 | BLOCKING |
| Actual | number, ≥ 0 | NUM-002 | BLOCKING |
| Forecast | number, ≥ 0; default = Planned if blank | NUM-002 | WARNING |

Cross-row WARNING `BUS-004`: Σ Actual for a project > PlannedBudget →
"Project {code} actual spend exceeds planned budget."

---

## 10. Cross-Sheet & Referential Summary

1. Every `ProjectCode` in Tasks/Risks/Resources/Budget must resolve to a Project
   **in the same file** or **already stored** in the org. Else `REF-001`
   (BLOCKING).
2. Natural `code` uniqueness is enforced per sheet (`DUP-001`) and per org on
   commit (DB unique constraint — see `database-design.md` §8).
3. Enum matching is case-insensitive; stored in canonical UPPER_SNAKE form.
4. Dates accept Excel serials or ISO strings; normalized to `YYYY-MM-DD`.

---

## 11. Example Error Report (API response)

```json
{
  "importId": "…",
  "status": "FAILED",
  "summary": { "blocking": 2, "warning": 1 },
  "errors": [
    { "sheet": "Tasks", "row": 14, "column": "ProjectCode",
      "code": "REF-001", "severity": "BLOCKING",
      "message": "Project code \"P-999\" not found in file or existing data." },
    { "sheet": "Budget", "row": 8, "column": "Actual",
      "code": "NUM-002", "severity": "BLOCKING",
      "message": "Actual must be a number ≥ 0." },
    { "sheet": "Resources", "row": 3, "column": "AllocationPct",
      "code": "BUS-003", "severity": "WARNING",
      "message": "Resource \"Tara\" is over-allocated (120%)." }
  ]
}
```

---

_Related: `workflows.md`, `database-design.md`, `api-design.md`._
