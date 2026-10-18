import React from 'react';
import { Link } from 'react-router-dom';
import {
  Droplet,
  HeartHandshake,
  Search,
  ShieldCheck,
  AlertTriangle,
  Building2,
  Lock,
  PhoneCall,
  CheckCircle2,
  FileCheck2,
  AlertOctagon,
  Settings,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  return (
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* =====================================================================
          1. HERO SECTION
          ===================================================================== */}
      <section className="relative overflow-hidden pt-8 pb-12 sm:pt-16 sm:pb-20 border-b border-stone-200/70 bg-gradient-to-b from-white via-rose-50/20 to-warm-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6 sm:space-y-7">
            {/* Tagline Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200/80 text-jeeva-900 text-xs sm:text-sm font-semibold shadow-2xs">
              <Droplet className="w-3.5 h-3.5 text-jeeva-800 fill-jeeva-800" />
              <span>JEEVA • Every Drop. Every Life.</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Voluntary Blood Coordination <br className="hidden sm:inline" />
              <span className="text-jeeva-900">Engineered for Privacy &amp; Trust</span>
            </h1>

            {/* Supporting Description */}
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto font-normal">
              Connecting voluntary donors with emergency blood requests and future accredited institutions 
              on an independent, privacy-first healthcare portal. Built for clinical safety and complete donor consent.
            </p>

            {/* Compact, Professional Status Notice */}
            <div className="max-w-2xl mx-auto p-3.5 sm:p-4 bg-white/95 rounded-2xl border border-stone-200/90 shadow-soft text-left">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200/70 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <AlertTriangle className="w-4 h-4 text-amber-700" />
                </div>
                <div className="text-xs sm:text-[13px] leading-relaxed text-slate-700">
                  <span className="font-bold text-slate-900 block sm:inline mr-1.5">
                    Pilot status: No participating hospital or blood bank is currently connected.
                  </span>
                  <span className="text-slate-600">
                    Live blood stock is not available yet. Registrations are securely preserved in the JEEVA database 
                    to coordinate voluntary donors as accredited institutions onboard.
                  </span>
                </div>
              </div>
            </div>

            {/* Primary & Secondary Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-jeeva-800 hover:bg-jeeva-900 active:bg-jeeva-950 rounded-xl shadow-md hover:shadow-lg transition-all active:scale-[0.98]"
              >
                <HeartHandshake className="w-5 h-5" />
                Register as a Voluntary Donor
              </Link>
              <Link
                to="/donors"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm sm:text-base font-semibold text-slate-800 bg-white hover:bg-stone-50 border border-stone-300 rounded-xl shadow-xs hover:shadow-soft transition-all active:scale-[0.98]"
              >
                <Search className="w-4 h-4 text-slate-500" />
                Explore Donor Directory
              </Link>
              <Link
                to="/availability"
                className="inline-flex items-center gap-1.5 px-4 py-3.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-jeeva-900 rounded-xl transition-colors"
              >
                <Building2 className="w-4 h-4 text-slate-400" />
                Blood Availability Status
              </Link>
            </div>

            {/* Feature Highlights Banner */}
            <div className="pt-6 max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
              <div className="bg-white/80 p-3 rounded-xl border border-stone-200/70 shadow-2xs flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center flex-shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Zero PII Leakage</h4>
                  <p className="text-[11px] text-slate-500">No public phone numbers or names</p>
                </div>
              </div>

              <div className="bg-white/80 p-3 rounded-xl border border-stone-200/70 shadow-2xs flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center flex-shrink-0">
                  <HeartHandshake className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">100% Voluntary</h4>
                  <p className="text-[11px] text-slate-500">Non-commercial coordination</p>
                </div>
              </div>

              <div className="bg-white/80 p-3 rounded-xl border border-stone-200/70 shadow-2xs flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center flex-shrink-0">
                  <FileCheck2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Clinical Oversight</h4>
                  <p className="text-[11px] text-slate-500">Separation of stock vs donors</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =====================================================================
          2. THREE-STEP WORKFLOW SECTION
          ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14 space-y-2">
          <span className="text-xs font-bold text-jeeva-800 uppercase tracking-widest bg-rose-50 px-3 py-1 rounded-full border border-rose-200/60 inline-block">
            How JEEVA Works
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            A Transparent, Three-Step Coordination Model
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Designed to protect citizen privacy, maintain strict consent, and prepare for accredited clinical integration.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {/* Step 1 */}
          <div className="bg-white rounded-2xl p-6 sm:p-7 border border-stone-200/80 shadow-soft flex flex-col justify-between hover:shadow-soft-lg transition-all group">
            <div>
              <div className="flex items-center justify-between mb-5">
                <span className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-100 text-jeeva-800 font-extrabold text-sm flex items-center justify-center group-hover:bg-jeeva-800 group-hover:text-white transition-colors">
                  01
                </span>
                <span className="text-[11px] font-semibold text-rose-800 bg-rose-50/80 px-2.5 py-0.5 rounded-full border border-rose-100">
                  Voluntary Entry
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2">
                Register Voluntarily
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Voluntary citizens enroll with essential demographic and eligibility markers (age 18–65, weight ≥45 kg, blood group, general locality). 
                Data is securely stored in the JEEVA database and never shared with commercial entities.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-stone-100 flex items-center gap-2 text-xs font-medium text-slate-500">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Zod Schema &amp; Clinical Checks</span>
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-white rounded-2xl p-6 sm:p-7 border border-stone-200/80 shadow-soft flex flex-col justify-between hover:shadow-soft-lg transition-all group">
            <div>
              <div className="flex items-center justify-between mb-5">
                <span className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-100 text-jeeva-800 font-extrabold text-sm flex items-center justify-center group-hover:bg-jeeva-800 group-hover:text-white transition-colors">
                  02
                </span>
                <span className="text-[11px] font-semibold text-blue-800 bg-blue-50/80 px-2.5 py-0.5 rounded-full border border-blue-100">
                  Full Control
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2">
                Manage Consent &amp; Contact
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Donors retain total ownership over their listing. Choose whether to display an anonymous identifier (<code className="text-jeeva-900 bg-rose-50 px-1 rounded">JEV-D-XXXXXX</code>) 
                in the public directory, enable brokered emergency contact alerts, or withdraw consent instantly with 1 click.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-stone-100 flex items-center gap-2 text-xs font-medium text-slate-500">
              <Settings className="w-4 h-4 text-blue-600" />
              <span>1-Click Real-Time Consent Toggle</span>
            </div>
          </div>

          {/* Step 3 */}
          <div className="bg-white rounded-2xl p-6 sm:p-7 border border-stone-200/80 shadow-soft flex flex-col justify-between hover:shadow-soft-lg transition-all group">
            <div>
              <div className="flex items-center justify-between mb-5">
                <span className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-100 text-jeeva-800 font-extrabold text-sm flex items-center justify-center group-hover:bg-jeeva-800 group-hover:text-white transition-colors">
                  03
                </span>
                <span className="text-[11px] font-semibold text-amber-800 bg-amber-50/80 px-2.5 py-0.5 rounded-full border border-amber-100">
                  Future Integration
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2">
                Coordinate via Verified Institutions
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                When licensed hospitals and regional blood transfusion centers onboard, authorized medical staff manage verified blood stock, 
                verify donor clinical eligibility on-site, and fulfill emergency requests with comprehensive audit logging.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-stone-100 flex items-center gap-2 text-xs font-medium text-slate-500">
              <Building2 className="w-4 h-4 text-amber-600" />
              <span>Scoped Clinical Access Policies</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. FOUR AVAILABILITY TIERS SECTION
          ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12 space-y-2">
          <span className="text-xs font-bold text-jeeva-800 uppercase tracking-widest bg-rose-50 px-3 py-1 rounded-full border border-rose-200/60 inline-block">
            Healthcare Integrity
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Understanding the 4 Availability Tiers
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            In medical practice, a voluntary donor record is never equivalent to verified blood units on a shelf. 
            JEEVA strictly separates these four concepts:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Tier 1 */}
          <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-soft relative overflow-hidden flex flex-col justify-between">
            <div className="w-1.5 h-full bg-slate-300 absolute left-0 top-0" />
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Tier 1</span>
              <h3 className="text-base font-bold text-slate-900 mb-2">Registered Donor</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                A voluntary citizen who has completed self-reported registration with basic demographics and blood group.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-stone-100 flex items-center gap-2 text-[11px] text-slate-500">
              <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Record held in JEEVA DB</span>
            </div>
          </div>

          {/* Tier 2 */}
          <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-soft relative overflow-hidden flex flex-col justify-between">
            <div className="w-1.5 h-full bg-blue-500 absolute left-0 top-0" />
            <div>
              <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider block mb-1">Tier 2</span>
              <h3 className="text-base font-bold text-slate-900 mb-2">Consented to Contact</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                A registered donor who explicitly consented to appear in the anonymous directory and receive brokered emergency alerts.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-stone-100 flex items-center gap-2 text-[11px] text-blue-700 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Brokered Contact Pathway</span>
            </div>
          </div>

          {/* Tier 3 */}
          <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-soft relative overflow-hidden flex flex-col justify-between">
            <div className="w-1.5 h-full bg-amber-500 absolute left-0 top-0" />
            <div>
              <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block mb-1">Tier 3</span>
              <h3 className="text-base font-bold text-slate-900 mb-2">Medically Assessed Donor</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Clinical screening performed exclusively by qualified medical officers at blood donation time (hemoglobin, vitals, vein health).
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-stone-100 flex items-center gap-2 text-[11px] text-amber-800 font-medium">
              <FileCheck2 className="w-3.5 h-3.5" />
              <span>Clinical Staff Evaluation</span>
            </div>
          </div>

          {/* Tier 4 */}
          <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-soft relative overflow-hidden flex flex-col justify-between">
            <div className="w-1.5 h-full bg-jeeva-800 absolute left-0 top-0" />
            <div>
              <span className="text-[11px] font-bold text-jeeva-800 uppercase tracking-wider block mb-1">Tier 4</span>
              <h3 className="text-base font-bold text-slate-900 mb-2">Verified Blood Units</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Actual tested, processed blood component units stored in licensed blood bank refrigerators with verified timestamps.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-stone-100 flex items-center gap-2 text-[11px] text-jeeva-900 font-semibold">
              <Building2 className="w-3.5 h-3.5" />
              <span>Licensed Blood Bank Stock</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. PRIVACY-BY-DESIGN & PUBLIC DIRECTORY ARCHITECTURE
          ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-3xl p-7 sm:p-12 shadow-xl border border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-950 text-emerald-300 text-xs font-semibold border border-emerald-800">
                <Lock className="w-3.5 h-3.5" />
                <span>Zero PII Leakage Architecture</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Public Directory Privacy by Design
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Unlike informal groups and social media lists where names and phone numbers are broadcast publicly, 
                JEEVA strictly shields donor identities. Public users view only anonymous identifiers (e.g., <code className="text-emerald-400 font-mono">JEV-D-7K4M92</code>), 
                blood group, coarse donation intervals, and coarse locality.
              </p>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>No names, phone numbers, or emails visible in public directories.</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>No exact donation dates or medical disclosures exposed.</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Row Level Security (RLS) prevents direct table access via public API.</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>1-click consent withdrawal available at any time from donor dashboard.</span>
                </li>
              </ul>
            </div>

            <div className="bg-slate-800/90 p-5 sm:p-6 rounded-2xl border border-slate-700/80 space-y-4">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300 uppercase tracking-wider">
                <span>Public Anonymous Card Preview</span>
                <span className="text-emerald-400 font-mono text-[11px]">RLS View Output</span>
              </div>
              <div className="bg-white text-slate-900 p-5 rounded-xl shadow-xs space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-700 bg-stone-100 px-2 py-1 rounded">
                    ID: JEV-D-7K4M92
                  </span>
                  <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-rose-100 text-rose-800">
                    O+ Positive
                  </span>
                </div>
                <div className="text-xs text-slate-600 space-y-1.5">
                  <p><strong>Location:</strong> District Central, State</p>
                  <p><strong>Donation Interval:</strong> 3 to 6 months ago</p>
                  <p className="text-[11px] text-amber-800 bg-amber-50 p-2 rounded-lg border border-amber-200/60 leading-normal">
                    <strong>Status:</strong> Registered donor; eligibility and current availability not verified.
                  </p>
                </div>
                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-emerald-700 font-semibold">Contact: Brokered via JEEVA</span>
                  <span className="text-slate-400 text-[11px] font-mono">Phone/Email: Masked</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 italic">
                * Sample structure showing strict data allowlist implemented through database view.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. EMERGENCY PROTOCOL & MEDICAL DISCLAIMER
          ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-rose-50/70 border border-rose-200/80 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-jeeva-900 font-bold text-sm">
                <AlertOctagon className="w-5 h-5 text-jeeva-800" />
                <span>Need Blood Urgently For A Patient?</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                Official Clinical Emergency Protocol
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                JEEVA is an auxiliary community directory. If a hospitalized patient requires immediate blood transfusion, 
                do not delay treatment by relying exclusively on web portals. Always coordinate with treating clinical 
                teams and national emergency helplines.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
              <Link
                to="/requests"
                className="w-full sm:w-auto text-center px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-jeeva-800 hover:bg-jeeva-900 rounded-xl shadow-xs transition-colors"
              >
                Post Emergency Blood Request
              </Link>
              <a
                href="tel:112"
                className="w-full sm:w-auto text-center inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-rose-950 bg-rose-200/80 hover:bg-rose-300 rounded-xl transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                Emergency Helpline: 112
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
