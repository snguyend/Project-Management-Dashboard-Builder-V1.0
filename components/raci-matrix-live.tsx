"use client";

import { Plus, Trash2, UserRoundCog } from "lucide-react";
import { useSyncExternalStore } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type RaciValue = "R" | "A" | "C" | "I" | "—";
interface Member { id: string; name: string; email: string; role: "OWNER" | "ADMIN" | "PM" | "CONTRIBUTOR" | "VIEWER"; team: string }
interface RaciState { members: Member[]; matrix: Record<string, Record<string, RaciValue>> }

const activities = ["Portfolio governance", "Project delivery", "Task updates", "Risk response", "Budget approval", "Executive reporting"];
const initialMembers: Member[] = [
  { id: "M-001", name: "Priya Shah", email: "priya@example.com", role: "OWNER", team: "PMO" },
  { id: "M-002", name: "Marco Ruiz", email: "marco@example.com", role: "PM", team: "Delivery" },
  { id: "M-003", name: "Tara Singh", email: "tara@example.com", role: "CONTRIBUTOR", team: "Operations" },
  { id: "M-004", name: "Ellen Park", email: "ellen@example.com", role: "VIEWER", team: "Executive" },
];
const assignments: RaciValue[] = ["A", "R", "C", "I"];
const initialState: RaciState = {
  members: initialMembers,
  matrix: Object.fromEntries(activities.map((activity, rowIndex) => [activity, Object.fromEntries(initialMembers.map((member, memberIndex) => [member.id, assignments[(rowIndex + memberIndex) % assignments.length]]))])),
};
const KEY = "pm-raci-v1";
const EVENT = "pm-raci-change";
let state = initialState;
let hydrated = false;

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  const saved = localStorage.getItem(KEY);
  if (saved) {
    try { state = JSON.parse(saved) as RaciState; } catch { state = initialState; }
  }
}
function subscribe(callback: () => void) {
  hydrate();
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => { window.removeEventListener(EVENT, callback); window.removeEventListener("storage", callback); };
}
function snapshot() { hydrate(); return state; }
function commit(next: RaciState) { state = next; localStorage.setItem(KEY, JSON.stringify(next)); window.dispatchEvent(new Event(EVENT)); }
const colors: Record<RaciValue, string> = { R: "bg-blue-500 text-white", A: "bg-fuchsia-600 text-white", C: "bg-amber-300 text-amber-950", I: "bg-cyan-200 text-cyan-950", "—": "bg-surface-muted text-muted" };
const colorHex: Record<RaciValue, string> = { R: "#3b82f6", A: "#c026d3", C: "#fcd34d", I: "#a5f3fc", "—": "#e5e7eb" };

