-- JEEVA PORTAL - SAFE RLS AND PUBLIC DIRECTORY MIGRATION
-- Apply only AFTER 20261018000001_initial_schema.sql.
-- This migration intentionally keeps private donor, health, consent, request,
-- profile, and audit data unavailable to anonymous browser clients.

-- Enable RLS on all application tables.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blood_banks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donor_health_disclosures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blood_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blood_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.request_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper functions use an empty search_path and fully qualified names.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.get_staff_institution_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT sm.blood_bank_id
  FROM public.staff_memberships sm
  WHERE sm.user_id = auth.uid()
    AND sm.status = 'active'
  ORDER BY sm.created_at
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_staff_institution_id() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_staff_institution_id() TO authenticated, service_role;

-- Remove existing policies if this migration is being repaired/reapplied.
DO $$
DECLARE p RECORD;
BEGIN
  FOR p IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN (
        'profiles','blood_banks','staff_memberships','donors',
        'donor_health_disclosures','consent_records','blood_inventory',
        'blood_requests','request_status_history','audit_logs'
      )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I',
      p.policyname, p.schemaname, p.tablename);
  END LOOP;
END $$;

-- Profiles: users can read their own profile; only admins can read all.
CREATE POLICY profiles_select_self_or_admin ON public.profiles
FOR SELECT TO authenticated
USING (id = auth.uid() OR public.is_admin());

-- Users may update only their own non-role profile fields via column grants below.
CREATE POLICY profiles_update_self_or_admin ON public.profiles
FOR UPDATE TO authenticated
USING (id = auth.uid() OR public.is_admin())
WITH CHECK (id = auth.uid() OR public.is_admin());

-- Blood banks: public may see verified institution listings only.
CREATE POLICY blood_banks_public_verified_select ON public.blood_banks
FOR SELECT TO anon, authenticated
USING (verification_status = 'verified');

CREATE POLICY blood_banks_admin_all ON public.blood_banks
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Staff memberships: each staff member sees their own membership; admins manage all.
CREATE POLICY staff_memberships_self_or_admin_select ON public.staff_memberships
FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY staff_memberships_admin_all ON public.staff_memberships
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Donors: private records are not readable by anon or ordinary authenticated users.
CREATE POLICY donors_owner_select ON public.donors
FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY donors_owner_update ON public.donors
FOR UPDATE TO authenticated
USING (user_id = auth.uid() OR public.is_admin())
WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY donors_admin_all ON public.donors
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Health disclosures: strictly private; admin access is available only to an explicitly
-- authorized platform admin. Do not grant access to general staff roles.
CREATE POLICY health_disclosures_owner_select ON public.donor_health_disclosures
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.donors d
    WHERE d.id = donor_health_disclosures.donor_id
      AND d.user_id = auth.uid()
  )
  OR public.is_admin()
);

CREATE POLICY health_disclosures_admin_all ON public.donor_health_disclosures
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Consent history: donor owner and admin only.
CREATE POLICY consent_records_owner_select ON public.consent_records
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.donors d
    WHERE d.id = consent_records.donor_id
      AND d.user_id = auth.uid()
  )
  OR public.is_admin()
);

CREATE POLICY consent_records_admin_all ON public.consent_records
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Inventory: only for verified blood banks; mutations are admin-only until a
-- verified staff workflow is implemented.
CREATE POLICY blood_inventory_public_verified_select ON public.blood_inventory
FOR SELECT TO anon, authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.blood_banks b
    WHERE b.id = blood_inventory.blood_bank_id
      AND b.verification_status = 'verified'
  )
);

CREATE POLICY blood_inventory_admin_all ON public.blood_inventory
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Blood requests contain contact details and may contain patient identifiers.
-- Deliberately NO anon/public SELECT or INSERT policies.
CREATE POLICY blood_requests_owner_select ON public.blood_requests
FOR SELECT TO authenticated
USING (created_by = auth.uid() OR public.is_admin());

CREATE POLICY blood_requests_owner_insert ON public.blood_requests
FOR INSERT TO authenticated
WITH CHECK (created_by = auth.uid());

CREATE POLICY blood_requests_owner_update ON public.blood_requests
FOR UPDATE TO authenticated
USING (created_by = auth.uid() OR public.is_admin())
WITH CHECK (created_by = auth.uid() OR public.is_admin());

CREATE POLICY blood_requests_admin_delete ON public.blood_requests
FOR DELETE TO authenticated
USING (public.is_admin());

-- Request history: visible only to requester who owns the request or admin.
CREATE POLICY request_history_owner_or_admin_select ON public.request_status_history
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.blood_requests br
    WHERE br.id = request_status_history.request_id
      AND (br.created_by = auth.uid() OR public.is_admin())
  )
);

CREATE POLICY request_history_admin_insert ON public.request_status_history
FOR INSERT TO authenticated
WITH CHECK (public.is_admin());

-- Audit logs: no browser-role access. Trusted server/service role only.
-- RLS enabled and no policies intentionally.

-- Safe public donor directory view. It exposes only coarse, consented fields.
-- The view is intentionally owner-executed so its narrowly selected columns can
-- be read without granting SELECT on the private donors table.
DROP VIEW IF EXISTS public.donor_directory_public;
CREATE VIEW public.donor_directory_public
WITH (security_barrier = true)
AS
SELECT
  d.anonymous_donor_id,
  d.blood_group,
  d.state,
  d.district,
  d.city,
  d.verification_status,
  d.created_at
FROM public.donors d
WHERE d.consent_public_directory = TRUE
  AND d.consent_data_processing = TRUE
  AND d.verification_status = 'verified_by_institution'
  AND d.blood_group <> 'Unknown';

REVOKE ALL ON public.donor_directory_public FROM PUBLIC;
GRANT SELECT ON public.donor_directory_public TO anon, authenticated;

-- Explicit table privileges: no default browser access to sensitive tables.
REVOKE ALL ON public.profiles, public.blood_banks, public.staff_memberships,
  public.donors, public.donor_health_disclosures, public.consent_records,
  public.blood_inventory, public.blood_requests, public.request_status_history,
  public.audit_logs FROM anon, authenticated;

GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, phone, updated_at) ON public.profiles TO authenticated;

GRANT SELECT ON public.blood_banks TO anon, authenticated;
GRANT SELECT ON public.blood_inventory TO anon, authenticated;

GRANT SELECT ON public.staff_memberships TO authenticated;

GRANT SELECT ON public.donors TO authenticated;
GRANT UPDATE (consent_public_directory, consent_contact, updated_at) ON public.donors TO authenticated;

GRANT SELECT ON public.donor_health_disclosures TO authenticated;
GRANT SELECT ON public.consent_records TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.blood_requests TO authenticated;
GRANT SELECT, INSERT ON public.request_status_history TO authenticated;

-- Do not grant browser access to audit_logs.
REVOKE ALL ON public.audit_logs FROM anon, authenticated;

-- Note: donor registration and public emergency request submission should be
-- routed through reviewed server-side Edge Functions before enabling live data.
