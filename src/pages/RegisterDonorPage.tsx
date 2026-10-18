import React, { useState } from 'react';
import { 
  HeartHandshake, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Lock, 
  User, 
  Phone, 
  MapPin, 
  Droplet, 
  FileText,
  AlertCircle,
  Copy
} from 'lucide-react';
import { donorRegistrationSchema, type DonorRegistrationFormData, BLOOD_GROUPS } from '@/lib/schemas';
import { registerDonor, isRealDataCollectionEnabled } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

export const RegisterDonorPage: React.FC = () => {
  const { user } = useAuth();

  const [formData, setFormData] = useState<DonorRegistrationFormData>({
    fullName: '',
    dob: '',
    weightKg: 55,
    bloodGroup: 'Unknown',
    phone: '',
    email: '',
    state: '',
    district: '',
    city: '',
    pincode: '',
    donationHistoryStatus: 'unknown',
    lastDonationDate: null,
    healthDisclosures: {
      hasChronicIllness: false,
      hasRecentInfection: false,
      recentSurgeryOrTattoo: false,
      currentMedications: '',
      additionalNotes: '',
    },
    consentDataProcessing: true,
    consentPublicDirectory: false,
    consentContact: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [registrationResult, setRegistrationResult] = useState<{
    success: boolean;
    anonymousDonorId: string;
    message: string;
  } | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const calculateAge = (dobString: string): number | null => {
    if (!dobString) return null;
    const birthDate = new Date(dobString);
    if (isNaN(birthDate.getTime())) return null;
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const currentAge = calculateAge(formData.dob);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setServerError(null);

    const validation = donorRegistrationSchema.safeParse(formData);

    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.errors.forEach((err) => {
        const path = err.path.join('.');
        fieldErrors[path] = err.message;
      });
      setErrors(fieldErrors);
      // Scroll to top of form
      window.scrollTo({ top: 300, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await registerDonor(validation.data, user?.id);
      setRegistrationResult(res);
      window.scrollTo({ top: 100, behavior: 'smooth' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed. Please check form fields.';
      setServerError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  if (registrationResult) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-6 sm:p-10 text-center space-y-6">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Voluntary Donor Registration Completed
            </h1>
            <p className="text-sm text-slate-600 max-w-lg mx-auto">
              {registrationResult.message}
            </p>
          </div>

          {/* Assigned Anonymous Donor ID */}
          <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl max-w-md mx-auto space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Your Confidential Anonymous Identifier
            </span>
            <div className="flex items-center justify-center gap-3">
              <span className="font-mono text-2xl font-black text-jeeva-900 tracking-wider">
                {registrationResult.anonymousDonorId}
              </span>
              <button
                onClick={() => copyToClipboard(registrationResult.anonymousDonorId)}
                className="p-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-600 transition-colors"
                title="Copy Anonymous ID"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
            {copiedId && <span className="text-xs text-emerald-600 font-medium">Copied to clipboard!</span>}
            <p className="text-xs text-slate-500 leading-normal">
              Keep this identifier for your records. If you consented to appear in the public directory, 
              only this anonymous code and your blood group will be shown.
            </p>
          </div>

          {/* Data Rights & Limitations */}
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-left text-xs text-amber-900 space-y-2 max-w-lg mx-auto">
            <div className="font-semibold flex items-center gap-1.5 text-amber-950">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>Next Steps &amp; Right to Erasure</span>
            </div>
            <p>
              • <strong>Clinical Evaluation:</strong> This registration does not guarantee donation fitness. Physical vitals and hemoglobin will be verified at time of clinical donation.
            </p>
            <p>
              • <strong>Correction &amp; Deletion:</strong> You can modify your consents or request deletion of your record anytime via your dashboard or by emailing <code className="bg-amber-100 px-1 rounded">contact@jeeva-portal.example</code>.
            </p>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            <a
              href="/donors"
              className="px-5 py-2.5 text-sm font-semibold text-white bg-jeeva-700 hover:bg-jeeva-800 rounded-xl transition-colors shadow-sm"
            >
              View Public Directory
            </a>
            <a
              href="/"
              className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Return Home
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-rose-50 text-jeeva-800 text-xs font-semibold border border-rose-200">
          <HeartHandshake className="w-4 h-4 text-jeeva-700" />
          <span>Voluntary Blood Donor Registration</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Join the JEEVA Voluntary Donor Network
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
          Registering as a voluntary donor helps coordinate life-saving transfusions in your region. 
          Your information is stored in the JEEVA database with strict privacy safeguards.
        </p>
      </div>

      {/* Mandatory Notice Before Registration */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 space-y-3 text-xs sm:text-sm text-amber-950">
        <div className="flex items-center gap-2 font-bold text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <span>Important Notice &amp; Service Boundaries Before You Register</span>
        </div>
        <ul className="space-y-1.5 text-amber-900 list-disc list-inside leading-relaxed text-xs">
          <li>
            <strong>Data Recipient:</strong> Registrations are stored in the JEEVA portal database. 
            Data is <em>not</em> transmitted to any external hospital or commercial entity.
          </li>
          <li>
            <strong>Hospital Affiliation Status:</strong> No hospital is currently affiliated with JEEVA.
          </li>
          <li>
            <strong>Not an Emergency Service:</strong> JEEVA does not operate emergency medical ambulances or on-demand hospital delivery.
          </li>
          <li>
            <strong>Clinical Integrity:</strong> Form submission does not assess medical donor fitness. Final clinical eligibility (hemoglobin, weight, blood pressure, deferral criteria) is determined solely by certified doctors at licensed blood banks.
          </li>
          <li>
            <strong>Right to Correction/Erasure:</strong> You retain the complete right to inspect, correct, or request deletion of your information at any time.
          </li>
        </ul>
      </div>

      {/* Privacy Safeguard Status Banner */}
      {!isRealDataCollectionEnabled && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-xs text-blue-900 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <strong>Safe Preview / Staging Mode Active:</strong> Real sensitive data collection is disabled by project configuration (<code className="bg-blue-100 px-1 rounded">VITE_ENABLE_REAL_DATA_COLLECTION=false</code>). 
            Your registration form will undergo full client-side validation and issue a mock anonymous ID without storing personal data.
          </div>
        </div>
      )}

      {/* Server Error Message */}
      {serverError && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl flex items-center gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Registration Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-8">
        
        {/* Section 1: Demographics & Identity */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-slate-900 font-semibold text-base">
            <User className="w-4 h-4 text-jeeva-700" />
            <span>1. Identity &amp; Demographics</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                Full Name *
              </label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="e.g. Ananya Sen"
                className="w-full text-sm px-3.5 py-2.5 border border-slate-300 rounded-xl focus:border-jeeva-600"
              />
              {errors.fullName && <p className="text-xs text-rose-600 mt-1">{errors.fullName}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                Date of Birth * (Donors must be 18–65 years)
              </label>
              <input
                type="date"
                value={formData.dob}
                onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                className="w-full text-sm px-3.5 py-2.5 border border-slate-300 rounded-xl focus:border-jeeva-600"
              />
              {currentAge !== null && (
                <p className="text-xs text-slate-500 mt-1">
                  Calculated age: <strong>{currentAge} years</strong> {currentAge < 18 ? '(Must be at least 18)' : currentAge > 65 ? '(Over maximum age 65)' : '✓ Eligible age range'}
                </p>
              )}
              {errors.dob && <p className="text-xs text-rose-600 mt-1">{errors.dob}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                Weight in Kilograms (kg) *
              </label>
              <input
                type="number"
                min="35"
                max="250"
                step="0.5"
                value={formData.weightKg}
                onChange={(e) => setFormData({ ...formData, weightKg: parseFloat(e.target.value) || 0 })}
                className="w-full text-sm px-3.5 py-2.5 border border-slate-300 rounded-xl focus:border-jeeva-600"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Clinical requirement: Blood transfusion safety guidelines mandate a minimum weight of <strong>45 kg</strong> to safely donate a 350ml whole blood unit.
              </p>
              {errors.weightKg && <p className="text-xs text-rose-600 mt-1">{errors.weightKg}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                Blood Group *
              </label>
              <select
                value={formData.bloodGroup}
                onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value as any })}
                className="w-full text-sm px-3.5 py-2.5 border border-slate-300 rounded-xl focus:border-jeeva-600"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg === 'Unknown' ? 'Unknown (Will be determined during clinical grouping)' : bg}
                  </option>
                ))}
              </select>
              {errors.bloodGroup && <p className="text-xs text-rose-600 mt-1">{errors.bloodGroup}</p>}
            </div>
          </div>
        </div>

        {/* Section 2: Contact Details */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-slate-900 font-semibold text-base">
            <Phone className="w-4 h-4 text-jeeva-700" />
            <span>2. Confidential Contact Information</span>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
            <strong>Privacy Guarantee:</strong> Phone and email are held in the restricted database table. They are <strong>never</strong> exposed in the public directory or shared with unauthorized third parties.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                Phone Number * (10 Digits)
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="e.g. 9876543210"
                className="w-full text-sm px-3.5 py-2.5 border border-slate-300 rounded-xl focus:border-jeeva-600"
              />
              {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                Email Address (Optional)
              </label>
              <input
                type="email"
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="e.g. donor@example.com"
                className="w-full text-sm px-3.5 py-2.5 border border-slate-300 rounded-xl focus:border-jeeva-600"
              />
              {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
            </div>
          </div>
        </div>

        {/* Section 3: Geographic Location */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-slate-900 font-semibold text-base">
            <MapPin className="w-4 h-4 text-jeeva-700" />
            <span>3. Location (Minimum granularity for regional matching)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                State *
              </label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                placeholder="e.g. Karnataka"
                className="w-full text-sm px-3.5 py-2.5 border border-slate-300 rounded-xl focus:border-jeeva-600"
              />
              {errors.state && <p className="text-xs text-rose-600 mt-1">{errors.state}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                District *
              </label>
              <input
                type="text"
                value={formData.district}
                onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                placeholder="e.g. Bengaluru Urban"
                className="w-full text-sm px-3.5 py-2.5 border border-slate-300 rounded-xl focus:border-jeeva-600"
              />
              {errors.district && <p className="text-xs text-rose-600 mt-1">{errors.district}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                City / Town *
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="e.g. Koramangala"
                className="w-full text-sm px-3.5 py-2.5 border border-slate-300 rounded-xl focus:border-jeeva-600"
              />
              {errors.city && <p className="text-xs text-rose-600 mt-1">{errors.city}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                Pincode (Optional)
              </label>
              <input
                type="text"
                maxLength={6}
                value={formData.pincode || ''}
                onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                placeholder="6 digits"
                className="w-full text-sm px-3.5 py-2.5 border border-slate-300 rounded-xl focus:border-jeeva-600"
              />
              {errors.pincode && <p className="text-xs text-rose-600 mt-1">{errors.pincode}</p>}
            </div>
          </div>
        </div>

        {/* Section 4: Donation History */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-slate-900 font-semibold text-base">
            <Droplet className="w-4 h-4 text-jeeva-700" />
            <span>4. Blood Donation History</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                Previous Donation Status *
              </label>
              <select
                value={formData.donationHistoryStatus}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    donationHistoryStatus: e.target.value as any,
                    lastDonationDate: e.target.value !== 'known_date' ? null : formData.lastDonationDate,
                  })
                }
                className="w-full text-sm px-3.5 py-2.5 border border-slate-300 rounded-xl focus:border-jeeva-600"
              >
                <option value="never">Never donated before (First-time voluntary donor)</option>
                <option value="known_date">I know the date of my last donation</option>
                <option value="unknown">Have donated before, but exact date is unrecorded</option>
              </select>
            </div>

            {formData.donationHistoryStatus === 'known_date' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                  Last Blood Donation Date *
                </label>
                <input
                  type="date"
                  value={formData.lastDonationDate || ''}
                  onChange={(e) => setFormData({ ...formData, lastDonationDate: e.target.value })}
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full text-sm px-3.5 py-2.5 border border-slate-300 rounded-xl focus:border-jeeva-600"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Standard interval between whole blood donations is typically 90 days for male donors and 120 days for female donors.
                </p>
                {errors.lastDonationDate && (
                  <p className="text-xs text-rose-600 mt-1">{errors.lastDonationDate}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Section 5: Voluntary Private Health Disclosures */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-slate-900 font-semibold text-base">
            <Lock className="w-4 h-4 text-emerald-600" />
            <span>5. Voluntary Private Health Disclosures (Strictly Confidential)</span>
          </div>

          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-950">
            <strong>Restricted Clinical Data:</strong> Disclosures are kept in an isolated, encrypted database table accessible only by the donor and verified medical compliance officers. <strong>Never</strong> disclosed publicly.
          </div>

          <div className="space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.healthDisclosures?.hasChronicIllness}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    healthDisclosures: {
                      ...formData.healthDisclosures,
                      hasChronicIllness: e.target.checked,
                    },
                  })
                }
                className="mt-1 h-4 w-4 rounded text-jeeva-700 focus:ring-jeeva-700"
              />
              <span className="text-xs text-slate-700">
                Diagnosed with chronic medical condition (e.g. cardiac illness, diabetes on insulin, bleeding disorder).
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.healthDisclosures?.hasRecentInfection}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    healthDisclosures: {
                      ...formData.healthDisclosures,
                      hasRecentInfection: e.target.checked,
                    },
                  })
                }
                className="mt-1 h-4 w-4 rounded text-jeeva-700 focus:ring-jeeva-700"
              />
              <span className="text-xs text-slate-700">
                Recent fever, infectious illness, or antibiotic therapy in the past 14 days.
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.healthDisclosures?.recentSurgeryOrTattoo}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    healthDisclosures: {
                      ...formData.healthDisclosures,
                      recentSurgeryOrTattoo: e.target.checked,
                    },
                  })
                }
                className="mt-1 h-4 w-4 rounded text-jeeva-700 focus:ring-jeeva-700"
              />
              <span className="text-xs text-slate-700">
                Major surgery, blood transfusion, or body tattoo/piercing within the past 6 months.
              </span>
            </label>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                Current Medications (Optional)
              </label>
              <input
                type="text"
                value={formData.healthDisclosures?.currentMedications || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    healthDisclosures: {
                      ...formData.healthDisclosures,
                      currentMedications: e.target.value,
                    },
                  })
                }
                placeholder="e.g. Aspirin, antihistamines, supplements"
                className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl focus:border-jeeva-600"
              />
            </div>
          </div>
        </div>

        {/* Section 6: Explicit Consents & Rights */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-slate-900 font-semibold text-base">
            <FileText className="w-4 h-4 text-jeeva-700" />
            <span>6. Informed Consents &amp; Privacy Rights</span>
          </div>

          <div className="space-y-4 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200">
            {/* Required Consent */}
            <div className="space-y-1">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.consentDataProcessing}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      consentDataProcessing: e.target.checked,
                    })
                  }
                  className="mt-1 h-4 w-4 rounded text-jeeva-700 focus:ring-jeeva-700"
                />
                <span className="text-xs sm:text-sm font-medium text-slate-900">
                  [Mandatory] I explicitly consent to confidential data processing by JEEVA for blood coordination purposes.
                </span>
              </label>
              <p className="text-[11px] text-slate-500 ml-7 leading-normal">
                I understand that my registration is stored in the JEEVA database and is not shared with unverified parties. 
                I retain the right to withdraw consent and request deletion of my data at any time.
              </p>
              {errors.consentDataProcessing && (
                <p className="text-xs text-rose-600 ml-7 mt-1">{errors.consentDataProcessing}</p>
              )}
            </div>

            {/* Optional Consent 1: Public Anonymous Listing */}
            <div className="space-y-1 pt-3 border-t border-slate-200/80">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.consentPublicDirectory}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      consentPublicDirectory: e.target.checked,
                    })
                  }
                  className="mt-1 h-4 w-4 rounded text-jeeva-700 focus:ring-jeeva-700"
                />
                <span className="text-xs sm:text-sm font-medium text-slate-900">
                  [Optional] I consent to appear in the Public Anonymous Directory.
                </span>
              </label>
              <p className="text-[11px] text-slate-500 ml-7 leading-normal">
                Only your Anonymous Donor ID (e.g. <code className="bg-slate-200 px-1 rounded">JEV-D-XXXXXX</code>), blood group, and coarse donation interval will be visible. Personal contact details and names are <strong>strictly masked</strong>.
              </p>
            </div>

            {/* Optional Consent 2: Brokered Emergency Contact */}
            <div className="space-y-1 pt-3 border-t border-slate-200/80">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.consentContact}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      consentContact: e.target.checked,
                    })
                  }
                  className="mt-1 h-4 w-4 rounded text-jeeva-700 focus:ring-jeeva-700"
                />
                <span className="text-xs sm:text-sm font-medium text-slate-900">
                  [Optional] I consent to receive emergency blood dispatch requests through the JEEVA brokered communication pathway.
                </span>
              </label>
              <p className="text-[11px] text-slate-500 ml-7 leading-normal">
                You may receive SMS/email alerts when an urgent request matching your blood group is registered. Requesters will not see your phone number directly.
              </p>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-4 flex items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            By submitting, you confirm that the entered information is voluntary and accurate.
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-jeeva-700 hover:bg-jeeva-800 disabled:opacity-60 rounded-xl shadow-md transition-all flex-shrink-0"
          >
            <HeartHandshake className="w-5 h-5" />
            {submitting ? 'Processing Registration...' : 'Complete Registration'}
          </button>
        </div>
      </form>
    </div>
  );
};
