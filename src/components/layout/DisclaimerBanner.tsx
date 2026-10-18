import React, { useState } from 'react';
import { X, ShieldAlert } from 'lucide-react';

export const DisclaimerBanner: React.FC = () => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-900 text-xs sm:text-sm px-4 py-2.5">
      <div className="max-w-7xl mx-auto flex items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5 sm:mt-0" />
          <div>
            <span className="font-bold text-amber-950 uppercase tracking-wide mr-1.5">
              Service Limitations &amp; Emergency Notice:
            </span>
            <span>
              JEEVA is an independent coordination platform. <strong>No hospital is currently affiliated</strong>. 
              We do not provide emergency medical dispatch or live unverified stock. For life-threatening emergencies, 
              immediately dial <strong>112</strong> or visit the nearest licensed hospital.
            </span>
          </div>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="text-amber-700 hover:text-amber-950 p-1 rounded hover:bg-amber-100 transition-colors flex-shrink-0"
          aria-label="Dismiss disclaimer banner"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
