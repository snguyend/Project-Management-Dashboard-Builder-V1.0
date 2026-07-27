"use client";

import { AlertTriangle, ArrowLeft, CheckCircle2, Database, FileSpreadsheet, ShieldX } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { updatePortfolioData } from "@/lib/portfolio-store";
import { updateImportStatus, useImportPreview } from "@/lib/services/import-store";
import { cn } from "@/lib/utils";

function formatBytes(bytes: number): string {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function ImportPreviewLive({ importId }: { importId: string }) {
  const preview = useImportPreview(importId);
  const router = useRouter();

  if (!preview) return <div className="mx-auto max-w-4xl rounded-md border bg-surface p-8 text-center shadow-sm"><ShieldX className="mx-auto size-8 text-muted" /><h1 className="mt-4 text-xl font-semibold">Import preview unavailable</h1><p className="mt-2 text-sm text-muted">This browser session does not contain import {importId}. Upload the workbook again to create a new preview.</p><Button className="mt-5" onClick={() => router.push("/data-exchange")}><ArrowLeft /> Return to Import / Export</Button></div>;

  const currentPreview = preview;
  const blocking = currentPreview.issues.filter((issue) => issue.severity === "BLOCKING");
  const warnings = currentPreview.issues.filter((issue) => issue.severity === "WARNING");
  const canCommit = currentPreview.status === "VALIDATED" && currentPreview.data && blocking.length === 0;

  function commit() {
    if (!canCommit || !currentPreview.data) return;
    updatePortfolioData(() => currentPreview.data!);
    updateImportStatus(currentPreview.id, "COMMITTED");
    router.push("/dashboard");
  }

  function cancel() {
    if (currentPreview.status === "VALIDATED") updateImportStatus(currentPreview.id, "CANCELLED");
    router.push("/data-exchange");
  }

  return <div className="mx-auto max-w-6xl space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4 border-b pb-5"><div className="flex items-start gap-3"><span className="flex size-11 items-center justify-center rounded-md bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-sm"><FileSpreadsheet className="size-5" /></span><div><p className="text-xs font-semibold text-muted">ATOMIC WORKBOOK IMPORT</p><h1 className="text-2xl font-semibold">Import Preview</h1><p className="mt-1 text-sm text-muted">{preview.fileName} · {formatBytes(preview.fileSize)} · {new Date(preview.createdAt).toLocaleString()}</p></div></div><Badge className={cn(preview.status === "VALIDATED" && "text-rag-green", preview.status === "FAILED" && "text-rag-red")}>{preview.status}</Badge></header>

    <section className="grid gap-3 sm:grid-cols-4"><div className="rounded-md border bg-surface p-4 shadow-sm"><p className="text-xs font-semibold text-muted">Rows parsed</p><p className="mt-1 text-2xl font-semibold">{preview.counts.reduce((sum, count) => sum + count.total, 0)}</p></div><div className="rounded-md border bg-surface p-4 shadow-sm"><p className="text-xs font-semibold text-muted">New records</p><p className="mt-1 text-2xl font-semibold text-rag-green">{preview.counts.reduce((sum, count) => sum + count.adds, 0)}</p></div><div className="rounded-md border bg-surface p-4 shadow-sm"><p className="text-xs font-semibold text-muted">Updates</p><p className="mt-1 text-2xl font-semibold text-accent">{preview.counts.reduce((sum, count) => sum + count.updates, 0)}</p></div><div className="rounded-md border bg-surface p-4 shadow-sm"><p className="text-xs font-semibold text-muted">Blocking errors</p><p className={cn("mt-1 text-2xl font-semibold", blocking.length && "text-rag-red")}>{blocking.length}</p></div></section>

    {preview.counts.length > 0 && <section className="overflow-hidden rounded-md border bg-surface shadow-sm"><div className="border-b px-4 py-3"><h2 className="font-semibold">Change summary</h2><p className="mt-1 text-xs text-muted">Records are matched by workbook Code. Commit replaces the current browser portfolio in one operation.</p></div><div className="overflow-x-auto"><table className="w-full min-w-[600px] text-sm"><thead className="bg-surface-muted text-left text-xs text-muted"><tr><th className="px-4 py-3">Entity</th><th className="px-4 py-3 text-right">Rows</th><th className="px-4 py-3 text-right">New</th><th className="px-4 py-3 text-right">Updates</th></tr></thead><tbody className="divide-y">{preview.counts.map((count) => <tr key={count.entity}><td className="px-4 py-3 font-semibold">{count.label}</td><td className="px-4 py-3 text-right">{count.total}</td><td className="px-4 py-3 text-right text-rag-green">{count.adds}</td><td className="px-4 py-3 text-right text-accent">{count.updates}</td></tr>)}</tbody></table></div></section>}

    <section className="overflow-hidden rounded-md border bg-surface shadow-sm"><div className="flex items-center justify-between border-b px-4 py-3"><div><h2 className="font-semibold">Validation report</h2><p className="mt-1 text-xs text-muted">All blocking issues must be corrected in Excel before commit.</p></div><span className="text-xs font-semibold text-muted">{blocking.length} blocking · {warnings.length} warnings</span></div>{preview.issues.length ? <div className="max-h-80 overflow-auto"><table className="w-full min-w-[800px] text-sm"><thead className="sticky top-0 bg-surface-muted text-left text-xs text-muted"><tr><th className="px-3 py-3">Severity</th><th className="px-3 py-3">Sheet</th><th className="px-3 py-3">Row</th><th className="px-3 py-3">Column</th><th className="px-3 py-3">Code</th><th className="px-3 py-3">Message</th></tr></thead><tbody className="divide-y">{preview.issues.map((issue, index) => <tr key={`${issue.sheet}-${issue.row}-${issue.column}-${index}`}><td className="px-3 py-2"><Badge className={issue.severity === "BLOCKING" ? "text-rag-red" : "text-rag-amber"}>{issue.severity}</Badge></td><td className="px-3 py-2 font-semibold">{issue.sheet}</td><td className="px-3 py-2">{issue.row || "—"}</td><td className="px-3 py-2">{issue.column}</td><td className="px-3 py-2 font-mono text-xs">{issue.code}</td><td className="px-3 py-2">{issue.message}</td></tr>)}</tbody></table></div> : <div className="flex items-center gap-3 p-5 text-sm"><CheckCircle2 className="size-5 text-rag-green" /><span>Workbook structure, keys, dates, enums, ranges, and references passed validation.</span></div>}</section>

    <footer className="flex flex-wrap items-center justify-between gap-3 rounded-md border bg-surface p-4 shadow-sm"><div className="flex items-start gap-2 text-sm text-muted">{blocking.length ? <AlertTriangle className="mt-0.5 size-4 shrink-0 text-rag-red" /> : <Database className="mt-0.5 size-4 shrink-0 text-rag-green" />}<span>{blocking.length ? "Commit is disabled. Correct the workbook and upload it again." : "Commit applies all five registers together and immediately refreshes Dashboard metrics."}</span></div><div className="flex gap-2"><Button variant="outline" onClick={cancel}>{preview.status === "COMMITTED" ? "Close" : "Cancel"}</Button>{preview.status === "COMMITTED" ? <Link className="inline-flex h-9 items-center rounded-md bg-accent px-3 text-sm font-semibold text-white" href="/dashboard">View Dashboard</Link> : <Button disabled={!canCommit} onClick={commit}><Database /> Commit import</Button>}</div></footer>
  </div>;
}
