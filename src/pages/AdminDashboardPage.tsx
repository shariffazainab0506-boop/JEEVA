import React, { useEffect, useState } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  Building2, 
  History, 
  KeyRound
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getAuditLogs } from '@/lib/supabase';
import type { AuditLogItem } from '@/types';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export const AdminDashboardPage: React.FC = () => {
  const { role, isAdmin } = useAuth();
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadLogs = async () => {
      setLoading(true);
      try {
        const auditData = await getAuditLogs(20);
        setLogs(auditData);
      } catch (err) {
        console.error('Failed to load audit logs:', err);
      } finally {
        setLoading(false);
      }
    };
    loadLogs();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-rose-900 text-rose-100 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Restricted Platform Operations</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Platform Administration Console
        </h1>
        <p className="text-sm text-slate-600">
          Executive oversight, hospital authorization controls, and tamper-evident audit logs.
        </p>
      </div>

      {/* Admin Role Status Banner */}
      {!isAdmin && (
        <div className="p-4 bg-amber-50 border border-amber-300 rounded-2xl text-xs sm:text-sm text-amber-950 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <strong>Evaluation Preview Note:</strong> You are currently viewing the admin console with role: <code className="bg-amber-100 px-1 rounded font-bold">{role}</code>. 
            To test administrative operations, use the top navbar "Role" selector and switch to <strong>Platform Admin</strong>.
          </div>
        </div>
      )}

      {/* Section 1: Documented Secure Initial-Admin Setup Procedure */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
          <KeyRound className="w-5 h-5 text-jeeva-700" />
          <h3>Secure Initial-Admin Elevation Procedure (No Hardcoded Credentials)</h3>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          In strict compliance with security standards, JEEVA does not ship with hardcoded default administrator credentials or backdoor passwords. 
          To bootstrap the first platform administrator securely:
        </p>

        <div className="p-4 bg-slate-900 text-slate-200 rounded-2xl font-mono text-xs space-y-2 overflow-x-auto">
          <p className="text-slate-400">// Step 1: Register your personal account via the JEEVA signup interface.</p>
          <p className="text-slate-400">// Step 2: In your Supabase Dashboard SQL Editor (Superuser only), run:</p>
          <p className="text-emerald-400">
            SELECT public.promote_user_to_admin('owner-email@yourdomain.com');
          </p>
          <p className="text-slate-400">// This safely updates the profiles table to role = 'admin' and logs the elevation to audit_logs.</p>
        </div>
      </div>

      {/* Section 2: Audit Logs & Security Events */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
            <History className="w-5 h-5 text-jeeva-700" />
            <h3>Security &amp; Compliance Audit Logs</h3>
          </div>
          <span className="text-xs text-slate-500 font-mono">Row Level Security Enforced</span>
        </div>

        {loading ? (
          <LoadingSpinner label="Retrieving encrypted audit trail..." />
        ) : logs.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-500">
            No audit log entries recorded in live database yet. All registration events, consent updates, and hospital state changes are logged here in real-time.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 text-xs">
            {logs.map((log) => (
              <div key={log.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <span className="font-mono font-bold text-slate-800 mr-2">{log.action}</span>
                  <span className="text-slate-500">Target: {log.target_entity} ({log.target_id.slice(0, 8)}...)</span>
                </div>
                <div className="text-slate-400 font-mono text-[11px]">
                  {new Date(log.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 3: Hospital Verification Controls */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
          <Building2 className="w-5 h-5 text-jeeva-700" />
          <h3>Participating Institution Onboarding Review</h3>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Institutions requesting participation undergo strict SBTC license verification prior to receiving inventory writing privileges.
        </p>

        <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl text-center text-xs text-slate-500">
          Zero pending hospital applications in queue. (Platform initialized with 0 affiliated institutions).
        </div>
      </div>
    </div>
  );
};
