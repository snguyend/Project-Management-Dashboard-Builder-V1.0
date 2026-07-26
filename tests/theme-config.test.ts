import { describe, expect, it } from "vitest";

import { BUILT_IN_THEMES, DEFAULT_CUSTOM_THEME, isHexColor, normalizeCustomTheme, THEMES } from "@/lib/theme-config";

describe("theme configuration", () => {
  it("exposes the requested built-in themes plus custom", () => {
    expect(BUILT_IN_THEMES).toEqual(["default", "dark", "rose", "green", "orange", "red", "violet"]);
    expect(THEMES).toEqual([...BUILT_IN_THEMES, "custom"]);
  });

  it("accepts six-digit colors and rejects incomplete values", () => {
    expect(isHexColor("#147d72")).toBe(true);
    expect(isHexColor("#ABCDEF")).toBe(true);
    expect(isHexColor("#fff")).toBe(false);
    expect(isHexColor("147d72")).toBe(false);
  });

  it("normalizes invalid custom theme fields without losing valid choices", () => {
    const normalized = normalizeCustomTheme({
      name: "Executive teal",
      colorScheme: "dark",
      accent: "#123456",
      background: "invalid",
    });
    expect(normalized.name).toBe("Executive teal");
    expect(normalized.colorScheme).toBe("dark");
    expect(normalized.accent).toBe("#123456");
    expect(normalized.background).toBe(DEFAULT_CUSTOM_THEME.background);
  });
});
