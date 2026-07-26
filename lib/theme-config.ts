export const BUILT_IN_THEMES = ["default", "dark", "rose", "green", "orange", "red", "violet"] as const;
export const THEMES = [...BUILT_IN_THEMES, "custom"] as const;
export type Theme = (typeof THEMES)[number];

export interface CustomThemeConfig {
  name: string;
  colorScheme: "light" | "dark";
  background: string;
  foreground: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  muted: string;
  accent: string;
  accentHover: string;
  focus: string;
}

export const DEFAULT_CUSTOM_THEME: CustomThemeConfig = {
  name: "My custom theme",
  colorScheme: "light",
  background: "#f4f8f7",
  foreground: "#18332f",
  surface: "#ffffff",
  surfaceMuted: "#e5f1ee",
  border: "#bfd8d2",
  muted: "#55736c",
  accent: "#147d72",
  accentHover: "#0f6259",
  focus: "#147d72",
};

export const THEME_STORAGE_KEY = "pm-theme";
export const CUSTOM_THEME_STORAGE_KEY = "pm-custom-theme-v1";
export const THEME_EVENT = "pm-theme-change";

export function isTheme(value: string | null): value is Theme {
  return THEMES.some((theme) => theme === value);
}

export function isHexColor(value: string): boolean {
  return /^#[0-9a-f]{6}$/i.test(value);
}

export function normalizeCustomTheme(value: unknown): CustomThemeConfig {
  if (!value || typeof value !== "object") return DEFAULT_CUSTOM_THEME;
  const candidate = value as Partial<CustomThemeConfig>;
  const color = (key: keyof CustomThemeConfig) => typeof candidate[key] === "string" && isHexColor(candidate[key]) ? candidate[key] : DEFAULT_CUSTOM_THEME[key];
  return {
    name: typeof candidate.name === "string" && candidate.name.trim() ? candidate.name.slice(0, 40) : DEFAULT_CUSTOM_THEME.name,
    colorScheme: candidate.colorScheme === "dark" ? "dark" : "light",
    background: color("background"),
    foreground: color("foreground"),
    surface: color("surface"),
    surfaceMuted: color("surfaceMuted"),
    border: color("border"),
    muted: color("muted"),
    accent: color("accent"),
    accentHover: color("accentHover"),
    focus: color("focus"),
  };
}

export function applyCustomTheme(root: HTMLElement, theme: CustomThemeConfig): void {
  const properties: Record<string, string> = {
    "--background": theme.background,
    "--foreground": theme.foreground,
    "--surface": theme.surface,
    "--surface-muted": theme.surfaceMuted,
    "--border": theme.border,
    "--muted": theme.muted,
    "--accent": theme.accent,
    "--accent-hover": theme.accentHover,
    "--focus": theme.focus,
  };
  Object.entries(properties).forEach(([property, value]) => root.style.setProperty(property, value));
  root.style.colorScheme = theme.colorScheme;
}

export function clearCustomTheme(root: HTMLElement): void {
  ["--background", "--foreground", "--surface", "--surface-muted", "--border", "--muted", "--accent", "--accent-hover", "--focus"].forEach((property) => root.style.removeProperty(property));
  root.style.removeProperty("color-scheme");
}
