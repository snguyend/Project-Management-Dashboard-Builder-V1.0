"use client";

import {
  ArrowRight,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Presentation,
  UploadCloud,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { usePortfolioData } from "@/lib/portfolio-store";
import { saveImportPreview } from "@/lib/services/import-store";
import { checkWorkbook } from "@/lib/services/workbook-intake";
import { parseWorkbook } from "@/lib/services/workbook-parser";
import { cn } from "@/lib/utils";

interface QueuedWorkbook {
  id: string;
  name: string;
  size: number;
  accepted: boolean;
  message: string;
  state: "PROCESSING" | "READY" | "FAILED";
  previewId?: string;
}

function formatBytes(bytes: number): string {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function DataExchange({ maxUploadMb }: { maxUploadMb: number }) {
  const data = usePortfolioData();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [workbooks, setWorkbooks] = useState<QueuedWorkbook[]>([]);

  async function addFiles(files: FileList | File[]) {
    const selectedFiles = Array.from(files);
    const additions = selectedFiles.map((file) => {
      const check = checkWorkbook(file, maxUploadMb);
      return {
        id: `${file.name}-${file.lastModified}-${file.size}`,
        name: file.name,
        size: file.size,
        ...check,
        state: check.accepted ? "PROCESSING" as const : "FAILED" as const,
      };
    });
    setWorkbooks((current) => [
      ...current.filter((existing) => !additions.some((next) => next.id === existing.id)),
      ...additions,
    ]);
    await Promise.all(selectedFiles.map(async (file) => {
      const check = checkWorkbook(file, maxUploadMb);
      if (!check.accepted) return;
      const queueId = `${file.name}-${file.lastModified}-${file.size}`;
      try {
        const preview = await parseWorkbook(file, data);
        saveImportPreview(preview);
        setWorkbooks((current) => current.map((workbook) => workbook.id === queueId ? {
          ...workbook,
          accepted: preview.status === "VALIDATED",
          state: preview.status === "VALIDATED" ? "READY" : "FAILED",
          message: preview.status === "VALIDATED" ? `${preview.counts.reduce((sum, count) => sum + count.total, 0)} rows validated; review before commit.` : `${preview.issues.filter((issue) => issue.severity === "BLOCKING").length} blocking errors found.`,
          previewId: preview.id,
        } : workbook));
      } catch (error) {
        setWorkbooks((current) => current.map((workbook) => workbook.id === queueId ? { ...workbook, accepted: false, state: "FAILED", message: error instanceof Error ? error.message : "Workbook validation failed." } : workbook));
      }
    }));
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="border-b pb-5">
        <p className="mb-1 text-xs font-semibold text-muted">DATA EXCHANGE</p>
        <h1 className="text-2xl font-semibold">Import / Export</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
          Stage master Excel workbooks for portfolio refresh and prepare presentation-ready report outputs.
        </p>
      </div>

      <section aria-labelledby="import-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="import-heading" className="text-lg font-semibold">Import master workbooks</h2>
            <p className="mt-1 text-sm text-muted">
              Use `.xlsx`. Apple Numbers must export to Excel first; PowerPoint and Keynote are report outputs, not data imports.
            </p>
          </div>
          <div className="flex flex-wrap gap-2"><Link href="/import/history" className="inline-flex h-9 items-center justify-center gap-2 rounded-md border bg-surface px-3 text-sm font-semibold shadow-sm transition-colors hover:bg-surface-muted">Import history <ArrowRight className="size-4" /></Link><a href="/templates/PMO-Master-Workbook.xlsx" download className="group inline-flex h-9 items-center justify-center gap-2 rounded-md border bg-surface px-3 text-sm font-semibold shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:bg-surface-muted hover:shadow-md"><Download className="size-4 transition-transform duration-200 group-hover:translate-y-0.5" /> Download master template</a></div>
        </div>
        <div
          className={cn(
            "flex min-h-52 flex-col items-center justify-center rounded-md border border-dashed bg-surface p-6 text-center",
            dragging && "border-accent bg-surface-muted",
          )}
          onDragEnter={(event) => { event.preventDefault(); setDragging(true); }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            addFiles(event.dataTransfer.files);
          }}
        >
          <UploadCloud aria-hidden className="mb-4 size-8 text-muted" />
          <p className="font-semibold">Drop one or more master `.xlsx` workbooks</p>
          <p className="mt-1 text-sm text-muted">Maximum {maxUploadMb} MB per workbook</p>
          <input
            ref={inputRef}
            className="sr-only"
            type="file"
            multiple
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            onChange={(event) => event.target.files && addFiles(event.target.files)}
          />
          <Button className="mt-5" type="button" onClick={() => inputRef.current?.click()}>
            <FileSpreadsheet aria-hidden /> Browse workbooks
          </Button>
        </div>

        {workbooks.length > 0 && (
          <div className="overflow-hidden rounded-md border bg-surface">
            <div className="flex items-center justify-between border-b px-4 py-3">
              <h3 className="text-sm font-semibold">Workbook queue</h3>
              <Button variant="ghost" size="icon" onClick={() => setWorkbooks([])} aria-label="Clear workbook queue">
                <X />
              </Button>
            </div>
            <ul className="divide-y">
              {workbooks.map((workbook) => (
                <li key={workbook.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  {workbook.state === "PROCESSING" ? <UploadCloud className="size-5 animate-pulse text-accent" /> : workbook.accepted ? <FileCheck2 className="size-5 text-accent" /> : <X className="size-5 text-rag-red" />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{workbook.name}</p>
                    <p className="text-xs text-muted">{formatBytes(workbook.size)} · {workbook.message}</p>
                  </div>
                  <Badge>{workbook.state}</Badge>
                  {workbook.previewId && <Button variant="outline" onClick={() => router.push(`/import/${workbook.previewId}/preview`)}>Review <ArrowRight /></Button>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section aria-labelledby="contract-heading" className="space-y-4">
        <div>
          <h2 id="contract-heading" className="text-lg font-semibold">Recommended workbook structure</h2>
          <p className="mt-1 text-sm text-muted">Each workbook is an independent atomic import. Committed workbooks aggregate into all portfolio metrics.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {["Projects", "Tasks", "Risks", "Resources", "Budget"].map((sheet) => (
            <div key={sheet} className="rounded-md border bg-surface p-4">
              <FileSpreadsheet aria-hidden className="mb-3 size-5 text-accent" />
              <p className="text-sm font-semibold">{sheet}</p>
              <p className="mt-1 text-xs text-muted">Required sheet</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="export-heading" className="space-y-4">
        <div>
          <h2 id="export-heading" className="text-lg font-semibold">Export reports</h2>
          <p className="mt-1 text-sm text-muted">PDF is the MVP report target. PowerPoint export can be opened in both Microsoft PowerPoint and Apple Keynote.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-md border bg-surface p-5">
            <FileText aria-hidden className="mb-4 size-6" />
            <h3 className="font-semibold">PDF report</h3>
            <p className="mt-2 min-h-12 text-sm text-muted">Print the current workspace or save it as a PDF using the browser print dialog.</p>
            <Button className="group mt-4 w-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md" onClick={() => window.print()}><Download className="transition-transform duration-200 group-hover:translate-y-0.5" /> Print / Save PDF</Button>
          </div>
          <div className="rounded-md border bg-surface p-5">
            <Presentation aria-hidden className="mb-4 size-6" />
            <h3 className="font-semibold">PowerPoint</h3>
            <p className="mt-2 min-h-12 text-sm text-muted">Download an editable `.pptx` portfolio report with KPI, health, and Gantt layouts.</p>
            <a href="/templates/PMO-Portfolio-Report-Template.pptx" download className="group mt-4 inline-flex h-9 w-full items-center justify-center gap-2 rounded-md bg-accent px-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-md">
              <Download className="size-4 transition-transform duration-200 group-hover:translate-y-0.5" /> Download PowerPoint
            </a>
          </div>
          <div className="rounded-md border bg-surface p-5">
            <Presentation aria-hidden className="mb-4 size-6" />
            <h3 className="font-semibold">Apple Keynote</h3>
            <p className="mt-2 min-h-12 text-sm text-muted">Apple Keynote opens and edits the same standard `.pptx` report template.</p>
            <a href="/templates/PMO-Portfolio-Report-Template.pptx" download className="group mt-4 inline-flex h-9 w-full items-center justify-center gap-2 rounded-md bg-accent px-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-md">
              <Download className="size-4 transition-transform duration-200 group-hover:translate-y-0.5" /> Download for Keynote
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}