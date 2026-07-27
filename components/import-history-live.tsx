"use client";

import { FileClock, Search, Trash2, UploadCloud } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { clearImportHistory, useImportHistory, type ImportStatus } from "@/lib/services/import-store";
import { cn } from "@/lib/utils";

const statuses: Array<ImportStatus | "ALL"> = ["ALL", "VALIDATED", "COMMITTED", "FAILED", "CANCELLED"];

function formatBytes(bytes: number): string {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function ImportHistoryLive() {
  const history = useImportHistory();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ImportStatus | "ALL">("ALL");
  const deferredQuery = useDeferredValue(query.toLowerCase().trim());
  const rows = history.filter((entry) => (status === "ALL" || entry.status === status) && (!deferredQuery || entry.fileName.toLowerCase().includes(deferredQuery) || entry.id.toLowerCase().includes(deferredQuery)));

  return <div className="mx-auto max-w-6xl space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4 border-b pb-5"><div className="flex items-start gap-3"><span className="flex size-11 items-center justify-center rounded-md bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-sm"><FileClock className="size-5" /></span><div><p className="text-xs font-semibold text-muted">LOCAL IMPORT AUDIT</p><h1 className="text-2xl font-semibold">Import History</h1><p className="mt-1 text-sm text-muted">Review validated, committed, failed, and cancelled workbook sessions from this browser.</p></div></div><div className="flex gap-2"><Button variant="outline" disabled={!history.length} onClick={clearImportHistory}><Trash2 /> Clear history</Button><Link className="inline-flex h-9 items-center gap-2 rounded-md bg-accent px-3 text-sm font-semibold text-white hover:bg-accent-hover" href="/data-exchange"><UploadCloud className="size-4" /> New import</Link></div></header>

    <section className="flex flex-wrap gap-3 rounded-md border bg-surface p-4 shadow-sm"><label className="flex min-w-64 flex-1 items-center gap-2 rounded-md border bg-surface-muted px-3"><Search className="size-4 text-muted" /><input aria-label="Search import history" className="h-9 min-w-0 flex-1 bg-transparent text-sm outline-none" placeholder="Search filename or import ID" value={query} onChange={(event) => setQuery(event.target.value)} /></label><select aria-label="Filter import status" className="h-9 rounded-md border bg-surface px-3 text-sm font-semibold outline-none" value={status} onChange={(event) => setStatus(event.target.value as ImportStatus | "ALL")}>{statuses.map((value) => <option key={value}>{value}</option>)}</select></section>

    {rows.length ? <section className="overflow-hidden rounded-md border bg-surface shadow-sm"><div className="overflow-x-auto"><table className="w-full min-w-[950px] text-sm"><thead className="bg-surface-muted text-left text-xs text-muted"><tr><th className="px-4 py-3">Workbook</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Rows</th><th className="px-4 py-3 text-right">New</th><th className="px-4 py-3 text-right">Updates</th><th className="px-4 py-3 text-right">Errors</th><th className="px-4 py-3">Created</th><th className="px-4 py-3" /></tr></thead><tbody className="divide-y">{rows.map((entry) => <tr key={entry.id}><td className="px-4 py-3"><p className="font-semibold">{entry.fileName}</p><p className="mt-0.5 text-xs text-muted">{entry.id} · {formatBytes(entry.fileSize)}</p></td><td className="px-4 py-3"><Badge className={cn(entry.status === "COMMITTED" && "text-rag-green", entry.status === "FAILED" && "text-rag-red", entry.status === "VALIDATED" && "text-accent")}>{entry.status}</Badge></td><td className="px-4 py-3 text-right">{entry.totalRows}</td><td className="px-4 py-3 text-right text-rag-green">{entry.adds}</td><td className="px-4 py-3 text-right text-accent">{entry.updates}</td><td className={cn("px-4 py-3 text-right", entry.issues && "text-rag-red")}>{entry.issues}</td><td className="px-4 py-3"><p>{new Date(entry.createdAt).toLocaleString()}</p>{entry.committedAt && <p className="mt-0.5 text-xs text-muted">Committed {new Date(entry.committedAt).toLocaleString()}</p>}</td><td className="px-4 py-3 text-right"><Link className="font-semibold text-accent hover:underline" href={`/import/${entry.id}/preview`}>Open</Link></td></tr>)}</tbody></table></div></section> : <section className="rounded-md border border-dashed bg-surface p-10 text-center"><FileClock className="mx-auto size-8 text-muted" /><h2 className="mt-3 font-semibold">No matching imports</h2><p className="mt-1 text-sm text-muted">Upload a master workbook to create the first validation and audit entry.</p><Link className="mt-5 inline-flex h-9 items-center gap-2 rounded-md bg-accent px-3 text-sm font-semibold text-white" href="/data-exchange"><UploadCloud className="size-4" /> Start import</Link></section>}
  </div>;
}
