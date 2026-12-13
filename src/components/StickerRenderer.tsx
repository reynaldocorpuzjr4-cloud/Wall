import React, { useId } from 'react';
import {
  getStickerById,
  type StickerDesign,
  type StickerFrame,
  type StickerMotif,
} from '../data/stickers.ts';

interface StickerRendererProps {
  sticker?: StickerDesign;
  stickerId?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  locked?: boolean;
  className?: string;
}

const SIZE_MAP: Record<NonNullable<StickerRendererProps['size']>, string> = {
  xs: 'w-9 h-9',
  sm: 'w-12 h-12',
  md: 'w-16 h-16',
  lg: 'w-24 h-24',
  xl: 'w-28 h-28',
};

function renderFrameShape(frame: StickerFrame, gradId: string, accent: string): React.ReactNode {
  switch (frame) {
    case 'hex-chip':
      return (
        <g>
          {/* Chip pins */}
          <path
            d="M16 26H10M16 40H10M16 54H10M64 26H70M64 40H70M64 54H70M28 14V8M40 14V8M52 14V8M28 66V72M40 66V72M52 66V72"
            stroke={accent}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.85"
          />
          <polygon
            points="40,11 66,24 66,56 40,69 14,56 14,24"
            fill={`url(#${gradId})`}
            stroke={accent}
            strokeWidth="2.2"
          />
        </g>
      );
    case 'bolt-shield':
      return (
        <path
          d="M40 8L67 18V39C67 55 55 66 40 72C25 66 13 55 13 39V18L40 8Z"
          fill={`url(#${gradId})`}
          stroke={accent}
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
      );
    case 'neon-badge':
      return (
        <rect
          x="10"
          y="12"
          width="60"
          height="56"
          rx="16"
          fill={`url(#${gradId})`}
          stroke={accent}
          strokeWidth="2.4"
        />
      );
    case 'star-burst':
      return (
        <polygon
          points="40,7 48,18 62,13 60,27 73,34 63,45 69,58 55,60 51,73 40,65 29,73 25,60 11,58 17,45 7,34 20,27 18,13 32,18"
          fill={`url(#${gradId})`}
          stroke={accent}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      );
    case 'cloud-bubble':
      return (
        <path
          d="M22 60H57C64 60 69 54.5 69 48C69 42 64.5 37 59 36.2C57.5 24 47.5 16 36.5 16C26 16 17.8 23.5 16.5 33.8C11.5 35.5 8 40.5 8 46.2C8 53.8 14.2 60 22 60Z"
          fill={`url(#${gradId})`}
          stroke={accent}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      );
    case 'crystal':
      return (
        <polygon
          points="40,7 64,22 69,48 40,73 11,48 16,22"
          fill={`url(#${gradId})`}
          stroke={accent}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      );
    case 'oscilloscope':
      return (
        <g>
          <rect
            x="9"
            y="14"
            width="62"
            height="50"
            rx="12"
            fill={`url(#${gradId})`}
            stroke={accent}
            strokeWidth="2.4"
          />
          <path
            d="M14 39H66M40 18V60"
            stroke="#FFFFFF"
            strokeWidth="0.7"
            strokeDasharray="2 3"
            opacity="0.3"
          />
        </g>
      );
    case 'heart-core':
      return (
        <path
          d="M40 70C40 70 11 53.5 11 32.5C11 21.5 19.5 14 29 14C34.5 14 38.2 17 40 21C41.8 17 45.5 14 51 14C60.5 14 69 21.5 69 32.5C69 53.5 40 70 40 70Z"
          fill={`url(#${gradId})`}
          stroke={accent}
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
      );
    case 'crown-crest':
      return (
        <g>
          <circle cx="40" cy="42" r="28" fill={`url(#${gradId})`} stroke={accent} strokeWidth="2.3" />
          <path
            d="M23 19L27 10L34 16L40 8L46 16L53 10L57 19Z"
            fill={accent}
            stroke="#92400E"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>
      );
    case 'orb':
    default:
      return (
        <circle
          cx="40"
          cy="40"
          r="29"
          fill={`url(#${gradId})`}
          stroke={accent}
          strokeWidth="2.4"
        />
      );
  }
}

