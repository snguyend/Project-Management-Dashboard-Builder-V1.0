"use client";

import { ArrowRight, BriefcaseBusiness, Plus, Trash2 } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { calculateProjectMetrics, updatePortfolioData, usePortfolioData } from "@/lib/portfolio-store";
import { cn } from "@/lib/utils";

function progressVisual(progress: number) {
  if (progress >= 75) return { color: "#10b981", icon: "from-emerald-500 to-teal-600", bar: "from-emerald-500 to-teal-500", text: "text-emerald-600" };
  if (progress >= 50) return { color: "#3b82f6", icon: "from-cyan-500 to-blue-600", bar: "from-cyan-500 to-blue-600", text: "text-blue-600" };
  if (progress >= 25) return { color: "#f59e0b", icon: "from-amber-500 to-orange-600", bar: "from-amber-400 to-orange-500", text: "text-amber-600" };
  return { color: "#ef4444", icon: "from-rose-500 to-red-600", bar: "from-rose-500 to-red-600", text: "text-red-600" };
}

export function ProjectsLive() {
  const data = usePortfolioData();

  function addProject() {
    const nextNumber = Math.max(0, ...data.projects.map((project) => Number(project.code.match(/\d+/)?.[0] ?? 0))) + 1;
    const code = `P-${String(nextNumber).padStart(3, "0")}`;
    updatePortfolioData((current) => ({
      ...current,
      projects: [...current.projects, {
        code, name: "New project", status: "NOT_STARTED", manager: "", startDate: new Date().toISOString().slice(0, 10), endDate: new Date().toISOString().slice(0, 10), plannedBudget: 0, percentComplete: 0, client: "", region: "", department: "", priority: "MEDIUM", location: "", actualCost: 0, forecast: 0,
      }],
    }));
  }

  function deleteProject(code: string) {
    updatePortfolioData((current) => ({
      projects: current.projects.filter((project) => project.code !== code),
      tasks: current.tasks.filter((task) => task.projectCode !== code),
      risks: current.risks.filter((risk) => risk.projectCode !== code),
      resources: current.resources.filter((resource) => resource.projectCode !== code),
      budget: current.budget.filter((line) => line.projectCode !== code),
    }));
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b pb-5"><div><p className="mb-1 text-xs font-semibold text-muted">WORKBOOK PROJECT REGISTER</p><h1 className="text-2xl font-semibold">Projects</h1><p className="mt-2 text-sm text-muted">Select any project to review and edit its details. P-001 includes complete sample records across every tab.</p></div><Button onClick={addProject}><Plus /> Add project</Button></div>
      <div className="grid gap-3 lg:grid-cols-2">
        {data.projects.map((project) => {
          const metrics = calculateProjectMetrics(data, project);
          const visual = progressVisual(project.percentComplete);
          return <div key={project.code} className="group flex w-full min-w-0 items-center gap-1 overflow-hidden rounded-md border border-l-4 bg-surface p-2 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:shadow-md sm:gap-2" style={{borderLeftColor:visual.color}}><Link href={`/projects/${project.code}`} className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden p-1 sm:gap-4 sm:p-2"><span className={cn("hidden size-10 shrink-0 items-center justify-center rounded-md bg-gradient-to-br text-white shadow-sm transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 sm:flex",visual.icon)}><BriefcaseBusiness className="size-5" /></span><div className="min-w-0 flex-1"><div className="flex min-w-0 items-center gap-2"><p className="min-w-0 flex-1 truncate font-semibold">{project.code} · {project.name}</p><Badge className="shrink-0">{metrics.rag}</Badge></div><p className="mt-1 truncate text-sm text-muted">{project.manager || "Unassigned"} · {project.status} · Health {metrics.healthScore}</p><div className="mt-2 flex items-center gap-2"><div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-surface-muted"><div className={cn("h-full rounded-full bg-gradient-to-r",visual.bar)} style={{width:`${project.percentComplete}%`}}/></div><span className={cn("shrink-0 text-xs font-semibold",visual.text)}>{project.percentComplete}%</span></div></div><ArrowRight className="hidden size-5 shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-1 sm:block" /></Link><Button className="shrink-0" variant="ghost" size="icon" aria-label={`Delete ${project.code}`} onClick={() => deleteProject(project.code)}><Trash2 /></Button></div>;
        })}
      </div>
    </div>
  );
}