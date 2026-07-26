# Calculations — KPIs & Health Score

> **Phase 0 · Planning** — Document 6 of 12
> Covers: KPI definitions & formulas · Health Score calculation · RAG status ·
> Risk severity · Budget & schedule variance · Portfolio roll-ups.
> **This file is the single source of truth for every formula in the app.**

---

## 1. Conventions

- All monetary values in one currency (org default); no FX in MVP.
- Dates are ISO `YYYY-MM-DD`. "Today" = server date at read time.
- Percentages stored as 0–100 (integer or 1 decimal) unless noted.
- Null-safe: missing inputs are treated as defined below, never as silent zero
  unless stated.

---

## 2. Core Field Inputs (from entities)

| Symbol | Source | Meaning |
|--------|--------|---------|
| `PB` | Project.plannedBudget | Planned budget |
| `PA` | Σ BudgetLine.actual | Actual spend (roll-up) |
| `PF` | Σ BudgetLine.forecast | Forecast at completion |
| `PS` | Project.startDate | Planned start |
| `PE` | Project.endDate | Planned end |
| `PC` | Project.percentComplete | Overall % complete (0–100) |
| `TZ` | count(Task) | Total tasks |
| `TD` | count(Task where status=Done) | Completed tasks |
| `TO` | count(Task where overdue) | Overdue tasks |
| `RH` | count(Risk where severityBand=High) | High risks (open) |

---

## 3. Task-derived Metrics

**Task % complete (project):** if `PC` provided in import use it; else derive:
```
percentComplete = TZ > 0 ? round(100 * TD / TZ) : 0
```

**Overdue task:** `status ≠ Done AND dueDate < today`.

**Schedule progress expected (time elapsed):**
```
expectedProgress = clamp( 100 * (today - PS) / (PE - PS), 0, 100 )   // if PE > PS
                 = 0                                                  // if today < PS
                 = 100                                                // if today > PE
```

**Schedule Performance Indicator (simplified SPI):**
```
SPI = expectedProgress > 0 ? (percentComplete / expectedProgress) : 1
```
`SPI ≥ 1` = on/ahead of schedule; `< 1` = behind.

**Schedule variance (days, indicative):**
```
scheduleVarianceDays = round( (percentComplete - expectedProgress) / 100 * (PE - PS in days) )
```

---

## 4. Budget Metrics

**Budget variance (absolute & %):**
```
budgetVariance      = PB - PA                      // positive = under budget
budgetVariancePct   = PB > 0 ? round(100 * (PB - PA) / PB, 1) : 0
```

**Budget utilization:**
```
budgetUtilizationPct = PB > 0 ? round(100 * PA / PB, 1) : 0
```

**Forecast overrun flag:** `PF > PB`.

**Cost Performance Indicator (simplified CPI):**
```
earnedValue = PB * (percentComplete / 100)
CPI = PA > 0 ? (earnedValue / PA) : 1
```
`CPI ≥ 1` = cost-efficient; `< 1` = over-spending for progress.

---

## 5. Risk Severity

Probability and Impact are captured on a 1–5 scale in the import.

```
riskScore = probability * impact          // 1..25
```

| Band | riskScore range |
|------|-----------------|
| Low | 1–6 |
| Medium | 7–12 |
| High | 13–19 |
| Critical | 20–25 |

Project **risk exposure** = highest open risk band (and count per band for the
heat map). `RH` counts High + Critical open risks.

---

## 6. Project Health Score

A single 0–100 score blending schedule, budget, and risk. Higher = healthier.

### 6.1 Component sub-scores (0–100 each)

**Schedule sub-score** (from SPI):
```
scheduleScore = clamp( round(100 * min(SPI, 1.1) / 1.1), 0, 100 )
```

**Budget sub-score** (from CPI):
```
budgetScore = clamp( round(100 * min(CPI, 1.1) / 1.1), 0, 100 )
```

**Risk sub-score** (from open risk exposure):
```
riskScore100 = 100 - min( 100, (criticalRisks*25 + highRisks*15 + mediumRisks*7 + lowRisks*2) )
```

### 6.2 Weighted health score

| Component | Weight |
|-----------|--------|
| Schedule | 40% |
| Budget | 35% |
| Risk | 25% |

```
healthScore = round( 0.40*scheduleScore + 0.35*budgetScore + 0.25*riskScore100 )
```

Weights are stored as configuration constants so they can be tuned without code
changes.

### 6.3 RAG status from health score

| RAG | Condition |
|-----|-----------|
| 🟢 Green (On Track) | healthScore ≥ 75 |
| 🟡 Amber (At Risk) | 50 ≤ healthScore < 75 |
| 🔴 Red (Off Track) | healthScore < 50 |

**Hard overrides (escalate regardless of score):**
- Any **Critical** open risk ⇒ at least Amber.
- `CPI < 0.8` **or** `SPI < 0.8` ⇒ at least Amber.
- Project past `PE` and `percentComplete < 100` ⇒ Red.

---

## 7. Portfolio KPIs (Dashboard header)

| KPI | Formula |
|-----|---------|
| Total Projects | count(Project) in scope |
| On-Track % | `round(100 * greenProjects / totalProjects)` |
| At-Risk Count | count(Project where RAG = Amber) |
| Off-Track Count | count(Project where RAG = Red) |
| Portfolio Budget Variance | `Σ PB - Σ PA` (and % vs `Σ PB`) |
| Portfolio Utilization % | `round(100 * Σ PA / Σ PB, 1)` |
| Avg Health Score | `round(avg(healthScore))` |
| Open High/Critical Risks | `Σ RH` across projects |
| Overdue Tasks | `Σ TO` across projects |

---

## 8. Worked Example

Project **P-001**: PB=100k, PA=60k, PC=50%, PS=Jan-01, PE=Jun-30, today=May-01.
Risks: 1 High, 2 Medium.

- expectedProgress ≈ 100*(120/180)=66.7 → SPI=50/66.7=0.75
- earnedValue=100k*0.5=50k → CPI=50k/60k=0.83
- scheduleScore=round(100*0.75/1.1)=68; budgetScore=round(100*0.83/1.1)=75
- riskScore100=100-(15+7+7)=71
- healthScore=round(.4*68+.35*75+.25*71)=round(27.2+26.25+17.75)=**71 → Amber**
- Override check: SPI 0.75 < 0.8 ⇒ at least Amber (already Amber). ✅

---

## 9. Recalculation Timing

Metrics compute **on read** from committed data with cache invalidation on
commit (see `workflows.md` §6). No stored denormalized metrics in MVP, keeping
one formula source and avoiding drift (NFR-9).

---

_Related: `database-design.md`, `dashboard-wireframe.md`, `workflows.md`._
