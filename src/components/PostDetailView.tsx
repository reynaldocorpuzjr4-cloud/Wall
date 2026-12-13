import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CornerDownRight,
  Edit3,
  Flag,
  Heart,
  Lock,
  Send,
  Sticker,
  Trash2,
  X,
} from 'lucide-react';
import type { StickerDesign } from '../data/stickers.ts';
import {
  addCommentToPost,
  deleteComment,
  editOwnComment,
  fetchCommentsForPost,
  subscribeCommentsForPost,
  toggleCommentLike,
} from '../lib/firestoreService.ts';
import { evaluateContentSafety, formatRelativeTime } from '../lib/safety.ts';
import {
  VALIDATION,
  type Comment,
  type Post,
  type PublicProfile,
  type SystemSettings,
} from '../types/index.ts';
import { AvatarRenderer } from './AvatarRenderer.tsx';
import { CommentStickerPicker } from './CommentStickerPicker.tsx';
import { PostCard } from './PostCard.tsx';
import { StickerRenderer } from './StickerRenderer.tsx';

interface PostDetailViewProps {
  post: Post;
  profile: PublicProfile;
  settings: SystemSettings;
  isAdmin?: boolean;
  isAdminOrMod: boolean;
  reducedMotion?: boolean;
  onBack: () => void;
  onOpenUser: (userId: string) => void;
  onReportPost: (post: Post) => void;
  onReportComment: (comment: Comment) => void;
  onDeletePost: (post: Post) => void;
  onPostUpdated: (updated: Post) => void;
}

