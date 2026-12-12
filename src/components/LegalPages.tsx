import React from 'react';
import { ArrowLeft, BookOpen, Lock, ShieldCheck, Zap } from 'lucide-react';
import communityWallImg from '../assets/images/ee_community_wall_1797082168251.jpg';

interface LegalPageProps {
  page: 'privacy-policy' | 'community-guidelines' | 'about';
  onBack?: () => void;
}

export const LegalPages: React.FC<LegalPageProps> = ({ page, onBack }) => {
  return (
    <div className="max-w-3xl mx-auto py-6 px-4 space-y-6">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
      )}

      {page === 'privacy-policy' && (
        <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0A192F] text-amber-400 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Privacy Policy</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Aligned with the Philippine Data Privacy Act of 2012 (Republic Act No. 10173)
              </p>
            </div>
          </div>

          <section className="space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">1. Personal Information We Collect</h2>
            <p>
              <strong>Public Information:</strong> Your chosen public username (e.g., <code>@voltageboy</code>), selected or uploaded animated avatar, optional biography, public posts, comments, and community reactions. This information is displayed publicly across EE FREEDOM WALL to ensure accountable student discourse.
            </p>
            <p>
              <strong>Private Information:</strong> Your registered email address, first name, optional middle name, last name, unique account ID, and moderation/security records. Private data is isolated in restricted database collections and is never displayed on public posts, comments, or public profiles.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">2. Purpose of Collection</h2>
            <p>
              We collect private identity records strictly to verify authentic student accounts, prevent anonymous harassment or spam, enforce community safety guidelines, and enable authorized administrative moderation.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">3. Access Control & Retention</h2>
            <p>
              Only you and explicitly authorized platform Administrators can access your private registration records. All administrative access is protected by role-based security rules and logged in an immutable audit trail. Account records are retained while your account remains active and purged upon verified deletion request, subject to safety and academic moderation log retention requirements.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">4. Your Rights as a Data Subject</h2>
            <p>
              Under RA 10173, you have the right to be informed, to access and update your personal details via Profile Settings, to change your public username or avatar, and to request account deletion at any time.
            </p>
          </section>
        </article>
      )}

      {page === 'community-guidelines' && (
        <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0A192F] text-amber-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Community Guidelines</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Standards for respectful and accountable Electrical Engineering student expression
              </p>
            </div>
          </div>

          <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed list-disc list-inside">
            <li><strong>Accountable Public Identity:</strong> EE FREEDOM WALL is not an anonymous posting platform. Every post and comment automatically displays your registered public username and animated avatar.</li>
            <li><strong>No Harassment, Bullying, or Threats:</strong> Targeted attacks, cyberbullying, hate speech, or threats of violence result in immediate post removal and account suspension.</li>
            <li><strong>Protect Personal Privacy:</strong> Do not publish private phone numbers, email addresses, home addresses, or private photos of classmates or faculty without consent.</li>
            <li><strong>Keep Academic Integrity:</strong> Sharing study tips, circuit explanations, and lab experiences is encouraged; leaking live exam keys or cheating materials is prohibited.</li>
            <li><strong>Respectful Campus Feedback:</strong> Share constructive critiques in Campus Issues or Academic Rants without defamatory statements.</li>
          </ul>
        </article>
      )}

      {page === 'about' && (
        <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
            <img
              src={communityWallImg}
              alt="Electrical Engineering students collaborating in studio"
              referrerPolicy="no-referrer"
              className="w-full h-56 object-cover"
            />
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0A192F] text-amber-400 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">About EE FREEDOM WALL</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Your Voice. Your Thoughts. Your Freedom.
              </p>
            </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            EE FREEDOM WALL is a dedicated social community built specifically for Electrical Engineering students to share campus stories, confessions, academic rants, engineering questions, appreciation messages, and department announcements in a vibrant, accountable environment.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <BookOpen className="w-5 h-5 text-amber-500 mb-2" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">12 EE Categories</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                From Engineering Problems and EE Life to Crush Confessions and Appreciation Wall.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <Zap className="w-5 h-5 text-amber-500 mb-2" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">50 Animated Avatars</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Expressive animated character identities plus custom cropped photo uploads.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <ShieldCheck className="w-5 h-5 text-amber-500 mb-2" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Verified & Moderated</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                No anonymous trolling—every voice carries a verified public student identity.
              </p>
            </div>
          </div>
        </article>
      )}
    </div>
  );
};
