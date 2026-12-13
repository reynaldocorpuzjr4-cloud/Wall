import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Check,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  Film,
  Flag,
  Lock,
  MessageSquareOff,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  Sticker,
  Trash2,
  Unlock,
  UserCheck,
  UserCog,
  Users,
  UserX,
  X,
} from 'lucide-react';
import {
  adminDeleteCategory,
  adminDeletePost,
  adminFetchAllPosts,
  adminFetchAllUsers,
  adminFetchAuditLogs,
  adminFetchModerators,
  adminFetchReports,
  adminResolveReport,
  adminRevokeModerator,
  adminSaveCategory,
  adminSaveModerator,
  adminSaveSystemSettings,
  adminSetUserGifPacks,
  adminSetUserStickerPacks,
  adminToggleUserSuspension,
  adminUpdatePost,
} from '../lib/firestoreService.ts';
import { auth, signOut } from '../lib/firebase.ts';
import {
  EXCLUSIVE_GIF_PACKS,
  GIF_PACKS,
} from '../data/gifs.ts';
import {
  EXCLUSIVE_STICKER_PACKS,
  STICKER_PACKS,
} from '../data/stickers.ts';
import { formatExactDate } from '../lib/safety.ts';
import { APP_DEFAULT_RELEASE_NOTES, APP_VERSION, normalizeVersion } from '../lib/version.ts';
import {
  VALIDATION,
  type AuditLog,
  type Category,
  type ModeratorPermissions,
  type ModeratorRecord,
  type Post,
  type PostStatus,
  type PrivateUserInfo,
  type PublicProfile,
  type Report,
  type SystemSettings,
} from '../types/index.ts';
import { AvatarRenderer } from './AvatarRenderer.tsx';
import { GifRenderer } from './GifRenderer.tsx';
import { StickerRenderer } from './StickerRenderer.tsx';

type AdminTab =
  | 'analytics'
  | 'posts'
  | 'users'
  | 'stickers'
  | 'reports'
  | 'moderators'
  | 'settings'
  | 'audit';

