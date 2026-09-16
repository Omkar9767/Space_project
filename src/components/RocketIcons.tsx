import React from 'react';
import { RocketIconStyle } from '../types';

interface RocketIconProps {
  styleType: RocketIconStyle;
  className?: string;
  size?: number; // width in px
  showFlame?: boolean;
  flameIntensity?: number; // 0 to 1
}

export const ROCKET_STYLES_METADATA: {
  id: RocketIconStyle;
  name: string;
  category: string;
  description: string;
  flameColor: string;
}[] = [
  {
    id: 'starship',
    name: 'Starship & Super Heavy',
    category: 'Heavy Lift / Reusable',
    description: 'Stainless steel 304L mirror polish with forward flaps and Raptor methalox plumes.',
    flameColor: '#38bdf8',
  },
  {
    id: 'falcon',
    name: 'Falcon 9 Block 5',
    category: 'Workhorse Orbital',
    description: 'Iconic white fuselage with black interstage, titanium grid fins, and kerolox flame.',
    flameColor: '#f97316',
  },
  {
    id: 'sls_moon',
    name: 'Artemis SLS Deep Space',
    category: 'Lunar Exploration',
    description: 'Orange cryogenic foam core, Orion capsule with LAS tower, and twin solid boosters.',
    flameColor: '#fbbf24',
  },
  {
    id: 'electron',
    name: 'Electron Carbon Stealth',
    category: 'Small-Sat Dedicated',
    description: 'Matte carbon composite 3D printed launcher with emerald Rutherford electric plume.',
    flameColor: '#10b981',
  },
  {
    id: 'retro_scifi',
    name: 'Atomic Retro Cruiser',
    category: 'Classic Aerospace',
    description: '1950s Flash Gordon finned rocket with porthole cabin and ruby thrust cone.',
    flameColor: '#ef4444',
  },
  {
    id: 'cyber_pulse',
    name: 'Cyber Neon Interceptor',
    category: 'Futuristic Sci-Fi',
    description: 'Neon vector spaceplane with plasma shield fins and violet anti-matter drive.',
    flameColor: '#a855f7',
  },
  {
    id: 'heavy_shuttle',
    name: 'Orbital Delta Shuttle',
    category: 'Winged Glider',
    description: 'Delta-wing spaceplane stacked on main tank with triple hydrolox engines.',
    flameColor: '#60a5fa',
  },
  {
    id: 'saturn_v',
    name: 'Saturn V Apollo Moon',
    category: 'Historic Heavy Lift',
    description: 'Apollo moon rocket with black/white roll pattern, escape tower, and 5 massive F-1 kerosene plumes.',
    flameColor: '#f97316',
  },
  {
    id: 'voyager_solar',
    name: 'Solar Voyager Probe',
    category: 'Deep Space Ion Drive',
    description: 'Gold-foiled interplanetary probe with deployment solar wings and luminescent cyan ion thruster.',
    flameColor: '#06b6d4',
  },
  {
    id: 'mecha_phoenix',
    name: 'Mecha Phoenix Cruiser',
    category: 'Anime Sci-Fi Aerospace',
    description: 'Aerodynamic mecha space cruiser with sweeping red canard fins and dual azure particle drives.',
    flameColor: '#38bdf8',
  },
];

