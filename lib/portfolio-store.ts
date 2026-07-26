"use client";

import { useSyncExternalStore } from "react";

export type ProjectStatus = "NOT_STARTED" | "IN_PROGRESS" | "ON_HOLD" | "COMPLETED" | "CANCELLED";
export type TaskStatus = "TODO" | "IN_PROGRESS" | "BLOCKED" | "DONE";
export type RiskStatus = "OPEN" | "MITIGATING" | "CLOSED";
export type ResourceStatus = "AVAILABLE" | "BALANCED" | "OVERLOADED";
export type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export const RISK_CATEGORIES = ["Schedule", "Scope", "Security", "Cost", "Resource", "Quality"] as const;
export const RISK_STATUSES: RiskStatus[] = ["OPEN", "MITIGATING", "CLOSED"];
export const DEPARTMENTS = ["IT", "Operations", "Engineering", "Marketing", "Finance", "PMO"] as const;
export const RESOURCE_STATUSES: ResourceStatus[] = ["AVAILABLE", "BALANCED", "OVERLOADED"];

export interface PortfolioProject {
  code: string;
  name: string;
  status: ProjectStatus;
  manager: string;
  startDate: string;
  endDate: string;
  plannedBudget: number;
  percentComplete: number;
  client: string;
  region: string;
  department: string;
  priority: Priority;
  location: string;
  actualCost: number;
  forecast: number;
}

export interface PortfolioTask {
  id: string;
  projectCode: string;
  name: string;
  status: TaskStatus;
  startDate: string;
  dueDate: string;
  percentComplete: number;
  owner: string;
  priority: Priority;
  milestone: boolean;
}

export interface PortfolioRisk {
  id: string;
  projectCode: string;
  title: string;
  probability: number;
  impact: number;
  status: RiskStatus;
  mitigation: string;
  eta: string;
  category: string;
  owner: string;
}

export interface PortfolioResource {
  id: string;
  projectCode: string;
  name: string;
  role: string;
  department: string;
  allocationPct: number;
  capacityHours: number;
  allocatedHours: number;
  status: ResourceStatus;
  startDate: string;
  endDate: string;
}

export interface PortfolioBudgetLine {
  id: string;
  projectCode: string;
  category: string;
  planned: number;
  actual: number;
  forecast: number;
  month: string;
}

export interface PortfolioData {
  projects: PortfolioProject[];
  tasks: PortfolioTask[];
  risks: PortfolioRisk[];
  resources: PortfolioResource[];
  budget: PortfolioBudgetLine[];
}

const projects: PortfolioProject[] = [
  ["P-001", "Apollo Modernization", "IN_PROGRESS", "Marco Ruiz", "2026-01-05", "2026-09-30", 250000, 45, "Nexora Technologies", "North America", "IT", "HIGH", "New York", 201871, 257496],
  ["P-002", "CRM Implementation", "IN_PROGRESS", "Priya Shah", "2026-02-15", "2026-10-20", 180000, 60, "Velocity Systems", "East", "Operations", "HIGH", "Chicago", 135000, 190000],
  ["P-003", "Website Redesign", "IN_PROGRESS", "Emily Carter", "2026-03-01", "2026-12-15", 90000, 72, "Apex Construction", "West", "Marketing", "MEDIUM", "Seattle", 64000, 88000],
  ["P-004", "Mobile App Development", "ON_HOLD", "Marco Ruiz", "2026-04-01", "2027-01-30", 130000, 35, "BluePeak Energy", "South", "IT", "MEDIUM", "Dallas", 92000, 148000],
  ["P-005", "Data Analytics Platform", "IN_PROGRESS", "James Wilson", "2026-02-20", "2026-11-30", 170000, 70, "Titan Manufacturing", "Midwest", "Engineering", "HIGH", "Denver", 152000, 181000],
  ["P-006", "Cloud Migration", "IN_PROGRESS", "Olivia Brown", "2026-05-01", "2027-02-10", 190000, 38, "Nexora Technologies", "West", "IT", "CRITICAL", "Seattle", 170000, 224000],
  ["P-007", "Cybersecurity Upgrade", "COMPLETED", "Priya Shah", "2026-01-15", "2026-07-01", 120000, 100, "Velocity Systems", "East", "IT", "HIGH", "New York", 111000, 111000],
  ["P-008", "ERP Implementation", "IN_PROGRESS", "James Wilson", "2026-01-20", "2027-03-20", 240000, 30, "Titan Manufacturing", "South", "Operations", "CRITICAL", "Miami", 221000, 278000],
].map(([code, name, status, manager, startDate, endDate, plannedBudget, percentComplete, client, region, department, priority, location, actualCost, forecast]) => ({
  code: String(code), name: String(name), status: status as ProjectStatus, manager: String(manager), startDate: String(startDate), endDate: String(endDate), plannedBudget: Number(plannedBudget), percentComplete: Number(percentComplete), client: String(client), region: String(region), department: String(department), priority: priority as Priority, location: String(location), actualCost: Number(actualCost), forecast: Number(forecast),
}));

