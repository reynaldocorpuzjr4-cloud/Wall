import React, { useId } from 'react';
import type { ReactionType } from '../types/index.ts';

export interface ReactionMeta {
  type: ReactionType;
  label: string;
  symbol: string;
  accentClass: string;
  glowClass: string;
}

export const REACTIONS: ReactionMeta[] = [
  {
    type: 'like',
    label: 'Volt',
    symbol: '⚡',
    accentClass: 'text-amber-600 dark:text-amber-300',
    glowClass: 'bg-amber-400/20 border-amber-400/50',
  },
  {
    type: 'love',
    label: 'Arc Love',
    symbol: '❤️‍🔥',
    accentClass: 'text-rose-600 dark:text-rose-300',
    glowClass: 'bg-rose-400/20 border-rose-400/50',
  },
  {
    type: 'haha',
    label: 'Short-Circuit',
    symbol: '🤪',
    accentClass: 'text-cyan-700 dark:text-cyan-300',
    glowClass: 'bg-cyan-400/20 border-cyan-400/50',
  },
  {
    type: 'sad',
    label: 'Low Batt',
    symbol: '🪫',
    accentClass: 'text-indigo-600 dark:text-indigo-300',
    glowClass: 'bg-indigo-400/20 border-indigo-400/50',
  },
  {
    type: 'angry',
    label: 'Overload',
    symbol: '⛈️',
    accentClass: 'text-orange-600 dark:text-orange-300',
    glowClass: 'bg-orange-500/20 border-orange-400/50',
  },
];

export function getReactionMeta(type: ReactionType): ReactionMeta {
  return REACTIONS.find((r) => r.type === type) || REACTIONS[0];
}

