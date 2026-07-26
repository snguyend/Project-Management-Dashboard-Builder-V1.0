"use client";

import { Download, FileImage, Mail, Printer, Send } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { calculatePortfolioSummary, usePortfolioData } from "@/lib/portfolio-store";
import { useOrganizationSettings } from "@/lib/organization-store";

const control = "h-10 w-full rounded-md border bg-surface px-3 text-sm text-foreground shadow-sm outline-none focus:border-accent";
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

async function createDashboardSnapshot(data: ReturnType<typeof usePortfolioData>, organizationName: string): Promise<Blob> {
  const summary = calculatePortfolioSummary(data);
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1000;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available in this browser.");
  context.fillStyle = "#f5f7fa";
  context.fillRect(0, 0, canvas.width, canvas.height);
  const gradient = context.createLinearGradient(0, 0, 1600, 0);
  gradient.addColorStop(0, "#16324f");
  gradient.addColorStop(0.6, "#0f6cbd");
  gradient.addColorStop(1, "#744da9");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 1600, 150);
  context.fillStyle = "#ffffff";
  context.font = "700 42px Arial";
  context.fillText("Project Management Dashboard", 70, 68);
  context.font = "400 20px Arial";
  context.fillText(`${organizationName} · Leadership status report · ${new Date().toLocaleDateString()}`, 70, 108);
  const cards = [
    ["Total projects", String(summary.totalProjects)],
    ["On track", `${summary.onTrackPct}%`],
    ["Average health", `${summary.averageHealth}/100`],
    ["Budget utilization", `${(summary.budgetUtilization * 100).toFixed(1)}%`],
    ["High / critical risks", String(summary.highRisks)],
    ["Overdue tasks", String(summary.overdueTasks)],
    ["Team utilization", `${(summary.utilization * 100).toFixed(1)}%`],
    ["Milestones completed", String(summary.completedMilestones)],
  ];
  cards.forEach(([label, value], index) => {
    const column = index % 4;
    const row = Math.floor(index / 4);
    const x = 70 + column * 380;
    const y = 190 + row * 145;
    context.fillStyle = "#ffffff";
    context.strokeStyle = "#d8e2ea";
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(x, y, 340, 115, 12);
    context.fill();
    context.stroke();
    context.fillStyle = "#64748b";
    context.font = "600 16px Arial";
    context.fillText(label, x + 24, y + 34);
    context.fillStyle = "#1f2937";
    context.font = "700 32px Arial";
    context.fillText(value, x + 24, y + 80);
  });
  context.fillStyle = "#1f2937";
  context.font = "700 24px Arial";
  context.fillText("Portfolio health & progress", 70, 505);
  context.font = "600 16px Arial";
  summary.metrics.forEach(({ project, metrics }, index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const x = 70 + column * 760;
    const y = 545 + row * 90;
    context.fillStyle = "#ffffff";
    context.fillRect(x, y, 710, 68);
    context.fillStyle = metrics.rag === "GREEN" ? "#10b981" : metrics.rag === "AMBER" ? "#f59e0b" : "#ef4444";
    context.beginPath();
    context.arc(x + 22, y + 21, 7, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#1f2937";
    context.fillText(`${project.code} · ${project.name}`, x + 42, y + 27);
    context.fillStyle = "#e5e7eb";
    context.fillRect(x + 20, y + 42, 580, 12);
    const progressGradient = context.createLinearGradient(x + 20, y, x + 600, y);
    progressGradient.addColorStop(0, "#06b6d4");
    progressGradient.addColorStop(1, "#8b5cf6");
    context.fillStyle = progressGradient;
    context.fillRect(x + 20, y + 42, 580 * project.percentComplete / 100, 12);
    context.fillStyle = "#1f2937";
    context.fillText(`${project.percentComplete}% · H${metrics.healthScore}`, x + 615, y + 53);
  });
  context.fillStyle = "#16324f";
  context.fillRect(0, 940, 1600, 60);
  context.fillStyle = "#ffffff";
  context.font = "400 16px Arial";
  context.fillText(`Planned ${currency.format(summary.planned)} · Actual ${currency.format(summary.actual)} · Variance ${currency.format(summary.planned - summary.actual)}`, 70, 976);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Could not create dashboard image.")), "image/png", 0.95));
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ReportsLive() {
  const data = usePortfolioData();
  const organization = useOrganizationSettings();
  const [to, setTo] = useState(organization.leadershipEmail);
  const [subject, setSubject] = useState(`${organization.shortName} portfolio status report`);
  const [message, setMessage] = useState("Leadership team,\n\nPlease find the current portfolio status summary attached. Key risks, project health, budget performance, and delivery progress are included.\n\nRegards,\nProject Management Office");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState("Ready to generate a live dashboard snapshot.");
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);
  async function prepareSnapshot(download = false) {
    setStatus("Generating dashboard snapshot…");
    const blob = await createDashboardSnapshot(data, organization.name);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(blob));
    if (download) downloadBlob(blob, `${organization.shortName}-portfolio-dashboard.png`);
    setStatus(download ? "Dashboard PNG downloaded." : "Dashboard snapshot is ready.");
    return blob;
  }
  async function shareAppleMail() {
    const blob = await prepareSnapshot(false);
    const file = new File([blob], `${organization.shortName}-portfolio-dashboard.png`, { type: "image/png" });
    if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
      await navigator.share({ title: subject, text: message, files: [file] });
      setStatus("Native share sheet opened. Choose Apple Mail to send with the dashboard attached.");
      return;
    }
    downloadBlob(blob, file.name);
    window.location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${message}\n\nAttach the downloaded dashboard PNG before sending.`)}`;
    setStatus("Dashboard downloaded and the default mail app opened. Attach the PNG before sending.");
  }
  async function openOutlook() {
    const composeWindow = window.open("about:blank", "_blank");
    const blob = await prepareSnapshot(true);
    const outlookUrl = `https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(to)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${message}\n\nAttach the downloaded ${organization.shortName}-portfolio-dashboard.png file before sending.`)}`;
    if (composeWindow) composeWindow.location.href = outlookUrl;
    else window.location.href = outlookUrl;
    setStatus(`Dashboard PNG downloaded (${Math.round(blob.size / 1024)} KB) and Outlook compose opened.`);
  }
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-5"><div><p className="text-xs font-semibold text-muted">LEADERSHIP DISTRIBUTION</p><h1 className="text-2xl font-semibold">Reports & Email</h1><p className="mt-2 text-sm text-muted">Generate the current Dashboard as an image, then share it through Apple Mail, Outlook, or your default mail client.</p></div><Badge>LIVE PORTFOLIO DATA</Badge></div>
      <div className="grid gap-5 lg:grid-cols-[1fr_420px]">
        <section className="rounded-md border bg-surface p-5 shadow-sm"><h2 className="text-lg font-semibold">Leadership message</h2><div className="mt-5 space-y-4"><label className="space-y-1.5"><span className="text-sm font-semibold">To</span><input className={control} type="email" value={to} onChange={(event) => setTo(event.target.value)} /></label><label className="space-y-1.5"><span className="text-sm font-semibold">Subject</span><input className={control} value={subject} onChange={(event) => setSubject(event.target.value)} /></label><label className="space-y-1.5"><span className="text-sm font-semibold">Message</span><textarea className="min-h-44 w-full rounded-md border bg-surface p-3 text-sm text-foreground shadow-sm outline-none focus:border-accent" value={message} onChange={(event) => setMessage(event.target.value)} /></label></div><div className="mt-5 flex flex-wrap gap-2"><Button onClick={() => prepareSnapshot(true)}><Download /> Download dashboard PNG</Button><Button variant="outline" onClick={shareAppleMail}><Mail /> Apple Mail / Share</Button><Button variant="outline" onClick={openOutlook}><Send /> Outlook</Button><Button variant="ghost" onClick={() => window.print()}><Printer /> Print / PDF</Button></div><p role="status" className="mt-4 rounded-md border bg-surface-muted p-3 text-sm text-muted">{status}</p><p className="mt-3 text-xs leading-5 text-muted">Browser security does not allow Outlook or a `mailto:` link to silently attach local files. The native Apple share sheet attaches the PNG when supported; otherwise the PNG downloads first for manual attachment.</p></section>
        <aside className="rounded-md border bg-surface p-4 shadow-sm"><div className="flex items-center gap-2"><FileImage className="size-5 text-accent" /><h2 className="font-semibold">Dashboard snapshot</h2></div>{previewUrl ? <Image className="mt-4 h-auto w-full rounded-md border" src={previewUrl} width={1600} height={1000} unoptimized alt="Generated leadership dashboard snapshot" /> : <div className="mt-4 flex aspect-[16/10] flex-col items-center justify-center rounded-md border border-dashed bg-surface-muted p-6 text-center"><FileImage className="size-8 text-muted" /><p className="mt-3 text-sm font-semibold">No snapshot generated</p><p className="mt-1 text-xs text-muted">Generate or email a report to preview the live dashboard image.</p></div>}<Button className="mt-4 w-full" variant="outline" onClick={() => prepareSnapshot(false)}><FileImage /> Generate preview</Button></aside>
      </div>
    </div>
  );
}
