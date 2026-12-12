import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Check,
  KeyRound,
  LogOut,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ADMIN_CROWN_AVATAR_ID } from '../data/avatars.ts';
import { auth, signOut, updatePassword } from '../lib/firebase.ts';
import {
  checkUsernameAvailable,
  getPrivateUser,
  requestAccountDeletion,
  updateOwnProfile,
} from '../lib/firestoreService.ts';
import {
  VALIDATION,
  type CustomAvatarEffect,
  type NotificationPreferences,
  type PublicProfile,
} from '../types/index.ts';
import { AvatarGallery } from './AvatarGallery.tsx';
import { AvatarRenderer } from './AvatarRenderer.tsx';
import { CustomAvatarUploader } from './CustomAvatarUploader.tsx';

interface EditProfileAndStudioProps {
  initialTab: 'profile' | 'studio';
  profile: PublicProfile;
  isAdmin?: boolean;
  reducedMotion: boolean;
  updateSection?: React.ReactNode;
  onToggleReducedMotion: () => void;
  onProfileUpdated: (updated: PublicProfile) => void;
  onBack: () => void;
}

export const EditProfileAndStudio: React.FC<EditProfileAndStudioProps> = ({
  initialTab,
  profile,
  isAdmin = false,
  reducedMotion,
  updateSection,
  onToggleReducedMotion,
  onProfileUpdated,
  onBack,
}) => {
  const [tab, setTab] = useState<'profile' | 'studio' | 'security'>(
    initialTab === 'studio' ? 'studio' : 'profile',
  );

  const [username, setUsername] = useState(profile.username);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(true);
  const [bio, setBio] = useState(profile.bio || '');
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');

  const [avatarType, setAvatarType] = useState<'library' | 'custom'>(profile.avatarType);
  const [avatarId, setAvatarId] = useState(profile.avatarId);
  const [customAvatarUrl, setCustomAvatarUrl] = useState(profile.customAvatarUrl || '');
  const [customAvatarEffect, setCustomAvatarEffect] = useState<CustomAvatarEffect>(
    profile.customAvatarEffect || 'circuit-pulse',
  );

  const [prefs, setPrefs] = useState<NotificationPreferences>(
    profile.notificationPrefs || {
      comments: true,
      replies: true,
      reactions: true,
      announcements: true,
      moderation: true,
    },
  );

  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    getPrivateUser(profile.userId).then((priv) => {
      if (priv) {
        setFirstName(priv.firstName || '');
        setMiddleName(priv.middleName || '');
        setLastName(priv.lastName || '');
      }
    });
  }, [profile.userId]);

  useEffect(() => {
    const clean = username.trim();
    if (clean.toLowerCase() === profile.usernameLower) {
      setUsernameAvailable(true);
      return;
    }
    if (
      clean.length < VALIDATION.USERNAME_MIN ||
      clean.length > VALIDATION.USERNAME_MAX ||
      !VALIDATION.USERNAME_REGEX.test(clean)
    ) {
      setUsernameAvailable(false);
      return;
    }
    const timer = setTimeout(async () => {
      const ok = await checkUsernameAvailable(clean, profile.userId);
      setUsernameAvailable(ok);
    }, 300);
    return () => clearTimeout(timer);
  }, [username, profile.usernameLower, profile.userId]);

  const handleSaveChanges = async (
    overrideAvatar?: {
      type: 'library' | 'custom';
      id: string;
      url?: string;
      effect?: CustomAvatarEffect;
    },
  ) => {
    setErrorMsg('');
    setStatusMsg('');

    const clean = username.trim();
    if (!VALIDATION.USERNAME_REGEX.test(clean) || clean.length < 3 || clean.length > 20) {
      setErrorMsg('Public username must be 3–20 alphanumeric or underscore characters.');
      return;
    }
    if (usernameAvailable === false) {
      setErrorMsg('That public username is already taken.');
      return;
    }
    if (!firstName.trim() || !lastName.trim()) {
      setErrorMsg('First Name and Last Name cannot be empty.');
      return;
    }

    const nextAvatarType = overrideAvatar ? overrideAvatar.type : avatarType;
    const nextAvatarId = overrideAvatar ? overrideAvatar.id : avatarId;
    if (nextAvatarType === 'library' && nextAvatarId === ADMIN_CROWN_AVATAR_ID && !isAdmin) {
      setErrorMsg('Only an authorized Admin can use the Royal Admin Crown avatar.');
      return;
    }

    setSaving(true);
    try {
      const updated = await updateOwnProfile({
        uid: profile.userId,
        oldUsername: profile.username,
        newUsername: clean,
        bio,
        avatarType: nextAvatarType,
        avatarId: nextAvatarId,
        customAvatarUrl: overrideAvatar ? overrideAvatar.url : customAvatarUrl,
        customAvatarEffect: overrideAvatar ? overrideAvatar.effect : customAvatarEffect,
        firstName,
        middleName,
        lastName,
        notificationPrefs: prefs,
      });
      if (isAdmin && typeof window !== 'undefined') {
        if (nextAvatarType === 'library' && nextAvatarId === ADMIN_CROWN_AVATAR_ID) {
          localStorage.removeItem(`ee_admin_avatar_manual_${profile.userId}`);
        } else {
          localStorage.setItem(`ee_admin_avatar_manual_${profile.userId}`, '1');
        }
      }
      onProfileUpdated(updated);
      setStatusMsg('Profile and public identity updated across EE FREEDOM WALL.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save profile changes.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    if (!auth.currentUser) return;
    if (newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters.');
      return;
    }
    try {
      await updatePassword(auth.currentUser, newPassword);
      setNewPassword('');
      setStatusMsg('Password updated successfully.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'For security, please sign out and sign back in before changing password.',
      );
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              tab === 'profile'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Edit Profile
          </button>
          <button
            type="button"
            onClick={() => setTab('studio')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              tab === 'studio'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Avatar Studio
          </button>
          <button
            type="button"
            onClick={() => setTab('security')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              tab === 'security'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Security & Alerts
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300">
          {errorMsg}
        </div>
      )}

      {tab === 'profile' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          {/* Live Identity Preview */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-4">
              <AvatarRenderer
                avatarType={avatarType}
                avatarId={avatarId}
                customAvatarUrl={customAvatarUrl}
                customAvatarEffect={customAvatarEffect}
                size="xl"
                animated={!reducedMotion}
              />
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">@{username}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Public identity displayed across posts & comments
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTab('studio')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Open Avatar Studio
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Public Username
              </span>
              <input
                type="text"
                maxLength={20}
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
              <span className={`block text-[11px] ${usernameAvailable ? 'text-emerald-600' : 'text-red-500'}`}>
                {usernameAvailable ? 'Username available' : 'Invalid or already taken'}
              </span>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Public Biography
              </span>
              <input
                type="text"
                maxLength={VALIDATION.BIO_MAX}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="3rd Year EE · Power Systems"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
            </label>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Private Personal Information (Never shown publicly)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="space-y-1">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">First Name</span>
                <input
                  type="text"
                  maxLength={80}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Middle Name</span>
                <input
                  type="text"
                  maxLength={80}
                  value={middleName}
                  onChange={(e) => setMiddleName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Last Name</span>
                <input
                  type="text"
                  maxLength={80}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveChanges()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A192F] dark:bg-amber-400 px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-950 hover:opacity-90 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>
        </div>
      )}

      {tab === 'studio' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
              Avatar Studio — 50 Unique Animated Characters
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
              Select any character or upload your own cropped portrait below. Changes automatically update your profile and posts.
            </p>
            <AvatarGallery
              selectedAvatarId={avatarId}
              isAdmin={isAdmin}
              onSelectAvatar={(id) => {
                if (!isAdmin && id === ADMIN_CROWN_AVATAR_ID) return;
                setAvatarId(id);
                setAvatarType('library');
              }}
              reducedMotion={reducedMotion}
              onToggleReducedMotion={onToggleReducedMotion}
              actionLabel={saving ? 'Saving...' : 'Save Avatar'}
              onConfirmSelection={() =>
                handleSaveChanges({ type: 'library', id: avatarId })
              }
            />
          </div>

          <CustomAvatarUploader
            initialImageUrl={customAvatarUrl}
            initialEffect={customAvatarEffect}
            saving={saving}
            onSaveCustomAvatar={(url, eff) => {
              setCustomAvatarUrl(url);
              setCustomAvatarEffect(eff);
              setAvatarType('custom');
              handleSaveChanges({
                type: 'custom',
                id: 'custom',
                url,
                effect: eff,
              });
            }}
          />
        </div>
      )}

      {tab === 'security' && (
        <div className="space-y-5">
          {updateSection}

          {/* Notification Preferences */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-amber-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Notification & Accessibility Preferences
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              {(
                [
                  ['comments', 'New comments on my posts'],
                  ['replies', 'Replies to my comments'],
                  ['reactions', 'Reactions on my posts'],
                  ['announcements', 'Official EE announcements'],
                  ['moderation', 'Moderation & safety updates'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3 cursor-pointer"
                >
                  <span className="text-slate-700 dark:text-slate-200 text-xs font-medium">{label}</span>
                  <input
                    type="checkbox"
                    checked={prefs[key]}
                    onChange={(e) => setPrefs((p) => ({ ...p, [key]: e.target.checked }))}
                    className="accent-amber-400"
                  />
                </label>
              ))}
              <label className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3 cursor-pointer">
                <span className="text-slate-700 dark:text-slate-200 text-xs font-medium">
                  Reduced-motion avatar mode
                </span>
                <input
                  type="checkbox"
                  checked={reducedMotion}
                  onChange={onToggleReducedMotion}
                  className="accent-amber-400"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={() => handleSaveChanges()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A192F] dark:bg-amber-400 px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Save Preferences
            </button>
          </div>

          {/* Account Security */}
          <form
            onSubmit={handlePasswordChange}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-amber-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Account Security & Password
              </h2>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password (email accounts)"
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Change Password
              </button>
            </div>
          </form>

          {/* Logout & Deletion Request */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-rose-500" /> Session & Data Rights
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sign out securely or submit a data deletion request under RA 10173.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  await requestAccountDeletion(profile.userId);
                  setStatusMsg('Account deletion request recorded for administrator review.');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 dark:border-red-900 px-3.5 py-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Request Account Deletion
              </button>
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
