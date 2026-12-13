import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_OWNER_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from './firebase.ts';
import { ADMIN_CROWN_AVATAR_ID } from '../data/avatars.ts';
import {
  EXCLUSIVE_STICKER_PACKS,
  getPackById,
  getStickerById,
  isStickerPackUnlocked,
} from '../data/stickers.ts';
import {
  EXCLUSIVE_GIF_PACKS,
  getGifById,
  getGifPackById,
  isGifPackUnlocked,
} from '../data/gifs.ts';
import { DEFAULT_CATEGORIES, DEFAULT_SYSTEM_SETTINGS } from './safety.ts';
import { APP_DEFAULT_RELEASE_NOTES, APP_VERSION, compareSemver, normalizeVersion } from './version.ts';
import {
  VALIDATION,
  type AdminRecord,
  Announcement,
  AuditLog,
  Category,
  Comment,
  CustomAvatarEffect,
  ModeratorPermissions,
  ModeratorRecord,
  NotificationItem,
  NotificationPreferences,
  Post,
  PostStatus,
  PrivateUserInfo,
  PublicProfile,
  ReactionCounts,
  ReactionType,
  Report,
  SystemSettings,
} from '../types/index.ts';

export async function checkUsernameAvailable(username: string, currentUid?: string): Promise<boolean> {
  const lower = username.trim().toLowerCase();
  if (!lower || lower.length < 3 || lower.length > 20 || !/^[a-z0-9_]+$/.test(lower)) {
    return false;
  }
  const path = `usernames/${lower}`;
  try {
    const snap = await getDoc(doc(db, 'usernames', lower));
    if (!snap.exists()) return true;
    const data = snap.data();
    return Boolean(currentUid && data.userId === currentUid);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function completeUserRegistration(params: {
  uid: string;
  email: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  username: string;
  avatarType: 'library' | 'custom';
  avatarId: string;
  customAvatarUrl?: string;
  customAvatarEffect?: CustomAvatarEffect;
}): Promise<PublicProfile> {
  const usernameTrimmed = params.username.trim();
  const usernameLower = usernameTrimmed.toLowerCase();
  const path = `publicProfiles/${params.uid}`;

  const roleFlags = await getUserRoleFlags(params.uid, params.email);
  if (params.avatarType === 'library' && params.avatarId === ADMIN_CROWN_AVATAR_ID && !roleFlags.isAdmin) {
    throw new Error('Only an authorized Admin can use the Royal Admin Crown avatar.');
  }

  try {
    await runTransaction(db, async (tx) => {
      const usernameRef = doc(db, 'usernames', usernameLower);
      const usernameSnap = await tx.get(usernameRef);
      if (usernameSnap.exists() && usernameSnap.data().userId !== params.uid) {
        throw new Error('That public username is already taken. Please choose another.');
      }

      const defaultPrefs: NotificationPreferences = {
        comments: true,
        replies: true,
        reactions: true,
        announcements: true,
        moderation: true,
      };

      const profilePayload: Record<string, unknown> = {
        userId: params.uid,
        username: usernameTrimmed,
        usernameLower,
        bio: roleFlags.isAdmin ? 'EE Freedom Wall Administrator' : 'Electrical Engineering Student',
        avatarType: params.avatarType,
        avatarId: params.avatarId,
        roleBadge: roleFlags.isAdmin ? 'EE Admin' : 'EE Student',
        accountStatus: 'active',
        totalPosts: 0,
        totalComments: 0,
        totalReactions: 0,
        notificationPrefs: defaultPrefs,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (params.avatarType === 'custom' && params.customAvatarUrl) {
        profilePayload.customAvatarUrl = params.customAvatarUrl;
        profilePayload.customAvatarEffect = params.customAvatarEffect || 'none';
      }

      const privatePayload: Record<string, unknown> = {
        userId: params.uid,
        email: params.email,
        firstName: params.firstName.trim(),
        lastName: params.lastName.trim(),
        accountStatus: 'active',
        acceptedPoliciesAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (params.middleName && params.middleName.trim()) {
        privatePayload.middleName = params.middleName.trim();
      }

      tx.set(usernameRef, {
        userId: params.uid,
        username: usernameTrimmed,
        createdAt: serverTimestamp(),
      });
      tx.set(doc(db, 'publicProfiles', params.uid), profilePayload);
      tx.set(doc(db, 'privateUsers', params.uid), privatePayload);
    });

    const createdSnap = await getDoc(doc(db, 'publicProfiles', params.uid));
    return createdSnap.data() as PublicProfile;
  } catch (error) {
    if (error instanceof Error && error.message.includes('already taken')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

async function syncCrownAvatarOnPosts(uid: string): Promise<void> {
  try {
    const recentPostsSnap = await getDocs(
      query(collection(db, 'posts'), where('authorId', '==', uid), limit(25)),
    );
    if (recentPostsSnap.empty) return;
    const batch = writeBatch(db);
    let hasChanges = false;
    recentPostsSnap.forEach((pDoc) => {
      const pData = pDoc.data();
      if (pData.authorAvatarType !== 'library' || pData.authorAvatarId !== ADMIN_CROWN_AVATAR_ID) {
        hasChanges = true;
        batch.update(pDoc.ref, {
          authorAvatarType: 'library',
          authorAvatarId: ADMIN_CROWN_AVATAR_ID,
          updatedAt: serverTimestamp(),
        });
      }
    });
    if (hasChanges) {
      await batch.commit();
    }
  } catch (err) {
    console.warn('Admin crown post sync skipped:', err);
  }
}

export async function ensureOwnerBootstrap(uid: string, email: string | null): Promise<boolean> {
  const isBootstrappedOwner = Boolean(
    email && email.toLowerCase() === BOOTSTRAPPED_OWNER_EMAIL.toLowerCase(),
  );

  if (!isBootstrappedOwner) {
    try {
      const adminSnap = await getDoc(doc(db, 'admins', uid));
      if (!adminSnap.exists()) return false;

      const profileRef = doc(db, 'publicProfiles', uid);
      const profSnap = await getDoc(profileRef);
      if (profSnap.exists()) {
        const profData = profSnap.data();
        const manualChoice =
          typeof window !== 'undefined' &&
          localStorage.getItem(`ee_admin_avatar_manual_${uid}`) === '1';
        const needsBadge = profData.roleBadge !== 'EE Admin';
        const needsCrown = !manualChoice && profData.avatarId !== ADMIN_CROWN_AVATAR_ID;
        if (needsBadge || needsCrown) {
          const updateFields: Record<string, unknown> = {
            roleBadge: 'EE Admin',
            updatedAt: serverTimestamp(),
          };
          if (needsCrown) {
            updateFields.avatarType = 'library';
            updateFields.avatarId = ADMIN_CROWN_AVATAR_ID;
          }
          await updateDoc(profileRef, updateFields);
          if (needsCrown) {
            await syncCrownAvatarOnPosts(uid);
          }
        }
      }
      return true;
    } catch {
      return false;
    }
  }

  try {
    const adminRef = doc(db, 'admins', uid);
    const snap = await getDoc(adminRef);
    if (!snap.exists()) {
      await setDoc(adminRef, {
        userId: uid,
        email,
        role: 'owner',
        grantedBy: uid,
        createdAt: serverTimestamp(),
      });
    }
    const profileRef = doc(db, 'publicProfiles', uid);
    const profSnap = await getDoc(profileRef);
    if (profSnap.exists()) {
      const profData = profSnap.data();
      const manualChoice =
        typeof window !== 'undefined' &&
        localStorage.getItem(`ee_admin_avatar_manual_${uid}`) === '1';
      const needsBadge = profData.roleBadge !== 'EE Admin';
      const needsCrown =
        !manualChoice &&
        (profData.avatarType !== 'library' || profData.avatarId !== ADMIN_CROWN_AVATAR_ID);

      if (needsBadge || needsCrown) {
        const updateFields: Record<string, unknown> = {
          roleBadge: 'EE Admin',
          updatedAt: serverTimestamp(),
        };
        if (needsCrown) {
          updateFields.avatarType = 'library';
          updateFields.avatarId = ADMIN_CROWN_AVATAR_ID;
        }
        await updateDoc(profileRef, updateFields);
        if (needsCrown) {
          await syncCrownAvatarOnPosts(uid);
        }
      }
    }
    return true;
  } catch (error) {
    console.error('Owner bootstrap check warning:', error);
    return true;
  }
}

export async function getUserRoleFlags(uid: string, email: string | null): Promise<{
  isAdmin: boolean;
  isOwner: boolean;
  isModerator: boolean;
  moderatorPermissions: ModeratorPermissions | null;
}> {
  const isOwner = Boolean(email && email.toLowerCase() === BOOTSTRAPPED_OWNER_EMAIL.toLowerCase());
  let isAdmin = isOwner;
  let isModerator = false;
  let moderatorPermissions: ModeratorPermissions | null = null;

  try {
    if (!isAdmin) {
      const adminSnap = await getDoc(doc(db, 'admins', uid));
      isAdmin = adminSnap.exists();
    }
    const modSnap = await getDoc(doc(db, 'moderators', uid));
    if (modSnap.exists()) {
      isModerator = true;
      moderatorPermissions = (modSnap.data() as ModeratorRecord).permissions;
    }
  } catch {
    // Non-admin/non-mod users simply stay standard students
  }

  return { isAdmin, isOwner, isModerator, moderatorPermissions };
}

export async function getPublicProfile(uid: string): Promise<PublicProfile | null> {
  const path = `publicProfiles/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'publicProfiles', uid));
    return snap.exists() ? (snap.data() as PublicProfile) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getPrivateUser(uid: string): Promise<PrivateUserInfo | null> {
  const path = `privateUsers/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'privateUsers', uid));
    return snap.exists() ? (snap.data() as PrivateUserInfo) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateOwnProfile(params: {
  uid: string;
  oldUsername: string;
  newUsername: string;
  bio: string;
  avatarType: 'library' | 'custom';
  avatarId: string;
  customAvatarUrl?: string;
  customAvatarEffect?: CustomAvatarEffect;
  firstName: string;
  middleName?: string;
  lastName: string;
  notificationPrefs: NotificationPreferences;
}): Promise<PublicProfile> {
  const path = `publicProfiles/${params.uid}`;
  const cleanUsername = params.newUsername.trim();
  const newLower = cleanUsername.toLowerCase();
  const oldLower = params.oldUsername.trim().toLowerCase();

  if (params.avatarType === 'library' && params.avatarId === ADMIN_CROWN_AVATAR_ID) {
    const roleFlags = await getUserRoleFlags(params.uid, auth.currentUser?.email || null);
    if (!roleFlags.isAdmin) {
      throw new Error('Only an authorized Admin can use the Royal Admin Crown avatar.');
    }
  }

  try {
    await runTransaction(db, async (tx) => {
      if (newLower !== oldLower) {
        const newRef = doc(db, 'usernames', newLower);
        const newSnap = await tx.get(newRef);
        if (newSnap.exists() && newSnap.data().userId !== params.uid) {
          throw new Error('Username is already taken.');
        }
        tx.set(newRef, {
          userId: params.uid,
          username: cleanUsername,
          createdAt: serverTimestamp(),
        });
        tx.delete(doc(db, 'usernames', oldLower));
      }

      const publicUpdate: Record<string, unknown> = {
        username: cleanUsername,
        usernameLower: newLower,
        bio: params.bio.trim(),
        avatarType: params.avatarType,
        avatarId: params.avatarId,
        notificationPrefs: params.notificationPrefs,
        updatedAt: serverTimestamp(),
      };
      if (params.avatarType === 'custom' && params.customAvatarUrl) {
        publicUpdate.customAvatarUrl = params.customAvatarUrl;
        publicUpdate.customAvatarEffect = params.customAvatarEffect || 'none';
      }

      const privateUpdate: Record<string, unknown> = {
        firstName: params.firstName.trim(),
        middleName: params.middleName?.trim() || '',
        lastName: params.lastName.trim(),
        updatedAt: serverTimestamp(),
      };

      tx.update(doc(db, 'publicProfiles', params.uid), publicUpdate);
      tx.update(doc(db, 'privateUsers', params.uid), privateUpdate);
    });

    // Propagate updated public identity to the user's recent posts so avatar & username remain consistent
    const recentPostsSnap = await getDocs(
      query(collection(db, 'posts'), where('authorId', '==', params.uid), limit(25)),
    );
    if (!recentPostsSnap.empty) {
      const batch = writeBatch(db);
      recentPostsSnap.forEach((pDoc) => {
        const updateData: Record<string, unknown> = {
          authorUsername: cleanUsername,
          authorAvatarType: params.avatarType,
          authorAvatarId: params.avatarId,
          updatedAt: serverTimestamp(),
        };
        if (params.avatarType === 'custom' && params.customAvatarUrl) {
          updateData.authorCustomAvatarUrl = params.customAvatarUrl;
          updateData.authorCustomAvatarEffect = params.customAvatarEffect || 'none';
        }
        batch.update(pDoc.ref, updateData);
      });
      await batch.commit();
    }

    const updated = await getDoc(doc(db, 'publicProfiles', params.uid));
    return updated.data() as PublicProfile;
  } catch (error) {
    if (error instanceof Error && error.message.includes('already taken')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function requestAccountDeletion(uid: string): Promise<void> {
  const path = `privateUsers/${uid}`;
  try {
    await updateDoc(doc(db, 'privateUsers', uid), {
      accountStatus: 'deletion_requested',
      deletionRequestedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadCategories(): Promise<Category[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'categories'), where('isActive', '==', true), limit(50)),
    );
    if (snap.empty) return DEFAULT_CATEGORIES;
    const rows = snap.docs.map((d) => d.data() as Category);
    return rows.sort((a, b) => a.sortOrder - b.sortOrder);
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export async function seedDefaultCategoriesIfAdmin(): Promise<void> {
  try {
    const snap = await getDocs(query(collection(db, 'categories'), limit(5)));
    if (!snap.empty) return;
    const batch = writeBatch(db);
    for (const cat of DEFAULT_CATEGORIES) {
      batch.set(doc(db, 'categories', cat.id), {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description || '',
        sortOrder: cat.sortOrder,
        isActive: cat.isActive,
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (err) {
    console.warn('Category seeding skipped:', err);
  }
}

function mergeSystemSettingsWithBuild(raw?: Partial<SystemSettings>): SystemSettings {
  const merged: SystemSettings = { ...DEFAULT_SYSTEM_SETTINGS, ...(raw || {}) };
  const remoteVer = normalizeVersion(merged.latestAppVersion || APP_VERSION);
  if (compareSemver(remoteVer, APP_VERSION) < 0) {
    return {
      ...merged,
      latestAppVersion: APP_VERSION,
      releaseNotes: APP_DEFAULT_RELEASE_NOTES,
    };
  }
  return {
    ...merged,
    latestAppVersion: remoteVer,
  };
}

export async function loadSystemSettings(): Promise<SystemSettings> {
  try {
    const snap = await getDoc(doc(db, 'systemSettings', 'global'));
    if (!snap.exists()) return DEFAULT_SYSTEM_SETTINGS;
    return mergeSystemSettingsWithBuild(snap.data() as SystemSettings);
  } catch {
    return DEFAULT_SYSTEM_SETTINGS;
  }
}

export function subscribeSystemSettings(
  onUpdate: (settings: SystemSettings) => void,
): () => void {
  return onSnapshot(
    doc(db, 'systemSettings', 'global'),
    (snap) => {
      if (snap.exists()) {
        onUpdate(mergeSystemSettingsWithBuild(snap.data() as SystemSettings));
      }
    },
    (error) => {
      console.warn('System settings live listener warning:', error);
    },
  );
}

export async function createPost(params: {
  profile: PublicProfile;
  category: Category;
  content: string;
  imageUrl?: string;
  requireApproval: boolean;
}): Promise<Post> {
  const postsCol = collection(db, 'posts');
  const postRef = doc(postsCol);
  const path = `posts/${postRef.id}`;

  const payload: Record<string, unknown> = {
    id: postRef.id,
    authorId: params.profile.userId,
    authorUsername: params.profile.username,
    authorAvatarType: params.profile.avatarType,
    authorAvatarId: params.profile.avatarId,
    categoryId: params.category.id,
    categoryName: params.category.name,
    content: params.content,
    status: params.requireApproval ? 'pending' : 'approved',
    pinned: false,
    commentsDisabled: false,
    reactionCounts: { like: 0, love: 0, haha: 0, sad: 0, angry: 0, total: 0 },
    commentCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (params.profile.avatarType === 'custom' && params.profile.customAvatarUrl) {
    payload.authorCustomAvatarUrl = params.profile.customAvatarUrl;
    payload.authorCustomAvatarEffect = params.profile.customAvatarEffect || 'none';
  }
  if (params.imageUrl) {
    payload.imageUrl = params.imageUrl;
  }

  try {
    const batch = writeBatch(db);
    batch.set(postRef, payload);
    batch.update(doc(db, 'publicProfiles', params.profile.userId), {
      totalPosts: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    const snap = await getDoc(postRef);
    return snap.data() as Post;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchApprovedPosts(maxCount = 50): Promise<Post[]> {
  const path = 'posts';
  try {
    const q = query(
      collection(db, 'posts'),
      where('status', '==', 'approved'),
      orderBy('createdAt', 'desc'),
      limit(maxCount),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Post);
  } catch (error) {
    // Fallback if composite index is still building
    try {
      const qFallback = query(
        collection(db, 'posts'),
        where('status', '==', 'approved'),
        limit(maxCount),
      );
      const snap = await getDocs(qFallback);
      const rows = snap.docs.map((d) => d.data() as Post);
      return rows.sort((a, b) => {
        const ta = (a.createdAt as { seconds?: number })?.seconds || 0;
        const tb = (b.createdAt as { seconds?: number })?.seconds || 0;
        return tb - ta;
      });
    } catch {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }
}

function sortPostsDesc(rows: Post[]): Post[] {
  const fallbackNow = Date.now() / 1000;
  return [...rows].sort((a, b) => {
    const ta = (a.createdAt as { seconds?: number } | null | undefined)?.seconds ?? fallbackNow;
    const tb = (b.createdAt as { seconds?: number } | null | undefined)?.seconds ?? fallbackNow;
    return tb - ta;
  });
}

export function subscribeApprovedPosts(
  maxCount: number,
  onUpdate: (posts: Post[]) => void,
): () => void {
  let active = true;
  let currentUnsub: (() => void) | null = null;

  const subscribeFallback = () => {
    if (!active) return;
    const qFallback = query(
      collection(db, 'posts'),
      where('status', '==', 'approved'),
      limit(maxCount),
    );
    currentUnsub = onSnapshot(
      qFallback,
      (snap) => {
        if (!active) return;
        onUpdate(sortPostsDesc(snap.docs.map((d) => d.data() as Post)));
      },
      (err) => {
        console.warn('Approved posts live listener error:', err);
      },
    );
  };

  const primaryQuery = query(
    collection(db, 'posts'),
    where('status', '==', 'approved'),
    orderBy('createdAt', 'desc'),
    limit(maxCount),
  );

  currentUnsub = onSnapshot(
    primaryQuery,
    (snap) => {
      if (!active) return;
      onUpdate(snap.docs.map((d) => d.data() as Post));
    },
    (err) => {
      console.warn('Primary posts listener falling back to unordered snapshot:', err);
      currentUnsub?.();
      subscribeFallback();
    },
  );

  return () => {
    active = false;
    currentUnsub?.();
  };
}

export async function fetchUserPosts(userId: string, includePending = false): Promise<Post[]> {
  const path = 'posts';
  try {
    const constraints = includePending
      ? [where('authorId', '==', userId), limit(40)]
      : [where('authorId', '==', userId), where('status', '==', 'approved'), limit(40)];
    const snap = await getDocs(query(collection(db, 'posts'), ...constraints));
    const rows = snap.docs.map((d) => d.data() as Post);
    return rows.sort((a, b) => {
      const ta = (a.createdAt as { seconds?: number })?.seconds || 0;
      const tb = (b.createdAt as { seconds?: number })?.seconds || 0;
      return tb - ta;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getPostReactionForUser(postId: string, uid: string): Promise<ReactionType | null> {
  try {
    const snap = await getDoc(doc(db, 'posts', postId, 'reactions', uid));
    return snap.exists() ? (snap.data().type as ReactionType) : null;
  } catch {
    return null;
  }
}

export async function togglePostReaction(params: {
  post: Post;
  actor: PublicProfile;
  type: ReactionType;
}): Promise<{ newReaction: ReactionType | null; counts: ReactionCounts }> {
  const postRef = doc(db, 'posts', params.post.id);
  const reactionRef = doc(db, 'posts', params.post.id, 'reactions', params.actor.userId);
  const path = `posts/${params.post.id}/reactions/${params.actor.userId}`;

  try {
    const result = await runTransaction(db, async (tx) => {
      const postSnap = await tx.get(postRef);
      if (!postSnap.exists()) throw new Error('Post no longer exists.');
      const currentPost = postSnap.data() as Post;
      const counts: ReactionCounts = {
        like: currentPost.reactionCounts?.like || 0,
        love: currentPost.reactionCounts?.love || 0,
        haha: currentPost.reactionCounts?.haha || 0,
        sad: currentPost.reactionCounts?.sad || 0,
        angry: currentPost.reactionCounts?.angry || 0,
        total: currentPost.reactionCounts?.total || 0,
      };

      const existingSnap = await tx.get(reactionRef);
      let newReaction: ReactionType | null = params.type;
      let deltaTotal = 0;

      if (existingSnap.exists()) {
        const oldType = existingSnap.data().type as ReactionType;
        if (oldType === params.type) {
          // Remove reaction
          tx.delete(reactionRef);
          counts[oldType] = Math.max(0, counts[oldType] - 1);
          counts.total = Math.max(0, counts.total - 1);
          newReaction = null;
          deltaTotal = -1;
        } else {
          // Switch reaction
          tx.update(reactionRef, {
            type: params.type,
            createdAt: serverTimestamp(),
          });
          counts[oldType] = Math.max(0, counts[oldType] - 1);
          counts[params.type] = counts[params.type] + 1;
          newReaction = params.type;
          deltaTotal = 0;
        }
      } else {
        tx.set(reactionRef, {
          userId: params.actor.userId,
          postId: params.post.id,
          type: params.type,
          createdAt: serverTimestamp(),
        });
        counts[params.type] = counts[params.type] + 1;
        counts.total = counts.total + 1;
        deltaTotal = 1;
      }

      tx.update(postRef, {
        reactionCounts: counts,
        updatedAt: serverTimestamp(),
      });

      if (deltaTotal !== 0 && params.post.authorId !== params.actor.userId) {
        tx.update(doc(db, 'publicProfiles', params.post.authorId), {
          totalReactions: increment(deltaTotal),
          updatedAt: serverTimestamp(),
        });
      }

      return { newReaction, counts };
    });

    // Notify post author on new reaction
    if (result.newReaction && params.post.authorId !== params.actor.userId) {
      const reactionLabels: Record<ReactionType, string> = {
        like: 'Volt ⚡',
        love: 'Arc Love ❤️‍🔥',
        haha: 'Short-Circuit 🤪',
        sad: 'Low Batt 🪫',
        angry: 'Overload ⛈️',
      };
      await createNotification({
        recipientId: params.post.authorId,
        actor: params.actor,
        type: 'reaction',
        title: 'New reaction on your post',
        message: `@${params.actor.username} reacted with ${reactionLabels[result.newReaction]} to your post.`,
        postId: params.post.id,
      });
    }

    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeOwnPublicProfile(
  uid: string,
  onUpdate: (profile: PublicProfile) => void,
): () => void {
  return onSnapshot(
    doc(db, 'publicProfiles', uid),
    (snap) => {
      if (snap.exists()) {
        onUpdate(snap.data() as PublicProfile);
      }
    },
    (error) => {
      console.warn('Own profile live listener warning:', error);
    },
  );
}

export async function fetchCommentsForPost(postId: string): Promise<Comment[]> {
  const path = `posts/${postId}/comments`;
  try {
    const snap = await getDocs(
      query(collection(db, 'posts', postId, 'comments'), where('postId', '==', postId), limit(100)),
    );
    const rows = snap.docs.map((d) => d.data() as Comment);
    return rows.sort((a, b) => {
      const ta = (a.createdAt as { seconds?: number })?.seconds || 0;
      const tb = (b.createdAt as { seconds?: number })?.seconds || 0;
      return ta - tb;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeCommentsForPost(
  postId: string,
  onUpdate: (comments: Comment[]) => void,
): () => void {
  return onSnapshot(
    query(collection(db, 'posts', postId, 'comments'), where('postId', '==', postId), limit(100)),
    (snap) => {
      const rows = snap.docs.map((d) => d.data() as Comment);
      rows.sort((a, b) => {
        const ta = (a.createdAt as { seconds?: number })?.seconds ?? Date.now() / 1000;
        const tb = (b.createdAt as { seconds?: number })?.seconds ?? Date.now() / 1000;
        return ta - tb;
      });
      onUpdate(rows);
    },
    (error) => {
      console.warn('Comments live listener warning:', error);
    },
  );
}

export async function addCommentToPost(params: {
  post: Post;
  actor: PublicProfile;
  content: string;
  stickerPackId?: string;
  stickerId?: string;
  gifPackId?: string;
  gifId?: string;
  isAdmin?: boolean;
  parentCommentId?: string;
  parentAuthorId?: string;
}): Promise<Comment> {
  const commentRef = doc(collection(db, 'posts', params.post.id, 'comments'));
  const path = `posts/${params.post.id}/comments/${commentRef.id}`;

  let validatedMediaLabel = '';
  if ((params.stickerPackId || params.stickerId) && (params.gifPackId || params.gifId)) {
    throw new Error('Choose either a sticker or a GIF for a comment.');
  }

  if (params.stickerPackId || params.stickerId) {
    const sticker = getStickerById(params.stickerId);
    if (!sticker || sticker.packId !== params.stickerPackId) {
      throw new Error('Selected sticker design is invalid.');
    }
    if (!isStickerPackUnlocked(sticker.packId, params.actor, Boolean(params.isAdmin))) {
      throw new Error('This exclusive sticker pack can only be used after an Admin unlocks it for your account.');
    }
    validatedMediaLabel = `Sent animated sticker: ${sticker.name}`;
  }

  if (params.gifPackId || params.gifId) {
    const gif = getGifById(params.gifId);
    if (!gif || gif.packId !== params.gifPackId) {
      throw new Error('Selected GIF is invalid.');
    }
    if (!isGifPackUnlocked(gif.packId, params.actor, Boolean(params.isAdmin))) {
      throw new Error('This exclusive GIF pack can only be used after an Admin unlocks it for your account.');
    }
    validatedMediaLabel = `Sent GIF: ${gif.name}`;
  }

  const payload: Record<string, unknown> = {
    id: commentRef.id,
    postId: params.post.id,
    parentCommentId: params.parentCommentId || '',
    authorId: params.actor.userId,
    authorUsername: params.actor.username,
    authorAvatarType: params.actor.avatarType,
    authorAvatarId: params.actor.avatarId,
    content: params.content,
    likeCount: 0,
    isDeleted: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (params.stickerPackId && params.stickerId) {
    payload.stickerPackId = params.stickerPackId;
    payload.stickerId = params.stickerId;
  } else if (params.gifPackId && params.gifId) {
    payload.gifPackId = params.gifPackId;
    payload.gifId = params.gifId;
  }

  if (params.actor.avatarType === 'custom' && params.actor.customAvatarUrl) {
    payload.authorCustomAvatarUrl = params.actor.customAvatarUrl;
    payload.authorCustomAvatarEffect = params.actor.customAvatarEffect || 'none';
  }

  try {
    const batch = writeBatch(db);
    batch.set(commentRef, payload);
    batch.update(doc(db, 'posts', params.post.id), {
      commentCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'publicProfiles', params.actor.userId), {
      totalComments: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    const previewSnippet = params.content.trim()
      ? params.content.trim().slice(0, 80)
      : validatedMediaLabel;

    if (params.parentCommentId && params.parentAuthorId && params.parentAuthorId !== params.actor.userId) {
      await createNotification({
        recipientId: params.parentAuthorId,
        actor: params.actor,
        type: 'reply',
        title: 'New reply to your comment',
        message: `@${params.actor.username} replied: "${previewSnippet}"`,
        postId: params.post.id,
      });
    } else if (params.post.authorId !== params.actor.userId) {
      await createNotification({
        recipientId: params.post.authorId,
        actor: params.actor,
        type: 'comment',
        title: 'New comment on your post',
        message: `@${params.actor.username} commented: "${previewSnippet}"`,
        postId: params.post.id,
      });
    }

    const snap = await getDoc(commentRef);
    return snap.data() as Comment;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function editOwnComment(postId: string, commentId: string, content: string): Promise<void> {
  const path = `posts/${postId}/comments/${commentId}`;
  try {
    await updateDoc(doc(db, 'posts', postId, 'comments', commentId), {
      content,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteComment(postId: string, commentId: string): Promise<void> {
  const path = `posts/${postId}/comments/${commentId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'posts', postId, 'comments', commentId));
    batch.update(doc(db, 'posts', postId), {
      commentCount: increment(-1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function toggleCommentLike(postId: string, commentId: string, uid: string): Promise<boolean> {
  const likeRef = doc(db, 'posts', postId, 'comments', commentId, 'likes', uid);
  const commentRef = doc(db, 'posts', postId, 'comments', commentId);
  const path = `posts/${postId}/comments/${commentId}/likes/${uid}`;
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(likeRef);
      if (snap.exists()) {
        tx.delete(likeRef);
        tx.update(commentRef, { likeCount: increment(-1), updatedAt: serverTimestamp() });
        return false;
      } else {
        tx.set(likeRef, { userId: uid, commentId, createdAt: serverTimestamp() });
        tx.update(commentRef, { likeCount: increment(1), updatedAt: serverTimestamp() });
        return true;
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitReport(params: {
  targetType: 'post' | 'comment';
  targetId: string;
  postId: string;
  reportedUserId: string;
  reportedUsername: string;
  reporter: PublicProfile;
  reason: Report['reason'];
  details: string;
}): Promise<void> {
  const ref = doc(collection(db, 'reports'));
  const path = `reports/${ref.id}`;
  try {
    await setDoc(ref, {
      id: ref.id,
      targetType: params.targetType,
      targetId: params.targetId,
      postId: params.postId,
      reportedUserId: params.reportedUserId,
      reportedUsername: params.reportedUsername,
      reporterId: params.reporter.userId,
      reporterUsername: params.reporter.username,
      reason: params.reason,
      details: params.details.trim(),
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createNotification(params: {
  recipientId: string;
  actor: PublicProfile;
  type: NotificationItem['type'];
  title: string;
  message: string;
  postId?: string;
}): Promise<void> {
  if (!params.recipientId) return;
  const ref = doc(collection(db, 'notifications'));
  try {
    const payload: Record<string, unknown> = {
      id: ref.id,
      recipientId: params.recipientId,
      actorId: params.actor.userId,
      actorUsername: params.actor.username,
      actorAvatarType: params.actor.avatarType,
      actorAvatarId: params.actor.avatarId,
      type: params.type,
      title: params.title.slice(0, 120),
      message: params.message.slice(0, 300),
      read: false,
      createdAt: serverTimestamp(),
    };
    if (params.postId) payload.postId = params.postId;
    await setDoc(ref, payload);
  } catch (err) {
    console.warn('Notification create skipped:', err);
  }
}

export async function fetchMyNotifications(uid: string): Promise<NotificationItem[]> {
  const path = 'notifications';
  try {
    const snap = await getDocs(
      query(collection(db, 'notifications'), where('recipientId', '==', uid), limit(50)),
    );
    const rows = snap.docs.map((d) => d.data() as NotificationItem);
    return rows.sort((a, b) => {
      const ta = (a.createdAt as { seconds?: number })?.seconds || 0;
      const tb = (b.createdAt as { seconds?: number })?.seconds || 0;
      return tb - ta;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeMyNotifications(
  uid: string,
  onUpdate: (items: NotificationItem[]) => void,
): () => void {
  const q = query(collection(db, 'notifications'), where('recipientId', '==', uid), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const fallbackNow = Date.now() / 1000;
      const rows = snap.docs.map((d) => d.data() as NotificationItem);
      onUpdate(
        rows.sort((a, b) => {
          const ta = (a.createdAt as { seconds?: number } | null | undefined)?.seconds ?? fallbackNow;
          const tb = (b.createdAt as { seconds?: number } | null | undefined)?.seconds ?? fallbackNow;
          return tb - ta;
        }),
      );
    },
    (err) => {
      console.warn('Notifications live listener warning:', err);
    },
  );
}

export async function markNotificationRead(id: string): Promise<void> {
  const path = `notifications/${id}`;
  try {
    await updateDoc(doc(db, 'notifications', id), { read: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markAllNotificationsRead(items: NotificationItem[]): Promise<void> {
  const unread = items.filter((n) => !n.read);
  if (unread.length === 0) return;
  const batch = writeBatch(db);
  unread.forEach((n) => batch.update(doc(db, 'notifications', n.id), { read: true }));
  await batch.commit();
}

export async function fetchAnnouncements(): Promise<Announcement[]> {
  const path = 'announcements';
  try {
    const snap = await getDocs(
      query(
        collection(db, 'announcements'),
        where('category', 'in', ['department', 'academic', 'organization', 'event', 'notice', 'emergency']),
        limit(40),
      ),
    );
    const rows = snap.docs.map((d) => d.data() as Announcement);
    return rows.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      const ta = (a.createdAt as { seconds?: number })?.seconds || 0;
      const tb = (b.createdAt as { seconds?: number })?.seconds || 0;
      return tb - ta;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeAnnouncements(
  onUpdate: (items: Announcement[]) => void,
): () => void {
  const q = query(
    collection(db, 'announcements'),
    where('category', 'in', ['department', 'academic', 'organization', 'event', 'notice', 'emergency']),
    limit(40),
  );
  return onSnapshot(
    q,
    (snap) => {
      const fallbackNow = Date.now() / 1000;
      const rows = snap.docs.map((d) => d.data() as Announcement);
      onUpdate(
        rows.sort((a, b) => {
          if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
          const ta = (a.createdAt as { seconds?: number } | null | undefined)?.seconds ?? fallbackNow;
          const tb = (b.createdAt as { seconds?: number } | null | undefined)?.seconds ?? fallbackNow;
          return tb - ta;
        }),
      );
    },
    (err) => {
      console.warn('Announcements live listener warning:', err);
    },
  );
}

// --- Admin & Moderation Services ---

export async function writeAuditLog(params: {
  actor: PublicProfile;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  details?: string;
}): Promise<void> {
  const ref = doc(collection(db, 'auditLogs'));
  try {
    await setDoc(ref, {
      id: ref.id,
      actorId: params.actor.userId,
      actorUsername: params.actor.username,
      actorRole: params.actorRole,
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId,
      details: (params.details || '').slice(0, 500),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Audit log write skipped:', err);
  }
}

export async function adminFetchAllPosts(): Promise<Post[]> {
  const path = 'posts';
  try {
    const snap = await getDocs(query(collection(db, 'posts'), limit(150)));
    const rows = snap.docs.map((d) => d.data() as Post);
    return rows.sort((a, b) => {
      const ta = (a.createdAt as { seconds?: number })?.seconds || 0;
      const tb = (b.createdAt as { seconds?: number })?.seconds || 0;
      return tb - ta;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminUpdatePost(
  postId: string,
  updates: Partial<Pick<Post, 'status' | 'pinned' | 'commentsDisabled' | 'content' | 'categoryId' | 'categoryName'>>,
  actor: PublicProfile,
  actorRole: string,
  auditAction: string,
): Promise<void> {
  const path = `posts/${postId}`;
  try {
    await updateDoc(doc(db, 'posts', postId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actor,
      actorRole,
      action: auditAction,
      targetType: 'post',
      targetId: postId,
      details: JSON.stringify(updates),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeletePost(postId: string, actor: PublicProfile, actorRole: string): Promise<void> {
  const path = `posts/${postId}`;
  try {
    await deleteDoc(doc(db, 'posts', postId));
    await writeAuditLog({
      actor,
      actorRole,
      action: 'DELETE_POST',
      targetType: 'post',
      targetId: postId,
      details: 'Permanently removed post from Freedom Wall',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminFetchAllUsers(): Promise<{
  publicProfiles: PublicProfile[];
  privateUsers: PrivateUserInfo[];
}> {
  try {
    const [pubSnap, privSnap] = await Promise.all([
      getDocs(query(collection(db, 'publicProfiles'), limit(150))),
      getDocs(query(collection(db, 'privateUsers'), limit(150))).catch(() => null),
    ]);
    return {
      publicProfiles: pubSnap.docs.map((d) => d.data() as PublicProfile),
      privateUsers: privSnap ? privSnap.docs.map((d) => d.data() as PrivateUserInfo) : [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'publicProfiles');
  }
}

export async function adminToggleUserSuspension(
  targetUserId: string,
  nextStatus: 'active' | 'suspended',
  actor: PublicProfile,
  actorRole: string,
): Promise<void> {
  const path = `publicProfiles/${targetUserId}`;
  try {
    await updateDoc(doc(db, 'publicProfiles', targetUserId), {
      accountStatus: nextStatus,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actor,
      actorRole,
      action: nextStatus === 'suspended' ? 'SUSPEND_USER' : 'REACTIVATE_USER',
      targetType: 'user',
      targetId: targetUserId,
      details: `Account status changed to ${nextStatus}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminFetchModerators(): Promise<ModeratorRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'moderators'), limit(50)));
    return snap.docs.map((d) => d.data() as ModeratorRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'moderators');
  }
}

export async function adminSaveModerator(params: {
  targetUser: PublicProfile;
  permissions: ModeratorPermissions;
  actor: PublicProfile;
}): Promise<void> {
  const path = `moderators/${params.targetUser.userId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'moderators', params.targetUser.userId), {
      userId: params.targetUser.userId,
      username: params.targetUser.username,
      permissions: params.permissions,
      assignedBy: params.actor.userId,
      createdAt: serverTimestamp(),
    });
    if (params.targetUser.roleBadge === 'EE Student') {
      batch.update(doc(db, 'publicProfiles', params.targetUser.userId), {
        roleBadge: 'EE Moderator',
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    await writeAuditLog({
      actor: params.actor,
      actorRole: 'EE Admin',
      action: 'ASSIGN_MODERATOR',
      targetType: 'moderator',
      targetId: params.targetUser.userId,
      details: `Updated moderator permissions for @${params.targetUser.username}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminRevokeModerator(targetUser: PublicProfile, actor: PublicProfile): Promise<void> {
  const path = `moderators/${targetUser.userId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'moderators', targetUser.userId));
    if (targetUser.roleBadge === 'EE Moderator') {
      batch.update(doc(db, 'publicProfiles', targetUser.userId), {
        roleBadge: 'EE Student',
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    await writeAuditLog({
      actor,
      actorRole: 'EE Admin',
      action: 'REVOKE_MODERATOR',
      targetType: 'moderator',
      targetId: targetUser.userId,
      details: `Revoked moderator permissions for @${targetUser.username}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminFetchReports(): Promise<Report[]> {
  try {
    const snap = await getDocs(query(collection(db, 'reports'), limit(100)));
    const rows = snap.docs.map((d) => d.data() as Report);
    return rows.sort((a, b) => {
      const ta = (a.createdAt as { seconds?: number })?.seconds || 0;
      const tb = (b.createdAt as { seconds?: number })?.seconds || 0;
      return tb - ta;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reports');
  }
}

export async function adminResolveReport(params: {
  reportId: string;
  status: 'resolved' | 'dismissed';
  resolutionNote: string;
  actor: PublicProfile;
  actorRole: string;
}): Promise<void> {
  const path = `reports/${params.reportId}`;
  try {
    await updateDoc(doc(db, 'reports', params.reportId), {
      status: params.status,
      resolvedBy: params.actor.userId,
      resolutionNote: params.resolutionNote.slice(0, 300),
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actor: params.actor,
      actorRole: params.actorRole,
      action: `REPORT_${params.status.toUpperCase()}`,
      targetType: 'report',
      targetId: params.reportId,
      details: params.resolutionNote,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminCreateAnnouncement(params: {
  title: string;
  content: string;
  category: Announcement['category'];
  pinned: boolean;
  actor: PublicProfile;
}): Promise<Announcement> {
  const ref = doc(collection(db, 'announcements'));
  const path = `announcements/${ref.id}`;
  try {
    await setDoc(ref, {
      id: ref.id,
      title: params.title.trim(),
      content: params.content.trim(),
      category: params.category,
      pinned: params.pinned,
      authorId: params.actor.userId,
      authorUsername: params.actor.username,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actor: params.actor,
      actorRole: 'EE Admin',
      action: 'CREATE_ANNOUNCEMENT',
      targetType: 'announcement',
      targetId: ref.id,
      details: params.title.trim(),
    });
    const snap = await getDoc(ref);
    return snap.data() as Announcement;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminDeleteAnnouncement(id: string, actor: PublicProfile): Promise<void> {
  const path = `announcements/${id}`;
  try {
    await deleteDoc(doc(db, 'announcements', id));
    await writeAuditLog({
      actor,
      actorRole: 'EE Admin',
      action: 'DELETE_ANNOUNCEMENT',
      targetType: 'announcement',
      targetId: id,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminSaveCategory(params: {
  category: Omit<Category, 'createdAt'>;
  isNew: boolean;
  actor: PublicProfile;
}): Promise<void> {
  const path = `categories/${params.category.id}`;
  try {
    if (params.isNew) {
      await setDoc(doc(db, 'categories', params.category.id), {
        ...params.category,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'categories', params.category.id), {
        name: params.category.name,
        slug: params.category.slug,
        description: params.category.description || '',
        sortOrder: params.category.sortOrder,
        isActive: params.category.isActive,
      });
    }
    await writeAuditLog({
      actor: params.actor,
      actorRole: 'EE Admin',
      action: params.isNew ? 'CREATE_CATEGORY' : 'UPDATE_CATEGORY',
      targetType: 'category',
      targetId: params.category.id,
      details: params.category.name,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminDeleteCategory(categoryId: string, actor: PublicProfile): Promise<void> {
  const path = `categories/${categoryId}`;
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
    await writeAuditLog({
      actor,
      actorRole: 'EE Admin',
      action: 'DELETE_CATEGORY',
      targetType: 'category',
      targetId: categoryId,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminSaveSystemSettings(settings: SystemSettings, actor: PublicProfile): Promise<void> {
  const path = 'systemSettings/global';
  try {
    const payload: Record<string, unknown> = {
      postingEnabled: settings.postingEnabled,
      requirePostApproval: settings.requirePostApproval,
      maintenanceMode: settings.maintenanceMode,
      maintenanceMessage: (settings.maintenanceMessage || '').trim().slice(0, 300),
      profanityFilterEnabled: settings.profanityFilterEnabled,
      spamDetectionEnabled: settings.spamDetectionEnabled,
      maxImageSizeKb: settings.maxImageSizeKb,
      blockedKeywords: (settings.blockedKeywords || []).slice(0, 50),
      latestAppVersion: normalizeVersion(settings.latestAppVersion || APP_VERSION).slice(
        0,
        VALIDATION.APP_VERSION_MAX,
      ),
      releaseNotes: (settings.releaseNotes || '').trim().slice(0, VALIDATION.RELEASE_NOTES_MAX),
      updatedBy: actor.userId,
      updatedAt: serverTimestamp(),
    };
    if (settings.updatePublishedAt) {
      payload.updatePublishedAt = settings.updatePublishedAt.slice(0, 40);
    }

    await setDoc(doc(db, 'systemSettings', 'global'), payload);
    await writeAuditLog({
      actor,
      actorRole: 'EE Admin',
      action: 'UPDATE_SYSTEM_SETTINGS',
      targetType: 'systemSettings',
      targetId: 'global',
      details: `Posting=${settings.postingEnabled}, Approval=${settings.requirePostApproval}, Maintenance=${settings.maintenanceMode}, Version=v${String(payload.latestAppVersion)}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminFetchAuditLogs(): Promise<AuditLog[]> {
  try {
    const snap = await getDocs(query(collection(db, 'auditLogs'), limit(100)));
    const rows = snap.docs.map((d) => d.data() as AuditLog);
    return rows.sort((a, b) => {
      const ta = (a.createdAt as { seconds?: number })?.seconds || 0;
      const tb = (b.createdAt as { seconds?: number })?.seconds || 0;
      return tb - ta;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'auditLogs');
  }
}

export async function adminSetUserStickerPacks(params: {
  targetUser: PublicProfile;
  unlockedStickerPacks: string[];
  actor: PublicProfile;
  toggledPackId?: string;
}): Promise<string[]> {
  const path = `publicProfiles/${params.targetUser.userId}`;
  const validExclusiveIds = new Set(EXCLUSIVE_STICKER_PACKS.map((p) => p.id));
  const sanitized = Array.from(
    new Set(params.unlockedStickerPacks.filter((id) => validExclusiveIds.has(id))),
  ).slice(0, 9);

  try {
    await updateDoc(doc(db, 'publicProfiles', params.targetUser.userId), {
      unlockedStickerPacks: sanitized,
      updatedAt: serverTimestamp(),
    });

    const toggledPack = params.toggledPackId ? getPackById(params.toggledPackId) : undefined;
    const isNowGranted = params.toggledPackId ? sanitized.includes(params.toggledPackId) : false;

    await writeAuditLog({
      actor: params.actor,
      actorRole: 'EE Admin',
      action: params.toggledPackId
        ? isNowGranted
          ? 'GRANT_STICKER_PACK'
          : 'REVOKE_STICKER_PACK'
        : 'UPDATE_STICKER_PACKS',
      targetType: 'publicProfile',
      targetId: params.targetUser.userId,
      details: toggledPack
        ? `${isNowGranted ? 'Granted' : 'Revoked'} Pack ${toggledPack.number} (${toggledPack.name}) for @${params.targetUser.username}`
        : `Updated exclusive sticker packs (${sanitized.length}/9) for @${params.targetUser.username}`,
    });

    if (params.targetUser.userId !== params.actor.userId && isNowGranted && toggledPack) {
      await createNotification({
        recipientId: params.targetUser.userId,
        actor: params.actor,
        type: 'announcement',
        title: 'Exclusive Sticker Pack Unlocked!',
        message: `@${params.actor.username} granted you Pack ${toggledPack.number}: "${toggledPack.name}" (25 animated stickers for comments)!`,
      });
    } else if (
      params.targetUser.userId !== params.actor.userId &&
      !params.toggledPackId &&
      sanitized.length > (params.targetUser.unlockedStickerPacks?.length || 0)
    ) {
      await createNotification({
        recipientId: params.targetUser.userId,
        actor: params.actor,
        type: 'announcement',
        title: 'Exclusive Sticker Packs Unlocked!',
        message: `@${params.actor.username} unlocked ${sanitized.length} exclusive animated sticker packs for your comments!`,
      });
    }

    return sanitized;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminSetUserGifPacks(params: {
  targetUser: PublicProfile;
  unlockedGifPacks: string[];
  actor: PublicProfile;
  toggledPackId?: string;
}): Promise<string[]> {
  const path = `publicProfiles/${params.targetUser.userId}`;
  const validExclusiveIds = new Set(EXCLUSIVE_GIF_PACKS.map((p) => p.id));
  const sanitized = Array.from(
    new Set(params.unlockedGifPacks.filter((id) => validExclusiveIds.has(id))),
  ).slice(0, 9);

  try {
    await updateDoc(doc(db, 'publicProfiles', params.targetUser.userId), {
      unlockedGifPacks: sanitized,
      updatedAt: serverTimestamp(),
    });

    const toggledPack = params.toggledPackId ? getGifPackById(params.toggledPackId) : undefined;
    const isNowGranted = params.toggledPackId ? sanitized.includes(params.toggledPackId) : false;

    await writeAuditLog({
      actor: params.actor,
      actorRole: 'EE Admin',
      action: params.toggledPackId
        ? isNowGranted
          ? 'GRANT_GIF_PACK'
          : 'REVOKE_GIF_PACK'
        : 'UPDATE_GIF_PACKS',
      targetType: 'publicProfile',
      targetId: params.targetUser.userId,
      details: toggledPack
        ? `${isNowGranted ? 'Granted' : 'Revoked'} GIF Pack ${toggledPack.number} (${toggledPack.name}) for @${params.targetUser.username}`
        : `Updated exclusive GIF packs (${sanitized.length}/9) for @${params.targetUser.username}`,
    });

    if (params.targetUser.userId !== params.actor.userId && isNowGranted && toggledPack) {
      await createNotification({
        recipientId: params.targetUser.userId,
        actor: params.actor,
        type: 'announcement',
        title: 'Exclusive GIF Pack Unlocked!',
        message: `@${params.actor.username} granted you GIF Pack ${toggledPack.number}: "${toggledPack.name}" (25 animated GIFs for comments)!`,
      });
    } else if (
      params.targetUser.userId !== params.actor.userId &&
      !params.toggledPackId &&
      sanitized.length > (params.targetUser.unlockedGifPacks?.length || 0)
    ) {
      await createNotification({
        recipientId: params.targetUser.userId,
        actor: params.actor,
        type: 'announcement',
        title: 'Exclusive GIF Packs Unlocked!',
        message: `@${params.actor.username} unlocked ${sanitized.length} exclusive animated GIF packs for your comments!`,
      });
    }

    return sanitized;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function getCurrentUserAuthUid(): Promise<string | null> {
  await auth.authStateReady();
  return auth.currentUser?.uid || null;
}

export type { AdminRecord };
