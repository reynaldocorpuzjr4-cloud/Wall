import React, { useEffect, useRef, useState } from 'react';
import { Check, ImagePlus, Move, RotateCcw, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import type { CustomAvatarEffect } from '../types/index.ts';

interface CustomAvatarUploaderProps {
  initialImageUrl?: string;
  initialEffect?: CustomAvatarEffect;
  onSaveCustomAvatar: (dataUrl: string, effect: CustomAvatarEffect) => void;
  saving?: boolean;
}

const EFFECT_OPTIONS: { id: CustomAvatarEffect; label: string; desc: string }[] = [
  { id: 'none', label: 'Standard Photo', desc: 'Clean static circular portrait' },
  { id: 'circuit-pulse', label: 'Electric Pulse Ring', desc: 'Animated high-voltage yellow ring' },
  { id: 'volt-glow', label: 'Volt Aura Glow', desc: 'Ambient cyan-electric halo' },
  { id: 'cyber-scan', label: 'Animated Motion', desc: 'Gentle idle motion & highlight frame' },
];

export const CustomAvatarUploader: React.FC<CustomAvatarUploaderProps> = ({
  initialImageUrl,
  initialEffect = 'circuit-pulse',
  onSaveCustomAvatar,
  saving = false,
}) => {
  const [sourceImage, setSourceImage] = useState<HTMLImageElement | null>(null);
  const [rawPreview, setRawPreview] = useState<string>(initialImageUrl || '');
  const [zoom, setZoom] = useState<number>(1.1);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [effect, setEffect] = useState<CustomAvatarEffect>(initialEffect);
  const [aiEnhanceConsent, setAiEnhanceConsent] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!sourceImage || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 256;
    canvas.width = size;
    canvas.height = size;
    ctx.clearRect(0, 0, size, size);

    ctx.save();
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.clip();

    const baseScale = Math.max(size / sourceImage.width, size / sourceImage.height);
    const drawW = sourceImage.width * baseScale * zoom;
    const drawH = sourceImage.height * baseScale * zoom;
    const dx = (size - drawW) / 2 + offsetX;
    const dy = (size - drawH) / 2 + offsetY;

    if (aiEnhanceConsent) {
      ctx.filter = 'contrast(1.12) saturate(1.18) brightness(1.04)';
    } else {
      ctx.filter = 'none';
    }

    ctx.drawImage(sourceImage, dx, dy, drawW, drawH);
    ctx.restore();
  }, [sourceImage, zoom, offsetX, offsetY, aiEnhanceConsent]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    setSavedNotice(false);
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      setError('Unsupported file format. Please upload JPG, JPEG, PNG, WEBP, or GIF.');
      return;
    }

    if (file.size > 6 * 1024 * 1024) {
      setError('File size must be under 6 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setRawPreview(result);

      // Preserve animated GIFs directly if user uploads an animated GIF
      if (file.type === 'image/gif' && result.length < 380000) {
        setSourceImage(null);
        return;
      }

      const img = new Image();
      img.onload = () => {
        setSourceImage(img);
        setZoom(1.05);
        setOffsetX(0);
        setOffsetY(0);
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  const handleApplyAvatar = () => {
    setError('');
    if (!sourceImage && !rawPreview) {
      setError('Please upload an image first.');
      return;
    }

    let outputDataUrl = rawPreview;
    if (sourceImage && canvasRef.current) {
      outputDataUrl = canvasRef.current.toDataURL('image/webp', 0.85);
      if (outputDataUrl.length > 380000) {
        outputDataUrl = canvasRef.current.toDataURL('image/jpeg', 0.8);
      }
    }

    onSaveCustomAvatar(outputDataUrl, effect);
    setSavedNotice(true);
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            UPLOAD YOUR OWN AVATAR
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Supports JPG, JPEG, PNG, WEBP, and GIF. Crop, zoom, and position your portrait below.
          </p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 transition cursor-pointer whitespace-nowrap shrink-0"
        >
          <ImagePlus className="w-4 h-4" />
          Choose Image File
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/40 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {(sourceImage || rawPreview) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          {/* Preview Canvas */}
          <div className="flex flex-col items-center gap-3">
            <div
              className={`relative w-44 h-44 rounded-full overflow-hidden bg-slate-950 flex items-center justify-center ${
                effect === 'circuit-pulse'
                  ? 'ring-4 ring-amber-400 animate-pulse'
                  : effect === 'volt-glow'
                    ? 'ring-4 ring-sky-400 shadow-lg shadow-sky-500/25'
                    : effect === 'cyber-scan'
                      ? 'ring-4 ring-amber-300 ee-anim-head-bob'
                      : 'ring-2 ring-slate-300 dark:ring-slate-700'
              }`}
            >
              {sourceImage ? (
                <canvas ref={canvasRef} className="w-full h-full object-cover" />
              ) : (
                <img src={rawPreview} alt="Custom avatar preview" className="w-full h-full object-cover" />
              )}
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Live circular profile preview
            </span>
          </div>

          {/* Crop, Zoom, Pan & Animation FX Controls */}
          <div className="space-y-4">
            {sourceImage && (
              <>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <ZoomIn className="w-3.5 h-3.5" /> Zoom ({zoom.toFixed(2)}x)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setZoom(1.05);
                        setOffsetX(0);
                        setOffsetY(0);
                      }}
                      className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <ZoomOut className="w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="range"
                      min="0.7"
                      max="2.5"
                      step="0.05"
                      value={zoom}
                      onChange={(e) => setZoom(parseFloat(e.target.value))}
                      className="w-full accent-amber-400"
                    />
                    <ZoomIn className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <Move className="w-3 h-3" /> Horizontal
                    </span>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      step="2"
                      value={offsetX}
                      onChange={(e) => setOffsetX(parseInt(e.target.value, 10))}
                      className="w-full accent-amber-400"
                    />
                  </label>
                  <label className="space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <Move className="w-3 h-3" /> Vertical
                    </span>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      step="2"
                      value={offsetY}
                      onChange={(e) => setOffsetY(parseInt(e.target.value, 10))}
                      className="w-full accent-amber-400"
                    />
                  </label>
                </div>
              </>
            )}

            {/* Animated Avatar Frame Effect */}
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Avatar Animation Style
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {EFFECT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setEffect(opt.id)}
                    className={`rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                      effect === opt.id
                        ? 'border-amber-400 bg-amber-50/70 dark:bg-amber-400/10'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">{opt.label}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={aiEnhanceConsent}
                onChange={(e) => setAiEnhanceConsent(e.target.checked)}
                className="mt-0.5 rounded accent-amber-400"
              />
              <span>
                <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-white">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Apply stylized color & motion enhancement
                </span>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  Optional portrait vibrancy boost with your permission.
                </span>
              </span>
            </label>

            <button
              type="button"
              disabled={saving}
              onClick={handleApplyAvatar}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A192F] dark:bg-amber-400 px-4 py-2.5 text-sm font-semibold text-white dark:text-slate-950 hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
            >
              <Check className="w-4 h-4" />
              {saving ? 'Saving Custom Avatar...' : savedNotice ? 'Custom Avatar Applied' : 'Save Custom Avatar'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
