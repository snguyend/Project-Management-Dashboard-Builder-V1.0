import { describe, expect, it } from "vitest";

import { checkWorkbook } from "@/lib/services/workbook-intake";

describe("workbook intake", () => {
  it("accepts an Excel workbook within the configured limit", () => {
    expect(checkWorkbook({ name: "portfolio.xlsx", size: 1024 }, 10).accepted).toBe(true);
  });

  it("rejects presentation and Numbers files as data imports", () => {
    expect(checkWorkbook({ name: "portfolio.pptx", size: 1024 }, 10).accepted).toBe(false);
    expect(checkWorkbook({ name: "portfolio.numbers", size: 1024 }, 10).accepted).toBe(false);
  });

  it("rejects workbooks larger than the configured limit", () => {
    const result = checkWorkbook({ name: "portfolio.xlsx", size: 11 * 1024 * 1024 }, 10);
    expect(result.accepted).toBe(false);
    expect(result.message).toContain("10 MB");
  });
});