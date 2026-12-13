import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Film,
  Lock,
  Plus,
  Search,
  Sparkles,
  Sticker,
  X,
} from 'lucide-react';
import {
  GIF_PACKS,
  isGifPackUnlocked,
  type GifDesign,
  type GifPack,
} from '../data/gifs.ts';
import {
  STICKER_PACKS,
  isStickerPackUnlocked,
  type StickerDesign,
  type StickerPack,
} from '../data/stickers.ts';
import type { PublicProfile } from '../types/index.ts';
import { GifRenderer } from './GifRenderer.tsx';
import { StickerRenderer } from './StickerRenderer.tsx';

export type MediaPickerTab = 'stickers' | 'gifs';

interface CommentStickerPickerProps {
  profile: PublicProfile;
  isAdmin: boolean;
  initialTab?: MediaPickerTab;
  reducedMotion?: boolean;
  selectedStickerId?: string;
  selectedGifId?: string;
  onSelectSticker: (sticker: StickerDesign) => void;
  onSelectGif: (gif: GifDesign) => void;
  onClose: () => void;
}

export const CommentStickerPicker: React.FC<CommentStickerPickerProps> = ({
  profile,
  isAdmin,
  initialTab = 'stickers',
  reducedMotion = false,
  selectedStickerId,
  selectedGifId,
  onSelectSticker,
  onSelectGif,
  onClose,
}) => {
  const [mode, setMode] = useState<MediaPickerTab>(initialTab);
  const [activeStickerPackId, setActiveStickerPackId] = useState<string>(STICKER_PACKS[0].id);
  const [activeGifPackId, setActiveGifPackId] = useState<string>(GIF_PACKS[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [storeView, setStoreView] = useState(false);
  const [lockedNotice, setLockedNotice] = useState('');

  const activeStickerPack: StickerPack =
    STICKER_PACKS.find((p) => p.id === activeStickerPackId) || STICKER_PACKS[0];
  const activeGifPack: GifPack =
    GIF_PACKS.find((p) => p.id === activeGifPackId) || GIF_PACKS[0];

  const isActiveStickerUnlocked = isStickerPackUnlocked(activeStickerPack.id, profile, isAdmin);
  const isActiveGifUnlocked = isGifPackUnlocked(activeGifPack.id, profile, isAdmin);

  const unlockedStickerCount = STICKER_PACKS.filter((p) =>
    isStickerPackUnlocked(p.id, profile, isAdmin),
  ).length;
  const unlockedGifCount = GIF_PACKS.filter((p) =>
    isGifPackUnlocked(p.id, profile, isAdmin),
  ).length;

  const trimmedSearch = searchQuery.trim().toLowerCase();

  const matchingStickers = useMemo(() => {
    if (!trimmedSearch) return activeStickerPack.stickers;
    const all: StickerDesign[] = [];
    for (const pack of STICKER_PACKS) {
      for (const s of pack.stickers) {
        if (
          s.name.toLowerCase().includes(trimmedSearch) ||
          s.badge.toLowerCase().includes(trimmedSearch)
        ) {
          all.push(s);
        }
      }
    }
    return all;
  }, [activeStickerPack, trimmedSearch]);

  const matchingGifs = useMemo(() => {
    if (!trimmedSearch) return activeGifPack.gifs;
    const all: GifDesign[] = [];
    for (const pack of GIF_PACKS) {
      for (const g of pack.gifs) {
        if (
          g.name.toLowerCase().includes(trimmedSearch) ||
          g.caption.toLowerCase().includes(trimmedSearch)
        ) {
          all.push(g);
        }
      }
    }
    return all;
  }, [activeGifPack, trimmedSearch]);

  return (
    <div className="rounded-2xl ee-glass-modal overflow-hidden shadow-2xl border border-white/30 dark:border-white/15">
      {/* Facebook-style Unified Media Drawer Top Bar */}
      <div className="px-3 pt-2.5 pb-2 border-b border-slate-200/60 dark:border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 rounded-xl ee-glass-inset p-1">
          <button
            type="button"
            onClick={() => {
              setMode('stickers');
              setStoreView(false);
              setLockedNotice('');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
              mode === 'stickers'
                ? 'bg-[#0A192F] text-white dark:bg-amber-400 dark:text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Sticker className="w-3.5 h-3.5" />
            <span>Stickers</span>
            <span className="text-[10px] opacity-75 font-mono">{unlockedStickerCount}/10</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('gifs');
              setStoreView(false);
              setLockedNotice('');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
              mode === 'gifs'
                ? 'bg-[#0A192F] text-white dark:bg-amber-400 dark:text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>GIFs</span>
            <span className="text-[10px] opacity-75 font-mono">{unlockedGifCount}/10</span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setStoreView((v) => !v);
              setLockedNotice('');
            }}
            className={`min-h-[32px] inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
              storeView
                ? 'bg-amber-400 text-slate-950'
                : 'ee-glass-inset text-slate-700 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-white/10'
            }`}
            title="Browse all 10 packs"
          >
            {storeView ? (
              <>
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Packs</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/10 transition cursor-pointer"
            aria-label="Close drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Facebook-style Pack Store View (Browse all 10 Packs) */}
      {storeView ? (
        <div className="p-3 space-y-2.5 max-h-72 overflow-y-auto">
          <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center justify-between">
            <span>
              {mode === 'stickers'
                ? 'Sticker Pack Store (1 Free + 9 Admin Exclusive)'
                : 'GIF Pack Store (1 Free + 9 Admin Exclusive)'}
            </span>
            <span className="text-[11px] font-mono text-slate-500">25 per pack</span>
          </div>

          {mode === 'stickers'
            ? STICKER_PACKS.map((pack) => {
                const unlocked = isStickerPackUnlocked(pack.id, profile, isAdmin);
                return (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => {
                      setActiveStickerPackId(pack.id);
                      setSearchQuery('');
                      setStoreView(false);
                    }}
                    className="w-full flex items-center justify-between gap-3 rounded-xl ee-glass-inset p-2.5 text-left hover:bg-white/80 dark:hover:bg-slate-800/80 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex items-center -space-x-2 shrink-0">
                        <StickerRenderer sticker={pack.stickers[0]} size="xs" animated={!reducedMotion} />
                        <StickerRenderer sticker={pack.stickers[1]} size="xs" animated={!reducedMotion} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                          Pack {pack.number}: {pack.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {pack.tagline}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold ${
                        pack.isFreeForAll
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : unlocked
                            ? 'bg-amber-400/20 text-amber-800 dark:text-amber-300'
                            : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {pack.isFreeForAll ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" /> Free
                        </>
                      ) : unlocked ? (
                        <>
                          <Sparkles className="w-3 h-3" /> Unlocked
                        </>
                      ) : (
                        <>
                          <Lock className="w-3 h-3" /> Admin Only
                        </>
                      )}
                    </span>
                  </button>
                );
              })
            : GIF_PACKS.map((pack) => {
                const unlocked = isGifPackUnlocked(pack.id, profile, isAdmin);
                return (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => {
                      setActiveGifPackId(pack.id);
                      setSearchQuery('');
                      setStoreView(false);
                    }}
                    className="w-full flex items-center justify-between gap-3 rounded-xl ee-glass-inset p-2.5 text-left hover:bg-white/80 dark:hover:bg-slate-800/80 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <GifRenderer
                        gif={pack.gifs[0]}
                        size="sm"
                        animated={!reducedMotion}
                        className="!w-16 !h-11 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                          Pack {pack.number}: {pack.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {pack.tagline}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold ${
                        pack.isFreeForAll
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : unlocked
                            ? 'bg-amber-400/20 text-amber-800 dark:text-amber-300'
                            : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {pack.isFreeForAll ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" /> Free
                        </>
                      ) : unlocked ? (
                        <>
                          <Sparkles className="w-3 h-3" /> Unlocked
                        </>
                      ) : (
                        <>
                          <Lock className="w-3 h-3" /> Admin Only
                        </>
                      )}
                    </span>
                  </button>
                );
              })}
        </div>
      ) : (
        <>
          {/* Facebook-style Search Input */}
          <div className="px-3 pt-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setLockedNotice('');
                }}
                placeholder={
                  mode === 'stickers'
                    ? 'Search all 250 animated stickers...'
                    : 'Search all 250 animated GIFs...'
                }
                className="w-full rounded-full ee-glass-inset pl-8 pr-8 py-1.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Lock / Exclusive Notice */}
          {((mode === 'stickers' && !isActiveStickerUnlocked && !trimmedSearch) ||
            (mode === 'gifs' && !isActiveGifUnlocked && !trimmedSearch) ||
            lockedNotice) && (
            <div className="mx-3 mt-2 rounded-xl bg-amber-400/15 border border-amber-400/35 px-3 py-1.5 text-[11px] font-medium text-amber-800 dark:text-amber-200 flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>
                {lockedNotice ||
                  'Admin Exclusive Pack · Only an EE Admin can unlock Packs 2–10 for your account.'}
              </span>
            </div>
          )}

          {/* Main Grid (Facebook Borderless Stickers OR Widescreen GIF Cards) */}
          <div className="p-3">
            {!trimmedSearch && (
              <div className="mb-2 flex items-center justify-between gap-2 text-[11px]">
                <span className="font-extrabold text-slate-800 dark:text-slate-100 truncate">
                  {mode === 'stickers'
                    ? `Pack ${activeStickerPack.number}: ${activeStickerPack.name}`
                    : `Pack ${activeGifPack.number}: ${activeGifPack.name}`}
                </span>
                <span className="text-slate-500 dark:text-slate-400 shrink-0 font-mono">
                  25 items
                </span>
              </div>
            )}

            {mode === 'stickers' ? (
              matchingStickers.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  No stickers match &ldquo;{searchQuery}&rdquo;.
                </div>
              ) : (
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-56 overflow-y-auto pr-1">
                  {matchingStickers.map((sticker) => {
                    const unlocked = isStickerPackUnlocked(sticker.packId, profile, isAdmin);
                    const isSelected = selectedStickerId === sticker.id;
                    return (
                      <button
                        key={sticker.id}
                        type="button"
                        onClick={() => {
                          if (!unlocked) {
                            setLockedNotice(
                              `Sticker "${sticker.name}" belongs to an Admin-exclusive pack. Ask an Admin to unlock it!`,
                            );
                            return;
                          }
                          onSelectSticker(sticker);
                        }}
                        className={`group relative flex flex-col items-center justify-center rounded-xl p-1.5 transition cursor-pointer ${
                          isSelected
                            ? 'bg-amber-400/25 ring-2 ring-amber-400'
                            : unlocked
                              ? 'hover:bg-white/60 dark:hover:bg-white/10 hover:scale-110'
                              : 'opacity-75 hover:opacity-100'
                        }`}
                        title={`${sticker.name} (${sticker.badge})`}
                      >
                        <StickerRenderer
                          sticker={sticker}
                          size="md"
                          animated={!reducedMotion}
                          locked={!unlocked}
                        />
                        {!unlocked && (
                          <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-slate-900/80 text-white flex items-center justify-center">
                            <Lock className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )
            ) : matchingGifs.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">
                No GIFs match &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-60 overflow-y-auto pr-1">
                {matchingGifs.map((gif) => {
                  const unlocked = isGifPackUnlocked(gif.packId, profile, isAdmin);
                  const isSelected = selectedGifId === gif.id;
                  return (
                    <button
                      key={gif.id}
                      type="button"
                      onClick={() => {
                        if (!unlocked) {
                          setLockedNotice(
                            `GIF "${gif.name}" belongs to an Admin-exclusive pack. Ask an Admin to unlock it!`,
                          );
                          return;
                        }
                        onSelectGif(gif);
                      }}
                      className={`group relative flex items-center justify-center rounded-xl transition cursor-pointer ${
                        isSelected
                          ? 'ring-2 ring-amber-400 scale-[0.98]'
                          : unlocked
                            ? 'hover:scale-[1.03]'
                            : 'opacity-80 hover:opacity-100'
                      }`}
                      title={`${gif.name} · ${gif.caption}`}
                    >
                      <GifRenderer
                        gif={gif}
                        size="sm"
                        animated={!reducedMotion}
                        locked={!unlocked}
                        className="!w-full !h-20"
                      />
                      {!unlocked && (
                        <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-slate-950/85 border border-white/20 text-white flex items-center justify-center z-20">
                          <Lock className="w-3 h-3" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Facebook-style Bottom Pack Thumbnail Dock */}
          <div className="px-2.5 py-2 border-t border-slate-200/60 dark:border-white/10 bg-white/30 dark:bg-slate-950/30 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {mode === 'stickers'
              ? STICKER_PACKS.map((pack) => {
                  const unlocked = isStickerPackUnlocked(pack.id, profile, isAdmin);
                  const isActive = pack.id === activeStickerPack.id && !trimmedSearch;
                  return (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => {
                        setActiveStickerPackId(pack.id);
                        setSearchQuery('');
                        setLockedNotice('');
                      }}
                      className={`relative shrink-0 w-11 h-11 rounded-xl flex items-center justify-center border transition cursor-pointer ${
                        isActive
                          ? 'bg-amber-400/25 border-amber-400 ring-2 ring-amber-400/40'
                          : 'ee-glass-inset hover:bg-white/80 dark:hover:bg-white/10'
                      }`}
                      title={`Pack ${pack.number}: ${pack.name}`}
                    >
                      <StickerRenderer
                        sticker={pack.stickers[0]}
                        size="xs"
                        animated={false}
                        locked={!unlocked}
                      />
                      {!unlocked && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center border border-white/25">
                          <Lock className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </button>
                  );
                })
              : GIF_PACKS.map((pack) => {
                  const unlocked = isGifPackUnlocked(pack.id, profile, isAdmin);
                  const isActive = pack.id === activeGifPack.id && !trimmedSearch;
                  return (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => {
                        setActiveGifPackId(pack.id);
                        setSearchQuery('');
                        setLockedNotice('');
                      }}
                      className={`relative shrink-0 w-14 h-10 rounded-xl overflow-hidden border transition cursor-pointer ${
                        isActive
                          ? 'border-amber-400 ring-2 ring-amber-400/50'
                          : 'border-white/20 opacity-85 hover:opacity-100'
                      }`}
                      title={`GIF Pack ${pack.number}: ${pack.name}`}
                    >
                      <GifRenderer
                        gif={pack.gifs[0]}
                        size="sm"
                        animated={false}
                        locked={!unlocked}
                        className="!w-full !h-full !rounded-none !border-0"
                      />
                      {!unlocked && (
                        <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-slate-950/90 text-white flex items-center justify-center">
                          <Lock className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
          </div>
        </>
      )}
    </div>
  );
};
