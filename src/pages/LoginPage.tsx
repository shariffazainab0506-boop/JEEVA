import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Droplet, Lock, Mail, AlertCircle, ArrowRight } from 'lucide-react';
import { supabase, isLiveSupabaseConfigured } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { setDemoRole } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    if (isLiveSupabaseConfigured) {
      try {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          setErrorMsg(error.message);
        } else {
          navigate('/dashboard');
        }
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : 'Login failed');
      } finally {
        setLoading(false);
      }
    } else {
      // In staging/preview mode, simulate donor sign in
      setTimeout(() => {
        setDemoRole('donor');
        setLoading(false);
        navigate('/dashboard');
      }, 500);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-md p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-rose-50 border border-rose-100 rounded-2xl flex items-center justify-center mx-auto text-jeeva-700">
            <Droplet className="w-6 h-6 fill-jeeva-700" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Sign in to JEEVA</h1>
          <p className="text-xs text-slate-500">
            Access your voluntary donor profile, consent settings, or institution dashboard
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full text-sm pl-10 pr-3 py-2.5 border border-slate-300 rounded-xl focus:border-jeeva-600"
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-sm pl-10 pr-3 py-2.5 border border-slate-300 rounded-xl focus:border-jeeva-600"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-jeeva-700 hover:bg-jeeva-800 disabled:opacity-60 text-white font-semibold text-sm rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Demo Fill For College Evaluator */}
        <div className="pt-4 border-t border-slate-100 text-center space-y-2">
          <p className="text-[11px] text-slate-400">
            Evaluating without a live database? Use the role selector in the top navbar or:
          </p>
          <div className="flex justify-center gap-2">
            <button
              onClick={() => {
                setDemoRole('donor');
                navigate('/dashboard');
              }}
              className="text-xs font-medium text-jeeva-700 hover:underline"
            >
              Demo as Donor
            </button>
            <span className="text-slate-300">•</span>
            <button
              onClick={() => {
                setDemoRole('admin');
                navigate('/admin');
              }}
              className="text-xs font-medium text-jeeva-700 hover:underline"
            >
              Demo as Admin
            </button>
          </div>
        </div>

        <div className="text-center text-xs text-slate-500">
          New voluntary donor?{' '}
          <Link to="/register" className="text-jeeva-700 font-semibold hover:underline">
            Register as Donor
          </Link>
        </div>
      </div>
    </div>
  );
};
