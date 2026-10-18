// ==============================================================================
// JEEVA Edge Function: register-donor
// Validates donor registration data, generates anonymous ID, writes consent & audit
// ==============================================================================

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.48.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RegisterDonorPayload {
  fullName: string;
  dob: string;
  weightKg: number;
  bloodGroup: string;
  phone: string;
  email?: string;
  state: string;
  district: string;
  city: string;
  pincode?: string;
  donationHistoryStatus: 'never' | 'known_date' | 'unknown';
  lastDonationDate?: string | null;
  healthDisclosures?: {
    hasChronicIllness: boolean;
    hasRecentInfection: boolean;
    recentSurgeryOrTattoo: boolean;
    currentMedications?: string;
    additionalNotes?: string;
  };
  consents: {
    dataProcessing: boolean;
    publicDirectory: boolean;
    contactConsent: boolean;
  };
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

    if (!supabaseUrl || !supabaseServiceKey) {
      return new Response(
        JSON.stringify({ error: 'Server configuration error: missing database credentials.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const body: RegisterDonorPayload = await req.json();

    // 1. Server-side Validation
    if (!body.fullName || body.fullName.trim().length < 2) {
      return new Response(JSON.stringify({ error: 'Full name is required (at least 2 characters).' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!body.dob) {
      return new Response(JSON.stringify({ error: 'Date of birth is required.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Weight check
    if (!body.weightKg || body.weightKg < 40 || body.weightKg > 250) {
      return new Response(
        JSON.stringify({ error: 'Valid weight in kilograms (minimum 40 kg for whole blood safety assessment) is required.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Blood group validation
    const validBloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'];
    if (!validBloodGroups.includes(body.bloodGroup)) {
      return new Response(JSON.stringify({ error: 'Invalid blood group specified.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Phone validation
    const phoneClean = body.phone ? body.phone.replace(/[^0-9+]/g, '') : '';
    if (phoneClean.length < 10) {
      return new Response(JSON.stringify({ error: 'A valid 10-digit phone number is required.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Mandatory Consent validation
    if (!body.consents?.dataProcessing) {
      return new Response(
        JSON.stringify({ error: 'Explicit consent for confidential data processing is required.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check optional authenticated user
    const authHeader = req.headers.get('Authorization');
    let userId: string | null = null;
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '');
      const { data: { user } } = await supabase.auth.getUser(token);
      if (user) {
        userId = user.id;
      }
    }

    // Generate unique Anonymous Donor ID (e.g., JEV-D-8A39B2)
    const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
    const anonymousDonorId = `JEV-D-${randomHex}`;

    // 2. Insert into donors table
    const { data: donorData, error: donorError } = await supabase
      .from('donors')
      .insert({
        user_id: userId,
        anonymous_donor_id: anonymousDonorId,
        full_name: body.fullName.trim(),
        dob: body.dob,
        weight_kg: body.weightKg,
        blood_group: body.bloodGroup,
        phone: body.phone.trim(),
        email: body.email?.trim() || null,
        state: body.state.trim(),
        district: body.district.trim(),
        city: body.city.trim(),
        pincode: body.pincode?.trim() || null,
        donation_history_status: body.donationHistoryStatus,
        last_donation_date: body.donationHistoryStatus === 'known_date' ? body.lastDonationDate : null,
        consent_data_processing: body.consents.dataProcessing,
        consent_public_directory: Boolean(body.consents.publicDirectory),
        consent_contact: Boolean(body.consents.contactConsent),
        verification_status: 'unverified',
      })
      .select('id, anonymous_donor_id')
      .single();

    if (donorError || !donorData) {
      console.error('Donor registration error:', donorError);
      return new Response(JSON.stringify({ error: 'Failed to record donor registration.' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 3. Insert health disclosures if provided (in restricted table)
    if (body.healthDisclosures) {
      await supabase.from('donor_health_disclosures').insert({
        donor_id: donorData.id,
        has_chronic_illness: body.healthDisclosures.hasChronicIllness,
        has_recent_infection: body.healthDisclosures.hasRecentInfection,
        recent_surgery_or_tattoo: body.healthDisclosures.recentSurgeryOrTattoo,
        current_medications: body.healthDisclosures.currentMedications || null,
        additional_notes: body.healthDisclosures.additionalNotes || null,
      });
    }

    // 4. Record consent log entries
    const consentEntries = [
      {
        donor_id: donorData.id,
        consent_type: 'data_processing',
        version: 'v1.0',
        granted: true,
        user_agent: req.headers.get('user-agent') || 'web',
      },
    ];

    if (body.consents.publicDirectory) {
      consentEntries.push({
        donor_id: donorData.id,
        consent_type: 'public_directory_listing',
        version: 'v1.0',
        granted: true,
        user_agent: req.headers.get('user-agent') || 'web',
      });
    }

    if (body.consents.contactConsent) {
      consentEntries.push({
        donor_id: donorData.id,
        consent_type: 'emergency_contact',
        version: 'v1.0',
        granted: true,
        user_agent: req.headers.get('user-agent') || 'web',
      });
    }

    await supabase.from('consent_records').insert(consentEntries);

    // 5. Audit log
    await supabase.from('audit_logs').insert({
      actor_id: userId,
      actor_role: userId ? 'donor' : 'anonymous',
      action: 'DONOR_REGISTRATION',
      target_entity: 'donors',
      target_id: donorData.id,
      details: {
        anonymous_donor_id: anonymousDonorId,
        blood_group: body.bloodGroup,
        public_directory: body.consents.publicDirectory,
      },
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Donor registration completed successfully.',
        anonymousDonorId: donorData.anonymous_donor_id,
        publicDirectoryEnabled: Boolean(body.consents.publicDirectory),
      }),
      { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
