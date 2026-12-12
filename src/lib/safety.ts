import type { Category, Post, SystemSettings } from '../types/index.ts';
import { APP_DEFAULT_RELEASE_NOTES, APP_VERSION } from './version.ts';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'confessions', name: 'Confessions', slug: 'confessions', description: 'Honest thoughts and campus confessions shared with your public EE identity.', sortOrder: 1, isActive: true },
  { id: 'crush_confessions', name: 'Crush Confessions', slug: 'crush-confessions', description: 'Lab partner admirations and subtle sparks across the EE halls.', sortOrder: 2, isActive: true },
  { id: 'love_relationships', name: 'Love and Relationships', slug: 'love-relationships', description: 'Stories about balancing circuits, midterms, and relationships.', sortOrder: 3, isActive: true },
  { id: 'ee_life', name: 'EE Life', slug: 'ee-life', description: 'Daily student life, late-night lab sessions, and survival tips.', sortOrder: 4, isActive: true },
  { id: 'academic_rants', name: 'Academic Rants', slug: 'academic-rants', description: 'Vent respectfully about exams, problem sets, and tough subjects.', sortOrder: 5, isActive: true },
  { id: 'engineering_problems', name: 'Engineering Problems', slug: 'engineering-problems', description: 'Circuit analysis, power systems, MATLAB, and lab troubleshooting.', sortOrder: 6, isActive: true },
  { id: 'appreciation_wall', name: 'Appreciation Wall', slug: 'appreciation-wall', description: 'Shoutouts to helpful classmates, lab assistants, and professors.', sortOrder: 7, isActive: true },
  { id: 'questions_advice', name: 'Questions and Advice', slug: 'questions-advice', description: 'Ask seniors about electives, internships, board prep, and study gear.', sortOrder: 8, isActive: true },
  { id: 'funny_moments', name: 'Funny Moments', slug: 'funny-moments', description: 'Popped capacitors, breadboard chaos, and hilarious lab stories.', sortOrder: 9, isActive: true },
  { id: 'random_thoughts', name: 'Random Thoughts', slug: 'random-thoughts', description: 'Shower thoughts between Laplace transforms and coffee refills.', sortOrder: 10, isActive: true },
  { id: 'campus_issues', name: 'Campus Issues', slug: 'campus-issues', description: 'Constructive feedback on lab equipment, rooms, and student facilities.', sortOrder: 11, isActive: true },
  { id: 'open_messages', name: 'Open Messages', slug: 'open-messages', description: 'Public open letters to peers or departments (published with your verified identity).', sortOrder: 12, isActive: true },
];

export const DEFAULT_SYSTEM_SETTINGS: SystemSettings = {
  postingEnabled: true,
  requirePostApproval: false,
  maintenanceMode: false,
  maintenanceMessage: 'EE FREEDOM WALL is undergoing scheduled maintenance. Please check back shortly.',
  profanityFilterEnabled: true,
  spamDetectionEnabled: true,
  maxImageSizeKb: 350,
  blockedKeywords: [],
  latestAppVersion: APP_VERSION,
  releaseNotes: APP_DEFAULT_RELEASE_NOTES,
  updatedBy: 'system',
};

const PROFANITY_LIST = [
  'fuck', 'shit', 'bitch', 'asshole', 'bastard', 'dickhead', 'motherfucker',
  'putangina', 'gago', 'tarantado', 'ulol', 'bobo', 'tanga',
];

const THREAT_HARASSMENT_PATTERNS = [
  /\b(kill yourself|kys|i will kill|bomb threat|shoot up|stab you|doxx)\b/i,
  /\b(die in a fire|end your life)\b/i,
];

const PII_PATTERNS = [
  /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/, // Email exposure
  /\b(?:\+63|0)9\d{9}\b/, // PH mobile numbers
  /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/, // Phone numbers
];

export interface SafetyCheckResult {
  allowed: boolean;
  reason?: string;
  cleanedText: string;
  flags: string[];
}

