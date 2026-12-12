import React, { useState } from 'react';
import {
  Bell,
  CheckCheck,
  Megaphone,
  Pin,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  adminCreateAnnouncement,
  adminDeleteAnnouncement,
  markAllNotificationsRead,
  markNotificationRead,
} from '../lib/firestoreService.ts';
import { formatExactDate, formatRelativeTime } from '../lib/safety.ts';
import {
  VALIDATION,
  type Announcement,
  type AnnouncementCategory,
  type NotificationItem,
  type PublicProfile,
} from '../types/index.ts';
import { AvatarRenderer } from './AvatarRenderer.tsx';
import announcementHeaderImg from '../assets/images/ee_announcement_header_1797082166508.jpg';

interface NotificationsViewProps {
  notifications: NotificationItem[];
  updateSection?: React.ReactNode;
  onRefresh: () => void;
  onOpenPostById: (postId: string) => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  updateSection,
  onRefresh,
  onOpenPostById,
}) => {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Notifications</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Comments, replies, reactions, app updates, announcements, and moderation alerts
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={async () => {
              await markAllNotificationsRead(notifications);
              onRefresh();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <CheckCheck className="w-4 h-4 text-amber-500" />
            Mark All Read
          </button>
        )}
      </div>

      {updateSection}

      {notifications.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-2">
          <Bell className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            You&apos;re all caught up
          </p>
          <p className="text-xs text-slate-500">
            Interactions on your EE Freedom Wall posts will appear here.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
          {notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={async () => {
                if (!n.read) await markNotificationRead(n.id);
                onRefresh();
                if (n.postId) onOpenPostById(n.postId);
              }}
              className={`w-full text-left p-4 flex items-start gap-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition cursor-pointer ${
                !n.read ? 'bg-amber-50/40 dark:bg-amber-400/5' : ''
              }`}
            >
              <AvatarRenderer
                avatarType={n.actorAvatarType}
                avatarId={n.actorAvatarId}
                size="sm"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {n.title}
                  </span>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap">
                    {formatRelativeTime(n.createdAt)}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{n.message}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

interface AnnouncementsViewProps {
  announcements: Announcement[];
  isAdmin: boolean;
  profile: PublicProfile;
  onRefresh: () => void;
}

const CATEGORY_LABELS: Record<AnnouncementCategory, string> = {
  department: 'EE Department',
  academic: 'Academic Reminder',
  organization: 'Organization Activity',
  event: 'Upcoming Event',
  notice: 'Important Notice',
  emergency: 'Emergency Notice',
};

export const AnnouncementsView: React.FC<AnnouncementsViewProps> = ({
  announcements,
  isAdmin,
  profile,
  onRefresh,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<AnnouncementCategory>('department');
  const [pinned, setPinned] = useState(true);
  const [saving, setSaving] = useState(false);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSaving(true);
    try {
      await adminCreateAnnouncement({
        title,
        content,
        category,
        pinned,
        actor: profile,
      });
      setTitle('');
      setContent('');
      setShowForm(false);
      onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Official Announcements Hero */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-[#0A192F] text-white">
        <img
          src={announcementHeaderImg}
          alt="EE Department Atrium"
          referrerPolicy="no-referrer"
          className="w-full h-44 sm:h-52 object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A192F] via-[#0A192F]/60 to-transparent" />
        <div className="absolute bottom-5 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-amber-400">
              OFFICIAL BROADCAST CHANNEL
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              EE Department & Campus Announcements
            </h1>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Publish Announcement
            </button>
          )}
        </div>
      </div>

      {isAdmin && showForm && (
        <form
          onSubmit={handlePublish}
          className="rounded-2xl border border-amber-300 dark:border-amber-500/40 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            New Official Announcement
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              maxLength={VALIDATION.ANNOUNCEMENT_TITLE_MAX}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Announcement title"
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as AnnouncementCategory)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            >
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={4}
            required
            maxLength={VALIDATION.ANNOUNCEMENT_CONTENT_MAX}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write official details, schedule, or urgent advisory..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-white"
          />
          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="accent-amber-400"
              />
              Pin announcement to top
            </label>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#0A192F] dark:bg-amber-400 px-5 py-2 text-xs font-bold text-white dark:text-slate-950 cursor-pointer"
            >
              {saving ? 'Publishing...' : 'Broadcast Official Notice'}
            </button>
          </div>
        </form>
      )}

      {/* Visually Distinct Official Announcement Cards */}
      {announcements.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-2">
          <Megaphone className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No official announcements posted yet
          </p>
          <p className="text-xs text-slate-500">
            Department advisories, exam schedules, and org updates from Administrators will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map((ann) => (
            <article
              key={ann.id}
              className={`rounded-2xl border p-6 space-y-3 ${
                ann.category === 'emergency'
                  ? 'border-red-300 dark:border-red-800 bg-red-50/70 dark:bg-red-950/30'
                  : 'border-amber-200 dark:border-amber-500/30 bg-[#0A192F]/[0.03] dark:bg-[#0A192F]/70'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
                    <Megaphone className="w-3.5 h-3.5" />
                    <span>{CATEGORY_LABELS[ann.category]}</span>
                    {ann.pinned && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Pin className="w-3 h-3" /> Pinned
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                    {ann.title}
                  </h2>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={async () => {
                      await adminDeleteAnnouncement(ann.id, profile);
                      onRefresh();
                    }}
                    className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                    title="Delete announcement"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-wrap">
                {ann.content}
              </p>

              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>Issued by @{ann.authorUsername}</span>
                <span aria-hidden="true">·</span>
                <span>{formatExactDate(ann.createdAt)}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
