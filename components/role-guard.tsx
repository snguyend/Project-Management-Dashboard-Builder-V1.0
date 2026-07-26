import type { ReactNode } from "react";

import { hasAnyRole } from "@/lib/auth/permissions";
import type { Role } from "@/lib/types/auth";

export function RoleGuard({
  role,
  allowed,
  children,
  fallback = null,
}: {
  role: Role;
  allowed: readonly Role[];
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return hasAnyRole(role, allowed) ? children : fallback;
}