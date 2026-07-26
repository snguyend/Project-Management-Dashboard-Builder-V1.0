"use client";

import { CalendarRange, CircleDollarSign, ClipboardList, LayoutDashboard, Plus, ShieldAlert, Trash2, Users } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  calculateProjectMetrics,
  createRecordId,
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
  updatePortfolioData,
  usePortfolioData,
} from "@/lib/portfolio-store";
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
const control = "h-9 min-w-24 rounded-md border bg-surface px-2 text-sm text-foreground outline-none focus:border-accent";
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function statusTone(status: string) {
  return status === "CLOSED" || status === "AVAILABLE" ? "border-emerald-300 bg-emerald-50 text-emerald-900" : status === "MITIGATING" || status === "BALANCED" ? "border-amber-300 bg-amber-50 text-amber-950" : status === "OPEN" || status === "OVERLOADED" ? "border-red-300 bg-red-50 text-red-900" : "";
}

function updateProject(code: string, patch: Partial<PortfolioProject>) {
  updatePortfolioData((data) => ({ ...data, projects: data.projects.map((project) => project.code === code ? { ...project, ...patch } : project) }));
}

function replaceRows<K extends "tasks" | "risks" | "resources" | "budget">(key: K, rows: PortfolioData[K]) {
  updatePortfolioData((data) => ({ ...data, [key]: rows }));
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="space-y-1.5"><span className="text-xs font-semibold text-muted">{label}</span>{children}</label>;
}

function OverviewTab({ project, metrics }: { project: PortfolioProject; metrics: ReturnType<typeof calculateProjectMetrics> }) {
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
      <section className="rounded-md border bg-surface p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between"><div><h2 className="font-semibold">Project information</h2><p className="mt-1 text-xs text-muted">Changes auto-save in this browser.</p></div><Badge>AUTO-SAVED</Badge></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Project name"><input className={cn(control,"w-full")} value={project.name} onChange={(event)=>updateProject(project.code,{name:event.target.value})}/></Field>
          <Field label="Manager"><input className={cn(control,"w-full")} value={project.manager} onChange={(event)=>updateProject(project.code,{manager:event.target.value})}/></Field>
          <Field label="Status"><select className={cn(control,"w-full")} value={project.status} onChange={(event)=>updateProject(project.code,{status:event.target.value as PortfolioProject["status"]})}>{["NOT_STARTED","IN_PROGRESS","ON_HOLD","COMPLETED","CANCELLED"].map((value)=><option key={value}>{value}</option>)}</select></Field>
          <Field label="Client"><input className={cn(control,"w-full")} value={project.client} onChange={(event)=>updateProject(project.code,{client:event.target.value})}/></Field>
          <Field label="Department"><input className={cn(control,"w-full")} value={project.department} onChange={(event)=>updateProject(project.code,{department:event.target.value})}/></Field>
          <Field label="Priority"><select className={cn(control,"w-full")} value={project.priority} onChange={(event)=>updateProject(project.code,{priority:event.target.value as PortfolioProject["priority"]})}>{["LOW","MEDIUM","HIGH","CRITICAL"].map((value)=><option key={value}>{value}</option>)}</select></Field>
          <Field label="Region"><input className={cn(control,"w-full")} value={project.region} onChange={(event)=>updateProject(project.code,{region:event.target.value})}/></Field>
          <Field label="Location"><input className={cn(control,"w-full")} value={project.location} onChange={(event)=>updateProject(project.code,{location:event.target.value})}/></Field>
          <Field label="Percent complete"><input className={cn(control,"w-full")} type="number" min="0" max="100" value={project.percentComplete} onChange={(event)=>updateProject(project.code,{percentComplete:Number(event.target.value)})}/></Field>
          <Field label="Start date"><input className={cn(control,"w-full")} type="date" value={project.startDate} onChange={(event)=>updateProject(project.code,{startDate:event.target.value})}/></Field>
          <Field label="End date"><input className={cn(control,"w-full")} type="date" value={project.endDate} onChange={(event)=>updateProject(project.code,{endDate:event.target.value})}/></Field>
          <Field label="Planned budget"><input className={cn(control,"w-full")} type="number" min="0" value={project.plannedBudget} onChange={(event)=>updateProject(project.code,{plannedBudget:Number(event.target.value)})}/></Field>
        </div>
      </section>
      <aside className="space-y-3">
        {[ ["Health score",`${metrics.healthScore}/100`], ["RAG status",metrics.rag], ["Budget actual",currency.format(metrics.actual)], ["Budget variance",currency.format(metrics.budgetVariance)], ["SPI",metrics.spi.toFixed(2)], ["CPI",metrics.cpi.toFixed(2)], ["Risk exposure",metrics.riskExposure], ["Overdue tasks",String(metrics.overdueTasks)] ].map(([label,value])=><div key={label} className="rounded-md border bg-surface p-4 shadow-sm"><p className="text-xs font-semibold text-muted">{label}</p><p className="mt-1 text-lg font-semibold">{value}</p></div>)}
      </aside>
    </div>
  );
}

