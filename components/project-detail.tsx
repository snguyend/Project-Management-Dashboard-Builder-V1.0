"use client";

import { CalendarRange, CircleDollarSign, ClipboardList, LayoutDashboard, ShieldAlert, Users } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "tasks", label: "Tasks", icon: ClipboardList },
  { id: "risks", label: "Risks", icon: ShieldAlert },
  { id: "resources", label: "Resources", icon: Users },
  { id: "budget", label: "Budget", icon: CircleDollarSign },
  { id: "gantt", label: "Gantt Chart", icon: CalendarRange },
] as const;

type TabId = (typeof tabs)[number]["id"];

const ganttTasks = [
  { code: "T-001", name: "Solution design", owner: "Tara", start: 0, width: 19, progress: 100, tone: "from-cyan-500 to-blue-600" },
  { code: "T-002", name: "Build core platform", owner: "Alex", start: 12, width: 38, progress: 72, tone: "from-violet-500 to-fuchsia-600" },
  { code: "T-003", name: "Data migration", owner: "Noah", start: 34, width: 29, progress: 48, tone: "from-blue-500 to-cyan-500" },
  { code: "T-004", name: "User acceptance test", owner: "Mina", start: 55, width: 22, progress: 20, tone: "from-amber-500 to-rose-500" },
  { code: "T-005", name: "Go-live & stabilize", owner: "Marco", start: 74, width: 23, progress: 5, tone: "from-emerald-500 to-teal-600" },
];

function GanttChart() {
  return (
    <section aria-labelledby="gantt-heading" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="gantt-heading" className="text-lg font-semibold">Project schedule</h2>
          <p className="mt-1 text-sm text-muted">Read-only MVP timeline from Tasks.StartDate, Tasks.DueDate, Status, Owner, and PercentComplete.</p>
        </div>
        <Badge>EXAMPLE DATA</Badge>
      </div>
      <div className="overflow-x-auto rounded-md border bg-surface">
        <div className="min-w-[920px]">
          <div className="grid grid-cols-[260px_1fr] border-b bg-surface-muted">
            <div className="px-4 py-3 text-xs font-semibold text-muted">Task / owner</div>
            <div className="grid grid-cols-9">
              {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"].map((month) => (
                <div key={month} className="border-l px-2 py-3 text-center text-xs font-semibold text-muted">{month}</div>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-[69%] z-10 border-l-2 border-dashed border-rag-red" aria-hidden />
            {ganttTasks.map((task) => (
              <div key={task.code} className="grid grid-cols-[260px_1fr] border-b last:border-b-0">
                <div className="px-4 py-3">
                  <p className="text-sm font-semibold">{task.code} · {task.name}</p>
                  <p className="mt-1 text-xs text-muted">{task.owner} · {task.progress}% complete</p>
                </div>
                <div className="relative grid grid-cols-9 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px)] bg-[size:11.111%_100%] px-2 py-4">
                  <div className="absolute top-1/2 h-5 -translate-y-1/2 rounded-md bg-surface-muted shadow-inner" style={{ left: `${task.start}%`, width: `${task.width}%` }}>
                    <div className={cn("h-full rounded-md bg-gradient-to-r shadow-sm", task.tone)} style={{ width: `${task.progress}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ProjectDetail({ code }: { code: string }) {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const displayCode = code.toUpperCase();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5">
        <div>
          <p className="mb-1 text-xs font-semibold text-muted">S7 · PROJECT DETAIL</p>
          <h1 className="text-2xl font-semibold">{displayCode} · Apollo Modernization</h1>
          <p className="mt-2 text-sm text-muted">Marco Ruiz · IN_PROGRESS · Jan 05 → Sep 30</p>
        </div>
        <div className="flex items-center gap-3"><Badge>GREEN</Badge><span className="text-sm font-semibold">Health 82</span></div>
      </div>

      <div role="tablist" aria-label="Project views" className="flex gap-1 overflow-x-auto border-b">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "group flex h-11 shrink-0 items-center gap-2 border-b-2 border-transparent px-3 text-sm font-semibold text-muted transition-all duration-200 hover:-translate-y-0.5 hover:text-foreground",
              activeTab === tab.id && "border-accent text-foreground",
            )}
          >
            <tab.icon className="size-4 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "gantt" ? (
        <GanttChart />
      ) : (
        <section className="flex min-h-64 flex-col items-center justify-center rounded-md border border-dashed bg-surface p-6 text-center">
          <p className="text-sm font-semibold">{tabs.find((tab) => tab.id === activeTab)?.label} view</p>
          <p className="mt-2 max-w-lg text-sm text-muted">This tab will use committed project data in Sprint 2. Select Gantt Chart to preview the timeline design now.</p>
        </section>
      )}
    </div>
  );
}