import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { useRegisterSW } from 'virtual:pwa-register/react';
import {
  Bell,
  Compass,
  Flame,
  Home,
  LayoutGrid,
  Megaphone,
  Moon,
  PenSquare,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  TrendingUp,
  User as UserIcon,
  Wrench,
} from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import {
  AppUpdateSection,
  UpdateNotificationBanner,
} from './components/AppUpdateSection.tsx';
import { AuthScreen } from './components/AuthScreen.tsx';
import { AvatarRenderer } from './components/AvatarRenderer.tsx';
import { CreatePostView } from './components/CreatePostView.tsx';
import { EditProfileAndStudio } from './components/EditProfileAndStudio.tsx';
import { LegalPages } from './components/LegalPages.tsx';
import {
  AnnouncementsView,
  NotificationsView,
} from './components/NotificationsAndAnnouncements.tsx';
import { OfflineIndicator } from './components/OfflineIndicator.tsx';
import { PostCard } from './components/PostCard.tsx';
import { PostDetailView } from './components/PostDetailView.tsx';
import { ProfileSetupWizard } from './components/ProfileSetupWizard.tsx';
import { PublicProfileView } from './components/PublicProfileView.tsx';
import { PWAInstallButton } from './components/PWAInstallButton.tsx';
import { ReportModal } from './components/ReportModal.tsx';
import { auth, testConnection } from './lib/firebase.ts';
import {
  adminDeletePost,
  ensureOwnerBootstrap,
  fetchAnnouncements,
  fetchApprovedPosts,
  fetchMyNotifications,
  getPublicProfile,
  getUserRoleFlags,
  loadCategories,
  loadSystemSettings,
  seedDefaultCategoriesIfAdmin,
  subscribeAnnouncements,
  subscribeApprovedPosts,
  subscribeMyNotifications,
  subscribeOwnPublicProfile,
  subscribeSystemSettings,
} from './lib/firestoreService.ts';
import { DEFAULT_CATEGORIES, DEFAULT_SYSTEM_SETTINGS } from './lib/safety.ts';
import {
  APP_DEFAULT_RELEASE_NOTES,
  APP_VERSION,
  acknowledgeAppVersion,
  compareSemver,
  getEffectiveCurrentVersion,
  normalizeVersion,
} from './lib/version.ts';
import type {
  Announcement,
  AppRoute,
  Category,
  Comment,
  NotificationItem,
  Post,
  PublicProfile,
  SystemSettings,
} from './types/index.ts';