function TableShell({ title, description, onAdd, children }: { title: string; description: string; onAdd: () => void; children: React.ReactNode }) {
  return <section className="space-y-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-semibold">{title}</h2><p className="mt-1 text-sm text-muted">{description}</p></div><Button onClick={onAdd}><Plus /> Add row</Button></div><div className="overflow-x-auto rounded-md border bg-surface">{children}</div></section>;
}

function TasksTab({ data, code }: { data: PortfolioData; code: string }) {
  const rows = data.tasks.filter((task) => task.projectCode === code);
  const update = (id: string, patch: Partial<PortfolioTask>) => replaceRows("tasks", data.tasks.map((task)=>task.id===id?{...task,...patch}:task));
  const add = () => replaceRows("tasks", [...data.tasks,{id:createRecordId("T"),projectCode:code,name:"New task",status:"TODO",startDate:new Date().toISOString().slice(0,10),dueDate:new Date().toISOString().slice(0,10),percentComplete:0,owner:"",priority:"MEDIUM",milestone:false}]);
  return <TableShell title="Tasks" description="Edit task ownership, dates, status, priority, milestones, and progress." onAdd={add}><table className="min-w-[1180px] w-full text-sm"><thead className="bg-surface-muted text-left text-xs text-muted"><tr>{["ID","Task","Owner","Status","Start","Due","Complete %","Priority","Milestone",""].map((header)=><th key={header} className="px-3 py-3 font-semibold">{header}</th>)}</tr></thead><tbody className="divide-y">{rows.map((task)=><tr key={task.id}><td className="px-3 py-2 font-semibold">{task.id}</td><td className="px-2 py-2"><input aria-label={`${task.id} task name`} className={cn(control,"w-56")} value={task.name} onChange={(event)=>update(task.id,{name:event.target.value})}/></td><td className="px-2"><input aria-label={`${task.id} owner`} className={cn(control,"w-36")} value={task.owner} onChange={(event)=>update(task.id,{owner:event.target.value})}/></td><td className="px-2"><select className={control} value={task.status} onChange={(event)=>update(task.id,{status:event.target.value as PortfolioTask["status"]})}>{["TODO","IN_PROGRESS","BLOCKED","DONE"].map((value)=><option key={value}>{value}</option>)}</select></td><td className="px-2"><input className={control} type="date" value={task.startDate} onChange={(event)=>update(task.id,{startDate:event.target.value})}/></td><td className="px-2"><input className={control} type="date" value={task.dueDate} onChange={(event)=>update(task.id,{dueDate:event.target.value})}/></td><td className="px-2"><input aria-label={`${task.id} completion`} className={cn(control,"w-24")} type="number" min="0" max="100" value={task.percentComplete} onChange={(event)=>update(task.id,{percentComplete:Number(event.target.value)})}/></td><td className="px-2"><select className={control} value={task.priority} onChange={(event)=>update(task.id,{priority:event.target.value as PortfolioTask["priority"]})}>{["LOW","MEDIUM","HIGH","CRITICAL"].map((value)=><option key={value}>{value}</option>)}</select></td><td className="px-2 text-center"><input aria-label={`${task.id} milestone`} type="checkbox" checked={task.milestone} onChange={(event)=>update(task.id,{milestone:event.target.checked})}/></td><td className="px-2"><Button variant="ghost" size="icon" aria-label={`Delete ${task.id}`} onClick={()=>replaceRows("tasks",data.tasks.filter((row)=>row.id!==task.id))}><Trash2 /></Button></td></tr>)}</tbody></table></TableShell>;
}

