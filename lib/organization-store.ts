"use client";

import { useSyncExternalStore } from "react";

export interface OrganizationTeam {
  id: string;
  name: string;
  lead: string;
}

export interface OrganizationSettings {
  name: string;
  shortName: string;
  defaultCurrency: string;
  timezone: string;
  fiscalYearStart: string;
  reportingCadence: "WEEKLY" | "BIWEEKLY" | "MONTHLY";
  weekStartsOn: "MONDAY" | "SUNDAY";
  maxUploadMb: number;
  scheduleWeight: number;
  budgetWeight: number;
  riskWeight: number;
  leadershipEmail: string;
  teams: OrganizationTeam[];
}

export const initialOrganizationSettings: OrganizationSettings = {
  name: "Project Management Office",
  shortName: "PMO",
  defaultCurrency: "USD",
  timezone: "America/Los_Angeles",
  fiscalYearStart: "January",
  reportingCadence: "WEEKLY",
  weekStartsOn: "MONDAY",
  maxUploadMb: 10,
  scheduleWeight: 40,
  budgetWeight: 35,
  riskWeight: 25,
  leadershipEmail: "leadership@example.com",
  teams: [
    { id: "TEAM-001", name: "PMO", lead: "Priya Shah" },
    { id: "TEAM-002", name: "Delivery", lead: "Marco Ruiz" },
    { id: "TEAM-003", name: "Operations", lead: "Tara Singh" },
  ],
};

const KEY = "pm-organization-settings-v1";
const EVENT = "pm-organization-change";
let current = initialOrganizationSettings;
let hydrated = false;

function cloneInitial(): OrganizationSettings {
  return JSON.parse(JSON.stringify(initialOrganizationSettings)) as OrganizationSettings;
}

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  const saved = localStorage.getItem(KEY);
  if (saved) {
    try { current = JSON.parse(saved) as OrganizationSettings; } catch { current = cloneInitial(); }
  }
}

function subscribe(callback: () => void) {
  hydrate();
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => { window.removeEventListener(EVENT, callback); window.removeEventListener("storage", callback); };
}

function snapshot() { hydrate(); return current; }

export function updateOrganizationSettings(updater: (settings: OrganizationSettings) => OrganizationSettings) {
  current = updater(current);
  localStorage.setItem(KEY, JSON.stringify(current));
  window.dispatchEvent(new Event(EVENT));
}

export function resetOrganizationSettings() {
  current = cloneInitial();
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

export function useOrganizationSettings() {
  return useSyncExternalStore(subscribe, snapshot, () => initialOrganizationSettings);
}
