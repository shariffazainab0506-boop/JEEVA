import React from 'react';
import { Link } from 'react-router-dom';
import { Droplet, Shield, PhoneCall, AlertTriangle } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 text-sm">
      {/* Top Banner: Emergency Notice */}
      <div className="bg-rose-950/80 border-b border-rose-900/60 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-rose-200 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span>
              <strong>Life-Threatening Emergency?</strong> Call Emergency Response Services directly.
            </span>
          </div>
          <div className="flex items-center gap-4 font-semibold">
            <span className="flex items-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5" /> National Helpline: 112
            </span>
            <span className="flex items-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5" /> Ambulance: 108
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Column 1: Brand & Statement */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-rose-900/40 border border-rose-700/50 flex items-center justify-center">
                <Droplet className="w-5 h-5 text-rose-400 fill-rose-400" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">JEEVA</span>
            </div>
            <p className="text-xs text-rose-400 font-medium uppercase tracking-wider">
              Every Drop. Every Life.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              An independent voluntary blood donor registry and availability coordination portal. 
              The platform is not owned or operated by any single hospital.
            </p>
            <div className="pt-2 text-[11px] text-amber-300/90 bg-amber-950/30 border border-amber-900/50 p-2.5 rounded-lg">
              <strong>Current Status:</strong> No hospital is currently affiliated. Registrations are securely held in the JEEVA database and not dispatched to hospitals.
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
              Platform Services
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/donors" className="hover:text-white transition-colors">
                  Public Anonymous Directory
                </Link>
              </li>
              <li>
                <Link to="/availability" className="hover:text-white transition-colors">
                  Blood Stock Availability
                </Link>
              </li>
              <li>
                <Link to="/requests" className="hover:text-white transition-colors">
                  Emergency Blood Requests
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  Voluntary Donor Registration
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Governance & Privacy */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
              Privacy &amp; Governance
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy &amp; Consent
                </Link>
              </li>
              <li>
                <Link to="/privacy#medical-disclaimer" className="hover:text-white transition-colors">
                  Medical Limitations Disclaimer
                </Link>
              </li>
              <li>
                <Link to="/privacy#rights" className="hover:text-white transition-colors">
                  Right to Correction &amp; Erasure
                </Link>
              </li>
              <li>
                <Link to="/privacy#hospital-integration" className="hover:text-white transition-colors">
                  Hospital Onboarding Framework
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Verification */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
              Security &amp; Support
            </h4>
            <p className="text-xs text-slate-400 mb-2">
              Technical inquiries, consent withdrawals, or privacy officer contact:
            </p>
            <div className="text-xs text-slate-300 bg-slate-800/80 p-2.5 rounded border border-slate-700 space-y-1">
              <span className="inline-block px-1.5 py-0.5 text-[10px] font-semibold bg-amber-900/50 text-amber-300 rounded border border-amber-800/60 uppercase tracking-wider">
                Support Channel Pending
              </span>
              <p className="text-[11px] text-slate-400 leading-tight">
                Official contact desk will be configured upon public production launch.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs text-emerald-400">
              <Shield className="w-4 h-4 flex-shrink-0" />
              <span>Row Level Security (RLS) Enforced</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} JEEVA Portal. Built for educational and voluntary public health coordination.</p>
          <div className="flex items-center gap-6">
            <span className="text-slate-400">
              No hospital affiliation currently claimed.
            </span>
            <Link to="/privacy" className="hover:text-slate-300 transition-colors">
              Terms &amp; Consent
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