function RisksTab({ data, code }: { data: PortfolioData; code: string }) {
  const rows=data.risks.filter((risk)=>risk.projectCode===code); const update=(id:string,patch:Partial<PortfolioRisk>)=>replaceRows("risks",data.risks.map((risk)=>risk.id===id?{...risk,...patch}:risk));
  const add=()=>replaceRows("risks",[...data.risks,{id:createRecordId("R"),projectCode:code,title:"New risk",probability:1,impact:1,status:"OPEN",mitigation:"",eta:"",category:"Scope",owner:""}]);
  return <TableShell title="Risks" description="Risk score and severity recalculate from probability × impact." onAdd={add}><table className="min-w-[1430px] w-full text-sm"><thead className="bg-surface-muted text-left text-xs text-muted"><tr>{["ID","Risk","Category","Owner","Probability","Impact","Score","Status","Mitigation","ETA",""] .map((h)=><th key={h} className="px-3 py-3">{h}</th>)}</tr></thead><tbody className="divide-y">{rows.map((risk)=><tr key={risk.id}><td className="px-3 font-semibold">{risk.id}</td><td className="px-2 py-2"><input className={cn(control,"w-52")} value={risk.title} onChange={(e)=>update(risk.id,{title:e.target.value})}/></td><td className="px-2"><select aria-label={`${risk.id} category`} className={cn(control,"w-32")} value={risk.category} onChange={(e)=>update(risk.id,{category:e.target.value})}>{RISK_CATEGORIES.map((value)=><option key={value}>{value}</option>)}</select></td><td className="px-2"><input className={cn(control,"w-36")} value={risk.owner} onChange={(e)=>update(risk.id,{owner:e.target.value})}/></td><td className="px-2"><input className={cn(control,"w-20")} type="number" min="1" max="5" value={risk.probability} onChange={(e)=>update(risk.id,{probability:Number(e.target.value)})}/></td><td className="px-2"><input className={cn(control,"w-20")} type="number" min="1" max="5" value={risk.impact} onChange={(e)=>update(risk.id,{impact:Number(e.target.value)})}/></td><td className="px-3 font-semibold">{risk.probability*risk.impact}</td><td className="px-2"><select aria-label={`${risk.id} status`} className={cn(control,statusTone(risk.status))} value={risk.status} onChange={(e)=>update(risk.id,{status:e.target.value as PortfolioRisk["status"]})}>{RISK_STATUSES.map((value)=><option key={value}>{value}</option>)}</select></td><td className="px-2"><input className={cn(control,"w-72")} value={risk.mitigation} onChange={(e)=>update(risk.id,{mitigation:e.target.value})}/></td><td className="px-2"><input aria-label={`${risk.id} ETA`} className={control} type="date" value={risk.eta} onChange={(e)=>update(risk.id,{eta:e.target.value})}/></td><td className="px-2"><Button variant="ghost" size="icon" aria-label={`Delete ${risk.id}`} onClick={()=>replaceRows("risks",data.risks.filter((row)=>row.id!==risk.id))}><Trash2 /></Button></td></tr>)}</tbody></table></TableShell>;
}

function ResourcesTab({data,code}:{data:PortfolioData;code:string}){
  const rows=data.resources.filter((r)=>r.projectCode===code);const update=(id:string,patch:Partial<PortfolioResource>)=>replaceRows("resources",data.resources.map((r)=>r.id===id?{...r,...patch}:r));
  const add=()=>replaceRows("resources",[...data.resources,{id:createRecordId("RES"),projectCode:code,name:"New resource",role:"",department:"IT",allocationPct:0,capacityHours:160,allocatedHours:0,status:"AVAILABLE",startDate:new Date().toISOString().slice(0,10),endDate:new Date().toISOString().slice(0,10)}]);
  return <TableShell title="Resources" description="Track assignment, capacity, hours, utilization, department, and editable workload status." onAdd={add}><table className="min-w-[1320px] w-full text-sm"><thead className="bg-surface-muted text-left text-xs text-muted"><tr>{["ID","Name","Role","Department","Allocation %","Capacity h","Allocated h","Utilization","Status","Start","End",""] .map((h)=><th key={h} className="px-3 py-3">{h}</th>)}</tr></thead><tbody className="divide-y">{rows.map((r)=><tr key={r.id}><td className="px-3 font-semibold">{r.id}</td><td className="px-2 py-2"><input className={cn(control,"w-36")} value={r.name} onChange={(e)=>update(r.id,{name:e.target.value})}/></td><td className="px-2"><input className={cn(control,"w-36")} value={r.role} onChange={(e)=>update(r.id,{role:e.target.value})}/></td><td className="px-2"><select aria-label={`${r.id} department`} className={cn(control,"w-36")} value={r.department} onChange={(e)=>update(r.id,{department:e.target.value})}>{DEPARTMENTS.map((value)=><option key={value}>{value}</option>)}</select></td>{(["allocationPct","capacityHours","allocatedHours"] as const).map((field)=><td key={field} className="px-2"><input className={cn(control,"w-24")} type="number" min="0" value={r[field]} onChange={(e)=>update(r.id,{[field]:Number(e.target.value)})}/></td>)}<td className="px-3 font-semibold">{r.capacityHours?`${((r.allocatedHours/r.capacityHours)*100).toFixed(0)}%` : "0%"}</td><td className="px-2"><select aria-label={`${r.id} status`} className={cn(control,"w-32",statusTone(r.status))} value={r.status} onChange={(e)=>update(r.id,{status:e.target.value as PortfolioResource["status"]})}>{RESOURCE_STATUSES.map((value)=><option key={value}>{value}</option>)}</select></td><td className="px-2"><input className={control} type="date" value={r.startDate} onChange={(e)=>update(r.id,{startDate:e.target.value})}/></td><td className="px-2"><input className={control} type="date" value={r.endDate} onChange={(e)=>update(r.id,{endDate:e.target.value})}/></td><td className="px-2"><Button variant="ghost" size="icon" aria-label={`Delete ${r.id}`} onClick={()=>replaceRows("resources",data.resources.filter((row)=>row.id!==r.id))}><Trash2/></Button></td></tr>)}</tbody></table></TableShell>;
}

