import React from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  FileText, 
  Database, 
  Trash2, 
  Building2,
  Mail
} from 'lucide-react';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Page Title */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Governance, Consent &amp; Compliance Framework</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Privacy Policy &amp; Consent Information
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          JEEVA operates on strict privacy-by-design and data minimization principles. 
          This document explains who receives your information, how it is used, your legal rights to data erasure, 
          and the clear clinical limitations of our voluntary platform.
        </p>
      </div>

      {/* Emergency & Limitations Disclaimer */}
      <div id="medical-disclaimer" className="p-6 bg-amber-50 border border-amber-300 rounded-3xl space-y-3 text-amber-950">
        <div className="flex items-center gap-2 font-bold text-base text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <span>Non-Emergency Medical Disclaimer &amp; Status Notice</span>
        </div>
        <div className="text-xs sm:text-sm text-amber-900 space-y-2 leading-relaxed">
          <p>
            • <strong>No Hospital Affiliation:</strong> No hospital or commercial blood bank is currently affiliated with JEEVA. 
            Do not claim or assume that live blood stock is held or guaranteed.
          </p>
          <p>
            • <strong>Not an Emergency Dispatch Service:</strong> JEEVA does not operate emergency ambulances or trauma dispatch. 
            For life-threatening medical crises, immediately dial the <strong>National Emergency Helpline (112)</strong> or <strong>Ambulance (108)</strong>, or contact the nearest licensed clinical trauma center directly.
          </p>
          <p>
            • <strong>Medical Eligibility Assessment:</strong> Filling out the JEEVA registration form does <em>not</em> constitute a medical fitness determination. 
            Only licensed medical officers at approved blood transfusion centers are authorized to conduct physical hemoglobin, vitals, and donor suitability screenings.
          </p>
        </div>
      </div>

      {/* Detailed Sections */}
      <div className="space-y-10 text-slate-700 text-sm leading-relaxed">
        
        {/* Section 1: Who Receives Information */}
        <section className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900 font-bold text-lg">
            <Database className="w-5 h-5 text-jeeva-700" />
            <h2>1. Data Recipient &amp; Storage Boundaries</h2>
          </div>
          <p>
            All voluntary donor registrations are stored exclusively in the configured JEEVA PostgreSQL database with Row Level Security (RLS) enforcement. 
            Registrations are <strong>not</strong> dispatched or sold to any hospital, private diagnostic network, or commercial pharmaceutical database.
          </p>
          <p>
            Donor records are categorized into separate access levels:
          </p>
          <ul className="list-disc list-inside space-y-1.5 pl-2 text-xs sm:text-sm text-slate-600">
            <li><strong>Public Directory (Allowlist View):</strong> Contains only anonymous IDs (e.g., <code className="bg-slate-100 px-1 rounded">JEV-D-XXXXXX</code>), blood groups, and coarse donation intervals. Direct phone numbers, names, and exact donation dates are strictly stripped.</li>
            <li><strong>Private Donor Record:</strong> Phone numbers, email, DOB, and weight are accessible only to the authenticated donor themselves and verified platform administrators.</li>
            <li><strong>Private Health Disclosures:</strong> Voluntary disclosures regarding chronic illness, medications, or infections are partitioned in a separate table (<code className="bg-slate-100 px-1 rounded">donor_health_disclosures</code>) and never exposed publicly.</li>
          </ul>
        </section>

        {/* Section 2: Purpose of Processing */}
        <section className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900 font-bold text-lg">
            <FileText className="w-5 h-5 text-jeeva-700" />
            <h2>2. Specific Purposes of Data Processing</h2>
          </div>
          <p>JEEVA collects and processes personal information strictly for the following purposes:</p>
          <ol className="list-decimal list-inside space-y-2 pl-2 text-xs sm:text-sm text-slate-600">
            <li>Facilitating voluntary, non-remunerated blood coordination across matching blood groups and districts.</li>
            <li>Routing anonymized brokered emergency contact notifications when urgent blood requests are recorded.</li>
            <li>Enforcing clinical interval guidelines (e.g. reminding donors of 90-day whole blood resting periods).</li>
            <li>Maintaining an auditable consent history log (<code className="bg-slate-100 px-1 rounded">consent_records</code>) to demonstrate active compliance.</li>
          </ol>
        </section>

        {/* Section 3: Right to Correction & Erasure */}
        <section id="rights" className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900 font-bold text-lg">
            <Trash2 className="w-5 h-5 text-jeeva-700" />
            <h2>3. Right to Correction, Consent Withdrawal, and Erasure</h2>
          </div>
          <p>
            Under modern data protection frameworks (including India's Digital Personal Data Protection Act and global GDPR principles), voluntary donors maintain absolute ownership over their data:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
              <h4 className="font-semibold text-slate-900 text-xs uppercase tracking-wide">
                Immediate 1-Click Withdrawal
              </h4>
              <p className="text-xs text-slate-600">
                You can withdraw your consent to appear in the public directory or to receive emergency contact requests at any time directly in your Donor Dashboard.
              </p>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
              <h4 className="font-semibold text-slate-900 text-xs uppercase tracking-wide">
                Full Account Erasure Request
              </h4>
              <p className="text-xs text-slate-600">
                You may request complete permanent deletion of your profile, donor records, and health disclosures via your authenticated Donor Dashboard or by contacting project administration (support channel pending official deployment configuration).
              </p>
            </div>
          </div>
        </section>

        {/* Section 4: Future Hospital Integration Framework */}
        <section id="hospital-integration" className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900 font-bold text-lg">
            <Building2 className="w-5 h-5 text-jeeva-700" />
            <h2>4. Future Hospital Integration &amp; Onboarding Framework</h2>
          </div>
          <p>
            When hospitals or clinical blood banks onboard in future phases, the following verified technical safeguards must be met before integration:
          </p>
          <ul className="list-disc list-inside space-y-1.5 pl-2 text-xs sm:text-sm text-slate-600">
            <li><strong>Official Licensing:</strong> Proof of accreditation by the State Blood Transfusion Council / Drug Controller General.</li>
            <li><strong>Institution-Scoped Staff Permissions:</strong> Hospital staff are restricted by RLS to their own institution's inventory and assigned blood requests.</li>
            <li><strong>Audit Logging:</strong> All inventory updates, stock decrements, and status changes are recorded in tamper-evident database audit logs.</li>
            <li><strong>No Unrestricted Donor Scraping:</strong> Participating institutions are not permitted to bulk-export donor databases.</li>
          </ul>
        </section>

        {/* Section 5: Security & Contact */}
        <section className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl space-y-4">
          <div className="flex items-center gap-2.5 font-bold text-lg">
            <Mail className="w-5 h-5 text-emerald-400" />
            <h2>5. Contacting the Data Protection Officer</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-300">
            For questions regarding JEEVA security policies, data corrections, or college evaluation documentation:
          </p>
          <div className="p-4 bg-slate-800 rounded-2xl border border-slate-700 font-mono text-xs text-emerald-300 space-y-1">
            <p>Channel: Support desk pending official deployment setup</p>
            <p>Project: JEEVA - Every Drop. Every Life.</p>
            <p>Database: Supabase PostgreSQL with Row Level Security</p>
          </div>
        </section>

      </div>
    </div>
  );
};