interface ReactionEmojiProps {
  type: ReactionType;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<ReactionEmojiProps['size']>, string> = {
  xs: 'w-4 h-4',
  sm: 'w-5 h-5',
  md: 'w-7 h-7',
  lg: 'w-9 h-9',
  xl: 'w-14 h-14',
};

export const ReactionEmoji: React.FC<ReactionEmojiProps> = ({
  type,
  size = 'sm',
  animated = true,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const sizeClass = SIZE_CLASSES[size];

  if (type === 'like') {
    // VOLT: Radiant high-voltage electric spark badge
    return (
      <svg
        viewBox="0 0 40 40"
        className={`${sizeClass} shrink-0 select-none ${animated ? 'ee-reaction-volt' : ''} ${className}`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`voltBg-${uid}`} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </radialGradient>
          <linearGradient id={`voltBolt-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#FEF9C3" />
            <stop offset="100%" stopColor="#FDE047" />
          </linearGradient>
        </defs>
        <circle cx="20" cy="20" r="18" fill={`url(#voltBg-${uid})`} stroke="#FDE68A" strokeWidth="1.5" />
        <ellipse cx="14" cy="11" rx="7" ry="3.5" fill="#FFFFFF" opacity="0.35" transform="rotate(-22 14 11)" />
        {/* Orbiting micro sparks */}
        <circle cx="9" cy="14" r="1.4" fill="#FEF9C3" className={animated ? 'ee-anim-spark' : ''} />
        <circle cx="31" cy="26" r="1.6" fill="#FEF9C3" className={animated ? 'ee-anim-spark' : ''} />
        {/* Stylized Bolt */}
        <path
          d="M22.5 7.5L12.5 21.5H19.5L17.5 32.5L28 18H21L22.5 7.5Z"
          fill={`url(#voltBolt-${uid})`}
          stroke="#92400E"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (type === 'love') {
    // ARC LOVE: Glowing neon-rose heart with an electric ECG pulse
    return (
      <svg
        viewBox="0 0 40 40"
        className={`${sizeClass} shrink-0 select-none ${animated ? 'ee-reaction-love' : ''} ${className}`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`loveBg-${uid}`} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="50%" stopColor="#E11D48" />
            <stop offset="100%" stopColor="#881337" />
          </radialGradient>
        </defs>
        <circle cx="20" cy="20" r="18" fill={`url(#loveBg-${uid})`} stroke="#FECDD3" strokeWidth="1.5" />
        <path
          d="M20 30.2C20 30.2 9.5 23.8 9.5 16.4C9.5 13 12.1 10.6 15.2 10.6C17.3 10.6 19.1 11.7 20 13.4C20.9 11.7 22.7 10.6 24.8 10.6C27.9 10.6 30.5 13 30.5 16.4C30.5 23.8 20 30.2 20 30.2Z"
          fill="#FFF1F2"
          stroke="#9F1239"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Electric ECG heartbeat line */}
        <path
          d="M12.5 18.8H16.2L18.1 15.2L20.5 22.4L22.6 17.2L24.1 18.8H27.5"
          fill="none"
          stroke="#E11D48"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="29.5" cy="10.5" r="1.5" fill="#FDE047" className={animated ? 'ee-anim-spark' : ''} />
      </svg>
    );
  }

  if (type === 'haha') {
    // SHORT-CIRCUIT: Dizzy laughing electric sphere with spiral/arc eyes & beaming grin
    return (
      <svg
        viewBox="0 0 40 40"
        className={`${sizeClass} shrink-0 select-none ${animated ? 'ee-reaction-haha' : ''} ${className}`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`hahaBg-${uid}`} cx="35%" cy="28%" r="75%">
            <stop offset="0%" stopColor="#A5F3FC" />
            <stop offset="55%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#0E7490" />
          </radialGradient>
        </defs>
        <circle cx="20" cy="20" r="18" fill={`url(#hahaBg-${uid})`} stroke="#CFFAFE" strokeWidth="1.5" />
        {/* Tiny electric antennae sparks */}
        <path d="M9 11L6 8M31 11L34 8" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" className={animated ? 'ee-anim-spark' : ''} />
        {/* Laughing squint chevron eyes */}
        <path
          d="M11.5 16.5L14.5 14L17 16.8M23 16.8L25.5 14L28.5 16.5"
          fill="none"
          stroke="#083344"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Wide laughing mouth */}
        <path
          d="M11.5 21.5H28.5C28 26.8 24.4 30.2 20 30.2C15.6 30.2 12 26.8 11.5 21.5Z"
          fill="#083344"
          stroke="#ECFEFF"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        {/* Tongue */}
        <path d="M16 27.6C17.2 25.8 22.8 25.8 24 27.6C22.8 29.1 21.4 29.7 20 29.7C18.6 29.7 17.2 29.1 16 27.6Z" fill="#FB7185" />
        {/* Spark drops */}
        <ellipse cx="9" cy="21" rx="2" ry="1.2" fill="#FEF08A" opacity="0.9" />
        <ellipse cx="31" cy="21" rx="2" ry="1.2" fill="#FEF08A" opacity="0.9" />
      </svg>
    );
  }

  if (type === 'sad') {
    // LOW BATT: Cute indigo drained-battery visor face with tear drop
    return (
      <svg
        viewBox="0 0 40 40"
        className={`${sizeClass} shrink-0 select-none ${animated ? 'ee-reaction-sad' : ''} ${className}`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`sadBg-${uid}`} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#C7D2FE" />
            <stop offset="55%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#312E81" />
          </radialGradient>
        </defs>
        <circle cx="20" cy="20" r="18" fill={`url(#sadBg-${uid})`} stroke="#E0E7FF" strokeWidth="1.5" />
        {/* Droopy sad brows & eyes */}
        <path d="M11.5 15.5L16.5 13.5M28.5 15.5L23.5 13.5" stroke="#1E1B4B" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="14.5" cy="18.2" r="2.1" fill="#1E1B4B" />
        <circle cx="25.5" cy="18.2" r="2.1" fill="#1E1B4B" />
        <circle cx="13.9" cy="17.6" r="0.7" fill="#FFFFFF" />
        <circle cx="24.9" cy="17.6" r="0.7" fill="#FFFFFF" />
        {/* Glowing teardrop */}
        <path
          d="M11 21C11 21 8.8 24.4 8.8 25.8C8.8 27 9.8 28 11 28C12.2 28 13.2 27 13.2 25.8C13.2 24.4 11 21 11 21Z"
          fill="#7DD3FC"
          className={animated ? 'ee-anim-float' : ''}
        />
        {/* Low battery mini gauge mouth */}
        <rect x="14.2" y="24.2" width="11" height="5.4" rx="1.5" fill="#1E1B4B" stroke="#E0E7FF" strokeWidth="1" />
        <rect x="25.4" y="25.7" width="1.5" height="2.4" rx="0.5" fill="#E0E7FF" />
        <rect x="15.7" y="25.5" width="2.5" height="2.8" rx="0.4" fill="#FB7185" className={animated ? 'ee-anim-spark' : ''} />
      </svg>
    );
  }

  // OVERLOAD (angry): Fiery crimson storm-charged face with lightning brows
  return (
    <svg
      viewBox="0 0 40 40"
      className={`${sizeClass} shrink-0 select-none ${animated ? 'ee-reaction-angry' : ''} ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`angryBg-${uid}`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="50%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#7F1D1D" />
        </radialGradient>
      </defs>
      <circle cx="20" cy="20" r="18" fill={`url(#angryBg-${uid})`} stroke="#FED7AA" strokeWidth="1.5" />
      {/* Sharp lightning angry brows */}
      <path
        d="M10.5 13.5L17.5 16.8M29.5 13.5L22.5 16.8"
        stroke="#450A0A"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      {/* Glowing eyes */}
      <circle cx="14.5" cy="19.2" r="2.2" fill="#FEF08A" stroke="#450A0A" strokeWidth="1" />
      <circle cx="25.5" cy="19.2" r="2.2" fill="#FEF08A" stroke="#450A0A" strokeWidth="1" />
      {/* Jagged voltage mouth */}
      <path
        d="M13 27.5L16.2 24.5L19.8 27.5L23.5 24.5L27 27.5"
        fill="none"
        stroke="#450A0A"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Top storm bolt */}
      <path
        d="M21 5.5L18.5 10.5H21.2L19.5 14"
        fill="none"
        stroke="#FEF08A"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animated ? 'ee-anim-spark' : ''}
      />
    </svg>
  );
};