function BudgetTab({data,code}:{data:PortfolioData;code:string}){
  const rows=data.budget.filter((line)=>line.projectCode===code);const update=(id:string,patch:Partial<PortfolioBudgetLine>)=>replaceRows("budget",data.budget.map((line)=>line.id===id?{...line,...patch}:line));
  const add=()=>replaceRows("budget",[...data.budget,{id:createRecordId("B"),projectCode:code,category:"New budget line",planned:0,actual:0,forecast:0,month:new Date().toISOString().slice(0,7)}]);
  return <TableShell title="Budget" description="Edit planned, actual, and forecast values; project and Dashboard metrics update live." onAdd={add}><table className="min-w-[900px] w-full text-sm"><thead className="bg-surface-muted text-left text-xs text-muted"><tr>{["ID","Category","Month","Planned","Actual","Forecast","Variance",""] .map((h)=><th key={h} className="px-3 py-3">{h}</th>)}</tr></thead><tbody className="divide-y">{rows.map((line)=><tr key={line.id}><td className="px-3 font-semibold">{line.id}</td><td className="px-2 py-2"><input className={cn(control,"w-52")} value={line.category} onChange={(e)=>update(line.id,{category:e.target.value})}/></td><td className="px-2"><input className={control} type="month" value={line.month} onChange={(e)=>update(line.id,{month:e.target.value})}/></td>{(["planned","actual","forecast"] as const).map((field)=><td key={field} className="px-2"><input aria-label={`${line.id} ${field}`} className={cn(control,"w-32")} type="number" min="0" value={line[field]} onChange={(e)=>update(line.id,{[field]:Number(e.target.value)})}/></td>)}<td className={cn("px-3 font-semibold",line.planned-line.actual<0?"text-rag-red":"text-rag-green")}>{currency.format(line.planned-line.actual)}</td><td className="px-2"><Button variant="ghost" size="icon" aria-label={`Delete ${line.id}`} onClick={()=>replaceRows("budget",data.budget.filter((row)=>row.id!==line.id))}><Trash2/></Button></td></tr>)}</tbody></table></TableShell>;
}