export const PostDetailView: React.FC<PostDetailViewProps> = ({
  post,
  profile,
  settings,
  isAdmin = false,
  isAdminOrMod,
  reducedMotion = false,
  onBack,
  onOpenUser,
  onReportPost,
  onReportComment,
  onDeletePost,
  onPostUpdated,
}) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [selectedSticker, setSelectedSticker] = useState<StickerDesign | null>(null);
  const [showStickerPicker, setShowStickerPicker] = useState(false);
  const [replyTo, setReplyTo] = useState<Comment | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchCommentsForPost(post.id)
      .then((rows) => {
        if (active) setComments(rows);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const unsub = subscribeCommentsForPost(post.id, (liveRows) => {
      if (active) {
        setComments(liveRows);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      unsub();
    };
  }, [post.id]);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (post.commentsDisabled) {
      setError('Comments are disabled for this post.');
      return;
    }

    const trimmed = newComment.trim();
    if (!trimmed && !selectedSticker) {
      setError('Write a comment or pick an animated sticker first.');
      return;
    }

    let cleanedContent = '';
    if (trimmed) {
      const safety = evaluateContentSafety(newComment, settings);
      if (!safety.allowed) {
        setError(safety.reason || 'Comment blocked by safety filter.');
        return;
      }
      cleanedContent = safety.cleanedText;
    }

    setSubmitting(true);
    try {
      const created = await addCommentToPost({
        post,
        actor: profile,
        content: cleanedContent,
        stickerPackId: selectedSticker?.packId,
        stickerId: selectedSticker?.id,
        isAdmin,
        parentCommentId: replyTo ? replyTo.id : '',
        parentAuthorId: replyTo ? replyTo.authorId : undefined,
      });
      setComments((prev) => (prev.some((c) => c.id === created.id) ? prev : [...prev, created]));
      onPostUpdated({ ...post, commentCount: (post.commentCount || 0) + 1 });
      setNewComment('');
      setSelectedSticker(null);
      setShowStickerPicker(false);
      setReplyTo(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to post comment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLikeComment = async (comment: Comment) => {
    try {
      const liked = await toggleCommentLike(post.id, comment.id, profile.userId);
      setComments((prev) =>
        prev.map((c) =>
          c.id === comment.id
            ? { ...c, likeCount: Math.max(0, c.likeCount + (liked ? 1 : -1)) }
            : c,
        ),
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveEdit = async (comment: Comment) => {
    const trimmed = editDraft.trim();
    if (!trimmed && !comment.stickerId) {
      setError('Comment text cannot be empty.');
      return;
    }
    let cleaned = '';
    if (trimmed) {
      const safety = evaluateContentSafety(editDraft, settings);
      if (!safety.allowed) {
        setError(safety.reason || 'Comment blocked by safety filter.');
        return;
      }
      cleaned = safety.cleanedText;
    }
    await editOwnComment(post.id, comment.id, cleaned);
    setComments((prev) =>
      prev.map((c) => (c.id === comment.id ? { ...c, content: cleaned } : c)),
    );
    setEditingId(null);
    setEditDraft('');
  };

  const handleDeleteComment = async (comment: Comment) => {
    await deleteComment(post.id, comment.id);
    setComments((prev) => prev.filter((c) => c.id !== comment.id && c.parentCommentId !== comment.id));
    onPostUpdated({ ...post, commentCount: Math.max(0, (post.commentCount || 1) - 1) });
  };

  const topLevel = comments.filter((c) => !c.parentCommentId);
  const repliesByParent = comments.reduce<Record<string, Comment[]>>((acc, c) => {
    if (c.parentCommentId) {
      acc[c.parentCommentId] = acc[c.parentCommentId] || [];
      acc[c.parentCommentId].push(c);
    }
    return acc;
  }, {});

  const renderCommentNode = (comment: Comment, isReply = false) => {
    const canModify = comment.authorId === profile.userId;
    const canRemove = canModify || isAdminOrMod;
    const isEditing = editingId === comment.id;

    return (
      <div
        key={comment.id}
        className={`${isReply ? 'ml-4 sm:ml-10 pt-3 border-t border-slate-200/50 dark:border-white/10' : 'py-4 border-b border-slate-200/50 dark:border-white/10 last:border-b-0'}`}
      >
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => onOpenUser(comment.authorId)}
            className="shrink-0 cursor-pointer"
          >
            <AvatarRenderer
              avatarType={comment.authorAvatarType}
              avatarId={comment.authorAvatarId}
              customAvatarUrl={comment.authorCustomAvatarUrl}
              customAvatarEffect={comment.authorCustomAvatarEffect}
              size="sm"
              animated={!reducedMotion}
              alt={`@${comment.authorUsername}`}
            />
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => onOpenUser(comment.authorId)}
                  className="text-xs font-bold text-slate-900 dark:text-white hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer"
                >
                  @{comment.authorUsername}
                </button>
                <span className="text-[11px] text-slate-400">
                  {formatRelativeTime(comment.createdAt)}
                </span>
              </div>

              <div className="flex items-center gap-1">
                {canModify && !isEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(comment.id);
                      setEditDraft(comment.content);
                    }}
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                    title="Edit comment"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                )}
                {canRemove && (
                  <button
                    type="button"
                    onClick={() => handleDeleteComment(comment)}
                    className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                    title="Delete comment"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onReportComment(comment)}
                  className="p-1 text-slate-400 hover:text-amber-600 cursor-pointer"
                  title="Report comment"
                >
                  <Flag className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {comment.stickerId && !comment.isDeleted && (
              <div className="mt-2 inline-flex flex-col items-start rounded-2xl ee-glass-inset p-2.5">
                <StickerRenderer
                  stickerId={comment.stickerId}
                  size="lg"
                  animated={!reducedMotion}
                />
              </div>
            )}

            {isEditing ? (
              <div className="mt-2 space-y-2">
                <input
                  type="text"
                  maxLength={VALIDATION.COMMENT_MAX}
                  value={editDraft}
                  onChange={(e) => setEditDraft(e.target.value)}
                  className="w-full rounded-xl ee-glass-inset px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSaveEdit(comment)}
                    className="rounded-lg bg-[#0A192F] dark:bg-amber-400 px-3 py-1 text-xs font-semibold text-white dark:text-slate-950 cursor-pointer"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="text-xs text-slate-500 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              comment.content && (
                <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap break-words">
                  {comment.content}
                </p>
              )
            )}

            <div className="mt-2 flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <button
                type="button"
                onClick={() => handleLikeComment(comment)}
                className="inline-flex items-center gap-1 hover:text-rose-500 transition cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5" />
                <span className="font-mono">{comment.likeCount}</span>
              </button>
              {!isReply && !post.commentsDisabled && (
                <button
                  type="button"
                  onClick={() => setReplyTo(comment)}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
                >
                  <CornerDownRight className="w-3.5 h-3.5" />
                  Reply
                </button>
              )}
            </div>
          </div>
        </div>

        {!isReply &&
          (repliesByParent[comment.id] || []).map((child) => renderCommentNode(child, true))}
      </div>
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Freedom Wall
      </button>

      <PostCard
        post={post}
        currentUserProfile={profile}
        isAdminOrMod={isAdminOrMod}
        reducedMotion={reducedMotion}
        isDetailView
        onOpenUser={onOpenUser}
        onOpenPost={() => {}}
        onReportPost={onReportPost}
        onDeletePost={onDeletePost}
        onPostUpdated={onPostUpdated}
      />

      {/* Comments Section */}
      <section className="rounded-2xl ee-glass-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Public Comments ({comments.length})
          </h2>
          <span className="text-xs text-slate-600 dark:text-slate-300">
            All replies display your public username, avatar &amp; live stickers
          </span>
        </div>

        {post.commentsDisabled ? (
          <div className="rounded-xl ee-glass-inset p-4 flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
            <Lock className="w-4 h-4 text-slate-400" />
            Comments have been disabled on this post by an administrator or moderator.
          </div>
        ) : (
          <form onSubmit={handleSubmitComment} className="space-y-2.5">
            {replyTo && (
              <div className="flex items-center justify-between rounded-lg bg-amber-400/15 border border-amber-400/30 px-3 py-1.5 text-xs text-amber-800 dark:text-amber-300">
                <span>Replying to @{replyTo.authorUsername}</span>
                <button
                  type="button"
                  onClick={() => setReplyTo(null)}
                  className="underline cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-red-500/15 border border-red-400/30 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                {error}
              </div>
            )}

            {/* Sticker Picker Drawer */}
            {showStickerPicker && (
              <CommentStickerPicker
                profile={profile}
                isAdmin={isAdmin}
                reducedMotion={reducedMotion}
                selectedStickerId={selectedSticker?.id}
                onSelectSticker={(sticker) => {
                  setSelectedSticker(sticker);
                  setShowStickerPicker(false);
                }}
                onClose={() => setShowStickerPicker(false)}
              />
            )}

            {/* Attached Sticker Preview Chip */}
            {selectedSticker && (
              <div className="inline-flex items-center gap-3 rounded-2xl ee-glass-card-amber px-3 py-2">
                <StickerRenderer
                  sticker={selectedSticker}
                  size="md"
                  animated={!reducedMotion}
                />
                <div className="text-xs min-w-0">
                  <div className="font-extrabold text-slate-900 dark:text-white">
                    {selectedSticker.name}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300">
                    Animated sticker ready to send
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSticker(null)}
                  className="min-h-[28px] min-w-[28px] flex items-center justify-center rounded-lg text-slate-500 hover:text-rose-600 hover:bg-white/60 dark:hover:bg-white/10 transition cursor-pointer"
                  aria-label="Remove sticker"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden sm:block shrink-0">
                <AvatarRenderer
                  avatarType={profile.avatarType}
                  avatarId={profile.avatarId}
                  customAvatarUrl={profile.customAvatarUrl}
                  customAvatarEffect={profile.customAvatarEffect}
                  size="sm"
                  animated={!reducedMotion}
                />
              </div>

              <button
                type="button"
                onClick={() => setShowStickerPicker((v) => !v)}
                className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold border transition cursor-pointer shrink-0 ${
                  showStickerPicker || selectedSticker
                    ? 'bg-amber-400/25 border-amber-400 text-amber-800 dark:text-amber-300'
                    : 'ee-glass-inset text-slate-700 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-slate-800/70'
                }`}
                title="Choose live animated sticker"
              >
                <Sticker className="w-4 h-4" />
                <span className="hidden sm:inline">Stickers</span>
              </button>

              <input
                type="text"
                maxLength={VALIDATION.COMMENT_MAX}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder={
                  selectedSticker
                    ? 'Add an optional caption or press Post...'
                    : replyTo
                      ? `Reply to @${replyTo.authorUsername}...`
                      : 'Write a comment or pick a live sticker...'
                }
                className="flex-1 min-w-0 rounded-xl ee-glass-inset px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              />

              <button
                type="submit"
                disabled={submitting || (!newComment.trim() && !selectedSticker)}
                className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-[#0A192F] dark:bg-amber-400 px-3.5 sm:px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 hover:opacity-90 disabled:opacity-40 transition cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Post</span>
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="py-8 text-center text-xs text-slate-400">Loading comments...</div>
        ) : topLevel.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            No comments yet. Start the discussion with text or an animated sticker!
          </div>
        ) : (
          <div>{topLevel.map((c) => renderCommentNode(c, false))}</div>
        )}
      </section>
    </div>
  );
};
