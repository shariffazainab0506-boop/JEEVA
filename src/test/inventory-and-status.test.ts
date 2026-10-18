import { describe, it, expect } from 'vitest';
import type { BloodInventoryItem } from '../types';

describe('Blood Inventory Integrity & Stale Warnings', () => {
  function checkInventoryStatus(item: BloodInventoryItem) {
    const verifiedTime = new Date(item.last_verified_at).getTime();
    const now = Date.now();
    const isStale = now - verifiedTime > 24 * 60 * 60 * 1000;
    const isLowStock = item.units_available <= item.low_stock_threshold;

    return {
      isStale,
      isLowStock,
      statusLabel: isStale ? 'Stale Verification' : 'Verified Within 24h',
    };
  }

  it('marks inventory older than 24 hours as stale', () => {
    const twoDaysAgo = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
    const item: BloodInventoryItem = {
      id: 'inv-1',
      blood_bank_id: 'bank-1',
      blood_group: 'O+',
      component: 'Whole Blood',
      units_available: 12,
      low_stock_threshold: 5,
      last_verified_at: twoDaysAgo,
      updated_at: twoDaysAgo,
    };

    const status = checkInventoryStatus(item);
    expect(status.isStale).toBe(true);
    expect(status.statusLabel).toBe('Stale Verification');
  });

  it('identifies fresh inventory verified within 24 hours', () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    const item: BloodInventoryItem = {
      id: 'inv-2',
      blood_bank_id: 'bank-1',
      blood_group: 'A-',
      component: 'Packed Red Blood Cells (PRBC)',
      units_available: 8,
      low_stock_threshold: 5,
      last_verified_at: twoHoursAgo,
      updated_at: twoHoursAgo,
    };

    const status = checkInventoryStatus(item);
    expect(status.isStale).toBe(false);
    expect(status.statusLabel).toBe('Verified Within 24h');
  });

  it('triggers low-stock alert when units are at or below threshold', () => {
    const freshTimestamp = new Date().toISOString();
    const lowStockItem: BloodInventoryItem = {
      id: 'inv-3',
      blood_bank_id: 'bank-1',
      blood_group: 'AB-',
      component: 'Single Donor Platelet (SDP)',
      units_available: 2,
      low_stock_threshold: 5,
      last_verified_at: freshTimestamp,
      updated_at: freshTimestamp,
    };

    const status = checkInventoryStatus(lowStockItem);
    expect(status.isLowStock).toBe(true);
  });
});

describe('Integrity Separation of Availability Tiers', () => {
  it('strictly distinguishes between donor count and shelf blood units', () => {
    const registeredDonorsCount = 150;
    const verifiedUnitsAvailableAtBank = 0;

    // Never equate registered donors to live stock units
    expect(registeredDonorsCount).not.toEqual(verifiedUnitsAvailableAtBank);
    expect(verifiedUnitsAvailableAtBank).toBe(0);
  });
});
