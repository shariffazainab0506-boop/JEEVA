-- ==============================================================================
-- JEEVA PORTAL - DATABASE SCHEMA MIGRATION: 003_secure_rpc_and_admin.sql
-- "Every Drop. Every Life."
-- Description: Stored procedures, secure admin bootstrap, and helper routines
-- ==============================================================================

-- 1. SECURE INITIAL-ADMIN SETUP PROCEDURE (No hardcoded credentials)
-- Can only be run in Supabase SQL editor by the database superuser/owner.
-- It elevates an existing registered user to 'admin' role safely.
CREATE OR REPLACE FUNCTION public.promote_user_to_admin(target_email TEXT)
RETURNS JSONB AS $$
DECLARE
    target_user_id UUID;
    result JSONB;
BEGIN
    -- Check if target user exists in auth.users
    SELECT id INTO target_user_id FROM auth.users WHERE email = target_email;
    
    IF target_user_id IS NULL THEN
        RETURN jsonb_build_object(
            'success', false,
            'message', 'User with provided email does not exist in auth.users.'
        );
    END IF;

    -- Update or insert profile
    INSERT INTO public.profiles (id, email, role, updated_at)
    VALUES (target_user_id, target_email, 'admin', timezone('utc'::text, now()))
    ON CONFLICT (id) DO UPDATE
    SET role = 'admin', updated_at = timezone('utc'::text, now());

    -- Record in audit log
    INSERT INTO public.audit_logs (actor_id, actor_role, action, target_entity, target_id, details)
    VALUES (target_user_id, 'system_bootstrap', 'PROMOTE_TO_ADMIN', 'profiles', target_user_id::text, 
            jsonb_build_object('promoted_email', target_email));

    RETURN jsonb_build_object(
        'success', true,
        'message', 'User successfully promoted to Platform Administrator.',
        'user_id', target_user_id
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Revoke execute from public/anon/authenticated - only superuser/service_role can execute!
REVOKE EXECUTE ON FUNCTION public.promote_user_to_admin(TEXT) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.promote_user_to_admin(TEXT) FROM anon;
REVOKE EXECUTE ON FUNCTION public.promote_user_to_admin(TEXT) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.promote_user_to_admin(TEXT) TO service_role;

-- 2. AUDIT LOGGING HELPER
CREATE OR REPLACE FUNCTION public.log_audit_event(
    p_action TEXT,
    p_target_entity TEXT,
    p_target_id TEXT,
    p_details JSONB DEFAULT '{}'::jsonb
)
RETURNS UUID AS $$
DECLARE
    new_audit_id UUID;
    v_role TEXT;
BEGIN
    SELECT role INTO v_role FROM public.profiles WHERE id = auth.uid();

    INSERT INTO public.audit_logs (actor_id, actor_role, action, target_entity, target_id, details)
    VALUES (auth.uid(), COALESCE(v_role, 'anonymous'), p_action, p_target_entity, p_target_id, p_details)
    RETURNING id INTO new_audit_id;

    RETURN new_audit_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.log_audit_event(TEXT, TEXT, TEXT, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.log_audit_event(TEXT, TEXT, TEXT, JSONB) TO anon;

-- 3. FUNCTION TO WITHDRAW DONOR CONSENT SAFELY
CREATE OR REPLACE FUNCTION public.withdraw_donor_consent(p_donor_id UUID, p_consent_type TEXT)
RETURNS JSONB AS $$
DECLARE
    v_user_id UUID;
BEGIN
    -- Verify ownership
    SELECT user_id INTO v_user_id FROM public.donors WHERE id = p_donor_id;

    IF v_user_id IS NULL OR v_user_id <> auth.uid() THEN
        RETURN jsonb_build_object('success', false, 'error', 'Unauthorized access to donor record.');
    END IF;

    -- Update donor flag
    IF p_consent_type = 'public_directory_listing' THEN
        UPDATE public.donors SET consent_public_directory = FALSE, updated_at = now() WHERE id = p_donor_id;
    ELSIF p_consent_type = 'emergency_contact' THEN
        UPDATE public.donors SET consent_contact = FALSE, updated_at = now() WHERE id = p_donor_id;
    END IF;

    -- Record withdrawal in consent_records
    UPDATE public.consent_records 
    SET withdrawn_at = timezone('utc'::text, now()), granted = FALSE
    WHERE donor_id = p_donor_id AND consent_type = p_consent_type AND withdrawn_at IS NULL;

    -- Audit log
    PERFORM public.log_audit_event(
        'WITHDRAW_CONSENT',
        'donors',
        p_donor_id::text,
        jsonb_build_object('consent_type', p_consent_type)
    );

    RETURN jsonb_build_object('success', true, 'message', 'Consent withdrawn successfully.');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.withdraw_donor_consent(UUID, TEXT) TO authenticated;
