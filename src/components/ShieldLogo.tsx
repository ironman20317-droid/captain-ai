import React from 'react';

interface ShieldLogoProps {
  className?: string;
  size?: number;
  withGlow?: boolean;
}

export const ShieldLogo: React.FC<ShieldLogoProps> = ({ 
  className = '', 
  size = 32, 
  withGlow = false 
}) => {
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {withGlow && (
        <div 
          className="absolute inset-0 rounded-full bg-cyan-500/20 blur-md pointer-events-none"
          style={{ width: size * 1.2, height: size * 1.2 }}
        />
      )}
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 shrink-0"
      >
        <defs>
          <linearGradient id="shield_grad_outer" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0284c7" />
            <stop offset="0.5" stopColor="#0369a1" />
            <stop offset="1" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id="shield_grad_inner" x1="12" y1="10" x2="36" y2="38" gradientUnits="userSpaceOnUse">
            <stop stopColor="#06b6d4" />
            <stop offset="0.7" stopColor="#0284c7" />
            <stop offset="1" stopColor="#075985" />
          </linearGradient>
          <linearGradient id="star_grad" x1="24" y1="16" x2="24" y2="32" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffffff" />
            <stop offset="1" stopColor="#bae6fd" />
          </linearGradient>
        </defs>

        {/* Outer Shield Shell */}
        <path
          d="M24 4L8 10V22C8 32.5 14.8 42.1 24 45C33.2 42.1 40 32.5 40 22V10L24 4Z"
          fill="url(#shield_grad_outer)"
          stroke="#38bdf8"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Inner Geometric Shield Core */}
        <path
          d="M24 8L12 12.8V21.6C12 29.8 17.1 37.3 24 39.8C30.9 37.3 36 29.8 36 21.6V12.8L24 8Z"
          fill="url(#shield_grad_inner)"
          fillOpacity="0.45"
          stroke="#06b6d4"
          strokeWidth="1"
          strokeLinejoin="round"
        />

        {/* Protective Guardian Star Emblem */}
        <path
          d="M24 14L26.3 21.1H33.8L27.7 25.5L30 32.6L24 28.2L18 32.6L20.3 25.5L14.2 21.1H21.7L24 14Z"
          fill="url(#star_grad)"
          filter="drop-shadow(0px 0px 4px rgba(6, 182, 212, 0.6))"
        />

        {/* Central Precision Point */}
        <circle cx="24" cy="24.5" r="1.8" fill="#0284c7" />
      </svg>
    </div>
  );
};
