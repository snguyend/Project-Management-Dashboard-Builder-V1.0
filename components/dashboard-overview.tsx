import {
  AlertTriangle,
  BriefcaseBusiness,
  CalendarCheck,
  ChartNoAxesCombined,
  CircleDollarSign,
  ClockAlert,
  Gauge,
  ShieldAlert,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const kpis = [
  { label: "Total projects", value: "8", detail: "6 active", icon: BriefcaseBusiness, tone: "from-cyan-500 to-blue-600" },
  { label: "Budget utilization", value: "81.7%", detail: "$1.12M actual", icon: CircleDollarSign, tone: "from-blue-500 to-violet-600" },
  { label: "Avg health score", value: "76/100", detail: "Portfolio amber", icon: Gauge, tone: "from-amber-500 to-rose-500" },
  { label: "High / critical risks", value: "8", detail: "Open exposure", icon: ShieldAlert, tone: "from-rose-500 to-fuchsia-600" },
  { label: "Delayed tasks", value: "14", detail: "Recovery required", icon: ClockAlert, tone: "from-fuchsia-500 to-violet-600" },
  { label: "Team utilization", value: "77.5%", detail: "2 near capacity", icon: Users, tone: "from-teal-500 to-cyan-600" },
  { label: "Milestones", value: "4", detail: "Completed", icon: CalendarCheck, tone: "from-emerald-500 to-teal-600" },
  { label: "Portfolio CPI", value: "0.64", detail: "Cost pressure", icon: ChartNoAxesCombined, tone: "from-indigo-500 to-fuchsia-600" },
];

const projects = [
  ["Apollo Modernization", 45, "AMBER"],
  ["CRM Implementation", 60, "AMBER"],
  ["Website Redesign", 72, "GREEN"],
  ["Mobile App Development", 35, "RED"],
  ["Data Analytics Platform", 70, "AMBER"],
  ["Cloud Migration", 38, "RED"],
  ["Cybersecurity Upgrade", 100, "GREEN"],
  ["ERP Implementation", 30, "AMBER"],
] as const;

const budget = [
  ["Jan", 114, 91], ["Feb", 114, 93], ["Mar", 114, 96], ["Apr", 114, 95],
  ["May", 114, 94], ["Jun", 114, 91], ["Jul", 114, 93], ["Aug", 114, 96],
  ["Sep", 114, 95], ["Oct", 114, 94], ["Nov", 114, 91], ["Dec", 114, 93],
] as const;

const heat = [
  [0, 0, 2, 0, 0],
  [0, 0, 0, 3, 0],
  [0, 0, 0, 0, 3],
  [0, 0, 0, 0, 0],
  [0, 2, 0, 0, 0],
];

function Signal({ value }: { value: "GREEN" | "AMBER" | "RED" }) {
  return <span className={cn("size-2.5 rounded-full", value === "GREEN" ? "bg-rag-green" : value === "AMBER" ? "bg-rag-amber" : "bg-rag-red")} />;
}

export function DashboardOverview() {
  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-5">
        <div>
          <p className="mb-1 text-xs font-semibold text-muted">S2 · EXECUTIVE PORTFOLIO</p>
          <h1 className="text-2xl font-semibold">Project Management Dashboard</h1>
          <p className="mt-2 text-sm text-muted">Portfolio health, schedule, risk, resource, milestone, and budget performance.</p>
        </div>
        <Badge>WORKBOOK PREVIEW DATA</Badge>
      </div>

      <section aria-label="Portfolio KPIs" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="group rounded-md border bg-surface p-3 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:shadow-md">
            <span className={cn("mb-3 flex size-8 items-center justify-center rounded-md bg-gradient-to-br text-white shadow-sm transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3", kpi.tone)}><kpi.icon className="size-4" /></span>
            <p className="text-xs font-semibold text-muted">{kpi.label}</p>
            <p className="mt-1 text-xl font-semibold">{kpi.value}</p>
            <p className="mt-1 text-xs text-muted">{kpi.detail}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.05fr_1fr_1fr]">
        <section className="rounded-md border bg-surface p-4 shadow-sm">
          <h2 className="text-sm font-semibold">Project progress / Gantt snapshot</h2>
          <div className="mt-4 space-y-3">
            {projects.map(([name, progress, status]) => (
              <div key={name} className="grid grid-cols-[minmax(0,1fr)_42px] items-center gap-3">
                <div className="min-w-0">
                  <div className="mb-1 flex items-center gap-2"><Signal value={status} /><span className="truncate text-xs font-semibold">{name}</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-600" style={{ width: `${progress}%` }} /></div>
                </div>
                <span className="text-right text-xs font-semibold">{progress}%</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-md border bg-surface p-4 shadow-sm">
          <h2 className="text-sm font-semibold">Budget vs actual</h2>
          <div className="mt-5 flex h-56 items-end gap-2 border-b border-l px-3 pb-5">
            {budget.map(([month, planned, actual]) => (
              <div key={month} className="flex min-w-0 flex-1 items-end justify-center gap-0.5" title={`${month}: planned $${planned}k, actual $${actual}k`}>
                <div className="w-2 rounded-t bg-blue-600" style={{ height: `${planned / 1.4}px` }} />
                <div className="w-2 rounded-t bg-cyan-400" style={{ height: `${actual / 1.4}px` }} />
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-5 text-xs text-muted"><span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-blue-600" />Planned</span><span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-cyan-400" />Actual</span></div>
        </section>

        <section className="rounded-md border bg-surface p-4 shadow-sm">
          <h2 className="text-sm font-semibold">Risk heat map</h2>
          <p className="mt-1 text-xs text-muted">Impact × probability</p>
          <div className="mt-5 grid grid-cols-5 gap-1">
            {heat.flatMap((row, impactIndex) => row.map((count, probabilityIndex) => {
              const score = (5 - impactIndex) * (probabilityIndex + 1);
              const tone = score <= 6 ? "bg-emerald-200 text-emerald-950" : score <= 12 ? "bg-amber-200 text-amber-950" : score <= 19 ? "bg-orange-300 text-orange-950" : "bg-red-400 text-red-950";
              return <div key={`${impactIndex}-${probabilityIndex}`} className={cn("flex aspect-square items-center justify-center rounded-sm text-sm font-semibold", tone)}>{count}</div>;
            }))}
          </div>
          <div className="mt-4 rounded-md border bg-surface-muted p-3"><div className="flex items-center gap-2 text-xs font-semibold"><AlertTriangle className="size-4 text-rag-amber" />Top focus</div><p className="mt-2 text-xs leading-5 text-muted">Supplier delay, scope creep, and cloud migration cost/schedule recovery.</p></div>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-4">
        <section className="rounded-md border bg-surface p-4 shadow-sm"><h2 className="text-sm font-semibold">Project status</h2><div className="mt-4 space-y-3">{[["In progress",6,75],["Completed",1,12.5],["On hold",1,12.5]].map(([label,count,width])=><div key={String(label)}><div className="mb-1 flex justify-between text-xs"><span>{label}</span><span>{count}</span></div><div className="h-2 rounded-full bg-surface-muted"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-600" style={{width:`${width}%`}} /></div></div>)}</div></section>
        <section className="rounded-md border bg-surface p-4 shadow-sm"><h2 className="text-sm font-semibold">Resource workload</h2><div className="mt-4 space-y-3">{[["IT",82],["Operations",75],["Engineering",72],["Marketing",60],["Finance",70]].map(([label,value])=><div key={String(label)}><div className="mb-1 flex justify-between text-xs"><span>{label}</span><span>{value}%</span></div><div className="h-2 rounded-full bg-surface-muted"><div className="h-full rounded-full bg-gradient-to-r from-teal-500 to-cyan-500" style={{width:`${value}%`}} /></div></div>)}</div></section>
        <section className="rounded-md border bg-surface p-4 shadow-sm"><h2 className="text-sm font-semibold">Milestone tracking</h2><div className="mt-6 flex items-center justify-center"><div className="flex size-32 items-center justify-center rounded-full border-[14px] border-emerald-500 border-r-amber-400 border-b-blue-500"><div className="text-center"><p className="text-2xl font-semibold">4</p><p className="text-xs text-muted">completed</p></div></div></div></section>
        <section className="rounded-md border bg-surface p-4 shadow-sm"><h2 className="text-sm font-semibold">Top risks register</h2><div className="mt-4 divide-y">{[["P-002","Low adoption","HIGH"],["P-004","Resource shortage","HIGH"],["P-006","Security exposure","CRITICAL"],["P-008","Scope creep","HIGH"]].map(([code,risk,band])=><div key={`${code}-${risk}`} className="flex items-center gap-3 py-3"><span className={cn("size-2 rounded-full",band==="CRITICAL"?"bg-rag-red":"bg-rag-amber")} /><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{risk}</p><p className="text-xs text-muted">{code}</p></div><span className="text-[10px] font-semibold text-muted">{band}</span></div>)}</div></section>
      </div>
    </div>
  );
}
