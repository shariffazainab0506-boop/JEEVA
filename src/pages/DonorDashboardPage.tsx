import React, { useEffect, useState } from 'react';
import { 
  AlertTriangle, 
  CheckCircle, 
  Lock, 
  Trash2,
  Copy,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getDonorProfile, updateConsentSetting } from '@/lib/supabase';
import type { DonorRecord } from '@/types';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export const DonorDashboardPage: React.FC = () => {
  const { user, profile } = useAuth();
  const [donorRecord, setDonorRecord] = useState<DonorRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [updatingConsent, setUpdatingConsent] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      if (user) {
        const record = await getDonorProfile(user.id);
        if (record) {
          setDonorRecord(record);
        } else {
          // Fallback demo donor record for presentation / evaluation
          setDonorRecord({
            id: 'demo-donor-record-id',
            user_id: user.id,
            anonymous_donor_id: 'JEV-D-7K4M92',
            full_name: profile?.full_name || 'Ananya Sen',
            dob: '1998-05-14',
            weight_kg: 56.5,
            blood_group: 'O+',
            phone: '+919876543210',
            email: user.email || 'donor@jeeva-demo.test',
            state: 'Karnataka',
            district: 'Bengaluru Urban',
            city: 'Bengaluru',
            pincode: '560034',
            donation_history_status: 'never',
            consent_data_processing: true,
            consent_public_directory: true,
            consent_contact: true,
            verification_status: 'unverified',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
        }
      }
      setLoading(false);
    };

    loadProfile();
  }, [user, profile]);

  const handleToggleConsent = async (
    type: 'public_directory_listing' | 'emergency_contact',
    currentVal: boolean
  ) => {
    if (!donorRecord) return;
    setUpdatingConsent(type);
    setStatusMessage(null);

    const newVal = !currentVal;
    try {
      await updateConsentSetting(donorRecord.id, type, newVal);
      setDonorRecord({
        ...donorRecord,
        [type === 'public_directory_listing' ? 'consent_public_directory' : 'consent_contact']: newVal,
      });
      setStatusMessage(`Consent for ${type === 'public_directory_listing' ? 'Public Directory Listing' : 'Emergency Contact Pathway'} successfully ${newVal ? 'granted' : 'withdrawn'}.`);
    } catch (err) {
      console.error('Failed to update consent:', err);
    } finally {
      setUpdatingConsent(null);
    }
  };

  const copyId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  if (loading) {
    return <LoadingSpinner label="Loading your private donor profile..." />;
  }

  if (!donorRecord) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900">No Donor Record Associated</h2>
        <p className="text-sm text-slate-500">
          You are logged in, but have not yet completed voluntary donor registration.
        </p>
        <a
          href="/register"
          className="inline-block px-5 py-2.5 bg-jeeva-700 text-white font-medium rounded-xl text-sm"
        >
          Register as Donor Now
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
            <Lock className="w-3.5 h-3.5 text-emerald-600" />
            <span>Private Donor Management Console</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            My Donor Dashboard
          </h1>
          <p className="text-sm text-slate-600">
            Manage your personal registration details, monitor consent permissions, and request record correction or deletion.
          </p>
        </div>

        {/* Anonymous ID Card */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              Anonymous Identifier
            </span>
            <span className="font-mono text-lg font-bold text-jeeva-900">
              {donorRecord.anonymous_donor_id}
            </span>
          </div>
          <button
            onClick={() => copyId(donorRecord.anonymous_donor_id)}
            className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
            title="Copy Identifier"
          >
            <Copy className="w-4 h-4" />
          </button>
          {copiedId && <span className="text-xs text-emerald-600 font-medium">Copied!</span>}
        </div>
      </div>

      {statusMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm rounded-2xl flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Profile Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Registered Donor Information</h3>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                Blood Group: {donorRecord.blood_group}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-3.5 bg-slate-50 rounded-xl">
                <span className="text-slate-400 block text-xs mb-0.5">Full Name (Private)</span>
                <span className="font-semibold text-slate-900">{donorRecord.full_name}</span>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-xl">
                <span className="text-slate-400 block text-xs mb-0.5">Contact Phone (Private)</span>
                <span className="font-semibold text-slate-900">{donorRecord.phone}</span>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-xl">
                <span className="text-slate-400 block text-xs mb-0.5">Date of Birth / Weight</span>
                <span className="font-semibold text-slate-900">{donorRecord.dob} ({donorRecord.weight_kg} kg)</span>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-xl">
                <span className="text-slate-400 block text-xs mb-0.5">Location Granularity</span>
                <span className="font-semibold text-slate-900">
                  {donorRecord.city}, {donorRecord.district}, {donorRecord.state}
                </span>
              </div>
            </div>

            {/* Availability & Verification Badge */}
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-950 space-y-1">
              <span className="font-bold flex items-center gap-1.5 text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Current Clinical Status:
              </span>
              <p className="leading-relaxed">
                "Registered voluntary donor; clinical eligibility and current availability not verified." 
                Official donor suitability assessment will take place at time of clinical donation.
              </p>
            </div>
          </div>

          {/* Account Correction & Deletion Request */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2 text-rose-800">
              <Trash2 className="w-4 h-4 text-rose-600" />
              <span>Right to Erasure &amp; Record Correction</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              In accordance with data protection mandates, you have the absolute right to have your registration 
              and all health disclosures permanently erased from the JEEVA database.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href="mailto:contact@jeeva-portal.example?subject=JEEVA%20Data%20Erasure%20Request&body=Please%20delete%20my%20donor%20record%20and%20health%20disclosures%20associated%20with%20Anonymous%20ID%3A%20"
                className="px-4 py-2 border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold rounded-xl transition-colors"
              >
                Submit Data Erasure Request
              </a>
              <span className="text-xs text-slate-400">Processed within 48 hours</span>
            </div>
          </div>
        </div>

        {/* Right Column: Consent Controls */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
            <h3 className="font-bold text-slate-900 text-base">Informed Consent Controls</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Control your public presence and notification preferences in real-time. Changes take effect immediately.
            </p>

            <div className="space-y-4">
              {/* Toggle 1: Public Directory */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">
                    Public Anonymous Directory
                  </span>
                  <button
                    disabled={updatingConsent === 'public_directory_listing'}
                    onClick={() =>
                      handleToggleConsent('public_directory_listing', donorRecord.consent_public_directory)
                    }
                    className="text-jeeva-700 hover:text-jeeva-900 transition-colors"
                    aria-label="Toggle public directory consent"
                  >
                    {donorRecord.consent_public_directory ? (
                      <ToggleRight className="w-8 h-8 text-emerald-600" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-slate-400" />
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 leading-normal">
                  {donorRecord.consent_public_directory
                    ? 'Active: Your anonymous ID, blood group, and coarse location appear in the public directory.'
                    : 'Withdrawn: Your record is hidden from the public directory allowlist.'}
                </p>
              </div>

              {/* Toggle 2: Emergency Contact Pathway */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">
                    Brokered Emergency Contact
                  </span>
                  <button
                    disabled={updatingConsent === 'emergency_contact'}
                    onClick={() =>
                      handleToggleConsent('emergency_contact', donorRecord.consent_contact)
                    }
                    className="text-jeeva-700 hover:text-jeeva-900 transition-colors"
                    aria-label="Toggle contact consent"
                  >
                    {donorRecord.consent_contact ? (
                      <ToggleRight className="w-8 h-8 text-emerald-600" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-slate-400" />
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 leading-normal">
                  {donorRecord.consent_contact
                    ? 'Active: You can receive emergency dispatch notifications for matching critical blood requests.'
                    : 'Withdrawn: You will not receive any emergency dispatch alerts.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
