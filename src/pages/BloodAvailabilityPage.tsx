import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  AlertTriangle,
  Clock,
  ArrowRight,
  Info,
} from 'lucide-react';
import { getBloodBanks, getBloodInventory } from '@/lib/supabase';
import type { BloodBank, BloodInventoryItem } from '@/types';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export const BloodAvailabilityPage: React.FC = () => {
  const [bloodBanks, setBloodBanks] = useState<BloodBank[]>([]);
  const [inventory, setInventory] = useState<BloodInventoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [stateFilter, setStateFilter] = useState<string>('');
  const [districtFilter, setDistrictFilter] = useState<string>('');
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const banks = await getBloodBanks({ state: stateFilter, district: districtFilter });
        setBloodBanks(banks);
        const inv = await getBloodInventory({ bloodGroup: selectedGroup });
        setInventory(inv);
      } catch (err) {
        console.error('Error fetching inventory:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [stateFilter, districtFilter, selectedGroup]);

  // Check if inventory item is considered stale (e.g. > 24 hours since last verification)
  const isStale = (timestamp: string): boolean => {
    const verified = new Date(timestamp).getTime();
    const now = Date.now();
    return now - verified > 24 * 60 * 60 * 1000;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-rose-50 text-jeeva-800 text-xs font-semibold border border-rose-200">
          <Building2 className="w-3.5 h-3.5 text-jeeva-700" />
          <span>Hospital Blood Inventory &amp; Verified Stock</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Blood Bank Availability Status
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Real-time inventory coordination for licensed participating blood banks. In strict compliance 
          with healthcare data integrity principles, unverified stock is never displayed as live.
        </p>
      </div>

      {/* Critical Status & Non-Affiliation Declaration Banner */}
      <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5 space-y-3 text-amber-950">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-700 flex-shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <h3 className="font-bold text-base text-amber-950">
              Current Status: No Participating Blood Banks Currently Affiliated
            </h3>
            <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
              JEEVA is currently establishing pilot integration protocols with regional health authorities. 
              <strong>No hospital or commercial blood bank is currently integrated.</strong> 
              No live blood stock is fabricated or represented as available.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-4 text-xs font-medium text-amber-900">
              <span>• Zero Fabricated Stock Quantities</span>
              <span>• Mandatory Clinical Verification Timestamps</span>
              <span>• Institution-Scoped Audit Authorization</span>
            </div>
          </div>
        </div>
      </div>

      {/* Distinction Between 4 Tiers Reminder Box */}
      <div className="bg-slate-900 text-slate-200 p-6 rounded-2xl border border-slate-800 space-y-3">
        <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider">
          <Info className="w-4 h-4" />
          <span>Important Clinical Distinction: Availability vs. Registry</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Registered voluntary donors in the directory are <strong>not</strong> pre-drawn units stored in blood bank refrigerators. 
          Blood units displayed in this section require clinical testing, component separation (PRBC, FFP, Platelets), 
          infection screening, and a valid timestamp by an authorized medical officer.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
            Filter Blood Group
          </label>
          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="w-full text-sm px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
          >
            <option value="ALL">All Groups (A, B, AB, O)</option>
            <option value="A+">A+ Positive</option>
            <option value="A-">A- Negative</option>
            <option value="B+">B+ Positive</option>
            <option value="B-">B- Negative</option>
            <option value="AB+">AB+ Positive</option>
            <option value="AB-">AB- Negative</option>
            <option value="O+">O+ Positive</option>
            <option value="O-">O- Negative</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
            Filter State
          </label>
          <input
            type="text"
            placeholder="Search state..."
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="w-full text-sm px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
            Filter District
          </label>
          <input
            type="text"
            placeholder="Search district..."
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="w-full text-sm px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
          />
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <LoadingSpinner label="Checking institutional blood stocks..." />
      ) : bloodBanks.length === 0 ? (
        <div className="space-y-6">
          <EmptyState
            icon={Building2}
            title="0 Affiliated Hospitals or Blood Banks"
            description="No hospitals are currently participating or sharing live inventory with JEEVA. We strictly refuse to show unverified or artificial stock quantities."
            actionText="Submit Emergency Blood Request Instead"
            onAction={() => (window.location.href = '/requests')}
            badge="Verified Institution Empty State"
          />

          {/* Hospital Onboarding Architecture Preview */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              Future Hospital &amp; Blood Bank Onboarding Architecture
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              When licensed clinical institutions onboard with JEEVA, they undergo an offline verification process 
              requiring state blood transfusion council licensing. Authorized staff members receive scoped permissions 
              to update inventory units, manage expiration dates, and respond to incoming emergency matches.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                to="/privacy#hospital-integration"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-jeeva-700 hover:text-jeeva-900"
              >
                Read Hospital Integration Specifications <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {inventory.map((item) => {
            const stale = isStale(item.last_verified_at);
            const isLowStock = item.units_available <= item.low_stock_threshold;
            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl border p-5 shadow-sm space-y-4 ${
                  isLowStock ? 'border-amber-300 ring-1 ring-amber-200' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    {item.blood_bank_name || 'Participating Blood Bank'}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                    {item.blood_group}
                  </span>
                </div>

                <div className="space-y-1">
                  <h4 className="font-semibold text-slate-900 text-sm">{item.component}</h4>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-slate-900">
                      {item.units_available}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">units verified</span>
                  </div>
                </div>

                {isLowStock && (
                  <div className="p-2 bg-amber-50 text-amber-800 text-[11px] rounded-lg font-medium flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Low Stock Alert (Threshold: {item.low_stock_threshold} units)</span>
                  </div>
                )}

                <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Verified: {new Date(item.last_verified_at).toLocaleDateString()}</span>
                  </div>
                  {stale && (
                    <span className="text-rose-600 font-semibold bg-rose-50 px-1.5 py-0.5 rounded">
                      Stale (&gt;24h)
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
