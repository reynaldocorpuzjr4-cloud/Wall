import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Moon,
  Shield,
  Sun,
  Zap,
} from 'lucide-react';
import {
  auth,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from '../lib/firebase.ts';
import heroCampusImg from '../assets/images/ee_hero_campus_1797082167289.jpg';
import { LegalPages } from './LegalPages.tsx';
import { PWAInstallButton } from './PWAInstallButton.tsx';

type AuthMode = 'welcome' | 'signin' | 'signup' | 'forgot';

interface AuthScreenProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  darkMode,
  onToggleDarkMode,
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
        await createUserWithEmailAndPassword(auth, email.trim(), password);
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
    const code = (err as { code?: string })?.code || '';
    const msg = err instanceof Error ? err.message : String(err);
    if (code === 'auth/operation-not-allowed' || msg.includes('operation-not-allowed')) {
      return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method → Email/Password → Enable). Please enable it first.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || msg.includes('invalid-credential') || msg.includes('wrong-password')) {
      return 'Incorrect email or password. Please try again.';
    }
    if (code === 'auth/email-already-in-use' || msg.includes('email-already-in-use')) {
      return 'An account with this email already exists. Try signing in instead.';
    }
    if (code === 'auth/user-not-found' || msg.includes('user-not-found')) {
      return 'No account found with that email address.';
    }
    if (code === 'auth/invalid-email' || msg.includes('invalid-email')) {
      return 'Please enter a valid email address.';
    }
    return msg;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#071122]">
      {/* Clean 3-Zone Top Bar */}
      <header className="pt-safe flex items-center justify-between gap-3 sm:gap-6 px-3 sm:px-8 py-3 sm:py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A192F]">
        <div className="flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 min-w-0">
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="EE Freedom Wall logo" className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg shrink-0" />
          <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-[#0A192F] dark:text-white truncate">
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
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-stretch">
        {/* Left Visual & Community Showcase (Shown below auth form on phones, left on desktop) */}
        <div className="order-2 lg:order-1 lg:col-span-7 flex flex-col justify-between rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#0A192F] text-white">
          <div className="relative h-52 sm:h-72 lg:h-80 overflow-hidden">
            <img
              src={heroCampusImg}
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
                Every post and comment carries a registered public username while keeping your real name private.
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

        {/* Right Auth Card (First above the fold on mobile phones) */}
        <div className="order-1 lg:order-2 lg:col-span-5 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-8 flex flex-col justify-center space-y-5 sm:space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {mode === 'welcome' && 'Join the EE Wall'}
              {mode === 'signin' && 'Sign In to Your Account'}
              {mode === 'signup' && 'Create Student Account'}
              {mode === 'forgot' && 'Reset Password'}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {mode === 'welcome' && 'Sign in or create an account to access the Freedom Wall, react, and publish with your public username.'}
              {mode === 'signin' && 'Welcome back! Enter your registered email and password.'}
              {mode === 'signup' && 'Create your account with email and password to start your 5-step EE profile setup.'}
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
                onClick={() => {
                  setError('');
                  setInfoMsg('');
                  setMode('signin');
                }}
                className="w-full inline-flex items-center justify-between rounded-xl bg-[#0A192F] dark:bg-amber-400 px-5 py-3.5 text-sm font-semibold text-white dark:text-slate-950 hover:opacity-90 transition cursor-pointer"
              >
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setError('');
                  setInfoMsg('');
                  setMode('signup');
                }}
                className="w-full inline-flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-5 py-3.5 text-sm font-semibold text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                <span>Create an Account</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          ) : (
            <form onSubmit={handleEmailAuth} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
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

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <p className="text-[11px] text-slate-400 leading-relaxed">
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
            <div className="flex md:hidden items-center gap-3 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <button type="button" onClick={() => setLegalView('about')} className="hover:underline cursor-pointer">
                About EE Wall
              </button>
              <span aria-hidden="true">·</span>
              <button type="button" onClick={() => setLegalView('community-guidelines')} className="hover:underline cursor-pointer">
                Guidelines
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
