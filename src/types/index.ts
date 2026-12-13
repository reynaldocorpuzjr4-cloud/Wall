import type { Timestamp } from 'firebase/firestore';

// Synchronized validation constants matching firebase-blueprint.json & firestore.rules
export const VALIDATION = {
  USERNAME_MIN: 3,
  USERNAME_MAX: 20,
  USERNAME_REGEX: /^[a-zA-Z0-9_]+$/,
  NAME_MAX: 80,
  BIO_MAX: 300,
  POST_MAX: 2000,
  COMMENT_MAX: 1000,
  REPORT_DETAILS_MAX: 500,
  ANNOUNCEMENT_TITLE_MAX: 140,
  ANNOUNCEMENT_CONTENT_MAX: 3000,
  APP_VERSION_MAX: 32,
  RELEASE_NOTES_MAX: 500,
} as const;

export type AvatarType = 'library' | 'custom';
export type CustomAvatarEffect = 'none' | 'circuit-pulse' | 'volt-glow' | 'cyber-scan';
export type RoleBadge = 'EE Student' | 'EE Moderator' | 'EE Admin';
export type AccountStatus = 'active' | 'suspended';
export type ReactionType = 'like' | 'love' | 'haha' | 'sad' | 'angry';
export type PostStatus = 'approved' | 'pending' | 'rejected' | 'hidden';
export type AnnouncementCategory =
  | 'department'
  | 'academic'
  | 'organization'
  | 'event'
  | 'notice'
  | 'emergency';

export interface NotificationPreferences {
  comments: boolean;
  replies: boolean;
  reactions: boolean;
  announcements: boolean;
  moderation: boolean;
}

export interface PublicProfile {
  userId: string;
  username: string;
  usernameLower: string;
  bio?: string;
  avatarType: AvatarType;
  avatarId: string;
  customAvatarUrl?: string;
  customAvatarEffect?: CustomAvatarEffect;
  roleBadge: RoleBadge;
  accountStatus: AccountStatus;
  totalPosts: number;
  totalComments: number;
  totalReactions: number;
  notificationPrefs?: NotificationPreferences;
  unlockedStickerPacks?: string[];
  unlockedGifPacks?: string[];
  createdAt: Timestamp | Date;
  updatedAt: Timestamp | Date;
}

export interface PrivateUserInfo {
  userId: string;
  email: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  accountStatus: 'active' | 'suspended' | 'deletion_requested';
  acceptedPoliciesAt: Timestamp | Date;
  deletionRequestedAt?: Timestamp | Date;
  createdAt: Timestamp | Date;
  updatedAt: Timestamp | Date;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  sortOrder: number;
  isActive: boolean;
  createdAt?: Timestamp | Date;
}

export interface ReactionCounts {
  like: number;
  love: number;
  haha: number;
  sad: number;
  angry: number;
  total: number;
}

export interface Post {
  id: string;
  authorId: string;
  authorUsername: string;
  authorAvatarType: AvatarType;
  authorAvatarId: string;
  authorCustomAvatarUrl?: string;
  authorCustomAvatarEffect?: CustomAvatarEffect;
  categoryId: string;
  categoryName: string;
  content: string;
  imageUrl?: string;
  status: PostStatus;
  pinned: boolean;
  commentsDisabled: boolean;
  reactionCounts: ReactionCounts;
  commentCount: number;
  createdAt: Timestamp | Date;
  updatedAt: Timestamp | Date;
}

export interface Comment {
  id: string;
  postId: string;
  parentCommentId: string;
  authorId: string;
  authorUsername: string;
  authorAvatarType: AvatarType;
  authorAvatarId: string;
  authorCustomAvatarUrl?: string;
  authorCustomAvatarEffect?: CustomAvatarEffect;
  content: string;
  stickerPackId?: string;
  stickerId?: string;
  gifPackId?: string;
  gifId?: string;
  likeCount: number;
  isDeleted: boolean;
  createdAt: Timestamp | Date;
  updatedAt: Timestamp | Date;
}

export interface Report {
  id: string;
  targetType: 'post' | 'comment';
  targetId: string;
  postId: string;
  reportedUserId: string;
  reportedUsername: string;
  reporterId: string;
  reporterUsername: string;
  reason: 'spam' | 'harassment' | 'hate_speech' | 'threat' | 'pii_leak' | 'inappropriate' | 'other';
  details?: string;
  status: 'open' | 'resolved' | 'dismissed';
  resolvedBy?: string;
  resolutionNote?: string;
  createdAt: Timestamp | Date;
  updatedAt: Timestamp | Date;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: AnnouncementCategory;
  pinned: boolean;
  authorId: string;
  authorUsername: string;
  createdAt: Timestamp | Date;
  updatedAt: Timestamp | Date;
}

export interface NotificationItem {
  id: string;
  recipientId: string;
  actorId: string;
  actorUsername: string;
  actorAvatarType: AvatarType;
  actorAvatarId: string;
  type: 'comment' | 'reply' | 'reaction' | 'announcement' | 'moderation';
  title: string;
  message: string;
  postId?: string;
  read: boolean;
  createdAt: Timestamp | Date;
}

export interface ModeratorPermissions {
  approvePosts: boolean;
  deletePosts: boolean;
  manageComments: boolean;
  reviewReports: boolean;
  suspendUsers: boolean;
}

export interface ModeratorRecord {
  userId: string;
  username: string;
  permissions: ModeratorPermissions;
  assignedBy: string;
  createdAt: Timestamp | Date;
}

export interface AdminRecord {
  userId: string;
  email: string;
  role: 'owner' | 'admin';
  grantedBy: string;
  createdAt: Timestamp | Date;
}

export interface SystemSettings {
  postingEnabled: boolean;
  requirePostApproval: boolean;
  maintenanceMode: boolean;
  maintenanceMessage?: string;
  profanityFilterEnabled: boolean;
  spamDetectionEnabled: boolean;
  maxImageSizeKb: number;
  blockedKeywords?: string[];
  latestAppVersion?: string;
  releaseNotes?: string;
  updatePublishedAt?: string;
  updatedBy: string;
  updatedAt?: Timestamp | Date;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorUsername: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  details?: string;
  createdAt: Timestamp | Date;
}

export type AppRoute =
  | 'feed'
  | 'trending'
  | 'categories'
  | 'create-post'
  | 'post-detail'
  | 'announcements'
  | 'notifications'
  | 'profile'
  | 'edit-profile'
  | 'avatar-studio'
  | 'privacy-policy'
  | 'community-guidelines'
  | 'about'
  | 'admin-login'
  | 'admin-dashboard';
