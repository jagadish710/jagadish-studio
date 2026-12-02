import React from 'react';

/**
 * OPTION 1 (PRIMARY): Kinetic Speed Ribbon M
 * Unified brand emblem matching favicon.svg, logo.png, and Open Graph brand card
 */
export function LogoConcept1({ className = "w-10 h-10" }) {
  return (
    <svg 
      viewBox="0 0 512 512" 
      className={className} 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Merqurie Kinetic Speed M Monogram"
    >
      <defs>
        <linearGradient id="mqNavLeft" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient id="mqNavRight" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="50%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <radialGradient id="mqNavOrb" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </radialGradient>
        <clipPath id="mqNavLeftClip">
          <path d="M114 374 C114 381 119 386 126 386 L160 386 C167 386 172 381 172 374 L172 246 L238 318 L278 275 L146 134 C134 121 114 130 114 148 Z" />
        </clipPath>
      </defs>

      {/* Left Platinum Wing */}
      <path
        d="M114 374 C114 381 119 386 126 386 L160 386 C167 386 172 381 172 374 L172 246 L238 318 L278 275 L146 134 C134 121 114 130 114 148 Z"
        fill="url(#mqNavLeft)"
      />

      {/* Clean Subtle Ribbon Fold Shadow */}
      <g clipPath="url(#mqNavLeftClip)">
        <path
          d="M398 374 C398 381 393 386 386 386 L352 386 C345 386 340 381 340 374 L340 246 L256 338 L216 296 L366 134 C378 121 398 130 398 148 Z"
          fill="#050811"
          opacity="0.35"
          transform="translate(-10, 6)"
        />
      </g>

      {/* Right Crimson-to-Amber Kinetic Wing */}
      <path
        d="M398 374 C398 381 393 386 386 386 L352 386 C345 386 340 381 340 374 L340 246 L256 338 L216 296 L366 134 C378 121 398 130 398 148 Z"
        fill="url(#mqNavRight)"
      />

      {/* 24K Molten-Gold Apex Sphere */}
      <circle cx="256" cy="142" r="22" fill="url(#mqNavOrb)" />
    </svg>
  );
}

/**
 * OPTION 2: The Mercurial Horizon (Precision Sonic Wings)
 * Architectural dual monolithic pillars with aerodynamic golden-ratio angles and crimson laser crest
 */
export function LogoConcept2({ className = "w-10 h-10", isDark = false }) {
  const gradId = `mhorizon-grad-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <svg 
      viewBox="0 0 100 100" 
      className={className} 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Merqurie Sonic Horizon"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={isDark ? "#FFFFFF" : "#0F172A"} />
          <stop offset="50%" stopColor={isDark ? "#E2E8F0" : "#334155"} />
          <stop offset="100%" stopColor={isDark ? "#64748B" : "#0F172A"} />
        </linearGradient>
        <linearGradient id={`${gradId}-red`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
      </defs>

      {/* Left Monolith Pillar */}
      <path
        d="M22 76 L22 28 L36 28 L48 60 L40 64 L22 76 Z"
        fill={`url(#${gradId})`}
      />

      {/* Right Monolith Pillar */}
      <path
        d="M78 76 L78 28 L64 28 L52 60 L60 64 L78 76 Z"
        fill={`url(#${gradId})`}
      />

      {/* Center Sonic Chevron / Crimson Heart */}
      <path
        d="M40 38 L50 24 L60 38 L50 48 Z"
        fill={`url(#${gradId}-red)`}
      />
    </svg>
  );
}

/**
 * OPTION 3: The Infinite Quicksilver Knot
 * A continuous 3D loop that forms an M and an infinity symbol, embodying continuous speed & zero friction
 */
export function LogoConcept3({ className = "w-10 h-10", isDark = false }) {
  const gradId = `iknot-grad-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <svg 
      viewBox="0 0 100 100" 
      className={className} 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Merqurie Infinite Knot"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={isDark ? "#FFFFFF" : "#0F172A"} />
          <stop offset="40%" stopColor={isDark ? "#CBD5E1" : "#334155"} />
          <stop offset="70%" stopColor={isDark ? "#64748B" : "#1E293B"} />
          <stop offset="100%" stopColor={isDark ? "#94A3B8" : "#475569"} />
        </linearGradient>
      </defs>

      {/* Smooth Continuous Isometric Ribbon */}
      <path
        d="M24 70 L24 34 C24 26, 34 22, 40 28 L50 42 L60 28 C66 22, 76 26, 76 34 L76 70 C76 76, 68 80, 62 74 L50 60 L38 74 C32 80, 24 76, 24 70 Z"
        stroke={`url(#${gradId})`}
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Red Pulse Horizon Ray */}
      <line
        x1="36"
        y1="50"
        x2="64"
        y2="50"
        stroke="#E11D48"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * OPTION 4: The Sovereign Hex-Shield
 * Isometric 3D titanium faceted crystal with negative-space M, symbolizing security, speed, and cloud authority
 */
export function LogoConcept4({ className = "w-10 h-10", isDark = false }) {
  return (
    <svg 
      viewBox="0 0 100 100" 
      className={className} 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Merqurie Sovereign Shield"
    >
      <defs>
        <linearGradient id="hex-top" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={isDark ? "#FFFFFF" : "#1E293B"} />
          <stop offset="100%" stopColor={isDark ? "#94A3B8" : "#0F172A"} />
        </linearGradient>
        <linearGradient id="hex-crimson" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
      </defs>

      {/* Hexagonal Outer Chassis */}
      <path
        d="M50 14 L82 32 L82 68 L50 86 L18 68 L18 32 Z"
        stroke={isDark ? "rgba(255,255,255,0.2)" : "rgba(15,23,42,0.15)"}
        strokeWidth="2.5"
      />

      {/* Carved Facet M Geometry */}
      <path
        d="M30 64 L30 36 L44 54 L50 46 L56 54 L70 36 L70 64"
        stroke="url(#hex-top)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Floating Apex Diamond */}
      <polygon
        points="50,22 56,30 50,38 44,30"
        fill="url(#hex-crimson)"
      />
    </svg>
  );
}
