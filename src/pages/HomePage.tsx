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
} from 'lucide-react';

export const HomePage: React.FC = () => {
  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-rose-50/30 to-white pt-12 pb-16 sm:pt-20 sm:pb-24 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            {/* Tagline Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-100 text-jeeva-900 text-xs sm:text-sm font-semibold border border-rose-200 shadow-xs">
              <Droplet className="w-4 h-4 text-jeeva-700 fill-jeeva-700" />
              <span>Every Drop. Every Life.</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Community Blood Registry &amp; Availability Coordination
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
              JEEVA connects voluntary blood donors, people searching for compatible blood, and future 
              accredited hospitals on a neutral, privacy-first healthcare portal.
            </p>

            {/* Crucial Status Box */}
            <div className="p-4 bg-amber-50/90 border border-amber-200/90 rounded-2xl text-left max-w-2xl mx-auto text-xs sm:text-sm text-amber-950 shadow-xs">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-amber-950">Important Current Status &amp; Limitations</p>
                  <p className="text-amber-900 leading-normal">
                    <strong>No hospital is currently affiliated with JEEVA.</strong> We do not display unverified or fabricated blood stocks. 
                    Donor registrations are stored securely in the JEEVA database and are not sent to any hospital. 
                    This portal is an auxiliary voluntary directory, not an emergency dispatch service.
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-jeeva-700 hover:bg-jeeva-800 active:bg-jeeva-900 rounded-xl shadow-md hover:shadow-lg transition-all"
              >
                <HeartHandshake className="w-5 h-5" />
                Register as Voluntary Donor
              </Link>
              <Link
                to="/donors"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl shadow-xs transition-colors"
              >
                <Search className="w-5 h-5 text-slate-500" />
                Search Donor Directory
              </Link>
              <Link
                to="/availability"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl shadow-xs transition-colors"
              >
                <Building2 className="w-5 h-5 text-slate-500" />
                Blood Availability Status
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Distinct Tiers Explanation Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-jeeva-700 uppercase tracking-widest">
            Healthcare Integrity
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Understanding Availability Tiers
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            In healthcare, donor registration is never equivalent to verified stock on a shelf. JEEVA rigorously separates these 4 concepts:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Tier 1 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden flex flex-col justify-between">
            <div className="w-2 h-full bg-slate-400 absolute left-0 top-0" />
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tier 1</span>
              <h3 className="text-base font-bold text-slate-900 mt-1 mb-2">Registered Donor</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                A voluntary citizen who has completed registration on JEEVA with self-reported basic demographics and blood group.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
              <CheckCircle2 className="w-4 h-4 text-slate-400" />
              <span>Record held in JEEVA DB</span>
            </div>
          </div>

          {/* Tier 2 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden flex flex-col justify-between">
            <div className="w-2 h-full bg-blue-500 absolute left-0 top-0" />
            <div>
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Tier 2</span>
              <h3 className="text-base font-bold text-slate-900 mt-1 mb-2">Consented to Contact</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                A registered donor who explicitly granted consent to be listed in the anonymous directory and receive emergency dispatch requests.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-blue-600">
              <ShieldCheck className="w-4 h-4" />
              <span>Brokered Contact Pathway</span>
            </div>
          </div>

          {/* Tier 3 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden flex flex-col justify-between">
            <div className="w-2 h-full bg-amber-500 absolute left-0 top-0" />
            <div>
              <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">Tier 3</span>
              <h3 className="text-base font-bold text-slate-900 mt-1 mb-2">Medically Assessed Donor</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Clinical screening performed exclusively by qualified medical officers at blood donation time (hemoglobin, BP, health checks).
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-amber-700">
              <FileCheck2 className="w-4 h-4" />
              <span>Clinical Staff Evaluation</span>
            </div>
          </div>

          {/* Tier 4 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden flex flex-col justify-between">
            <div className="w-2 h-full bg-rose-600 absolute left-0 top-0" />
            <div>
              <span className="text-xs font-bold text-rose-600 uppercase tracking-wider">Tier 4</span>
              <h3 className="text-base font-bold text-slate-900 mt-1 mb-2">Verified Blood Units</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Actual tested, processed blood component units stored in licensed blood bank storage with verified timestamps.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-rose-700">
              <Building2 className="w-4 h-4" />
              <span>Licensed Blood Bank Stock</span>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy-First Principles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-950 text-emerald-300 text-xs font-semibold border border-emerald-800">
                <Lock className="w-3.5 h-3.5" />
                <span>Zero PII Leakage Architecture</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Public Directory Privacy by Design
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Unlike informal groups and social media lists where names and phone numbers are broadcast publicly, 
                JEEVA strictly shields donor identities. Public users view only anonymous identifiers (e.g., <code className="text-emerald-400">JEV-D-8A39B2</code>), 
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

            <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700/80 space-y-4">
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
                Public Anonymous Card Preview
              </h3>
              <div className="bg-white text-slate-900 p-4 rounded-xl shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-500">ID: JEV-D-7K4M92</span>
                  <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-rose-100 text-rose-800">
                    O+ Positive
                  </span>
                </div>
                <div className="text-xs text-slate-600 space-y-1">
                  <p><strong>Location:</strong> District Central, State</p>
                  <p><strong>Donation Interval:</strong> 3 to 6 months ago</p>
                  <p className="text-[11px] text-amber-700 bg-amber-50 p-1.5 rounded">
                    Status: Registered donor; eligibility and current availability not verified.
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-emerald-700 font-medium">Contact: Brokered via JEEVA</span>
                  <span className="text-slate-400 text-[11px]">Phone/Email: Masked</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 italic">
                * Sample structure showing strict data allowlist implemented through database view.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Emergency Guidance Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-rose-50 border border-rose-200 rounded-3xl p-6 sm:p-10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
                <AlertOctagon className="w-5 h-5 text-rose-700" />
                <span>Need Blood Urgently For A Patient?</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                Official Clinical Emergency Protocol
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                JEEVA is an auxiliary community platform. If a hospitalized patient requires immediate blood transfusion, 
                do not delay treatment by relying exclusively on web portals. Always coordinate with treating medical 
                staff and official government blood transfusion facilities.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
              <Link
                to="/requests"
                className="w-full sm:w-auto text-center px-5 py-2.5 text-sm font-semibold text-white bg-jeeva-700 hover:bg-jeeva-800 rounded-xl shadow-xs transition-colors"
              >
                Post Emergency Blood Request
              </Link>
              <a
                href="tel:112"
                className="w-full sm:w-auto text-center inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-rose-950 bg-rose-200 hover:bg-rose-300 rounded-xl transition-colors"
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
