import React, { useState } from 'react';
import { Crown, Lock, Sparkles, Unlock, X } from 'lucide-react';
import {
  STICKER_PACKS,
  isStickerPackUnlocked,
  type StickerDesign,
  type StickerPack,
} from '../data/stickers.ts';
import type { PublicProfile } from '../types/index.ts';
import { StickerRenderer } from './StickerRenderer.tsx';

interface CommentStickerPickerProps {
  profile: PublicProfile;
  isAdmin: boolean;
  reducedMotion?: boolean;
  selectedStickerId?: string;
  onSelectSticker: (sticker: StickerDesign) => void;
  onClose: () => void;
}

export const CommentStickerPicker: React.FC<CommentStickerPickerProps> = ({
  profile,
  isAdmin,
  reducedMotion = false,
  selectedStickerId,
  onSelectSticker,
  onClose,
}) => {
  const [activePackId, setActivePackId] = useState<string>(STICKER_PACKS[0].id);
  const [lockedNotice, setLockedNotice] = useState<string>('');

  const activePack: StickerPack =
    STICKER_PACKS.find((p) => p.id === activePackId) || STICKER_PACKS[0];
  const unlocked = isStickerPackUnlocked(activePack.id, profile, isAdmin);

  const unlockedCount = STICKER_PACKS.filter((p) =>
    isStickerPackUnlocked(p.id, profile, isAdmin),
  ).length;

  return (
    <div className="rounded-2xl ee-glass-modal p-3 sm:p-4 space-y-3 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-amber-400/20 border border-amber-400/40 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
              EE Live Animated Stickers
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {unlockedCount}/10 packs unlocked · 25 designs per pack
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/10 transition cursor-pointer"
          aria-label="Close sticker picker"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 10 Pack Selector Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {STICKER_PACKS.map((pack) => {
          const isPackUnlocked = isStickerPackUnlocked(pack.id, profile, isAdmin);
          const isActive = pack.id === activePack.id;
          return (
            <button
              key={pack.id}
              type="button"
              onClick={() => {
                setActivePackId(pack.id);
                setLockedNotice('');
              }}
              className={`shrink-0 min-h-[36px] inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-bold border transition cursor-pointer ${
                isActive
                  ? 'bg-[#0A192F] text-white border-amber-400/60 dark:bg-amber-400 dark:text-slate-950 shadow-sm'
                  : 'ee-glass-inset text-slate-700 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-slate-800/70'
              }`}
              title={pack.name}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: pack.accentColor }}
              />
              <span>
                #{pack.number} {pack.name.split(' ')[0]}
              </span>
              {pack.isFreeForAll ? (
                <span className="text-[9px] font-extrabold uppercase opacity-80">Free</span>
              ) : isPackUnlocked ? (
                <Unlock className="w-3 h-3 text-emerald-500 dark:text-emerald-600 shrink-0" />
              ) : (
                <Lock className="w-3 h-3 opacity-70 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Pack Metadata Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl ee-glass-inset px-3 py-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-extrabold text-slate-900 dark:text-white">
              Pack {activePack.number}: {activePack.name}
            </span>
            {activePack.isFreeForAll ? (
              <span className="rounded-md bg-emerald-500/15 border border-emerald-400/30 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                Available for All
              </span>
            ) : unlocked ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-400/20 border border-amber-400/40 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                <Crown className="w-3 h-3" /> Unlocked
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-500/15 border border-slate-400/30 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                <Lock className="w-3 h-3" /> Admin Exclusive
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {activePack.tagline}
          </p>
        </div>
      </div>

      {!unlocked && (
        <div className="rounded-xl bg-amber-400/15 border border-amber-400/35 px-3 py-2 text-[11px] font-medium text-amber-800 dark:text-amber-200 flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 shrink-0" />
          <span>
            {lockedNotice ||
              'Previewing exclusive pack — only an EE Admin can unlock Packs 2–10 for your account.'}
          </span>
        </div>
      )}

      {/* 25 Live Animated Stickers Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-60 overflow-y-auto pr-1">
        {activePack.stickers.map((sticker) => {
          const isSelected = selectedStickerId === sticker.id;
          return (
            <button
              key={sticker.id}
              type="button"
              onClick={() => {
                if (!unlocked) {
                  setLockedNotice(
                    `"${activePack.name}" is Admin-exclusive. Ask an Admin to grant Pack ${activePack.number}!`,
                  );
                  return;
                }
                onSelectSticker(sticker);
              }}
              className={`group relative flex flex-col items-center justify-center gap-1 rounded-xl p-2 border transition cursor-pointer ${
                isSelected
                  ? 'bg-amber-400/25 border-amber-400 ring-2 ring-amber-400/50'
                  : unlocked
                    ? 'ee-glass-inset hover:bg-white/85 dark:hover:bg-slate-800/80 hover:scale-[1.03]'
                    : 'ee-glass-inset opacity-80 hover:opacity-100'
              }`}
              title={`${sticker.name} (${sticker.badge})`}
            >
              <StickerRenderer
                sticker={sticker}
                size="md"
                animated={!reducedMotion}
                locked={!unlocked}
              />
              <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-200 truncate w-full text-center">
                {sticker.name}
              </span>
              {!unlocked && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-slate-900/75 text-white flex items-center justify-center">
                  <Lock className="w-2.5 h-2.5" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
