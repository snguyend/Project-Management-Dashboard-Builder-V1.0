"use client";

import { Check, Palette, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import {
  applyCustomTheme,
  clearCustomTheme,
  CUSTOM_THEME_STORAGE_KEY,
  DEFAULT_CUSTOM_THEME,
  isHexColor,
  isTheme,
  normalizeCustomTheme,
  THEME_EVENT,
  THEME_STORAGE_KEY,
  THEMES,
  type CustomThemeConfig,
  type Theme,
} from "@/lib/theme-config";
import { cn } from "@/lib/utils";

const labels: Record<Theme, string> = {
  default: "🌊 Default",
  dark: "🌙 Dark",
  rose: "🌸 Rose",
  green: "🌿 Green",
  orange: "🌅 Orange",
  red: "🔴 Red",
  violet: "💜 Violet",
  custom: "🎨 Custom",
};

const swatches: Record<Theme, string> = {
  default: "#0877c9",
  dark: "#479ef5",
  rose: "#c92f67",
  green: "#168454",
  orange: "#d8660b",
  red: "#cf2626",
  violet: "#7046b3",
  custom: "#147d72",
};

const colorFields: Array<{ key: keyof CustomThemeConfig; label: string }> = [
  { key: "background", label: "Page background" },
  { key: "surface", label: "Panels and cards" },
  { key: "surfaceMuted", label: "Muted surfaces" },
  { key: "foreground", label: "Primary text" },
  { key: "muted", label: "Secondary text" },
  { key: "border", label: "Borders" },
  { key: "accent", label: "Accent" },
  { key: "accentHover", label: "Accent hover" },
  { key: "focus", label: "Keyboard focus" },
];

let currentCustomTheme = DEFAULT_CUSTOM_THEME;
let customThemeHydrated = false;

function hydrateCustomTheme() {
  if (customThemeHydrated || typeof window === "undefined") return;
  customThemeHydrated = true;
  try {
    currentCustomTheme = normalizeCustomTheme(JSON.parse(localStorage.getItem(CUSTOM_THEME_STORAGE_KEY) ?? "null"));
  } catch {
    currentCustomTheme = DEFAULT_CUSTOM_THEME;
  }
}

function subscribe(callback: () => void): () => void {
  hydrateCustomTheme();
  const handleStorage = (event: StorageEvent) => {
    if (event.key === CUSTOM_THEME_STORAGE_KEY) {
      try { currentCustomTheme = normalizeCustomTheme(JSON.parse(event.newValue ?? "null")); } catch { currentCustomTheme = DEFAULT_CUSTOM_THEME; }
    }
    callback();
  };
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getThemeSnapshot(): Theme {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  return isTheme(savedTheme) ? savedTheme : "default";
}

function getCustomThemeSnapshot(): CustomThemeConfig {
  hydrateCustomTheme();
  return currentCustomTheme;
}

function saveCustomTheme(theme: CustomThemeConfig) {
  currentCustomTheme = normalizeCustomTheme(theme);
  localStorage.setItem(CUSTOM_THEME_STORAGE_KEY, JSON.stringify(currentCustomTheme));
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function ThemeSwitcher() {
  const theme = useSyncExternalStore<Theme>(subscribe, getThemeSnapshot, () => "default");
  const customTheme = useSyncExternalStore(subscribe, getCustomThemeSnapshot, () => DEFAULT_CUSTOM_THEME);
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState<CustomThemeConfig>(DEFAULT_CUSTOM_THEME);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    if (theme === "custom") applyCustomTheme(root, customTheme);
    else clearCustomTheme(root);
  }, [theme, customTheme]);

  function applyTheme(nextTheme: Theme) {
    const root = document.documentElement;
    const update = () => {
      root.dataset.theme = nextTheme;
      if (nextTheme === "custom") applyCustomTheme(root, currentCustomTheme);
      else clearCustomTheme(root);
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      window.dispatchEvent(new Event(THEME_EVENT));
    };
    const transitionDocument = document as Document & { startViewTransition?: (callback: () => void) => { finished: Promise<void> } };
    const finish = () => root.classList.remove("theme-changing");
    root.classList.add("theme-changing");
    window.setTimeout(finish, 500);
    try {
      const transition = transitionDocument.startViewTransition?.(update);
      if (transition) void transition.finished.finally(finish);
      else update();
    } catch {
      update();
      finish();
    }
  }

  function openEditor() {
    setDraft(customTheme);
    setEditorOpen(true);
  }

  function updateColor(key: keyof CustomThemeConfig, value: string) {
    const next = { ...draft, [key]: value };
    setDraft(next);
    if (isHexColor(value)) applyCustomTheme(document.documentElement, normalizeCustomTheme(next));
  }

  function closeEditor() {
    setEditorOpen(false);
    if (theme === "custom") applyCustomTheme(document.documentElement, customTheme);
    else clearCustomTheme(document.documentElement);
  }

  function commitCustomTheme() {
    const normalized = normalizeCustomTheme(draft);
    saveCustomTheme(normalized);
    applyTheme("custom");
    setEditorOpen(false);
  }

  return (
    <>
      <div className="flex items-center gap-1">
        <label className="group flex h-9 items-center gap-2 rounded-md border bg-surface px-2 text-sm shadow-sm transition-all duration-200 hover:border-accent hover:shadow-md" title="Change theme">
          <span className="flex size-7 items-center justify-center rounded-md text-white transition-transform duration-200 group-hover:scale-105" style={{ backgroundColor: theme === "custom" ? customTheme.accent : swatches[theme] }}>
            <Palette aria-hidden className="size-4" />
          </span>
          <span className="sr-only">Theme</span>
          <select aria-label="Theme" className="max-w-24 bg-surface text-sm font-semibold text-foreground outline-none sm:max-w-none" suppressHydrationWarning value={theme} onChange={(event) => { const nextTheme = event.target.value as Theme; applyTheme(nextTheme); if (nextTheme === "custom") openEditor(); }}>
            {THEMES.map((option) => <option key={option} value={option}>{option === "custom" ? `🎨 ${customTheme.name}` : labels[option]}</option>)}
          </select>
        </label>
        <button type="button" aria-label="Create custom theme" title="Create custom theme" className="flex size-9 items-center justify-center rounded-md border bg-surface text-muted shadow-sm transition-colors hover:border-accent hover:text-accent" onClick={openEditor}><SlidersHorizontal className="size-4" /></button>
      </div>

      {editorOpen && <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
        <button type="button" aria-label="Close custom theme editor" className="absolute inset-0 bg-black/45" onClick={closeEditor} />
        <section role="dialog" aria-modal="true" aria-labelledby="custom-theme-title" className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-md border bg-surface shadow-2xl">
          <header className="flex items-start justify-between gap-3 border-b p-5"><div><p className="text-xs font-semibold text-muted">CUSTOM THEME CREATION</p><h2 id="custom-theme-title" className="mt-1 text-xl font-semibold">Build your palette</h2><p className="mt-1 text-sm text-muted">Configure the shared colors used across navigation, pages, cards, controls, and focus states.</p></div><button type="button" aria-label="Close" className="flex size-9 shrink-0 items-center justify-center rounded-md hover:bg-surface-muted" onClick={closeEditor}><X className="size-4" /></button></header>
          <div className="space-y-5 p-5">
            <div className="grid gap-4 sm:grid-cols-[1fr_180px]"><label className="space-y-1.5"><span className="text-sm font-semibold">Theme name</span><input className="h-10 w-full rounded-md border bg-surface px-3 text-sm outline-none focus:border-accent" maxLength={40} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label><label className="space-y-1.5"><span className="text-sm font-semibold">Appearance</span><select className="h-10 w-full rounded-md border bg-surface px-3 text-sm outline-none focus:border-accent" value={draft.colorScheme} onChange={(event) => { const next = { ...draft, colorScheme: event.target.value as "light" | "dark" }; setDraft(next); applyCustomTheme(document.documentElement, normalizeCustomTheme(next)); }}><option value="light">Light</option><option value="dark">Dark</option></select></label></div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{colorFields.map((field) => { const value = String(draft[field.key]); const valid = isHexColor(value); return <label key={field.key} className="space-y-1.5 rounded-md border bg-surface-muted p-3"><span className="block text-xs font-semibold">{field.label}</span><span className="flex items-center gap-2"><input aria-label={`${field.label} color`} className="size-9 shrink-0 cursor-pointer rounded border bg-transparent p-0.5" type="color" value={valid ? value : "#000000"} onChange={(event) => updateColor(field.key, event.target.value)} /><input aria-label={`${field.label} hex`} className={cn("h-9 min-w-0 flex-1 rounded-md border bg-surface px-2 font-mono text-xs uppercase outline-none", !valid && "border-red-400 text-red-700")} value={value} onChange={(event) => updateColor(field.key, event.target.value)} /></span>{!valid && <span className="text-[11px] font-semibold text-red-700">Use a six-digit hex color.</span>}</label>; })}</div>
            <div className="rounded-md border p-4" style={{ backgroundColor: isHexColor(draft.background) ? draft.background : DEFAULT_CUSTOM_THEME.background, color: isHexColor(draft.foreground) ? draft.foreground : DEFAULT_CUSTOM_THEME.foreground }}><p className="text-xs font-semibold opacity-70">LIVE PREVIEW</p><div className="mt-3 flex flex-wrap items-center gap-3"><div className="rounded-md border px-4 py-3" style={{ backgroundColor: isHexColor(draft.surface) ? draft.surface : DEFAULT_CUSTOM_THEME.surface, borderColor: isHexColor(draft.border) ? draft.border : DEFAULT_CUSTOM_THEME.border }}><p className="font-semibold">Portfolio card</p><p className="mt-1 text-xs opacity-70">Theme colors update as you edit.</p></div><span className="rounded-md px-3 py-2 text-sm font-semibold text-white" style={{ backgroundColor: isHexColor(draft.accent) ? draft.accent : DEFAULT_CUSTOM_THEME.accent }}>Primary action</span></div></div>
          </div>
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t p-4"><Button variant="ghost" onClick={() => { setDraft(DEFAULT_CUSTOM_THEME); applyCustomTheme(document.documentElement, DEFAULT_CUSTOM_THEME); }}><RotateCcw /> Reset colors</Button><div className="flex gap-2"><Button variant="outline" onClick={closeEditor}>Cancel</Button><Button disabled={!colorFields.every((field) => isHexColor(String(draft[field.key]))) || !draft.name.trim()} onClick={commitCustomTheme}><Check /> Save & apply</Button></div></footer>
        </section>
      </div>}
    </>
  );
}
