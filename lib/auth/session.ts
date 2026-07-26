import type { CurrentUserDto, MembershipDto, Role } from "@/lib/types/auth";
import { ROLES } from "@/lib/types/auth";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

interface MembershipRow {
  id: string;
  orgId: string;
  teamId: string | null;
  role: string;
  organization: { name: string } | null;
  team: { name: string } | null;
}

function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}

export async function getCurrentUser(): Promise<CurrentUserDto | null> {
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user?.email) return null;

  const { data, error } = await supabase
    .from("Membership")
    .select("id, orgId, teamId, role, organization:Organization(name), team:Team(name)")
    .eq("userId", authData.user.id);

  if (error) throw new Error(`Unable to resolve membership: ${error.message}`);

  const rows = (data ?? []) as unknown as MembershipRow[];
  const memberships: MembershipDto[] = rows.flatMap((row) =>
    isRole(row.role) && row.organization
      ? [
          {
            id: row.id,
            orgId: row.orgId,
            orgName: row.organization.name,
            teamId: row.teamId,
            teamName: row.team?.name ?? null,
            role: row.role,
          },
        ]
      : [],
  );

  if (!memberships[0]) return null;

  return {
    id: authData.user.id,
    email: authData.user.email,
    fullName:
      (authData.user.user_metadata.full_name as string | undefined) ?? authData.user.email,
    memberships,
    activeMembership: memberships[0],
  };
}

export async function requireRole(allowedRoles: readonly Role[]): Promise<CurrentUserDto> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!allowedRoles.includes(user.activeMembership.role)) redirect("/forbidden");
  return user;
}