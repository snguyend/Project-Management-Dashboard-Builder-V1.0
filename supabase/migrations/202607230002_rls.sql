-- Project: pxecjtsyjdhaxzlpyygi
-- Defense in depth for PLAT-4 / FR-16 / NFR-4.

CREATE OR REPLACE FUNCTION public.is_org_member(target_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public."Membership" AS membership
    WHERE membership."userId" = auth.uid()
      AND membership."orgId" = target_org_id
  );
$$;

CREATE OR REPLACE FUNCTION public.can_write_org(target_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public."Membership" AS membership
    WHERE membership."userId" = auth.uid()
      AND membership."orgId" = target_org_id
      AND membership.role IN ('OWNER', 'ADMIN', 'PM')
  );
$$;

CREATE OR REPLACE FUNCTION public.can_manage_members(target_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public."Membership" AS membership
    WHERE membership."userId" = auth.uid()
      AND membership."orgId" = target_org_id
      AND membership.role IN ('OWNER', 'ADMIN')
  );
$$;

REVOKE ALL ON FUNCTION public.is_org_member(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.can_write_org(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.can_manage_members(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_org_member(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_write_org(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_manage_members(uuid) TO authenticated;

ALTER TABLE public."Organization" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Team" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Membership" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Project" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Task" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Risk" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Resource" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."BudgetLine" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Import" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."ImportError" ENABLE ROW LEVEL SECURITY;

CREATE POLICY organization_select ON public."Organization"
FOR SELECT TO authenticated
USING (public.is_org_member(id));

CREATE POLICY organization_owner_write ON public."Organization"
FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public."Membership" AS membership
    WHERE membership."userId" = auth.uid()
      AND membership."orgId" = id
      AND membership.role = 'OWNER'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public."Membership" AS membership
    WHERE membership."userId" = auth.uid()
      AND membership."orgId" = id
      AND membership.role = 'OWNER'
  )
);

CREATE POLICY team_select ON public."Team"
FOR SELECT TO authenticated
USING (public.is_org_member("orgId"));

CREATE POLICY team_owner_write ON public."Team"
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public."Membership" AS membership
    WHERE membership."userId" = auth.uid()
      AND membership."orgId" = "Team"."orgId"
      AND membership.role = 'OWNER'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public."Membership" AS membership
    WHERE membership."userId" = auth.uid()
      AND membership."orgId" = "Team"."orgId"
      AND membership.role = 'OWNER'
  )
);

CREATE POLICY user_self_or_org_select ON public."User"
FOR SELECT TO authenticated
USING (
  id = auth.uid()
  OR EXISTS (
    SELECT 1
    FROM public."Membership" AS target_membership
    JOIN public."Membership" AS current_membership
      ON current_membership."orgId" = target_membership."orgId"
    WHERE target_membership."userId" = "User".id
      AND current_membership."userId" = auth.uid()
  )
);

CREATE POLICY user_self_update ON public."User"
FOR UPDATE TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

CREATE POLICY membership_select ON public."Membership"
FOR SELECT TO authenticated
USING ("userId" = auth.uid() OR public.is_org_member("orgId"));

CREATE POLICY membership_admin_write ON public."Membership"
FOR ALL TO authenticated
USING (public.can_manage_members("orgId"))
WITH CHECK (public.can_manage_members("orgId"));

CREATE POLICY project_select ON public."Project"
FOR SELECT TO authenticated USING (public.is_org_member("orgId"));
CREATE POLICY project_write ON public."Project"
FOR ALL TO authenticated USING (public.can_write_org("orgId"))
WITH CHECK (public.can_write_org("orgId"));

CREATE POLICY task_select ON public."Task"
FOR SELECT TO authenticated USING (public.is_org_member("orgId"));
CREATE POLICY task_write ON public."Task"
FOR ALL TO authenticated USING (public.can_write_org("orgId"))
WITH CHECK (public.can_write_org("orgId"));

CREATE POLICY risk_select ON public."Risk"
FOR SELECT TO authenticated USING (public.is_org_member("orgId"));
CREATE POLICY risk_write ON public."Risk"
FOR ALL TO authenticated USING (public.can_write_org("orgId"))
WITH CHECK (public.can_write_org("orgId"));

CREATE POLICY resource_select ON public."Resource"
FOR SELECT TO authenticated USING (public.is_org_member("orgId"));
CREATE POLICY resource_write ON public."Resource"
FOR ALL TO authenticated USING (public.can_write_org("orgId"))
WITH CHECK (public.can_write_org("orgId"));

CREATE POLICY budget_line_select ON public."BudgetLine"
FOR SELECT TO authenticated USING (public.is_org_member("orgId"));
CREATE POLICY budget_line_write ON public."BudgetLine"
FOR ALL TO authenticated USING (public.can_write_org("orgId"))
WITH CHECK (public.can_write_org("orgId"));

CREATE POLICY import_select ON public."Import"
FOR SELECT TO authenticated USING (public.is_org_member("orgId"));
CREATE POLICY import_write ON public."Import"
FOR ALL TO authenticated USING (public.can_write_org("orgId"))
WITH CHECK (public.can_write_org("orgId"));

CREATE POLICY import_error_select ON public."ImportError"
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public."Import" AS import_record
    WHERE import_record.id = "ImportError"."importId"
      AND public.is_org_member(import_record."orgId")
  )
);

CREATE POLICY import_error_write ON public."ImportError"
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public."Import" AS import_record
    WHERE import_record.id = "ImportError"."importId"
      AND public.can_write_org(import_record."orgId")
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public."Import" AS import_record
    WHERE import_record.id = "ImportError"."importId"
      AND public.can_write_org(import_record."orgId")
  )
);
