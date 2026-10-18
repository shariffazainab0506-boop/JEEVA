-- ==============================================================================
-- JEEVA PORTAL - DATABASE SCHEMA MIGRATION: 001_initial_schema.sql
-- "Every Drop. Every Life."
-- Description: Core tables, foreign keys, constraints, triggers, and indices
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES TABLE (Linked with Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    full_name TEXT,
    phone TEXT,
    role TEXT NOT NULL DEFAULT 'visitor' CHECK (role IN ('visitor', 'donor', 'hospital_staff', 'admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Index on role for fast authorization lookup
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- 2. BLOOD BANKS / PARTICIPATING INSTITUTIONS (Initially empty)
CREATE TABLE IF NOT EXISTS public.blood_banks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    license_number TEXT NOT NULL UNIQUE,
    state TEXT NOT NULL,
    district TEXT NOT NULL,
    city TEXT NOT NULL,
    address TEXT NOT NULL,
    pincode TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    emergency_phone TEXT NOT NULL,
    email TEXT NOT NULL,
    verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'suspended')),
    onboarded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_blood_banks_location ON public.blood_banks(state, district);
CREATE INDEX IF NOT EXISTS idx_blood_banks_status ON public.blood_banks(verification_status);

-- 3. STAFF MEMBERSHIPS (Institution-scoped roles)
CREATE TABLE IF NOT EXISTS public.staff_memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    blood_bank_id UUID NOT NULL REFERENCES public.blood_banks(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('inventory_manager', 'medical_officer', 'coordinator', 'admin')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'revoked')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE(user_id, blood_bank_id)
);

CREATE INDEX IF NOT EXISTS idx_staff_user ON public.staff_memberships(user_id);
CREATE INDEX IF NOT EXISTS idx_staff_bank ON public.staff_memberships(blood_bank_id);

-- 4. DONORS (Private donor registrations - NEVER exposed directly to public)
CREATE TABLE IF NOT EXISTS public.donors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    anonymous_donor_id TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    dob DATE NOT NULL,
    weight_kg NUMERIC(5,1) NOT NULL CHECK (weight_kg >= 30 AND weight_kg <= 250),
    blood_group TEXT NOT NULL CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown')),
    phone TEXT NOT NULL,
    email TEXT,
    state TEXT NOT NULL,
    district TEXT NOT NULL,
    city TEXT NOT NULL,
    pincode TEXT,
    donation_history_status TEXT NOT NULL CHECK (donation_history_status IN ('never', 'known_date', 'unknown')),
    last_donation_date DATE,
    consent_data_processing BOOLEAN NOT NULL DEFAULT FALSE,
    consent_public_directory BOOLEAN NOT NULL DEFAULT FALSE,
    consent_contact BOOLEAN NOT NULL DEFAULT FALSE,
    verification_status TEXT NOT NULL DEFAULT 'unverified' 
        CHECK (verification_status IN ('unverified', 'contacted', 'temporarily_deferred', 'permanently_deferred', 'verified_by_institution')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_donors_user_id ON public.donors(user_id);
CREATE INDEX IF NOT EXISTS idx_donors_blood_group ON public.donors(blood_group);
CREATE INDEX IF NOT EXISTS idx_donors_location ON public.donors(state, district);
CREATE INDEX IF NOT EXISTS idx_donors_public_consent ON public.donors(consent_public_directory);

-- 5. DONOR HEALTH DISCLOSURES (Strictly restricted, separate from donor contact & public info)
CREATE TABLE IF NOT EXISTS public.donor_health_disclosures (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    donor_id UUID NOT NULL REFERENCES public.donors(id) ON DELETE CASCADE UNIQUE,
    has_chronic_illness BOOLEAN NOT NULL DEFAULT FALSE,
    has_recent_infection BOOLEAN NOT NULL DEFAULT FALSE,
    recent_surgery_or_tattoo BOOLEAN NOT NULL DEFAULT FALSE,
    current_medications TEXT,
    additional_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_health_donor_id ON public.donor_health_disclosures(donor_id);

-- 6. CONSENT RECORDS (Auditable log of consents granted or revoked)
CREATE TABLE IF NOT EXISTS public.consent_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    donor_id UUID NOT NULL REFERENCES public.donors(id) ON DELETE CASCADE,
    consent_type TEXT NOT NULL CHECK (consent_type IN ('data_processing', 'public_directory_listing', 'emergency_contact')),
    version TEXT NOT NULL DEFAULT 'v1.0',
    granted BOOLEAN NOT NULL,
    ip_hash TEXT,
    user_agent TEXT,
    withdrawn_at TIMESTAMPTZ,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_consent_donor ON public.consent_records(donor_id);

-- 7. BLOOD INVENTORY (Verified units at participating institutions)
CREATE TABLE IF NOT EXISTS public.blood_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    blood_bank_id UUID NOT NULL REFERENCES public.blood_banks(id) ON DELETE CASCADE,
    blood_group TEXT NOT NULL CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    component TEXT NOT NULL CHECK (component IN (
        'Whole Blood', 
        'Packed Red Blood Cells (PRBC)', 
        'Fresh Frozen Plasma (FFP)', 
        'Platelet Concentrate (RDP)', 
        'Single Donor Platelet (SDP)', 
        'Cryoprecipitate'
    )),
    units_available INTEGER NOT NULL DEFAULT 0 CHECK (units_available >= 0),
    low_stock_threshold INTEGER NOT NULL DEFAULT 5 CHECK (low_stock_threshold >= 0),
    last_verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    verified_by UUID REFERENCES auth.users(id),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE(blood_bank_id, blood_group, component)
);

CREATE INDEX IF NOT EXISTS idx_inventory_bank_group ON public.blood_inventory(blood_bank_id, blood_group);

-- 8. BLOOD REQUESTS (Emergency or clinical blood requests)
CREATE TABLE IF NOT EXISTS public.blood_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_number TEXT UNIQUE NOT NULL,
    patient_identifier TEXT, -- Pseudonymized or hospital file no.
    hospital_name TEXT NOT NULL,
    hospital_state TEXT NOT NULL,
    hospital_district TEXT NOT NULL,
    blood_group TEXT NOT NULL CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    blood_component TEXT NOT NULL CHECK (blood_component IN (
        'Whole Blood', 
        'Packed Red Blood Cells (PRBC)', 
        'Fresh Frozen Plasma (FFP)', 
        'Platelet Concentrate (RDP)', 
        'Single Donor Platelet (SDP)', 
        'Cryoprecipitate'
    )),
    units_needed INTEGER NOT NULL CHECK (units_needed > 0 AND units_needed <= 100),
    urgency TEXT NOT NULL CHECK (urgency IN ('routine', 'urgent', 'critical_emergency')),
    contact_person TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    reason TEXT,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'matched', 'in_progress', 'fulfilled', 'cancelled', 'expired')),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_requests_status ON public.blood_requests(status);
