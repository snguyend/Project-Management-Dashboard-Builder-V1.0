"use client";

import {
  BriefcaseBusiness,
  Building2,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  Files,
  FileDown,
  FileSpreadsheet,
  LayoutDashboard,
  Menu,
  Settings,
  ShieldAlert,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PortfolioSearch } from "@/components/portfolio-search";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { useOrganizationSettings } from "@/lib/organization-store";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, gradient: "from-cyan-500 to-blue-600" },
  { href: "/import", label: "Data Entry", icon: FileSpreadsheet, gradient: "from-blue-500 to-indigo-600" },
  { href: "/projects", label: "Projects", icon: BriefcaseBusiness, gradient: "from-fuchsia-500 to-indigo-600" },
  { href: "/tasks", label: "Tasks", icon: ClipboardList, gradient: "from-violet-500 to-blue-600" },
  { href: "/risks", label: "Risks", icon: ShieldAlert, gradient: "from-rose-500 to-fuchsia-600" },
  { href: "/resources", label: "Resources", icon: Users, gradient: "from-teal-500 to-cyan-600" },
  { href: "/budget", label: "Budget", icon: CircleDollarSign, gradient: "from-sky-500 to-violet-600" },
  { href: "/reports", label: "Reports", icon: FileDown, gradient: "from-indigo-500 to-fuchsia-600" },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const organization = useOrganizationSettings();

  const sidebar = (
    <aside
      className={cn(
        "flex h-screen flex-col border-r bg-surface transition-[width] duration-200",
        collapsed ? "w-14" : "w-52",
      )}
    >
      <div className="flex h-14 items-center border-b px-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-cyan-500 via-blue-600 to-fuchsia-600 text-sm font-bold text-white shadow-sm transition-transform duration-200 hover:scale-105 hover:-rotate-2">
          PM
        </div>
        {!collapsed && <span className="ml-3 text-sm font-semibold">Project Management</span>}
      </div>
      <nav aria-label="Primary" className="flex-1 space-y-0.5 overflow-y-auto p-2">
        {navigation.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "group flex h-10 items-center gap-3 rounded-md px-2.5 text-sm text-foreground transition-all duration-200 hover:translate-x-0.5 hover:bg-surface-muted",
                active && "bg-surface-muted font-semibold",
              )}
            >
              <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-md bg-gradient-to-br text-white shadow-sm transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3", item.gradient)}>
                <item.icon aria-hidden className="size-4" />
              </span>
              {!collapsed && item.label}
            </Link>
          );
        })}
        <div className="my-3 border-t" />
        <Link
          href="/settings/members"
          className="group flex h-10 items-center gap-3 rounded-md px-2.5 text-sm text-foreground transition-all duration-200 hover:translate-x-0.5 hover:bg-surface-muted"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-slate-500 to-indigo-600 text-white shadow-sm transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3">
            <Settings aria-hidden className="size-4" />
          </span>
          {!collapsed && "Members & Roles"}
        </Link>
        <Link
          href="/settings/org"
          className="group flex h-10 items-center gap-3 rounded-md px-2.5 text-sm text-foreground transition-all duration-200 hover:translate-x-0.5 hover:bg-surface-muted"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-cyan-600 to-violet-600 text-white shadow-sm transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3">
            <Building2 aria-hidden className="size-4" />
          </span>
          {!collapsed && "Organization"}
        </Link>
        <div className="my-3 border-t" />
        <Link
          href="/data-exchange"
          className={cn(
            "group flex h-10 items-center gap-3 rounded-md px-2.5 text-sm text-foreground transition-all duration-200 hover:translate-x-0.5 hover:bg-surface-muted",
            pathname === "/data-exchange" && "bg-surface-muted font-semibold",
          )}
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-blue-500 to-fuchsia-600 text-white shadow-sm transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3">
            <Files aria-hidden className="size-4" />
          </span>
          {!collapsed && "Import / Export"}
        </Link>
      </nav>
      <Button
        variant="ghost"
        size="icon"
        className="m-3 hidden self-end lg:inline-flex"
        onClick={() => setCollapsed((value) => !value)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? <ChevronRight /> : <ChevronLeft />}
      </Button>
    </aside>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <div className="sticky top-0 hidden h-screen shrink-0 xl:block">{sidebar}</div>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex xl:hidden">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/30"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10">{sidebar}</div>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-surface px-3 lg:px-5">
          <Button
            variant="ghost"
            size="icon"
            className="bg-gradient-to-br from-blue-500 to-fuchsia-600 text-white shadow-sm transition-all duration-200 hover:scale-105 hover:-rotate-3 xl:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
          >
            <Menu />
          </Button>
          <div className="group flex min-w-0 items-center gap-2 text-sm">
            <span className="flex size-7 items-center justify-center rounded-md bg-gradient-to-br from-cyan-500 to-violet-600 text-white shadow-sm transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3">
              <Building2 aria-hidden className="size-4" />
            </span>
            <span className="truncate font-semibold">Project Management</span>
            <span className="hidden truncate text-muted xl:inline">/ {organization.name}</span>
          </div>
          <PortfolioSearch />
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <ThemeSwitcher />
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">Open workspace</p>
              <p className="text-xs text-muted">Authentication deferred</p>
            </div>
            <Badge>PUBLIC MVP</Badge>
          </div>
        </header>
        <main className="p-3 sm:p-4 lg:p-5 2xl:p-6"><div className="workspace-viewport">{children}</div></main>
      </div>
    </div>
  );
}