import React, { useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, Eye, ImagePlus, Send, ShieldCheck, X } from 'lucide-react';
import { createPost } from '../lib/firestoreService.ts';
import { evaluateContentSafety } from '../lib/safety.ts';
import { VALIDATION, type Category, type Post, type PublicProfile, type SystemSettings } from '../types/index.ts';
import { AvatarRenderer } from './AvatarRenderer.tsx';

interface CreatePostViewProps {
  profile: PublicProfile;
  categories: Category[];
  settings: SystemSettings;
  recentUserPosts: Post[];
  initialCategoryId?: string;
  onCreated: (post: Post) => void;
  onCancel: () => void;
}

export const CreatePostView: React.FC<CreatePostViewProps> = ({
  profile,
  categories,
  settings,
  recentUserPosts,
  initialCategoryId,
  onCreated,
  onCancel,
}) => {
  const [categoryId, setCategoryId] = useState(
    initialCategoryId || categories[0]?.id || 'ee_life',
  );
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [showPreview, setShowPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fileRef = useRef<HTMLInputElement | null>(null);
  const selectedCategory = categories.find((c) => c.id === categoryId) || categories[0];

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, WEBP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 960;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);

        let compressed = canvas.toDataURL('image/webp', 0.8);
        const maxChars = (settings.maxImageSizeKb || 350) * 1370;
        if (compressed.length > maxChars) {
          compressed = canvas.toDataURL('image/jpeg', 0.68);
        }
        if (compressed.length > 480000) {
          setError('Image is too large even after compression. Please pick a smaller image.');
          return;
        }
        setImageUrl(compressed);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!settings.postingEnabled) {
      setError('Posting is temporarily disabled by the administrator.');
      return;
    }

    if (profile.accountStatus === 'suspended') {
      setError('Your account is currently suspended from publishing posts.');
      return;
    }

    const safety = evaluateContentSafety(content, settings, recentUserPosts);
    if (!safety.allowed) {
      setError(safety.reason || 'Content failed safety check.');
      return;
    }

    setSubmitting(true);
    try {
      const post = await createPost({
        profile,
        category: selectedCategory,
        content: safety.cleanedText,
        imageUrl: imageUrl || undefined,
        requireApproval: settings.requirePostApproval,
      });
      onCreated(post);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to publish post.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Wall
        </button>
        <button
          type="button"
          onClick={() => setShowPreview((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <Eye className="w-4 h-4" />
          {showPreview ? 'Edit Post' : 'Preview Post'}
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <AvatarRenderer
              avatarType={profile.avatarType}
              avatarId={profile.avatarId}
              customAvatarUrl={profile.customAvatarUrl}
              customAvatarEffect={profile.customAvatarEffect}
              size="md"
            />
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                @{profile.username}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Publishing publicly with your animated EE identity
              </div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4" /> Public Identity Verified
          </span>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {showPreview ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-3">
            <div className="flex items-center gap-3">
              <AvatarRenderer
                avatarType={profile.avatarType}
                avatarId={profile.avatarId}
                customAvatarUrl={profile.customAvatarUrl}
                customAvatarEffect={profile.customAvatarEffect}
                size="md"
              />
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">@{profile.username}</div>
                <div className="text-xs text-slate-500">
                  EE Student · Just now · {selectedCategory?.name}
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-800 dark:text-slate-100 whitespace-pre-wrap">
              {content || 'Your thoughts will appear here...'}
            </p>
            {imageUrl && (
              <img src={imageUrl} alt="Preview" className="rounded-xl max-h-72 object-cover" />
            )}
          </div>
        ) : (
          <>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Category
              </span>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {selectedCategory?.description && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedCategory.description}
                </p>
              )}
            </label>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Share Your Thoughts
                </label>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  {content.length} / {VALIDATION.POST_MAX}
                </span>
              </div>
              <textarea
                rows={6}
                required
                maxLength={VALIDATION.POST_MAX}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write a confession, engineering question, campus story, appreciation message, or academic rant..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            {imageUrl && (
              <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                <img src={imageUrl} alt="Attached preview" className="w-full max-h-72 object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black cursor-pointer"
                  aria-label="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImagePick}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4" />
                  Attach Image (Optional)
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting || !content.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A192F] dark:bg-amber-400 px-6 py-2.5 text-sm font-bold text-white dark:text-slate-950 hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting
                  ? 'Publishing...'
                  : settings.requirePostApproval
                    ? 'Submit for Approval'
                    : 'Publish to Wall'}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
};