export function evaluateContentSafety(
  rawText: string,
  settings: SystemSettings,
  recentUserPosts: Post[] = [],
): SafetyCheckResult {
  const text = rawText.trim();
  const flags: string[] = [];

  if (!text) {
    return { allowed: false, reason: 'Content cannot be empty.', cleanedText: text, flags };
  }

  // 1. Threat / Harassment detection (always enforced)
  for (const pat of THREAT_HARASSMENT_PATTERNS) {
    if (pat.test(text)) {
      return {
        allowed: false,
        reason: 'Your message was blocked by community safety protections due to threatening or harassing language.',
        cleanedText: text,
        flags: ['threat_harassment'],
      };
    }
  }

  // 2. Personal Information Protection (PII leak prevention)
  for (const pat of PII_PATTERNS) {
    if (pat.test(text)) {
      return {
        allowed: false,
        reason: 'Please remove personal email addresses or phone numbers before posting to protect student privacy.',
        cleanedText: text,
        flags: ['pii_protection'],
      };
    }
  }

  // 3. Spam & Duplicate Detection
  if (settings.spamDetectionEnabled) {
    const urlMatches = text.match(/https?:\/\/\S+/gi) || [];
    if (urlMatches.length > 3) {
      return {
        allowed: false,
        reason: 'Too many external links detected. Please keep posts concise and relevant to the community.',
        cleanedText: text,
        flags: ['spam_links'],
      };
    }

    if (/(.)\1{9,}/.test(text)) {
      return {
        allowed: false,
        reason: 'Excessive repeated characters detected.',
        cleanedText: text,
        flags: ['spam_repetition'],
      };
    }

    const normalizedNew = text.toLowerCase().replace(/\s+/g, ' ');
    const duplicate = recentUserPosts.some(
      (p) => p.content.trim().toLowerCase().replace(/\s+/g, ' ') === normalizedNew,
    );
    if (duplicate) {
      return {
        allowed: false,
        reason: 'Duplicate post detected. You already published this exact message recently.',
        cleanedText: text,
        flags: ['duplicate_post'],
      };
    }
  }

  // 4. Custom Blocked Keywords
  if (settings.blockedKeywords && settings.blockedKeywords.length > 0) {
    const lower = text.toLowerCase();
    const matched = settings.blockedKeywords.find((kw) => kw.trim() && lower.includes(kw.trim().toLowerCase()));
    if (matched) {
      return {
        allowed: false,
        reason: `Your post contains a restricted community keyword ("${matched}").`,
        cleanedText: text,
        flags: ['blocked_keyword'],
      };
    }
  }

  // 5. Profanity Filtering (masks profanity cleanly or blocks severe abuse)
  let cleanedText = text;
  if (settings.profanityFilterEnabled) {
    for (const word of PROFANITY_LIST) {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      if (regex.test(cleanedText)) {
        flags.push('profanity_filtered');
        cleanedText = cleanedText.replace(regex, (m) => m[0] + '*'.repeat(Math.max(1, m.length - 1)));
      }
    }
  }

  return {
    allowed: true,
    cleanedText,
    flags,
  };
}

export function formatRelativeTime(input: Date | { toDate?: () => Date; seconds?: number } | undefined): string {
  if (!input) return 'Just now';
  let date: Date;
  if (input instanceof Date) {
    date = input;
  } else if (typeof input.toDate === 'function') {
    date = input.toDate();
  } else if (typeof input.seconds === 'number') {
    date = new Date(input.seconds * 1000);
  } else {
    date = new Date();
  }

  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatExactDate(input: Date | { toDate?: () => Date; seconds?: number } | undefined): string {
  if (!input) return '';
  let date: Date;
  if (input instanceof Date) {
    date = input;
  } else if (typeof input.toDate === 'function') {
    date = input.toDate();
  } else if (typeof input.seconds === 'number') {
    date = new Date(input.seconds * 1000);
  } else {
    date = new Date();
  }
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
