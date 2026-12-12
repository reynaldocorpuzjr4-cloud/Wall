import React, { useMemo, useState } from 'react';
import { Check, Crown, Lock, Search, Shuffle, Sparkles } from 'lucide-react';
import {
  ADMIN_CROWN_AVATAR,
  ADMIN_CROWN_AVATAR_ID,
  AVATAR_LIBRARY,
  AVATAR_STYLE_FILTERS,
  getAvatarById,
  type AvatarGenderTag,
  type AvatarStyleCategory,
} from '../data/avatars.ts';
import { AvatarRenderer } from './AvatarRenderer.tsx';

interface AvatarGalleryProps {
  selectedAvatarId: string;
  onSelectAvatar: (avatarId: string) => void;
  isAdmin?: boolean;
  reducedMotion?: boolean;
  onToggleReducedMotion?: () => void;
  actionLabel?: string;
  onConfirmSelection?: () => void;
}

export const AvatarGallery: React.FC<AvatarGalleryProps> = ({
  selectedAvatarId,
  onSelectAvatar,
  isAdmin = false,
  reducedMotion = false,
  onToggleReducedMotion,
  actionLabel,
  onConfirmSelection,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [styleFilter, setStyleFilter] = useState<'All' | AvatarStyleCategory>('All');
  const [genderFilter, setGenderFilter] = useState<'All' | AvatarGenderTag>('All');

  const filteredAvatars = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return AVATAR_LIBRARY.filter((av) => {
      const matchesStyle = styleFilter === 'All' || av.style === styleFilter;
      const matchesGender = genderFilter === 'All' || av.gender === genderFilter;
      const matchesSearch =
        !q ||
        av.name.toLowerCase().includes(q) ||
        av.style.toLowerCase().includes(q) ||
        av.personality.toLowerCase().includes(q) ||
        av.id.toLowerCase().includes(q);
      return matchesStyle && matchesGender && matchesSearch;
    });
  }, [searchQuery, styleFilter, genderFilter]);

  const activeSpec = getAvatarById(
    !isAdmin && selectedAvatarId === ADMIN_CROWN_AVATAR_ID ? 'ee-01' : selectedAvatarId,
  );

  const handleSelectSafe = (avatarId: string) => {
    if (avatarId === ADMIN_CROWN_AVATAR_ID && !isAdmin) return;
    onSelectAvatar(avatarId);
  };

  const handleRandomPick = () => {
    const pool = filteredAvatars.length > 0 ? filteredAvatars : AVATAR_LIBRARY;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    handleSelectSafe(pick.id);
  };

  const isCrownSelected = isAdmin && selectedAvatarId === ADMIN_CROWN_AVATAR_ID;

  return (
    <div className="space-y-5">
      {/* Admin-Only Exclusive Royal Crown Live Avatar */}
      {isAdmin ? (
        <button
          type="button"
          onClick={() => handleSelectSafe(ADMIN_CROWN_AVATAR_ID)}
          className={`w-full text-left flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border p-4 sm:p-5 transition cursor-pointer ${
            isCrownSelected
              ? 'border-amber-400 bg-gradient-to-r from-[#0A192F] via-[#13294B] to-[#1E3A8A] text-white ring-2 ring-amber-400/60 shadow-lg'
              : 'border-amber-300/70 dark:border-amber-500/40 bg-gradient-to-r from-slate-900 to-[#0A192F] text-white hover:border-amber-400'
          }`}
        >
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <AvatarRenderer
              avatarType="library"
              avatarId={ADMIN_CROWN_AVATAR_ID}
              size="xl"
              animated={!reducedMotion}
              alt={ADMIN_CROWN_AVATAR.name}
            />
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-400/50 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                <Crown className="w-3.5 h-3.5" /> Admin Exclusive Live Avatar
              </span>
              <h4 className="mt-1.5 text-lg font-extrabold text-white">
                {ADMIN_CROWN_AVATAR.name}
              </h4>
              <p className="text-xs text-slate-300 max-w-md">
                {ADMIN_CROWN_AVATAR.personality}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 shrink-0">
            {isCrownSelected ? (
              <>
                <Check className="w-4 h-4" /> Selected
              </>
            ) : (
              <>
                <Crown className="w-4 h-4" /> Use Admin Crown
              </>
            )}
          </span>
        </button>
      ) : (
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
          <Lock className="w-4 h-4 text-amber-500 shrink-0" />
          <span>
            The animated <strong>Royal EE Crown</strong> live avatar is exclusive to platform Administrators and cannot be selected by student accounts.
          </span>
        </div>
      )}

      {/* Live Animated Preview Strip */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 sm:p-5 text-center sm:text-left">
        <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4">
          <AvatarRenderer
            avatarType="library"
            avatarId={activeSpec.id}
            size="xl"
            animated={!reducedMotion}
            alt={activeSpec.name}
          />
          <div>
            <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
              {activeSpec.id === ADMIN_CROWN_AVATAR_ID
                ? 'Admin Exclusive Live Avatar'
                : `Selected Animated Character · ${activeSpec.id.toUpperCase()}`}
            </p>
            <h4 className="text-lg font-bold text-slate-900 dark:text-white">{activeSpec.name}</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {activeSpec.style} · {activeSpec.gender}
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{activeSpec.personality}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 shrink-0 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleRandomPick}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Random Avatar
          </button>
          {onToggleReducedMotion && (
            <button
              type="button"
              onClick={onToggleReducedMotion}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {reducedMotion ? 'Motion: Off' : 'Motion: On'}
            </button>
          )}
          {onConfirmSelection && actionLabel && (
            <button
              type="button"
              onClick={onConfirmSelection}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A192F] dark:bg-amber-400 px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 hover:opacity-90 transition cursor-pointer whitespace-nowrap"
            >
              <Check className="w-3.5 h-3.5" />
              {actionLabel}
            </button>
          )}
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search all 50 animated avatars by name, style, or trait..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 overflow-x-auto">
          {(['All', 'Masculine', 'Feminine', 'Gender-neutral'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGenderFilter(g)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition cursor-pointer ${
                genderFilter === g
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Style Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {AVATAR_STYLE_FILTERS.map((style) => (
          <button
            key={style}
            type="button"
            onClick={() => setStyleFilter(style)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition cursor-pointer ${
              styleFilter === style
                ? 'bg-[#0A192F] dark:bg-amber-400 text-white dark:text-slate-950'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {style}
          </button>
        ))}
      </div>

      {/* 50-Avatar Responsive Grid */}
      <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
        Showing {filteredAvatars.length} of {AVATAR_LIBRARY.length} unique animated characters
      </div>

      {filteredAvatars.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
          No avatars match that filter. Try clearing your search or choosing &ldquo;All&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-3 max-h-[52vh] overflow-y-auto pr-1">
          {filteredAvatars.map((av) => {
            const isSelected = selectedAvatarId === av.id;
            return (
              <button
                key={av.id}
                type="button"
                onClick={() => handleSelectSafe(av.id)}
                className={`group relative flex flex-col items-center text-center rounded-2xl border p-3 transition cursor-pointer ${
                  isSelected
                    ? 'border-amber-400 bg-amber-50/70 dark:bg-amber-400/10 ring-2 ring-amber-400/50'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {isSelected && (
                  <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center">
                    <Check className="w-3 h-3" />
                  </span>
                )}
                <AvatarRenderer
                  avatarType="library"
                  avatarId={av.id}
                  size="lg"
                  animated={!reducedMotion}
                  alt={av.name}
                />
                <span className="mt-2 text-xs font-semibold text-slate-900 dark:text-white line-clamp-1">
                  {av.name}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                  {av.style}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
