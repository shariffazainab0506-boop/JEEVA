-- JEEVA PORTAL - SECURE RPC AND ADMIN FUNCTIONS
-- Apply only AFTER the initial schema and safe RLS migration.
-- Never place the service-role key in frontend code.

-- Admin bootstrap: callable only by service_role from a trusted server context.
CREATE OR REPLACE FUNCTION public.promote_user_to_admin(target_email TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  target_user_id UUID;
BEGIN
  IF target_email IS NULL OR length(trim(target_email)) = 0 THEN
    RETURN jsonb_build_object('success', false, 'message', 'Email is required.');
  END IF;

  SELECT u.id
    INTO target_user_id
  FROM auth.users AS u
  WHERE lower(u.email) = lower(trim(target_email))
  LIMIT 1;

  IF target_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'User was not found.');
  END IF;

  INSERT INTO public.profiles (id, email, role, updated_at)
  SELECT target_user_id, trim(target_email), 'admin', now()
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        role = 'admin',
        updated_at = now();

  INSERT INTO public.audit_logs
    (actor_id, actor_role, action, target_entity, target_id, details)
  VALUES
    (NULL, 'system_bootstrap', 'PROMOTE_TO_ADMIN', 'profiles',
     target_user_id::text,
     jsonb_build_object('promoted_user_id', target_user_id));

  RETURN jsonb_build_object(
    'success', true,
    'message', 'User promoted to Platform Administrator.',
    'user_id', target_user_id
  );
END;
$$;

REVOKE ALL ON FUNCTION public.promote_user_to_admin(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.promote_user_to_admin(TEXT) TO service_role;

-- Audit log writes are intentionally not exposed as a client-callable RPC.
-- Trusted Edge Functions may insert audit rows using the service-role key stored
-- only in server-side secrets. No browser grants are provided here.

-- Donor consent withdrawal: donor must be linked to the authenticated account.
CREATE OR REPLACE FUNCTION public.withdraw_donor_consent(
  p_donor_id UUID,
  p_consent_type TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID;
  v_rows INTEGER;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Authentication required.');
  END IF;

  IF p_consent_type NOT IN ('public_directory_listing', 'emergency_contact') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unsupported consent type.');
  END IF;

  SELECT d.user_id
    INTO v_user_id
  FROM public.donors AS d
  WHERE d.id = p_donor_id;

  IF v_user_id IS NULL OR v_user_id <> auth.uid() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Unauthorized access to donor record.');
  END IF;

  IF p_consent_type = 'public_directory_listing' THEN
    UPDATE public.donors
      SET consent_public_directory = FALSE, updated_at = now()
      WHERE id = p_donor_id AND user_id = auth.uid();
  ELSE
    UPDATE public.donors
      SET consent_contact = FALSE, updated_at = now()
      WHERE id = p_donor_id AND user_id = auth.uid();
  END IF;

  UPDATE public.consent_records
    SET withdrawn_at = now(), granted = FALSE
    WHERE donor_id = p_donor_id
      AND consent_type = p_consent_type
      AND withdrawn_at IS NULL;

  INSERT INTO public.audit_logs
    (actor_id, actor_role, action, target_entity, target_id, details)
  VALUES
    (auth.uid(), 'donor', 'WITHDRAW_CONSENT', 'donors', p_donor_id::text,
     jsonb_build_object('consent_type', p_consent_type));

  RETURN jsonb_build_object('success', true, 'message', 'Consent withdrawn.');
END;
$$;

REVOKE ALL ON FUNCTION public.withdraw_donor_consent(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.withdraw_donor_consent(UUID, TEXT) TO authenticated, service_role;

-- Timestamp helper is schema-internal, not a browser-callable RPC.
REVOKE ALL ON FUNCTION public.update_timestamp_column() FROM PUBLIC, anon, authenticated;
