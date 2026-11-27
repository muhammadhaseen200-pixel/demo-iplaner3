import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-3 select-none whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width={compact ? 26 : 30}
        height={compact ? 26 : 30}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="transition-transform duration-300"
      >
        <defs>
          <linearGradient id="phoneStoreFrameGrad" x1="6" y1="3" x2="30" y2="33" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#A1A1AA" />
            <stop offset="100%" stopColor="#3F3F46" />
          </linearGradient>
          <radialGradient id="phoneStoreLensGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#A1A1AA" />
            <stop offset="100%" stopColor="#18181B" />
          </radialGradient>
        </defs>
        {/* Outer architectural bezel */}
        <rect
          x="8.5"
          y="3.5"
          width="19"
          height="29"
          rx="4.2"
          stroke="url(#phoneStoreFrameGrad)"
          strokeWidth="1.35"
        />
        {/* Dynamic aperture pill */}
        <rect x="14.5" y="6.8" width="7" height="1.7" rx="0.85" fill="#E4E4E7" fillOpacity="0.85" />
        {/* Precision focal core */}
        <circle cx="18" cy="18.5" r="4.2" stroke="url(#phoneStoreFrameGrad)" strokeWidth="1.1" strokeOpacity="0.7" />
        <circle cx="18" cy="18.5" r="1.9" fill="url(#phoneStoreLensGrad)" />
      </svg>

      <span className="inline-flex items-baseline font-[family-name:var(--font-display)] tracking-[0.2em] text-white">
        <span className="font-light text-zinc-400 mr-[0.28em]">PHONE</span>
        <span className="font-semibold tracking-[0.22em] text-silver-gradient">STORE</span>
      </span>
    </span>
  );
};
