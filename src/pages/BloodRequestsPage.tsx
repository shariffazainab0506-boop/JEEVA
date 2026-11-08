import React, { useEffect, useState } from 'react';
import { 
  AlertCircle, 
  Plus, 
  MapPin, 
  Building2, 
  Filter, 
  CheckCircle2, 
  X,
  Droplet,
  Send,
  PhoneCall
} from 'lucide-react';
import { getBloodRequests, createBloodRequest } from '@/lib/supabase';
import type { BloodRequest, ValidBloodGroup, RequestUrgency } from '@/types';
import { bloodRequestSchema, type BloodRequestFormData, VALID_DONOR_BLOOD_GROUPS, BLOOD_COMPONENTS } from '@/lib/schemas';
import { useAuth } from '@/context/AuthContext';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';

export const BloodRequestsPage: React.FC = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [bloodGroupFilter, setBloodGroupFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // New Request Form State
  const [formData, setFormData] = useState<BloodRequestFormData>({
    hospitalName: '',
    hospitalState: '',
    hospitalDistrict: '',
    bloodGroup: 'O+',
    bloodComponent: 'Whole Blood',
    unitsNeeded: 1,
    urgency: 'urgent',
    contactPerson: '',
    contactPhone: '',
    patientIdentifier: '',
    reason: '',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [creationSuccess, setCreationSuccess] = useState<string | null>(null);

  const loadRequests = async () => {
    setLoading(true);
    try {
      const data = await getBloodRequests({
        bloodGroup: bloodGroupFilter,
        status: statusFilter,
      });
      setRequests(data);
    } catch (err) {
      console.error('Failed to load blood requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [bloodGroupFilter, statusFilter]);

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});
    setCreationSuccess(null);

    const validation = bloodRequestSchema.safeParse(formData);
    if (!validation.success) {
      const errors: Record<string, string> = {};
      validation.error.errors.forEach((err) => {
        if (err.path[0]) {
          errors[err.path[0].toString()] = err.message;
        }
      });
      setFormErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await createBloodRequest(validation.data, user?.id);
      setCreationSuccess(res.requestNumber);
      // Reset form
      setFormData({
        hospitalName: '',
        hospitalState: '',
        hospitalDistrict: '',
        bloodGroup: 'O+',
        bloodComponent: 'Whole Blood',
        unitsNeeded: 1,
        urgency: 'urgent',
        contactPerson: '',
        contactPhone: '',
        patientIdentifier: '',
        reason: '',
      });
      loadRequests();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  const getUrgencyBadge = (urgency: RequestUrgency) => {
    switch (urgency) {
      case 'critical_emergency':
        return (
          <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-red-100 text-red-800 border border-red-200 animate-pulse">
            Critical Emergency
          </span>
        );
      case 'urgent':
        return (
          <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-amber-100 text-amber-800 border border-amber-200">
            Urgent (Within 12h)
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-slate-100 text-slate-700">
            Routine
          </span>
        );
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'open':
        return <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded text-xs">Open / Active</span>;
      case 'matched':
        return <span className="text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded text-xs">Donor Matched</span>;
      case 'in_progress':
        return <span className="text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded text-xs">In Progress</span>;
      case 'fulfilled':
        return <span className="text-purple-700 font-semibold bg-purple-50 px-2 py-0.5 rounded text-xs">Fulfilled</span>;
      default:
        return <span className="text-slate-500 bg-slate-100 px-2 py-0.5 rounded text-xs">{status}</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-rose-50 text-jeeva-800 text-xs font-semibold border border-rose-200">
            <Droplet className="w-3.5 h-3.5 text-jeeva-700" />
            <span>Emergency Blood Coordination Portal</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Emergency Blood Requests
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Live public requests for blood components submitted by hospital coordinators, attendants, or verified clinicians.
          </p>
        </div>

        <button
          onClick={() => {
            setCreationSuccess(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-jeeva-700 hover:bg-jeeva-800 text-white font-semibold text-sm rounded-xl shadow-sm transition-colors flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          Post Blood Request
        </button>
      </div>

      {/* Auxiliary Warning Banner */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs sm:text-sm text-amber-950 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <strong>Auxiliary Coordination Protocol:</strong> JEEVA does not replace official hospital blood bank orders or emergency sirens. In immediate life-threatening hemorrhage, immediately alert the hospital blood transfusion team and National Emergency Helpline <strong>(112)</strong>.
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          <Filter className="w-4 h-4" />
          <span>Filter Requests:</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={bloodGroupFilter}
            onChange={(e) => setBloodGroupFilter(e.target.value)}
            className="text-xs px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
          >
            <option value="ALL">All Blood Groups</option>
            {VALID_DONOR_BLOOD_GROUPS.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
          >
            <option value="ALL">All Statuses</option>
            <option value="open">Open</option>
            <option value="matched">Matched</option>
            <option value="in_progress">In Progress</option>
            <option value="fulfilled">Fulfilled</option>
          </select>
        </div>
      </div>

      {/* Requests List */}
      {loading ? (
        <LoadingSpinner label="Loading emergency requests..." />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={Droplet}
          title="No Open Blood Requests"
          description="There are currently no open emergency blood requests matching the selected filter criteria."
          actionText="Create Blood Request"
          onAction={() => setIsModalOpen(true)}
          badge="Requests Empty State"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {requests.map((req) => (
            <div
              key={req.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4 hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                    {req.request_number}
                  </span>
                  {getUrgencyBadge(req.urgency)}
                </div>

                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center font-black text-rose-800 text-lg">
                      {req.blood_group}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{req.blood_component}</h4>
                      <p className="text-xs text-slate-500 font-medium">Needed: <strong>{req.units_needed} units</strong></p>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span className="font-semibold text-slate-900 truncate">{req.hospital_name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span>{req.hospital_district}, {req.hospital_state}</span>
                  </div>
                  {req.reason && (
                    <p className="text-[11px] text-slate-500 italic mt-1 line-clamp-2">
                      "{req.reason}"
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>{getStatusBadge(req.status)}</div>
                <div className="text-[11px] text-slate-500 flex items-center gap-1 font-mono">
                  <PhoneCall className="w-3 h-3 text-slate-400" />
                  <span>{req.contact_phone}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Request Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between sticky top-0 z-10">
              <h3 className="font-bold text-base">Submit Emergency Blood Request</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {creationSuccess ? (
                <div className="text-center py-6 space-y-4">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-bold text-slate-900">Request Registered</h4>
                  <p className="text-xs text-slate-600">
                    Your emergency request tracking identifier is:
                  </p>
                  <p className="font-mono text-xl font-bold text-jeeva-900 bg-slate-100 p-2 rounded-xl inline-block">
                    {creationSuccess}
                  </p>
                  <button
                    onClick={() => {
                      setIsModalOpen(false);
                      setCreationSuccess(null);
                    }}
                    className="w-full py-2.5 bg-slate-900 text-white rounded-xl text-sm font-semibold"
                  >
                    View in Request Feed
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCreateRequest} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                      Hospital / Clinical Facility Name *
                    </label>
                    <input
                      type="text"
                      value={formData.hospitalName}
                      onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
                      placeholder="e.g. City General Medical Center"
                      className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl"
                    />
                    {formErrors.hospitalName && (
                      <p className="text-xs text-rose-600 mt-1">{formErrors.hospitalName}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                        State *
                      </label>
                      <input
                        type="text"
                        value={formData.hospitalState}
                        onChange={(e) => setFormData({ ...formData, hospitalState: e.target.value })}
                        placeholder="State"
                        className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl"
                      />
                      {formErrors.hospitalState && (
                        <p className="text-xs text-rose-600 mt-1">{formErrors.hospitalState}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                        District *
                      </label>
                      <input
                        type="text"
                        value={formData.hospitalDistrict}
                        onChange={(e) => setFormData({ ...formData, hospitalDistrict: e.target.value })}
                        placeholder="District"
                        className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl"
                      />
                      {formErrors.hospitalDistrict && (
                        <p className="text-xs text-rose-600 mt-1">{formErrors.hospitalDistrict}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                        Blood Group *
                      </label>
                      <select
                        value={formData.bloodGroup}
                        onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value as ValidBloodGroup })}
                        className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl"
                      >
                        {VALID_DONOR_BLOOD_GROUPS.map((bg) => (
                          <option key={bg} value={bg}>{bg}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                        Component *
                      </label>
                      <select
                        value={formData.bloodComponent}
                        onChange={(e) => setFormData({ ...formData, bloodComponent: e.target.value as any })}
                        className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl"
                      >
                        {BLOOD_COMPONENTS.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                        Units Needed *
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        value={formData.unitsNeeded}
                        onChange={(e) => setFormData({ ...formData, unitsNeeded: parseInt(e.target.value) || 1 })}
                        className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl"
                      />
                      {formErrors.unitsNeeded && (
                        <p className="text-xs text-rose-600 mt-1">{formErrors.unitsNeeded}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                        Urgency Level *
                      </label>
                      <select
                        value={formData.urgency}
                        onChange={(e) => setFormData({ ...formData, urgency: e.target.value as RequestUrgency })}
                        className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl"
                      >
                        <option value="routine">Routine</option>
                        <option value="urgent">Urgent (Within 12h)</option>
                        <option value="critical_emergency">Critical Emergency</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                        Contact Person *
                      </label>
                      <input
                        type="text"
                        value={formData.contactPerson}
                        onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                        placeholder="Coordinator name"
                        className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl"
                      />
                      {formErrors.contactPerson && (
                        <p className="text-xs text-rose-600 mt-1">{formErrors.contactPerson}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                        Contact Phone *
                      </label>
                      <input
                        type="tel"
                        value={formData.contactPhone}
                        onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                        placeholder="10-digit mobile"
                        className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl"
                      />
                      {formErrors.contactPhone && (
                        <p className="text-xs text-rose-600 mt-1">{formErrors.contactPhone}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                      Reason / Clinical Context (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={formData.reason || ''}
                      onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                      placeholder="e.g. ICU patient undergoing trauma transfusion"
                      className="w-full text-sm px-3.5 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>

                  <div className="pt-3 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-jeeva-700 hover:bg-jeeva-800 disabled:opacity-60 rounded-xl"
                    >
                      <Send className="w-4 h-4" />
                      {submitting ? 'Submitting...' : 'Submit Request'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
