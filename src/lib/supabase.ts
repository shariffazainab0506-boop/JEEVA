// ==============================================================================
// JEEVA Portal - Supabase Client & Backend API Service
// Handles client authentication, queries, RLS boundaries, and fallback state
// ==============================================================================

import { createClient } from '@supabase/supabase-js';
import type {
  PublicDonorDirectoryItem,
  BloodBank,
  BloodInventoryItem,
  BloodRequest,
  AuditLogItem,
  DonorRecord,
} from '@/types';
import type { DonorRegistrationFormData, BloodRequestFormData, BrokeredContactFormData } from './schemas';

// Environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://mock-jeeva.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'mock-key';

export const isLiveSupabaseConfigured = Boolean(
  supabaseUrl &&
  !supabaseUrl.includes('mock-jeeva') &&
  !supabaseUrl.includes('placeholder') &&
  supabaseAnonKey &&
  supabaseAnonKey !== 'mock-key' &&
  !supabaseAnonKey.includes('placeholder')
);

export const isRealDataCollectionEnabled = import.meta.env.VITE_ENABLE_REAL_DATA_COLLECTION === 'true';

// Supabase client instance
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

// Helper for generating Anonymous Donor ID: JEV-D-XXXXXX
export function generateAnonymousDonorId(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let result = 'JEV-D-';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// -----------------------------------------------------------------------------
// PUBLIC DONOR DIRECTORY SERVICE
// Accesses safe view `donor_directory_public` (Strictly non-PII, coarse data)
// -----------------------------------------------------------------------------
export async function getPublicDonorDirectory(params: {
  bloodGroup?: string;
  state?: string;
  district?: string;
  page?: number;
  pageSize?: number;
}): Promise<{ data: PublicDonorDirectoryItem[]; total: number }> {
  const page = params.page || 1;
  const pageSize = params.pageSize || 12;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  if (isLiveSupabaseConfigured) {
    let query = supabase
      .from('donor_directory_public')
      .select('*', { count: 'exact' });

    if (params.bloodGroup && params.bloodGroup !== 'ALL') {
      query = query.eq('blood_group', params.bloodGroup);
    }
    if (params.state && params.state.trim() !== '') {
      query = query.ilike('state', `%${params.state.trim()}%`);
    }
    if (params.district && params.district.trim() !== '') {
      query = query.ilike('district', `%${params.district.trim()}%`);
    }

    query = query.range(from, to).order('created_at', { ascending: false });

    const { data, count, error } = await query;
    if (error) {
      console.warn('Error querying donor_directory_public:', error.message);
      return { data: [], total: 0 };
    }
    return { data: (data as PublicDonorDirectoryItem[]) || [], total: count || 0 };
  }

  // When live backend is unconfigured, return honest empty state
  return { data: [], total: 0 };
}

// -----------------------------------------------------------------------------
// DONOR REGISTRATION SERVICE
// Submits to JEEVA database; enforces consent, privacy, and non-hospital delivery
// -----------------------------------------------------------------------------
export async function registerDonor(
  formData: DonorRegistrationFormData,
  userId?: string | null
): Promise<{ success: boolean; anonymousDonorId: string; message: string }> {
  const anonymousId = generateAnonymousDonorId();

  if (!isRealDataCollectionEnabled) {
    // Privacy safeguard notice
    console.info('[JEEVA Privacy Safeguard] Real data collection disabled in staging/preview mode.');
    // Simulate safe response for UI testing without saving real PII
    return {
      success: true,
      anonymousDonorId: anonymousId,
      message: 'Registration processed in safe preview mode (Data collection safeguard active).',
    };
  }

  if (isLiveSupabaseConfigured) {
    // 1. Insert into donors table
    const { data: donor, error: donorError } = await supabase
      .from('donors')
      .insert({
        user_id: userId || null,
        anonymous_donor_id: anonymousId,
        full_name: formData.fullName,
        dob: formData.dob,
        weight_kg: formData.weightKg,
        blood_group: formData.bloodGroup,
        phone: formData.phone,
        email: formData.email || null,
        state: formData.state,
        district: formData.district,
        city: formData.city,
        pincode: formData.pincode || null,
        donation_history_status: formData.donationHistoryStatus,
        last_donation_date: formData.donationHistoryStatus === 'known_date' ? formData.lastDonationDate : null,
        consent_data_processing: formData.consentDataProcessing,
        consent_public_directory: formData.consentPublicDirectory,
        consent_contact: formData.consentContact,
        verification_status: 'unverified',
      })
      .select('id, anonymous_donor_id')
      .single();

    if (donorError || !donor) {
      throw new Error(donorError?.message || 'Failed to save donor record in database.');
    }

    // 2. Insert Health Disclosures (private)
    if (formData.healthDisclosures) {
      await supabase.from('donor_health_disclosures').insert({
        donor_id: donor.id,
        has_chronic_illness: formData.healthDisclosures.hasChronicIllness,
        has_recent_infection: formData.healthDisclosures.hasRecentInfection,
        recent_surgery_or_tattoo: formData.healthDisclosures.recentSurgeryOrTattoo,
        current_medications: formData.healthDisclosures.currentMedications || null,
        additional_notes: formData.healthDisclosures.additionalNotes || null,
      });
    }

    // 3. Record Consent History
    const consentLogs = [
      {
        donor_id: donor.id,
        consent_type: 'data_processing',
        version: 'v1.0',
        granted: true,
      },
    ];

    if (formData.consentPublicDirectory) {
      consentLogs.push({
        donor_id: donor.id,
        consent_type: 'public_directory_listing',
        version: 'v1.0',
        granted: true,
      });
    }

    if (formData.consentContact) {
      consentLogs.push({
        donor_id: donor.id,
        consent_type: 'emergency_contact',
        version: 'v1.0',
        granted: true,
      });
    }

    await supabase.from('consent_records').insert(consentLogs);

    return {
      success: true,
      anonymousDonorId: donor.anonymous_donor_id,
      message: 'Voluntary donor registration securely recorded in JEEVA database.',
    };
  }

  return {
    success: true,
    anonymousDonorId: anonymousId,
    message: 'Registered in local session (Supabase connection unconfigured).',
  };
}

// -----------------------------------------------------------------------------
// BROKERED CONTACT SERVICE
// Connects requester without exposing donor contact info
// -----------------------------------------------------------------------------
export async function submitBrokeredContact(
  data: BrokeredContactFormData
): Promise<{ success: boolean; message: string }> {
  if (isLiveSupabaseConfigured) {
    // Invoke Supabase Edge Function: contact-donor
    const { data: res, error } = await supabase.functions.invoke('contact-donor', {
      body: data,
    });
    if (error) {
      throw new Error(error.message || 'Failed to submit contact request.');
    }
    return res;
  }

  // Demonstration fallback
  return {
    success: true,
    message: `Contact request logged for donor ${data.anonymousDonorId}. Brokered notification pathway activated.`,
  };
}

// -----------------------------------------------------------------------------
// BLOOD INVENTORY & INSTITUTIONS SERVICE
// -----------------------------------------------------------------------------
export async function getBloodBanks(params?: {
  state?: string;
  district?: string;
}): Promise<BloodBank[]> {
  if (isLiveSupabaseConfigured) {
    let query = supabase
      .from('blood_banks')
      .select('*')
      .eq('verification_status', 'verified');

    if (params?.state) query = query.ilike('state', `%${params.state}%`);
    if (params?.district) query = query.ilike('district', `%${params.district}%`);

    const { data, error } = await query;
    if (error) {
      console.warn('Error fetching blood banks:', error.message);
      return [];
    }
    return data || [];
  }
  // Honest empty state: no hospitals affiliated initially
  return [];
}

export async function getBloodInventory(params?: {
  bloodBankId?: string;
  bloodGroup?: string;
}): Promise<BloodInventoryItem[]> {
  if (isLiveSupabaseConfigured) {
    let query = supabase
      .from('blood_inventory')
      .select('*, blood_banks(name, district, state)');

    if (params?.bloodBankId) query = query.eq('blood_bank_id', params.bloodBankId);
    if (params?.bloodGroup && params.bloodGroup !== 'ALL') {
      query = query.eq('blood_group', params.bloodGroup);
    }

    const { data, error } = await query;
    if (error) return [];
    return data || [];
  }
  return [];
}

// -----------------------------------------------------------------------------
// EMERGENCY BLOOD REQUESTS SERVICE
// -----------------------------------------------------------------------------
export async function getBloodRequests(params?: {
  bloodGroup?: string;
  status?: string;
  limit?: number;
}): Promise<BloodRequest[]> {
  if (isLiveSupabaseConfigured) {
    let query = supabase
      .from('blood_requests')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(params?.limit || 20);

    if (params?.bloodGroup && params.bloodGroup !== 'ALL') {
      query = query.eq('blood_group', params.bloodGroup);
    }
    if (params?.status && params.status !== 'ALL') {
      query = query.eq('status', params.status);
    }

    const { data, error } = await query;
    if (error) return [];
    return data || [];
  }
  return [];
}

export async function createBloodRequest(
  formData: BloodRequestFormData,
  userId?: string | null
): Promise<{ success: boolean; requestNumber: string }> {
  const requestNumber = `REQ-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

  if (isLiveSupabaseConfigured) {
    const { data, error } = await supabase
      .from('blood_requests')
      .insert({
        request_number: requestNumber,
        hospital_name: formData.hospitalName,
        hospital_state: formData.hospitalState,
        hospital_district: formData.hospitalDistrict,
        blood_group: formData.bloodGroup,
        blood_component: formData.bloodComponent,
        units_needed: formData.unitsNeeded,
        urgency: formData.urgency,
        contact_person: formData.contactPerson,
        contact_phone: formData.contactPhone,
        patient_identifier: formData.patientIdentifier || null,
        reason: formData.reason || null,
        status: 'open',
        created_by: userId || null,
      })
      .select('request_number')
      .single();

    if (error || !data) {
      throw new Error(error?.message || 'Failed to submit emergency blood request.');
    }

    return { success: true, requestNumber: data.request_number };
  }

  return { success: true, requestNumber };
}

// -----------------------------------------------------------------------------
// DONOR PROFILE & CONSENT MANAGEMENT
// -----------------------------------------------------------------------------
export async function getDonorProfile(userId: string): Promise<DonorRecord | null> {
  if (isLiveSupabaseConfigured) {
    const { data, error } = await supabase
      .from('donors')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.warn('Error fetching donor profile:', error.message);
      return null;
    }
    return data;
  }
  return null;
}

export async function updateConsentSetting(
  donorId: string,
  consentType: 'public_directory_listing' | 'emergency_contact',
  granted: boolean
): Promise<boolean> {
  if (isLiveSupabaseConfigured) {
    const field = consentType === 'public_directory_listing' ? 'consent_public_directory' : 'consent_contact';
    const { error } = await supabase
      .from('donors')
      .update({ [field]: granted, updated_at: new Date().toISOString() })
      .eq('id', donorId);

    if (error) return false;

    // Log consent record
    await supabase.from('consent_records').insert({
      donor_id: donorId,
      consent_type: consentType,
      version: 'v1.0',
      granted: granted,
      withdrawn_at: granted ? null : new Date().toISOString(),
    });

    return true;
  }
  return true;
}

// -----------------------------------------------------------------------------
// AUDIT LOGS (Admin only)
// -----------------------------------------------------------------------------
export async function getAuditLogs(limit = 50): Promise<AuditLogItem[]> {
  if (isLiveSupabaseConfigured) {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) return [];
    return data || [];
  }
  return [];
}
