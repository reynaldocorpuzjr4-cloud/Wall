import React from 'react';
import { getGifById, type GifDesign } from '../data/gifs.ts';

interface GifRendererProps {
  gif?: GifDesign;
  gifId?: string;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  locked?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<GifRendererProps['size']>, string> = {
  sm: 'w-28 h-[74px] rounded-xl',
  md: 'w-36 h-24 rounded-xl',
  lg: 'w-60 sm:w-64 h-40 rounded-2xl',
};

export const GifRenderer: React.FC<GifRendererProps> = ({
  gif: gifProp,
  gifId,
  size = 'lg',
  animated = true,
  locked = false,
  className = '',
}) => {
  const gif = gifProp || getGifById(gifId);
  if (!gif) return null;

  const isCompact = size === 'sm';
  const heroSizeClass =
    size === 'sm' ? 'text-2xl' : size === 'md' ? 'text-3xl' : 'text-5xl';
  const captionSizeClass =
    size === 'sm' ? 'text-[9px]' : size === 'md' ? 'text-[10px]' : 'text-xs sm:text-sm';

  const heroAnimClass = !animated
    ? ''
    : gif.scene === 'dance-bot' || gif.scene === 'disco-strobe'
      ? 'ee-gif-dance'
      : gif.scene === 'mind-blown' || gif.scene === 'fireworks'
        ? 'ee-gif-zoom-pop'
        : gif.scene === 'siren-panic' || gif.scene === 'glitch-tv'
          ? 'ee-gif-shake'
          : gif.scene === 'clap-cheer' || gif.scene === 'confetti-party'
            ? 'ee-stk-bounce-pop'
            : 'ee-stk-float';

  return (
    <div
      className={`relative overflow-hidden select-none border border-white/25 shadow-lg ${SIZE_CLASSES[size]} ${
        locked ? 'opacity-70 grayscale-[30%]' : ''
      } ${className}`}
      style={{
        background: `linear-gradient(135deg, ${gif.bg1} 0%, ${gif.bg2} 100%)`,
      }}
      title={`${gif.name} · ${gif.caption}`}
    >
      {/* Dynamic Animated Looping Scene Backdrop */}
      {gif.scene === 'warp-speed' && (
        <div
          className={`absolute inset-0 opacity-45 ${animated ? 'ee-gif-pan-bg' : ''}`}
          style={{
            backgroundImage: `radial-gradient(circle, ${gif.accent} 1.5px, transparent 1.5px)`,
            backgroundSize: '18px 18px',
          }}
        />
      )}

      {(gif.scene === 'disco-strobe' || gif.scene === 'glitch-tv') && (
        <div
          className={`absolute inset-0 opacity-35 ${animated ? 'ee-gif-strobe' : ''}`}
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, ${gif.accent}44 0 8px, transparent 8px 16px)`,
          }}
        />
      )}

      {gif.scene === 'matrix-rain' && (
        <div
          className={`absolute inset-0 opacity-35 font-mono text-[9px] leading-3 text-emerald-300 tracking-widest overflow-hidden p-1 ${
            animated ? 'ee-gif-rain-scroll' : ''
          }`}
          aria-hidden="true"
        >
          10110 01011 11001 01101 10010 01010 11100 00101 10110 01011 11001 01101
        </div>
      )}

      {gif.scene === 'radar-sweep' && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div
            className={`w-24 h-24 rounded-full border-2 opacity-35 ${animated ? 'ee-stk-spin-orbit' : ''}`}
            style={{
              borderColor: gif.accent,
              borderTopColor: '#FFFFFF',
            }}
          />
        </div>
      )}

      {(gif.scene === 'confetti-party' || gif.scene === 'gold-rain' || gif.scene === 'fireworks') && (
        <div className={`absolute inset-0 pointer-events-none ${animated ? 'ee-gif-particles' : ''}`}>
          <span
            className="absolute top-2 left-[18%] w-2 h-2 rounded-full"
            style={{ backgroundColor: gif.accent }}
          />
          <span className="absolute top-3 right-[20%] w-2 h-2 rounded-sm bg-white/80 rotate-45" />
          <span
            className="absolute bottom-8 left-[25%] w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: gif.accent }}
          />
          <span className="absolute top-7 right-[34%] w-1.5 h-1.5 rounded-full bg-amber-300" />
        </div>
      )}

      {gif.scene === 'heart-fountain' && (
        <div
          className={`absolute inset-0 pointer-events-none text-xs opacity-70 ${
            animated ? 'ee-gif-particles' : ''
          }`}
        >
          <span className="absolute top-2 left-4">💖</span>
          <span className="absolute top-3 right-5">✨</span>
          <span className="absolute bottom-8 right-4">💕</span>
        </div>
      )}

      {gif.scene === 'waveform-eq' && (
        <div className="absolute inset-x-3 bottom-7 flex items-end justify-center gap-1 opacity-40 pointer-events-none">
          {[40, 75, 55, 90, 65, 80, 45].map((h, i) => (
            <span
              key={i}
              className={`w-1.5 rounded-full ${animated ? 'ee-gif-eq-bar' : ''}`}
              style={{
                height: `${Math.round(h * (isCompact ? 0.28 : 0.45))}px`,
                backgroundColor: gif.accent,
                animationDelay: `${i * 0.12}s`,
              }}
            />
          ))}
        </div>
      )}

      {gif.scene === 'lightning-storm' && (
        <div
          className={`absolute inset-0 pointer-events-none ${animated ? 'ee-gif-flash' : ''}`}
          style={{ backgroundColor: gif.accent, opacity: 0.12 }}
        />
      )}

      {gif.scene === 'siren-panic' && (
        <div
          className={`absolute inset-0 pointer-events-none ${animated ? 'ee-gif-siren' : ''}`}
        />
      )}

      {/* Subtle Ambient Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, transparent 30%, rgba(2, 6, 23, 0.55) 100%)',
        }}
      />

      {/* Top-left GIF Badge (Facebook GIF pill style) */}
      <span className="absolute top-1.5 left-1.5 z-10 rounded-md bg-black/65 backdrop-blur-md border border-white/20 px-1.5 py-0.5 text-[9px] font-black tracking-wider text-white">
        GIF
      </span>

      {/* Animated Center Hero Visual */}
      <div className="relative z-10 h-full w-full flex flex-col items-center justify-center pb-4">
        <span
          className={`leading-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${heroSizeClass} ${heroAnimClass}`}
        >
          {gif.heroSymbol}
        </span>
      </div>

      {/* Bottom Meme/Reaction Caption Bar */}
      <div className="absolute inset-x-1.5 bottom-1.5 z-10 flex justify-center">
        <span
          className={`px-2 py-0.5 rounded-md bg-black/65 backdrop-blur-sm font-black uppercase tracking-wide text-white text-center truncate max-w-full shadow ${captionSizeClass}`}
          style={{
            textShadow: '0 1px 2px rgba(0,0,0,0.9)',
            borderBottom: `2px solid ${gif.accent}`,
          }}
        >
          {gif.caption}
        </span>
      </div>
    </div>
  );
};
