import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Moon,
  RefreshCw,
  Shield,
  Sun,
  Zap,
} from 'lucide-react';
import {
  auth,
  createUserWithEmailAndPassword,
  googleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from '../lib/firebase.ts';
import { LegalPages } from './LegalPages.tsx';
import { PWAInstallButton } from './PWAInstallButton.tsx';

type AuthMode = 'welcome' | 'signin' | 'signup' | 'forgot';

interface AuthScreenProps {
  unverifiedUser: User | null;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onRefreshVerification: () => Promise<void>;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  unverifiedUser,
  darkMode,
  onToggleDarkMode,
  onRefreshVerification,
}) => {
  const [mode, setMode] = useState<AuthMode>('welcome');
  const [legalView, setLegalView] = useState<'privacy-policy' | 'community-guidelines' | 'about' | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  if (legalView) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#071122]">
        <LegalPages page={legalView} onBack={() => setLegalView(null)} />
      </div>
    );
  }

  // Email verification gate for newly registered email/password accounts
  if (unverifiedUser && !unverifiedUser.emailVerified) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#071122] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-5 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-[#0A192F] text-amber-400 flex items-center justify-center">
            <Mail className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Verify Your Email Address</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              We sent a verification link to <strong>{unverifiedUser.email}</strong>. Please open your inbox and click the link before setting up your EE FREEDOM WALL profile.
            </p>
          </div>
          {infoMsg && (
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
              {infoMsg}
            </div>
          )}
          {error && (
            <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={async () => {
                setLoading(true);
                setError('');
                try {
                  await onRefreshVerification();
                } catch {
                  setError('Verification check failed. Please make sure you clicked the link in your email.');
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A192F] dark:bg-amber-400 px-4 py-3 text-sm font-semibold text-white dark:text-slate-950 hover:opacity-90 transition cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              I&apos;ve Verified My Email — Continue
            </button>
            <button
              type="button"
              onClick={async () => {
                setError('');
                setInfoMsg('');
                try {
                  await sendEmailVerification(unverifiedUser);
                  setInfoMsg('Verification email resent! Check your spam or promotions folder as well.');
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Unable to resend verification email.');
                }
              }}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              Resend Verification Email
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="w-full text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white py-2 cursor-pointer"
            >
              Sign out and use another account
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleGoogleSignIn = async () => {
    setError('');
    setInfoMsg('');
    setLoading(true);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    if (mode === 'forgot') {
      setLoading(true);
      try {
        await sendPasswordResetEmail(auth, email.trim());
        setInfoMsg('Password reset link sent! Check your email inbox.');
      } catch (err) {
        setError(friendlyAuthError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await sendEmailVerification(cred.user);
        setInfoMsg('Account created! Please check your email to verify your address.');
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  function friendlyAuthError(err: unknown): string {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('operation-not-allowed')) {
      return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method → Email/Password). You can sign in immediately using Continue with Google.';
    }
    if (msg.includes('invalid-credential') || msg.includes('wrong-password')) {
      return 'Incorrect email or password. Please try again.';
    }
    if (msg.includes('email-already-in-use')) {
      return 'An account with this email already exists. Try signing in instead.';
    }
    if (msg.includes('user-not-found')) {
      return 'No account found with that email address.';
    }
    return msg;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#071122]">
      {/* Clean 3-Zone Top Bar */}
      <header className="flex items-center justify-between gap-6 px-4 sm:px-8 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A192F]">
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <img src="/Wall/icon.svg" alt="EE Freedom Wall logo" className="w-8 h-8 rounded-lg" />
          <span className="font-display text-lg font-extrabold tracking-tight text-[#0A192F] dark:text-white">
            EE FREEDOM WALL
          </span>
        </div>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          <button type="button" onClick={() => setLegalView('about')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer whitespace-nowrap">
            About
          </button>
          <button type="button" onClick={() => setLegalView('community-guidelines')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer whitespace-nowrap">
            Guidelines
          </button>
          <button type="button" onClick={() => setLegalView('privacy-policy')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer whitespace-nowrap">
            Privacy Policy
          </button>
        </nav>
        <div className="flex items-center gap-2.5 shrink-0">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Split Hero + Auth Panel */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Visual & Community Showcase */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#0A192F] text-white">
          <div className="relative h-64 sm:h-80 overflow-hidden">
            <img
              src="/Wall/src/assets/images/ee_hero_campus_1797082167289.jpg"
              alt="Electrical Engineering laboratory and student lounge"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A192F] via-[#0A192F]/45 to-transparent" />
            <div className="absolute bottom-5 left-6 right-6">
              <p className="text-xs font-semibold tracking-wide text-amber-400">
                ELECTRICAL ENGINEERING STUDENT COMMUNITY
              </p>
              <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight text-white [text-wrap:balance]">
                WELCOME TO EE FREEDOM WALL
              </h1>
              <p className="mt-2 text-base font-medium text-amber-300">
                &ldquo;Your voice. Your thoughts. Your freedom.&rdquo;
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-3 gap-5 border-t border-white/10">
            <div>
              <Zap className="w-5 h-5 text-amber-400 mb-2" />
              <h3 className="text-sm font-bold text-white">Animated Identity</h3>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Choose from 50 unique animated EE avatars or upload your own portrait.
              </p>
            </div>
            <div>
              <Shield className="w-5 h-5 text-amber-400 mb-2" />
              <h3 className="text-sm font-bold text-white">No Anonymous Trolling</h3>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Every post and comment carries a verified public username while keeping your real name private.
              </p>
            </div>
            <div>
              <CheckCircle2 className="w-5 h-5 text-amber-400 mb-2" />
              <h3 className="text-sm font-bold text-white">12 Campus Channels</h3>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Confessions, Engineering Problems, Academic Rants, Appreciation, and Department Notices.
              </p>
            </div>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="lg:col-span-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 flex flex-col justify-center space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {mode === 'welcome' && 'Join the EE Wall'}
              {mode === 'signin' && 'Sign In to Your Account'}
              {mode === 'signup' && 'Create Student Account'}
              {mode === 'forgot' && 'Reset Password'}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {mode === 'welcome' && 'Authenticate to access the Freedom Wall, react, and publish with your public username.'}
              {mode === 'signin' && 'Welcome back! Enter your registered email and password.'}
              {mode === 'signup' && 'Register with your email to start your 5-step EE profile setup.'}
              {mode === 'forgot' && 'Enter your email address to receive a password reset link.'}
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          {infoMsg && (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300">
              {infoMsg}
            </div>
          )}

          {mode === 'welcome' ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-3 rounded-xl bg-[#0A192F] dark:bg-amber-400 px-5 py-3.5 text-sm font-semibold text-white dark:text-slate-950 hover:opacity-90 transition cursor-pointer"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="currentColor" d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z" />
                </svg>
                1. Continue with Google
              </button>

              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode('signin');
                }}
                className="w-full inline-flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-3.5 text-sm font-semibold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                <span>2. Sign In with Email</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode('signup');
                }}
                className="w-full inline-flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-5 py-3.5 text-sm font-semibold text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                <span>3. Create an Account</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          ) : (
            <form onSubmit={handleEmailAuth} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Gmail / Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@gmail.com"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              {mode !== 'forgot' && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Password
                    </label>
                    {mode === 'signin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setError('');
                          setInfoMsg('');
                          setMode('forgot');
                        }}
                        className="text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 pr-10 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'signup' && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A192F] dark:bg-amber-400 px-5 py-3 text-sm font-semibold text-white dark:text-slate-950 hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                {loading
                  ? 'Please wait...'
                  : mode === 'signin'
                    ? 'Sign In'
                    : mode === 'signup'
                      ? 'Create Account'
                      : 'Send Reset Link'}
              </button>

              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white dark:bg-slate-900 px-2 text-slate-400">or</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Continue with Google
              </button>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setInfoMsg('');
                    setMode('welcome');
                  }}
                  className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  Back to Welcome
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setInfoMsg('');
                    setMode(mode === 'signin' ? 'signup' : 'signin');
                  }}
                  className="font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  {mode === 'signin' ? 'Need an account? Sign Up' : 'Already registered? Sign In'}
                </button>
              </div>
            </form>
          )}

          <p className="text-[11px] text-slate-400 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
            By continuing, you agree to our{' '}
            <button type="button" onClick={() => setLegalView('privacy-policy')} className="underline hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer">
              Privacy Policy
            </button>{' '}
            and{' '}
            <button type="button" onClick={() => setLegalView('community-guidelines')} className="underline hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer">
              Community Guidelines
            </button>
            .
          </p>
        </div>
      </main>
    </div>
  );
};
