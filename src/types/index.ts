// ==============================================================================
// JEEVA Portal - Shared TypeScript Definitions
// "Every Drop. Every Life."
// ==============================================================================

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | 'Unknown';
export type ValidBloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type UserRole = 'visitor' | 'donor' | 'hospital_staff' | 'admin';

export type DonationHistoryStatus = 'never' | 'known_date' | 'unknown';

export type DonorVerificationStatus = 
  | 'unverified' 
  | 'contacted' 
  | 'temporarily_deferred' 
  | 'permanently_deferred' 
  | 'verified_by_institution';

export type BloodComponent =
  | 'Whole Blood'
  | 'Packed Red Blood Cells (PRBC)'
  | 'Fresh Frozen Plasma (FFP)'
  | 'Platelet Concentrate (RDP)'
  | 'Single Donor Platelet (SDP)'
  | 'Cryoprecipitate';

export type RequestUrgency = 'routine' | 'urgent' | 'critical_emergency';

export type RequestStatus = 
  | 'open' 
  | 'matched' 
  | 'in_progress' 
  | 'fulfilled' 
  | 'cancelled' 
  | 'expired';

export interface UserProfile {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface DonorRecord {
  id: string;
  user_id?: string | null;
  anonymous_donor_id: string;
  full_name: string;
  dob: string;
  weight_kg: number;
  blood_group: BloodGroup;
  phone: string;
  email?: string | null;
  state: string;
  district: string;
  city: string;
  pincode?: string | null;
  donation_history_status: DonationHistoryStatus;
  last_donation_date?: string | null;
  consent_data_processing: boolean;
  consent_public_directory: boolean;
  consent_contact: boolean;
  verification_status: DonorVerificationStatus;
  created_at: string;
  updated_at: string;
}

export interface DonorHealthDisclosure {
  id: string;
  donor_id: string;
  has_chronic_illness: boolean;
  has_recent_infection: boolean;
  recent_surgery_or_tattoo: boolean;
  current_medications?: string | null;
  additional_notes?: string | null;
  created_at: string;
}

export interface PublicDonorDirectoryItem {
  anonymous_donor_id: string;
  blood_group: BloodGroup;
  state: string;
  district: string;
  city: string;
  broad_donation_interval: string;
  public_status: string;
  created_at: string;
}

export interface BloodBank {
  id: string;
  name: string;
  license_number: string;
  state: string;
  district: string;
  city: string;
  address: string;
  pincode: string;
  contact_phone: string;
  emergency_phone: string;
  email: string;
  verification_status: 'pending' | 'verified' | 'suspended';
  onboarded_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface BloodInventoryItem {
  id: string;
  blood_bank_id: string;
  blood_bank_name?: string;
  blood_group: ValidBloodGroup;
  component: BloodComponent;
  units_available: number;
  low_stock_threshold: number;
  last_verified_at: string;
  verified_by?: string | null;
  notes?: string | null;
  updated_at: string;
}

export interface BloodRequest {
  id: string;
  request_number: string;
  patient_identifier?: string | null;
  hospital_name: string;
  hospital_state: string;
  hospital_district: string;
  blood_group: ValidBloodGroup;
  blood_component: BloodComponent;
  units_needed: number;
  urgency: RequestUrgency;
  contact_person: string;
  contact_phone: string;
  reason?: string | null;
  status: RequestStatus;
  created_by?: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuditLogItem {
  id: string;
  actor_id?: string | null;
  actor_role?: string | null;
  action: string;
  target_entity: string;
  target_id: string;
  details?: Record<string, unknown> | null;
  created_at: string;
}
