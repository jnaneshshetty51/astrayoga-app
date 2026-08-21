-- Fixes infinite recursion in RLS policies that queried public.profiles
-- from within a policy defined on public.profiles (or that checked the
-- caller's role by re-querying profiles, itself gated by these policies).

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.app_role
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

DROP POLICY IF EXISTS "Therapist Wellness Access" ON public.wellness_cases;
CREATE POLICY "Therapist Wellness Access" ON public.wellness_cases FOR ALL USING (
  public.current_user_role() IN ('SUPER_ADMIN', 'ADMIN', 'THERAPIST')
);

DROP POLICY IF EXISTS "Super Admin Full Access Profiles" ON public.profiles;
CREATE POLICY "Super Admin Full Access Profiles" ON public.profiles FOR ALL USING (
  public.current_user_role() = 'SUPER_ADMIN'
);

DROP POLICY IF EXISTS "Super Admin Audit Log Read" ON public.audit_logs;
CREATE POLICY "Super Admin Audit Log Read" ON public.audit_logs FOR SELECT USING (
  public.current_user_role() IN ('SUPER_ADMIN', 'ADMIN')
);
