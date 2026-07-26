"use client";

import {
  AlertTriangle,
  ArrowRight,
  BriefcaseBusiness,
  CalendarCheck,
  CheckCircle2,
  CircleDollarSign,
  CirclePause,
  ClockAlert,
  Gauge,
  ListTodo,
  RefreshCcw,
  ShieldAlert,
  TrendingUp,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { calculatePortfolioSummary, resetPortfolioData, updatePortfolioData, usePortfolioData } from "@/lib/portfolio-store";
import { cn } from "@/lib/utils";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function Signal({ value }: { value: "GREEN" | "AMBER" | "RED" }) {
  return <span className={cn("size-2.5 rounded-full", value === "GREEN" ? "bg-rag-green" : value === "AMBER" ? "bg-rag-amber" : "bg-rag-red")} />;
}

function progressColor(progress: number) {
  if (progress >= 75) return "#10b981";
  if (progress >= 50) return "#3b82f6";
  if (progress >= 25) return "#f59e0b";
  return "#ef4444";
}

function PanelLink({ href, label }: { href: string; label: string }) {
  return <Link href={href} className="group inline-flex items-center gap-1.5 rounded-md border bg-surface-muted px-2.5 py-1.5 text-xs font-semibold text-foreground transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-sm">{label}<ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" /></Link>;
}

export function DashboardLive() {
  const data = usePortfolioData();
  const [selectedHeat, setSelectedHeat] = useState<{ impact: number; probability: number } | null>(null);
  const summary = calculatePortfolioSummary(data);
  const maxBudget = Math.max(1, ...summary.metrics.map(({ project }) => project.plannedBudget));
  const forecast = summary.metrics.reduce((sum, item) => sum + item.metrics.forecast, 0);
  const greenCount = summary.metrics.filter((item) => item.metrics.rag === "GREEN").length;
  const amberCount = summary.metrics.filter((item) => item.metrics.rag === "AMBER").length;
  const redCount = summary.metrics.filter((item) => item.metrics.rag === "RED").length;
  const statusCounts = [
    { label: "In progress", value: data.projects.filter((project) => project.status === "IN_PROGRESS").length, icon: TrendingUp, color: "#3b82f6" },
    { label: "Completed", value: data.projects.filter((project) => project.status === "COMPLETED").length, icon: CheckCircle2, color: "#10b981" },
    { label: "On hold", value: data.projects.filter((project) => project.status === "ON_HOLD").length, icon: CirclePause, color: "#f59e0b" },
    { label: "Not started", value: data.projects.filter((project) => project.status === "NOT_STARTED").length, icon: ListTodo, color: "#8b5cf6" },
  ];
  let statusCursor = 0;
  const statusGradient = statusCounts.map((status) => {
    const start = statusCursor;
    statusCursor += summary.totalProjects ? (status.value / summary.totalProjects) * 100 : 0;
    return `${status.color} ${start}% ${statusCursor}%`;
  }).join(", ");
  const riskHeat = Array.from({ length: 5 }, (_, impactIndex) =>
    Array.from({ length: 5 }, (_, probabilityIndex) => data.risks.filter((risk) => risk.status !== "CLOSED" && risk.impact === 5 - impactIndex && risk.probability === probabilityIndex + 1).length),
  );
  const departments = Array.from(new Set(data.resources.map((resource) => resource.department))).map((department) => {
    const resources = data.resources.filter((resource) => resource.department === department);
    return { department, utilization: resources.reduce((sum, resource) => sum + resource.allocationPct, 0) / resources.length };
  });
  const topRisks = [...data.risks].filter((risk) => risk.status !== "CLOSED").sort((a, b) => b.probability * b.impact - a.probability * a.impact).slice(0, 5);
  const selectedRisks = selectedHeat ? data.risks.filter((risk) => risk.status !== "CLOSED" && risk.impact === selectedHeat.impact && risk.probability === selectedHeat.probability) : [];
  const kpis = [
    { label: "Total projects", value: String(summary.totalProjects), detail: `${summary.activeProjects} active`, icon: BriefcaseBusiness, tone: "from-cyan-500 to-blue-600" },
    { label: "On track", value: `${summary.onTrackPct}%`, detail: `${summary.atRisk} amber · ${summary.offTrack} red`, icon: Gauge, tone: "from-emerald-500 to-teal-600" },
    { label: "Budget utilization", value: `${(summary.budgetUtilization * 100).toFixed(1)}%`, detail: `${currency.format(summary.actual)} actual`, icon: CircleDollarSign, tone: "from-blue-500 to-violet-600" },
    { label: "Avg health", value: `${summary.averageHealth}/100`, detail: "Calculated live", icon: Gauge, tone: "from-amber-500 to-rose-500" },
    { label: "High / critical risks", value: String(summary.highRisks), detail: "Open exposure", icon: ShieldAlert, tone: "from-rose-500 to-fuchsia-600" },
    { label: "Overdue tasks", value: String(summary.overdueTasks), detail: "Before today", icon: ClockAlert, tone: "from-fuchsia-500 to-violet-600" },
    { label: "Team utilization", value: `${(summary.utilization * 100).toFixed(1)}%`, detail: `${data.resources.length} assignments`, icon: Users, tone: "from-teal-500 to-cyan-600" },
    { label: "Milestones", value: String(summary.completedMilestones), detail: "Completed", icon: CalendarCheck, tone: "from-indigo-500 to-fuchsia-600" },
  ];

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4">
        <div>
          <p className="mb-1 text-xs font-semibold text-muted">WORKBOOK-SYNCHRONIZED PORTFOLIO</p>
          <h1 className="text-2xl font-semibold">Project Management Dashboard</h1>
          <p className="mt-2 text-sm text-muted">Manual project edits update these KPIs and insights immediately in this browser.</p>
        </div>
        <div className="flex items-center gap-2"><Badge>LIVE LOCAL DATA</Badge><Button variant="outline" onClick={resetPortfolioData}><RefreshCcw /> Reset workbook sample</Button></div>
      </div>

      <section aria-label="Portfolio KPIs" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="group rounded-md border bg-surface p-3 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:shadow-md">
            <span className={cn("mb-3 flex size-8 items-center justify-center rounded-md bg-gradient-to-br text-white shadow-sm transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3", kpi.tone)}><kpi.icon className="size-4" /></span>
            <p className="text-xs font-semibold text-muted">{kpi.label}</p><p className="mt-1 text-xl font-semibold">{kpi.value}</p><p className="mt-1 text-xs text-muted">{kpi.detail}</p>
          </div>
        ))}
      </section>

      <div className="dashboard-primary-grid">
        <section className="dashboard-health-panel min-w-0 overflow-hidden rounded-md border bg-surface p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3"><h2 className="text-sm font-semibold">Portfolio health & progress</h2><span className="shrink-0 text-xs text-muted">Click a project</span></div>
          <div className="mt-4 gap-5 md:flex">
            <div className="mb-4 flex min-h-44 shrink-0 flex-col items-center justify-center rounded-md border bg-surface-muted p-4 md:mb-0 md:w-40">
              <div className="relative flex shrink-0 items-center justify-center rounded-full" style={{ width: 120, height: 120, background: `conic-gradient(#06b6d4 0deg, #3b82f6 ${summary.averageHealth * 2.5}deg, #8b5cf6 ${summary.averageHealth * 3.6}deg, rgba(148,163,184,.22) 0deg)` }}>
                <div className="flex flex-col items-center justify-center rounded-full bg-surface shadow-inner" style={{ width: 84, height: 84 }}><span className="text-3xl font-semibold">{summary.averageHealth}</span><span className="text-[10px] font-semibold text-muted">AVG HEALTH</span></div>
              </div>
              <div className="mt-3 flex gap-3 text-xs font-semibold"><span style={{ color: "#10b981" }}>● {greenCount}</span><span style={{ color: "#f59e0b" }}>● {amberCount}</span><span style={{ color: "#ef4444" }}>● {redCount}</span></div>
            </div>
            <div className="grid min-w-0 flex-1 content-start gap-2 overflow-hidden">
            {summary.metrics.map(({ project, metrics }) => (
              <Link href={`/projects/${project.code}`} key={project.code} className="group block w-full min-w-0 overflow-hidden rounded-md border bg-surface px-2.5 py-2 transition-colors hover:bg-surface-muted">
                <div className="mb-1.5 grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-2"><Signal value={metrics.rag} /><span className="truncate text-xs font-semibold">{project.code} · {project.name}</span><span className="rounded px-1.5 py-0.5 text-xs font-bold text-white" style={{ backgroundColor: progressColor(project.percentComplete) }}>{project.percentComplete}%</span><span className="w-9 text-right text-xs font-semibold text-muted">H{metrics.healthScore}</span></div>
                <div className="overflow-hidden rounded-full border" style={{ height: 12, backgroundColor: "rgba(148,163,184,.22)" }}><div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${project.percentComplete}%`, minWidth: project.percentComplete ? 8 : 0, background: `linear-gradient(90deg, ${progressColor(project.percentComplete)}, #8b5cf6)` }} /></div>
              </Link>
            ))}
            </div>
          </div>
        </section>

        <section className="dashboard-budget-panel min-w-0 rounded-md border bg-surface p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2"><h2 className="text-sm font-semibold">Project budget vs actual</h2><PanelLink href="/budget" label="View budget" /></div>
          <div className="mt-4 flex h-72 items-end gap-1 overflow-x-auto border-b border-l px-1 pb-8 sm:px-3">
            {summary.metrics.map(({ project, metrics }) => <div key={project.code} className="group relative flex min-w-0 flex-1 items-end justify-center gap-0.5" title={`${project.code}: ${currency.format(project.plannedBudget)} planned, ${currency.format(metrics.actual)} actual`}><div className="relative flex h-56 shrink-0 items-end"><div className="rounded-t bg-blue-300 transition-opacity group-hover:opacity-80" style={{width:14,height:`${(project.plannedBudget/maxBudget)*100}%`}}/></div><div className="relative flex h-56 shrink-0 items-end"><div className={cn("rounded-t",metrics.actual>project.plannedBudget?"bg-rag-red":"bg-cyan-500")} style={{width:14,height:`${(metrics.actual/maxBudget)*100}%`}}/></div><span className="absolute mt-6 translate-y-6 text-[10px] font-semibold">{project.code}</span></div>)}
          </div>
          <div className="mt-3 flex gap-4 text-xs text-muted"><span className="flex items-center gap-1"><span className="size-2 bg-blue-300"/>Planned</span><span className="flex items-center gap-1"><span className="size-2 bg-cyan-500"/>Actual</span><span className="ml-auto">Hover bars for values</span></div>
        </section>

        <section className="dashboard-risk-panel min-w-0 rounded-md border bg-surface p-4 shadow-sm">
          <h2 className="text-sm font-semibold">Risk heat map</h2><p className="mt-1 text-xs text-muted">Open risks by impact and likelihood</p>
          <div className="dashboard-heat-grid mt-4">
            <div className="col-span-2" /><div className="col-span-5 text-center text-[10px] font-bold text-muted">LIKELIHOOD →</div>
            <div className="row-span-6 flex items-center justify-center"><span className="[writing-mode:vertical-rl] rotate-180 text-[10px] font-bold text-muted">IMPACT ↑</span></div><div />{[1,2,3,4,5].map((value)=><div key={value} className="text-center text-[10px] font-bold text-muted">{value}</div>)}
            {riskHeat.map((row, impactIndex) => <div key={`row-${impactIndex}`} className="contents"><div className="flex items-center justify-center text-xs font-bold text-muted">{5-impactIndex}</div>{row.map((count, probabilityIndex) => { const impact=5-impactIndex, probability=probabilityIndex+1, score=impact*probability; const background=score<=6?"#bbf7d0":score<=12?"#fde68a":score<=19?"#fdba74":"#f87171"; const foreground=score<=6?"#064e3b":score<=12?"#78350f":score<=19?"#7c2d12":"#7f1d1d"; const selected=selectedHeat?.impact===impact&&selectedHeat.probability===probability; return <button type="button" key={`${impactIndex}-${probabilityIndex}`} title={`Impact ${impact}, likelihood ${probability}, ${count} open risks`} aria-label={`Impact ${impact}, likelihood ${probability}, ${count} open risks`} onClick={()=>setSelectedHeat({impact,probability})} className={cn("relative flex min-h-12 items-center justify-center rounded-md border border-black/10 shadow-sm transition-transform hover:scale-105 focus-visible:scale-105",selected&&"ring-4 ring-accent ring-offset-2 ring-offset-surface")} style={{ backgroundColor: background, color: foreground }}><span className="text-base font-bold">{count}</span><span className="absolute bottom-0.5 right-1 text-[8px] font-semibold opacity-60">{score}</span></button>; })}</div>)}
          </div>
          <div className="mt-3 grid grid-cols-4 gap-1 text-center text-[9px] font-semibold"><span className="rounded bg-emerald-200 p-1 text-emerald-950">LOW</span><span className="rounded bg-amber-200 p-1 text-amber-950">MEDIUM</span><span className="rounded bg-orange-300 p-1 text-orange-950">HIGH</span><span className="rounded bg-red-400 p-1 text-red-950">CRITICAL</span></div>
          {selectedHeat && <div className="mt-3 rounded-md border bg-surface-muted p-3"><div className="flex items-center justify-between gap-2"><div><p className="text-xs font-semibold">Selected cell: Impact {selectedHeat.impact} · Likelihood {selectedHeat.probability}</p><p className="mt-1 text-[11px] text-muted">Change likelihood and the risk moves to its new heat-map column.</p></div><button type="button" className="text-xs font-semibold text-accent hover:underline" onClick={()=>setSelectedHeat(null)}>Close</button></div><div className="mt-3 space-y-2">{selectedRisks.length ? selectedRisks.map((risk)=><label key={risk.id} className="flex items-center gap-2 rounded-md border bg-surface p-2"><span className="min-w-0 flex-1 truncate text-xs font-semibold">{risk.id} · {risk.title}</span><span className="text-[10px] text-muted">Likelihood</span><select aria-label={`${risk.id} likelihood`} className="h-8 rounded-md border bg-surface px-2 text-xs font-semibold" value={risk.probability} onChange={(event)=>updatePortfolioData((current)=>({...current,risks:current.risks.map((item)=>item.id===risk.id?{...item,probability:Number(event.target.value)}:item)}))}>{[1,2,3,4,5].map((value)=><option key={value} value={value}>{value}</option>)}</select></label>) : <p className="text-xs text-muted">No open risks are currently in this cell. Select a populated cell to edit likelihood.</p>}</div></div>}
          <div className="mt-4 rounded-md border bg-surface-muted p-3"><div className="flex items-center gap-2 text-xs font-semibold"><AlertTriangle className="size-4 text-rag-amber"/>Management insight</div><p className="mt-2 text-xs leading-5 text-muted">{summary.highRisks ? `${summary.highRisks} high/critical risks need active response ownership.` : "No high risks are open."}</p></div>
        </section>
      </div>

      <div className="dashboard-secondary-grid">
        <section className="rounded-md border bg-surface p-4 shadow-sm"><h2 className="text-sm font-semibold">Project status mix</h2><div className="mt-4 items-center gap-4 sm:flex"><div className="relative mx-auto mb-4 flex size-28 shrink-0 items-center justify-center rounded-full sm:mx-0 sm:mb-0" style={{background:`conic-gradient(${statusGradient})`}}><div className="flex size-16 flex-col items-center justify-center rounded-full bg-surface"><span className="text-xl font-semibold">{summary.totalProjects}</span><span className="text-[9px] text-muted">PROJECTS</span></div></div><div className="min-w-0 flex-1 space-y-2.5">{statusCounts.map((status)=><div key={status.label}><div className="mb-1 flex items-center gap-2 text-xs"><span className="flex size-7 items-center justify-center rounded-md text-white" style={{backgroundColor:status.color}}><status.icon className="size-4"/></span><span className="min-w-0 flex-1 truncate font-semibold">{status.label}</span><span className="font-bold">{status.value}</span><span className="w-9 text-right text-muted">{summary.totalProjects?Math.round(status.value/summary.totalProjects*100):0}%</span></div><div data-status-bar={status.label} className="overflow-hidden rounded-full border" style={{height:10,backgroundColor:"rgba(148,163,184,.2)"}}><div className="rounded-full" style={{height:"100%",width:`${summary.totalProjects?(status.value/summary.totalProjects)*100:0}%`,backgroundColor:status.color}}/></div></div>)}</div></div></section>
        <section className="rounded-md border bg-surface p-4 shadow-sm"><div className="flex items-center justify-between"><h2 className="text-sm font-semibold">Resource workload</h2><PanelLink href="/resources" label="View resources" /></div><div className="mt-4 space-y-3">{departments.map(({department,utilization})=><div key={department}><div className="mb-1 flex justify-between text-xs"><span>{department}</span><span>{utilization.toFixed(0)}%</span></div><div className="h-2.5 overflow-hidden rounded-full border" style={{backgroundColor:"rgba(148,163,184,.2)"}}><div className="h-full rounded-full" style={{width:`${Math.min(100,utilization)}%`,background:"linear-gradient(90deg,#14b8a6,#06b6d4)"}}/></div></div>)}</div></section>
        <section className="rounded-md border bg-surface p-4 shadow-sm"><div className="flex items-center justify-between"><h2 className="text-sm font-semibold">Portfolio finances</h2><PanelLink href="/budget" label="View budget" /></div><div className="mt-4 space-y-4">{[{label:"Planned",value:summary.planned,color:"#3b82f6"},{label:"Actual",value:summary.actual,color:"#06b6d4"},{label:"Forecast",value:forecast,color:"#8b5cf6"}].map((item)=><div key={item.label}><div className="mb-1 flex justify-between text-xs"><span>{item.label}</span><span className="font-semibold">{currency.format(item.value)}</span></div><div className="h-4 overflow-hidden rounded-sm border" style={{backgroundColor:"rgba(148,163,184,.2)"}}><div className="h-full rounded-sm" style={{width:`${Math.min(100,(item.value/Math.max(summary.planned,summary.actual,forecast,1))*100)}%`,backgroundColor:item.color}}/></div></div>)}</div><div className={cn("mt-4 flex items-center justify-between rounded-md p-3",summary.planned-summary.actual<0?"bg-red-100 text-red-900":"bg-emerald-100 text-emerald-900")}><span className="text-xs font-semibold">Budget variance</span><span className="font-semibold">{currency.format(summary.planned-summary.actual)}</span></div></section>
        <section className="rounded-md border bg-surface p-4 shadow-sm"><div className="flex items-center justify-between"><h2 className="text-sm font-semibold">Top risks register</h2><PanelLink href="/risks" label="View risks" /></div><div className="mt-3 divide-y">{topRisks.map((risk)=><Link href={`/projects/${risk.projectCode}`} key={risk.id} className="flex items-center gap-3 py-2.5 transition-colors hover:bg-surface-muted"><span className="size-2 rounded-full" style={{backgroundColor:risk.probability*risk.impact>=20?"#ef4444":"#f59e0b"}}/><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{risk.title}</p><p className="text-xs text-muted">{risk.projectCode} · {risk.owner}</p></div><span className="rounded px-1.5 py-0.5 text-xs font-bold text-white" style={{backgroundColor:risk.probability*risk.impact>=20?"#ef4444":"#f59e0b"}}>{risk.probability*risk.impact}</span></Link>)}</div></section>
      </div>
    </div>
  );
}