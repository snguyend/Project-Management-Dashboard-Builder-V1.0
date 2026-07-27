import ExcelJS from "exceljs";

import {
  DEPARTMENTS,
  RISK_CATEGORIES,
  RISK_STATUSES,
  RESOURCE_STATUSES,
  type PortfolioBudgetLine,
  type PortfolioData,
  type PortfolioProject,
  type PortfolioResource,
  type PortfolioRisk,
  type PortfolioTask,
} from "@/lib/portfolio-store";
import type { ImportEntity, ImportEntityCount, ImportIssue, ImportPreview } from "@/lib/services/import-store";

const projectStatuses = ["NOT_STARTED", "IN_PROGRESS", "ON_HOLD", "COMPLETED", "CANCELLED"] as const;
const taskStatuses = ["TODO", "IN_PROGRESS", "BLOCKED", "DONE"] as const;
const priorities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;

const requiredHeaders: Record<string, string[]> = {
  Projects: ["Code", "Name", "Status", "Manager", "StartDate", "EndDate", "PlannedBudget", "PercentComplete"],
  Tasks: ["Code", "ProjectCode", "Name", "Status", "StartDate", "DueDate", "PercentComplete", "Owner"],
  Risks: ["Code", "ProjectCode", "Title", "Probability", "Impact", "Status", "Mitigation"],
  Resources: ["Code", "ProjectCode", "Name", "Role", "AllocationPct", "StartDate", "EndDate"],
  Budget: ["Code", "ProjectCode", "Category", "Planned", "Actual", "Forecast"],
};

function cellValue(cell: ExcelJS.Cell): unknown {
  const value = cell.value;
  if (value && typeof value === "object" && "result" in value) return value.result;
  if (value && typeof value === "object" && "text" in value) return value.text;
  return value;
}

