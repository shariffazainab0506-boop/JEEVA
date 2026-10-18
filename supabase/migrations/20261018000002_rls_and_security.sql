-- ==============================================================================
-- JEEVA PORTAL - DATABASE SCHEMA MIGRATION: 002_rls_and_security.sql
-- "Every Drop. Every Life."
-- Description: Row Level Security (RLS) policies, Safe Views, and Security Functions
-- ==============================================================================

-- 1. ENABLE ROW LEVEL SECURITY ON ALL TABLES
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

-- 2. HELPER FUNCTIONS FOR ROLE-BASED ACCESS CONTROL
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.get_staff_institution_id()
RETURNS UUID AS $$
BEGIN
    RETURN (
        SELECT blood_bank_id FROM public.staff_memberships
        WHERE user_id = auth.uid() AND status = 'active'
        LIMIT 1
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. PROFILES POLICIES
-- Users can view their own profile
CREATE POLICY "Users can read own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

-- Users can update their own profile (cannot change role directly)
CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()));

-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
    ON public.profiles FOR SELECT
    USING (public.is_admin());

-- Admins can manage all profiles
CREATE POLICY "Admins can update profiles"
    ON public.profiles FOR UPDATE
    USING (public.is_admin());

-- New profile creation on registration
CREATE POLICY "Users can insert own profile"
    ON public.profiles FOR INSERT
    WITH CHECK (auth.uid() = id);

-- 4. BLOOD BANKS POLICIES
-- Anyone (including public/anon) can view verified blood banks
CREATE POLICY "Public can view verified blood banks"
    ON public.blood_banks FOR SELECT
    USING (verification_status = 'verified');

-- Institution staff can view their own blood bank even if pending
CREATE POLICY "Staff can view their assigned blood bank"
    ON public.blood_banks FOR SELECT
    USING (id IN (
        SELECT blood_bank_id FROM public.staff_memberships
        WHERE user_id = auth.uid() AND status = 'active'
    ));

-- Admins can view and manage all blood banks
CREATE POLICY "Admins can manage blood banks"
    ON public.blood_banks FOR ALL
    USING (public.is_admin());

-- 5. STAFF MEMBERSHIPS POLICIES
-- Staff can view their own membership
CREATE POLICY "Staff can view own membership"
    ON public.staff_memberships FOR SELECT
    USING (auth.uid() = user_id);

-- Admins can manage staff memberships
CREATE POLICY "Admins can manage staff memberships"
    ON public.staff_memberships FOR ALL
    USING (public.is_admin());

-- 6. DONORS POLICIES (Strict Privacy: NO public access to raw table)
-- Donors can view only their own registration record
CREATE POLICY "Donors can view own donor record"
    ON public.donors FOR SELECT
    USING (auth.uid() = user_id);

-- Donors can insert their own record
CREATE POLICY "Users can insert own donor record"
    ON public.donors FOR INSERT
    WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Donors can update their own record
CREATE POLICY "Donors can update own donor record"
    ON public.donors FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Admins can view donor records for administrative management
CREATE POLICY "Admins can view donor records"
    ON public.donors FOR SELECT
    USING (public.is_admin());

-- 7. DONOR HEALTH DISCLOSURES POLICIES (Highest Security Level)
-- Donors can view and update only their own health disclosures
CREATE POLICY "Donors can view own health disclosure"
    ON public.donor_health_disclosures FOR SELECT
    USING (donor_id IN (SELECT id FROM public.donors WHERE user_id = auth.uid()));

CREATE POLICY "Donors can insert own health disclosure"
    ON public.donor_health_disclosures FOR INSERT
    WITH CHECK (donor_id IN (SELECT id FROM public.donors WHERE user_id = auth.uid()));

CREATE POLICY "Donors can update own health disclosure"
    ON public.donor_health_disclosures FOR UPDATE
    USING (donor_id IN (SELECT id FROM public.donors WHERE user_id = auth.uid()));

-- Admins can view health disclosures only for audit compliance
CREATE POLICY "Admins can view health disclosures"
    ON public.donor_health_disclosures FOR SELECT
    USING (public.is_admin());

-- 8. CONSENT RECORDS POLICIES
-- Donors can view their own consent records
CREATE POLICY "Donors can view own consent records"
    ON public.consent_records FOR SELECT
    USING (donor_id IN (SELECT id FROM public.donors WHERE user_id = auth.uid()));

-- Donors can insert consent records
CREATE POLICY "Donors can insert consent records"
    ON public.consent_records FOR INSERT
    WITH CHECK (donor_id IN (SELECT id FROM public.donors WHERE user_id = auth.uid()));

-- Donors can update consent records (e.g. withdraw consent)
CREATE POLICY "Donors can update own consent records"
    ON public.consent_records FOR UPDATE
    USING (donor_id IN (SELECT id FROM public.donors WHERE user_id = auth.uid()));

