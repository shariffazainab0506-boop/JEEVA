import React from 'react';

interface LoadingSpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  label = 'Loading secure records...',
  size = 'md',
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div
        className={`${sizeClasses[size]} border-jeeva-200 border-t-jeeva-700 rounded-full animate-spin mb-3`}
        role="status"
        aria-label="Loading"
      />
      {label && <p className="text-xs sm:text-sm text-slate-500 font-medium">{label}</p>}
    </div>
  );
};
