import { describe, expect, it } from "vitest";

import { can } from "@/lib/auth/permissions";

describe("role permission matrix", () => {
  it("prevents a Viewer from writing", () => {
    expect(can("VIEWER", "UPLOAD_VALIDATE")).toBe(false);
    expect(can("VIEWER", "COMMIT_IMPORT")).toBe(false);
    expect(can("VIEWER", "CORRECT_FIELD")).toBe(false);
  });

  it("allows a Viewer to view and export", () => {
    expect(can("VIEWER", "VIEW_DATA")).toBe(true);
    expect(can("VIEWER", "EXPORT")).toBe(true);
  });

  it("reserves organization management for Owner", () => {
    expect(can("OWNER", "MANAGE_ORG")).toBe(true);
    expect(can("ADMIN", "MANAGE_ORG")).toBe(false);
  });
});