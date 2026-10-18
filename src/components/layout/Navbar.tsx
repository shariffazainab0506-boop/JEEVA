import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Droplet, 
  Menu, 
  X, 
  User as UserIcon, 
  LogOut, 
  ShieldCheck, 
  Building2, 
  HeartHandshake
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import type { UserRole } from '@/types';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, profile, role, isAdmin, isStaff, signOut, setDemoRole } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-[4.25rem]">
          {/* Logo & Tagline */}
          <Link to="/" className="flex items-center gap-3 group focus-visible:ring-jeeva-800 rounded-xl transition-transform active:scale-[0.98]">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-50 to-rose-100 flex items-center justify-center border border-rose-200/80 group-hover:border-rose-300 group-hover:shadow-xs transition-all">
              <Droplet className="w-5 h-5 text-jeeva-800 fill-jeeva-800 transition-transform group-hover:scale-110" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-slate-900 group-hover:text-jeeva-900 transition-colors">
                JEEVA
              </span>
              <span className="block text-[10px] font-semibold text-rose-800/80 uppercase tracking-widest -mt-0.5">
                Every Drop. Every Life.
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-1.5" aria-label="Main Navigation">
            <Link
              to="/"
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all ${
                isActive('/') 
                  ? 'text-jeeva-900 bg-rose-50/90 shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              Home
            </Link>
            <Link
              to="/donors"
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all ${
                isActive('/donors') 
                  ? 'text-jeeva-900 bg-rose-50/90 shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              Donor Directory
            </Link>
            <Link
              to="/availability"
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all ${
                isActive('/availability') 
                  ? 'text-jeeva-900 bg-rose-50/90 shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              Blood Availability
            </Link>
            <Link
              to="/requests"
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all ${
                isActive('/requests') 
                  ? 'text-jeeva-900 bg-rose-50/90 shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              Emergency Requests
            </Link>
            <Link
              to="/privacy"
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all ${
                isActive('/privacy') 
                  ? 'text-jeeva-900 bg-rose-50/90 shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              Privacy &amp; Policy
            </Link>
          </nav>

          {/* Action Buttons & Profile */}
          <div className="hidden md:flex items-center gap-3">
            {/* Quick Demo Role Switcher for Viva & College Evaluation */}
            <div className="flex items-center bg-stone-100/90 hover:bg-stone-200/80 px-2.5 py-1.5 rounded-xl text-xs text-slate-700 border border-stone-200/80 shadow-2xs transition-colors">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mr-1.5">Role:</span>
              <select
                value={role}
                onChange={(e) => setDemoRole(e.target.value as UserRole)}
                className="bg-transparent border-0 text-xs font-bold text-jeeva-900 focus:ring-0 cursor-pointer pr-1"
                aria-label="Evaluation mode role switch"
              >
                <option value="visitor">Visitor</option>
                <option value="donor">Donor</option>
                <option value="hospital_staff">Staff (Future)</option>
                <option value="admin">Platform Admin</option>
              </select>
            </div>

            {user ? (
              <div className="flex items-center gap-2">
                {isStaff && (
                  <Link
                    to="/hospital-dashboard"
                    className="p-2 text-slate-600 hover:text-jeeva-800 hover:bg-rose-50 rounded-xl transition-colors"
                    title="Hospital Dashboard"
                  >
                    <Building2 className="w-4 h-4" />
                  </Link>
                )}
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="p-2 text-slate-600 hover:text-jeeva-800 hover:bg-rose-50 rounded-xl transition-colors"
                    title="Platform Admin"
                  >
                    <ShieldCheck className="w-4 h-4" />
                  </Link>
                )}
                <Link
                  to="/dashboard"
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors border border-stone-200/70"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span className="max-w-[100px] truncate">{profile?.full_name || 'My Profile'}</span>
                </Link>
                <button
                  onClick={() => signOut()}
                  className="p-2 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-stone-100 rounded-xl transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-jeeva-800 hover:bg-jeeva-900 active:bg-jeeva-950 rounded-xl shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
                >
                  <HeartHandshake className="w-3.5 h-3.5" />
                  Register as Donor
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3">
          <nav className="flex flex-col space-y-1">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Home
            </Link>
            <Link
              to="/donors"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Donor Directory
            </Link>
            <Link
              to="/availability"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Blood Availability
            </Link>
            <Link
              to="/requests"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Emergency Requests
            </Link>
            <Link
              to="/privacy"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Privacy &amp; Policy
            </Link>
          </nav>

          <div className="pt-3 border-t border-slate-200">
            {/* Mobile Role Switcher */}
            <div className="flex items-center justify-between py-2 text-xs text-slate-600">
              <span className="font-medium">Evaluation Role:</span>
              <select
                value={role}
                onChange={(e) => setDemoRole(e.target.value as UserRole)}
                className="bg-slate-100 border border-slate-200 rounded px-2 py-1 text-xs font-semibold text-jeeva-900"
              >
                <option value="visitor">Visitor</option>
                <option value="donor">Donor</option>
                <option value="hospital_staff">Staff (Future)</option>
                <option value="admin">Platform Admin</option>
              </select>
            </div>

            <div className="mt-3 flex flex-col gap-2">
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 px-4 rounded-xl bg-jeeva-800 text-white font-semibold text-xs hover:bg-jeeva-900 shadow-xs"
              >
                Register as Voluntary Donor
              </Link>
              {user ? (
                <div className="flex flex-col gap-1">
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2 px-4 rounded-xl bg-stone-100 text-slate-800 font-semibold text-xs"
                  >
                    My Dashboard
                  </Link>
                  <button
                    onClick={() => {
                      signOut();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full text-center py-2 px-4 rounded-xl text-rose-700 font-semibold text-xs hover:bg-rose-50"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2 px-4 rounded-xl border border-stone-300 text-slate-700 font-semibold text-xs hover:bg-stone-50"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
