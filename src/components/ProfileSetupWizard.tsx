import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  AtSign,
  CheckCircle2,
  Lock,
  LogOut,
  ShieldCheck,
  User as UserIcon,
  XCircle,
} from 'lucide-react';
import { ADMIN_CROWN_AVATAR_ID } from '../data/avatars.ts';
import { auth, signOut } from '../lib/firebase.ts';
import { checkUsernameAvailable, completeUserRegistration } from '../lib/firestoreService.ts';
import { VALIDATION, type CustomAvatarEffect, type PublicProfile } from '../types/index.ts';
import { AvatarGallery } from './AvatarGallery.tsx';
import { AvatarRenderer } from './AvatarRenderer.tsx';
import { CustomAvatarUploader } from './CustomAvatarUploader.tsx';
import { LegalPages } from './LegalPages.tsx';

interface ProfileSetupWizardProps {
  firebaseUser: User;
  isAdmin?: boolean;
  onCompleted: (profile: PublicProfile) => void;
}

export const ProfileSetupWizard: React.FC<ProfileSetupWizardProps> = ({
  firebaseUser,
  isAdmin = false,
  onCompleted,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [legalOverlay, setLegalOverlay] = useState<'privacy-policy' | 'community-guidelines' | null>(null);

  // Step 1: Personal Info (private by default)
  const displayParts = (firebaseUser.displayName || '').trim().split(/\s+/);
  const [firstName, setFirstName] = useState(displayParts[0] || '');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState(displayParts.slice(1).join(' ') || '');

  // Step 2 & 3: Avatar selection (50 unique animated avatars OR custom upload; Admin defaults to Royal Crown)
  const [avatarType, setAvatarType] = useState<'library' | 'custom'>('library');
  const [selectedAvatarId, setSelectedAvatarId] = useState(
    isAdmin ? ADMIN_CROWN_AVATAR_ID : 'ee-01',
  );
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');
  const [customAvatarEffect, setCustomAvatarEffect] = useState<CustomAvatarEffect>('circuit-pulse');

  // Step 4: Public Username
  const [username, setUsername] = useState('');
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle');

  // Step 5: Agreements
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [acceptedGuidelines, setAcceptedGuidelines] = useState(false);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const cleaned = username.trim();
    if (!cleaned) {
      setUsernameStatus('idle');
      return;
    }
    if (
      cleaned.length < VALIDATION.USERNAME_MIN ||
      cleaned.length > VALIDATION.USERNAME_MAX ||
      !VALIDATION.USERNAME_REGEX.test(cleaned)
    ) {
      setUsernameStatus('invalid');
      return;
    }

    setUsernameStatus('checking');
    const timer = setTimeout(async () => {
      try {
        const available = await checkUsernameAvailable(cleaned, firebaseUser.uid);
        setUsernameStatus(available ? 'available' : 'taken');
      } catch {
        setUsernameStatus('idle');
      }
    }, 320);

    return () => clearTimeout(timer);
  }, [username, firebaseUser.uid]);

  if (legalOverlay) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#071122]">
        <LegalPages page={legalOverlay} onBack={() => setLegalOverlay(null)} />
      </div>
    );
  }

  const handleNext = () => {
    setError('');
    if (step === 1) {
      if (!firstName.trim() || !lastName.trim()) {
        setError('First Name and Last Name are required.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else if (step === 3) {
      setStep(4);
    } else if (step === 4) {
      const cleaned = username.trim();
      if (
        cleaned.length < VALIDATION.USERNAME_MIN ||
        cleaned.length > VALIDATION.USERNAME_MAX ||
        !VALIDATION.USERNAME_REGEX.test(cleaned)
      ) {
        setError('Username must be 3–20 characters using only letters, numbers, and underscores.');
        return;
      }
      if (usernameStatus === 'taken') {
        setError('That public username is already taken. Please choose another.');
        return;
      }
      setStep(5);
    }
  };

  const handleCompleteRegistration = async () => {
    setError('');
    if (!acceptedPrivacy || !acceptedGuidelines) {
      setError('You must accept both the Privacy Policy and Community Guidelines to continue.');
      return;
    }
    if (!isAdmin && avatarType === 'library' && selectedAvatarId === ADMIN_CROWN_AVATAR_ID) {
      setError('Only an authorized Admin can use the Royal Admin Crown avatar.');
      return;
    }
    setSubmitting(true);
    try {
      const profile = await completeUserRegistration({
        uid: firebaseUser.uid,
        email: firebaseUser.email || firebaseUser.providerData?.[0]?.email || '',
        firstName,
        middleName,
        lastName,
        username: username.trim(),
        avatarType,
        avatarId: avatarType === 'custom' ? 'custom' : selectedAvatarId,
        customAvatarUrl: avatarType === 'custom' ? customAvatarUrl : undefined,
        customAvatarEffect: avatarType === 'custom' ? customAvatarEffect : undefined,
      });
      onCompleted(profile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const stepLabels = [
    'Personal Info',
    'Animated Avatar',
    'Custom Upload',
    'Public Username',
    'Preview & Confirm',
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#071122] py-6 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="EE Freedom Wall" className="w-8 h-8 rounded-lg" />
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Complete Your EE Identity
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Mandatory onboarding before entering EE FREEDOM WALL
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>

        {/* Mobile Compact Progress Stepper */}
        <div className="sm:hidden space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>Step {step} of 5 · {stepLabels[step - 1]}</span>
            <span className="font-mono text-amber-600 dark:text-amber-400">{step * 20}%</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {stepLabels.map((label, idx) => {
              const stepNum = (idx + 1) as 1 | 2 | 3 | 4 | 5;
              const active = step === stepNum;
              const done = step > stepNum;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    if (done) setStep(stepNum);
                  }}
                  aria-label={`Step ${stepNum}: ${label}`}
                  className={`h-2 rounded-full transition ${
                    active
                      ? 'bg-amber-400'
                      : done
                        ? 'bg-emerald-500 cursor-pointer'
                        : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Tablet & Desktop 5-Step Stepper */}
        <div className="hidden sm:grid sm:grid-cols-5 gap-2">
          {stepLabels.map((label, idx) => {
            const stepNum = (idx + 1) as 1 | 2 | 3 | 4 | 5;
            const active = step === stepNum;
            const done = step > stepNum;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (done) setStep(stepNum);
                }}
                className={`rounded-xl border px-2.5 py-2 text-left transition ${
                  active
                    ? 'border-amber-400 bg-amber-50 dark:bg-amber-400/10'
                    : done
                      ? 'border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-900 cursor-pointer'
                      : 'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 opacity-70'
                }`}
              >
                <div className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  0{stepNum}
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {label}
                </div>
              </button>
            );
          })}
        </div>

        {/* Main Card */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-8 space-y-6">
          {error && (
            <div className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          {/* STEP 1 — PERSONAL INFORMATION */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Step 1 — Personal Information
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Your real name and email address stay private by default and are never shown on public posts or comments.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    First Name <span className="text-red-500">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={VALIDATION.NAME_MAX}
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Juan"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Last Name <span className="text-red-500">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={VALIDATION.NAME_MAX}
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Dela Cruz"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </label>
              </div>
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Middle Name (Optional)
                </span>
                <input
                  type="text"
                  maxLength={VALIDATION.NAME_MAX}
                  value={middleName}
                  onChange={(e) => setMiddleName(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </label>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 px-4 py-3 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
                <Lock className="w-4 h-4 text-amber-500 shrink-0" />
                <span>
                  Account Email: <strong>{firebaseUser.email || firebaseUser.providerData?.[0]?.email || 'Registered Account'}</strong> (Stored privately; protected under RA 10173).
                </span>
              </div>
            </div>
          )}

          {/* STEP 2 — SELECT AN ANIMATED AVATAR */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Step 2 — Select an Animated Avatar
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Choose from 50 unique animated EE characters. You can also upload a custom photo in the next step.
                </p>
              </div>
              <AvatarGallery
                selectedAvatarId={selectedAvatarId}
                isAdmin={isAdmin}
                onSelectAvatar={(id) => {
                  if (!isAdmin && id === ADMIN_CROWN_AVATAR_ID) return;
                  setSelectedAvatarId(id);
                  setAvatarType('library');
                }}
              />
            </div>
          )}

          {/* STEP 3 — CUSTOM AVATAR UPLOAD */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Step 3 — Custom Avatar Upload (Optional)
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Keep your selected animated character or upload and crop your own profile photo.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4">
                <div className="flex items-center gap-3">
                  <AvatarRenderer
                    avatarType={avatarType}
                    avatarId={selectedAvatarId}
                    customAvatarUrl={customAvatarUrl}
                    customAvatarEffect={customAvatarEffect}
                    size="lg"
                  />
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Active Avatar</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {avatarType === 'custom' ? 'Custom Uploaded Portrait' : `Animated Character (${selectedAvatarId.toUpperCase()})`}
                    </p>
                  </div>
                </div>
                {avatarType === 'custom' && (
                  <button
                    type="button"
                    onClick={() => setAvatarType('library')}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Switch Back to Library Avatar
                  </button>
                )}
              </div>

              <CustomAvatarUploader
                initialImageUrl={customAvatarUrl}
                initialEffect={customAvatarEffect}
                onSaveCustomAvatar={(url, eff) => {
                  setCustomAvatarUrl(url);
                  setCustomAvatarEffect(eff);
                  setAvatarType('custom');
                }}
              />
            </div>
          )}

          {/* STEP 4 — CREATE PUBLIC USERNAME */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Step 4 — Create Your Public Username
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  This unique handle appears alongside your animated avatar on every post and comment. Keep it separate from your real name and email address.
                </p>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Public Username (3–20 characters: letters, numbers, underscores)
                </label>
                <div className="relative">
                  <AtSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    maxLength={VALIDATION.USERNAME_MAX}
                    value={username}
                    onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                    placeholder="voltageboy"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 pl-10 pr-4 py-3 text-base font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>

                <div className="min-h-[22px] text-xs flex items-center gap-1.5">
                  {usernameStatus === 'checking' && (
                    <span className="text-slate-500">Checking real-time availability...</span>
                  )}
                  {usernameStatus === 'available' && (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" /> @{username} is available!
                    </span>
                  )}
                  {usernameStatus === 'taken' && (
                    <span className="inline-flex items-center gap-1 font-semibold text-red-600 dark:text-red-400">
                      <XCircle className="w-4 h-4" /> @{username} is already taken.
                    </span>
                  )}
                  {usernameStatus === 'invalid' && (
                    <span className="text-amber-600 dark:text-amber-400">
                      Use 3–20 characters (letters, numbers, underscores only).
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {['voltageboy', 'ohmslaw', 'circuitsoul', 'electroqueen', 'resistor_101'].map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => setUsername(ex)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    @{ex}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 5 — PROFILE PREVIEW */}
          {step === 5 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Step 5 — Profile Preview & Confirmation
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Review how your public identity and private details are configured before entering EE FREEDOM WALL.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                  <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                    Public Identity Preview (Visible on Posts)
                  </span>
                  <div className="flex items-center gap-3.5">
                    <AvatarRenderer
                      avatarType={avatarType}
                      avatarId={selectedAvatarId}
                      customAvatarUrl={customAvatarUrl}
                      customAvatarEffect={customAvatarEffect}
                      size="xl"
                    />
                    <div>
                      <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                        @{username.trim()}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {isAdmin ? 'EE Admin' : 'EE Student'} · Just now
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 italic">
                    &ldquo;Engineering is not just a course. It&apos;s a survival challenge.&rdquo;
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2.5">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Private Account Information (Hidden from Public)
                  </span>
                  <div className="flex items-center gap-2 text-sm text-slate-900 dark:text-white font-semibold">
                    <UserIcon className="w-4 h-4 text-slate-400" />
                    {firstName} {middleName ? `${middleName} ` : ''}{lastName}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Email: {firebaseUser.email || firebaseUser.providerData?.[0]?.email || 'Verified Account'}
                  </div>
                  <div className="pt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                    >
                      Edit Personal Info
                    </button>
                    <span className="text-slate-300">·</span>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                    >
                      Change Avatar
                    </button>
                    <span className="text-slate-300">·</span>
                    <button
                      type="button"
                      onClick={() => setStep(4)}
                      className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                    >
                      Edit Username
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
                <label className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedPrivacy}
                    onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                    className="mt-1 accent-amber-400"
                  />
                  <span>
                    I accept the{' '}
                    <button
                      type="button"
                      onClick={() => setLegalOverlay('privacy-policy')}
                      className="font-semibold text-amber-600 dark:text-amber-400 underline cursor-pointer"
                    >
                      Privacy Policy
                    </button>{' '}
                    and understand how my public and private data are handled under the Philippine Data Privacy Act.
                  </span>
                </label>

                <label className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedGuidelines}
                    onChange={(e) => setAcceptedGuidelines(e.target.checked)}
                    className="mt-1 accent-amber-400"
                  />
                  <span>
                    I accept the{' '}
                    <button
                      type="button"
                      onClick={() => setLegalOverlay('community-guidelines')}
                      className="font-semibold text-amber-600 dark:text-amber-400 underline cursor-pointer"
                    >
                      Community Guidelines
                    </button>{' '}
                    and agree to post respectfully under my registered public username.
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setError('');
                if (step > 1) setStep((step - 1) as 1 | 2 | 3 | 4 | 5);
              }}
              disabled={step === 1 || submitting}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous
            </button>

            {step < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#0A192F] dark:bg-amber-400 px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-950 hover:opacity-90 transition cursor-pointer"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleCompleteRegistration}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#0A192F] dark:bg-amber-400 px-5 sm:px-6 py-3 text-sm font-bold text-white dark:text-slate-950 hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                {submitting ? 'Completing Registration...' : 'COMPLETE REGISTRATION'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
