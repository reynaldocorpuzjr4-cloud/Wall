import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Crown,
  Flag,
  MessageSquare,
  Pin,
  Share2,
  SmilePlus,
  Trash2,
  X,
} from 'lucide-react';
import { ADMIN_CROWN_AVATAR_ID } from '../data/avatars.ts';
import { formatExactDate, formatRelativeTime } from '../lib/safety.ts';
import { getPostReactionForUser, togglePostReaction } from '../lib/firestoreService.ts';
import type { Post, PublicProfile, ReactionType } from '../types/index.ts';
import { AvatarRenderer } from './AvatarRenderer.tsx';
import { REACTIONS, ReactionEmoji } from './ReactionEmoji.tsx';

interface PostCardProps {
  post: Post;
  currentUserProfile: PublicProfile;
  isAdminOrMod?: boolean;
  reducedMotion?: boolean;
  isDetailView?: boolean;
  onOpenUser: (userId: string) => void;
  onOpenPost: (post: Post) => void;
  onReportPost: (post: Post) => void;
  onDeletePost?: (post: Post) => void;
  onPostUpdated?: (updated: Post) => void;
}

const LONG_PRESS_MS = 380;

export const PostCard: React.FC<PostCardProps> = ({
  post,
  currentUserProfile,
  isAdminOrMod = false,
  reducedMotion = false,
  isDetailView = false,
  onOpenUser,
  onOpenPost,
  onReportPost,
  onDeletePost,
  onPostUpdated,
}) => {
  const [myReaction, setMyReaction] = useState<ReactionType | null>(null);
  const [counts, setCounts] = useState(post.reactionCounts);
  const [showPicker, setShowPicker] = useState(false);
  const [photoPickerOpen, setPhotoPickerOpen] = useState(false);
  const [isPressingPhoto, setIsPressingPhoto] = useState(false);
  const [hoveredPhotoReaction, setHoveredPhotoReaction] = useState<ReactionType | null>(null);
  const [burstReaction, setBurstReaction] = useState<{
    type: ReactionType;
    key: number;
  } | null>(null);
  const [reacting, setReacting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);

  const contentRef = useRef<HTMLParagraphElement | null>(null);
  const pickerRef = useRef<HTMLDivElement | null>(null);
  const photoContainerRef = useRef<HTMLDivElement | null>(null);
  const pressTimerRef = useRef<number | null>(null);
  const pressStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const justLongPressedRef = useRef(false);

  useEffect(() => {
    setCounts(post.reactionCounts);
  }, [post.reactionCounts]);

  useEffect(() => {
    setExpanded(false);
    setPhotoPickerOpen(false);
    setShowPicker(false);
    setBurstReaction(null);
  }, [post.id]);

  useEffect(() => {
    if (isDetailView) {
      setIsTruncated(false);
      return;
    }

    const measure = () => {
      const el = contentRef.current;
      if (!el || expanded) return;
      setIsTruncated(el.scrollHeight > el.clientHeight + 2);
    };

    measure();
    if (typeof ResizeObserver !== 'undefined' && contentRef.current) {
      const observer = new ResizeObserver(measure);
      observer.observe(contentRef.current);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [post.content, expanded, isDetailView]);

  useEffect(() => {
    let active = true;
    getPostReactionForUser(post.id, currentUserProfile.userId).then((res) => {
      if (active) setMyReaction(res);
    });
    return () => {
      active = false;
    };
  }, [post.id, currentUserProfile.userId]);

  const clearPhotoPress = useCallback(() => {
    if (pressTimerRef.current !== null) {
      window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
    pressStartPosRef.current = null;
    setIsPressingPhoto(false);
  }, []);

  useEffect(() => {
    return () => {
      if (pressTimerRef.current !== null) {
        window.clearTimeout(pressTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!photoPickerOpen && !showPicker) return;

    const onDocPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (photoPickerOpen && photoContainerRef.current && target && !photoContainerRef.current.contains(target)) {
        setPhotoPickerOpen(false);
        setHoveredPhotoReaction(null);
      }
      if (showPicker && pickerRef.current && target && !pickerRef.current.contains(target)) {
        setShowPicker(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPhotoPickerOpen(false);
        setShowPicker(false);
        setHoveredPhotoReaction(null);
      }
    };

    document.addEventListener('pointerdown', onDocPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onDocPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [photoPickerOpen, showPicker]);

  const handleReact = async (type: ReactionType, fromPhoto = false) => {
    if (reacting) return;
    setReacting(true);
    setShowPicker(false);
    setPhotoPickerOpen(false);
    setHoveredPhotoReaction(null);
    try {
      const res = await togglePostReaction({
        post,
        actor: currentUserProfile,
        type,
      });
      setMyReaction(res.newReaction);
      setCounts(res.counts);
      if (fromPhoto && res.newReaction && post.imageUrl) {
        setBurstReaction({ type: res.newReaction, key: Date.now() });
        window.setTimeout(() => {
          setBurstReaction((prev) => (prev && prev.type === res.newReaction ? null : prev));
        }, 1100);
      }
      if (onPostUpdated) {
        onPostUpdated({ ...post, reactionCounts: res.counts });
      }
    } finally {
      setReacting(false);
    }
  };

  const handlePhotoPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // Ignore pointer down directly on buttons inside the photo overlay
    const targetEl = e.target as HTMLElement | null;
    if (targetEl?.closest('[data-photo-overlay-control]')) return;

    clearPhotoPress();
    pressStartPosRef.current = { x: e.clientX, y: e.clientY };
    setIsPressingPhoto(true);

    pressTimerRef.current = window.setTimeout(() => {
      pressTimerRef.current = null;
      setIsPressingPhoto(false);
      justLongPressedRef.current = true;
      setShowPicker(false);
      setPhotoPickerOpen(true);
      try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate(18);
        }
      } catch {
        // Ignore vibration unsupported errors
      }
    }, LONG_PRESS_MS);
  };

  const handlePhotoPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pressTimerRef.current !== null && pressStartPosRef.current) {
      const dx = e.clientX - pressStartPosRef.current.x;
      const dy = e.clientY - pressStartPosRef.current.y;
      if (Math.hypot(dx, dy) > 10) {
        clearPhotoPress();
      }
    }

    if (photoPickerOpen) {
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const reactionEl = hit?.closest('[data-photo-reaction]') as HTMLElement | null;
      const reactionKey = reactionEl?.dataset.photoReaction as ReactionType | undefined;
      setHoveredPhotoReaction(reactionKey || null);
    }
  };

  const handlePhotoPointerUp = () => {
    clearPhotoPress();
    if (photoPickerOpen && hoveredPhotoReaction) {
      const chosen = hoveredPhotoReaction;
      setHoveredPhotoReaction(null);
      void handleReact(chosen, true);
      window.setTimeout(() => {
        justLongPressedRef.current = false;
      }, 150);
    } else if (justLongPressedRef.current) {
      window.setTimeout(() => {
        justLongPressedRef.current = false;
      }, 150);
    }
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/?post=${post.id}`;
    const shareText = `@${post.authorUsername} on EE FREEDOM WALL: "${post.content.slice(0, 100)}"`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'EE FREEDOM WALL', text: shareText, url: shareUrl });
      } else {
        await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Share cancelled
    }
  };

  const canDelete = isAdminOrMod || post.authorId === currentUserProfile.userId;
  const activeReactionMeta = REACTIONS.find((r) => r.type === myReaction);

  return (
    <article className="rounded-2xl ee-glass-card p-4 sm:p-5 transition-colors">
      {/* Author Header (Always displays registered public username & animated avatar) */}
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={() => onOpenUser(post.authorId)}
          className="flex items-center gap-3 text-left group cursor-pointer min-w-0"
        >
          <AvatarRenderer
            avatarType={post.authorAvatarType}
            avatarId={post.authorAvatarId}
            customAvatarUrl={post.authorCustomAvatarUrl}
            customAvatarEffect={post.authorCustomAvatarEffect}
            size="md"
            animated={!reducedMotion}
            alt={`@${post.authorUsername} avatar`}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition truncate">
                @{post.authorUsername}
              </span>
              {post.authorAvatarId === ADMIN_CROWN_AVATAR_ID && (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-400/15 border border-amber-400/40 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                  <Crown className="w-3 h-3" /> Admin
                </span>
              )}
              {post.pinned && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                  <Pin className="w-3 h-3" /> Pinned
                </span>
              )}
            </div>
            <div
              className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 flex-wrap"
              title={formatExactDate(post.createdAt)}
            >
              <span>{post.authorAvatarId === ADMIN_CROWN_AVATAR_ID ? 'EE Admin' : 'EE Student'}</span>
              <span aria-hidden="true">·</span>
              <span>{formatRelativeTime(post.createdAt)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-slate-700 dark:text-slate-300">{post.categoryName}</span>
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          {canDelete && onDeletePost && (
            <button
              type="button"
              onClick={() => onDeletePost(post)}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition cursor-pointer"
              title="Delete post"
              aria-label="Delete post"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onReportPost(post)}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            title="Report post"
            aria-label="Report post"
          >
            <Flag className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Post Body */}
      <div
        onClick={() => {
          if (justLongPressedRef.current || photoPickerOpen) {
            justLongPressedRef.current = false;
            return;
          }
          if (!isDetailView) onOpenPost(post);
        }}
        className={`mt-3.5 space-y-2.5 ${isDetailView ? '' : 'cursor-pointer'}`}
      >
        <p
          ref={contentRef}
          className={`text-[15px] leading-relaxed text-slate-800 dark:text-slate-100 whitespace-pre-wrap break-words ${
            !isDetailView && !expanded ? 'line-clamp-5' : ''
          }`}
        >
          {post.content}
        </p>

        {!isDetailView && (isTruncated || expanded) && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded((v) => !v);
            }}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 -ml-2 text-xs font-bold text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-400/10 transition cursor-pointer"
          >
            {expanded ? (
              <>
                Show less <ChevronUp className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                See more <ChevronDown className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        )}

        {post.imageUrl && (
          <div
            ref={photoContainerRef}
            onPointerDown={handlePhotoPointerDown}
            onPointerMove={handlePhotoPointerMove}
            onPointerUp={handlePhotoPointerUp}
            onPointerCancel={clearPhotoPress}
            onPointerLeave={() => {
              if (!photoPickerOpen) clearPhotoPress();
            }}
            onContextMenu={(e) => e.preventDefault()}
            onClick={(e) => {
              if (justLongPressedRef.current || photoPickerOpen) {
                e.stopPropagation();
                justLongPressedRef.current = false;
              }
            }}
            style={{ touchAction: photoPickerOpen ? 'none' : 'pan-y' }}
            className={`group/photo relative overflow-hidden rounded-xl border select-none transition-all duration-200 ${
              photoPickerOpen
                ? 'border-amber-400 ring-2 ring-amber-400/80 shadow-xl shadow-amber-500/20 scale-[0.99]'
                : isPressingPhoto
                  ? 'ee-photo-pressing border-amber-400'
                  : 'border-slate-200/70 dark:border-white/15 bg-slate-100/70 dark:bg-slate-950/70'
            }`}
            title="Long press photo to select for reaction"
          >
            <img
              src={post.imageUrl}
              alt="Post attachment — long press to react"
              referrerPolicy="no-referrer"
              draggable={false}
              className={`w-full pointer-events-none transition duration-200 ${
                photoPickerOpen ? 'brightness-75 scale-[1.01]' : ''
              } ${
                isDetailView ? 'max-h-[34rem] object-contain' : 'max-h-72 sm:max-h-80 object-cover'
              }`}
            />

            {/* Floating reaction burst animation on photo reaction */}
            {burstReaction && (
              <div
                key={burstReaction.key}
                className="ee-photo-burst-anim pointer-events-none absolute left-1/2 top-1/2 z-30 drop-shadow-2xl"
              >
                <ReactionEmoji type={burstReaction.type} size="xl" animated={!reducedMotion} />
              </div>
            )}

            {/* Subtle corner hint & quick reaction indicator */}
            {!photoPickerOpen && (
              <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between pointer-events-none">
                <span className="opacity-0 group-hover/photo:opacity-100 transition-opacity rounded-lg bg-slate-950/65 backdrop-blur-md border border-white/15 px-2 py-0.5 text-[10px] font-semibold text-white/95">
                  Hold photo to react
                </span>
                <button
                  type="button"
                  data-photo-overlay-control="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowPicker(false);
                    setPhotoPickerOpen(true);
                  }}
                  aria-label="React to this photo"
                  title="Long press photo or tap to react"
                  className={`pointer-events-auto ml-auto inline-flex items-center gap-1 rounded-full px-2 py-1 backdrop-blur-md border shadow-md transition cursor-pointer ${
                    activeReactionMeta
                      ? 'bg-slate-950/75 border-amber-400/60 text-amber-300'
                      : 'bg-slate-950/55 border-white/25 text-white/90 hover:bg-slate-950/75'
                  }`}
                >
                  {activeReactionMeta ? (
                    <ReactionEmoji type={activeReactionMeta.type} size="xs" animated={!reducedMotion} />
                  ) : (
                    <SmilePlus className="w-3.5 h-3.5" />
                  )}
                  <span className="text-[10px] font-bold">
                    {activeReactionMeta ? activeReactionMeta.label : 'Hold'}
                  </span>
                </button>
              </div>
            )}

            {/* Long-Press Selected Photo Glassmorphism Reaction Overlay */}
            {photoPickerOpen && (
              <div
                data-photo-overlay-control="true"
                onClick={(e) => e.stopPropagation()}
                className="absolute inset-x-2 sm:inset-x-4 bottom-3 z-30 flex flex-col items-center gap-2"
              >
                <div className="inline-flex items-center gap-2 rounded-full bg-slate-950/75 backdrop-blur-md border border-amber-400/40 px-3 py-1 text-[11px] font-bold text-amber-300 shadow-lg">
                  <span>Photo selected · Tap or slide to react</span>
                  <button
                    type="button"
                    data-photo-overlay-control="true"
                    onClick={() => {
                      setPhotoPickerOpen(false);
                      setHoveredPhotoReaction(null);
                    }}
                    className="rounded-full p-0.5 text-slate-300 hover:text-white cursor-pointer"
                    aria-label="Close photo reaction picker"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-center gap-1 sm:gap-2 max-w-full overflow-x-auto no-scrollbar rounded-2xl ee-glass-modal px-2.5 py-2 shadow-2xl">
                  {REACTIONS.map((r) => {
                    const isFocused = hoveredPhotoReaction === r.type;
                    const isSelected = myReaction === r.type;
                    return (
                      <button
                        key={r.type}
                        type="button"
                        data-photo-reaction={r.type}
                        data-photo-overlay-control="true"
                        onClick={() => handleReact(r.type, true)}
                        className={`min-h-[48px] min-w-[50px] flex flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 transition-all duration-150 cursor-pointer shrink-0 ${
                          isFocused
                            ? 'scale-125 -translate-y-1.5 bg-amber-400/30 ring-2 ring-amber-400'
                            : isSelected
                              ? 'bg-amber-400/25 ring-1 ring-amber-400/60'
                              : 'hover:scale-115 hover:-translate-y-1 hover:bg-white/60 dark:hover:bg-white/10'
                        }`}
                        title={r.label}
                      >
                        <ReactionEmoji type={r.type} size="md" animated={!reducedMotion} />
                        <span className="text-[10px] font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                          {r.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Reaction Breakdown Summary */}
      {(counts?.total > 0 || post.commentCount > 0) && (
        <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-white/10 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 gap-2 flex-wrap">
          <div className="flex items-center gap-2.5 font-mono flex-wrap">
            {REACTIONS.filter((r) => (counts?.[r.type] || 0) > 0).map((r) => (
              <span key={r.type} className="inline-flex items-center gap-1" title={r.label}>
                <ReactionEmoji type={r.type} size="xs" animated={!reducedMotion} />
                <span>{counts[r.type]}</span>
              </span>
            ))}
            {counts?.total === 0 && <span>Be the first to react</span>}
          </div>
          <button
            type="button"
            onClick={() => onOpenPost(post)}
            className="font-mono hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            {post.commentCount} {post.commentCount === 1 ? 'comment' : 'comments'}
          </button>
        </div>
      )}

      {/* Action Bar */}
      <div className="mt-3 pt-2.5 border-t border-slate-200/60 dark:border-white/10 flex items-center justify-between gap-1.5 sm:gap-2 relative">
        <div ref={pickerRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setPhotoPickerOpen(false);
              setShowPicker((v) => !v);
            }}
            className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              activeReactionMeta
                ? `${activeReactionMeta.glowClass} border ${activeReactionMeta.accentClass}`
                : 'text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/10'
            }`}
          >
            {activeReactionMeta ? (
              <ReactionEmoji type={activeReactionMeta.type} size="sm" animated={!reducedMotion} />
            ) : (
              <SmilePlus className="w-4 h-4" />
            )}
            <span>{activeReactionMeta ? activeReactionMeta.label : 'React'}</span>
            <span className="font-mono text-[11px] opacity-80">{counts?.total || 0}</span>
          </button>

          {showPicker && (
            <div className="absolute bottom-full left-0 mb-2 z-20 flex items-center gap-1 max-w-[calc(100vw-3rem)] overflow-x-auto no-scrollbar rounded-2xl ee-glass-modal p-1.5">
              {REACTIONS.map((r) => (
                <button
                  key={r.type}
                  type="button"
                  onClick={() => handleReact(r.type, false)}
                  className={`min-h-[46px] min-w-[52px] flex flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 hover:bg-white/70 dark:hover:bg-white/10 hover:scale-110 transition cursor-pointer shrink-0 ${
                    myReaction === r.type ? 'bg-amber-400/25 ring-1 ring-amber-400/60' : ''
                  }`}
                  title={r.label}
                >
                  <ReactionEmoji type={r.type} size="md" animated={!reducedMotion} />
                  <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                    {r.label}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpenPost(post)}
          className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/10 transition cursor-pointer"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Comment</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/10 transition cursor-pointer"
        >
          <Share2 className="w-4 h-4" />
          <span>{copied ? 'Copied' : 'Share'}</span>
        </button>
      </div>
    </article>
  );
};
