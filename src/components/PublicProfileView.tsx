import React, { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Crown, Edit, Heart, MessageSquare, Sparkles } from 'lucide-react';
import { fetchUserPosts, getPublicProfile } from '../lib/firestoreService.ts';
import { formatExactDate } from '../lib/safety.ts';
import type { Post, PublicProfile } from '../types/index.ts';
import { AvatarRenderer } from './AvatarRenderer.tsx';
import { PostCard } from './PostCard.tsx';

interface PublicProfileViewProps {
  targetUserId: string;
  currentUserProfile: PublicProfile;
  isAdminOrMod: boolean;
  reducedMotion?: boolean;
  onBack: () => void;
  onEditOwnProfile: () => void;
  onOpenAvatarStudio: () => void;
  onOpenUser: (userId: string) => void;
  onOpenPost: (post: Post) => void;
  onReportPost: (post: Post) => void;
  onDeletePost: (post: Post) => void;
}

export const PublicProfileView: React.FC<PublicProfileViewProps> = ({
  targetUserId,
  currentUserProfile,
  isAdminOrMod,
  reducedMotion = false,
  onBack,
  onEditOwnProfile,
  onOpenAvatarStudio,
  onOpenUser,
  onOpenPost,
  onReportPost,
  onDeletePost,
}) => {
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const isOwn = targetUserId === currentUserProfile.userId;

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      isOwn ? Promise.resolve(currentUserProfile) : getPublicProfile(targetUserId),
      fetchUserPosts(targetUserId, isOwn),
    ])
      .then(([prof, userPosts]) => {
        if (!active) return;
        setProfile(prof);
        setPosts(userPosts);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [targetUserId, isOwn, currentUserProfile]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-12 text-center text-sm text-slate-500">
        Loading student profile...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto space-y-4 py-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
          Student profile not found.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      {/* Public Profile Card (No private real name or email ever displayed) */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-8 space-y-5 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-5">
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            <AvatarRenderer
              avatarType={profile.avatarType}
              avatarId={profile.avatarId}
              customAvatarUrl={profile.customAvatarUrl}
              customAvatarEffect={profile.customAvatarEffect}
              size="2xl"
              animated={!reducedMotion}
              alt={`@${profile.username}`}
            />
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                @{profile.username}
              </h1>
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                <span className={`inline-flex items-center gap-1 ${profile.roleBadge === 'EE Admin' ? 'font-bold text-amber-600 dark:text-amber-400' : ''}`}>
                  {profile.roleBadge === 'EE Admin' && <Crown className="w-3.5 h-3.5" />}
                  {profile.roleBadge}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Joined {formatExactDate(profile.createdAt).split(',')[0]}
                </span>
              </div>
              {profile.bio && (
                <p className="mt-2.5 text-sm text-slate-700 dark:text-slate-300 max-w-lg">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          {isOwn && (
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenAvatarStudio}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Avatar Studio
              </button>
              <button
                type="button"
                onClick={onEditOwnProfile}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A192F] dark:bg-amber-400 px-3.5 py-2 text-xs font-semibold text-white dark:text-slate-950 hover:opacity-90 cursor-pointer"
              >
                <Edit className="w-3.5 h-3.5" />
                Edit Profile
              </button>
            </div>
          )}
        </div>

        {/* Public Activity Metrics */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-5 border-t border-slate-100 dark:border-slate-800">
          <div>
            <div className="font-mono text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {profile.totalPosts}
            </div>
            <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">Posts Published</div>
          </div>
          <div>
            <div className="font-mono text-lg sm:text-xl font-bold text-slate-900 dark:text-white inline-flex items-center gap-1 sm:gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400" />
              {profile.totalComments}
            </div>
            <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">Comments</div>
          </div>
          <div>
            <div className="font-mono text-lg sm:text-xl font-bold text-slate-900 dark:text-white inline-flex items-center gap-1 sm:gap-1.5">
              <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-500" />
              {profile.totalReactions}
            </div>
            <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">Reactions</div>
          </div>
        </div>
      </section>

      {/* User's Public Activity Feed */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Public Activity ({posts.length})
        </h2>
        {posts.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
            No public posts yet.
          </div>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUserProfile={currentUserProfile}
              isAdminOrMod={isAdminOrMod}
              reducedMotion={reducedMotion}
              onOpenUser={onOpenUser}
              onOpenPost={onOpenPost}
              onReportPost={onReportPost}
              onDeletePost={onDeletePost}
            />
          ))
        )}
      </div>
    </div>
  );
};
