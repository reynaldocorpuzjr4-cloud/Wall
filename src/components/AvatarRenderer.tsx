import React from 'react';
import {
  ADMIN_CROWN_AVATAR_ID,
  getAvatarById,
  type AnimatedAvatarSpec,
} from '../data/avatars.ts';
import type { AvatarType, CustomAvatarEffect } from '../types/index.ts';

interface AvatarRendererProps {
  avatarType: AvatarType;
  avatarId: string;
  customAvatarUrl?: string;
  customAvatarEffect?: CustomAvatarEffect;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  animated?: boolean;
  className?: string;
  alt?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarRendererProps['size']>, string> = {
  xs: 'w-7 h-7',
  sm: 'w-9 h-9',
  md: 'w-11 h-11',
  lg: 'w-16 h-16',
  xl: 'w-24 h-24',
  '2xl': 'w-32 h-32',
};

function renderHairBack(spec: AnimatedAvatarSpec) {
  switch (spec.hairStyle) {
    case 'longwave':
      return (
        <path
          d="M24 44 C20 62 22 86 28 94 L72 94 C78 86 80 62 76 44 Z"
          fill={spec.hairColor}
        />
      );
    case 'twintails':
      return (
        <g fill={spec.hairColor}>
          <path d="M22 44 C12 52 10 74 18 86 C24 84 26 68 27 52 Z" />
          <path d="M78 44 C88 52 90 74 82 86 C76 84 74 68 73 52 Z" />
        </g>
      );
    case 'ponytail':
      return (
        <path
          d="M66 30 C82 32 88 54 78 72 C72 64 72 48 64 42 Z"
          fill={spec.hairColor}
        />
      );
    case 'afro':
      return <circle cx="50" cy="40" r="29" fill={spec.hairColor} />;
    case 'hijab':
      return (
        <path
          d="M21 48 C21 23 79 23 79 48 L82 90 L18 90 Z"
          fill={spec.hairColor}
        />
      );
    case 'cathood':
      return (
        <path
          d="M22 46 C22 22 78 22 78 46 L78 88 L22 88 Z"
          fill={spec.hairColor}
        />
      );
    default:
      return null;
  }
}

function renderHairFront(spec: AnimatedAvatarSpec) {
  switch (spec.hairStyle) {
    case 'spiky':
      return (
        <path
          d="M25 44 L22 27 L34 32 L40 16 L51 28 L61 15 L67 31 L79 25 L75 44 C68 34 32 34 25 44 Z"
          fill={spec.hairColor}
        />
      );
    case 'bob':
      return (
        <path
          d="M24 46 C24 22 76 22 76 46 L78 66 C73 66 71 58 70 46 C60 36 40 36 30 46 C29 58 27 66 22 66 Z"
          fill={spec.hairColor}
        />
      );
    case 'ponytail':
    case 'longwave':
      return (
        <path
          d="M26 44 C26 23 74 23 74 44 C65 34 54 32 45 36 C37 33 30 37 26 44 Z"
          fill={spec.hairColor}
        />
      );
    case 'twintails':
      return (
        <path
          d="M26 44 C26 24 74 24 74 44 C66 35 55 37 50 42 C45 37 34 35 26 44 Z"
          fill={spec.hairColor}
        />
      );
    case 'fade':
      return (
        <path
          d="M27 42 C27 24 73 24 73 42 C70 33 30 33 27 42 Z"
          fill={spec.hairColor}
        />
      );
    case 'afro':
      return (
        <path
          d="M27 38 C34 29 66 29 73 38 C64 34 36 34 27 38 Z"
          fill={spec.hairColor}
        />
      );
    case 'sidepart':
      return (
        <path
          d="M26 45 C26 23 74 23 74 44 C64 33 44 33 32 43 C29 44 27 45 26 45 Z"
          fill={spec.hairColor}
        />
      );
    case 'messy':
      return (
        <path
          d="M25 45 C25 22 75 22 75 45 L69 38 L61 43 L54 34 L46 42 L38 35 L31 42 Z"
          fill={spec.hairColor}
        />
      );
    case 'bun':
      return (
        <g fill={spec.hairColor}>
          <circle cx="50" cy="18" r="10" />
          <path d="M27 43 C28 24 72 24 73 43 C63 34 37 34 27 43 Z" />
        </g>
      );
    case 'buzz':
      return (
        <path
          d="M28 42 C28 26 72 26 72 42 C64 36 36 36 28 42 Z"
          fill={spec.hairColor}
          opacity="0.9"
        />
      );
    case 'cybercrest':
      return (
        <path
          d="M42 14 L58 14 L63 36 C55 32 45 32 37 36 Z"
          fill={spec.hairColor}
        />
      );
    case 'cathood':
      return (
        <path
          d="M26 43 C32 33 68 33 74 43 C62 38 38 38 26 43 Z"
          fill={spec.hairColor}
        />
      );
    case 'hijab':
      return (
        <path
          d="M25 46 C26 27 74 27 75 46 C66 34 34 34 25 46 Z"
          fill={spec.hairColor}
        />
      );
  }
}

function renderEyes(spec: AnimatedAvatarSpec) {
  const animClass = 'ee-anim-blink';
  switch (spec.eyeStyle) {
    case 'visor':
      return (
        <g>
          <rect x="30" y="44" width="40" height="11" rx="5.5" fill="#0F172A" stroke={spec.accent} strokeWidth="1.8" />
          <rect x="34" y="47.5" width="14" height="3.5" rx="1.75" fill={spec.eyeColor} className="ee-anim-scan" />
        </g>
      );
    case 'cyberglow':
      return (
        <g className={animClass}>
          <rect x="35" y="46" width="9" height="5" rx="2.5" fill={spec.eyeColor} />
          <rect x="56" y="46" width="9" height="5" rx="2.5" fill={spec.eyeColor} />
          <circle cx="39.5" cy="48.5" r="1.4" fill="#FFFFFF" />
          <circle cx="60.5" cy="48.5" r="1.4" fill="#FFFFFF" />
        </g>
      );
    case 'wink':
      return (
        <g>
          <g className={animClass}>
            <circle cx="39.5" cy="49" r="3.6" fill={spec.eyeColor} />
            <circle cx="40.8" cy="47.8" r="1.2" fill="#FFFFFF" />
          </g>
          <path d="M55 49 Q60 45 65 49" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'happy':
      return (
        <g>
          <path d="M35 50 Q39.5 45 44 50" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M56 50 Q60.5 45 65 50" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'glasses':
      return (
        <g>
          <g className={animClass}>
            <circle cx="39.5" cy="49" r="3.1" fill={spec.eyeColor} />
            <circle cx="60.5" cy="49" r="3.1" fill={spec.eyeColor} />
            <circle cx="40.5" cy="47.9" r="1" fill="#FFFFFF" />
            <circle cx="61.5" cy="47.9" r="1" fill="#FFFFFF" />
          </g>
          <rect x="31.5" y="43" width="16" height="12" rx="4" fill="none" stroke="#0F172A" strokeWidth="2" />
          <rect x="52.5" y="43" width="16" height="12" rx="4" fill="none" stroke="#0F172A" strokeWidth="2" />
          <line x1="47.5" y1="48" x2="52.5" y2="48" stroke="#0F172A" strokeWidth="2" />
        </g>
      );
    case 'anime':
      return (
        <g className={animClass}>
          <ellipse cx="39.5" cy="49" rx="4" ry="4.8" fill={spec.eyeColor} />
          <ellipse cx="60.5" cy="49" rx="4" ry="4.8" fill={spec.eyeColor} />
          <circle cx="41" cy="47" r="1.6" fill="#FFFFFF" />
          <circle cx="62" cy="47" r="1.6" fill="#FFFFFF" />
          <circle cx="38.2" cy="51.2" r="0.9" fill="#FFFFFF" opacity="0.8" />
          <circle cx="59.2" cy="51.2" r="0.9" fill="#FFFFFF" opacity="0.8" />
        </g>
      );
    case 'determined':
      return (
        <g>
          <path d="M34 42 L44 45" stroke={spec.hairColor} strokeWidth="2" strokeLinecap="round" />
          <path d="M66 42 L56 45" stroke={spec.hairColor} strokeWidth="2" strokeLinecap="round" />
          <g className={animClass}>
            <circle cx="39.5" cy="49.5" r="3.2" fill={spec.eyeColor} />
            <circle cx="60.5" cy="49.5" r="3.2" fill={spec.eyeColor} />
            <circle cx="40.5" cy="48.5" r="1.1" fill="#FFFFFF" />
            <circle cx="61.5" cy="48.5" r="1.1" fill="#FFFFFF" />
          </g>
        </g>
      );
    default:
      return (
        <g className={animClass}>
          <circle cx="39.5" cy="49" r="3.4" fill={spec.eyeColor} />
          <circle cx="60.5" cy="49" r="3.4" fill={spec.eyeColor} />
          <circle cx="40.6" cy="47.8" r="1.2" fill="#FFFFFF" />
          <circle cx="61.6" cy="47.8" r="1.2" fill="#FFFFFF" />
        </g>
      );
  }
}

function renderMouth(spec: AnimatedAvatarSpec) {
  switch (spec.expression) {
    case 'grin':
    case 'excited':
      return (
        <path
          d="M42 60 Q50 67 58 60 Z"
          fill="#FFFFFF"
          stroke="#1E293B"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      );
    case 'smirk':
      return (
        <path
          d="M44 61 Q52 63 58 58"
          fill="none"
          stroke="#1E293B"
          strokeWidth="2"
          strokeLinecap="round"
        />
      );
    case 'focused':
    case 'cool':
      return (
        <line
          x1="44"
          y1="61"
          x2="56"
          y2="61"
          stroke="#1E293B"
          strokeWidth="2"
          strokeLinecap="round"
        />
      );
    default:
      return (
        <path
          d="M43 59.5 Q50 65.5 57 59.5"
          fill="none"
          stroke="#1E293B"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      );
  }
}

function renderHeadwear(spec: AnimatedAvatarSpec) {
  switch (spec.headwear) {
    case 'hardhat':
      return (
        <g>
          <path d="M23 36 C25 18 75 18 77 36 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.5" />
          <rect x="20" y="34" width="60" height="5" rx="2.5" fill="#EAB308" />
          <rect x="46" y="19" width="8" height="15" rx="2" fill="#FEF08A" />
        </g>
      );
    case 'headphones':
      return (
        <g>
          <path d="M24 46 C24 18 76 18 76 46" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="19" y="42" width="8" height="16" rx="4" fill={spec.accent} stroke="#0F172A" strokeWidth="1.5" />
          <rect x="73" y="42" width="8" height="16" rx="4" fill={spec.accent} stroke="#0F172A" strokeWidth="1.5" />
        </g>
      );
    case 'goggles':
      return (
        <g>
          <rect x="27" y="29" width="46" height="5" rx="2.5" fill="#334155" />
          <rect x="30" y="25" width="17" height="12" rx="4" fill="#38BDF8" stroke="#0F172A" strokeWidth="2" />
          <rect x="53" y="25" width="17" height="12" rx="4" fill="#38BDF8" stroke="#0F172A" strokeWidth="2" />
          <line x1="47" y1="31" x2="53" y2="31" stroke="#0F172A" strokeWidth="2" />
        </g>
      );
    case 'beret':
      return (
        <g>
          <path d="M26 34 C30 16 74 16 76 32 C64 30 36 30 26 34 Z" fill={spec.accent} />
          <line x1="50" y1="16" x2="52" y2="21" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'beanie':
      return (
        <g>
          <path d="M26 36 C28 18 72 18 74 36 Z" fill={spec.accent} />
          <rect x="24" y="33" width="52" height="7" rx="3.5" fill="#0F172A" />
        </g>
      );
    case 'cap':
      return (
        <g>
          <path d="M25 36 C27 19 73 19 75 36 Z" fill={spec.accent} />
          <path d="M25 35 L82 37 C76 41 34 40 25 35 Z" fill="#0F172A" />
        </g>
      );
    case 'visorband':
      return (
        <rect x="26" y="31" width="48" height="6" rx="3" fill={spec.accent} opacity="0.92" />
      );
    case 'halo':
      return (
        <ellipse
          cx="50"
          cy="15"
          rx="18"
          ry="4.5"
          fill="none"
          stroke={spec.accent}
          strokeWidth="2.8"
          className="ee-anim-float"
        />
      );
    case 'catears':
      return (
        <g fill={spec.accent}>
          <polygon points="27,34 32,16 42,29" />
          <polygon points="73,34 68,16 58,29" />
        </g>
      );
    case 'gradcap':
      return (
        <g>
          <polygon points="50,11 80,22 50,33 20,22" fill="#0F172A" stroke={spec.accent} strokeWidth="1.5" />
          <rect x="35" y="25" width="30" height="8" rx="2" fill="#1E293B" />
          <line x1="76" y1="23" x2="76" y2="37" stroke={spec.accent} strokeWidth="2" />
          <circle cx="76" cy="38" r="2.2" fill={spec.accent} />
        </g>
      );
    case 'crown':
      return (
        <polygon
          points="33,30 37,16 45,24 50,14 55,24 63,16 67,30"
          fill={spec.accent}
          stroke="#0F172A"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      );
    default:
      return null;
  }
}

function renderOutfit(spec: AnimatedAvatarSpec) {
  return (
    <g>
      <path d="M22 98 C22 76 34 71 50 71 C66 71 78 76 78 98 Z" fill={spec.outfitColor} />
      {spec.outfit === 'labcoat' && (
        <path d="M40 72 L50 96 L60 72" fill="#CBD5E1" opacity="0.7" />
      )}
      {spec.outfit === 'blazer' && (
        <g>
          <polygon points="41,72 50,94 59,72" fill="#FFFFFF" />
          <polygon points="48,74 52,74 51,88 49,88" fill={spec.accent} />
        </g>
      )}
      {spec.outfit === 'hoodie' && (
        <g stroke={spec.accent} strokeWidth="1.8" strokeLinecap="round">
          <line x1="44" y1="77" x2="44" y2="89" />
          <line x1="56" y1="77" x2="56" y2="89" />
        </g>
      )}
      {spec.outfit === 'cybersuit' && (
        <path d="M36 78 L50 86 L64 78" fill="none" stroke={spec.accent} strokeWidth="2.2" />
      )}
      {spec.outfit === 'techvest' && (
        <g>
          <rect x="33" y="75" width="34" height="22" rx="4" fill="#0F172A" opacity="0.3" />
          <line x1="50" y1="74" x2="50" y2="96" stroke={spec.accent} strokeWidth="2" />
        </g>
      )}
      {spec.outfit === 'eetee' && (
        <path d="M48 79 L44 86 L49 86 L47 93 L55 84 L50 84 Z" fill={spec.accent} />
      )}
    </g>
  );
}

function renderProp(spec: AnimatedAvatarSpec) {
  switch (spec.prop) {
    case 'bolt':
      return (
        <g className="ee-anim-spark">
          <path d="M84 15 L77 25 L82 25 L79 34 L89 22 L84 22 Z" fill={spec.accent} stroke="#0F172A" strokeWidth="0.9" />
        </g>
      );
    case 'oscilloscope':
      return (
        <g className="ee-anim-float">
          <rect x="72" y="70" width="22" height="16" rx="3" fill="#0F172A" stroke={spec.accent} strokeWidth="1.4" />
          <path d="M75 78 Q78 73 81 78 T87 78 T91 78" fill="none" stroke="#22D3EE" strokeWidth="1.5" />
        </g>
      );
    case 'coil':
      return (
        <g className="ee-anim-float" stroke={spec.accent} strokeWidth="1.8" fill="none">
          <ellipse cx="83" cy="24" rx="6" ry="2.5" />
          <ellipse cx="83" cy="28" rx="6" ry="2.5" />
          <ellipse cx="83" cy="32" rx="6" ry="2.5" />
        </g>
      );
    case 'resistor':
      return (
        <g className="ee-anim-float">
          <line x1="72" y1="24" x2="92" y2="24" stroke="#CBD5E1" strokeWidth="1.8" />
          <rect x="76" y="20" width="12" height="8" rx="2" fill="#FDE68A" stroke="#78350F" strokeWidth="1" />
          <line x1="79" y1="20" x2="79" y2="28" stroke="#DC2626" strokeWidth="1.6" />
          <line x1="82" y1="20" x2="82" y2="28" stroke="#1E40AF" strokeWidth="1.6" />
          <line x1="85" y1="20" x2="85" y2="28" stroke="#CA8A04" strokeWidth="1.6" />
        </g>
      );
    case 'gamepad':
      return (
        <g className="ee-anim-float">
          <rect x="72" y="72" width="21" height="13" rx="6" fill="#1E293B" stroke={spec.accent} strokeWidth="1.4" />
          <circle cx="87" cy="77" r="1.3" fill={spec.accent} />
          <circle cx="84" cy="80" r="1.3" fill="#38BDF8" />
          <line x1="76" y1="78.5" x2="80" y2="78.5" stroke="#FFFFFF" strokeWidth="1.5" />
          <line x1="78" y1="76.5" x2="78" y2="80.5" stroke="#FFFFFF" strokeWidth="1.5" />
        </g>
      );
    case 'holoring':
      return (
        <g className="ee-anim-glow">
          <circle cx="82" cy="24" r="7" fill="none" stroke={spec.accent} strokeWidth="1.6" strokeDasharray="3 2" />
          <circle cx="82" cy="24" r="2.5" fill={spec.accent} />
        </g>
      );
    case 'coffee':
      return (
        <g className="ee-anim-float">
          <rect x="75" y="72" width="14" height="15" rx="3" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.4" />
          <path d="M89 75 C93 75 93 83 89 83" fill="none" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="77" y="75" width="10" height="4" fill="#92400E" />
        </g>
      );
    case 'star':
      return (
        <polygon
          points="83,16 85,21 90,21 86,24 87,29 83,26 79,29 80,24 76,21 81,21"
          fill={spec.accent}
          className="ee-anim-spark"
        />
      );
    case 'soldering':
      return (
        <g className="ee-anim-float">
          <line x1="75" y1="86" x2="88" y2="72" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="89" cy="71" r="2.5" fill={spec.accent} className="ee-anim-spark" />
        </g>
      );
    default:
      return (
        <g className="ee-anim-glow">
          <circle cx="83" cy="23" r="4" fill={spec.accent} />
          <circle cx="74" cy="18" r="2" fill={spec.accent} opacity="0.7" />
        </g>
      );
  }
}

export const AvatarRenderer: React.FC<AvatarRendererProps> = ({
  avatarType,
  avatarId,
  customAvatarUrl,
  customAvatarEffect = 'none',
  size = 'md',
  animated = true,
  className = '',
  alt = 'User avatar',
}) => {
  const sizeClass = SIZE_CLASSES[size];

  if (avatarType === 'custom' && customAvatarUrl) {
    const ringClass =
      animated && customAvatarEffect === 'circuit-pulse'
        ? 'ring-2 ring-amber-400 animate-pulse'
        : animated && customAvatarEffect === 'volt-glow'
          ? 'ring-2 ring-sky-400 shadow-md shadow-sky-400/30'
          : animated && customAvatarEffect === 'cyber-scan'
            ? 'ring-2 ring-amber-300'
            : 'ring-1 ring-slate-200 dark:ring-slate-700';

    return (
      <div
        className={`relative shrink-0 rounded-full overflow-hidden bg-slate-900 ${sizeClass} ${ringClass} ${className}`}
      >
        <img
          src={customAvatarUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover ${animated && customAvatarEffect === 'cyber-scan' ? 'ee-anim-head-bob' : ''}`}
        />
      </div>
    );
  }

  const spec = getAvatarById(avatarId);

  if (avatarId === ADMIN_CROWN_AVATAR_ID) {
    return (
      <div
        className={`relative shrink-0 rounded-full overflow-hidden select-none ring-2 ring-amber-400 shadow-md shadow-amber-400/30 ${sizeClass} ${animated ? '' : 'ee-reduced-motion'} ${className}`}
        aria-label={alt}
        title={`${spec.name} · Admin Exclusive`}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full block" role="img" aria-label={alt}>
          <defs>
            <radialGradient id="ee-admin-crown-bg" cx="50%" cy="42%" r="62%">
              <stop offset="0%" stopColor="#1E3A8A" />
              <stop offset="55%" stopColor="#0A192F" />
              <stop offset="100%" stopColor="#030712" />
            </radialGradient>
            <linearGradient id="ee-admin-crown-gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="40%" stopColor="#FACC15" />
              <stop offset="80%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
            <linearGradient id="ee-admin-crown-band" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B45309" />
              <stop offset="50%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>

          {/* Midnight Royal Backdrop */}
          <rect width="100" height="100" fill="url(#ee-admin-crown-bg)" />

          {/* Warm Radial Aura */}
          <circle
            cx="50"
            cy="52"
            r="35"
            fill="#FACC15"
            opacity="0.14"
            className="ee-anim-glow"
          />

          {/* Orbiting Electric Circuit Halo */}
          <g className="ee-anim-orbit">
            <circle
              cx="50"
              cy="50"
              r="43"
              fill="none"
              stroke="#FACC15"
              strokeWidth="1.6"
              strokeDasharray="6 4 2 4"
              opacity="0.72"
            />
            <circle cx="50" cy="7" r="2.2" fill="#FEF08A" />
            <circle cx="93" cy="50" r="2" fill="#38BDF8" />
            <circle cx="50" cy="93" r="2.2" fill="#FACC15" />
            <circle cx="7" cy="50" r="2" fill="#38BDF8" />
          </g>

          {/* Animated Live Floating Crown */}
          <g className="ee-anim-head-bob">
            {/* Soft shadow under crown */}
            <ellipse cx="50" cy="79" rx="24" ry="4" fill="#000000" opacity="0.4" />

            {/* Back crown spires for depth */}
            <polygon
              points="28,60 32,33 44,48 50,27 56,48 68,33 72,60"
              fill="#92400E"
              stroke="#451A03"
              strokeWidth="1"
              strokeLinejoin="round"
            />

            {/* Main sculpted 5-point Gold Sovereign Crown */}
            <path
              d="M21 63 L16 33 L35 48 L50 22 L65 48 L84 33 L79 63 Z"
              fill="url(#ee-admin-crown-gold)"
              stroke="#FEF08A"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />

            {/* Crown Base Diadem Band */}
            <rect
              x="20"
              y="62"
              width="60"
              height="11"
              rx="4.5"
              fill="url(#ee-admin-crown-band)"
              stroke="#FEF08A"
              strokeWidth="1.2"
            />

            {/* Crown Tip Pearls / Orbs */}
            <g className="ee-anim-crown-shimmer">
              <circle cx="16" cy="31.5" r="3.4" fill="#FEF9C3" stroke="#CA8A04" strokeWidth="1" />
              <circle cx="50" cy="20.5" r="4.3" fill="#FEF9C3" stroke="#CA8A04" strokeWidth="1.1" />
              <circle cx="84" cy="31.5" r="3.4" fill="#FEF9C3" stroke="#CA8A04" strokeWidth="1" />
            </g>

            {/* Jeweled Gems on Crown Band */}
            <g className="ee-anim-crown-shimmer">
              {/* Side Sapphire Gems */}
              <circle cx="32" cy="67.5" r="2.7" fill="#38BDF8" stroke="#0F172A" strokeWidth="0.9" />
              <circle cx="68" cy="67.5" r="2.7" fill="#38BDF8" stroke="#0F172A" strokeWidth="0.9" />
              {/* Center Royal Ruby Diamond */}
              <polygon
                points="50,63.2 54.8,67.5 50,71.8 45.2,67.5"
                fill="#F43F5E"
                stroke="#FFF1F2"
                strokeWidth="0.9"
              />
            </g>

            {/* EE Electric Lightning Crest inside Crown */}
            <path
              d="M51.5 39 L45.5 49.5 L50.5 49.5 L48.5 58 L55.5 47 L50.2 47 Z"
              fill="#FEF9C3"
              stroke="#0A192F"
              strokeWidth="0.8"
              strokeLinejoin="round"
              className="ee-anim-spark"
            />
          </g>

          {/* Twinkling Live Sparkles */}
          <g className="ee-anim-spark" fill="#FEF08A">
            <polygon points="22,20 23.4,23.2 26.6,24.6 23.4,26 22,29.2 20.6,26 17.4,24.6 20.6,23.2" />
            <polygon points="79,19 80.2,21.8 83,23 80.2,24.2 79,27 77.8,24.2 75,23 77.8,21.8" />
          </g>
        </svg>
      </div>
    );
  }

  const gradId = `ee-bg-${spec.id}`;
  const headClass = animated
    ? spec.animPreset === 'head-bob'
      ? 'ee-anim-head-bob'
      : 'ee-anim-head-tilt'
    : '';

  return (
    <div
      className={`relative shrink-0 rounded-full overflow-hidden select-none ring-1 ring-slate-900/10 dark:ring-white/15 ${sizeClass} ${animated ? '' : 'ee-reduced-motion'} ${className}`}
      aria-label={alt}
      title={`${spec.name} · ${spec.style}`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full block" role="img" aria-label={alt}>
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={spec.bgFrom} />
            <stop offset="100%" stopColor={spec.bgTo} />
          </linearGradient>
        </defs>
        <rect width="100" height="100" fill={`url(#${gradId})`} />
        <circle cx="50" cy="50" r="42" fill="none" stroke={spec.accent} strokeWidth="1.2" opacity="0.28" className="ee-anim-glow" />
        <g className={headClass}>
          {renderHairBack(spec)}
          {renderOutfit(spec)}
          {/* Neck */}
          <rect x="44" y="62" width="12" height="13" rx="5" fill={spec.skin} />
          {/* Ears */}
          <circle cx="27" cy="50" r="4.5" fill={spec.skin} />
          <circle cx="73" cy="50" r="4.5" fill={spec.skin} />
          {/* Face */}
          <rect x="28" y="30" width="44" height="39" rx="20" fill={spec.skin} />
          {spec.blush && (
            <g opacity="0.35" fill="#FB7185">
              <ellipse cx="35" cy="55" rx="4" ry="2.2" />
              <ellipse cx="65" cy="55" rx="4" ry="2.2" />
            </g>
          )}
          {spec.freckles && (
            <g fill="#9A3412" opacity="0.45">
              <circle cx="35" cy="54" r="0.9" />
              <circle cx="38" cy="55.5" r="0.9" />
              <circle cx="65" cy="54" r="0.9" />
              <circle cx="62" cy="55.5" r="0.9" />
            </g>
          )}
          {renderEyes(spec)}
          {renderMouth(spec)}
          {renderHairFront(spec)}
          {renderHeadwear(spec)}
        </g>
        {renderProp(spec)}
      </svg>
    </div>
  );
};