type FeedSort = 'latest' | 'trending' | 'most_liked';

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('ee_theme') === 'dark';
  });
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      localStorage.getItem('ee_reduced_motion') === 'true' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  });

  // Auth & Identity State
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [profileChecked, setProfileChecked] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [isModerator, setIsModerator] = useState(false);
  const [sessionError, setSessionError] = useState('');

  // App Data State
  const [route, setRoute] = useState<AppRoute>('feed');
  const [feedSort, setFeedSort] = useState<FeedSort>('latest');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_SYSTEM_SETTINGS);
  const [loadingFeed, setLoadingFeed] = useState(false);

  // Selected Target State
  const [activePost, setActivePost] = useState<Post | null>(null);
  const [viewingUserId, setViewingUserId] = useState<string>('');
  const [reportTarget, setReportTarget] = useState<{
    type: 'post' | 'comment';
    id: string;
    postId: string;
    reportedUserId: string;
    reportedUsername: string;
  } | null>(null);
  const [toastMsg, setToastMsg] = useState('');

  // App Version & PWA Update State
  const swRegistrationRef = useRef<ServiceWorkerRegistration | undefined>(undefined);
  const lastAlertedUpdateKeyRef = useRef<string>('');
  const [effectiveVersion, setEffectiveVersion] = useState<string>(() =>
    getEffectiveCurrentVersion(),
  );
  const [dismissedBannerVersion, setDismissedBannerVersion] = useState<string | null>(null);
  const [checkingUpdates, setCheckingUpdates] = useState(false);
  const [applyingUpdate, setApplyingUpdate] = useState(false);
  const [lastCheckedLabel, setLastCheckedLabel] = useState('');
  const [pushPermission, setPushPermission] = useState<NotificationPermission | 'unsupported'>(
    () => (typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'),
  );

  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, registration) {
      swRegistrationRef.current = registration;
    },
  });

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3200);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('ee_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('ee_reduced_motion', reducedMotion ? 'true' : 'false');
  }, [reducedMotion]);

  useEffect(() => {
    testConnection();
  }, []);

  const loadWorkspaceData = useCallback(async (uid: string) => {
    setLoadingFeed(true);
    try {
      const [fetchedPosts, fetchedCats, fetchedAnns, fetchedNotifs, fetchedSettings] =
        await Promise.all([
          fetchApprovedPosts(60),
          loadCategories(),
          fetchAnnouncements(),
          fetchMyNotifications(uid),
          loadSystemSettings(),
        ]);
      setPosts(fetchedPosts);
      setCategories(fetchedCats);
      setAnnouncements(fetchedAnns);
      setNotifications(fetchedNotifs);
      setSettings(fetchedSettings);
    } finally {
      setLoadingFeed(false);
    }
  }, []);

  const syncUserSession = useCallback(
    async (user: User | null) => {
      setFirebaseUser(user);
      setSessionError('');
      if (!user) {
        setProfile(null);
        setIsAdmin(false);
        setIsOwner(false);
        setIsModerator(false);
        setProfileChecked(true);
        setAuthReady(true);
        return;
      }

      setProfileChecked(false);
      try {
        await ensureOwnerBootstrap(user.uid, user.email);
        const [prof, roleFlags] = await Promise.all([
          getPublicProfile(user.uid),
          getUserRoleFlags(user.uid, user.email),
        ]);
        setProfile(prof);
        setIsAdmin(roleFlags.isAdmin);
        setIsOwner(roleFlags.isOwner);
        setIsModerator(roleFlags.isModerator);
        if (roleFlags.isAdmin) {
          seedDefaultCategoriesIfAdmin();
        }
        if (prof) {
          await loadWorkspaceData(user.uid);
        }
      } catch (err) {
        setSessionError(
          err instanceof Error
            ? err.message
            : 'Unable to load your EE Freedom Wall account. Please check your connection and try again.',
        );
      } finally {
        setProfileChecked(true);
        setAuthReady(true);
      }
    },
    [loadWorkspaceData],
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      syncUserSession(user);
    });
    return unsub;
  }, [syncUserSession]);

  // Real-time SystemSettings subscription so admin-published app updates notify active users instantly
  useEffect(() => {
    if (!firebaseUser) return;
    const unsub = subscribeSystemSettings((nextSettings) => {
      setSettings(nextSettings);
    });
    return unsub;
  }, [firebaseUser]);

  // Real-time Feed, Announcements & Notifications sync so other users' posts appear immediately
  useEffect(() => {
    if (!firebaseUser || !profile) return;

    let initialPostsLoaded = false;
    let knownPostIds = new Set<string>();

    const unsubPosts = subscribeApprovedPosts(60, (livePosts) => {
      setPosts(livePosts);
      setLoadingFeed(false);

      if (!initialPostsLoaded) {
        initialPostsLoaded = true;
        knownPostIds = new Set(livePosts.map((p) => p.id));
        return;
      }

      const newlyArrived = livePosts.find(
        (p) => !knownPostIds.has(p.id) && p.authorId !== profile.userId,
      );
      knownPostIds = new Set(livePosts.map((p) => p.id));
      if (newlyArrived) {
        showToast(`New post from @${newlyArrived.authorUsername}`);
      }
    });

    const unsubAnnouncements = subscribeAnnouncements((liveAnns) => {
      setAnnouncements(liveAnns);
    });

    const unsubNotifications = subscribeMyNotifications(firebaseUser.uid, (liveNotifs) => {
      setNotifications(liveNotifs);
    });

    const unsubOwnProfile = subscribeOwnPublicProfile(firebaseUser.uid, (liveProfile) => {
      setProfile(liveProfile);
    });

    return () => {
      unsubPosts();
      unsubAnnouncements();
      unsubNotifications();
      unsubOwnProfile();
    };
  }, [firebaseUser, profile?.userId, showToast]);

  // Periodic & foreground Service Worker update checks
  useEffect(() => {
    const checkSw = () => {
      swRegistrationRef.current?.update().catch(() => {
        // Ignore transient offline errors during background SW update polling
      });
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkSw();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    const interval = window.setInterval(checkSw, 10 * 60 * 1000);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(interval);
    };
  }, []);

  const latestVersion = useMemo(
    () => normalizeVersion(settings.latestAppVersion || APP_VERSION),
    [settings.latestAppVersion],
  );
  const hasRemoteUpdate = useMemo(
    () => compareSemver(latestVersion, effectiveVersion) > 0,
    [latestVersion, effectiveVersion],
  );
  const hasUpdateAvailable = needRefresh || hasRemoteUpdate;
  const releaseNotesText = settings.releaseNotes || APP_DEFAULT_RELEASE_NOTES;

  // Automatically notify user once per detected update version/build
  useEffect(() => {
    if (!firebaseUser || !profile || !hasUpdateAvailable) return;
    const alertKey = `${latestVersion}:${needRefresh ? 'sw' : 'remote'}`;
    if (lastAlertedUpdateKeyRef.current === alertKey) return;

    const storageKey = 'ee_last_alerted_update_key';
    const previouslyAlerted =
      typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(storageKey) : null;
    lastAlertedUpdateKeyRef.current = alertKey;

    if (previouslyAlerted === alertKey) return;
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(storageKey, alertKey);
    }

    showToast(`New update available: v${latestVersion}`);
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification('EE FREEDOM WALL · New Update Available', {
          body: `Version v${latestVersion}: ${releaseNotesText}`,
          icon: `${import.meta.env.BASE_URL}pwa-192x192.png`,
        });
      } catch {
        // Ignore browsers that restrict direct Notification construction outside SW
      }
    }
  }, [firebaseUser, profile, hasUpdateAvailable, latestVersion, needRefresh, releaseNotesText, showToast]);

  const handleCheckForUpdates = useCallback(async () => {
    setCheckingUpdates(true);
    try {
      const [freshSettings] = await Promise.all([
        loadSystemSettings(),
        swRegistrationRef.current?.update().catch(() => undefined),
      ]);
      setSettings(freshSettings);
      const freshLatest = normalizeVersion(freshSettings.latestAppVersion || APP_VERSION);
      const remoteNewer = compareSemver(freshLatest, effectiveVersion) > 0;
      const nowLabel = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      setLastCheckedLabel(`Last checked at ${nowLabel}`);
      if (needRefresh || remoteNewer) {
        setDismissedBannerVersion(null);
        showToast(`New update available: v${freshLatest}`);
      } else {
        showToast(`You are on the latest version (v${effectiveVersion}).`);
      }
    } finally {
      setCheckingUpdates(false);
    }
  }, [effectiveVersion, needRefresh, showToast]);

  const handleApplyUpdate = useCallback(async () => {
    setApplyingUpdate(true);
    try {
      acknowledgeAppVersion(latestVersion);
      setEffectiveVersion(latestVersion);
      setDismissedBannerVersion(latestVersion);
      if (needRefresh) {
        await updateServiceWorker(true);
      } else {
        await swRegistrationRef.current?.update().catch(() => undefined);
        window.location.reload();
      }
    } finally {
      setApplyingUpdate(false);
    }
  }, [latestVersion, needRefresh, updateServiceWorker]);

  const handleEnablePushAlerts = useCallback(async () => {
    if (typeof Notification === 'undefined') {
      setPushPermission('unsupported');
      return;
    }
    const result = await Notification.requestPermission();
    setPushPermission(result);
    if (result === 'granted') {
      showToast('Update alerts enabled on this device.');
    } else if (result === 'denied') {
      showToast('Browser notifications blocked. In-app update alerts remain active.');
    }
  }, [showToast]);

  // Filtered & Sorted Feed
  const visiblePosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = posts.filter((p) => {
      const matchesCat =
        selectedCategoryId === 'all' || p.categoryId === selectedCategoryId;
      const matchesSearch =
        !q ||
        p.content.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.authorUsername.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    const effectiveSort: FeedSort =
      route === 'trending' ? 'trending' : feedSort;

    list = [...list].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (effectiveSort === 'most_liked') {
        return (b.reactionCounts?.total || 0) - (a.reactionCounts?.total || 0);
      }
      if (effectiveSort === 'trending') {
        const scoreA = (a.reactionCounts?.total || 0) + (a.commentCount || 0) * 2;
        const scoreB = (b.reactionCounts?.total || 0) + (b.commentCount || 0) * 2;
        return scoreB - scoreA;
      }
      const secA = (a.createdAt as { seconds?: number })?.seconds || 0;
      const secB = (b.createdAt as { seconds?: number })?.seconds || 0;
      return secB - secA;
    });

    return list;
  }, [posts, selectedCategoryId, searchQuery, feedSort, route]);

  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => !n.read).length + (hasUpdateAvailable ? 1 : 0),
    [notifications, hasUpdateAvailable],
  );

  const openPublicUser = (uid: string) => {
    setViewingUserId(uid);
    setRoute('profile');
  };

  const openPostDetail = (post: Post) => {
    setActivePost(post);
    setRoute('post-detail');
  };

  const handleDeletePost = async (post: Post) => {
    if (!profile) return;
    await adminDeletePost(
      post.id,
      profile,
      isAdmin ? 'EE Admin' : isModerator ? 'EE Moderator' : 'Author',
    );
    setPosts((prev) => prev.filter((p) => p.id !== post.id));
    if (route === 'post-detail') setRoute('feed');
    showToast('Post deleted.');
  };

  // Loading Boot Gate
  if (!authReady || (firebaseUser && !profileChecked)) {
    return (
      <div className="min-h-screen ee-glass-canvas flex flex-col items-center justify-center p-6">
        <div className="ee-glass-card rounded-3xl px-8 py-7 flex flex-col items-center">
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="EE Freedom Wall" className="w-12 h-12 rounded-2xl animate-pulse" />
          <p className="mt-4 text-sm font-semibold text-slate-700 dark:text-slate-200">
            Loading EE FREEDOM WALL...
          </p>
        </div>
      </div>
    );
  }

  // Session Load Error Recovery Gate
  if (sessionError && firebaseUser) {
    return (
      <div className="min-h-screen ee-glass-canvas flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl ee-glass-card p-8 text-center space-y-4">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Could Not Load Your Session</h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 break-words">{sessionError}</p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => syncUserSession(firebaseUser)}
              className="flex-1 rounded-xl bg-[#0A192F] dark:bg-amber-400 px-4 py-2.5 text-xs font-bold text-white dark:text-slate-950 cursor-pointer"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => auth.signOut()}
              className="flex-1 rounded-xl ee-glass-inset px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // First-Time Opening — Welcome / Login / Sign-Up Gate
  if (!firebaseUser) {
    return (
      <>
        <AuthScreen
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
        />
        <OfflineIndicator />
      </>
    );
  }

  // Mandatory 5-Step Profile Setup Wizard for New Users
  if (!profile) {
    return (
      <>
        <ProfileSetupWizard
          firebaseUser={firebaseUser}
          isAdmin={isAdmin}
          onCompleted={async (newProfile) => {
            setProfile(newProfile);
            await loadWorkspaceData(firebaseUser.uid);
          }}
        />
        <OfflineIndicator />
      </>
    );
  }

  // Maintenance Mode Gate for non-admins
  if (settings.maintenanceMode && !isAdmin && route !== 'admin-login' && route !== 'admin-dashboard') {
    return (
      <div className="min-h-screen ee-glass-canvas flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl ee-glass-card p-8 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-xl bg-amber-400/20 text-amber-500 flex items-center justify-center">
            <Wrench className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Scheduled Maintenance</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {settings.maintenanceMessage || 'EE FREEDOM WALL is undergoing maintenance. Please check back soon.'}
          </p>
          <button
            type="button"
            onClick={() => setRoute('admin-login')}
            className="text-xs font-semibold text-amber-600 dark:text-amber-400 underline cursor-pointer"
          >
            Administrator Portal
          </button>
        </div>
      </div>
    );
  }

  const latestPinnedAnnouncement = announcements[0];

  return (
    <div className="min-h-screen ee-glass-canvas flex flex-col pb-[calc(5.25rem+env(safe-area-inset-bottom,0px))] md:pb-10">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 pt-safe border-b ee-glass-bar">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-3 sm:gap-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setSelectedCategoryId('all');
              setRoute('feed');
            }}
            className="flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 min-w-0 cursor-pointer"
          >
            <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="EE Freedom Wall" className="w-7 h-7 rounded-lg shrink-0 shadow-xs" />
            <span className="font-display text-sm sm:text-lg font-extrabold tracking-tight text-[#0A192F] dark:text-white truncate">
              EE FREEDOM WALL
            </span>
          </button>

          {/* Zone 2: 5 Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-4 lg:gap-6 text-sm font-medium text-slate-700 dark:text-slate-200">
            {(
              [
                ['feed', 'Home'],
                ['trending', 'Trending'],
                ['categories', 'Categories'],
                ['announcements', 'Announcements'],
                ['about', 'About'],
              ] as const
            ).map(([r, label]) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoute(r)}
                className={`whitespace-nowrap shrink-0 py-1 transition cursor-pointer ${
                  route === r
                    ? 'text-[#0A192F] dark:text-amber-400 font-semibold border-b-2 border-amber-400'
                    : 'hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setRoute('create-post')}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-[#0A192F]/95 dark:bg-amber-400 px-3 sm:px-3.5 py-2 text-xs font-bold text-white dark:text-slate-950 hover:opacity-90 transition whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              <PenSquare className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">SHARE YOUR THOUGHTS</span>
              <span className="sm:hidden">Post</span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Toolbar (Search, Notifications, Theme, PWA Install, Profile, Admin Portal) */}
      <div className="border-b ee-glass-bar">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="relative w-full sm:flex-1 sm:max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (route !== 'feed' && route !== 'trending') setRoute('feed');
              }}
              placeholder="Search posts, categories, or @usernames..."
              className="w-full rounded-xl ee-glass-inset pl-9 pr-3 py-2 sm:py-1.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2">
            <PWAInstallButton compact />

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setRoute('notifications')}
                className="relative min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl ee-glass-inset text-slate-700 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-slate-800/70 transition cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-amber-400 text-[10px] font-bold text-slate-950 flex items-center justify-center px-1 font-mono shadow-xs">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl ee-glass-inset text-slate-700 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-slate-800/70 transition cursor-pointer"
                aria-label="Toggle Light or Dark mode"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>

              {(isAdmin || isModerator) && (
                <button
                  type="button"
                  onClick={() => setRoute('admin-dashboard')}
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-amber-400/20 backdrop-blur-md border border-amber-400/45 px-3 py-1.5 text-xs font-bold text-amber-800 dark:text-amber-300 hover:bg-amber-400/30 transition whitespace-nowrap cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin
                </button>
              )}

              <button
                type="button"
                onClick={() => openPublicUser(profile.userId)}
                className="min-h-[40px] inline-flex items-center gap-2 rounded-xl ee-glass-inset px-2 sm:pl-1.5 sm:pr-3 py-1 hover:bg-white/80 dark:hover:bg-slate-800/70 transition cursor-pointer"
              >
                <AvatarRenderer
                  avatarType={profile.avatarType}
                  avatarId={profile.avatarId}
                  customAvatarUrl={profile.customAvatarUrl}
                  customAvatarEffect={profile.customAvatarEffect}
                  size="xs"
                  animated={!reducedMotion}
                />
                <span className="text-xs font-bold text-slate-800 dark:text-white hidden sm:inline">
                  @{profile.username}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* New Update Version Available Banner */}
      <UpdateNotificationBanner
        visible={hasUpdateAvailable && dismissedBannerVersion !== latestVersion}
        latestVersion={latestVersion}
        releaseNotes={releaseNotesText}
        isSwUpdateReady={needRefresh}
        updating={applyingUpdate}
        onApplyUpdate={handleApplyUpdate}
        onDismiss={() => setDismissedBannerVersion(latestVersion)}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6">
        {(route === 'feed' || route === 'trending') && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6 items-start">
            {/* Left Sidebar: Channels & Identity */}
            <aside className="hidden lg:block lg:col-span-3 space-y-5 sticky top-20">
              <div className="rounded-2xl ee-glass-card p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <AvatarRenderer
                    avatarType={profile.avatarType}
                    avatarId={profile.avatarId}
                    customAvatarUrl={profile.customAvatarUrl}
                    customAvatarEffect={profile.customAvatarEffect}
                    size="lg"
                    animated={!reducedMotion}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                      @{profile.username}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      {profile.roleBadge}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-200/60 dark:border-white/10 text-xs">
                  <button
                    type="button"
                    onClick={() => setRoute('avatar-studio')}
                    className="inline-flex items-center justify-center gap-1 rounded-xl ee-glass-inset py-2 font-semibold text-slate-700 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-slate-800/70 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    Avatars
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoute('edit-profile')}
                    className="inline-flex items-center justify-center gap-1 rounded-xl ee-glass-inset py-2 font-semibold text-slate-700 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-slate-800/70 cursor-pointer"
                  >
                    <UserIcon className="w-3.5 h-3.5" />
                    Settings
                  </button>
                </div>
              </div>

              <div className="rounded-2xl ee-glass-card p-4 space-y-2">
                <div className="px-2 pb-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                  Freedom Wall Categories
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCategoryId('all')}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    selectedCategoryId === 'all'
                      ? 'bg-[#0A192F]/90 dark:bg-amber-400 text-white dark:text-slate-950 shadow-xs'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/10'
                  }`}
                >
                  All Wall Posts
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer truncate ${
                      selectedCategoryId === cat.id
                        ? 'bg-[#0A192F]/90 dark:bg-amber-400 text-white dark:text-slate-950 font-semibold shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </aside>

            {/* Center Post Feed */}
            <section className="md:col-span-8 lg:col-span-6 space-y-4">
              {profile.accountStatus === 'suspended' && (
                <div className="rounded-2xl border border-red-300/70 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/45 backdrop-blur-md p-4 text-xs text-red-700 dark:text-red-300">
                  Your account is currently suspended from posting or commenting. Contact an administrator if you believe this is an error.
                </div>
              )}

              {/* Quick Composer Bar */}
              <button
                type="button"
                onClick={() => setRoute('create-post')}
                className="w-full rounded-2xl ee-glass-card p-3.5 sm:p-4 flex items-center gap-3 text-left hover:border-amber-400/70 transition cursor-pointer"
              >
                <AvatarRenderer
                  avatarType={profile.avatarType}
                  avatarId={profile.avatarId}
                  customAvatarUrl={profile.customAvatarUrl}
                  customAvatarEffect={profile.customAvatarEffect}
                  size="md"
                  animated={!reducedMotion}
                />
                <div className="flex-1 min-w-0 rounded-xl ee-glass-inset px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 truncate">
                  Share a thought, confession, or EE question as @{profile.username}...
                </div>
              </button>

              {/* Mobile & Tablet Quick Category Pills Strip */}
              <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                <button
                  type="button"
                  onClick={() => setSelectedCategoryId('all')}
                  className={`min-h-[34px] px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition cursor-pointer ${
                    selectedCategoryId === 'all'
                      ? 'bg-[#0A192F]/90 dark:bg-amber-400 text-white dark:text-slate-950 shadow-xs'
                      : 'ee-glass-inset text-slate-700 dark:text-slate-200'
                  }`}
                >
                  All Posts
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={`min-h-[34px] px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition cursor-pointer ${
                      selectedCategoryId === cat.id
                        ? 'bg-[#0A192F]/90 dark:bg-amber-400 text-white dark:text-slate-950 font-semibold shadow-xs'
                        : 'ee-glass-inset text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              {/* Feed Filter Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-1 p-1 rounded-xl ee-glass-inset max-w-full overflow-x-auto no-scrollbar">
                  {(
                    [
                      ['latest', 'Latest Posts'],
                      ['trending', 'Trending'],
                      ['most_liked', 'Most Liked'],
                    ] as const
                  ).map(([s, label]) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setFeedSort(s);
                        if (route === 'trending' && s !== 'trending') setRoute('feed');
                      }}
                      className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                        (route === 'trending' ? 'trending' : feedSort) === s
                          ? 'bg-white/90 dark:bg-slate-800/90 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {loadingFeed ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="h-44 rounded-2xl ee-glass-card animate-pulse"
                    />
                  ))}
                </div>
              ) : visiblePosts.length === 0 ? (
                <div className="rounded-2xl ee-glass-card p-10 text-center space-y-3">
                  <Compass className="w-8 h-8 text-amber-500 mx-auto" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    No posts match your view yet
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Be the first Electrical Engineering student to spark a conversation in this channel!
                  </p>
                  <button
                    type="button"
                    onClick={() => setRoute('create-post')}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0A192F]/95 dark:bg-amber-400 px-4 py-2 text-xs font-bold text-white dark:text-slate-950 cursor-pointer"
                  >
                    <PenSquare className="w-3.5 h-3.5" />
                    SHARE YOUR THOUGHTS
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {visiblePosts.map((post) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      currentUserProfile={profile}
                      isAdminOrMod={isAdmin || isModerator}
                      reducedMotion={reducedMotion}
                      onOpenUser={openPublicUser}
                      onOpenPost={openPostDetail}
                      onReportPost={(p) =>
                        setReportTarget({
                          type: 'post',
                          id: p.id,
                          postId: p.id,
                          reportedUserId: p.authorId,
                          reportedUsername: p.authorUsername,
                        })
                      }
                      onDeletePost={handleDeletePost}
                      onPostUpdated={(upd) =>
                        setPosts((prev) => prev.map((x) => (x.id === upd.id ? upd : x)))
                      }
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Right Sidebar: Official Announcements, Trending & Community Links */}
            <aside className="md:col-span-4 lg:col-span-3 space-y-5 md:sticky md:top-20">
              <div className="rounded-2xl ee-glass-card-amber p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400">
                    <Megaphone className="w-4 h-4" /> Official Notice
                  </span>
                  <button
                    type="button"
                    onClick={() => setRoute('announcements')}
                    className="text-xs font-semibold text-slate-700 dark:text-slate-200 hover:underline cursor-pointer"
                  >
                    View all
                  </button>
                </div>
                {latestPinnedAnnouncement ? (
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {latestPinnedAnnouncement.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-700 dark:text-slate-300 line-clamp-3">
                      {latestPinnedAnnouncement.content}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    No active department bulletins. Check Announcements for future academic reminders.
                  </p>
                )}
              </div>

              <div className="rounded-2xl ee-glass-card p-5 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <TrendingUp className="w-4 h-4 text-amber-500" />
                  Trending Discussions
                </div>
                {posts.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">Trending threads appear as students react and comment.</p>
                ) : (
                  <div className="space-y-3">
                    {[...posts]
                      .sort((a, b) => (b.reactionCounts?.total || 0) + b.commentCount - ((a.reactionCounts?.total || 0) + a.commentCount))
                      .slice(0, 4)
                      .map((tp) => (
                        <button
                          key={tp.id}
                          type="button"
                          onClick={() => openPostDetail(tp)}
                          className="w-full text-left group cursor-pointer"
                        >
                          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            @{tp.authorUsername} · {tp.categoryName}
                          </div>
                          <div className="text-xs font-medium text-slate-800 dark:text-slate-200 line-clamp-2 group-hover:text-amber-600 dark:group-hover:text-amber-400">
                            {tp.content}
                          </div>
                        </button>
                      ))}
                  </div>
                )}
              </div>

              {/* App Version & New Update Available Section */}
              <AppUpdateSection
                compact
                currentVersion={effectiveVersion}
                latestVersion={latestVersion}
                releaseNotes={releaseNotesText}
                updatePublishedAt={settings.updatePublishedAt}
                hasUpdate={hasUpdateAvailable}
                isSwUpdateReady={needRefresh}
                checking={checkingUpdates}
                updating={applyingUpdate}
                lastCheckedLabel={lastCheckedLabel}
                pushPermission={pushPermission}
                onCheckUpdates={handleCheckForUpdates}
                onApplyUpdate={handleApplyUpdate}
                onEnablePushAlerts={handleEnablePushAlerts}
              />

              {/* Footer Links */}
              <div className="px-2 space-y-2 text-xs text-slate-600 dark:text-slate-400">
                <div className="flex flex-wrap gap-x-3 gap-y-1">
                  <button type="button" onClick={() => setRoute('privacy-policy')} className="hover:underline cursor-pointer">
                    Privacy Policy
                  </button>
                  <button type="button" onClick={() => setRoute('community-guidelines')} className="hover:underline cursor-pointer">
                    Guidelines
                  </button>
                  <button type="button" onClick={() => setRoute('about')} className="hover:underline cursor-pointer">
                    About
                  </button>
                  <button type="button" onClick={() => setRoute('admin-login')} className="hover:underline cursor-pointer">
                    Admin Portal
                  </button>
                </div>
                <p className="text-[11px]">EE FREEDOM WALL · Verified Student Voices</p>
              </div>
            </aside>
          </div>
        )}

        {route === 'categories' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Freedom Wall Categories
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Browse all {categories.length} community channels. Every category enforces verified public identities.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((cat) => {
                const count = posts.filter((p) => p.categoryId === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategoryId(cat.id);
                      setRoute('feed');
                    }}
                    className="rounded-2xl ee-glass-card p-5 text-left hover:border-amber-400/70 transition space-y-2 cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        {cat.name}
                      </h2>
                      <span className="font-mono text-xs font-semibold text-amber-600 dark:text-amber-400">
                        {count}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {cat.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {route === 'create-post' && (
          <CreatePostView
            profile={profile}
            categories={categories}
            settings={settings}
            recentUserPosts={posts.filter((p) => p.authorId === profile.userId)}
            initialCategoryId={selectedCategoryId !== 'all' ? selectedCategoryId : undefined}
            onCreated={(created) => {
              if (created.status === 'approved') {
                setPosts((prev) => (prev.some((p) => p.id === created.id) ? prev : [created, ...prev]));
                showToast('Your post is live on EE FREEDOM WALL!');
              } else {
                showToast('Post submitted for moderator approval.');
              }
              setRoute('feed');
            }}
            onCancel={() => setRoute('feed')}
          />
        )}

        {route === 'post-detail' && activePost && (
          <PostDetailView
            post={activePost}
            profile={profile}
            settings={settings}
            isAdmin={isAdmin}
            isAdminOrMod={isAdmin || isModerator}
            reducedMotion={reducedMotion}
            onBack={() => setRoute('feed')}
            onOpenUser={openPublicUser}
            onReportPost={(p) =>
              setReportTarget({
                type: 'post',
                id: p.id,
                postId: p.id,
                reportedUserId: p.authorId,
                reportedUsername: p.authorUsername,
              })
            }
            onReportComment={(c: Comment) =>
              setReportTarget({
                type: 'comment',
                id: c.id,
                postId: c.postId,
                reportedUserId: c.authorId,
                reportedUsername: c.authorUsername,
              })
            }
            onDeletePost={handleDeletePost}
            onPostUpdated={(upd) => {
              setActivePost(upd);
              setPosts((prev) => prev.map((x) => (x.id === upd.id ? upd : x)));
            }}
          />
        )}

        {route === 'profile' && (
          <PublicProfileView
            targetUserId={viewingUserId || profile.userId}
            currentUserProfile={profile}
            isAdminOrMod={isAdmin || isModerator}
            reducedMotion={reducedMotion}
            onBack={() => setRoute('feed')}
            onEditOwnProfile={() => setRoute('edit-profile')}
            onOpenAvatarStudio={() => setRoute('avatar-studio')}
            onOpenUser={openPublicUser}
            onOpenPost={openPostDetail}
            onReportPost={(p) =>
              setReportTarget({
                type: 'post',
                id: p.id,
                postId: p.id,
                reportedUserId: p.authorId,
                reportedUsername: p.authorUsername,
              })
            }
            onDeletePost={handleDeletePost}
          />
        )}

        {(route === 'edit-profile' || route === 'avatar-studio') && (
          <EditProfileAndStudio
            initialTab={route === 'avatar-studio' ? 'studio' : 'profile'}
            profile={profile}
            isAdmin={isAdmin}
            reducedMotion={reducedMotion}
            updateSection={
              <AppUpdateSection
                currentVersion={effectiveVersion}
                latestVersion={latestVersion}
                releaseNotes={releaseNotesText}
                updatePublishedAt={settings.updatePublishedAt}
                hasUpdate={hasUpdateAvailable}
                isSwUpdateReady={needRefresh}
                checking={checkingUpdates}
                updating={applyingUpdate}
                lastCheckedLabel={lastCheckedLabel}
                pushPermission={pushPermission}
                onCheckUpdates={handleCheckForUpdates}
                onApplyUpdate={handleApplyUpdate}
                onEnablePushAlerts={handleEnablePushAlerts}
              />
            }
            onToggleReducedMotion={() => setReducedMotion((v) => !v)}
            onProfileUpdated={(updated) => {
              setProfile(updated);
              loadWorkspaceData(updated.userId);
            }}
            onBack={() => openPublicUser(profile.userId)}
          />
        )}

        {route === 'notifications' && (
          <NotificationsView
            notifications={notifications}
            updateSection={
              <AppUpdateSection
                currentVersion={effectiveVersion}
                latestVersion={latestVersion}
                releaseNotes={releaseNotesText}
                updatePublishedAt={settings.updatePublishedAt}
                hasUpdate={hasUpdateAvailable}
                isSwUpdateReady={needRefresh}
                checking={checkingUpdates}
                updating={applyingUpdate}
                lastCheckedLabel={lastCheckedLabel}
                pushPermission={pushPermission}
                onCheckUpdates={handleCheckForUpdates}
                onApplyUpdate={handleApplyUpdate}
                onEnablePushAlerts={handleEnablePushAlerts}
              />
            }
            onRefresh={async () => {
              const rows = await fetchMyNotifications(profile.userId);
              setNotifications(rows);
            }}
            onOpenPostById={(pid) => {
              const found = posts.find((p) => p.id === pid);
              if (found) {
                openPostDetail(found);
              } else {
                setRoute('feed');
              }
            }}
          />
        )}

        {route === 'announcements' && (
          <AnnouncementsView
            announcements={announcements}
            isAdmin={isAdmin}
            profile={profile}
            onRefresh={async () => {
              const rows = await fetchAnnouncements();
              setAnnouncements(rows);
            }}
          />
        )}

        {(route === 'privacy-policy' || route === 'community-guidelines' || route === 'about') && (
          <LegalPages page={route} onBack={() => setRoute('feed')} />
        )}

        {(route === 'admin-login' || route === 'admin-dashboard') && (
          <AdminDashboard
            profile={profile}
            isAdmin={isAdmin}
            isOwner={isOwner}
            isModerator={isModerator}
            categories={categories}
            settings={settings}
            onRefreshWall={() => loadWorkspaceData(profile.userId)}
            onBackToWall={() => setRoute('feed')}
          />
        )}
      </main>

      {/* Mobile Floating Action Button: SHARE YOUR THOUGHTS */}
      {route !== 'create-post' && route !== 'admin-dashboard' && (
        <button
          type="button"
          onClick={() => setRoute('create-post')}
          className="md:hidden fixed right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] z-30 min-h-[44px] inline-flex items-center gap-2 rounded-2xl bg-[#0A192F] dark:bg-amber-400 px-4 py-3 text-xs font-extrabold text-white dark:text-slate-950 shadow-lg cursor-pointer"
        >
          <PenSquare className="w-4 h-4" />
          SHARE YOUR THOUGHTS
        </button>
      )}

      {/* Mobile Thumb-Zone Bottom Tab Bar (<= 15% viewport cap + safe area) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe ee-glass-bar border-t grid grid-cols-5 items-center">
        <button
          type="button"
          onClick={() => setRoute('feed')}
          className={`min-h-[54px] flex flex-col items-center justify-center text-[10px] font-semibold cursor-pointer ${
            route === 'feed' ? 'text-amber-500' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="mt-0.5">Feed</span>
        </button>
        <button
          type="button"
          onClick={() => setRoute('categories')}
          className={`min-h-[54px] flex flex-col items-center justify-center text-[10px] font-semibold cursor-pointer ${
            route === 'categories' ? 'text-amber-500' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span className="mt-0.5">Channels</span>
        </button>
        <button
          type="button"
          onClick={() => setRoute('announcements')}
          className={`min-h-[54px] flex flex-col items-center justify-center text-[10px] font-semibold cursor-pointer ${
            route === 'announcements' ? 'text-amber-500' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <Megaphone className="w-5 h-5" />
          <span className="mt-0.5">Notices</span>
        </button>
        <button
          type="button"
          onClick={() => setRoute('trending')}
          className={`min-h-[54px] flex flex-col items-center justify-center text-[10px] font-semibold cursor-pointer ${
            route === 'trending' ? 'text-amber-500' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <Flame className="w-5 h-5" />
          <span className="mt-0.5">Trending</span>
        </button>
        <button
          type="button"
          onClick={() => openPublicUser(profile.userId)}
          className={`min-h-[54px] flex flex-col items-center justify-center text-[10px] font-semibold cursor-pointer ${
            route === 'profile' ? 'text-amber-500' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <UserIcon className="w-5 h-5" />
          <span className="mt-0.5">Profile</span>
        </button>
      </nav>

      {/* Report Modal */}
      {reportTarget && (
        <ReportModal
          target={reportTarget}
          reporter={profile}
          onClose={() => setReportTarget(null)}
          onSubmitted={() => showToast('Report submitted for moderation review.')}
        />
      )}

      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed top-16 right-4 z-50 rounded-xl bg-[#0A192F]/85 dark:bg-amber-400/90 backdrop-blur-xl border border-white/25 dark:border-amber-200/60 px-4 py-2.5 text-xs font-bold text-white dark:text-slate-950 shadow-xl">
          {toastMsg}
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
