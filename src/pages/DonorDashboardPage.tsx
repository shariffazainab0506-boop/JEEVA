import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  AlertTriangle, 
  CheckCircle, 
  Lock, 
  Trash2,
  Copy,
  Check,
  ToggleLeft,
  ToggleRight,
  ShieldCheck,
  User,
  HeartHandshake,
  Mail,
  Info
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
  const [isDemoProfile, setIsDemoProfile] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      if (user) {
        // Check if current session is evaluation demo mode
        const isDemo = user.id.startsWith('demo-');
        setIsDemoProfile(isDemo);

        const record = await getDonorProfile(user.id);
        if (record) {
          setDonorRecord(record);
        } else if (isDemo) {
          // Explicitly isolated and clearly labelled demo evaluation fixture
          setDonorRecord({
            id: 'demo-evaluator-id',
            user_id: user.id,
            anonymous_donor_id: 'DEMO-JEV-7K4M92',
            full_name: profile?.full_name || 'Academic Evaluator (Preview)',
            dob: '1995-05-15',
            weight_kg: 62.0,
            blood_group: 'O+',
            phone: '+91 (Masked In Preview)',
            email: user.email || 'evaluator@jeeva-portal.example',
            state: 'Demo State',
            district: 'Central District',
            city: 'Metro City',
            pincode: '000000',
            donation_history_status: 'never',
            consent_data_processing: true,
            consent_public_directory: true,
            consent_contact: true,
            verification_status: 'unverified',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
        } else {
          // Normal user without a donor record yet: show honest empty state
          setDonorRecord(null);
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
      if (!isDemoProfile) {
        await updateConsentSetting(donorRecord.id, type, newVal);
      }
      setDonorRecord({
        ...donorRecord,
        [type === 'public_directory_listing' ? 'consent_public_directory' : 'consent_contact']: newVal,
      });
      setStatusMessage(
        `Consent for ${
          type === 'public_directory_listing' ? 'Public Directory Listing' : 'Emergency Contact Pathway'
        } successfully ${newVal ? 'granted' : 'withdrawn'}.`
      );
    } catch (err) {
      console.error('Failed to update consent:', err);
      setStatusMessage('Unable to update consent preference at this time. Please try again.');
    } finally {
      setUpdatingConsent(null);
    }
  };

  const copyId = async (id: string) => {
    if (!id) return;
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2500);
    } catch (err) {
      console.warn('Clipboard write failed:', err);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading your private donor dashboard..." />;
  }

  // Empty state for authenticated users who have not registered as a voluntary donor yet
  if (!donorRecord) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center mx-auto text-jeeva-800">
          <HeartHandshake className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">No Donor Registration Linked</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            Your user account is active, but you have not yet completed the voluntary donor registration form. 
            Registering allows your voluntary blood group to be coordinated confidentially.
          </p>
        </div>
        <div className="pt-2">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-6 py-3 bg-jeeva-800 hover:bg-jeeva-900 active:bg-jeeva-950 text-white font-semibold rounded-xl text-sm shadow-sm transition-all"
          >
            <HeartHandshake className="w-4 h-4" />
            Complete Donor Registration
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-stone-200/80">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-jeeva-900 text-xs font-semibold border border-rose-200/80 shadow-2xs">
            <Lock className="w-3.5 h-3.5 text-jeeva-800" />
            <span>Private Donor Console</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Donor Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            Review your registration details, manage real-time directory and emergency contact consents, 
            and exercise your data privacy rights.
          </p>
        </div>

        {/* Anonymous ID Card */}
        {donorRecord.anonymous_donor_id && (
          <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-stone-200/80 shadow-soft flex items-center justify-between sm:justify-start gap-4">
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                Anonymous ID
              </span>
              <span className="font-mono text-sm sm:text-base font-extrabold text-jeeva-900 truncate block">
                {donorRecord.anonymous_donor_id}
              </span>
            </div>
            <button
              onClick={() => copyId(donorRecord.anonymous_donor_id)}
              className="p-2 border border-stone-200 rounded-xl text-slate-600 hover:bg-stone-50 hover:text-jeeva-900 transition-colors flex-shrink-0"
              title="Copy Anonymous Identifier"
              aria-label="Copy Anonymous Identifier"
            >
              {copiedId ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>
        )}
      </div>

      {/* Demo Mode Notice (Only shown if testing in evaluation mode) */}
      {isDemoProfile && (
        <div className="p-3.5 sm:p-4 bg-amber-50/90 border border-amber-200/80 rounded-2xl text-xs sm:text-[13px] text-amber-950 flex items-start gap-3">
          <Info className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="font-bold text-amber-900">Academic Evaluation Preview:</strong>{' '}
            You are viewing a demonstration donor profile for college review. In production, this view reflects your 
            verified personal donor registration stored securely under PostgreSQL Row Level Security.
          </div>
        </div>
      )}

      {/* Status Feedback Toast / Banner */}
      {statusMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm rounded-2xl flex items-center gap-2.5 shadow-2xs">
          <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Main Grid: Left Profile & Rights (2 Cols) | Right Consent Settings (1 Col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        
        {/* Left Column (2 Cols on lg) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Registered Donor Information Card */}
          <div className="bg-white rounded-3xl border border-stone-200/80 shadow-soft p-5 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-rose-50 text-jeeva-800 flex items-center justify-center font-bold">
                  <User className="w-4 h-4" />
                </div>
                <h2 className="font-bold text-slate-900 text-base sm:text-lg">
                  Registered Donor Information
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-rose-100 text-jeeva-900 border border-rose-200">
                Blood Group: {donorRecord.blood_group}
              </span>
            </div>

            {/* Profile Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs sm:text-sm">
              <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-100">
                <span className="text-[11px] font-semibold text-slate-400 block mb-0.5 uppercase tracking-wider">
                  Full Name (Private)
                </span>
                <span className="font-bold text-slate-900 break-words">{donorRecord.full_name}</span>
              </div>

              <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-100">
                <span className="text-[11px] font-semibold text-slate-400 block mb-0.5 uppercase tracking-wider">
                  Contact Phone (Private)
                </span>
                <span className="font-bold text-slate-900 font-mono break-words">{donorRecord.phone}</span>
              </div>

              <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-100">
                <span className="text-[11px] font-semibold text-slate-400 block mb-0.5 uppercase tracking-wider">
                  Date of Birth &amp; Weight
                </span>
                <span className="font-bold text-slate-900">
                  {donorRecord.dob} • {donorRecord.weight_kg} kg
                </span>
              </div>

              <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-100">
                <span className="text-[11px] font-semibold text-slate-400 block mb-0.5 uppercase tracking-wider">
                  Location (District / State)
                </span>
                <span className="font-bold text-slate-900 truncate block">
                  {donorRecord.city ? `${donorRecord.city}, ` : ''}{donorRecord.district}, {donorRecord.state}
                </span>
              </div>
            </div>

            {/* Clinical Status Notice */}
            <div className="p-4 bg-amber-50/80 border border-amber-200/70 rounded-2xl space-y-1.5 text-amber-950">
              <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wide text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-700 flex-shrink-0" />
                <span>Clinical Status &amp; Tier Separation</span>
              </div>
              <p className="text-xs leading-relaxed text-amber-900/90">
                <strong>Status:</strong> "Registered voluntary donor; eligibility and current availability not verified."
                Filling out a registration form indicates voluntary intent only. Physical donation suitability 
                (hemoglobin testing, vitals check, vein assessment) must be assessed by qualified medical personnel 
                at an accredited blood bank.
              </p>
            </div>
          </div>

          {/* Right to Erasure & Record Correction */}
          <div className="bg-white rounded-3xl border border-stone-200/80 shadow-soft p-5 sm:p-7 space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
              <Trash2 className="w-4 h-4 text-rose-700" />
              <h3>Right to Erasure &amp; Record Correction</h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              In accordance with data protection mandates, you hold complete ownership of your data. You may request 
              full permanent deletion of your registration and private health disclosures at any time.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href="mailto:contact@jeeva-portal.example?subject=JEEVA%20Data%20Erasure%20Request&body=Please%20delete%20my%20donor%20record%20and%20health%20disclosures%20associated%20with%20Anonymous%20ID%3A%20"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-rose-300 text-rose-800 hover:bg-rose-50 text-xs font-semibold rounded-xl transition-colors shadow-2xs"
              >
                <Mail className="w-3.5 h-3.5 text-rose-700" />
                Submit Data Erasure Request
              </a>
              <span className="text-[11px] text-slate-500">Processed confidentially within 48 hours</span>
            </div>
          </div>
        </div>

        {/* Right Column: Consent Controls */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-stone-200/80 shadow-soft p-5 sm:p-6 space-y-5">
            <div className="space-y-1">
              <h2 className="font-bold text-slate-900 text-base sm:text-lg">
                Informed Consent Controls
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Control your directory listing and contact permissions in real time. Changes take effect immediately.
              </p>
            </div>

            <div className="space-y-4">
              {/* Toggle 1: Public Anonymous Directory */}
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200/70 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-bold text-slate-900 leading-snug">
                    Public Anonymous Listing
                  </span>
                  <button
                    disabled={updatingConsent === 'public_directory_listing'}
                    onClick={() =>
                      handleToggleConsent('public_directory_listing', donorRecord.consent_public_directory)
                    }
                    className="text-jeeva-800 hover:text-jeeva-900 transition-colors flex-shrink-0"
                    aria-label="Toggle Public Directory Consent"
                  >
                    {donorRecord.consent_public_directory ? (
                      <ToggleRight className="w-8 h-8 text-emerald-600" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-slate-400" />
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {donorRecord.consent_public_directory
                    ? 'Active: Your anonymous ID, blood group, and coarse district appear in the public allowlist directory.'
                    : 'Withdrawn: Your record is hidden from the public directory view.'}
                </p>
              </div>

              {/* Toggle 2: Brokered Emergency Contact */}
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200/70 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-bold text-slate-900 leading-snug">
                    Brokered Emergency Contact
                  </span>
                  <button
                    disabled={updatingConsent === 'emergency_contact'}
                    onClick={() =>
                      handleToggleConsent('emergency_contact', donorRecord.consent_contact)
                    }
                    className="text-jeeva-800 hover:text-jeeva-900 transition-colors flex-shrink-0"
                    aria-label="Toggle Emergency Contact Consent"
                  >
                    {donorRecord.consent_contact ? (
                      <ToggleRight className="w-8 h-8 text-emerald-600" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-slate-400" />
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {donorRecord.consent_contact
                    ? 'Active: You can receive brokered alerts for urgent blood matches without exposing your phone number.'
                    : 'Withdrawn: You will not receive any emergency contact notifications.'}
                </p>
              </div>
            </div>

            <div className="p-3 bg-stone-100/70 rounded-xl border border-stone-200/60 text-[11px] text-slate-500 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span>All consent modifications are logged to immutable database audit records.</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
