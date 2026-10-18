// ==============================================================================
// JEEVA Portal - Zod Validation Schemas
// Robust client & server validation matching healthcare portal guidelines
// ==============================================================================

import { z } from 'zod';

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'] as const;
export const VALID_DONOR_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;

export const BLOOD_COMPONENTS = [
  'Whole Blood',
  'Packed Red Blood Cells (PRBC)',
  'Fresh Frozen Plasma (FFP)',
  'Platelet Concentrate (RDP)',
  'Single Donor Platelet (SDP)',
  'Cryoprecipitate',
] as const;

export const URGENCY_LEVELS = ['routine', 'urgent', 'critical_emergency'] as const;

// 1. DONOR REGISTRATION SCHEMA
export const donorRegistrationSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name cannot exceed 100 characters'),
  
  dob: z
    .string()
    .min(1, 'Date of birth is required')
    .refine((val) => {
      const date = new Date(val);
      if (isNaN(date.getTime())) return false;
      const today = new Date();
      let age = today.getFullYear() - date.getFullYear();
      const m = today.getMonth() - date.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < date.getDate())) {
        age--;
      }
      return age >= 18 && age <= 65;
    }, 'Donors must be between 18 and 65 years of age according to blood donation guidelines'),

  weightKg: z
    .number({ invalid_type_error: 'Weight is required' })
    .min(45, 'Weight must be at least 45 kg for whole blood safety assessment')
    .max(250, 'Please enter a valid weight in kilograms'),

  bloodGroup: z.enum(BLOOD_GROUPS, {
    errorMap: () => ({ message: 'Please select a valid blood group or choose Unknown' }),
  }),

  phone: z
    .string()
    .trim()
    .regex(/^[+]?[0-9]{10,14}$/, 'Please enter a valid phone number (at least 10 digits)'),

  email: z
    .string()
    .trim()
    .email('Please enter a valid email address')
    .optional()
    .or(z.literal('')),

  state: z
    .string()
    .trim()
    .min(2, 'State is required'),

  district: z
    .string()
    .trim()
    .min(2, 'District is required'),

  city: z
    .string()
    .trim()
    .min(2, 'City/Town is required'),

  pincode: z
    .string()
    .trim()
    .regex(/^[0-9]{6}$/, 'Please enter a valid 6-digit pincode')
    .optional()
    .or(z.literal('')),

  donationHistoryStatus: z.enum(['never', 'known_date', 'unknown'], {
    errorMap: () => ({ message: 'Please select donation history status' }),
  }),

  lastDonationDate: z
    .string()
    .optional()
    .nullable()
    .refine((val) => {
      if (!val) return true;
      const date = new Date(val);
      return !isNaN(date.getTime()) && date <= new Date();
    }, 'Last donation date cannot be in the future'),

  healthDisclosures: z.object({
    hasChronicIllness: z.boolean().default(false),
    hasRecentInfection: z.boolean().default(false),
    recentSurgeryOrTattoo: z.boolean().default(false),
    currentMedications: z.string().trim().max(500).optional().or(z.literal('')),
    additionalNotes: z.string().trim().max(500).optional().or(z.literal('')),
  }),

  // Consents
  consentDataProcessing: z.boolean().refine((val) => val === true, {
    message: 'You must provide informed consent for confidential data processing to register as a donor',
  }),

  consentPublicDirectory: z.boolean().default(false),
  consentContact: z.boolean().default(false),
}).refine((data) => {
  if (data.donationHistoryStatus === 'known_date' && !data.lastDonationDate) {
    return false;
  }
  return true;
}, {
  message: 'Please provide your last donation date or choose "Never donated" / "Unknown"',
  path: ['lastDonationDate'],
});

export type DonorRegistrationFormData = z.infer<typeof donorRegistrationSchema>;

// 2. BLOOD REQUEST SCHEMA
export const bloodRequestSchema = z.object({
  hospitalName: z
    .string()
    .trim()
    .min(3, 'Hospital or clinical facility name is required'),

  hospitalState: z
    .string()
    .trim()
    .min(2, 'Hospital state is required'),

  hospitalDistrict: z
    .string()
    .trim()
    .min(2, 'Hospital district is required'),

  bloodGroup: z.enum(VALID_DONOR_BLOOD_GROUPS, {
    errorMap: () => ({ message: 'Please select requested blood group' }),
  }),

  bloodComponent: z.enum(BLOOD_COMPONENTS, {
    errorMap: () => ({ message: 'Please select blood component' }),
  }),

  unitsNeeded: z
    .number({ invalid_type_error: 'Units needed is required' })
    .int('Units must be a whole number')
    .min(1, 'At least 1 unit is required')
    .max(50, 'For requests over 50 units, contact state blood transfusion council directly'),

  urgency: z.enum(URGENCY_LEVELS, {
    errorMap: () => ({ message: 'Please select urgency level' }),
  }),

  contactPerson: z
    .string()
    .trim()
    .min(2, 'Contact person name is required'),

  contactPhone: z
    .string()
    .trim()
    .regex(/^[+]?[0-9]{10,14}$/, 'Please enter a valid 10-digit phone number'),

  patientIdentifier: z
    .string()
    .trim()
    .max(50)
    .optional()
    .or(z.literal('')),

  reason: z
    .string()
    .trim()
    .max(500)
    .optional()
    .or(z.literal('')),
});

export type BloodRequestFormData = z.infer<typeof bloodRequestSchema>;

// 3. BROKERED DONOR CONTACT SCHEMA
export const brokeredContactSchema = z.object({
  anonymousDonorId: z.string().min(5, 'Valid anonymous donor identifier is required'),
  requesterName: z.string().trim().min(2, 'Your name is required'),
  requesterPhone: z
    .string()
    .trim()
    .regex(/^[+]?[0-9]{10,14}$/, 'Valid 10-digit phone number is required'),
  requesterHospital: z.string().trim().min(2, 'Hospital name and location are required'),
  urgencyLevel: z.enum(URGENCY_LEVELS),
  message: z.string().trim().max(300).optional().or(z.literal('')),
});

export type BrokeredContactFormData = z.infer<typeof brokeredContactSchema>;

// 4. INVENTORY UPDATE SCHEMA
export const inventoryUpdateSchema = z.object({
  bloodBankId: z.string().uuid('Valid blood bank ID required'),
  bloodGroup: z.enum(VALID_DONOR_BLOOD_GROUPS),
  component: z.enum(BLOOD_COMPONENTS),
  unitsAvailable: z
    .number({ invalid_type_error: 'Units count required' })
    .int()
    .min(0, 'Units cannot be negative'),
  lowStockThreshold: z
    .number()
    .int()
    .min(0, 'Threshold cannot be negative')
    .default(5),
  notes: z.string().trim().max(250).optional().or(z.literal('')),
});

export type InventoryUpdateFormData = z.infer<typeof inventoryUpdateSchema>;