function text(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

function number(value: unknown): number {
  if (typeof value === "number") return value;
  const parsed = Number(text(value).replace(/[$,%]/g, ""));
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function dateValue(value: unknown): string {
  if (Object.prototype.toString.call(value) === "[object Date]") {
    const timestamp = (value as Date).getTime();
    if (!Number.isNaN(timestamp)) return new Date(timestamp).toISOString().slice(0, 10);
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    const date = new Date(Date.UTC(1899, 11, 30) + value * 86_400_000);
    return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
  }
  const raw = text(value);
  if (!raw) return "";
  const date = new Date(raw.length === 7 ? `${raw}-01T00:00:00Z` : `${raw.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

function monthValue(value: unknown): string {
  const date = dateValue(value);
  return date ? date.slice(0, 7) : "";
}

function booleanValue(value: unknown): boolean {
  return ["TRUE", "YES", "Y", "1"].includes(text(value).toUpperCase()) || value === true;
}

function pushIssue(issues: ImportIssue[], sheet: string, row: number, column: string, code: string, message: string, severity: ImportIssue["severity"] = "BLOCKING") {
  issues.push({ severity, sheet, row, column, code, message });
}

function rowObjects(worksheet: ExcelJS.Worksheet): Array<{ row: number; values: Record<string, unknown> }> {
  const headers = new Map<number, string>();
  worksheet.getRow(1).eachCell({ includeEmpty: true }, (cell, column) => headers.set(column, text(cellValue(cell))));
  const rows: Array<{ row: number; values: Record<string, unknown> }> = [];
  for (let rowNumber = 2; rowNumber <= worksheet.actualRowCount; rowNumber += 1) {
    const row = worksheet.getRow(rowNumber);
    const values: Record<string, unknown> = {};
    let populated = false;
    headers.forEach((header, column) => {
      if (!header || Object.prototype.hasOwnProperty.call(values, header)) return;
      const value = cellValue(row.getCell(column));
      values[header] = value;
      if (text(value)) populated = true;
    });
    if (populated) rows.push({ row: rowNumber, values });
  }
  return rows;
}

function validateRequired(value: string, issues: ImportIssue[], sheet: string, row: number, column: string) {
  if (!value) pushIssue(issues, sheet, row, column, "REQ-001", `${column} is required.`);
}

function validateEnum(value: string, allowed: readonly string[], issues: ImportIssue[], sheet: string, row: number, column: string) {
  if (value && !allowed.includes(value)) pushIssue(issues, sheet, row, column, "ENU-001", `${column} must be one of: ${allowed.join(", ")}.`);
}

function validateRange(value: number, min: number, max: number, issues: ImportIssue[], sheet: string, row: number, column: string) {
  if (!Number.isFinite(value) || value < min || value > max) pushIssue(issues, sheet, row, column, "NUM-001", `${column} must be between ${min} and ${max}.`);
}

function validateDuplicates<T>(rows: T[], key: (row: T) => string, sheet: string, issues: ImportIssue[]) {
  const seen = new Set<string>();
  rows.forEach((row, index) => {
    const id = key(row);
    if (id && seen.has(id)) pushIssue(issues, sheet, index + 2, "Code", "DUP-001", `Duplicate code ${id}.`);
    seen.add(id);
  });
}

function countEntity<T>(entity: ImportEntity, label: string, incoming: T[], current: T[], key: (value: T) => string): ImportEntityCount {
  const existing = new Set(current.map(key));
  const updates = incoming.filter((value) => existing.has(key(value))).length;
  return { entity, label, total: incoming.length, adds: incoming.length - updates, updates };
}

export async function parseWorkbook(file: File, current: PortfolioData): Promise<ImportPreview> {
  const id = `IMP-${Date.now().toString(36).toUpperCase()}`;
  const createdAt = new Date().toISOString();
  const issues: ImportIssue[] = [];
  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(await file.arrayBuffer());
  } catch {
    return { id, fileName: file.name, fileSize: file.size, createdAt, status: "FAILED", issues: [{ severity: "BLOCKING", sheet: "Workbook", row: 0, column: "File", code: "FILE-001", message: "The workbook could not be opened. Use a valid, unencrypted .xlsx file." }], counts: [], data: null };
  }

  Object.entries(requiredHeaders).forEach(([sheetName, headers]) => {
    const sheet = workbook.getWorksheet(sheetName);
    if (!sheet) {
      pushIssue(issues, sheetName, 1, "Sheet", "STR-001", `Required sheet ${sheetName} is missing.`);
      return;
    }
    headers.forEach((header, index) => {
      const actual = text(cellValue(sheet.getRow(1).getCell(index + 1)));
      if (actual !== header) pushIssue(issues, sheetName, 1, header, "STR-002", `Expected header ${header} in column ${index + 1}, found ${actual || "blank"}.`);
    });
  });

  if (issues.some((issue) => issue.severity === "BLOCKING")) {
    return { id, fileName: file.name, fileSize: file.size, createdAt, status: "FAILED", issues, counts: [], data: null };
  }

  const projectRows = rowObjects(workbook.getWorksheet("Projects")!);
  const projects: PortfolioProject[] = projectRows.map(({ row, values }) => {
    const code = text(values.Code); const name = text(values.Name); const status = text(values.Status).toUpperCase(); const manager = text(values.Manager);
    const startDate = dateValue(values.StartDate); const endDate = dateValue(values.EndDate); const plannedBudget = number(values.PlannedBudget); const percentComplete = number(values.PercentComplete);
    validateRequired(code, issues, "Projects", row, "Code"); validateRequired(name, issues, "Projects", row, "Name"); validateEnum(status, projectStatuses, issues, "Projects", row, "Status");
    validateRequired(startDate, issues, "Projects", row, "StartDate"); validateRequired(endDate, issues, "Projects", row, "EndDate"); validateRange(plannedBudget, 0, Number.MAX_SAFE_INTEGER, issues, "Projects", row, "PlannedBudget"); validateRange(percentComplete, 0, 100, issues, "Projects", row, "PercentComplete");
    if (startDate && endDate && endDate < startDate) pushIssue(issues, "Projects", row, "EndDate", "DATE-001", "EndDate must be on or after StartDate.");
    const priority = text(values.Priority).toUpperCase() || "MEDIUM"; validateEnum(priority, priorities, issues, "Projects", row, "Priority");
    return { code, name, status: status as PortfolioProject["status"], manager, startDate, endDate, plannedBudget, percentComplete, client: text(values.Client), region: text(values.Region), department: text(values.Department), priority: priority as PortfolioProject["priority"], location: text(values.Location), actualCost: Number.isFinite(number(values.ActualCost)) ? number(values.ActualCost) : 0, forecast: Number.isFinite(number(values.Forecast)) ? number(values.Forecast) : 0 };
  });
  validateDuplicates(projects, (project) => project.code, "Projects", issues);
  const projectCodes = new Set(projects.map((project) => project.code));

  const taskRows = rowObjects(workbook.getWorksheet("Tasks")!);
  const tasks: PortfolioTask[] = taskRows.map(({ row, values }) => {
    const id = text(values.Code); const projectCode = text(values.ProjectCode); const name = text(values.Name); const status = text(values.Status).toUpperCase(); const startDate = dateValue(values.StartDate); const dueDate = dateValue(values.DueDate); const percentComplete = number(values.PercentComplete); const priority = text(values.Priority).toUpperCase() || "MEDIUM";
    validateRequired(id, issues, "Tasks", row, "Code"); validateRequired(projectCode, issues, "Tasks", row, "ProjectCode"); validateRequired(name, issues, "Tasks", row, "Name"); validateEnum(status, taskStatuses, issues, "Tasks", row, "Status"); validateRange(percentComplete, 0, 100, issues, "Tasks", row, "PercentComplete"); validateEnum(priority, priorities, issues, "Tasks", row, "Priority");
    if (!projectCodes.has(projectCode)) pushIssue(issues, "Tasks", row, "ProjectCode", "REF-001", `Project ${projectCode || "(blank)"} was not found in Projects.`);
    if (!startDate || !dueDate || dueDate < startDate) pushIssue(issues, "Tasks", row, "DueDate", "DATE-001", "DueDate must be on or after StartDate.");
    return { id, projectCode, name, status: status as PortfolioTask["status"], startDate, dueDate, percentComplete, owner: text(values.Owner), priority: priority as PortfolioTask["priority"], milestone: booleanValue(values.Milestone) };
  });
  validateDuplicates(tasks, (task) => task.id, "Tasks", issues);

  const riskRows = rowObjects(workbook.getWorksheet("Risks")!);
  const risks: PortfolioRisk[] = riskRows.map(({ row, values }) => {
    const id = text(values.Code); const projectCode = text(values.ProjectCode); const title = text(values.Title); const probability = number(values.Probability); const impact = number(values.Impact); const status = text(values.Status).toUpperCase(); const categoryRaw = text(values.Category); const category = categoryRaw ? categoryRaw[0].toUpperCase() + categoryRaw.slice(1).toLowerCase() : "Scope";
    validateRequired(id, issues, "Risks", row, "Code"); validateRequired(projectCode, issues, "Risks", row, "ProjectCode"); validateRequired(title, issues, "Risks", row, "Title"); validateRange(probability, 1, 5, issues, "Risks", row, "Probability"); validateRange(impact, 1, 5, issues, "Risks", row, "Impact"); validateEnum(status, RISK_STATUSES, issues, "Risks", row, "Status"); validateEnum(category, RISK_CATEGORIES, issues, "Risks", row, "Category");
    if (!projectCodes.has(projectCode)) pushIssue(issues, "Risks", row, "ProjectCode", "REF-001", `Project ${projectCode || "(blank)"} was not found in Projects.`);
    const eta = dateValue(values.ETA); if (status !== "CLOSED" && !eta) pushIssue(issues, "Risks", row, "ETA", "WARN-ETA", "Open risks should include a mitigation ETA.", "WARNING");
    return { id, projectCode, title, probability, impact, status: status as PortfolioRisk["status"], mitigation: text(values.Mitigation), eta, category, owner: text(values.Owner) };
  });
  validateDuplicates(risks, (risk) => risk.id, "Risks", issues);

  const resourceRows = rowObjects(workbook.getWorksheet("Resources")!);
  const resources: PortfolioResource[] = resourceRows.map(({ row, values }) => {
    const id = text(values.Code); const projectCode = text(values.ProjectCode); const allocationPct = number(values.AllocationPct); const capacityHours = number(values.CapacityHours); const allocatedHours = number(values.AllocatedHours); const department = text(values.Department) || "IT"; const status = text(values.Status).toUpperCase() || (allocationPct > 100 ? "OVERLOADED" : allocationPct >= 75 ? "BALANCED" : "AVAILABLE");
    validateRequired(id, issues, "Resources", row, "Code"); validateRequired(projectCode, issues, "Resources", row, "ProjectCode"); validateRequired(text(values.Name), issues, "Resources", row, "Name"); validateRange(allocationPct, 0, 1000, issues, "Resources", row, "AllocationPct"); validateRange(capacityHours, 0, Number.MAX_SAFE_INTEGER, issues, "Resources", row, "CapacityHours"); validateRange(allocatedHours, 0, Number.MAX_SAFE_INTEGER, issues, "Resources", row, "AllocatedHours"); validateEnum(department, DEPARTMENTS, issues, "Resources", row, "Department"); validateEnum(status, RESOURCE_STATUSES, issues, "Resources", row, "Status");
    if (!projectCodes.has(projectCode)) pushIssue(issues, "Resources", row, "ProjectCode", "REF-001", `Project ${projectCode || "(blank)"} was not found in Projects.`);
    return { id, projectCode, name: text(values.Name), role: text(values.Role), department, allocationPct, capacityHours, allocatedHours, status: status as PortfolioResource["status"], startDate: dateValue(values.StartDate), endDate: dateValue(values.EndDate) };
  });
  validateDuplicates(resources, (resource) => resource.id, "Resources", issues);

  const budgetRows = rowObjects(workbook.getWorksheet("Budget")!);
  const budget: PortfolioBudgetLine[] = budgetRows.map(({ row, values }) => {
    const id = text(values.Code); const projectCode = text(values.ProjectCode); const planned = number(values.Planned); const actual = number(values.Actual); const forecast = number(values.Forecast); const month = monthValue(values.Month);
    validateRequired(id, issues, "Budget", row, "Code"); validateRequired(projectCode, issues, "Budget", row, "ProjectCode"); validateRequired(text(values.Category), issues, "Budget", row, "Category"); validateRange(planned, 0, Number.MAX_SAFE_INTEGER, issues, "Budget", row, "Planned"); validateRange(actual, 0, Number.MAX_SAFE_INTEGER, issues, "Budget", row, "Actual"); validateRange(forecast, 0, Number.MAX_SAFE_INTEGER, issues, "Budget", row, "Forecast");
    if (!projectCodes.has(projectCode)) pushIssue(issues, "Budget", row, "ProjectCode", "REF-001", `Project ${projectCode || "(blank)"} was not found in Projects.`);
    if (!month) pushIssue(issues, "Budget", row, "Month", "DATE-001", "Month must be a valid date or YYYY-MM value.");
    return { id, projectCode, category: text(values.Category), planned, actual, forecast, month };
  });
  validateDuplicates(budget, (line) => line.id, "Budget", issues);

  const data: PortfolioData = { projects, tasks, risks, resources, budget };
  const counts = [
    countEntity("projects", "Projects", projects, current.projects, (value) => value.code),
    countEntity("tasks", "Tasks", tasks, current.tasks, (value) => value.id),
    countEntity("risks", "Risks", risks, current.risks, (value) => value.id),
    countEntity("resources", "Resources", resources, current.resources, (value) => value.id),
    countEntity("budget", "Budget", budget, current.budget, (value) => value.id),
  ];
  const failed = issues.some((issue) => issue.severity === "BLOCKING");
  return { id, fileName: file.name, fileSize: file.size, createdAt, status: failed ? "FAILED" : "VALIDATED", issues, counts, data: failed ? null : data };
}