function GanttTab({project,tasks}:{project:PortfolioProject;tasks:PortfolioTask[]}){
  const taskYears=tasks.flatMap((task)=>[Number(task.startDate.slice(0,4)),Number(task.dueDate.slice(0,4))]);
  const firstYear=Math.min(2026,Number(project.startDate.slice(0,4)),...taskYears);
  const lastYear=Math.max(2028,Number(project.endDate.slice(0,4)),...taskYears);
  const years=Array.from({length:lastYear-firstYear+1},(_,index)=>firstYear+index);
  const [selectedYear,setSelectedYear]=useState(Math.min(lastYear,Math.max(firstYear,Number(project.startDate.slice(0,4)))));
  const yearStart=Date.UTC(selectedYear,0,1);
  const yearEnd=Date.UTC(selectedYear+1,0,1);
  const yearSpan=yearEnd-yearStart;
  const months=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return <section className="space-y-4"><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-lg font-semibold">Project schedule</h2><p className="mt-1 text-sm text-muted">Select a year to inspect all 12 months. Task bars recalculate from the editable dates above.</p></div><label className="flex items-center gap-2 text-sm font-semibold">Timeline year<select aria-label="Timeline year" className={cn(control,"w-28")} value={selectedYear} onChange={(event)=>setSelectedYear(Number(event.target.value))}>{years.map((year)=><option key={year} value={year}>{year}</option>)}</select></label></div><div className="overflow-x-auto rounded-md border bg-surface"><div className="min-w-[1380px]"><div className="grid grid-cols-[230px_1fr] border-b bg-surface-muted"><div className="px-4 py-3 text-xs font-semibold text-muted">Task / owner</div><div className="grid grid-cols-12">{months.map((month)=><div key={month} className="border-l py-3 text-center text-xs font-semibold text-muted">{month}</div>)}</div></div>{tasks.map((task)=>{const taskStart=Date.parse(`${task.startDate}T00:00:00Z`);const taskEnd=Date.parse(`${task.dueDate}T00:00:00Z`)+86_400_000;const visibleStart=Math.max(yearStart,taskStart);const visibleEnd=Math.min(yearEnd,taskEnd);const visible=visibleEnd>visibleStart;const left=((visibleStart-yearStart)/yearSpan)*100;const width=((visibleEnd-visibleStart)/yearSpan)*100;return <div key={task.id} className="grid min-h-16 grid-cols-[230px_1fr] border-b last:border-b-0"><div className="px-4 py-3"><p className="truncate text-sm font-semibold">{task.id} · {task.name}</p><p className="mt-1 text-xs text-muted">{task.owner||"Unassigned"} · {task.percentComplete}%</p></div><div className="relative border-l bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px)] bg-[size:8.333333%_100%]">{visible?<div className="absolute top-1/2 h-7 -translate-y-1/2 overflow-hidden rounded-md border bg-surface-muted shadow-sm" title={`${task.name}: ${task.startDate} to ${task.dueDate}`} style={{left:`${left}%`,width:`${Math.max(0.8,width)}%`}}><div className="h-full rounded-md bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-600" style={{width:`${task.percentComplete}%`}}/><span className="absolute inset-0 flex items-center px-2 text-[10px] font-semibold text-white drop-shadow-sm">{width>12?`${task.startDate} → ${task.dueDate}`:""}</span></div>:<span className="absolute inset-0 flex items-center justify-center text-xs text-muted">No activity in {selectedYear}</span>}</div></div>})}</div></div><p className="text-xs text-muted">Scroll horizontally to review the complete January–December timeline for {selectedYear}.</p></section>;
}

export function ProjectDetailLive({code}:{code:string}){
  const data=usePortfolioData();const [activeTab,setActiveTab]=useState<TabId>("overview");const project=data.projects.find((item)=>item.code===code.toUpperCase());
  if(!project)return <div className="rounded-md border bg-surface p-8"><h1 className="text-xl font-semibold">Project not found</h1><p className="mt-2 text-sm text-muted">No workbook record matches {code}.</p></div>;
  const metrics=calculateProjectMetrics(data,project);const projectTasks=data.tasks.filter((task)=>task.projectCode===project.code);
  return <div className="mx-auto max-w-[1500px] space-y-6"><div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5"><div><p className="mb-1 text-xs font-semibold text-muted">EDITABLE PROJECT DETAIL</p><h1 className="text-2xl font-semibold">{project.code} · {project.name}</h1><p className="mt-2 text-sm text-muted">{project.manager} · {project.status} · {project.startDate} → {project.endDate}</p></div><div className="flex items-center gap-3"><Badge>{metrics.rag}</Badge><span className="text-sm font-semibold">Health {metrics.healthScore}</span><Badge>AUTO-SAVED</Badge></div></div><div role="tablist" aria-label="Project views" className="flex gap-1 overflow-x-auto border-b">{tabs.map((tab)=><button key={tab.id} role="tab" aria-selected={activeTab===tab.id} onClick={()=>setActiveTab(tab.id)} className={cn("group flex h-11 shrink-0 items-center gap-2 border-b-2 border-transparent px-3 text-sm font-semibold text-muted transition-all hover:-translate-y-0.5 hover:text-foreground",activeTab===tab.id&&"border-accent text-foreground")}><tab.icon className="size-4 transition-transform group-hover:scale-110 group-hover:-rotate-3"/>{tab.label}</button>)}</div>{activeTab==="overview"&&<OverviewTab project={project} metrics={metrics}/>} {activeTab==="tasks"&&<TasksTab data={data} code={project.code}/>} {activeTab==="risks"&&<RisksTab data={data} code={project.code}/>} {activeTab==="resources"&&<ResourcesTab data={data} code={project.code}/>} {activeTab==="budget"&&<BudgetTab data={data} code={project.code}/>} {activeTab==="gantt"&&<GanttTab project={project} tasks={projectTasks}/>}</div>;
}