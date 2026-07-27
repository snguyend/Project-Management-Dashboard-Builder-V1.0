"use client";

import { useSyncExternalStore } from "react";

import type { PortfolioData } from "@/lib/portfolio-store";

export type ImportEntity = "projects" | "tasks" | "risks" | "resources" | "budget";
export type ImportStatus = "VALIDATED" | "FAILED" | "COMMITTED" | "CANCELLED";

export interface ImportIssue {
  severity: "BLOCKING" | "WARNING";
  sheet: string;
  row: number;
  column: string;
  code: string;
  message: string;
}

export interface ImportEntityCount {
  entity: ImportEntity;
  label: string;
  total: number;
  adds: number;
  updates: number;
}

export interface ImportPreview {
  id: string;
  fileName: string;
  fileSize: number;
  createdAt: string;
  status: ImportStatus;
  issues: ImportIssue[];
  counts: ImportEntityCount[];
  data: PortfolioData | null;
  committedAt?: string;
}

export interface ImportHistoryEntry {
  id: string;
  fileName: string;
  fileSize: number;
  createdAt: string;
  status: ImportStatus;
  issues: number;
  warnings: number;
  totalRows: number;
  adds: number;
  updates: number;
  committedAt?: string;
}

const PREVIEW_PREFIX = "pm-import-preview-v1:";
const HISTORY_KEY = "pm-import-history-v1";
const EVENT = "pm-import-change";
const EMPTY_HISTORY: ImportHistoryEntry[] = [];
const previewCache = new Map<string, ImportPreview | null>();
let historyCache: ImportHistoryEntry[] | null = null;

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

function notify(): void {
  if (canUseStorage()) window.dispatchEvent(new Event(EVENT));
}

function subscribe(callback: () => void): () => void {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function summarize(preview: ImportPreview): ImportHistoryEntry {
  return {
    id: preview.id,
    fileName: preview.fileName,
    fileSize: preview.fileSize,
    createdAt: preview.createdAt,
    status: preview.status,
    issues: preview.issues.filter((issue) => issue.severity === "BLOCKING").length,
    warnings: preview.issues.filter((issue) => issue.severity === "WARNING").length,
    totalRows: preview.counts.reduce((sum, count) => sum + count.total, 0),
    adds: preview.counts.reduce((sum, count) => sum + count.adds, 0),
    updates: preview.counts.reduce((sum, count) => sum + count.updates, 0),
    committedAt: preview.committedAt,
  };
}

function readHistory(): ImportHistoryEntry[] {
  if (historyCache) return historyCache;
  if (!canUseStorage()) return [];
  try {
    const value = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]") as ImportHistoryEntry[];
    historyCache = Array.isArray(value) ? value : [];
  } catch {
    historyCache = [];
  }
  return historyCache;
}

function writeHistory(preview: ImportPreview): void {
  const entry = summarize(preview);
  const next = [entry, ...readHistory().filter((item) => item.id !== preview.id)].slice(0, 100);
  historyCache = next;
  localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
}

export function saveImportPreview(preview: ImportPreview): void {
  if (!canUseStorage()) return;
  previewCache.set(preview.id, preview);
  try {
    sessionStorage.setItem(`${PREVIEW_PREFIX}${preview.id}`, JSON.stringify(preview));
  } catch {
    throw new Error("The validated workbook is too large for this browser session. Reduce the workbook size and try again.");
  }
  writeHistory(preview);
  notify();
}

export function getImportPreview(id: string): ImportPreview | null {
  if (previewCache.has(id)) return previewCache.get(id) ?? null;
  if (!canUseStorage()) return null;
  try {
    const saved = sessionStorage.getItem(`${PREVIEW_PREFIX}${id}`);
    const preview = saved ? JSON.parse(saved) as ImportPreview : null;
    previewCache.set(id, preview);
    return preview;
  } catch {
    previewCache.set(id, null);
    return null;
  }
}

export function updateImportStatus(id: string, status: ImportStatus): ImportPreview | null {
  const current = getImportPreview(id);
  if (!current) return null;
  const next: ImportPreview = {
    ...current,
    status,
    committedAt: status === "COMMITTED" ? new Date().toISOString() : current.committedAt,
  };
  previewCache.set(id, next);
  sessionStorage.setItem(`${PREVIEW_PREFIX}${id}`, JSON.stringify(next));
  writeHistory(next);
  notify();
  return next;
}

export function useImportPreview(id: string): ImportPreview | null {
  return useSyncExternalStore(subscribe, () => getImportPreview(id), () => null);
}

export function useImportHistory(): ImportHistoryEntry[] {
  return useSyncExternalStore(subscribe, readHistory, () => EMPTY_HISTORY);
}

export function clearImportHistory(): void {
  if (!canUseStorage()) return;
  historyCache = [];
  localStorage.removeItem(HISTORY_KEY);
  notify();
}