export const RocketIcon: React.FC<RocketIconProps> = ({
  styleType,
  className = '',
  size = 40,
  showFlame = true,
  flameIntensity = 1,
}) => {
  const height = size * 1.8;

  switch (styleType) {
    case 'starship':
      return (
        <svg
          viewBox="0 0 60 110"
          width={size}
          height={height}
          className={`overflow-visible ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Flame Plume */}
          {showFlame && (
            <g className="animate-pulse origin-top" style={{ transformOrigin: '30px 88px' }}>
              <path
                d="M24 88 Q30 115 30 112 Q30 115 36 88 Z"
                fill="url(#starshipFlameOuter)"
                opacity={0.9 * flameIntensity}
              />
              <path
                d="M27 88 Q30 106 30 104 Q30 106 33 88 Z"
                fill="#e0f2fe"
                opacity={0.95 * flameIntensity}
              />
              {/* Shock Diamonds */}
              <ellipse cx="30" cy="94" rx="2" ry="3" fill="#ffffff" />
              <ellipse cx="30" cy="102" rx="1.5" ry="2" fill="#7dd3fc" />
            </g>
          )}

          {/* Forward Flap Left */}
          <path d="M22 22 L14 26 L15 34 L22 30 Z" fill="#94a3b8" stroke="#475569" strokeWidth="1" />
          {/* Forward Flap Right */}
          <path d="M38 22 L46 26 L45 34 L38 30 Z" fill="#cbd5e1" stroke="#64748b" strokeWidth="1" />

          {/* Stainless Body Gradient Cylinder */}
          <path
            d="M22 24 C22 10, 30 4, 30 4 C30 4, 38 10, 38 24 L38 88 L22 88 Z"
            fill="url(#starshipSteel)"
            stroke="#94a3b8"
            strokeWidth="1.2"
          />

          {/* Nosecone Highlight Line */}
          <path d="M30 6 L30 86" stroke="#ffffff" strokeWidth="0.8" opacity="0.4" />
          <line x1="22" y1="42" x2="38" y2="42" stroke="#475569" strokeWidth="0.8" />
          <line x1="22" y1="62" x2="38" y2="62" stroke="#475569" strokeWidth="0.8" />
          <line x1="22" y1="78" x2="38" y2="78" stroke="#334155" strokeWidth="1" />

          {/* Aft Flap Left */}
          <path d="M22 68 L10 74 L12 87 L22 86 Z" fill="#64748b" stroke="#334155" strokeWidth="1" />
          {/* Aft Flap Right */}
          <path d="M38 68 L50 74 L48 87 L38 86 Z" fill="#94a3b8" stroke="#475569" strokeWidth="1" />

          {/* Engine Cluster Nozzles */}
          <rect x="24" y="87" width="12" height="3" rx="1" fill="#1e293b" />

          <defs>
            <linearGradient id="starshipSteel" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="35%" stopColor="#cbd5e1" />
              <stop offset="60%" stopColor="#f8fafc" />
              <stop offset="85%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
            <linearGradient id="starshipFlameOuter" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="60%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="rgba(56, 189, 248, 0)" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'falcon':
      return (
        <svg
          viewBox="0 0 60 110"
          width={size}
          height={height}
          className={`overflow-visible ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Flame Plume */}
          {showFlame && (
            <g className="animate-pulse origin-top" style={{ transformOrigin: '30px 88px' }}>
              <path
                d="M25 88 Q30 116 30 114 Q30 116 35 88 Z"
                fill="url(#falconFlame)"
                opacity={0.9 * flameIntensity}
              />
              <path
                d="M27 88 Q30 104 30 102 Q30 104 33 88 Z"
                fill="#fef08a"
                opacity={0.95 * flameIntensity}
              />
            </g>
          )}

          {/* Falcon Fairing & Fuselage */}
          <path
            d="M24 18 C24 10, 30 5, 30 5 C30 5, 36 10, 36 18 L36 88 L24 88 Z"
            fill="url(#falconWhite)"
            stroke="#cbd5e1"
            strokeWidth="1"
          />

          {/* Black Interstage Band */}
          <rect x="24" y="36" width="12" height="6" fill="#0f172a" />
          <line x1="24" y1="36" x2="36" y2="36" stroke="#38bdf8" strokeWidth="0.5" />

          {/* Titanium Grid Fins (Top of stage 1) */}
          <rect x="20" y="42" width="4" height="3" rx="0.5" fill="#334155" stroke="#64748b" strokeWidth="0.5" />
          <rect x="36" y="42" width="4" height="3" rx="0.5" fill="#475569" stroke="#94a3b8" strokeWidth="0.5" />

          {/* Falcon Landing Legs Seams */}
          <path d="M24 88 L21 72 L24 73" stroke="#475569" strokeWidth="1" />
          <path d="M36 88 L39 72 L36 73" stroke="#64748b" strokeWidth="1" />

          {/* Engine Octaweb */}
          <rect x="25" y="87" width="10" height="2.5" rx="1" fill="#020617" />

          <defs>
            <linearGradient id="falconWhite" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="40%" stopColor="#ffffff" />
              <stop offset="85%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
            <linearGradient id="falconFlame" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ea580c" />
              <stop offset="50%" stopColor="#f97316" />
              <stop offset="100%" stopColor="rgba(249, 115, 22, 0)" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'sls_moon':
      return (
        <svg
          viewBox="0 0 60 110"
          width={size}
          height={height}
          className={`overflow-visible ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Flame Plumes: Core + Twin SRBs */}
          {showFlame && (
            <g className="animate-pulse origin-top" style={{ transformOrigin: '30px 88px' }}>
              {/* Left SRB Flame */}
              <path d="M16 86 Q19 108 19 106 Q19 108 22 86 Z" fill="url(#slsFlame)" opacity={0.85 * flameIntensity} />
              {/* Right SRB Flame */}
              <path d="M38 86 Q41 108 41 106 Q41 108 44 86 Z" fill="url(#slsFlame)" opacity={0.85 * flameIntensity} />
              {/* Core 4x RS-25 Flame */}
              <path d="M25 88 Q30 114 30 112 Q30 114 35 88 Z" fill="#60a5fa" opacity={0.9 * flameIntensity} />
              <path d="M27 88 Q30 102 30 100 Q30 102 33 88 Z" fill="#ffffff" opacity={0.95 * flameIntensity} />
            </g>
          )}

          {/* Left Solid Rocket Booster */}
          <rect x="16" y="32" width="6" height="54" rx="2" fill="url(#srbGradient)" stroke="#64748b" strokeWidth="0.8" />
          <path d="M16 34 L19 28 L22 34 Z" fill="#e2e8f0" stroke="#64748b" strokeWidth="0.8" />
          <rect x="16" y="50" width="6" height="2" fill="#0f172a" />
          <rect x="16" y="66" width="6" height="2" fill="#0f172a" />

          {/* Right Solid Rocket Booster */}
          <rect x="38" y="32" width="6" height="54" rx="2" fill="url(#srbGradient)" stroke="#64748b" strokeWidth="0.8" />
          <path d="M38 34 L41 28 L44 34 Z" fill="#e2e8f0" stroke="#64748b" strokeWidth="0.8" />
          <rect x="38" y="50" width="6" height="2" fill="#0f172a" />
          <rect x="38" y="66" width="6" height="2" fill="#0f172a" />

          {/* Orange Cryogenic Core Stage */}
          <rect x="23" y="26" width="14" height="61" rx="1.5" fill="url(#slsOrange)" stroke="#c2410c" strokeWidth="0.8" />

          {/* Orion Capsule & LAS Tower */}
          <path d="M25 26 L30 14 L35 26 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.8" />
          <line x1="30" y1="14" x2="30" y2="4" stroke="#e2e8f0" strokeWidth="1.2" />
          <line x1="28" y1="6" x2="32" y2="6" stroke="#e2e8f0" strokeWidth="1" />

          <defs>
            <linearGradient id="slsOrange" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#9a3412" />
              <stop offset="35%" stopColor="#ea580c" />
              <stop offset="75%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#7c2d12" />
            </linearGradient>
            <linearGradient id="srbGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="40%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
            <linearGradient id="slsFlame" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="60%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="rgba(251, 191, 36, 0)" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'electron':
      return (
        <svg
          viewBox="0 0 60 110"
          width={size}
          height={height}
          className={`overflow-visible ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Flame Plume: Emerald Rutherford Electric Engine */}
          {showFlame && (
            <g className="animate-pulse origin-top" style={{ transformOrigin: '30px 88px' }}>
              <path
                d="M26 88 Q30 114 30 112 Q30 114 34 88 Z"
                fill="url(#electronFlame)"
                opacity={0.9 * flameIntensity}
              />
              <path
                d="M28 88 Q30 102 30 100 Q30 102 32 88 Z"
                fill="#a7f3d0"
                opacity={0.95 * flameIntensity}
              />
            </g>
          )}

          {/* Carbon Matte Body */}
          <path
            d="M25 18 C25 12, 30 6, 30 6 C30 6, 35 12, 35 18 L35 88 L25 88 Z"
            fill="url(#carbonWeave)"
            stroke="#10b981"
            strokeWidth="0.8"
          />

          {/* Neon Green Aerospace Ring */}
          <line x1="25" y1="36" x2="35" y2="36" stroke="#10b981" strokeWidth="1.2" />
          <line x1="25" y1="64" x2="35" y2="64" stroke="#059669" strokeWidth="0.8" />

          {/* Tactical Crosshairs Graphic */}
          <circle cx="30" cy="50" r="2" fill="none" stroke="#10b981" strokeWidth="0.6" opacity="0.8" />

          <defs>
            <linearGradient id="carbonWeave" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="50%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#090d16" />
            </linearGradient>
            <linearGradient id="electronFlame" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="60%" stopColor="#34d399" />
              <stop offset="100%" stopColor="rgba(52, 211, 153, 0)" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'retro_scifi':
      return (
        <svg
          viewBox="0 0 60 110"
          width={size}
          height={height}
          className={`overflow-visible ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Ruby / Crimson Flame Plume */}
          {showFlame && (
            <g className="animate-pulse origin-top" style={{ transformOrigin: '30px 84px' }}>
              <path
                d="M23 84 Q30 116 30 114 Q30 116 37 84 Z"
                fill="url(#retroFlame)"
                opacity={0.9 * flameIntensity}
              />
              <path
                d="M26 84 Q30 104 30 102 Q30 104 34 84 Z"
                fill="#fde047"
                opacity={0.95 * flameIntensity}
              />
            </g>
          )}

          {/* Left Wing Fin */}
          <path d="M22 60 C12 65, 10 82, 10 86 L22 82 Z" fill="#dc2626" stroke="#991b1b" strokeWidth="1" />
          {/* Right Wing Fin */}
          <path d="M38 60 C48 65, 50 82, 50 86 L38 82 Z" fill="#ef4444" stroke="#b91c1c" strokeWidth="1" />

          {/* Bullet Fuselage */}
          <path
            d="M22 40 C22 18, 30 6, 30 6 C30 6, 38 18, 38 40 L38 84 L22 84 Z"
            fill="url(#retroBody)"
            stroke="#e2e8f0"
            strokeWidth="1.2"
          />

          {/* Red Conical Nose */}
          <path d="M24 22 C26 12, 30 6, 30 6 C30 6, 34 12, 36 22 Z" fill="#dc2626" />

          {/* Circular Glass Porthole Window */}
          <circle cx="30" cy="38" r="5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="28.5" cy="36.5" r="1.5" fill="#ffffff" />

          {/* Center Fin */}
          <path d="M29 64 L29 86 L31 86 L31 64 Z" fill="#dc2626" />

          <defs>
            <linearGradient id="retroBody" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="40%" stopColor="#f8fafc" />
              <stop offset="80%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
            <linearGradient id="retroFlame" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="50%" stopColor="#f97316" />
              <stop offset="100%" stopColor="rgba(249, 115, 22, 0)" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'cyber_pulse':
      return (
        <svg
          viewBox="0 0 60 110"
          width={size}
          height={height}
          className={`overflow-visible ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Cyberpunk Violet Plasma Drive */}
          {showFlame && (
            <g className="animate-pulse origin-top" style={{ transformOrigin: '30px 88px' }}>
              <path
                d="M25 88 L30 116 L35 88 Z"
                fill="url(#cyberFlame)"
                opacity={0.9 * flameIntensity}
              />
              <path
                d="M28 88 L30 106 L32 88 Z"
                fill="#f0abfc"
                opacity={0.95 * flameIntensity}
              />
              <circle cx="30" cy="98" r="3" fill="#e879f9" className="animate-ping" />
            </g>
          )}

          {/* Angular Stealth Winglets */}
          <path d="M22 45 L8 75 L18 84 L22 80 Z" fill="#1e1b4b" stroke="#818cf8" strokeWidth="1" />
          <path d="M38 45 L52 75 L42 84 L38 80 Z" fill="#312e81" stroke="#a78bfa" strokeWidth="1" />

          {/* Angular Diamond Body */}
          <path
            d="M30 4 L38 32 L38 86 L30 90 L22 86 L22 32 Z"
            fill="#030712"
            stroke="#38bdf8"
            strokeWidth="1.4"
          />

          {/* Glowing Cyber Wireframe Lines */}
          <line x1="30" y1="8" x2="30" y2="86" stroke="#c084fc" strokeWidth="1" />
          <line x1="22" y1="36" x2="38" y2="36" stroke="#38bdf8" strokeWidth="1" />
          <polygon points="30,22 35,32 30,34 25,32" fill="#38bdf8" opacity="0.6" />

          <defs>
            <linearGradient id="cyberFlame" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9333ea" />
              <stop offset="60%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="rgba(192, 132, 252, 0)" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'heavy_shuttle':
    default:
      return (
        <svg
          viewBox="0 0 60 110"
          width={size}
          height={height}
          className={`overflow-visible ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Flame Plume */}
          {showFlame && (
            <g className="animate-pulse origin-top" style={{ transformOrigin: '30px 88px' }}>
              <path
                d="M24 88 Q30 114 30 112 Q30 114 36 88 Z"
                fill="url(#shuttleFlame)"
                opacity={0.9 * flameIntensity}
              />
              <path
                d="M27 88 Q30 104 30 102 Q30 104 33 88 Z"
                fill="#ffffff"
                opacity={0.95 * flameIntensity}
              />
            </g>
          )}

          {/* External Orange Tank */}
          <rect x="23" y="24" width="14" height="60" rx="3" fill="#c2410c" stroke="#9a3412" strokeWidth="0.8" />
          <path d="M23 26 C23 16, 30 10, 30 10 C30 10, 37 16, 37 26 Z" fill="#ea580c" />

          {/* Delta Wing Orbiter Mounted on Top */}
          <path
            d="M30 18 L34 38 L44 74 L37 76 L34 72 L26 72 L23 76 L16 74 L26 38 Z"
            fill="#f8fafc"
            stroke="#475569"
            strokeWidth="1"
          />

          {/* Cockpit Windows */}
          <path d="M28 26 L30 24 L32 26 L30 27 Z" fill="#0284c7" />

          {/* Vertical Stabilizer Tail */}
          <rect x="29" y="52" width="2" height="18" fill="#e2e8f0" stroke="#64748b" strokeWidth="0.5" />

          {/* Black Thermal Nose & Wing Leading Edges */}
          <path d="M29 19 L30 18 L31 19 L30 21 Z" fill="#0f172a" />
          <path d="M16 74 L22 75 L20 72 Z" fill="#0f172a" />
          <path d="M44 74 L38 75 L40 72 Z" fill="#0f172a" />

          <defs>
            <linearGradient id="shuttleFlame" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="60%" stopColor="#60a5fa" />
              <stop offset="100%" stopColor="rgba(96, 165, 250, 0)" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'saturn_v':
      return (
        <svg
          viewBox="0 0 60 110"
          width={size}
          height={height}
          className={`overflow-visible ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Flame Plume: 5 Massive F-1 Engines */}
          {showFlame && (
            <g className="animate-pulse origin-top" style={{ transformOrigin: '30px 88px' }}>
              <path
                d="M23 88 Q30 118 30 116 Q30 118 37 88 Z"
                fill="url(#saturnFlameOuter)"
                opacity={0.9 * flameIntensity}
              />
              <path
                d="M26 88 Q30 106 30 104 Q30 106 34 88 Z"
                fill="#fef08a"
                opacity={0.95 * flameIntensity}
              />
            </g>
          )}

          {/* S-IC Stage 1 Fins */}
          <path d="M22 76 L14 86 L22 86 Z" fill="#ffffff" stroke="#334155" strokeWidth="0.8" />
          <path d="M38 76 L46 86 L38 86 Z" fill="#ffffff" stroke="#334155" strokeWidth="0.8" />

          {/* Saturn V Fuselage */}
          <rect x="23" y="24" width="14" height="64" fill="#ffffff" stroke="#94a3b8" strokeWidth="0.8" />

          {/* Apollo Roll Pattern: Alternating Black & White Quadrants */}
          <rect x="23" y="68" width="7" height="12" fill="#0f172a" />
          <rect x="30" y="56" width="7" height="12" fill="#0f172a" />
          <rect x="23" y="38" width="14" height="4" fill="#0f172a" />
          <rect x="23" y="48" width="7" height="8" fill="#0f172a" />

          {/* Interstage rings */}
          <line x1="23" y1="56" x2="37" y2="56" stroke="#475569" strokeWidth="1" />
          <line x1="23" y1="68" x2="37" y2="68" stroke="#475569" strokeWidth="1" />

          {/* Apollo Command & Service Module */}
          <polygon points="23,24 37,24 33,16 27,16" fill="#cbd5e1" stroke="#64748b" strokeWidth="0.8" />
          <polygon points="27,16 33,16 30,12" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.8" />

          {/* Launch Escape Tower (LES) */}
          <line x1="30" y1="12" x2="30" y2="4" stroke="#94a3b8" strokeWidth="1" />
          <rect x="29" y="3" width="2" height="3" fill="#dc2626" />

          <defs>
            <linearGradient id="saturnFlameOuter" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ea580c" />
              <stop offset="40%" stopColor="#f97316" />
              <stop offset="80%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="rgba(251, 191, 36, 0)" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'voyager_solar':
      return (
        <svg
          viewBox="0 0 60 110"
          width={size}
          height={height}
          className={`overflow-visible ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Cyan Electric Ion Thruster Glow */}
          {showFlame && (
            <g className="animate-pulse origin-top" style={{ transformOrigin: '30px 84px' }}>
              <ellipse cx="30" cy="92" rx="3.5" ry="12" fill="url(#ionGlow)" opacity={0.85 * flameIntensity} />
              <ellipse cx="30" cy="88" rx="2" ry="5" fill="#e0f2fe" opacity={0.95 * flameIntensity} />
            </g>
          )}

          {/* Left Solar Panel Array */}
          <rect x="6" y="44" width="16" height="24" rx="1" fill="#1e3a8a" stroke="#3b82f6" strokeWidth="0.8" />
          <line x1="14" y1="44" x2="14" y2="68" stroke="#60a5fa" strokeWidth="0.5" />
          <line x1="6" y1="52" x2="22" y2="52" stroke="#60a5fa" strokeWidth="0.5" />
          <line x1="6" y1="60" x2="22" y2="60" stroke="#60a5fa" strokeWidth="0.5" />

          {/* Right Solar Panel Array */}
          <rect x="38" y="44" width="16" height="24" rx="1" fill="#1e3a8a" stroke="#3b82f6" strokeWidth="0.8" />
          <line x1="46" y1="44" x2="46" y2="68" stroke="#60a5fa" strokeWidth="0.5" />
          <line x1="38" y1="52" x2="54" y2="52" stroke="#60a5fa" strokeWidth="0.5" />
          <line x1="38" y1="60" x2="54" y2="60" stroke="#60a5fa" strokeWidth="0.5" />

          {/* Golden Multilayer Insulation Body */}
          <polygon points="24,36 36,36 38,82 22,82" fill="url(#goldFoil)" stroke="#d97706" strokeWidth="1" />

          {/* High-Gain Parabolic Dish Antenna */}
          <ellipse cx="30" cy="24" rx="11" ry="6" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" />
          <line x1="30" y1="24" x2="30" y2="12" stroke="#64748b" strokeWidth="1.2" />
          <circle cx="30" cy="12" r="1.5" fill="#06b6d4" />

          <defs>
            <linearGradient id="goldFoil" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d97706" />
              <stop offset="40%" stopColor="#fbbf24" />
              <stop offset="70%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="ionGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="60%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="rgba(6, 182, 212, 0)" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'mecha_phoenix':
      return (
        <svg
          viewBox="0 0 60 110"
          width={size}
          height={height}
          className={`overflow-visible ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Dual Azure Particle Beam Thrust */}
          {showFlame && (
            <g className="animate-pulse origin-top" style={{ transformOrigin: '30px 88px' }}>
              <path d="M22 88 L26 114 L28 88 Z" fill="#38bdf8" opacity={0.9 * flameIntensity} />
              <path d="M32 88 L34 114 L38 88 Z" fill="#38bdf8" opacity={0.9 * flameIntensity} />
              <path d="M27 88 L30 110 L33 88 Z" fill="#ffffff" opacity={0.95 * flameIntensity} />
            </g>
          )}

          {/* Swept Mecha Canard Wings Left */}
          <path d="M22 42 L6 62 L10 74 L22 68 Z" fill="#dc2626" stroke="#991b1b" strokeWidth="1" />
          <path d="M22 68 L12 84 L22 82 Z" fill="#0f172a" stroke="#475569" strokeWidth="0.8" />

          {/* Swept Mecha Canard Wings Right */}
          <path d="M38 42 L54 62 L50 74 L38 68 Z" fill="#ef4444" stroke="#b91c1c" strokeWidth="1" />
          <path d="M38 68 L48 84 L38 82 Z" fill="#0f172a" stroke="#475569" strokeWidth="0.8" />

          {/* Sleek Mecha Center Fuselage */}
          <path
            d="M30 6 L36 30 L36 86 L30 90 L24 86 L24 30 Z"
            fill="url(#mechaWhite)"
            stroke="#94a3b8"
            strokeWidth="1.2"
          />

          {/* Neon Cyan Cockpit Visor */}
          <polygon points="30,16 34,28 30,32 26,28" fill="#06b6d4" stroke="#38bdf8" strokeWidth="0.8" />
          <line x1="30" y1="36" x2="30" y2="82" stroke="#dc2626" strokeWidth="1" />

          <defs>
            <linearGradient id="mechaWhite" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="30%" stopColor="#f8fafc" />
              <stop offset="70%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
          </defs>
        </svg>
      );
  }
};
