"use client";

import { Building2, Plus, RotateCcw, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { resetOrganizationSettings, updateOrganizationSettings, useOrganizationSettings } from "@/lib/organization-store";
import { cn } from "@/lib/utils";

const control = "h-10 w-full rounded-md border bg-surface px-3 text-sm text-foreground shadow-sm outline-none focus:border-accent";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return <label className="space-y-1.5"><span className="text-sm font-semibold">{label}</span>{children}{hint && <span className="block text-xs text-muted">{hint}</span>}</label>;
}

export function OrganizationSettingsLive() {
  const settings = useOrganizationSettings();
  const totalWeight = settings.scheduleWeight + settings.budgetWeight + settings.riskWeight;
  const update = (patch: Partial<typeof settings>) => updateOrganizationSettings((current) => ({ ...current, ...patch }));
  function addTeam() {
    const next = settings.teams.length + 1;
    update({ teams: [...settings.teams, { id: `TEAM-${String(next).padStart(3, "0")}`, name: "New team", lead: "" }] });
  }
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b pb-5"><div className="flex items-start gap-3"><span className="flex size-10 items-center justify-center rounded-md bg-gradient-to-br from-cyan-500 to-violet-600 text-white shadow-sm"><Building2 className="size-5" /></span><div><p className="text-xs font-semibold text-muted">PUBLIC-MVP CONFIGURATION</p><h1 className="text-2xl font-semibold">Organization Settings</h1><p className="mt-1 text-sm text-muted">Changes auto-save in this browser and update the global header and reporting defaults.</p></div></div><div className="flex items-center gap-2"><Badge>AUTO-SAVED</Badge><Button variant="outline" onClick={resetOrganizationSettings}><RotateCcw /> Reset</Button></div></div>

      <section className="rounded-md border bg-surface p-5 shadow-sm"><h2 className="text-lg font-semibold">Organization profile</h2><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Organization name"><input className={control} value={settings.name} onChange={(event) => update({ name: event.target.value })} /></Field>
        <Field label="Short name"><input className={control} value={settings.shortName} onChange={(event) => update({ shortName: event.target.value })} /></Field>
        <Field label="Leadership email"><input className={control} type="email" value={settings.leadershipEmail} onChange={(event) => update({ leadershipEmail: event.target.value })} /></Field>
        <Field label="Default currency"><select className={control} value={settings.defaultCurrency} onChange={(event) => update({ defaultCurrency: event.target.value })}>{["USD","EUR","GBP","CAD","AUD","JPY"].map((value)=><option key={value}>{value}</option>)}</select></Field>
        <Field label="Timezone"><select className={control} value={settings.timezone} onChange={(event) => update({ timezone: event.target.value })}>{["America/Los_Angeles","America/Denver","America/Chicago","America/New_York","Europe/London","Asia/Singapore","Asia/Tokyo","Australia/Sydney"].map((value)=><option key={value}>{value}</option>)}</select></Field>
        <Field label="Fiscal year starts"><select className={control} value={settings.fiscalYearStart} onChange={(event) => update({ fiscalYearStart: event.target.value })}>{["January","April","July","October"].map((value)=><option key={value}>{value}</option>)}</select></Field>
        <Field label="Reporting cadence"><select className={control} value={settings.reportingCadence} onChange={(event) => update({ reportingCadence: event.target.value as typeof settings.reportingCadence })}>{["WEEKLY","BIWEEKLY","MONTHLY"].map((value)=><option key={value}>{value}</option>)}</select></Field>
        <Field label="Week starts on"><select className={control} value={settings.weekStartsOn} onChange={(event) => update({ weekStartsOn: event.target.value as typeof settings.weekStartsOn })}><option>MONDAY</option><option>SUNDAY</option></select></Field>
        <Field label="Maximum upload (MB)" hint="Applied as the organization default for workbook intake."><input className={control} type="number" min="1" max="100" value={settings.maxUploadMb} onChange={(event) => update({ maxUploadMb: Number(event.target.value) })} /></Field>
      </div></section>

      <section className="rounded-md border bg-surface p-5 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold">Health score weights</h2><p className="mt-1 text-sm text-muted">Schedule, budget, and risk must total 100%.</p></div><Badge className={cn(totalWeight === 100 ? "text-rag-green" : "text-rag-red")}>{totalWeight}% TOTAL</Badge></div><div className="mt-5 grid gap-4 sm:grid-cols-3">{([ ["Schedule", "scheduleWeight"], ["Budget", "budgetWeight"], ["Risk", "riskWeight"] ] as const).map(([label, key]) => <Field key={key} label={`${label} weight`}><div className="flex items-center gap-3"><input className="min-w-0 flex-1 accent-accent" type="range" min="0" max="100" value={settings[key]} onChange={(event) => update({ [key]: Number(event.target.value) })} /><input className={cn(control,"w-20")} type="number" min="0" max="100" value={settings[key]} onChange={(event) => update({ [key]: Number(event.target.value) })} /></div></Field>)}</div>{totalWeight !== 100 && <p role="alert" className="mt-4 rounded-md border border-red-300 bg-red-50 p-3 text-sm font-semibold text-red-900">Weights currently total {totalWeight}%. Adjust them to exactly 100% before using them for calculated health.</p>}</section>

      <section className="rounded-md border bg-surface p-5 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold">Teams</h2><p className="mt-1 text-sm text-muted">Manage the team names used in responsibility and reporting views.</p></div><Button onClick={addTeam}><Plus /> Add team</Button></div><div className="mt-4 overflow-x-auto rounded-md border"><table className="min-w-[700px] w-full text-sm"><thead className="bg-surface-muted text-left text-xs text-muted"><tr><th className="px-3 py-3">ID</th><th className="px-3 py-3">Team</th><th className="px-3 py-3">Lead</th><th /></tr></thead><tbody className="divide-y">{settings.teams.map((team) => <tr key={team.id}><td className="px-3 font-semibold">{team.id}</td><td className="px-2 py-2"><input className={control} value={team.name} onChange={(event) => update({ teams: settings.teams.map((item) => item.id === team.id ? { ...item, name: event.target.value } : item) })} /></td><td className="px-2"><input className={control} value={team.lead} onChange={(event) => update({ teams: settings.teams.map((item) => item.id === team.id ? { ...item, lead: event.target.value } : item) })} /></td><td className="px-2"><Button variant="ghost" size="icon" aria-label={`Delete ${team.id}`} onClick={() => update({ teams: settings.teams.filter((item) => item.id !== team.id) })}><Trash2 /></Button></td></tr>)}</tbody></table></div></section>
    </div>
  );
}