const additionalTasks: PortfolioTask[] = projects.slice(1).flatMap((project, projectIndex) =>
  ["Solution design", "Build core platform", "Data migration", "User acceptance test"].map((name, taskIndex) => ({
    id: `T-${String(5 + projectIndex * 4 + taskIndex).padStart(3, "0")}`,
    projectCode: project.code,
    name,
    status: taskIndex === 0 && project.percentComplete >= 60 ? "DONE" : project.status === "ON_HOLD" && taskIndex === 3 ? "BLOCKED" : "IN_PROGRESS",
    startDate: `2026-${String(Math.min(9, 2 + projectIndex + taskIndex)).padStart(2, "0")}-05`,
    dueDate: `2026-${String(Math.min(12, 3 + projectIndex + taskIndex)).padStart(2, "0")}-20`,
    percentComplete: Math.min(100, Math.max(0, project.percentComplete + 20 - taskIndex * 18)),
    owner: ["Tara Singh", "Alex Chen", "Noah Williams", "Mina Patel"][(projectIndex + taskIndex + 1) % 4],
    priority: taskIndex === 3 ? "HIGH" : "MEDIUM",
    milestone: taskIndex === 0 || taskIndex === 3,
  })),
);

const riskTitles = ["Supplier delay", "Low adoption", "Security exposure", "Scope creep", "Resource shortage", "Data quality defect"];
const riskOwners = ["Tara Singh", "Alex Chen", "Noah Williams", "Mina Patel", "Marco Ruiz", "Priya Shah"];
const workbookRisks: PortfolioRisk[] = Array.from({ length: 16 }, (_, index) => ({
  id: `R-${String(index + 1).padStart(3, "0")}`,
  projectCode: projects[index % projects.length].code,
  title: riskTitles[index % riskTitles.length],
  probability: 1 + (index * 3) % 5,
  impact: 1 + (index * 2 + 1) % 5,
  status: (index % 7 === 0 ? "CLOSED" : index % 3 === 0 ? "MITIGATING" : "OPEN") as RiskStatus,
  mitigation: "Review weekly, assign an owner, and execute the agreed response plan.",
  eta: `2026-${String(3 + (index % 9)).padStart(2, "0")}-28`,
  category: RISK_CATEGORIES[index % RISK_CATEGORIES.length],
  owner: riskOwners[index % riskOwners.length],
}));

const additionalResources: PortfolioResource[] = projects.slice(1).map((project, index) => ({
  id: `RES-${String(2 + index).padStart(3, "0")}`,
  projectCode: project.code,
  name: project.manager,
  role: "Project Manager",
  department: project.department,
  allocationPct: [75, 65, 60, 90, 80, 70, 95][index],
  capacityHours: 160,
  allocatedHours: Math.round(160 * [0.75, 0.65, 0.6, 0.9, 0.8, 0.7, 0.95][index]),
  status: [0.75, 0.65, 0.6, 0.9, 0.8, 0.7, 0.95][index] >= 0.75 ? "BALANCED" : "AVAILABLE",
  startDate: project.startDate,
  endDate: project.endDate,
}));

const additionalBudget: PortfolioBudgetLine[] = projects.slice(1).flatMap((project, projectIndex) =>
  Array.from({ length: 12 }, (_, monthIndex) => {
    const planned = Math.round(project.plannedBudget / 12);
    const actual = Math.round(planned * (0.72 + ((projectIndex + monthIndex + 1) % 5) * 0.05));
    return {
      id: `B-${String(13 + projectIndex * 12 + monthIndex).padStart(3, "0")}`,
      projectCode: project.code,
      category: "Monthly run rate",
      planned,
      actual,
      forecast: Math.round(planned * 1.03),
      month: `2026-${String(monthIndex + 1).padStart(2, "0")}`,
    };
  }),
);

