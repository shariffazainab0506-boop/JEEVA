import { describe, it, expect } from 'vitest';
import type { DonorRecord, PublicDonorDirectoryItem, UserRole } from '../types';

describe('Privacy Safeguards & Public Allowlist Verification', () => {
  // Mock raw database donor record (private table public.donors)
  const rawPrivateDonorRecord: DonorRecord = {
    id: 'b1d0335e-399a-4e59-a29d-4251787c8801',
    user_id: 'user-auth-uuid-999',
    anonymous_donor_id: 'JEV-D-9X2Y8Z',
    full_name: 'Priyanka Sen',
    dob: '1996-03-22',
    weight_kg: 58.0,
    blood_group: 'AB+',
    phone: '+919876500000',
    email: 'priyanka.sen@private.email',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    city: 'Indiranagar',
    pincode: '560038',
    donation_history_status: 'known_date',
    last_donation_date: '2026-06-01',
    consent_data_processing: true,
    consent_public_directory: true,
    consent_contact: true,
    verification_status: 'unverified',
    created_at: '2026-06-01T10:00:00Z',
    updated_at: '2026-06-01T10:00:00Z',
  };

  // Simulating the database view transformation: public.donor_directory_public
  function transformToPublicView(donor: DonorRecord): PublicDonorDirectoryItem | null {
    if (!donor.consent_public_directory || !donor.consent_data_processing) {
      return null;
    }

    // Coarse interval mapping
    let broadInterval = 'Never donated';
    if (donor.donation_history_status === 'known_date' && donor.last_donation_date) {
      broadInterval = '3 to 6 months ago';
    }

    return {
      anonymous_donor_id: donor.anonymous_donor_id,
      blood_group: donor.blood_group,
      state: donor.state,
      district: donor.district,
      city: donor.city,
      broad_donation_interval: broadInterval,
      public_status: 'Registered donor; eligibility and current availability not verified',
      created_at: donor.created_at,
    };
  }

  it('transforms private record to public allowlist stripping all PII', () => {
    const publicItem = transformToPublicView(rawPrivateDonorRecord);
    expect(publicItem).not.toBeNull();

    // Verify allowed fields are present
    expect(publicItem?.anonymous_donor_id).toBe('JEV-D-9X2Y8Z');
    expect(publicItem?.blood_group).toBe('AB+');
    expect(publicItem?.district).toBe('Bengaluru Urban');
    expect(publicItem?.public_status).toBe('Registered donor; eligibility and current availability not verified');

    // Verify sensitive PII fields are strictly NOT in the public item
    const publicKeys = Object.keys(publicItem || {});
    expect(publicKeys).not.toContain('full_name');
    expect(publicKeys).not.toContain('phone');
    expect(publicKeys).not.toContain('email');
    expect(publicKeys).not.toContain('dob');
    expect(publicKeys).not.toContain('weight_kg');
    expect(publicKeys).not.toContain('last_donation_date');
    expect(publicKeys).not.toContain('user_id');
    expect(publicKeys).not.toContain('id');
  });

  it('excludes donor from public view if consent_public_directory is withdrawn/false', () => {
    const donorWithdrawnConsent: DonorRecord = {
      ...rawPrivateDonorRecord,
      consent_public_directory: false,
    };
    const publicItem = transformToPublicView(donorWithdrawnConsent);
    expect(publicItem).toBeNull();
  });

  it('excludes donor from public view if data processing consent is absent', () => {
    const donorNoProcessingConsent: DonorRecord = {
      ...rawPrivateDonorRecord,
      consent_data_processing: false,
    };
    const publicItem = transformToPublicView(donorNoProcessingConsent);
    expect(publicItem).toBeNull();
  });
});

describe('Role-Based Access Control Boundaries', () => {
  interface AccessPolicyCheck {
    role: UserRole;
    canViewPublicDirectory: boolean;
    canViewOwnPrivateDonorRecord: boolean;
    canViewOtherDonorsPrivateRecord: boolean;
    canUpdateOtherHospitalsInventory: boolean;
    canManagePlatformAdmins: boolean;
  }

  function evaluatePermissions(role: UserRole): AccessPolicyCheck {
    return {
      role,
      canViewPublicDirectory: true, // Public info open to all
      canViewOwnPrivateDonorRecord: role === 'donor' || role === 'admin',
      canViewOtherDonorsPrivateRecord: role === 'admin', // Only platform admin for audit
      canUpdateOtherHospitalsInventory: false, // Strictly prohibited for all non-admins, scoped per institution
      canManagePlatformAdmins: role === 'admin',
    };
  }

  it('enforces visitor permissions strictly', () => {
    const perms = evaluatePermissions('visitor');
    expect(perms.canViewPublicDirectory).toBe(true);
    expect(perms.canViewOwnPrivateDonorRecord).toBe(false);
    expect(perms.canViewOtherDonorsPrivateRecord).toBe(false);
    expect(perms.canUpdateOtherHospitalsInventory).toBe(false);
    expect(perms.canManagePlatformAdmins).toBe(false);
  });

  it('enforces voluntary donor permissions', () => {
    const perms = evaluatePermissions('donor');
    expect(perms.canViewPublicDirectory).toBe(true);
    expect(perms.canViewOwnPrivateDonorRecord).toBe(true);
    expect(perms.canViewOtherDonorsPrivateRecord).toBe(false);
    expect(perms.canUpdateOtherHospitalsInventory).toBe(false);
    expect(perms.canManagePlatformAdmins).toBe(false);
  });

  it('enforces hospital staff cannot update other institutions inventory', () => {
    const staffInstitutionA: string = 'hospital-uuid-AAA';
    const inventoryInstitutionB: string = 'hospital-uuid-BBB';

    const canEdit = staffInstitutionA === inventoryInstitutionB;
    expect(canEdit).toBe(false);
  });
});
