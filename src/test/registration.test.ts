import { describe, it, expect } from 'vitest';
import { donorRegistrationSchema, bloodRequestSchema, brokeredContactSchema } from '../lib/schemas';

describe('Donor Registration Validation (Zod Schemas)', () => {
  const validDonor = {
    fullName: 'Rahul Sharma',
    dob: '1995-06-15',
    weightKg: 65,
    bloodGroup: 'B+' as const,
    phone: '9876543210',
    email: 'rahul.sharma@example.com',
    state: 'Maharashtra',
    district: 'Pune',
    city: 'Pune',
    pincode: '411001',
    donationHistoryStatus: 'never' as const,
    healthDisclosures: {
      hasChronicIllness: false,
      hasRecentInfection: false,
      recentSurgeryOrTattoo: false,
      currentMedications: '',
      additionalNotes: '',
    },
    consentDataProcessing: true as const,
    consentPublicDirectory: true,
    consentContact: true,
  };

  it('validates a correct donor registration', () => {
    const result = donorRegistrationSchema.safeParse(validDonor);
    expect(result.success).toBe(true);
  });

  it('rejects an under-age donor (< 18 years)', () => {
    const today = new Date();
    const underageDob = new Date(today.getFullYear() - 16, 0, 1).toISOString().split('T')[0];
    const result = donorRegistrationSchema.safeParse({
      ...validDonor,
      dob: underageDob,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0].message).toContain('18 and 65 years');
    }
  });

  it('rejects an over-age donor (> 65 years)', () => {
    const result = donorRegistrationSchema.safeParse({
      ...validDonor,
      dob: '1945-01-01',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0].message).toContain('18 and 65 years');
    }
  });

  it('rejects donor weighing less than 45 kg for whole blood safety assessment', () => {
    const result = donorRegistrationSchema.safeParse({
      ...validDonor,
      weightKg: 42,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0].message).toContain('at least 45 kg');
    }
  });

  it('rejects invalid blood group', () => {
    const result = donorRegistrationSchema.safeParse({
      ...validDonor,
      bloodGroup: 'X_POSITIVE' as any,
    });
    expect(result.success).toBe(false);
  });

  it('rejects phone number with less than 10 digits', () => {
    const result = donorRegistrationSchema.safeParse({
      ...validDonor,
      phone: '12345',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0].message).toContain('valid phone number');
    }
  });

  it('strictly requires mandatory data processing consent', () => {
    const result = donorRegistrationSchema.safeParse({
      ...validDonor,
      consentDataProcessing: false as any,
    });
    expect(result.success).toBe(false);
  });

  it('requires lastDonationDate if donationHistoryStatus is known_date', () => {
    const result = donorRegistrationSchema.safeParse({
      ...validDonor,
      donationHistoryStatus: 'known_date' as const,
      lastDonationDate: null,
    });
    expect(result.success).toBe(false);
  });

  it('rejects future last donation date', () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 10);
    const result = donorRegistrationSchema.safeParse({
      ...validDonor,
      donationHistoryStatus: 'known_date' as const,
      lastDonationDate: futureDate.toISOString().split('T')[0],
    });
    expect(result.success).toBe(false);
  });
});

describe('Emergency Blood Request Schema', () => {
  it('validates a valid blood request', () => {
    const result = bloodRequestSchema.safeParse({
      hospitalName: 'Apollo Hospital',
      hospitalState: 'Tamil Nadu',
      hospitalDistrict: 'Chennai',
      bloodGroup: 'O-',
      bloodComponent: 'Packed Red Blood Cells (PRBC)',
      unitsNeeded: 3,
      urgency: 'critical_emergency',
      contactPerson: 'Dr. Subramanian',
      contactPhone: '9840123456',
      reason: 'Emergency vascular surgical intervention',
    });
    expect(result.success).toBe(true);
  });

  it('rejects requests with 0 or negative units needed', () => {
    const result = bloodRequestSchema.safeParse({
      hospitalName: 'Apollo Hospital',
      hospitalState: 'Tamil Nadu',
      hospitalDistrict: 'Chennai',
      bloodGroup: 'O-',
      bloodComponent: 'Whole Blood',
      unitsNeeded: 0,
      urgency: 'urgent',
      contactPerson: 'Nurse Priya',
      contactPhone: '9840123456',
    });
    expect(result.success).toBe(false);
  });
});

describe('Brokered Contact Schema', () => {
  it('validates a brokered contact dispatch request', () => {
    const result = brokeredContactSchema.safeParse({
      anonymousDonorId: 'JEV-D-8A39B2',
      requesterName: 'Karthik Rao',
      requesterPhone: '9988776655',
      requesterHospital: 'Manipal Hospital, Ward 3',
      urgencyLevel: 'urgent',
      message: 'Urgent need for platelet transfusion',
    });
    expect(result.success).toBe(true);
  });
});
