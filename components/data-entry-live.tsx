"use client";

import { AlertTriangle, ArrowRight, CheckCircle2, CircleDollarSign, ClipboardList, Download, FileSpreadsheet, FolderKanban, Plus, ShieldAlert, Upload, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { createRecordId, updatePortfolioData, usePortfolioData } from "@/lib/portfolio-store";
import { cn } from "@/lib/utils";

const registerDefinitions = [
  { key: "projects", label: "Projects", description: "Scope, ownership, dates, health inputs, and budget", href: "/projects", icon: FolderKanban, color: "from-blue-500 to-indigo-600" },
  { key: "tasks", label: "Tasks", description: "Owners, dates, progress, priority, and milestones", href: "/tasks", icon: ClipboardList, color: "from-violet-500 to-blue-600" },
  { key: "risks", label: "Risks", description: "Category, response status, mitigation, ETA, and exposure", href: "/risks", icon: ShieldAlert, color: "from-rose-500 to-orange-500" },
  { key: "resources", label: "Resources", description: "Department, capacity, allocation, and workload status", href: "/resources", icon: Users, color: "from-teal-500 to-cyan-600" },
  { key: "budget", label: "Budget", description: "Monthly planned, actual, forecast, and variance", href: "/budget", icon: CircleDollarSign, color: "from-sky-500 to-violet-600" },
] as const;

type RegisterKey = (typeof registerDefinitions)[number]["key"];

export function DataEntryLive() {
  const data = usePortfolioData();
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const issues = [
    { label: "Projects missing a manager", count: data.projects.filter((project) => !project.manager.trim()).length, href: "/projects" },
    { label: "Tasks missing an owner", count: data.tasks.filter((task) => !task.owner.trim()).length, href: "/tasks" },
    { label: "Open risks missing mitigation or ETA", count: data.risks.filter((risk) => risk.status !== "CLOSED" && (!risk.mitigation.trim() || !risk.eta)).length, href: "/risks" },
    { label: "Resources missing role or department", count: data.resources.filter((resource) => !resource.role.trim() || !resource.department.trim()).length, href: "/resources" },
    { label: "Budget lines with negative values", count: data.budget.filter((line) => line.planned < 0 || line.actual < 0 || line.forecast < 0).length, href: "/budget" },
  ];
  const issueCount = issues.reduce((sum, issue) => sum + issue.count, 0);
  const totalRecords = data.projects.length + data.tasks.length + data.risks.length + data.resources.length + data.budget.length;
  const readiness = totalRecords ? Math.max(0, Math.round(100 * (1 - issueCount / totalRecords))) : 100;

  function addRecord(key: RegisterKey) {
    updatePortfolioData((current) => {
      const projectCode = current.projects[0]?.code ?? "";
      if (key === "projects") {
        const code = `P-${String(current.projects.length + 1).padStart(3, "0")}`;
        return { ...current, projects: [...current.projects, { code, name: "New project", status: "NOT_STARTED", manager: "", startDate: today, endDate: today, plannedBudget: 0, percentComplete: 0, client: "", region: "", department: "IT", priority: "MEDIUM", location: "", actualCost: 0, forecast: 0 }] };
      }
      if (key === "tasks") return { ...current, tasks: [...current.tasks, { id: createRecordId("T"), projectCode, name: "New task", status: "TODO", startDate: today, dueDate: today, percentComplete: 0, owner: "", priority: "MEDIUM", milestone: false }] };
      if (key === "risks") return { ...current, risks: [...current.risks, { id: createRecordId("R"), projectCode, title: "New risk", probability: 1, impact: 1, status: "OPEN", mitigation: "", eta: "", category: "Scope", owner: "" }] };
      if (key === "resources") return { ...current, resources: [...current.resources, { id: createRecordId("RES"), projectCode, name: "New resource", role: "", department: "IT", allocationPct: 0, capacityHours: 160, allocatedHours: 0, status: "AVAILABLE", startDate: today, endDate: today }] };
      return { ...current, budget: [...current.budget, { id: createRecordId("B"), projectCode, category: "New budget line", planned: 0, actual: 0, forecast: 0, month: today.slice(0, 7) }] };
    });
    router.push(registerDefinitions.find((register) => register.key === key)?.href ?? "/import");
  }

  function downloadBackup() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `PMO-web-portfolio-${today}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b pb-5">
        <div className="flex items-start gap-3"><span className="flex size-11 items-center justify-center rounded-md bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-sm"><FileSpreadsheet className="size-5" /></span><div><p className="text-xs font-semibold text-muted">CONTROLLED PORTFOLIO INTAKE</p><h1 className="text-2xl font-semibold">Data Entry</h1><p className="mt-1 text-sm text-muted">Create records, resolve missing fields, and move between the five workbook-aligned registers.</p></div></div>
        <div className="flex flex-wrap gap-2"><a className="inline-flex h-9 items-center justify-center gap-2 rounded-md border bg-surface px-3 text-sm font-semibold transition-colors hover:bg-surface-muted" href="/templates/PMO-Master-Workbook.xlsx" download><Download className="size-4" /> Download workbook</a><Link className="inline-flex h-9 items-center justify-center gap-2 rounded-md border bg-surface px-3 text-sm font-semibold transition-colors hover:bg-surface-muted" href="/data-exchange"><Upload className="size-4" /> Import / Export</Link><Button onClick={downloadBackup}><Download /> Back up web data</Button></div>
      </header>

      <section className="grid gap-4 lg:grid-cols-[240px_1fr]">
        <div className="rounded-md border bg-surface p-5 shadow-sm"><p className="text-xs font-semibold text-muted">DATA READINESS</p><div className="mt-3 flex items-end gap-2"><span className={cn("text-4xl font-semibold", readiness === 100 ? "text-rag-green" : readiness >= 90 ? "text-rag-amber" : "text-rag-red")}>{readiness}%</span><span className="pb-1 text-xs text-muted">{totalRecords} records</span></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-600" style={{ width: `${readiness}%` }} /></div><p className="mt-3 text-xs leading-5 text-muted">{issueCount ? `${issueCount} field issues need attention before the next leadership refresh.` : "All required quality checks currently pass."}</p></div>
        <div className="rounded-md border bg-surface shadow-sm"><div className="border-b px-4 py-3"><h2 className="font-semibold">Register quality checks</h2></div><div className="divide-y">{issues.map((issue) => <Link key={issue.label} href={issue.href} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-muted">{issue.count ? <AlertTriangle className="size-4 shrink-0 text-rag-amber" /> : <CheckCircle2 className="size-4 shrink-0 text-rag-green" />}<span className="min-w-0 flex-1 text-sm">{issue.label}</span><span className={cn("rounded px-2 py-0.5 text-xs font-semibold", issue.count ? "bg-amber-100 text-amber-950" : "bg-emerald-100 text-emerald-950")}>{issue.count}</span><ArrowRight className="size-4 text-muted" /></Link>)}</div></div>
      </section>

      <section className="rounded-md border bg-surface shadow-sm"><div className="flex items-center justify-between border-b px-4 py-3"><div><h2 className="font-semibold">Workbook registers</h2><p className="mt-1 text-xs text-muted">Add a row or open the complete editable register.</p></div><span className="text-xs font-semibold text-muted">{totalRecords} TOTAL RECORDS</span></div><div className="divide-y">{registerDefinitions.map((register) => { const count = data[register.key].length; return <div key={register.key} className="flex flex-wrap items-center gap-3 px-4 py-4"><span className={cn("flex size-9 items-center justify-center rounded-md bg-gradient-to-br text-white shadow-sm", register.color)}><register.icon className="size-4" /></span><div className="min-w-48 flex-1"><p className="text-sm font-semibold">{register.label}</p><p className="mt-0.5 text-xs text-muted">{register.description}</p></div><span className="w-24 text-right text-sm font-semibold">{count} records</span><Button variant="outline" onClick={() => addRecord(register.key)}><Plus /> Add row</Button><Link className="inline-flex h-9 items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold transition-colors hover:bg-surface-muted" href={register.href}>Open <ArrowRight className="size-4" /></Link></div>; })}</div></section>
    </div>
  );
}
