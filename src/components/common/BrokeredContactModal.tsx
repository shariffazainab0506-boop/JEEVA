import React, { useState } from 'react';
import { X, ShieldCheck, Send, AlertCircle, CheckCircle } from 'lucide-react';
import { brokeredContactSchema, type BrokeredContactFormData } from '@/lib/schemas';
import { submitBrokeredContact } from '@/lib/supabase';
import type { PublicDonorDirectoryItem } from '@/types';

interface BrokeredContactModalProps {
  donor: PublicDonorDirectoryItem | null;
  onClose: () => void;
}

export const BrokeredContactModal: React.FC<BrokeredContactModalProps> = ({ donor, onClose }) => {
  const [formData, setFormData] = useState<BrokeredContactFormData>({
    anonymousDonorId: donor?.anonymous_donor_id || '',
    requesterName: '',
    requesterPhone: '',
    requesterHospital: '',
    urgencyLevel: 'urgent',
    message: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  if (!donor) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setServerError(null);

    const validation = brokeredContactSchema.safeParse({
      ...formData,
      anonymousDonorId: donor.anonymous_donor_id,
    });

    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0].toString()] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    try {
      const res = await submitBrokeredContact(validation.data);
      setSuccessMessage(res.message);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to submit contact request.';
      setServerError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="font-semibold text-base">Request Brokered Contact</h3>
              <p className="text-xs text-slate-300">
                Donor: <span className="font-mono text-emerald-300 font-bold">{donor.anonymous_donor_id}</span> ({donor.blood_group})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {successMessage ? (
            <div className="text-center py-6">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 mb-4">
                <CheckCircle className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-slate-900 mb-2">Request Forwarded Securely</h4>
              <p className="text-sm text-slate-600 mb-6">{successMessage}</p>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500 mb-6 text-left">
                <strong>Privacy Protocol:</strong> In accordance with JEEVA privacy policy, the voluntary donor will receive an emergency dispatch notification with your clinical facility details. If they are available and fit to donate, they will initiate contact or attend the designated facility.
              </div>
              <button
                onClick={onClose}
                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-xl text-sm transition-colors"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Privacy Notice Banner */}
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900">
                <strong>Privacy Protection:</strong> JEEVA does not reveal personal phone numbers or names of donors. Your emergency request details will be brokered securely to the donor.
              </div>

              {serverError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{serverError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                  Requester Full Name *
                </label>
                <input
                  type="text"
                  value={formData.requesterName}
                  onChange={(e) => setFormData({ ...formData, requesterName: e.target.value })}
                  placeholder="e.g. Dr. Rajesh Sharma / Blood Bank Officer"
                  className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl focus:border-jeeva-600"
                />
                {errors.requesterName && (
                  <p className="text-xs text-rose-600 mt-1">{errors.requesterName}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                    Requester Phone *
                  </label>
                  <input
                    type="tel"
                    value={formData.requesterPhone}
                    onChange={(e) => setFormData({ ...formData, requesterPhone: e.target.value })}
                    placeholder="10-digit mobile"
                    className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl focus:border-jeeva-600"
                  />
                  {errors.requesterPhone && (
                    <p className="text-xs text-rose-600 mt-1">{errors.requesterPhone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                    Urgency Level *
                  </label>
                  <select
                    value={formData.urgencyLevel}
                    onChange={(e) => setFormData({ ...formData, urgencyLevel: e.target.value as any })}
                    className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl focus:border-jeeva-600"
                  >
                    <option value="routine">Routine</option>
                    <option value="urgent">Urgent (Within 12h)</option>
                    <option value="critical_emergency">Critical Emergency (Immediate)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                  Hospital / Clinical Facility &amp; Location *
                </label>
                <input
                  type="text"
                  value={formData.requesterHospital}
                  onChange={(e) => setFormData({ ...formData, requesterHospital: e.target.value })}
                  placeholder="e.g. City General Hospital, District Ward 4"
                  className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl focus:border-jeeva-600"
                />
                {errors.requesterHospital && (
                  <p className="text-xs text-rose-600 mt-1">{errors.requesterHospital}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                  Clinical Context / Note (Optional)
                </label>
                <textarea
                  rows={2}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="e.g. Scheduled cardiac surgery; units needed by morning"
                  className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl focus:border-jeeva-600"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-jeeva-700 hover:bg-jeeva-800 disabled:opacity-60 rounded-xl shadow-sm transition-colors"
                >
                  <Send className="w-4 h-4" />
                  {loading ? 'Transmitting Request...' : 'Transmit Request'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
