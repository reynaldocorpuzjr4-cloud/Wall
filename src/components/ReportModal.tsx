import React, { useState } from 'react';
import { Flag, X } from 'lucide-react';
import { submitReport } from '../lib/firestoreService.ts';
import { VALIDATION, type PublicProfile, type Report } from '../types/index.ts';

interface ReportModalProps {
  target: {
    type: 'post' | 'comment';
    id: string;
    postId: string;
    reportedUserId: string;
    reportedUsername: string;
  };
  reporter: PublicProfile;
  onClose: () => void;
  onSubmitted: () => void;
}

const REASONS: { value: Report['reason']; label: string }[] = [
  { value: 'harassment', label: 'Bullying or Harassment' },
  { value: 'hate_speech', label: 'Hate Speech or Discrimination' },
  { value: 'threat', label: 'Threat or Safety Risk' },
  { value: 'pii_leak', label: 'Exposes Private Personal Information' },
  { value: 'spam', label: 'Spam or Duplicate Flooding' },
  { value: 'inappropriate', label: 'Inappropriate Content' },
  { value: 'other', label: 'Other Policy Violation' },
];

export const ReportModal: React.FC<ReportModalProps> = ({
  target,
  reporter,
  onClose,
  onSubmitted,
}) => {
  const [reason, setReason] = useState<Report['reason']>('harassment');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitReport({
        targetType: target.type,
        targetId: target.id,
        postId: target.postId,
        reportedUserId: target.reportedUserId,
        reportedUsername: target.reportedUsername,
        reporter,
        reason,
        details,
      });
      onSubmitted();
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flag className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Report {target.type === 'post' ? 'Post' : 'Comment'} by @{target.reportedUsername}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Reason</span>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value as Report['reason'])}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
          >
            {REASONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Additional Context (Optional)
          </span>
          <textarea
            rows={3}
            maxLength={VALIDATION.REPORT_DETAILS_MAX}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Describe what happened so moderators can review accurately..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-white"
          />
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-[#0A192F] dark:bg-amber-400 px-4 py-2 text-xs font-bold text-white dark:text-slate-950 cursor-pointer"
          >
            {submitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </div>
      </form>
    </div>
  );
};