CREATE INDEX IF NOT EXISTS idx_requests_group ON public.blood_requests(blood_group);
CREATE INDEX IF NOT EXISTS idx_requests_location ON public.blood_requests(hospital_state, hospital_district);

-- 9. REQUEST STATUS HISTORY (Auditable state transitions)
CREATE TABLE IF NOT EXISTS public.request_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES public.blood_requests(id) ON DELETE CASCADE,
    previous_status TEXT,
    new_status TEXT NOT NULL,
    changed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    reason_or_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_request_history ON public.request_status_history(request_id);

-- 10. AUDIT LOGS (Security and administrative audit trail)
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    actor_role TEXT,
    action TEXT NOT NULL,
    target_entity TEXT NOT NULL,
    target_id TEXT NOT NULL,
    details JSONB,
    ip_hash TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_audit_action ON public.audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_actor ON public.audit_logs(actor_id);
CREATE INDEX IF NOT EXISTS idx_audit_created ON public.audit_logs(created_at);

-- ==============================================================================
-- AUTOMATIC TIMESTAMPS TRIGGER FUNCTION
-- ==============================================================================
CREATE OR REPLACE FUNCTION update_timestamp_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_profiles_updated_at ON public.profiles;
CREATE TRIGGER trigger_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();

DROP TRIGGER IF EXISTS trigger_blood_banks_updated_at ON public.blood_banks;
CREATE TRIGGER trigger_blood_banks_updated_at BEFORE UPDATE ON public.blood_banks FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();

DROP TRIGGER IF EXISTS trigger_staff_memberships_updated_at ON public.staff_memberships;
CREATE TRIGGER trigger_staff_memberships_updated_at BEFORE UPDATE ON public.staff_memberships FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();

DROP TRIGGER IF EXISTS trigger_donors_updated_at ON public.donors;
CREATE TRIGGER trigger_donors_updated_at BEFORE UPDATE ON public.donors FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();

DROP TRIGGER IF EXISTS trigger_donor_health_disclosures_updated_at ON public.donor_health_disclosures;
CREATE TRIGGER trigger_donor_health_disclosures_updated_at BEFORE UPDATE ON public.donor_health_disclosures FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();

DROP TRIGGER IF EXISTS trigger_blood_inventory_updated_at ON public.blood_inventory;
CREATE TRIGGER trigger_blood_inventory_updated_at BEFORE UPDATE ON public.blood_inventory FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();

DROP TRIGGER IF EXISTS trigger_blood_requests_updated_at ON public.blood_requests;
CREATE TRIGGER trigger_blood_requests_updated_at BEFORE UPDATE ON public.blood_requests FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