const p001BudgetBase = [
  { category: "External services", planned: 120000, actual: 102000, forecast: 125000 },
  { category: "Software", planned: 55000, actual: 47000, forecast: 57000 },
  { category: "Internal labor", planned: 50000, actual: 38871, forecast: 51000 },
  { category: "Training", planned: 25000, actual: 14000, forecast: 24496 },
];
const p001Budget: PortfolioBudgetLine[] = p001BudgetBase.flatMap((line, lineIndex) =>
  Array.from({ length: 3 }, (_, splitIndex) => {
    const distribute = (value: number) => Math.floor(value / 3) + (splitIndex < value % 3 ? 1 : 0);
    const monthIndex = lineIndex * 3 + splitIndex + 1;
    return { id: `B-${String(monthIndex).padStart(3, "0")}`, projectCode: "P-001", category: line.category, planned: distribute(line.planned), actual: distribute(line.actual), forecast: distribute(line.forecast), month: `2026-${String(monthIndex).padStart(2, "0")}` };
  }),
);

export const initialPortfolioData: PortfolioData = {
  projects,
  tasks: [
    { id: "T-001", projectCode: "P-001", name: "Solution design", status: "IN_PROGRESS", startDate: "2026-01-05", dueDate: "2026-02-20", percentComplete: 65, owner: "Tara Singh", priority: "MEDIUM", milestone: true },
    { id: "T-002", projectCode: "P-001", name: "Build core platform", status: "IN_PROGRESS", startDate: "2026-02-01", dueDate: "2026-05-31", percentComplete: 72, owner: "Alex Chen", priority: "HIGH", milestone: false },
    { id: "T-003", projectCode: "P-001", name: "Data migration", status: "IN_PROGRESS", startDate: "2026-04-01", dueDate: "2026-06-30", percentComplete: 48, owner: "Noah Williams", priority: "HIGH", milestone: false },
    { id: "T-004", projectCode: "P-001", name: "User acceptance test", status: "TODO", startDate: "2026-06-15", dueDate: "2026-08-15", percentComplete: 20, owner: "Mina Patel", priority: "MEDIUM", milestone: true },
    ...additionalTasks,
  ],
  risks: workbookRisks,
  resources: [
    { id: "RES-001", projectCode: "P-001", name: "Marco Ruiz", role: "Project Manager", department: "IT", allocationPct: 85, capacityHours: 160, allocatedHours: 136, status: "BALANCED", startDate: "2026-01-05", endDate: "2026-09-30" },
    ...additionalResources,
  ],
  budget: [
    ...p001Budget,
    ...additionalBudget,
  ],
};

export interface ProjectMetrics {
  actual: number;
  forecast: number;
  budgetVariance: number;
  budgetUtilization: number;
  expectedProgress: number;
  spi: number;
  cpi: number;
  riskExposure: "NONE" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  healthScore: number;
  rag: "GREEN" | "AMBER" | "RED";
  overdueTasks: number;
  completedMilestones: number;
  totalMilestones: number;
}

const DAY = 86_400_000;

export function calculateProjectMetrics(data: PortfolioData, project: PortfolioProject, now = new Date()): ProjectMetrics {
  const lines = data.budget.filter((line) => line.projectCode === project.code);
  const actual = lines.length ? lines.reduce((sum, line) => sum + line.actual, 0) : project.actualCost;
  const forecast = lines.length ? lines.reduce((sum, line) => sum + line.forecast, 0) : project.forecast;
  const start = new Date(`${project.startDate}T00:00:00`).getTime();
  const end = new Date(`${project.endDate}T00:00:00`).getTime();
  const current = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const expectedProgress = end > start ? Math.min(100, Math.max(0, (100 * (current - start)) / (end - start))) : 0;
  const spi = expectedProgress > 0 ? project.percentComplete / expectedProgress : 1;
  const earnedValue = project.plannedBudget * (project.percentComplete / 100);
  const cpi = actual > 0 ? earnedValue / actual : 1;
  const risks = data.risks.filter((risk) => risk.projectCode === project.code && risk.status !== "CLOSED");
  const bands = risks.map((risk) => risk.probability * risk.impact);
  const critical = bands.filter((score) => score >= 20).length;
  const high = bands.filter((score) => score >= 13 && score < 20).length;
  const medium = bands.filter((score) => score >= 7 && score < 13).length;
  const low = bands.filter((score) => score >= 1 && score < 7).length;
  const highest = Math.max(0, ...bands);
  const riskExposure = highest >= 20 ? "CRITICAL" : highest >= 13 ? "HIGH" : highest >= 7 ? "MEDIUM" : highest >= 1 ? "LOW" : "NONE";
  const scheduleScore = Math.min(100, Math.max(0, Math.round((100 * Math.min(spi, 1.1)) / 1.1)));
  const budgetScore = Math.min(100, Math.max(0, Math.round((100 * Math.min(cpi, 1.1)) / 1.1)));
  const riskScore = 100 - Math.min(100, critical * 25 + high * 15 + medium * 7 + low * 2);
  const healthScore = Math.round(0.4 * scheduleScore + 0.35 * budgetScore + 0.25 * riskScore);
  let rag: ProjectMetrics["rag"] = healthScore >= 75 ? "GREEN" : healthScore >= 50 ? "AMBER" : "RED";
  if (current > end && project.percentComplete < 100) rag = "RED";
  else if ((critical > 0 || cpi < 0.8 || spi < 0.8) && rag === "GREEN") rag = "AMBER";
  const tasks = data.tasks.filter((task) => task.projectCode === project.code);
  const overdueTasks = tasks.filter((task) => task.status !== "DONE" && new Date(`${task.dueDate}T00:00:00`).getTime() < current).length;
  const milestones = tasks.filter((task) => task.milestone);
  return {
    actual,
    forecast,
    budgetVariance: project.plannedBudget - actual,
    budgetUtilization: project.plannedBudget > 0 ? actual / project.plannedBudget : 0,
    expectedProgress,
    spi,
    cpi,
    riskExposure,
    healthScore,
    rag,
    overdueTasks,
    completedMilestones: milestones.filter((task) => task.status === "DONE").length,
    totalMilestones: milestones.length,
  };
}

