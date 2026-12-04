import { useState } from 'react';

const FALLBACK_PALETTES = [
  { bg: '#1B2D45', ring: '#4E7DB1', accent: '#74A3D4' },
  { bg: '#163130', ring: '#3E8E87', accent: '#67B5AE' },
  { bg: '#2B223B', ring: '#8B5CF6', accent: '#C4B5FD' },
  { bg: '#302318', ring: '#D99B38', accent: '#FCD34D' },
  { bg: '#331B26', ring: '#E06BA8', accent: '#F9A8D4' },
];

function hashSeed(seed) {
  const str = String(seed || 'citizen');
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Renders a DiceBear SVG avatar with an automatic `onError` fallback to a custom
 * CivicSense citizen-badge SVG so avatars always render cleanly.
 */
function CitizenAvatar({ src, seed = 'citizen', sizeClass = 'h-12 w-12' }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const hasFailed = !src || failedSrc === src;
  const palette = FALLBACK_PALETTES[hashSeed(seed) % FALLBACK_PALETTES.length];
  const initials = String(seed || 'C')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 2)
    .toUpperCase() || 'CS';

  if (hasFailed) {
    return (
      <div
        role="img"
        aria-label={`Civic badge avatar for ${seed}`}
        className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/15 shadow-inner ${sizeClass}`}
        style={{ backgroundColor: palette.bg }}
      >
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id={`civic-shield-${hashSeed(seed)}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={palette.accent} stopOpacity="0.35" />
              <stop offset="100%" stopColor={palette.ring} stopOpacity="0.15" />
            </linearGradient>
          </defs>
          <path
            d="M24 5 L39 11 V23 C39 32.5 32.5 39.5 24 43 C15.5 39.5 9 32.5 9 23 V11 Z"
            fill={`url(#civic-shield-${hashSeed(seed)})`}
            stroke={palette.ring}
            strokeWidth="2"
          />
          <path
            d="M15 32 V27 H19 V24 H22 V21 H26 V24 H29 V27 H33 V32 Z"
            fill={palette.accent}
            opacity="0.38"
          />
          <text
            x="24"
            y="25"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#EEF1F5"
            fontSize="12"
            fontWeight="700"
            fontFamily="Inter, system-ui, sans-serif"
          >
            {initials}
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#202936] shadow-inner ${sizeClass}`}
    >
      <img
        src={src}
        alt={`Citizen avatar (${seed})`}
        loading="lazy"
        onError={() => setFailedSrc(src)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

export default CitizenAvatar;
