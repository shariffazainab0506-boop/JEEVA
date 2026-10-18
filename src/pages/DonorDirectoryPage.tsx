import React, { useEffect, useState } from 'react';
import { 
  Filter, 
  ShieldCheck, 
  Droplet, 
  MapPin, 
  Calendar, 
  MessageSquare, 
  Lock, 
  ChevronLeft, 
  ChevronRight
} from 'lucide-react';
import { getPublicDonorDirectory } from '@/lib/supabase';
import type { PublicDonorDirectoryItem, BloodGroup } from '@/types';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { BrokeredContactModal } from '@/components/common/BrokeredContactModal';

const BLOOD_GROUP_OPTIONS: (BloodGroup | 'ALL')[] = [
  'ALL',
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
];

export const DonorDirectoryPage: React.FC = () => {
  const [donors, setDonors] = useState<PublicDonorDirectoryItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedBloodGroup, setSelectedBloodGroup] = useState<string>('ALL');
  const [stateFilter, setStateFilter] = useState<string>('');
  const [districtFilter, setDistrictFilter] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedDonorForContact, setSelectedDonorForContact] = useState<PublicDonorDirectoryItem | null>(null);

  const pageSize = 9;

  const loadDonors = async () => {
    setLoading(true);
    try {
      const res = await getPublicDonorDirectory({
        bloodGroup: selectedBloodGroup,
        state: stateFilter,
        district: districtFilter,
        page: currentPage,
        pageSize,
      });
      setDonors(res.data);
      setTotalCount(res.total);
    } catch (err) {
      console.error('Failed to load donors:', err);
      setDonors([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDonors();
  }, [selectedBloodGroup, stateFilter, districtFilter, currentPage]);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Anonymous Public Allowlist Directory</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Voluntary Donor Directory
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Public directory displaying voluntary registered donors who have explicitly consented to be listed. 
          To protect donor privacy, names, exact dates, phone numbers, and health records are strictly excluded.
        </p>
      </div>

      {/* Strict Privacy Notice */}
      <div className="p-4 bg-slate-900 text-slate-300 rounded-2xl text-xs sm:text-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-slate-800">
        <div className="flex items-center gap-3">
          <Lock className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <div>
            <strong className="text-white">Protected Communication Protocol:</strong> Direct phone numbers and email addresses are never published. To reach a voluntary donor, click "Request Brokered Contact" to route an emergency dispatch request.
          </div>
        </div>
        <div className="text-[11px] font-mono bg-slate-800 text-emerald-300 px-3 py-1.5 rounded-lg border border-slate-700 flex-shrink-0">
          RLS View Enforced
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          <Filter className="w-4 h-4" />
          <span>Filter Donors</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Blood Group Filter */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Blood Group</label>
            <select
              value={selectedBloodGroup}
              onChange={(e) => {
                setSelectedBloodGroup(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
            >
              {BLOOD_GROUP_OPTIONS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg === 'ALL' ? 'All Blood Groups' : bg}
                </option>
              ))}
            </select>
          </div>

          {/* State Filter */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">State</label>
            <input
              type="text"
              placeholder="Filter by state..."
              value={stateFilter}
              onChange={(e) => {
                setStateFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
            />
          </div>

          {/* District Filter */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">District</label>
            <input
              type="text"
              placeholder="Filter by district..."
              value={districtFilter}
              onChange={(e) => {
                setDistrictFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
            />
          </div>
        </div>
      </div>

      {/* Directory Grid */}
      {loading ? (
        <LoadingSpinner label="Querying anonymous donor directory..." />
      ) : donors.length === 0 ? (
        <EmptyState
          icon={Droplet}
          title="No Matching Donors in Directory"
          description={
            totalCount === 0
              ? 'The public directory contains zero consented donor listings currently. In compliance with JEEVA integrity rules, no fake donor records are populated.'
              : 'No consented donors match the selected blood group and geographic filters.'
          }
          actionText="Register as First Voluntary Donor"
          onAction={() => (window.location.href = '/register')}
          badge="Empty Directory State"
        />
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing {donors.length} of {totalCount} consented voluntary donor listings
            </span>
            <span>Page {currentPage} of {totalPages}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {donors.map((item) => (
              <div
                key={item.anonymous_donor_id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded">
                      {item.anonymous_donor_id}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                      <Droplet className="w-3.5 h-3.5 fill-rose-700 text-rose-700" />
                      {item.blood_group}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs text-slate-600 mb-4">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <span className="truncate">
                        {item.city ? `${item.city}, ` : ''}{item.district}, {item.state}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <span>Last Donation: <strong>{item.broad_donation_interval}</strong></span>
                    </div>
                  </div>

                  <div className="p-2.5 bg-amber-50/80 border border-amber-200/80 rounded-xl text-[11px] text-amber-900 leading-snug mb-4">
                    <span className="font-semibold block mb-0.5">Status:</span>
                    {item.public_status}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="text-[11px] text-slate-400">
                    Contact: Masked
                  </div>
                  <button
                    onClick={() => setSelectedDonorForContact(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-jeeva-700 hover:bg-jeeva-800 rounded-lg shadow-xs transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Request Contact
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-medium text-slate-600 px-3">
                {currentPage} / {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Brokered Contact Modal */}
      {selectedDonorForContact && (
        <BrokeredContactModal
          donor={selectedDonorForContact}
          onClose={() => setSelectedDonorForContact(null)}
        />
      )}
    </div>
  );
};