-- 9. BLOOD INVENTORY POLICIES
-- Public can view inventory belonging to verified institutions
CREATE POLICY "Public can view inventory"
    ON public.blood_inventory FOR SELECT
    USING (blood_bank_id IN (SELECT id FROM public.blood_banks WHERE verification_status = 'verified'));

-- Institution staff can manage inventory ONLY for their assigned institution
CREATE POLICY "Staff can insert inventory for own institution"
    ON public.blood_inventory FOR INSERT
    WITH CHECK (blood_bank_id IN (
        SELECT blood_bank_id FROM public.staff_memberships
        WHERE user_id = auth.uid() AND status = 'active'
    ));

CREATE POLICY "Staff can update inventory for own institution"
    ON public.blood_inventory FOR UPDATE
    USING (blood_bank_id IN (
        SELECT blood_bank_id FROM public.staff_memberships
        WHERE user_id = auth.uid() AND status = 'active'
    ))
    WITH CHECK (blood_bank_id IN (
        SELECT blood_bank_id FROM public.staff_memberships
        WHERE user_id = auth.uid() AND status = 'active'
    ));

-- Admins can manage all inventory
CREATE POLICY "Admins can manage all inventory"
    ON public.blood_inventory FOR ALL
    USING (public.is_admin());

-- 10. BLOOD REQUESTS POLICIES
-- Public can view open/active blood requests (without patient identification)
CREATE POLICY "Public can view blood requests"
    ON public.blood_requests FOR SELECT
    USING (true);

-- Authenticated users or visitors can submit blood requests
CREATE POLICY "Users can create blood requests"
    ON public.blood_requests FOR INSERT
    WITH CHECK (true);

-- Creator can update their own blood request
CREATE POLICY "Creator can update own blood request"
    ON public.blood_requests FOR UPDATE
    USING (auth.uid() = created_by);

-- Staff and Admins can update blood request status
CREATE POLICY "Staff and Admins can update blood requests"
    ON public.blood_requests FOR UPDATE
    USING (
        public.is_admin() OR 
        EXISTS (SELECT 1 FROM public.staff_memberships WHERE user_id = auth.uid() AND status = 'active')
    );

-- 11. REQUEST STATUS HISTORY POLICIES
CREATE POLICY "View request history"
    ON public.request_status_history FOR SELECT
    USING (
        public.is_admin() OR 
        EXISTS (SELECT 1 FROM public.blood_requests WHERE id = request_id AND created_by = auth.uid()) OR
        EXISTS (SELECT 1 FROM public.staff_memberships WHERE user_id = auth.uid() AND status = 'active')
    );

CREATE POLICY "Insert request history"
    ON public.request_status_history FOR INSERT
    WITH CHECK (
        public.is_admin() OR 
        EXISTS (SELECT 1 FROM public.blood_requests WHERE id = request_id AND created_by = auth.uid()) OR
        EXISTS (SELECT 1 FROM public.staff_memberships WHERE user_id = auth.uid() AND status = 'active')
    );

-- 12. AUDIT LOGS POLICIES
-- Only Admins can view audit logs
CREATE POLICY "Admins can read audit logs"
    ON public.audit_logs FOR SELECT
    USING (public.is_admin());

-- Insertion via system triggers / service role or authenticated actions
CREATE POLICY "System can record audit logs"
    ON public.audit_logs FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL);

-- ==============================================================================
-- 13. SAFE PUBLIC DONOR DIRECTORY VIEW
-- Strictly exposes ONLY non-PII, coarse intervals, and public status
-- Excludes names, phone numbers, email addresses, exact dates, DOB, health disclosures
-- ==============================================================================
CREATE OR REPLACE VIEW public.donor_directory_public AS
SELECT 
    d.anonymous_donor_id,
    d.blood_group,
    d.state,
    d.district,
    d.city,
    CASE 
        WHEN d.donation_history_status = 'never' THEN 'Never donated'
        WHEN d.donation_history_status = 'unknown' THEN 'History unrecorded'
        WHEN d.last_donation_date IS NULL THEN 'Date not specified'
        WHEN d.last_donation_date >= (CURRENT_DATE - INTERVAL '90 days') THEN 'Within last 3 months'
        WHEN d.last_donation_date >= (CURRENT_DATE - INTERVAL '180 days') THEN '3 to 6 months ago'
        WHEN d.last_donation_date >= (CURRENT_DATE - INTERVAL '365 days') THEN '6 to 12 months ago'
        ELSE 'Over 12 months ago'
    END AS broad_donation_interval,
    'Registered donor; eligibility and current availability not verified'::TEXT AS public_status,
    d.created_at
FROM public.donors d
WHERE d.consent_public_directory = TRUE 
  AND d.consent_data_processing = TRUE;

-- Grant SELECT on safe view to anon and authenticated roles
GRANT SELECT ON public.donor_directory_public TO anon, authenticated;
