import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";

import { initialPortfolioData } from "@/lib/portfolio-store";
import { parseWorkbook } from "@/lib/services/workbook-parser";

function candidate(name: string, bytes: Uint8Array): File {
  const arrayBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  return { name, size: bytes.byteLength, arrayBuffer: async () => arrayBuffer } as File;
}

describe("workbook parser", () => {
  it("validates the canonical PMO workbook and produces exact register counts", async () => {
    const bytes = await readFile(resolve("PMO-Master-Workbook.xlsx"));
    const preview = await parseWorkbook(candidate("PMO-Master-Workbook.xlsx", bytes), initialPortfolioData);

    expect(preview.status).toBe("VALIDATED");
    expect(preview.issues.filter((issue) => issue.severity === "BLOCKING")).toHaveLength(0);
    expect(preview.counts.map((count) => [count.label, count.total])).toEqual([
      ["Projects", 8],
      ["Tasks", 32],
      ["Risks", 16],
      ["Resources", 8],
      ["Budget", 96],
    ]);
    expect(preview.data?.budget[12].month).toBe("2026-01");
  });

  it("rejects a workbook that does not contain the required sheets", async () => {
    const workbook = new ExcelJS.Workbook();
    workbook.addWorksheet("Projects").addRow(["Code", "Name"]);
    const bytes = new Uint8Array(await workbook.xlsx.writeBuffer());
    const preview = await parseWorkbook(candidate("incomplete.xlsx", bytes), initialPortfolioData);

    expect(preview.status).toBe("FAILED");
    expect(preview.issues.some((issue) => issue.code === "STR-001" && issue.sheet === "Tasks")).toBe(true);
    expect(preview.data).toBeNull();
  });
});
