import { useEffect, useMemo, useState } from 'react';
import { X, Link2, ArrowRight, AlertCircle } from 'lucide-react';
import {
  DEFAULT_ANIMATION_BLOB_URL,
  DATASET_BASE_URL,
  normalizeFbxUrl,
  isProbablyFbxUrl,
} from '../lib/fbxUrl';

interface LoadUrlModalProps {
  open: boolean;
  onClose: () => void;
  onLoadUrl: (rawUrl: string, customTitle?: string, appendToTimeline?: boolean) => void;
  isLoading: boolean;
}

const EXAMPLE_URLS = [
  {
    label: 'Angry Gesture 2 (Seated)',
    url: DEFAULT_ANIMATION_BLOB_URL,
  },
  {
    label: 'Angry Gesture 2 (Y-Bot Mesh)',
    url: `${DATASET_BASE_URL.replace('/resolve/', '/blob/')}/animation_motion_ybot/Angry_Gesture_2.fbx`,
  },
  {
    label: 'Salsa Dancing',
    url: 'https://huggingface.co/datasets/tanish434/Mixamo-Animations-Characters/blob/main/animation_motion/Salsa_Dancing.fbx',
  },
  {
    label: 'Walking',
    url: 'https://huggingface.co/datasets/tanish434/Mixamo-Animations-Characters/blob/main/animation_motion/Walking.fbx',
  },
];

export function LoadUrlModal({
  open,
  onClose,
  onLoadUrl,
  isLoading,
}: LoadUrlModalProps) {
  const [url, setUrl] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setValidationError(null);
    }
  }, [open]);

  const preview = useMemo(() => {
    if (!url.trim()) return null;
    return normalizeFbxUrl(url);
  }, [url]);

  if (!open) return null;

  const triggerSubmit = (appendToTimeline: boolean) => {
    const trimmed = url.trim();
    if (!trimmed) {
      setValidationError('Enter an HTTPS URL pointing to a Mixamo .fbx file.');
      return;
    }
    if (!isProbablyFbxUrl(trimmed)) {
      setValidationError('Please enter a valid URL starting with https://');
      return;
    }
    if (!trimmed.toLowerCase().startsWith('https://')) {
      setValidationError('Only HTTPS URLs are supported for remote FBX files.');
      return;
    }
    setValidationError(null);
    onLoadUrl(trimmed, customTitle.trim() || undefined, appendToTimeline);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerSubmit(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="load-url-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-xl bg-[#181c23] border border-white/[0.1] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.07]">
          <div className="flex items-center gap-2.5">
            <Link2 className="w-4 h-4 text-amber-400" />
            <h2 id="load-url-title" className="text-sm font-semibold text-[#edf0f5]">
              Load FBX by URL
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 text-[#8c95a5] hover:text-white hover:bg-white/[0.06] rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="fbx-url-input"
              className="block text-xs font-medium text-[#b9c1cf]"
            >
              FBX File URL
            </label>
            <input
              id="fbx-url-input"
              type="url"
              autoFocus
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="https://huggingface.co/datasets/.../Angry_Gesture_2.fbx"
              className="w-full h-10 px-3 rounded-lg bg-[#0f1116] border border-white/[0.1] text-xs font-mono text-[#e8ebf1] placeholder:text-[#5c6575] focus:outline-none focus:border-amber-500/70 transition-colors"
            />
            <p className="text-[11px] text-[#7c8596]">
              HuggingFace, GitHub <span className="font-mono">/blob/</span> links, and Dropbox share URLs are converted automatically.
            </p>
          </div>

          {preview?.transformed && (
            <div className="p-3 rounded-lg bg-[#11151b] border border-white/[0.07] space-y-1">
              <p className="text-[11px] font-medium text-amber-400">
                {preview.transformReason}
              </p>
              <p className="text-[11px] font-mono text-[#9aa3b2] break-all leading-relaxed">
                {preview.resolvedUrl}
              </p>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="fbx-title-input"
              className="block text-xs font-medium text-[#b9c1cf]"
            >
              Display Label (optional)
            </label>
            <input
              id="fbx-title-input"
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder={preview?.filename || 'e.g. Angry Gesture 2'}
              className="w-full h-9 px-3 rounded-lg bg-[#0f1116] border border-white/[0.1] text-xs text-[#e8ebf1] placeholder:text-[#5c6575] focus:outline-none focus:border-amber-500/70 transition-colors"
            />
          </div>

          {validationError && (
            <div className="flex items-start gap-2 text-xs text-red-300 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{validationError}</span>
            </div>
          )}

          <div className="space-y-2 pt-1">
            <p className="text-[11px] font-medium text-[#80899a]">Quick examples</p>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLE_URLS.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  onClick={() => {
                    setUrl(ex.url);
                    setValidationError(null);
                  }}
                  className="px-2.5 py-1.5 text-xs text-[#c7cdd8] hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium text-[#b5bdcb] hover:text-white hover:bg-white/[0.06] rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => triggerSubmit(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#e8ebf1] bg-white/[0.08] hover:bg-white/[0.14] disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Add to Timeline
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#111317] bg-amber-500 hover:bg-amber-400 disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Load on Stage
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
