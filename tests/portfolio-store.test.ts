import { describe, expect, it } from "vitest";

import {
  calculatePortfolioSummary,
  calculateProjectMetrics,
  DEPARTMENTS,
  initialPortfolioData,
  RISK_CATEGORIES,
  RISK_STATUSES,
  RESOURCE_STATUSES,
} from "@/lib/portfolio-store";

const asOf = new Date("2026-07-24T00:00:00");

describe("workbook-seeded portfolio calculations", () => {
  it("rolls P-001 budget lines into project metrics", () => {
    const project = initialPortfolioData.projects[0];
    const metrics = calculateProjectMetrics(initialPortfolioData, project, asOf);
    expect(metrics.actual).toBe(201871);
    expect(metrics.budgetVariance).toBe(48129);
    expect(metrics.riskExposure).toBe("HIGH");
  });

  it("changes project and portfolio utilization when a budget line is edited", () => {
    const edited = {
      ...initialPortfolioData,
      budget: initialPortfolioData.budget.map((line) => line.id === "B-001" ? { ...line, actual: line.actual + 10000 } : line),
    };
    const before = calculatePortfolioSummary(initialPortfolioData, asOf);
    const after = calculatePortfolioSummary(edited, asOf);
    expect(after.actual).toBe(before.actual + 10000);
    expect(after.budgetUtilization).toBeGreaterThan(before.budgetUtilization);
  });

  it("seeds the portfolio-wide registers consistently and updates high-risk totals", () => {
    expect(initialPortfolioData.projects).toHaveLength(8);
    expect(initialPortfolioData.tasks).toHaveLength(32);
    expect(initialPortfolioData.risks).toHaveLength(16);
    expect(initialPortfolioData.resources).toHaveLength(8);
    expect(initialPortfolioData.budget).toHaveLength(96);
    const before = calculatePortfolioSummary(initialPortfolioData, asOf);
    const edited = {
      ...initialPortfolioData,
      risks: initialPortfolioData.risks.map((risk) => risk.id === "R-003" ? { ...risk, probability: 5, impact: 5 } : risk),
    };
    expect(calculatePortfolioSummary(edited, asOf).highRisks).toBe(before.highRisks + 1);
  });

  it("keeps risk and resource controls aligned with the enhanced workbook", () => {
    expect(RISK_CATEGORIES).toEqual(["Schedule", "Scope", "Security", "Cost", "Resource", "Quality"]);
    expect(RISK_STATUSES).toEqual(["OPEN", "MITIGATING", "CLOSED"]);
    expect(DEPARTMENTS).toEqual(["IT", "Operations", "Engineering", "Marketing", "Finance", "PMO"]);
    expect(RESOURCE_STATUSES).toEqual(["AVAILABLE", "BALANCED", "OVERLOADED"]);
    expect(initialPortfolioData.risks.every((risk) => /^2026-\d{2}-28$/.test(risk.eta))).toBe(true);
    expect(initialPortfolioData.resources.every((resource) => RESOURCE_STATUSES.includes(resource.status))).toBe(true);
  });
});