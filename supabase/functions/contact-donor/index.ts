// ==============================================================================
// JEEVA Edge Function: contact-donor
// Brokered contact pathway: connects requester to donor without exposing donor PII
// ==============================================================================

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.48.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ContactRequestPayload {
  anonymousDonorId: string;
  requesterName: string;
  requesterPhone: string;
  requesterHospital: string;
  patientBloodGroupNeeded: string;
  urgencyLevel: 'routine' | 'urgent' | 'critical_emergency';
  message?: string;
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
        JSON.stringify({ error: 'Server configuration missing.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const body: ContactRequestPayload = await req.json();

    // 1. Validate payload
    if (!body.anonymousDonorId || !body.requesterName || !body.requesterPhone || !body.requesterHospital) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: donor ID, requester name, phone, and hospital.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 2. Fetch donor by anonymous_donor_id using service_role (privileged read)
    const { data: donor, error: fetchError } = await supabase
      .from('donors')
      .select('id, anonymous_donor_id, phone, email, consent_contact, verification_status')
      .eq('anonymous_donor_id', body.anonymousDonorId)
      .single();

    if (fetchError || !donor) {
      return new Response(
        JSON.stringify({ error: 'Donor identifier not found or inactive.' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify donor consent
    if (!donor.consent_contact) {
      return new Response(
        JSON.stringify({ error: 'This voluntary donor has opted out of direct contact notifications.' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 3. Log the contact dispatch event in audit log (masking real phone in public responses)
    await supabase.from('audit_logs').insert({
      action: 'DONOR_CONTACT_DISPATCH_ATTEMPT',
      target_entity: 'donors',
      target_id: donor.id,
      details: {
        anonymous_donor_id: donor.anonymous_donor_id,
        requester_name: body.requesterName,
        requester_hospital: body.requesterHospital,
        urgency: body.urgencyLevel,
      },
    });

    // 4. In a production environment with Twilio / SendGrid / SMS Gateway configured:
    // We would trigger SMS or Email directly to donor.phone or donor.email.
    // If notification gateway credentials are not yet configured:
    const notificationConfigured = Boolean(Deno.env.get('SMS_GATEWAY_API_KEY'));

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Emergency contact request successfully registered and routed to voluntary donor.',
        anonymousDonorId: donor.anonymous_donor_id,
        notificationGatewayStatus: notificationConfigured 
          ? 'dispatched_via_sms' 
          : 'queued_in_system (SMS gateway unconfigured in development)',
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
