import type { Role } from "@/lib/types/auth";

export type Capability =
  | "VIEW_DATA"
  | "DOWNLOAD_TEMPLATE"
  | "UPLOAD_VALIDATE"
  | "COMMIT_IMPORT"
  | "CORRECT_FIELD"
  | "EXPORT"
  | "MANAGE_MEMBERS"
  | "MANAGE_ORG";

const capabilities: Record<Capability, readonly Role[]> = {
  VIEW_DATA: ["OWNER", "ADMIN", "PM", "CONTRIBUTOR", "VIEWER"],
  DOWNLOAD_TEMPLATE: ["OWNER", "ADMIN", "PM", "CONTRIBUTOR", "VIEWER"],
  UPLOAD_VALIDATE: ["OWNER", "ADMIN", "PM", "CONTRIBUTOR"],
  COMMIT_IMPORT: ["OWNER", "ADMIN", "PM"],
  CORRECT_FIELD: ["OWNER", "ADMIN", "PM"],
  EXPORT: ["OWNER", "ADMIN", "PM", "CONTRIBUTOR", "VIEWER"],
  MANAGE_MEMBERS: ["OWNER", "ADMIN"],
  MANAGE_ORG: ["OWNER"],
};

export function can(role: Role, capability: Capability): boolean {
  return capabilities[capability].includes(role);
}

export function hasAnyRole(role: Role, allowedRoles: readonly Role[]): boolean {
  return allowedRoles.includes(role);
}