export function RaciMatrixLive() {
  const data = useSyncExternalStore(subscribe, snapshot, () => initialState);
  const updateMember = (id: string, patch: Partial<Member>) => commit({ ...data, members: data.members.map((member) => member.id === id ? { ...member, ...patch } : member) });
  function addMember() {
    const id = `M-${String(data.members.length + 1).padStart(3, "0")}`;
    const member: Member = { id, name: "New member", email: "", role: "CONTRIBUTOR", team: "" };
    commit({ members: [...data.members, member], matrix: Object.fromEntries(Object.entries(data.matrix).map(([activity, row]) => [activity, { ...row, [id]: "I" }])) });
  }
  function removeMember(id: string) {
    commit({ members: data.members.filter((member) => member.id !== id), matrix: Object.fromEntries(Object.entries(data.matrix).map(([activity, row]) => { const next = { ...row }; delete next[id]; return [activity, next]; })) });
  }
  function updateCell(activity: string, id: string, value: RaciValue) {
    commit({ ...data, matrix: { ...data.matrix, [activity]: { ...data.matrix[activity], [id]: value } } });
  }
  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b pb-5">
        <div className="flex items-start gap-3"><span className="flex size-10 items-center justify-center rounded-md bg-gradient-to-br from-fuchsia-500 to-blue-600 text-white shadow-sm"><UserRoundCog className="size-5" /></span><div><p className="text-xs font-semibold text-muted">ORGANIZATION RESPONSIBILITY MODEL</p><h1 className="text-2xl font-semibold">Members & Roles</h1><p className="mt-1 text-sm text-muted">Plan ownership with a color-coded RACI matrix. Authentication remains deferred.</p></div></div>
        <Button onClick={addMember}><Plus /> Add member</Button>
      </div>
      <section className="space-y-3">
        <div className="flex flex-wrap gap-2"><Badge className={colors.R}>R · Responsible</Badge><Badge className={colors.A}>A · Accountable</Badge><Badge className={colors.C}>C · Consulted</Badge><Badge className={colors.I}>I · Informed</Badge></div>
        <div className="overflow-x-auto rounded-md border bg-surface"><table className="min-w-[1050px] w-full text-sm"><thead className="bg-surface-muted text-left text-xs text-muted"><tr>{["ID", "Member", "Email", "App role", "Team", ""].map((header) => <th key={header} className="px-3 py-3">{header}</th>)}</tr></thead><tbody className="divide-y">{data.members.map((member) => <tr key={member.id}><td className="px-3 font-semibold">{member.id}</td><td className="px-2 py-2"><input className="h-9 w-40 rounded-md border bg-surface px-2" value={member.name} onChange={(event) => updateMember(member.id, { name: event.target.value })} /></td><td className="px-2"><input className="h-9 w-52 rounded-md border bg-surface px-2" value={member.email} onChange={(event) => updateMember(member.id, { email: event.target.value })} /></td><td className="px-2"><select className="h-9 rounded-md border bg-surface px-2" value={member.role} onChange={(event) => updateMember(member.id, { role: event.target.value as Member["role"] })}>{["OWNER", "ADMIN", "PM", "CONTRIBUTOR", "VIEWER"].map((role) => <option key={role}>{role}</option>)}</select></td><td className="px-2"><input className="h-9 w-36 rounded-md border bg-surface px-2" value={member.team} onChange={(event) => updateMember(member.id, { team: event.target.value })} /></td><td className="px-2"><Button variant="ghost" size="icon" aria-label={`Delete ${member.id}`} onClick={() => removeMember(member.id)}><Trash2 /></Button></td></tr>)}</tbody></table></div>
      </section>
      <section>
        <div className="mb-3"><h2 className="text-lg font-semibold">RACI matrix</h2><p className="mt-1 text-sm text-muted">Each activity should have one Accountable owner and at least one Responsible contributor.</p></div>
        <div className="overflow-x-auto rounded-md border bg-surface"><table className="min-w-[900px] w-full text-sm"><thead className="bg-surface-muted"><tr><th className="sticky left-0 z-10 bg-surface-muted px-4 py-3 text-left">Activity</th>{data.members.map((member) => <th key={member.id} className="min-w-36 px-3 py-3 text-center"><span className="block font-semibold">{member.name}</span><span className="text-xs font-normal text-muted">{member.role}</span></th>)}</tr></thead><tbody className="divide-y">{activities.map((activity) => <tr key={activity}><th className="sticky left-0 z-10 bg-surface px-4 py-3 text-left font-semibold">{activity}</th>{data.members.map((member) => { const value = data.matrix[activity]?.[member.id] ?? "—"; return <td key={member.id} className="px-3 py-2 text-center"><span data-raci={value} className={cn("inline-flex rounded-md shadow-sm", colors[value])} style={{backgroundColor:colorHex[value]}}><select aria-label={`${activity} ${member.name}`} className="h-9 w-16 appearance-none bg-transparent text-center font-bold text-current outline-none" value={value} onChange={(event) => updateCell(activity, member.id, event.target.value as RaciValue)}>{["R", "A", "C", "I", "—"].map((option) => <option key={option} value={option}>{option}</option>)}</select></span></td>; })}</tr>)}</tbody></table></div>
      </section>
    </div>
  );
}