interface AdminDashboardProps {
  profile: PublicProfile;
  isAdmin: boolean;
  isOwner: boolean;
  isModerator: boolean;
  categories: Category[];
  settings: SystemSettings;
  onRefreshWall: () => void;
  onBackToWall: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  profile,
  isAdmin,
  isOwner,
  isModerator,
  categories,
  settings,
  onRefreshWall,
  onBackToWall,
}) => {
  const [tab, setTab] = useState<AdminTab>('analytics');
  const [posts, setPosts] = useState<Post[]>([]);
  const [publicUsers, setPublicUsers] = useState<PublicProfile[]>([]);
  const [privateUsers, setPrivateUsers] = useState<PrivateUserInfo[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [moderators, setModerators] = useState<ModeratorRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & Sub-editors
  const [postFilter, setPostFilter] = useState<'all' | PostStatus>('all');
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [editPostText, setEditPostText] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [selectedAdminUser, setSelectedAdminUser] = useState<PublicProfile | null>(null);
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  // Category editor
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // Settings form state
  const [draftSettings, setDraftSettings] = useState<SystemSettings>(settings);
  const [keywordInput, setKeywordInput] = useState((settings.blockedKeywords || []).join(', '));
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  // Moderator grant state
  const [modTargetId, setModTargetId] = useState('');
  const [modPerms, setModPerms] = useState<ModeratorPermissions>({
    approvePosts: true,
    deletePosts: true,
    manageComments: true,
    reviewReports: true,
    suspendUsers: false,
  });

  // Sticker & GIF pack grant state (Admin-only)
  const [packMediaMode, setPackMediaMode] = useState<'stickers' | 'gifs'>('stickers');
  const [inspectorPackTab, setInspectorPackTab] = useState<'stickers' | 'gifs'>('stickers');
  const [stickerTargetUid, setStickerTargetUid] = useState('');
  const [previewPackId, setPreviewPackId] = useState<string>(EXCLUSIVE_STICKER_PACKS[0].id);
  const [previewGifPackId, setPreviewGifPackId] = useState<string>(EXCLUSIVE_GIF_PACKS[0].id);
  const [savingStickers, setSavingStickers] = useState(false);
  const [stickerNotice, setStickerNotice] = useState('');

  useEffect(() => {
    setDraftSettings(settings);
    setKeywordInput((settings.blockedKeywords || []).join(', '));
  }, [settings]);

  const loadAllAdminData = async () => {
    setLoading(true);
    try {
      const [allPosts, userBundle, allReports, allMods, allLogs] = await Promise.all([
        adminFetchAllPosts(),
        adminFetchAllUsers(),
        adminFetchReports(),
        adminFetchModerators(),
        isAdmin ? adminFetchAuditLogs() : Promise.resolve([]),
      ]);
      setPosts(allPosts);
      setPublicUsers(userBundle.publicProfiles);
      setPrivateUsers(userBundle.privateUsers);
      setReports(allReports);
      setModerators(allMods);
      setAuditLogs(allLogs);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin || isModerator) {
      loadAllAdminData();
    }
  }, [isAdmin, isModerator]);

  const actorRoleLabel = isOwner ? 'Owner' : isAdmin ? 'EE Admin' : 'EE Moderator';

  // Analytics Computations
  const analytics = useMemo(() => {
    const approved = posts.filter((p) => p.status === 'approved').length;
    const pending = posts.filter((p) => p.status === 'pending').length;
    const rejected = posts.filter((p) => p.status === 'rejected').length;
    const totalComments = posts.reduce((acc, p) => acc + (p.commentCount || 0), 0);
    const totalReactions = posts.reduce((acc, p) => acc + (p.reactionCounts?.total || 0), 0);

    // Category popularity
    const catCounts: Record<string, number> = {};
    posts.forEach((p) => {
      catCounts[p.categoryName] = (catCounts[p.categoryName] || 0) + 1;
    });
    const topCategories = Object.entries(catCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    const trendingPosts = [...posts]
      .filter((p) => p.status === 'approved')
      .sort(
        (a, b) =>
          (b.reactionCounts?.total || 0) +
          (b.commentCount || 0) * 2 -
          ((a.reactionCounts?.total || 0) + (a.commentCount || 0) * 2),
      )
      .slice(0, 5);

    // Activity buckets
    const buckets: { label: string; count: number }[] = [];
    const now = Date.now();
    if (timeframe === 'daily') {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now - i * 86400000);
        const key = d.toLocaleDateString('en-US', { weekday: 'short' });
        const start = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
        const end = start + 86400000;
        const count = posts.filter((p) => {
          const sec = (p.createdAt as { seconds?: number })?.seconds;
          const ms = sec ? sec * 1000 : 0;
          return ms >= start && ms < end;
        }).length;
        buckets.push({ label: key, count });
      }
    } else if (timeframe === 'weekly') {
      for (let i = 3; i >= 0; i--) {
        const start = now - (i + 1) * 7 * 86400000;
        const end = now - i * 7 * 86400000;
        const count = posts.filter((p) => {
          const sec = (p.createdAt as { seconds?: number })?.seconds;
          const ms = sec ? sec * 1000 : 0;
          return ms >= start && ms < end;
        }).length;
        buckets.push({ label: `Wk -${i}`, count });
      }
    } else {
      for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const label = d.toLocaleDateString('en-US', { month: 'short' });
        const count = posts.filter((p) => {
          const sec = (p.createdAt as { seconds?: number })?.seconds;
          if (!sec) return false;
          const pd = new Date(sec * 1000);
          return pd.getMonth() === d.getMonth() && pd.getFullYear() === d.getFullYear();
        }).length;
        buckets.push({ label, count });
      }
    }

    return {
      approved,
      pending,
      rejected,
      totalComments,
      totalReactions,
      topCategories,
      trendingPosts,
      buckets,
    };
  }, [posts, timeframe]);

  // Security Gate: Admin Login / Access Denied for non-privileged accounts
  if (!isAdmin && !isModerator) {
    return (
      <div className="max-w-lg mx-auto py-12 px-4">
        <div className="rounded-2xl ee-glass-card p-8 text-center space-y-5">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[#0A192F] text-amber-400 flex items-center justify-center">
            <Lock className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Restricted Admin Portal
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Public registration as an administrator is disabled. Sign in with an authorized Admin or assigned Moderator email account.
            </p>
          </div>
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="w-full rounded-xl bg-[#0A192F] dark:bg-amber-400 px-5 py-3 text-sm font-bold text-white dark:text-slate-950 hover:opacity-90 cursor-pointer"
            >
              Switch Account (Sign Out)
            </button>
            <button
              type="button"
              onClick={onBackToWall}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-5 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              Return to EE FREEDOM WALL
            </button>
          </div>
        </div>
      </div>
    );
  }

  const privateByUid = new Map(privateUsers.map((u) => [u.userId, u]));
  const filteredPosts = posts.filter((p) => postFilter === 'all' || p.status === postFilter);
  const filteredUsers = publicUsers.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    const priv = privateByUid.get(u.userId);
    return (
      u.username.toLowerCase().includes(q) ||
      u.userId.toLowerCase().includes(q) ||
      (priv?.email || '').toLowerCase().includes(q) ||
      (priv?.firstName || '').toLowerCase().includes(q) ||
      (priv?.lastName || '').toLowerCase().includes(q)
    );
  });

  const handleExportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      totalUsers: publicUsers.length,
      totalPosts: posts.length,
      posts: posts.map((p) => ({
        id: p.id,
        authorUsername: p.authorUsername,
        category: p.categoryName,
        status: p.status,
        content: p.content,
        reactions: p.reactionCounts?.total || 0,
        comments: p.commentCount,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ee-freedom-wall-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleToggleUserPack = async (
    targetUser: PublicProfile,
    packId: string,
  ) => {
    if (!isAdmin || savingStickers) return;
    setSavingStickers(true);
    setStickerNotice('');
    try {
      const current = targetUser.unlockedStickerPacks || [];
      const hasPack = current.includes(packId);
      const next = hasPack
        ? current.filter((id) => id !== packId)
        : [...current, packId];
      const updatedPacks = await adminSetUserStickerPacks({
        targetUser,
        unlockedStickerPacks: next,
        actor: profile,
        toggledPackId: packId,
      });
      setPublicUsers((prev) =>
        prev.map((u) =>
          u.userId === targetUser.userId ? { ...u, unlockedStickerPacks: updatedPacks } : u,
        ),
      );
      if (selectedAdminUser?.userId === targetUser.userId) {
        setSelectedAdminUser({ ...selectedAdminUser, unlockedStickerPacks: updatedPacks });
      }
      setStickerNotice(
        `${hasPack ? 'Revoked' : 'Granted'} pack for @${targetUser.username} (${updatedPacks.length}/9 exclusive packs active).`,
      );
    } finally {
      setSavingStickers(false);
    }
  };

  const handleBulkUserPacks = async (targetUser: PublicProfile, grantAll: boolean) => {
    if (!isAdmin || savingStickers) return;
    setSavingStickers(true);
    setStickerNotice('');
    try {
      const next = grantAll ? EXCLUSIVE_STICKER_PACKS.map((p) => p.id) : [];
      const updatedPacks = await adminSetUserStickerPacks({
        targetUser,
        unlockedStickerPacks: next,
        actor: profile,
      });
      setPublicUsers((prev) =>
        prev.map((u) =>
          u.userId === targetUser.userId ? { ...u, unlockedStickerPacks: updatedPacks } : u,
        ),
      );
      if (selectedAdminUser?.userId === targetUser.userId) {
        setSelectedAdminUser({ ...selectedAdminUser, unlockedStickerPacks: updatedPacks });
      }
      setStickerNotice(
        grantAll
          ? `Granted all 9 exclusive sticker packs to @${targetUser.username}.`
          : `Revoked all exclusive sticker packs from @${targetUser.username}.`,
      );
    } finally {
      setSavingStickers(false);
    }
  };

  const handleToggleUserGifPack = async (
    targetUser: PublicProfile,
    packId: string,
  ) => {
    if (!isAdmin || savingStickers) return;
    setSavingStickers(true);
    setStickerNotice('');
    try {
      const current = targetUser.unlockedGifPacks || [];
      const hasPack = current.includes(packId);
      const next = hasPack
        ? current.filter((id) => id !== packId)
        : [...current, packId];
      const updatedPacks = await adminSetUserGifPacks({
        targetUser,
        unlockedGifPacks: next,
        actor: profile,
        toggledPackId: packId,
      });
      setPublicUsers((prev) =>
        prev.map((u) =>
          u.userId === targetUser.userId ? { ...u, unlockedGifPacks: updatedPacks } : u,
        ),
      );
      if (selectedAdminUser?.userId === targetUser.userId) {
        setSelectedAdminUser({ ...selectedAdminUser, unlockedGifPacks: updatedPacks });
      }
      setStickerNotice(
        `${hasPack ? 'Revoked' : 'Granted'} GIF pack for @${targetUser.username} (${updatedPacks.length}/9 exclusive GIF packs active).`,
      );
    } finally {
      setSavingStickers(false);
    }
  };

  const handleBulkUserGifPacks = async (targetUser: PublicProfile, grantAll: boolean) => {
    if (!isAdmin || savingStickers) return;
    setSavingStickers(true);
    setStickerNotice('');
    try {
      const next = grantAll ? EXCLUSIVE_GIF_PACKS.map((p) => p.id) : [];
      const updatedPacks = await adminSetUserGifPacks({
        targetUser,
        unlockedGifPacks: next,
        actor: profile,
      });
      setPublicUsers((prev) =>
        prev.map((u) =>
          u.userId === targetUser.userId ? { ...u, unlockedGifPacks: updatedPacks } : u,
        ),
      );
      if (selectedAdminUser?.userId === targetUser.userId) {
        setSelectedAdminUser({ ...selectedAdminUser, unlockedGifPacks: updatedPacks });
      }
      setStickerNotice(
        grantAll
          ? `Granted all 9 exclusive GIF packs to @${targetUser.username}.`
          : `Revoked all exclusive GIF packs from @${targetUser.username}.`,
      );
    } finally {
      setSavingStickers(false);
    }
  };

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode; adminOnly?: boolean }[] = [
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'posts', label: 'Posts & Categories', icon: <FileText className="w-4 h-4" /> },
    { id: 'users', label: 'User Management', icon: <Users className="w-4 h-4" /> },
    { id: 'stickers', label: 'Stickers & GIFs', icon: <Sticker className="w-4 h-4" />, adminOnly: true },
    { id: 'reports', label: 'Reports', icon: <Flag className="w-4 h-4" /> },
    { id: 'moderators', label: 'Moderators', icon: <UserCog className="w-4 h-4" />, adminOnly: true },
    { id: 'settings', label: 'System Settings', icon: <Settings className="w-4 h-4" />, adminOnly: true },
    { id: 'audit', label: 'Audit Logs', icon: <Activity className="w-4 h-4" />, adminOnly: true },
  ];

  const maxBucket = Math.max(1, ...analytics.buckets.map((b) => b.count));

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Admin Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-white/20 bg-[#0A192F]/85 backdrop-blur-xl text-white p-5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight">
              EE FREEDOM WALL — Admin Control Center
            </h1>
            <p className="text-xs text-slate-300">
              Signed in as @{profile.username} · {actorRoleLabel}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadAllAdminData}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={onBackToWall}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Exit to Wall
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {navItems
          .filter((item) => !item.adminOnly || isAdmin)
          .map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 transition cursor-pointer ${
                tab === item.id
                  ? 'bg-[#0A192F]/90 dark:bg-amber-400 text-white dark:text-slate-950 shadow-sm'
                  : 'ee-glass-inset text-slate-700 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-slate-800/70'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
      </div>

      {/* 1. ANALYTICS DASHBOARD */}
      {tab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
            {[
              ['Registered Users', publicUsers.length],
              ['Total Submissions', posts.length],
              ['Approved Posts', analytics.approved],
              ['Rejected Posts', analytics.rejected],
              ['Total Comments', analytics.totalComments],
              ['Total Reactions', analytics.totalReactions],
            ].map(([label, val]) => (
              <div
                key={String(label)}
                className="rounded-2xl ee-glass-card p-4"
              >
                <div className="font-mono text-2xl font-bold text-slate-900 dark:text-white">
                  {val}
                </div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{label}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Interactive Activity Bar Chart */}
            <div className="lg:col-span-7 rounded-2xl ee-glass-card p-4 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Submission Activity
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Post volume across selected timeframe
                  </p>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                  {(['daily', 'weekly', 'monthly'] as const).map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setTimeframe(tf)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                        timeframe === tf
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-500'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto pb-1">
              <div className="h-52 min-w-[280px] flex items-end gap-2 sm:gap-3 pt-4">
                {analytics.buckets.map((b) => {
                  const pct = Math.max(8, Math.round((b.count / maxBucket) * 100));
                  return (
                    <div key={b.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {b.count}
                      </span>
                      <div className="w-full max-w-[44px] flex-1 flex items-end">
                        <div
                          style={{ height: `${pct}%` }}
                          className="w-full rounded-t-xl bg-[#0A192F] dark:bg-amber-400 transition-all"
                        />
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">{b.label}</span>
                    </div>
                  );
                })}
              </div>
              </div>
            </div>

            {/* Popular Categories & Trending */}
            <div className="lg:col-span-5 rounded-2xl ee-glass-card p-6 space-y-5">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Popular Categories
              </h2>
              <div className="space-y-3">
                {analytics.topCategories.length === 0 ? (
                  <p className="text-xs text-slate-500">No category activity yet.</p>
                ) : (
                  analytics.topCategories.map(([cat, count]) => {
                    const maxCat = analytics.topCategories[0][1] || 1;
                    const widthPct = Math.round((count / maxCat) * 100);
                    return (
                      <div key={cat} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700 dark:text-slate-200">{cat}</span>
                          <span className="font-mono font-semibold text-slate-500">{count}</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            style={{ width: `${widthPct}%` }}
                            className="h-full rounded-full bg-amber-400"
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Top Trending Posts
                </h3>
                {analytics.trendingPosts.map((tp) => (
                  <div key={tp.id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-slate-700 dark:text-slate-200">
                      <strong>@{tp.authorUsername}:</strong> {tp.content}
                    </span>
                    <span className="font-mono text-amber-600 dark:text-amber-400 shrink-0">
                      {(tp.reactionCounts?.total || 0) + tp.commentCount} eng
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. POST & CATEGORY MANAGEMENT */}
      {tab === 'posts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 max-w-full overflow-x-auto no-scrollbar">
                {(['all', 'approved', 'pending', 'rejected', 'hidden'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setPostFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      postFilter === st
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <span className="font-mono text-xs text-slate-500">{filteredPosts.length} posts</span>
            </div>

            {editingPost && (
              <div className="rounded-2xl border border-amber-400 bg-white dark:bg-slate-900 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    Editing Post by @{editingPost.authorUsername}
                  </span>
                  <button type="button" onClick={() => setEditingPost(null)} className="text-slate-400 cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={editPostText}
                  onChange={(e) => setEditPostText(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={async () => {
                    await adminUpdatePost(
                      editingPost.id,
                      { content: editPostText },
                      profile,
                      actorRoleLabel,
                      'EDIT_POST',
                    );
                    setEditingPost(null);
                    await loadAllAdminData();
                    onRefreshWall();
                  }}
                  className="rounded-xl bg-[#0A192F] dark:bg-amber-400 px-4 py-2 text-xs font-bold text-white dark:text-slate-950 cursor-pointer"
                >
                  Save Edit
                </button>
              </div>
            )}

            <div className="space-y-3">
              {filteredPosts.map((post) => (
                <div
                  key={post.id}
                  className="rounded-2xl ee-glass-card p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <AvatarRenderer
                        avatarType={post.authorAvatarType}
                        avatarId={post.authorAvatarId}
                        customAvatarUrl={post.authorCustomAvatarUrl}
                        size="sm"
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          @{post.authorUsername} · <span className="text-amber-600">{post.status.toUpperCase()}</span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {post.categoryName} · {formatExactDate(post.createdAt)}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      {post.status !== 'approved' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await adminUpdatePost(post.id, { status: 'approved' }, profile, actorRoleLabel, 'APPROVE_POST');
                            await loadAllAdminData();
                            onRefreshWall();
                          }}
                          className="rounded-lg bg-emerald-600 text-white px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
                      {post.status !== 'rejected' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await adminUpdatePost(post.id, { status: 'rejected' }, profile, actorRoleLabel, 'REJECT_POST');
                            await loadAllAdminData();
                            onRefreshWall();
                          }}
                          className="rounded-lg bg-rose-600 text-white px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                        >
                          Reject
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          await adminUpdatePost(
                            post.id,
                            { status: post.status === 'hidden' ? 'approved' : 'hidden' },
                            profile,
                            actorRoleLabel,
                            post.status === 'hidden' ? 'RESTORE_POST' : 'HIDE_POST',
                          );
                          await loadAllAdminData();
                          onRefreshWall();
                        }}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                        title={post.status === 'hidden' ? 'Restore post' : 'Hide post'}
                      >
                        {post.status === 'hidden' ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminUpdatePost(post.id, { pinned: !post.pinned }, profile, actorRoleLabel, post.pinned ? 'UNPIN_POST' : 'PIN_POST');
                          await loadAllAdminData();
                          onRefreshWall();
                        }}
                        className={`p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer ${post.pinned ? 'text-amber-500' : 'text-slate-500'}`}
                        title={post.pinned ? 'Unpin post' : 'Pin post'}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminUpdatePost(post.id, { commentsDisabled: !post.commentsDisabled }, profile, actorRoleLabel, 'TOGGLE_COMMENTS');
                          await loadAllAdminData();
                          onRefreshWall();
                        }}
                        className={`p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer ${post.commentsDisabled ? 'text-rose-500' : 'text-slate-500'}`}
                        title={post.commentsDisabled ? 'Enable comments' : 'Disable comments'}
                      >
                        <MessageSquareOff className="w-3.5 h-3.5" />
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPost(post);
                            setEditPostText(post.content);
                          }}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 cursor-pointer"
                          title="Edit post"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDeletePost(post.id, profile, actorRoleLabel);
                          await loadAllAdminData();
                          onRefreshWall();
                        }}
                        className="p-1.5 rounded-lg border border-red-200 dark:border-red-900 text-red-600 cursor-pointer"
                        title="Delete permanently"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-wrap">
                    {post.content}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Categories Manager */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl ee-glass-card p-5 space-y-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Manage Categories ({categories.length})
              </h2>
              {isAdmin && (
                <div className="space-y-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <input
                    type="text"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="New category name"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    placeholder="Short description"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!catName.trim()) return;
                      const slug = catName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_');
                      await adminSaveCategory({
                        category: {
                          id: slug,
                          name: catName.trim(),
                          slug: slug.replace(/_/g, '-'),
                          description: catDesc.trim(),
                          sortOrder: categories.length + 1,
                          isActive: true,
                        },
                        isNew: true,
                        actor: profile,
                      });
                      setCatName('');
                      setCatDesc('');
                      onRefreshWall();
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0A192F] dark:bg-amber-400 px-3 py-2 text-xs font-bold text-white dark:text-slate-950 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Category
                  </button>
                </div>
              )}

              <div className="space-y-2 max-h-[460px] overflow-y-auto">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 dark:border-slate-800 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {cat.name}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">{cat.slug}</div>
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDeleteCategory(cat.id, profile);
                          onRefreshWall();
                        }}
                        className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        title="Delete category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. USER MANAGEMENT & RESTRICTED PRIVATE INFO */}
      {tab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search by @username, real name, email, or account ID..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white"
              />
            </div>

            {/* Mobile User Cards */}
            <div className="md:hidden space-y-3">
              {filteredUsers.map((u) => {
                const priv = privateByUid.get(u.userId);
                return (
                  <div
                    key={u.userId}
                    className="rounded-2xl ee-glass-card p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedAdminUser(u)}
                        className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer"
                      >
                        <AvatarRenderer
                          avatarType={u.avatarType}
                          avatarId={u.avatarId}
                          customAvatarUrl={u.customAvatarUrl}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            @{u.username}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {u.roleBadge} · {u.totalPosts} posts
                          </div>
                        </div>
                      </button>
                      <span
                        className={`text-xs font-semibold shrink-0 ${
                          u.accountStatus === 'active'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {u.accountStatus}
                      </span>
                    </div>
                    {isAdmin && priv && (
                      <div className="text-xs text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800 pt-2">
                        <div className="font-semibold">{priv.firstName} {priv.lastName}</div>
                        <div className="text-[11px] text-slate-500 break-all">{priv.email}</div>
                      </div>
                    )}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setSelectedAdminUser(u)}
                        className="flex-1 min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        Inspect
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminToggleUserSuspension(
                            u.userId,
                            u.accountStatus === 'active' ? 'suspended' : 'active',
                            profile,
                            actorRoleLabel,
                          );
                          await loadAllAdminData();
                        }}
                        className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        {u.accountStatus === 'active' ? (
                          <>
                            <UserX className="w-3.5 h-3.5 text-rose-500" /> Suspend
                          </>
                        ) : (
                          <>
                            <UserCheck className="w-3.5 h-3.5 text-emerald-500" /> Reactivate
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Tablet & Desktop User Table */}
            <div className="hidden md:block rounded-2xl ee-glass-card overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-4 font-semibold">Student</th>
                    <th className="py-3 px-4 font-semibold">Private Name / Email</th>
                    <th className="py-3 px-4 font-semibold text-right">Posts</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredUsers.map((u) => {
                    const priv = privateByUid.get(u.userId);
                    return (
                      <tr key={u.userId} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => setSelectedAdminUser(u)}
                            className="flex items-center gap-2.5 text-left cursor-pointer"
                          >
                            <AvatarRenderer
                              avatarType={u.avatarType}
                              avatarId={u.avatarId}
                              customAvatarUrl={u.customAvatarUrl}
                              size="sm"
                            />
                            <div>
                              <div className="font-bold text-slate-900 dark:text-white">
                                @{u.username}
                              </div>
                              <div className="text-[11px] text-slate-400">{u.roleBadge}</div>
                            </div>
                          </button>
                        </td>
                        <td className="py-3 px-4">
                          {isAdmin && priv ? (
                            <div>
                              <div className="font-semibold text-slate-800 dark:text-slate-200">
                                {priv.firstName} {priv.lastName}
                              </div>
                              <div className="text-[11px] text-slate-500">{priv.email}</div>
                            </div>
                          ) : (
                            <span className="text-slate-400">Restricted to Admin</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right font-mono">{u.totalPosts}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`font-semibold ${
                              u.accountStatus === 'active'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {u.accountStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={async () => {
                              await adminToggleUserSuspension(
                                u.userId,
                                u.accountStatus === 'active' ? 'suspended' : 'active',
                                profile,
                                actorRoleLabel,
                              );
                              await loadAllAdminData();
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            {u.accountStatus === 'active' ? (
                              <>
                                <UserX className="w-3.5 h-3.5 text-rose-500" /> Suspend
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-3.5 h-3.5 text-emerald-500" /> Reactivate
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Restricted Account Inspector */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl ee-glass-card p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-amber-500" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Administrative Account Inspector
                </h2>
              </div>
              {selectedAdminUser ? (
                (() => {
                  const priv = privateByUid.get(selectedAdminUser.userId);
                  const userPosts = posts.filter((p) => p.authorId === selectedAdminUser.userId);
                  return (
                    <div className="space-y-3 text-xs">
                      <div className="flex items-center gap-3">
                        <AvatarRenderer
                          avatarType={selectedAdminUser.avatarType}
                          avatarId={selectedAdminUser.avatarId}
                          customAvatarUrl={selectedAdminUser.customAvatarUrl}
                          size="lg"
                        />
                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white">
                            @{selectedAdminUser.username}
                          </div>
                          <div className="text-slate-500">{selectedAdminUser.roleBadge}</div>
                        </div>
                      </div>
                      <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <div><strong>Account ID:</strong> <span className="font-mono">{selectedAdminUser.userId}</span></div>
                        {isAdmin && priv && (
                          <>
                            <div><strong>Real Name:</strong> {priv.firstName} {priv.middleName || ''} {priv.lastName}</div>
                            <div><strong>Verified Email:</strong> {priv.email}</div>
                            <div><strong>Private Record Status:</strong> {priv.accountStatus}</div>
                          </>
                        )}
                        <div><strong>Registered:</strong> {formatExactDate(selectedAdminUser.createdAt)}</div>
                        <div><strong>Post History:</strong> {userPosts.length} submissions</div>
                      </div>

                      {isAdmin && (
                        <div className="pt-3 border-t border-slate-200/70 dark:border-white/10 space-y-2.5">
                          <div className="flex items-center gap-1 rounded-xl ee-glass-inset p-1">
                            <button
                              type="button"
                              onClick={() => setInspectorPackTab('stickers')}
                              className={`flex-1 inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold transition cursor-pointer ${
                                inspectorPackTab === 'stickers'
                                  ? 'bg-[#0A192F] text-white dark:bg-amber-400 dark:text-slate-950'
                                  : 'text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              <Sticker className="w-3 h-3" />
                              Stickers ({(selectedAdminUser.unlockedStickerPacks || []).length}/9)
                            </button>
                            <button
                              type="button"
                              onClick={() => setInspectorPackTab('gifs')}
                              className={`flex-1 inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold transition cursor-pointer ${
                                inspectorPackTab === 'gifs'
                                  ? 'bg-[#0A192F] text-white dark:bg-amber-400 dark:text-slate-950'
                                  : 'text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              <Film className="w-3 h-3" />
                              GIFs ({(selectedAdminUser.unlockedGifPacks || []).length}/9)
                            </button>
                          </div>

                          {inspectorPackTab === 'stickers' ? (
                            <>
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                                  <Sticker className="w-3.5 h-3.5 text-amber-500" />
                                  Exclusive Sticker Packs ({(selectedAdminUser.unlockedStickerPacks || []).length}/9)
                                </span>
                                <button
                                  type="button"
                                  disabled={savingStickers}
                                  onClick={() =>
                                    handleBulkUserPacks(
                                      selectedAdminUser,
                                      (selectedAdminUser.unlockedStickerPacks || []).length < 9,
                                    )
                                  }
                                  className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                                >
                                  {(selectedAdminUser.unlockedStickerPacks || []).length < 9
                                    ? 'Grant All 9'
                                    : 'Revoke All'}
                                </button>
                              </div>
                              <div className="grid grid-cols-1 gap-1.5 max-h-56 overflow-y-auto pr-1">
                                {EXCLUSIVE_STICKER_PACKS.map((pack) => {
                                  const granted = (selectedAdminUser.unlockedStickerPacks || []).includes(pack.id);
                                  return (
                                    <button
                                      key={pack.id}
                                      type="button"
                                      disabled={savingStickers}
                                      onClick={() => handleToggleUserPack(selectedAdminUser, pack.id)}
                                      className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 border text-left transition cursor-pointer ${
                                        granted
                                          ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-800 dark:text-emerald-200'
                                          : 'ee-glass-inset text-slate-700 dark:text-slate-300 hover:bg-white/75 dark:hover:bg-slate-800/70'
                                      }`}
                                    >
                                      <span className="truncate font-semibold">
                                        #{pack.number} {pack.name}
                                      </span>
                                      <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold">
                                        {granted ? (
                                          <>
                                            <Unlock className="w-3 h-3" /> Granted
                                          </>
                                        ) : (
                                          <>
                                            <Lock className="w-3 h-3" /> Locked
                                          </>
                                        )}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                                  <Film className="w-3.5 h-3.5 text-amber-500" />
                                  Exclusive GIF Packs ({(selectedAdminUser.unlockedGifPacks || []).length}/9)
                                </span>
                                <button
                                  type="button"
                                  disabled={savingStickers}
                                  onClick={() =>
                                    handleBulkUserGifPacks(
                                      selectedAdminUser,
                                      (selectedAdminUser.unlockedGifPacks || []).length < 9,
                                    )
                                  }
                                  className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                                >
                                  {(selectedAdminUser.unlockedGifPacks || []).length < 9
                                    ? 'Grant All 9'
                                    : 'Revoke All'}
                                </button>
                              </div>
                              <div className="grid grid-cols-1 gap-1.5 max-h-56 overflow-y-auto pr-1">
                                {EXCLUSIVE_GIF_PACKS.map((pack) => {
                                  const granted = (selectedAdminUser.unlockedGifPacks || []).includes(pack.id);
                                  return (
                                    <button
                                      key={pack.id}
                                      type="button"
                                      disabled={savingStickers}
                                      onClick={() => handleToggleUserGifPack(selectedAdminUser, pack.id)}
                                      className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 border text-left transition cursor-pointer ${
                                        granted
                                          ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-800 dark:text-emerald-200'
                                          : 'ee-glass-inset text-slate-700 dark:text-slate-300 hover:bg-white/75 dark:hover:bg-slate-800/70'
                                      }`}
                                    >
                                      <span className="truncate font-semibold">
                                        #{pack.number} {pack.name}
                                      </span>
                                      <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold">
                                        {granted ? (
                                          <>
                                            <Unlock className="w-3 h-3" /> Granted
                                          </>
                                        ) : (
                                          <>
                                            <Lock className="w-3 h-3" /> Locked
                                          </>
                                        )}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()
              ) : (
                <p className="text-xs text-slate-500">
                  Select a user row to inspect verified account details, registration date, and post history.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3b. ADMIN EXCLUSIVE STICKER & GIF PACKS MANAGER (1 FREE + 9 ADMIN-ONLY EACH) */}
      {tab === 'stickers' && isAdmin && (() => {
        const activeUser =
          publicUsers.find((u) => u.userId === stickerTargetUid) || publicUsers[0] || null;
        const previewPack =
          STICKER_PACKS.find((p) => p.id === previewPackId) || STICKER_PACKS[0];
        const previewGifPack =
          GIF_PACKS.find((p) => p.id === previewGifPackId) || GIF_PACKS[0];

        return (
          <div className="space-y-4">
            {/* Switch between Sticker Packs & GIF Packs */}
            <div className="inline-flex items-center gap-1.5 rounded-2xl ee-glass-card p-1.5">
              <button
                type="button"
                onClick={() => {
                  setPackMediaMode('stickers');
                  setStickerNotice('');
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition cursor-pointer ${
                  packMediaMode === 'stickers'
                    ? 'bg-[#0A192F] text-white dark:bg-amber-400 dark:text-slate-950 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Sticker className="w-4 h-4" />
                Sticker Packs (1 Free + 9 Exclusive)
              </button>
              <button
                type="button"
                onClick={() => {
                  setPackMediaMode('gifs');
                  setStickerNotice('');
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition cursor-pointer ${
                  packMediaMode === 'gifs'
                    ? 'bg-[#0A192F] text-white dark:bg-amber-400 dark:text-slate-950 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Film className="w-4 h-4" />
                GIF Packs (1 Free + 9 Exclusive)
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 rounded-2xl ee-glass-card p-5 space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    {packMediaMode === 'stickers'
                      ? 'Grant Exclusive Sticker Packs (9 Packs)'
                      : 'Grant Exclusive GIF Packs (9 Packs)'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Pack 1 is free for every student. Only Admin can unlock Packs 2–10 for selected accounts.
                  </p>
                </div>

                {stickerNotice && (
                  <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-3 py-2 text-xs font-medium text-emerald-800 dark:text-emerald-200">
                    {stickerNotice}
                  </div>
                )}

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Select Student / User Account
                  </span>
                  <select
                    value={activeUser?.userId || ''}
                    onChange={(e) => setStickerTargetUid(e.target.value)}
                    className="w-full rounded-xl ee-glass-inset px-3 py-2.5 text-sm text-slate-900 dark:text-white"
                  >
                    {publicUsers.map((u) => (
                      <option key={u.userId} value={u.userId}>
                        @{u.username} (
                        {packMediaMode === 'stickers'
                          ? `${(u.unlockedStickerPacks || []).length}/9 sticker packs`
                          : `${(u.unlockedGifPacks || []).length}/9 GIF packs`}
                        )
                      </option>
                    ))}
                  </select>
                </label>

                {activeUser && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 rounded-xl ee-glass-inset p-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <AvatarRenderer
                          avatarType={activeUser.avatarType}
                          avatarId={activeUser.avatarId}
                          customAvatarUrl={activeUser.customAvatarUrl}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            @{activeUser.username}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {packMediaMode === 'stickers'
                              ? `${(activeUser.unlockedStickerPacks || []).length}/9 Exclusive + Pack 1 Free`
                              : `${(activeUser.unlockedGifPacks || []).length}/9 Exclusive + GIF Pack 1 Free`}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={savingStickers}
                          onClick={() =>
                            packMediaMode === 'stickers'
                              ? handleBulkUserPacks(activeUser, true)
                              : handleBulkUserGifPacks(activeUser, true)
                          }
                          className="rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold text-slate-950 hover:bg-amber-300 cursor-pointer"
                        >
                          Grant All 9
                        </button>
                        <button
                          type="button"
                          disabled={savingStickers}
                          onClick={() =>
                            packMediaMode === 'stickers'
                              ? handleBulkUserPacks(activeUser, false)
                              : handleBulkUserGifPacks(activeUser, false)
                          }
                          className="rounded-lg ee-glass-inset px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          Revoke All
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {packMediaMode === 'stickers'
                        ? EXCLUSIVE_STICKER_PACKS.map((pack) => {
                            const granted = (activeUser.unlockedStickerPacks || []).includes(pack.id);
                            return (
                              <div
                                key={pack.id}
                                className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 border transition ${
                                  granted
                                    ? 'bg-emerald-500/12 border-emerald-400/40'
                                    : 'ee-glass-inset'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => setPreviewPackId(pack.id)}
                                  className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer"
                                >
                                  <StickerRenderer sticker={pack.stickers[0]} size="xs" />
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                      Pack {pack.number}: {pack.name}
                                    </div>
                                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                      25 live animated stickers
                                    </div>
                                  </div>
                                </button>

                                <button
                                  type="button"
                                  disabled={savingStickers}
                                  onClick={() => handleToggleUserPack(activeUser, pack.id)}
                                  className={`shrink-0 min-h-[34px] inline-flex items-center gap-1 rounded-xl px-3 py-1 text-xs font-bold transition cursor-pointer ${
                                    granted
                                      ? 'bg-rose-500/15 border border-rose-400/40 text-rose-700 dark:text-rose-300 hover:bg-rose-500/25'
                                      : 'bg-[#0A192F] dark:bg-amber-400 text-white dark:text-slate-950 hover:opacity-90'
                                  }`}
                                >
                                  {granted ? (
                                    <>
                                      <X className="w-3.5 h-3.5" /> Revoke
                                    </>
                                  ) : (
                                    <>
                                      <Check className="w-3.5 h-3.5" /> Give Pack
                                    </>
                                  )}
                                </button>
                              </div>
                            );
                          })
                        : EXCLUSIVE_GIF_PACKS.map((pack) => {
                            const granted = (activeUser.unlockedGifPacks || []).includes(pack.id);
                            return (
                              <div
                                key={pack.id}
                                className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 border transition ${
                                  granted
                                    ? 'bg-emerald-500/12 border-emerald-400/40'
                                    : 'ee-glass-inset'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => setPreviewGifPackId(pack.id)}
                                  className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer"
                                >
                                  <GifRenderer
                                    gif={pack.gifs[0]}
                                    size="sm"
                                    animated={false}
                                    className="!w-14 !h-10 shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                      GIF Pack {pack.number}: {pack.name}
                                    </div>
                                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                      25 looping animated GIFs
                                    </div>
                                  </div>
                                </button>

                                <button
                                  type="button"
                                  disabled={savingStickers}
                                  onClick={() => handleToggleUserGifPack(activeUser, pack.id)}
                                  className={`shrink-0 min-h-[34px] inline-flex items-center gap-1 rounded-xl px-3 py-1 text-xs font-bold transition cursor-pointer ${
                                    granted
                                      ? 'bg-rose-500/15 border border-rose-400/40 text-rose-700 dark:text-rose-300 hover:bg-rose-500/25'
                                      : 'bg-[#0A192F] dark:bg-amber-400 text-white dark:text-slate-950 hover:opacity-90'
                                  }`}
                                >
                                  {granted ? (
                                    <>
                                      <X className="w-3.5 h-3.5" /> Revoke
                                    </>
                                  ) : (
                                    <>
                                      <Check className="w-3.5 h-3.5" /> Give Pack
                                    </>
                                  )}
                                </button>
                              </div>
                            );
                          })}
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 rounded-2xl ee-glass-card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {packMediaMode === 'stickers'
                        ? `Live Sticker Showcase (${STICKER_PACKS.length} Packs × 25 = 250 Stickers)`
                        : `Live GIF Showcase (${GIF_PACKS.length} Packs × 25 = 250 GIFs)`}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {packMediaMode === 'stickers'
                        ? 'Click any pack to preview all 25 unique live animated sticker designs.'
                        : 'Click any pack to preview all 25 unique looping animated GIFs.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {packMediaMode === 'stickers'
                    ? STICKER_PACKS.map((pack) => (
                        <button
                          key={pack.id}
                          type="button"
                          onClick={() => setPreviewPackId(pack.id)}
                          className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
                            previewPack.id === pack.id
                              ? 'bg-[#0A192F] text-white border-amber-400/60 dark:bg-amber-400 dark:text-slate-950'
                              : 'ee-glass-inset text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          #{pack.number} {pack.isFreeForAll ? 'Free' : 'VIP'}
                        </button>
                      ))
                    : GIF_PACKS.map((pack) => (
                        <button
                          key={pack.id}
                          type="button"
                          onClick={() => setPreviewGifPackId(pack.id)}
                          className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
                            previewGifPack.id === pack.id
                              ? 'bg-[#0A192F] text-white border-amber-400/60 dark:bg-amber-400 dark:text-slate-950'
                              : 'ee-glass-inset text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          #{pack.number} {pack.isFreeForAll ? 'Free' : 'VIP'}
                        </button>
                      ))}
                </div>

                {packMediaMode === 'stickers' ? (
                  <>
                    <div className="rounded-xl ee-glass-inset p-3 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                          Pack {previewPack.number}: {previewPack.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {previewPack.tagline}
                        </div>
                      </div>
                      <span
                        className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                          previewPack.isFreeForAll
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-400/20 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {previewPack.isFreeForAll ? 'Free for All' : 'Admin Exclusive'}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 max-h-[30rem] overflow-y-auto pr-1">
                      {previewPack.stickers.map((stk) => (
                        <div
                          key={stk.id}
                          className="rounded-xl ee-glass-inset p-2 flex flex-col items-center justify-center gap-1 text-center"
                        >
                          <StickerRenderer sticker={stk} size="md" animated />
                          <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-200 truncate w-full">
                            {stk.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="rounded-xl ee-glass-inset p-3 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                          GIF Pack {previewGifPack.number}: {previewGifPack.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {previewGifPack.tagline}
                        </div>
                      </div>
                      <span
                        className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                          previewGifPack.isFreeForAll
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-400/20 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {previewGifPack.isFreeForAll ? 'Free for All' : 'Admin Exclusive'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[30rem] overflow-y-auto pr-1">
                      {previewGifPack.gifs.map((gif) => (
                        <div
                          key={gif.id}
                          className="rounded-xl ee-glass-inset p-2 flex flex-col items-center justify-center gap-1.5 text-center"
                        >
                          <GifRenderer gif={gif} size="sm" animated className="!w-full !h-20" />
                          <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-200 truncate w-full">
                            {gif.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* 4. REPORTS MANAGEMENT */}
      {tab === 'reports' && (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <div className="rounded-2xl ee-glass-card p-8 text-center text-sm text-slate-500">
              No community reports filed.
            </div>
          ) : (
            reports.map((rep) => (
              <div
                key={rep.id}
                className="rounded-2xl ee-glass-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {rep.targetType.toUpperCase()} Report · {rep.reason.replace('_', ' ')} ·{' '}
                    <span className="text-amber-600">{rep.status.toUpperCase()}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Reported user: <strong>@{rep.reportedUsername}</strong> · Filed by @{rep.reporterUsername}
                  </p>
                  {rep.details && <p className="text-xs text-slate-500">&ldquo;{rep.details}&rdquo;</p>}
                </div>
                {rep.status === 'open' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        await adminResolveReport({
                          reportId: rep.id,
                          status: 'resolved',
                          resolutionNote: 'Action taken by moderation team',
                          actor: profile,
                          actorRole: actorRoleLabel,
                        });
                        await loadAllAdminData();
                      }}
                      className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      Mark Resolved
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminResolveReport({
                          reportId: rep.id,
                          status: 'dismissed',
                          resolutionNote: 'No violation found',
                          actor: profile,
                          actorRole: actorRoleLabel,
                        });
                        await loadAllAdminData();
                      }}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* 5. MODERATOR MANAGEMENT */}
      {tab === 'moderators' && isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl ee-glass-card p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Assign Moderator Role
            </h2>
            <select
              value={modTargetId}
              onChange={(e) => setModTargetId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
            >
              <option value="">Select registered student...</option>
              {publicUsers
                .filter((u) => u.userId !== profile.userId)
                .map((u) => (
                  <option key={u.userId} value={u.userId}>
                    @{u.username} ({u.roleBadge})
                  </option>
                ))}
            </select>

            <div className="space-y-2 text-xs">
              {(
                [
                  ['approvePosts', 'Approve / reject posts'],
                  ['deletePosts', 'Hide / delete violating posts'],
                  ['manageComments', 'Moderate comments'],
                  ['reviewReports', 'Resolve user reports'],
                  ['suspendUsers', 'Suspend / reactivate accounts'],
                ] as const
              ).map(([k, label]) => (
                <label key={k} className="flex items-center justify-between py-1 cursor-pointer">
                  <span className="text-slate-700 dark:text-slate-300">{label}</span>
                  <input
                    type="checkbox"
                    checked={modPerms[k]}
                    onChange={(e) => setModPerms((p) => ({ ...p, [k]: e.target.checked }))}
                    className="accent-amber-400"
                  />
                </label>
              ))}
            </div>

            <button
              type="button"
              onClick={async () => {
                const target = publicUsers.find((u) => u.userId === modTargetId);
                if (!target) return;
                await adminSaveModerator({
                  targetUser: target,
                  permissions: modPerms,
                  actor: profile,
                });
                setModTargetId('');
                await loadAllAdminData();
              }}
              className="w-full rounded-xl bg-[#0A192F] dark:bg-amber-400 px-4 py-2.5 text-xs font-bold text-white dark:text-slate-950 cursor-pointer"
            >
              Grant Moderator Permissions
            </button>
          </div>

          <div className="lg:col-span-7 rounded-2xl ee-glass-card p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Active Moderators ({moderators.length})
            </h2>
            {moderators.length === 0 ? (
              <p className="text-xs text-slate-500">No moderators assigned yet.</p>
            ) : (
              moderators.map((mod) => {
                const targetProf = publicUsers.find((u) => u.userId === mod.userId);
                return (
                  <div
                    key={mod.userId}
                    className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 p-3.5"
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        @{mod.username}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Permissions:{' '}
                        {Object.entries(mod.permissions)
                          .filter(([, v]) => v)
                          .map(([k]) => k)
                          .join(', ')}
                      </div>
                    </div>
                    {targetProf && (
                      <button
                        type="button"
                        onClick={async () => {
                          await adminRevokeModerator(targetProf, profile);
                          await loadAllAdminData();
                        }}
                        className="rounded-xl border border-red-200 dark:border-red-900 px-3 py-1.5 text-xs font-semibold text-red-600 cursor-pointer"
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* 6. SYSTEM SETTINGS */}
      {tab === 'settings' && isAdmin && (
        <div className="rounded-2xl ee-glass-card p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Platform System Settings
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Configure posting modes, moderation filters, upload limits, and maintenance mode
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export Data (JSON)
            </button>
          </div>

          {settingsSavedMsg && (
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
              {settingsSavedMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            {(
              [
                ['postingEnabled', 'Enable New Post Submissions'],
                ['requirePostApproval', 'Require Manual Moderator Approval Before Publishing'],
                ['maintenanceMode', 'Enable Maintenance Mode (Pause Public Feed)'],
                ['profanityFilterEnabled', 'Automatic Profanity Filter'],
                ['spamDetectionEnabled', 'Automatic Spam & Duplicate Detection'],
              ] as const
            ).map(([field, label]) => (
              <label
                key={field}
                className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 p-4 cursor-pointer"
              >
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{label}</span>
                <input
                  type="checkbox"
                  checked={draftSettings[field]}
                  onChange={(e) =>
                    setDraftSettings((s) => ({ ...s, [field]: e.target.checked }))
                  }
                  className="accent-amber-400"
                />
              </label>
            ))}

            <label className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
              <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                Max Post Image Upload Size (KB)
              </span>
              <input
                type="number"
                min={50}
                max={2048}
                value={draftSettings.maxImageSizeKb}
                onChange={(e) =>
                  setDraftSettings((s) => ({
                    ...s,
                    maxImageSizeKb: Math.max(50, Math.min(2048, parseInt(e.target.value, 10) || 350)),
                  }))
                }
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm font-mono"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Blocked Keywords (comma-separated)
              </span>
              <input
                type="text"
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                placeholder="scam, phishing, leaked_exam"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Maintenance Mode Banner Message
              </span>
              <input
                type="text"
                maxLength={300}
                value={draftSettings.maintenanceMessage || ''}
                onChange={(e) =>
                  setDraftSettings((s) => ({ ...s, maintenanceMessage: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
            </label>
          </div>

          <div className="rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/50 dark:bg-amber-400/5 p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  App Version &amp; Update Notification Broadcast
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Bump the version and publish release notes to notify all users with a New Update Version Available alert.
                </p>
              </div>
              <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Client Build: v{APP_VERSION}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="space-y-1.5">
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Latest Published Version
                </span>
                <input
                  type="text"
                  maxLength={VALIDATION.APP_VERSION_MAX}
                  value={draftSettings.latestAppVersion ?? APP_VERSION}
                  onChange={(e) =>
                    setDraftSettings((s) => ({ ...s, latestAppVersion: e.target.value }))
                  }
                  placeholder="2.3.0"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm font-mono text-slate-900 dark:text-white"
                />
              </label>

              <label className="sm:col-span-2 space-y-1.5">
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Release Notes (Shown in Update Available Alert)
                </span>
                <input
                  type="text"
                  maxLength={VALIDATION.RELEASE_NOTES_MAX}
                  value={draftSettings.releaseNotes ?? APP_DEFAULT_RELEASE_NOTES}
                  onChange={(e) =>
                    setDraftSettings((s) => ({ ...s, releaseNotes: e.target.value }))
                  }
                  placeholder="What's new in this update..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={async () => {
                  const keywords = keywordInput
                    .split(',')
                    .map((k) => k.trim())
                    .filter(Boolean)
                    .slice(0, 50);
                  const nextVersion = normalizeVersion(draftSettings.latestAppVersion || APP_VERSION);
                  const next: SystemSettings = {
                    ...draftSettings,
                    blockedKeywords: keywords,
                    latestAppVersion: nextVersion,
                    releaseNotes: (draftSettings.releaseNotes || APP_DEFAULT_RELEASE_NOTES).trim(),
                    updatePublishedAt: new Date().toISOString(),
                  };
                  setDraftSettings(next);
                  await adminSaveSystemSettings(next, profile);
                  setSettingsSavedMsg(`Update v${nextVersion} published and pushed to active users.`);
                  onRefreshWall();
                }}
                className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300 transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Publish New Update &amp; Notify Users
              </button>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Tip: Change version (e.g. from {APP_VERSION} to 2.3.0) and click Publish to alert users immediately.
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={async () => {
              const keywords = keywordInput
                .split(',')
                .map((k) => k.trim())
                .filter(Boolean)
                .slice(0, 50);
              const next: SystemSettings = {
                ...draftSettings,
                blockedKeywords: keywords,
              };
              await adminSaveSystemSettings(next, profile);
              setSettingsSavedMsg('System settings saved and logged.');
              onRefreshWall();
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0A192F] dark:bg-amber-400 px-5 py-2.5 text-sm font-bold text-white dark:text-slate-950 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            Save System Settings
          </button>
        </div>
      )}

      {/* 7. IMMUTABLE AUDIT LOGS */}
      {tab === 'audit' && isAdmin && (
        <>
          <div className="md:hidden space-y-2.5">
            {auditLogs.length === 0 ? (
              <div className="rounded-2xl ee-glass-card p-8 text-center text-xs text-slate-500">
                No audit log entries recorded yet.
              </div>
            ) : (
              auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-2xl ee-glass-card p-4 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-amber-600 dark:text-amber-400">{log.action}</span>
                    <span className="font-mono text-[11px] text-slate-400">{formatExactDate(log.createdAt)}</span>
                  </div>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    @{log.actorUsername} ({log.actorRole})
                  </div>
                  <div className="font-mono text-[11px] text-slate-500">
                    {log.targetType}/{log.targetId.slice(0, 10)}
                  </div>
                  {log.details && <p className="text-slate-600 dark:text-slate-300 break-words">{log.details}</p>}
                </div>
              ))
            )}
          </div>

          <div className="hidden md:block rounded-2xl ee-glass-card overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-3 px-4 font-semibold">Timestamp</th>
                  <th className="py-3 px-4 font-semibold">Actor</th>
                  <th className="py-3 px-4 font-semibold">Action</th>
                  <th className="py-3 px-4 font-semibold">Target</th>
                  <th className="py-3 px-4 font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">
                      No audit log entries recorded yet.
                    </td>
                  </tr>
                ) : (
                  auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                        {formatExactDate(log.createdAt)}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                        @{log.actorUsername} ({log.actorRole})
                      </td>
                      <td className="py-3 px-4 font-mono text-amber-600 dark:text-amber-400">
                        {log.action}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-500">
                        {log.targetType}/{log.targetId.slice(0, 10)}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                        {log.details}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};
