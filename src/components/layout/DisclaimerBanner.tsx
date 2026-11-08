import React, { useState } from 'react';
import { X, ShieldAlert } from 'lucide-react';

export const DisclaimerBanner: React.FC = () => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-amber-50/90 border-b border-amber-200/70 text-amber-950 text-xs px-4 py-2 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100/90 text-amber-900 font-semibold text-[11px] border border-amber-300/60 uppercase tracking-wider flex-shrink-0">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-700" />
            Notice
          </span>
          <p className="text-xs text-amber-900/90 truncate sm:overflow-visible sm:whitespace-normal">
            <span className="font-bold text-amber-950 mr-1.5">
              Service Limitations &amp; Emergency Notice:
            </span>
            <span>
              JEEVA is an independent coordination platform. <strong>No hospital is currently affiliated</strong>. 
              We do not provide emergency dispatch. For acute medical emergencies, immediately dial the{' '}
              <a href="tel:112" className="font-bold text-amber-950 underline underline-offset-2 hover:text-rose-900">
                National Emergency Helpline (112)
              </a>{' '}
              or visit the nearest licensed hospital.
            </span>
          </p>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="text-amber-800 hover:text-amber-950 p-1 rounded-md hover:bg-amber-100/80 transition-colors flex-shrink-0"
          aria-label="Dismiss disclaimer banner"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
