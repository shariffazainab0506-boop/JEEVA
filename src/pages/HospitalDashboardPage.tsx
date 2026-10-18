import React, { useState } from 'react';
import { 
  Building2, 
  AlertTriangle, 
  FileCheck2, 
  Package, 
  CheckCircle2
} from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { VALID_DONOR_BLOOD_GROUPS, BLOOD_COMPONENTS } from '@/lib/schemas';
import type { ValidBloodGroup, BloodComponent } from '@/types';

export const HospitalDashboardPage: React.FC = () => {

  // In accordance with requirements: show an honest empty state until a hospital is formally onboarded
  const [assignedHospital, setAssignedHospital] = useState<{
    id: string;
    name: string;
    license: string;
    district: string;
    state: string;
  } | null>(null);

  // Demo inventory state for staff testing
  const [inventoryList, setInventoryList] = useState<Array<{
    id: string;
    bloodGroup: ValidBloodGroup;
    component: BloodComponent;
    units: number;
    threshold: number;
    lastVerified: string;
  }>>([]);

  const [formGroup, setFormGroup] = useState<ValidBloodGroup>('O+');
  const [formComponent, setFormComponent] = useState<BloodComponent>('Whole Blood');
  const [formUnits, setFormUnits] = useState<number>(10);
  const [formThreshold, setFormThreshold] = useState<number>(5);
  const [successNote, setSuccessNote] = useState<string | null>(null);

  const handleUpdateInventory = (e: React.FormEvent) => {
    e.preventDefault();
    const newItem = {
      id: Math.random().toString(),
      bloodGroup: formGroup,
      component: formComponent,
      units: formUnits,
      threshold: formThreshold,
      lastVerified: new Date().toISOString(),
    };
    setInventoryList([newItem, ...inventoryList]);
    setSuccessNote(`Inventory record for ${formGroup} (${formComponent}) updated successfully with clinical verification timestamp.`);
    setTimeout(() => setSuccessNote(null), 4000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-50 text-amber-900 text-xs font-semibold border border-amber-200">
          <Building2 className="w-3.5 h-3.5 text-amber-700" />
          <span>Institution-Scoped Clinical Portal (Future Role)</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Participating Blood Bank &amp; Hospital Dashboard
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
          Authorized console for accredited hospital staff. Provides scoped inventory verification, 
          blood request dispatch coordination, and compliance audit histories.
        </p>
      </div>

      {/* Honest Empty State & Non-Affiliation Declaration Banner */}
      <div className="bg-amber-50 border border-amber-300 rounded-3xl p-6 space-y-3 text-amber-950">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <h3 className="font-bold text-base text-amber-950">
              No Hospital Formally Onboarded Yet
            </h3>
            <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
              In accordance with project integrity constraints, <strong>no hospital is currently affiliated with JEEVA</strong>, 
              and registrations are <strong>never</strong> described as delivered to any hospital. 
              This dashboard demonstrates the full institutional architecture, authorization policies, 
              and stock verification schema awaiting formal administrative accreditation.
            </p>
          </div>
        </div>
      </div>

      {!assignedHospital ? (
        <div className="space-y-8">
          <EmptyState
            icon={Building2}
            title="No Institutional Affiliation Linked"
            description="Your user profile does not currently have an active hospital membership assigned. Hospital staff privileges cannot be acquired via public self-registration; they require administrative verification."
            actionText="Simulate Affiliation for Demonstration"
            onAction={() =>
              setAssignedHospital({
                id: 'inst-001',
                name: 'Pilot District Transfusion Center',
                license: 'SBTC-LIC-2026-089',
                district: 'Bengaluru Urban',
                state: 'Karnataka',
              })
            }
            badge="Institutional RLS Boundary"
          />

          {/* Hospital Onboarding Workflow Documentation Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-jeeva-700" />
              <span>Official Hospital Onboarding &amp; Approved Integration Workflow</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-600">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900 block text-sm">Step 1: License Verification</span>
                <p>
                  Institutional administrators must submit an active Blood Bank License issued by the State Drugs Control Department and SBTC accreditation.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900 block text-sm">Step 2: Admin Approval &amp; Keys</span>
                <p>
                  Platform Administrators verify the clinical license via the restricted Edge Function (<code className="bg-slate-200 px-1 rounded">hospital-verify</code>) and provision scoped API credentials.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900 block text-sm">Step 3: Staff Scoping</span>
                <p>
                  Medical Officers and Inventory Managers are assigned institutional memberships (<code className="bg-slate-200 px-1 rounded">staff_memberships</code>) strictly isolating cross-hospital data.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Active Affiliation Header */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Scoped Institution
              </span>
              <h2 className="text-xl font-bold text-slate-900">{assignedHospital.name}</h2>
              <p className="text-xs text-slate-500 font-mono">
                License: {assignedHospital.license} • {assignedHospital.district}, {assignedHospital.state}
              </p>
            </div>
            <button
              onClick={() => setAssignedHospital(null)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline self-start sm:self-center"
            >
              Reset to Empty State
            </button>
          </div>

          {successNote && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm rounded-2xl flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <span>{successNote}</span>
            </div>
          )}

          {/* Inventory Manager & Form */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Package className="w-5 h-5 text-jeeva-700" />
                <span>Authorized Stock Entry</span>
              </h3>
              <p className="text-xs text-slate-500">
                Staff-authenticated updates create auditable inventory records with verification timestamps.
              </p>

              <form onSubmit={handleUpdateInventory} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Blood Group</label>
                  <select
                    value={formGroup}
                    onChange={(e) => setFormGroup(e.target.value as ValidBloodGroup)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl"
                  >
                    {VALID_DONOR_BLOOD_GROUPS.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Component</label>
                  <select
                    value={formComponent}
                    onChange={(e) => setFormComponent(e.target.value as BloodComponent)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl"
                  >
                    {BLOOD_COMPONENTS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Units Count</label>
                    <input
                      type="number"
                      min="0"
                      value={formUnits}
                      onChange={(e) => setFormUnits(parseInt(e.target.value) || 0)}
                      className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Low-Stock Alert</label>
                    <input
                      type="number"
                      min="0"
                      value={formThreshold}
                      onChange={(e) => setFormThreshold(parseInt(e.target.value) || 0)}
                      className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 py-2.5 bg-jeeva-700 hover:bg-jeeva-800 text-white font-semibold text-xs rounded-xl transition-colors shadow-xs"
                >
                  Save Verified Stock Units
                </button>
              </form>
            </div>

            {/* Current Institution Stock List */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-base">Institution Stock Ledger</h3>
                <span className="text-xs text-slate-500">{inventoryList.length} component types</span>
              </div>

              {inventoryList.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-500">
                  No verified blood inventory units logged for this institution yet. Use the entry form on the left to record inspected stock.
                </div>
              ) : (
                <div className="space-y-3">
                  {inventoryList.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-rose-100 text-rose-800 font-bold flex items-center justify-center">
                          {item.bloodGroup}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900">{item.component}</p>
                          <p className="text-[11px] text-slate-500">
                            Verified at: {new Date(item.lastVerified).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-extrabold text-base text-slate-900">
                          {item.units} units
                        </span>
                        {item.units <= item.threshold && (
                          <span className="block text-[10px] text-rose-600 font-bold">
                            Low Stock Alert
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
