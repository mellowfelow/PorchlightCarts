import React from 'react';
import { SITE } from '@/lib/site';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

/**
 * Bespoke Porchlight Carts architectural lantern emblem + single-line display wordmark.
 */
export default function BrandLogo({
  variant = 'dark',
  size = 'md',
  showWordmark = true,
}: BrandLogoProps) {
  const uid = React.useId().replace(/:/g, '');
  const bgId = `plc-bg-${uid}`;
  const glowId = `plc-glow-${uid}`;
  const brassId = `plc-brass-${uid}`;

  const iconDim = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const textClass =
    size === 'sm'
      ? 'text-base'
      : size === 'lg'
      ? 'text-xl'
      : 'text-[18px]';
  const colorClass = variant === 'light' ? 'text-white' : 'text-[#161B18]';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className={`${iconDim} shrink-0`}
      >
        <defs>
          <linearGradient id={bgId} x1="4" y1="2" x2="44" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={variant === 'light' ? '#255B44' : '#1E4B38'} />
            <stop offset="100%" stopColor="#102119" />
          </linearGradient>
          <radialGradient id={glowId} cx="50%" cy="54%" r="34%">
            <stop offset="0%" stopColor="#FBE5A9" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#D49B43" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#D49B43" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={brassId} x1="12" y1="8" x2="36" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F2D28B" />
            <stop offset="100%" stopColor="#B47B2B" />
          </linearGradient>
        </defs>
        <rect
          width="48"
          height="48"
          rx="11"
          fill={`url(#${bgId})`}
          stroke={variant === 'light' ? '#E8C27A' : '#14261E'}
          strokeOpacity={variant === 'light' ? 0.35 : 0.15}
          strokeWidth="1"
        />
        <circle cx="24" cy="26" r="13" fill={`url(#${glowId})`} />
        <path d="M24 8v3" stroke={`url(#${brassId})`} strokeWidth="2" strokeLinecap="round" />
        <path d="M18.5 13.5L24 10.5l5.5 3h-11Z" fill={`url(#${brassId})`} />
        <path d="M14 16h20" stroke={`url(#${brassId})`} strokeWidth="2" strokeLinecap="round" />
        <path
          d="M16.5 16.5h15l-2 18.5h-11l-2-18.5Z"
          stroke={`url(#${brassId})`}
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <circle cx="24" cy="25.5" r="3.4" fill="#FFF3CC" />
        <circle cx="24" cy="25.5" r="1.6" fill="#B47B2B" />
        <path
          d="M16.5 38h15"
          stroke="#FAFAF7"
          strokeOpacity="0.9"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>

      {showWordmark && (
        <span className={`font-display font-semibold tracking-tight ${textClass} ${colorClass}`}>
          {SITE.name}
        </span>
      )}
    </span>
  );
}
