import React from 'react';
import {
  ArrowUpCircle,
  BellRing,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import { formatRelativeTime } from '../lib/safety.ts';

interface UpdateBannerProps {
  visible: boolean;
  latestVersion: string;
  releaseNotes?: string;
  isSwUpdateReady: boolean;
  updating: boolean;
  onApplyUpdate: () => void;
  onDismiss: () => void;
}

export const UpdateNotificationBanner: React.FC<UpdateBannerProps> = ({
  visible,
  latestVersion,
  releaseNotes,
  isSwUpdateReady,
  updating,
  onApplyUpdate,
  onDismiss,
}) => {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-amber-300/80 dark:border-amber-500/40 bg-gradient-to-r from-[#0A192F] via-[#13294B] to-[#0A192F] text-white"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
            <ArrowUpCircle className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-extrabold tracking-tight text-amber-300">
                New Update Version Available · v{latestVersion}
              </span>
              {isSwUpdateReady && (
                <span className="rounded-md bg-emerald-400/20 border border-emerald-400/40 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                  Ready to Install
                </span>
              )}
            </div>
            {releaseNotes && (
              <p className="text-[11px] text-slate-200 line-clamp-2 sm:line-clamp-1">
                {releaseNotes}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          <button
            type="button"
            disabled={updating}
            onClick={onApplyUpdate}
            className="min-h-[34px] inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300 disabled:opacity-60 transition cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${updating ? 'animate-spin' : ''}`} />
            {updating ? 'Updating...' : 'Update Now'}
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-xl border border-white/15 text-slate-300 hover:bg-white/10 transition cursor-pointer"
            aria-label="Dismiss update banner"
            title="Remind me later"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

interface AppUpdateSectionProps {
  currentVersion: string;
  latestVersion: string;
  releaseNotes?: string;
  updatePublishedAt?: string;
  hasUpdate: boolean;
  isSwUpdateReady: boolean;
  checking: boolean;
  updating: boolean;
  lastCheckedLabel?: string;
  compact?: boolean;
  onCheckUpdates: () => void;
  onApplyUpdate: () => void;
  onEnablePushAlerts?: () => void;
  pushPermission?: NotificationPermission | 'unsupported';
}

export const AppUpdateSection: React.FC<AppUpdateSectionProps> = ({
  currentVersion,
  latestVersion,
  releaseNotes,
  updatePublishedAt,
  hasUpdate,
  isSwUpdateReady,
  checking,
  updating,
  lastCheckedLabel,
  compact = false,
  onCheckUpdates,
  onApplyUpdate,
  onEnablePushAlerts,
  pushPermission = 'unsupported',
}) => {
  const publishedDate = updatePublishedAt ? new Date(updatePublishedAt) : undefined;

  return (
    <section
      className={`rounded-2xl border transition-colors ${
        hasUpdate
          ? 'border-amber-300 dark:border-amber-500/50 bg-amber-50/70 dark:bg-amber-400/10'
          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
      } ${compact ? 'p-4 space-y-3' : 'p-5 sm:p-6 space-y-4'}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
              hasUpdate
                ? 'bg-amber-400 text-slate-950'
                : 'bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {hasUpdate ? (
              <Sparkles className="w-4 h-4" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
              {hasUpdate ? 'New Update Version Available' : 'App Version & Updates'}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              Current v{currentVersion}
              {hasUpdate ? ` → Latest v${latestVersion}` : ' · Up to date'}
            </p>
          </div>
        </div>

        <span
          className={`rounded-lg px-2 py-0.5 text-[10px] font-bold whitespace-nowrap shrink-0 ${
            hasUpdate
              ? 'bg-amber-400 text-slate-950'
              : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
          }`}
        >
          {hasUpdate ? (isSwUpdateReady ? 'Ready' : 'New Version') : `v${currentVersion}`}
        </span>
      </div>

      {releaseNotes && (
        <div className="rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 px-3 py-2.5 text-xs text-slate-700 dark:text-slate-300 space-y-1">
          <div className="font-semibold text-[11px] text-slate-500 dark:text-slate-400">
            What&apos;s New in v{latestVersion}
            {publishedDate && !Number.isNaN(publishedDate.getTime())
              ? ` · ${formatRelativeTime(publishedDate)}`
              : ''}
          </div>
          <p className="leading-relaxed break-words">{releaseNotes}</p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {hasUpdate && (
          <button
            type="button"
            disabled={updating}
            onClick={onApplyUpdate}
            className="min-h-[38px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0A192F] dark:bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-white dark:text-slate-950 hover:opacity-90 disabled:opacity-60 transition cursor-pointer whitespace-nowrap"
          >
            <ArrowUpCircle className={`w-3.5 h-3.5 ${updating ? 'animate-spin' : ''}`} />
            {updating ? 'Updating...' : 'Update Now'}
          </button>
        )}

        <button
          type="button"
          disabled={checking}
          onClick={onCheckUpdates}
          className={`min-h-[38px] ${hasUpdate ? '' : 'flex-1'} inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-60 transition cursor-pointer whitespace-nowrap`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
          {checking ? 'Checking...' : 'Check for Updates'}
        </button>

        {pushPermission === 'default' && onEnablePushAlerts && (
          <button
            type="button"
            onClick={onEnablePushAlerts}
            className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-400/10 px-3 py-2 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-400/20 transition cursor-pointer whitespace-nowrap"
          >
            <BellRing className="w-3.5 h-3.5" />
            Notify Me
          </button>
        )}
      </div>

      {lastCheckedLabel && (
        <p className="text-[11px] text-slate-400">
          {lastCheckedLabel}
        </p>
      )}
    </section>
  );
};
