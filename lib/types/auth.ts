export const ROLES = ["OWNER", "ADMIN", "PM", "CONTRIBUTOR", "VIEWER"] as const;

export type Role = (typeof ROLES)[number];

export interface MembershipDto {
  id: string;
  orgId: string;
  orgName: string;
  teamId: string | null;
  teamName: string | null;
  role: Role;
}

export interface CurrentUserDto {
  id: string;
  email: string;
  fullName: string;
  memberships: MembershipDto[];
  activeMembership: MembershipDto;
}