export function calculatePortfolioSummary(data: PortfolioData, now = new Date()) {
  const metrics = data.projects.map((project) => ({ project, metrics: calculateProjectMetrics(data, project, now) }));
  const planned = data.projects.reduce((sum, project) => sum + project.plannedBudget, 0);
  const actual = metrics.reduce((sum, item) => sum + item.metrics.actual, 0);
  const resources = data.resources;
  return {
    metrics,
    totalProjects: data.projects.length,
    activeProjects: data.projects.filter((project) => project.status === "IN_PROGRESS").length,
    onTrackPct: data.projects.length ? Math.round((100 * metrics.filter((item) => item.metrics.rag === "GREEN").length) / data.projects.length) : 0,
    atRisk: metrics.filter((item) => item.metrics.rag === "AMBER").length,
    offTrack: metrics.filter((item) => item.metrics.rag === "RED").length,
    planned,
    actual,
    budgetUtilization: planned > 0 ? actual / planned : 0,
    averageHealth: metrics.length ? Math.round(metrics.reduce((sum, item) => sum + item.metrics.healthScore, 0) / metrics.length) : 0,
    highRisks: data.risks.filter((risk) => risk.status !== "CLOSED" && risk.probability * risk.impact >= 13).length,
    overdueTasks: metrics.reduce((sum, item) => sum + item.metrics.overdueTasks, 0),
    utilization: resources.length ? resources.reduce((sum, resource) => sum + resource.allocationPct, 0) / resources.length / 100 : 0,
    completedMilestones: metrics.reduce((sum, item) => sum + item.metrics.completedMilestones, 0),
  };
}

const STORAGE_KEY = "pm-workbook-portfolio-v1";
const STORE_EVENT = "pm-portfolio-change";
let currentData = initialPortfolioData;
let hydrated = false;

function cloneInitial(): PortfolioData {
  return JSON.parse(JSON.stringify(initialPortfolioData)) as PortfolioData;
}

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved) as PortfolioData;
      currentData = {
        ...parsed,
        risks: parsed.risks.map((risk) => ({ ...risk, eta: risk.eta ?? "" })),
        resources: parsed.resources.map((resource) => ({
          ...resource,
          status: resource.status ?? (resource.allocationPct > 100 ? "OVERLOADED" : resource.allocationPct >= 75 ? "BALANCED" : "AVAILABLE"),
        })),
      };
    } catch {
      currentData = cloneInitial();
    }
  }
}

function subscribe(callback: () => void) {
  hydrate();
  window.addEventListener(STORE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(STORE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot() {
  hydrate();
  return currentData;
}

export function updatePortfolioData(updater: (current: PortfolioData) => PortfolioData) {
  currentData = updater(currentData);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(currentData));
  window.dispatchEvent(new Event(STORE_EVENT));
}

export function resetPortfolioData() {
  currentData = cloneInitial();
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event(STORE_EVENT));
}

export function usePortfolioData() {
  return useSyncExternalStore(subscribe, getSnapshot, () => initialPortfolioData);
}

export function createRecordId(prefix: string) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}`;
}

export function dateSpanDays(startDate: string, endDate: string) {
  return Math.max(1, Math.round((new Date(`${endDate}T00:00:00`).getTime() - new Date(`${startDate}T00:00:00`).getTime()) / DAY) + 1);
}