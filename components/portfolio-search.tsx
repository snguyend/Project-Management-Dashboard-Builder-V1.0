"use client";

import { CircleDollarSign, ClipboardList, FileSpreadsheet, FolderKanban, LayoutDashboard, Search, ShieldAlert, Users, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { usePortfolioData } from "@/lib/portfolio-store";
import { cn } from "@/lib/utils";

const pages = [
  { title: "Dashboard", detail: "Portfolio KPIs, health, budget, risks, and resources", href: "/dashboard", type: "Page", icon: LayoutDashboard },
  { title: "Data Entry", detail: "Create records, review data quality, and open registers", href: "/import", type: "Page", icon: FileSpreadsheet },
  { title: "Projects", detail: "Project portfolio register", href: "/projects", type: "Page", icon: FolderKanban },
  { title: "Tasks", detail: "Task register, owners, dates, and milestones", href: "/tasks", type: "Page", icon: ClipboardList },
  { title: "Risks", detail: "Risk register, mitigation, ETA, and heat map", href: "/risks", type: "Page", icon: ShieldAlert },
  { title: "Resources", detail: "Resource allocation, department, and workload", href: "/resources", type: "Page", icon: Users },
  { title: "Budget", detail: "Monthly planned, actual, and forecast costs", href: "/budget", type: "Page", icon: CircleDollarSign },
] as const;

type SearchResult = { key: string; title: string; detail: string; href: string; type: string; icon: typeof Search; terms: string };

export function PortfolioSearch() {
  const data = usePortfolioData();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(0);

  const records: SearchResult[] = [
    ...pages.map((page) => ({ ...page, key: `page-${page.href}`, terms: `${page.title} ${page.detail} ${page.type}` })),
    ...data.projects.map((project) => ({ key: `project-${project.code}`, title: `${project.code} · ${project.name}`, detail: `${project.manager} · ${project.status} · ${project.department}`, href: `/projects/${project.code}`, type: "Project", icon: FolderKanban, terms: Object.values(project).join(" ") })),
    ...data.tasks.map((task) => ({ key: `task-${task.id}`, title: `${task.id} · ${task.name}`, detail: `${task.projectCode} · ${task.owner || "Unassigned"} · ${task.status}`, href: "/tasks", type: "Task", icon: ClipboardList, terms: Object.values(task).join(" ") })),
    ...data.risks.map((risk) => ({ key: `risk-${risk.id}`, title: `${risk.id} · ${risk.title}`, detail: `${risk.projectCode} · ${risk.category} · ${risk.status} · ETA ${risk.eta || "not set"}`, href: "/risks", type: "Risk", icon: ShieldAlert, terms: Object.values(risk).join(" ") })),
    ...data.resources.map((resource) => ({ key: `resource-${resource.id}`, title: `${resource.id} · ${resource.name}`, detail: `${resource.projectCode} · ${resource.role} · ${resource.department} · ${resource.status}`, href: "/resources", type: "Resource", icon: Users, terms: Object.values(resource).join(" ") })),
    ...data.budget.map((line) => ({ key: `budget-${line.id}`, title: `${line.id} · ${line.category}`, detail: `${line.projectCode} · ${line.month} · planned ${line.planned} · actual ${line.actual}`, href: "/budget", type: "Budget", icon: CircleDollarSign, terms: Object.values(line).join(" ") })),
  ];
  const tokens = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results = tokens.length ? records.filter((record) => tokens.every((token) => `${record.title} ${record.detail} ${record.terms}`.toLowerCase().includes(token))) : pages.map((page) => ({ ...page, key: `page-${page.href}`, terms: page.detail })) as SearchResult[];

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.key === "/" && !event.ctrlKey && !event.metaKey) || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k")) {
        if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLSelectElement) return;
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  function choose(result: SearchResult) {
    setQuery("");
    setOpen(false);
    router.push(result.href);
  }

  return (
    <>
      <button type="button" aria-label="Open portfolio search" className="ml-auto flex size-9 shrink-0 items-center justify-center rounded-md border bg-surface-muted text-accent md:hidden" onClick={() => { setOpen(true); window.setTimeout(() => inputRef.current?.focus(), 0); }}><Search className="size-4" /></button>
      <div className={cn("relative ml-auto w-auto md:w-full md:max-w-md", open ? "fixed inset-x-3 top-16 z-50 block max-w-none md:relative md:inset-auto md:top-auto md:max-w-md" : "hidden md:block")}>
      <div className={cn("flex h-10 items-center gap-2 rounded-md border bg-surface-muted px-2 shadow-sm transition-colors focus-within:border-accent focus-within:bg-surface", open && "border-accent bg-surface")}>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-cyan-500 to-blue-600 text-white">
          <Search aria-hidden className="size-4" />
        </span>
        <input
          ref={inputRef}
          role="combobox"
          aria-label="Search portfolio"
          aria-expanded={open}
          aria-controls="portfolio-search-results"
          className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
          placeholder="Search projects, tasks, risks, resources…"
          value={query}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          onChange={(event) => { setQuery(event.target.value); setSelected(0); }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") { event.preventDefault(); setSelected((value) => Math.min(results.length - 1, value + 1)); }
            if (event.key === "ArrowUp") { event.preventDefault(); setSelected((value) => Math.max(0, value - 1)); }
            if (event.key === "Enter" && results[selected]) { event.preventDefault(); choose(results[selected]); }
            if (event.key === "Escape") { setOpen(false); inputRef.current?.blur(); }
          }}
        />
        {query ? <button type="button" aria-label="Clear search" className="text-muted hover:text-foreground" onMouseDown={(event) => event.preventDefault()} onClick={() => setQuery("")}><X className="size-4" /></button> : <kbd className="rounded border bg-surface px-1.5 py-0.5 text-[10px] text-muted">/</kbd>}
      </div>
      {open && <div id="portfolio-search-results" role="listbox" className="absolute right-0 top-12 z-50 max-h-[70vh] w-full min-w-0 overflow-y-auto rounded-md border bg-surface p-2 shadow-xl md:min-w-[360px]">
        <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-muted"><span>{query ? `${results.length} matches` : "Quick navigation"}</span><span>All portfolio records</span></div>
        {results.length ? results.map((result, index) => <button key={result.key} type="button" role="option" aria-selected={selected === index} onMouseDown={(event) => event.preventDefault()} onMouseEnter={() => setSelected(index)} onClick={() => choose(result)} className={cn("flex w-full items-center gap-3 rounded-md px-2 py-2 text-left", selected === index ? "bg-surface-muted" : "hover:bg-surface-muted")}><span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-surface-muted text-accent"><result.icon className="size-4" /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{result.title}</span><span className="block truncate text-xs text-muted">{result.detail}</span></span><span className="shrink-0 text-[10px] font-semibold text-muted">{result.type}</span></button>) : <div className="px-4 py-8 text-center"><p className="text-sm font-semibold">No portfolio records found</p><p className="mt-1 text-xs text-muted">Try a project code, owner, category, status, month, or keyword.</p></div>}
      </div>}
      </div>
    </>
  );
}
