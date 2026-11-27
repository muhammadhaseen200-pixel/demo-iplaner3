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
          <linearGradient id="iplanetRingGrad" x1="2" y1="6" x2="34" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#A1A1AA" />
            <stop offset="100%" stopColor="#3F3F46" />
          </linearGradient>
          <radialGradient id="iplanetSphereGrad" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="38%" stopColor="#A1A1AA" />
            <stop offset="82%" stopColor="#18181B" />
            <stop offset="100%" stopColor="#09090B" />
          </radialGradient>
        </defs>
        {/* Outer precision orbital frame */}
        <circle cx="18" cy="18" r="16.25" stroke="url(#iplanetRingGrad)" strokeWidth="0.9" strokeOpacity="0.45" />
        {/* Sculpted planetary core */}
        <circle cx="18" cy="18" r="8.4" fill="url(#iplanetSphereGrad)" />
        {/* Tilted orbital ellipse */}
        <ellipse
          cx="18"
          cy="18"
          rx="15"
          ry="5.1"
          transform="rotate(-24 18 18)"
          stroke="url(#iplanetRingGrad)"
          strokeWidth="1.25"
        />
        {/* Specular highlight node */}
        <circle cx="29.4" cy="12.9" r="1.4" fill="#F5F5F7" />
      </svg>

      <span className="inline-flex items-baseline font-[family-name:var(--font-display)] tracking-[0.22em] text-white">
        <span className="text-[0.95em] font-light text-zinc-400 mr-[0.04em]">i</span>
        <span className="font-semibold tracking-[0.24em] text-silver-gradient">PLANET</span>
      </span>
    </span>
  );
};