function renderMotifArt(
  motif: StickerMotif,
  accent: string,
  ink: string,
  animated: boolean,
): React.ReactNode {
  const pulse = animated ? 'ee-anim-spark' : '';

  switch (motif) {
    case 'volt-bolt':
      return (
        <g>
          <path
            d="M44 17L27 40H38L34 59L53 35H41L44 17Z"
            fill="#FFFFFF"
            stroke={ink}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="25" cy="27" r="2.2" fill={accent} className={pulse} />
          <circle cx="55" cy="49" r="2.5" fill={accent} className={pulse} />
        </g>
      );

    case 'espresso-cup':
    case 'espresso-iv':
    case 'coffee-love':
      return (
        <g>
          <path
            d="M29 22C29 19 32 19 32 16M39 21C39 18 42 18 42 15M48 22C48 19 51 19 51 16"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.85"
            className={pulse}
          />
          <path
            d="M25 27H51V44C51 50.5 45.5 55 38 55C30.5 55 25 50.5 25 44V27Z"
            fill="#FFFFFF"
            stroke={ink}
            strokeWidth="2"
          />
          <path
            d="M51 31H55.5C57.8 31 59 33 59 35.8C59 38.6 57.5 41 55 41H51"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          {motif === 'coffee-love' ? (
            <path d="M38 46C38 46 32 42 32 38C32 36 33.8 34.5 35.6 34.5C36.8 34.5 37.6 35.2 38 36C38.4 35.2 39.2 34.5 40.4 34.5C42.2 34.5 44 36 44 38C44 42 38 46 38 46Z" fill="#F43F5E" />
          ) : motif === 'espresso-iv' ? (
            <path d="M39 32L34 40H39L37 47L43 38H38.5L39 32Z" fill="#F59E0B" />
          ) : (
            <circle cx="38" cy="40" r="4.5" fill="#78350F" />
          )}
        </g>
      );

    case 'sine-wave':
    case 'oscilloscope-screen':
      return (
        <g>
          <rect x="20" y="25" width="40" height="26" rx="5" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.8" />
          <path
            d="M23 38C26 28 30 28 33 38C36 48 40 48 43 38C46 28 50 28 53 38C54.5 42 56 42 57 38"
            fill="none"
            stroke={accent}
            strokeWidth="2.8"
            strokeLinecap="round"
            className={pulse}
          />
        </g>
      );

    case 'happy-resistor':
      return (
        <g>
          <path d="M16 39H24M56 39H64" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <rect x="23" y="30" width="34" height="18" rx="6" fill="#FEF3C7" stroke={ink} strokeWidth="2" />
          <rect x="28" y="30" width="3.5" height="18" fill="#EF4444" />
          <rect x="35" y="30" width="3.5" height="18" fill="#8B5CF6" />
          <rect x="42" y="30" width="3.5" height="18" fill="#F59E0B" />
          <rect x="49" y="30" width="3" height="18" fill="#FACC15" />
          <circle cx="33" cy="39" r="1.4" fill={ink} />
          <circle cx="46" cy="39" r="1.4" fill={ink} />
          <path d="M36 43Q39.5 46 43 43" stroke={ink} strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </g>
      );

    case 'breadboard':
    case 'microchip':
      return (
        <g>
          <rect x="24" y="23" width="32" height="32" rx="5" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2" />
          <path
            d="M19 29H24M19 39H24M19 49H24M56 29H61M56 39H61M56 49H61M30 18V23M40 18V23M50 18V23M30 55V60M40 55V60M50 55V60"
            stroke={accent}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <rect x="31" y="30" width="18" height="18" rx="3" fill={accent} opacity="0.9" className={pulse} />
          <circle cx="40" cy="39" r="4" fill="#0F172A" />
        </g>
      );

    case 'glow-bulb':
      return (
        <g>
          <path d="M40 14V18M24 21L27 24M56 21L53 24M20 35H24M56 35H60" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" className={pulse} />
          <path
            d="M32 45C29 42 27 38.5 27 34C27 26.8 32.8 21 40 21C47.2 21 53 26.8 53 34C53 38.5 51 42 48 45L46.5 49H33.5L32 45Z"
            fill="#FEF08A"
            stroke={ink}
            strokeWidth="2"
          />
          <path d="M36 37L39 32L41 37L44 32" stroke="#D97706" strokeWidth="2" fill="none" strokeLinecap="round" />
          <rect x="34" y="50" width="12" height="5.5" rx="2" fill="#94A3B8" stroke={ink} strokeWidth="1.5" />
        </g>
      );

    case 'soldering-iron':
      return (
        <g>
          <path d="M22 54L36 40" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />
          <path d="M22 54L36 40" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          <path d="M36 40L52 24" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
          <path d="M52 24L59 17" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="60" cy="16" r="3" fill="#FEF08A" className={pulse} />
        </g>
      );

    case 'battery-full':
    case 'battery-low':
      return (
        <g>
          <rect x="23" y="26" width="32" height="24" rx="4.5" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2.2" />
          <rect x="55" y="33" width="4.5" height="10" rx="1.5" fill="#FFFFFF" />
          {motif === 'battery-full' ? (
            <>
              <rect x="27" y="30" width="7" height="16" rx="1.5" fill="#34D399" />
              <rect x="36" y="30" width="7" height="16" rx="1.5" fill="#34D399" />
              <rect x="45" y="30" width="7" height="16" rx="1.5" fill="#34D399" className={pulse} />
            </>
          ) : (
            <rect x="27" y="30" width="7" height="16" rx="1.5" fill="#F43F5E" className={pulse} />
          )}
        </g>
      );

    case 'tesla-coil':
    case 'transformer':
      return (
        <g>
          <rect x="35" y="28" width="10" height="24" rx="2" fill="#E2E8F0" stroke={ink} strokeWidth="1.8" />
          <path d="M33 33H47M33 39H47M33 45H47" stroke={ink} strokeWidth="1.6" />
          <ellipse cx="40" cy="25" rx="11" ry="4.5" fill={accent} stroke={ink} strokeWidth="1.8" />
          <path d="M25 22L18 16M55 22L62 16M40 19L42 12" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" className={pulse} />
        </g>
      );

    case 'capacitor-pop':
    case 'blown-fuse':
    case 'magic-smoke':
      return (
        <g>
          <circle cx="33" cy="31" r="8" fill="#FFFFFF" opacity="0.9" className={pulse} />
          <circle cx="45" cy="28" r="9" fill="#FFFFFF" opacity="0.95" />
          <circle cx="49" cy="37" r="7" fill={accent} opacity="0.85" />
          <rect x="29" y="37" width="22" height="16" rx="4" fill="#334155" stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M35 42L45 49M45 42L35 49" stroke="#FB7185" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );

    case 'ammeter':
      return (
        <g>
          <circle cx="40" cy="39" r="17" fill="#FFFFFF" stroke={ink} strokeWidth="2.2" />
          <path d="M27 42A13 13 0 0 1 53 42" fill="none" stroke="#94A3B8" strokeWidth="2" />
          <path d="M40 43L49 30" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" className={pulse} />
          <circle cx="40" cy="43" r="3" fill={ink} />
        </g>
      );

    case 'cyber-visor':
    case 'focus-visor':
      return (
        <g>
          <rect x="19" y="28" width="42" height="19" rx="8" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M24 37H36L39 33L42 41L45 37H56" fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" className={pulse} />
        </g>
      );

    case 'binary-pulse':
      return (
        <g fill="#FFFFFF" fontFamily="monospace" fontWeight="bold" fontSize="13">
          <text x="23" y="33" className={pulse}>1011</text>
          <text x="23" y="49" fill={accent}>0101</text>
        </g>
      );

    case 'glitch-cube':
      return (
        <g>
          <polygon points="40,19 56,28 56,47 40,56 24,47 24,28" fill={accent} stroke="#FFFFFF" strokeWidth="2" />
          <path d="M24 28L40 37L56 28M40 37V56" stroke={ink} strokeWidth="2" fill="none" />
          <rect x="27" y="33" width="12" height="3" fill="#F43F5E" className={pulse} />
        </g>
      );

    case 'laser-node':
    case 'quantum-atom':
      return (
        <g>
          <ellipse cx="40" cy="39" rx="18" ry="7" fill="none" stroke="#FFFFFF" strokeWidth="1.8" transform="rotate(30 40 39)" />
          <ellipse cx="40" cy="39" rx="18" ry="7" fill="none" stroke={accent} strokeWidth="1.8" transform="rotate(-30 40 39)" />
          <ellipse cx="40" cy="39" rx="7" ry="18" fill="none" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.7" />
          <circle cx="40" cy="39" r="5" fill="#FFFFFF" className={pulse} />
        </g>
      );

    case 'circuit-heart':
    case 'blush-spark':
    case 'sweet-note':
      return (
        <g>
          <path
            d="M40 56C40 56 22 45 22 32.5C22 26 27 21.5 33 21.5C36.4 21.5 38.8 23.2 40 25.5C41.2 23.2 43.6 21.5 47 21.5C53 21.5 58 26 58 32.5C58 45 40 56 40 56Z"
            fill="#FFFFFF"
            stroke={ink}
            strokeWidth="2"
          />
          <path
            d="M27 36H34L37 30L40 42L43 33L46 36H53"
            fill="none"
            stroke="#E11D48"
            strokeWidth="2.2"
            strokeLinecap="round"
            className={pulse}
          />
        </g>
      );

    case 'magnet-love':
    case 'partner-plug':
      return (
        <g>
          <path
            d="M27 24V39C27 46 32.8 52 40 52C47.2 52 53 46 53 39V24"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M27 24V39C27 46 32.8 52 40 52C47.2 52 53 46 53 39V24"
            fill="none"
            stroke="#F43F5E"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <rect x="23" y="21" width="8" height="6" rx="1.5" fill="#E2E8F0" />
          <rect x="49" y="21" width="8" height="6" rx="1.5" fill="#E2E8F0" />
          <circle cx="40" cy="34" r="3.5" fill={accent} className={pulse} />
        </g>
      );

    case 'tangled-wire':
      return (
        <g fill="none" strokeWidth="3" strokeLinecap="round">
          <path d="M21 44C26 24 38 52 43 26C48 16 58 48 59 34" stroke="#FFFFFF" />
          <path d="M20 32C30 50 42 22 50 46C55 50 60 36 58 28" stroke={accent} className={pulse} />
        </g>
      );

    case 'panic-laplace':
    case 'calculator-cry':
      return (
        <g>
          <rect x="26" y="21" width="28" height="35" rx="5" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="30" y="25" width="20" height="9" rx="2" fill={accent} />
          <circle cx="33" cy="40" r="2" fill="#FFFFFF" />
          <circle cx="40" cy="40" r="2" fill="#FFFFFF" />
          <circle cx="47" cy="40" r="2" fill="#FFFFFF" />
          <circle cx="33" cy="48" r="2" fill="#FFFFFF" />
          <circle cx="40" cy="48" r="2" fill="#FFFFFF" />
          <rect x="45" y="45.5" width="4" height="5" rx="1" fill="#F43F5E" className={pulse} />
        </g>
      );

    case 'all-nighter':
    case 'study-lamp':
      return (
        <g>
          <path
            d="M44 21C35.5 21 29 27.5 29 36C29 44.5 35.5 51 44 51C47.5 51 50.6 49.9 53 48C46.5 47.5 41.5 42.2 41.5 36C41.5 29.8 46.5 24.5 53 24C50.6 22.1 47.5 21 44 21Z"
            fill="#FEF08A"
            stroke={ink}
            strokeWidth="1.8"
          />
          <circle cx="53" cy="31" r="2.2" fill="#FFFFFF" className={pulse} />
          <circle cx="56" cy="41" r="1.6" fill="#FFFFFF" className={pulse} />
        </g>
      );

    case 'alarm-clock':
      return (
        <g>
          <circle cx="40" cy="40" r="15" fill="#FFFFFF" stroke={ink} strokeWidth="2.2" />
          <path d="M24 26L29 22M56 26L51 22" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M40 31V40L47 43" stroke="#EF4444" strokeWidth="2.4" strokeLinecap="round" className={pulse} />
        </g>
      );

    case 'clutch-a-plus':
    case 'formula-scroll':
      return (
        <g>
          <rect x="24" y="21" width="32" height="36" rx="5" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
          <text x="30" y="44" fill="#DC2626" fontFamily="sans-serif" fontWeight="900" fontSize="18">
            A+
          </text>
          <circle cx="51" cy="26" r="3" fill={accent} className={pulse} />
        </g>
      );

    case 'servo-bot':
    case 'led-eyes':
      return (
        <g>
          <line x1="40" y1="17" x2="40" y2="24" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="40" cy="16" r="3" fill={accent} className={pulse} />
          <rect x="23" y="24" width="34" height="27" rx="8" fill="#E2E8F0" stroke={ink} strokeWidth="2" />
          <rect x="28" y="30" width="24" height="10" rx="4" fill="#0F172A" />
          <circle cx="34" cy="35" r="2.6" fill={accent} className={pulse} />
          <circle cx="46" cy="35" r="2.6" fill={accent} className={pulse} />
          <path d="M34 45H46" stroke={ink} strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    case 'mecha-cat':
      return (
        <g>
          <polygon points="24,29 27,17 35,25" fill="#E2E8F0" stroke={ink} strokeWidth="1.8" />
          <polygon points="56,29 53,17 45,25" fill="#E2E8F0" stroke={ink} strokeWidth="1.8" />
          <rect x="24" y="25" width="32" height="25" rx="10" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
          <circle cx="33" cy="36" r="2.6" fill="#0EA5E9" className={pulse} />
          <circle cx="47" cy="36" r="2.6" fill="#0EA5E9" className={pulse} />
          <path d="M37 42Q40 45 43 42" stroke={ink} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </g>
      );

    case 'drone-bot':
    case 'star-probe':
      return (
        <g>
          <path d="M20 28H33M47 28H60" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" className={pulse} />
          <circle cx="40" cy="39" r="11" fill="#E2E8F0" stroke={ink} strokeWidth="2" />
          <circle cx="40" cy="39" r="5" fill={accent} className={pulse} />
          <path d="M29 49L25 55M51 49L55 55" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );

    case 'radar-dish':
      return (
        <g>
          <circle cx="40" cy="39" r="16" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="40" cy="39" r="10" fill="none" stroke={accent} strokeWidth="1.3" opacity="0.6" />
          <path d="M40 39L51 28" stroke={accent} strokeWidth="2.5" strokeLinecap="round" className={pulse} />
          <circle cx="40" cy="39" r="2.5" fill="#FFFFFF" />
        </g>
      );

    case 'grad-cap':
      return (
        <g>
          <polygon points="40,21 61,31 40,41 19,31" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M28 36V47C28 50.5 33.4 53 40 53C46.6 53 52 50.5 52 47V36" fill="#1E293B" stroke="#FFFFFF" strokeWidth="1.6" />
          <path d="M57 33V48" stroke={accent} strokeWidth="2.5" strokeLinecap="round" className={pulse} />
          <circle cx="57" cy="49" r="2.5" fill={accent} />
        </g>
      );

    case 'ree-shield':
    case 'platinum-crest':
      return (
        <g>
          <path d="M40 20L55 26V39C55 48 48.5 54 40 57C31.5 54 25 48 25 39V26L40 20Z" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
          <path d="M41.5 27L34 39H40L38.5 49L46 37H40.5L41.5 27Z" fill={accent} stroke={ink} strokeWidth="1.2" className={pulse} />
        </g>
      );

    case 'gold-medal':
    case 'champion-cup':
      return (
        <g>
          <path d="M28 24H52V35C52 42 46.8 47 40 47C33.2 47 28 42 28 35V24Z" fill="#FDE047" stroke={ink} strokeWidth="2" />
          <path d="M28 27H23C22 33 25 37 28 37M52 27H57C58 33 55 37 52 37" fill="none" stroke="#FEF08A" strokeWidth="2.4" />
          <rect x="37" y="47" width="6" height="6" fill="#FBBF24" />
          <rect x="32" y="53" width="16" height="4" rx="1.5" fill="#FFFFFF" stroke={ink} strokeWidth="1.4" />
          <circle cx="40" cy="34" r="3" fill="#FFFFFF" className={pulse} />
        </g>
      );

    case 'aurora-ring':
    case 'plasma-orb':
      return (
        <g>
          <circle cx="40" cy="39" r="14" fill="#FFFFFF" opacity="0.25" />
          <circle cx="40" cy="39" r="9" fill={accent} stroke="#FFFFFF" strokeWidth="2" className={pulse} />
          <ellipse cx="40" cy="39" rx="20" ry="6" fill="none" stroke="#FFFFFF" strokeWidth="2" transform="rotate(-18 40 39)" />
        </g>
      );

    case 'rocket-arc':
      return (
        <g>
          <path d="M40 17C47 24 49 34 46 46H34C31 34 33 24 40 17Z" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
          <circle cx="40" cy="31" r="4" fill={accent} />
          <path d="M34 41L27 49H34M46 41L53 49H46" fill="#F43F5E" />
          <path d="M36 47L40 57L44 47Z" fill="#FACC15" className={pulse} />
        </g>
      );

    case 'diamond-volt':
      return (
        <g>
          <polygon points="30,24 50,24 58,34 40,56 22,34" fill="#E0F2FE" stroke={ink} strokeWidth="2" />
          <path d="M22 34H58M30 24L35 34L40 56L45 34L50 24" fill="none" stroke="#38BDF8" strokeWidth="1.6" />
          <circle cx="40" cy="31" r="3" fill="#FFFFFF" className={pulse} />
        </g>
      );

    case 'royal-crown':
    case 'vip-scepter':
    default:
      return (
        <g>
          <path
            d="M23 47L26 27L34 36L40 23L46 36L54 27L57 47H23Z"
            fill="#FEF08A"
            stroke={ink}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="40" cy="21" r="2.6" fill="#FFFFFF" className={pulse} />
          <circle cx="26" cy="25" r="2" fill="#FFFFFF" />
          <circle cx="54" cy="25" r="2" fill="#FFFFFF" />
          <circle cx="40" cy="40" r="3" fill="#E11D48" />
        </g>
      );
  }
}

export const StickerRenderer: React.FC<StickerRendererProps> = ({
  sticker: stickerProp,
  stickerId,
  size = 'lg',
  animated = true,
  locked = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const sticker = stickerProp || getStickerById(stickerId);
  if (!sticker) return null;

  const gradId = `stkGrad-${uid}`;
  const animClass = animated ? `ee-stk-${sticker.animation}` : '';

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${SIZE_MAP[size]} ${animClass} ${
        locked ? 'opacity-65 grayscale-[35%]' : ''
      } ${className}`}
      title={`${sticker.name} (${sticker.badge})`}
    >
      <svg
        viewBox="0 0 80 80"
        className="w-full h-full drop-shadow-[0_6px_12px_rgba(15,23,42,0.22)]"
        aria-label={sticker.name}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={sticker.palette.bgStart} />
            <stop offset="100%" stopColor={sticker.palette.bgEnd} />
          </linearGradient>
        </defs>

        {/* Orbiting live micro-particles */}
        <g className={animated ? 'ee-stk-spin-orbit' : ''}>
          <circle cx="10" cy="14" r="2" fill={sticker.palette.accent} opacity="0.9" />
          <circle cx="71" cy="18" r="1.6" fill="#FFFFFF" opacity="0.85" />
          <circle cx="69" cy="63" r="2.2" fill={sticker.palette.accent} opacity="0.8" />
          <circle cx="12" cy="64" r="1.5" fill="#FFFFFF" opacity="0.75" />
        </g>

        <g transform={`rotate(${sticker.tiltDeg} 40 40)`}>
          {renderFrameShape(sticker.frame, gradId, sticker.palette.accent)}
          {/* Specular glass reflection */}
          <ellipse
            cx="32"
            cy="22"
            rx="13"
            ry="4.5"
            fill="#FFFFFF"
            opacity="0.22"
            transform="rotate(-14 32 22)"
          />
          {renderMotifArt(sticker.motif, sticker.palette.accent, sticker.palette.ink, animated)}
        </g>

        {/* Bottom Callout Pill Banner inside sticker artwork */}
        <g>
          <rect
            x="16"
            y="60"
            width="48"
            height="14"
            rx="7"
            fill="#0F172A"
            stroke={sticker.palette.accent}
            strokeWidth="1.5"
          />
          <text
            x="40"
            y="70"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Outfit, sans-serif"
            fontWeight="800"
            fontSize="7.4"
            letterSpacing="0.5"
          >
            {sticker.badge.slice(0, 8)}
          </text>
        </g>
      </svg>
    </div>
  );
};
