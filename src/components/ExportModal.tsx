import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  X,
  Camera,
  Film,
  Download,
  Copy,
  Check,
  AlertCircle,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import type { MixamoViewportHandle } from './MixamoViewport';

export type ExportTab = 'frame' | 'video';

interface ExportModalProps {
  open: boolean;
  initialTab: ExportTab;
  onClose: () => void;
  viewportRef: RefObject<MixamoViewportHandle | null>;
  timelineDuration: number;
  currentTime: number;
  showGrid: boolean;
  showCameraPath: boolean;
  cameraKeyframeCount: number;
}

type ResolutionId = 'viewport' | '720p' | '1080p' | 'square' | 'vertical';

interface ResolutionPreset {
  id: ResolutionId;
  label: string;
  hint: string;
  width?: number;
  height?: number;
}

const RESOLUTION_PRESETS: ResolutionPreset[] = [
  { id: 'viewport', label: 'Match Viewport', hint: 'Current stage' },
  { id: '720p', label: '1280 × 720', hint: '16:9 HD', width: 1280, height: 720 },
  { id: '1080p', label: '1920 × 1080', hint: '16:9 Full HD', width: 1920, height: 1080 },
  { id: 'square', label: '1080 × 1080', hint: '1:1 Social', width: 1080, height: 1080 },
  { id: 'vertical', label: '1080 × 1920', hint: '9:16 Reel', width: 1080, height: 1920 },
];

const FPS_OPTIONS = [24, 30, 60];

const BITRATE_OPTIONS = [
  { label: '4 Mbps', value: 4_000_000 },
  { label: '8 Mbps', value: 8_000_000 },
  { label: '14 Mbps', value: 14_000_000 },
];

function detectVideoFormatLabel(): { label: string; supported: boolean } {
  if (typeof MediaRecorder === 'undefined') {
    return { label: 'Unsupported in this browser', supported: false };
  }
  const candidates = [
    { mime: 'video/mp4;codecs=avc1.42E01E', label: 'MP4 (H.264)' },
    { mime: 'video/mp4', label: 'MP4' },
    { mime: 'video/webm;codecs=vp9', label: 'WebM (VP9)' },
    { mime: 'video/webm;codecs=vp8', label: 'WebM (VP8)' },
    { mime: 'video/webm', label: 'WebM' },
  ];
  const found = candidates.find((c) => MediaRecorder.isTypeSupported(c.mime));
  return found ? { label: found.label, supported: true } : { label: 'WebM (default)', supported: true };
}

export function ExportModal({
  open,
  initialTab,
  onClose,
  viewportRef,
  timelineDuration,
  currentTime,
  showGrid,
  showCameraPath,
  cameraKeyframeCount,
}: ExportModalProps) {
  const [tab, setTab] = useState<ExportTab>(initialTab);
  const [viewportSize, setViewportSize] = useState({ width: 1280, height: 720 });

  // Frame export options
  const [frameFormat, setFrameFormat] = useState<'png' | 'jpeg'>('png');
  const [frameRes, setFrameRes] = useState<ResolutionId>('viewport');
  const [frameIncludeGrid, setFrameIncludeGrid] = useState(showGrid);
  const [frameIncludePath, setFrameIncludePath] = useState(false);
  const [frameBusy, setFrameBusy] = useState(false);
  const [copyBusy, setCopyBusy] = useState(false);
  const [frameSavedMsg, setFrameSavedMsg] = useState<string | null>(null);

  // Video render options
  const [videoRes, setVideoRes] = useState<ResolutionId>('720p');
  const [videoFps, setVideoFps] = useState(30);
  const [videoBitrate, setVideoBitrate] = useState(8_000_000);
  const [videoIncludeGrid, setVideoIncludeGrid] = useState(showGrid);
  const [videoIncludePath, setVideoIncludePath] = useState(false);

  // Video render progress & result
  const [rendering, setRendering] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [progressFrame, setProgressFrame] = useState(0);
  const [progressTotal, setProgressTotal] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [renderedVideo, setRenderedVideo] = useState<{
    url: string;
    ext: string;
    sizeBytes: number;
    mimeType: string;
  } | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const videoUrlRef = useRef<string | null>(null);

  const detectedFormat = useMemo(() => detectVideoFormatLabel(), []);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setErrorMsg(null);
      setFrameSavedMsg(null);
      setFrameIncludeGrid(showGrid);
      setVideoIncludeGrid(showGrid);
      if (viewportRef.current) {
        setViewportSize(viewportRef.current.getViewportSize());
      }
    }
  }, [open, initialTab, showGrid, viewportRef]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (videoUrlRef.current) {
        URL.revokeObjectURL(videoUrlRef.current);
        videoUrlRef.current = null;
      }
    };
  }, []);

  if (!open) return null;

  const resolveDims = (resId: ResolutionId) => {
    const preset = RESOLUTION_PRESETS.find((p) => p.id === resId);
    const w = preset?.width ?? viewportSize.width;
    const h = preset?.height ?? viewportSize.height;
    return {
      width: Math.max(2, Math.round(w / 2) * 2),
      height: Math.max(2, Math.round(h / 2) * 2),
    };
  };

  const frameDims = resolveDims(frameRes);
  const videoDims = resolveDims(videoRes);
  const safeDuration = Math.max(0.25, timelineDuration);
  const estimatedFrames = Math.max(2, Math.ceil(safeDuration * videoFps));

  const revokePreviousVideo = () => {
    if (videoUrlRef.current) {
      URL.revokeObjectURL(videoUrlRef.current);
      videoUrlRef.current = null;
    }
    setRenderedVideo(null);
  };

  const handleClose = () => {
    if (rendering) {
      abortRef.current?.abort();
      return;
    }
    onClose();
  };

  const handleExportFrame = async () => {
    const handle = viewportRef.current;
    if (!handle) return;
    setFrameBusy(true);
    setErrorMsg(null);
    setFrameSavedMsg(null);
    try {
      const ext = frameFormat === 'jpeg' ? 'jpg' : 'png';
      const filename = `motionlab-frame-${currentTime.toFixed(2)}s.${ext}`;
      await handle.exportFrame({
        format: frameFormat,
        width: frameRes === 'viewport' ? undefined : frameDims.width,
        height: frameRes === 'viewport' ? undefined : frameDims.height,
        includePath: frameIncludePath,
        includeGrid: frameIncludeGrid,
        filename,
      });
      setFrameSavedMsg(`Saved ${filename} (${frameDims.width} × ${frameDims.height})`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to export current frame.');
    } finally {
      setFrameBusy(false);
    }
  };

  const handleCopyFrame = async () => {
    const handle = viewportRef.current;
    if (!handle) return;
    setCopyBusy(true);
    setErrorMsg(null);
    setFrameSavedMsg(null);
    try {
      await handle.copyFrameToClipboard({
        width: frameRes === 'viewport' ? undefined : frameDims.width,
        height: frameRes === 'viewport' ? undefined : frameDims.height,
        includePath: frameIncludePath,
        includeGrid: frameIncludeGrid,
      });
      setFrameSavedMsg(`Copied PNG to clipboard (${frameDims.width} × ${frameDims.height})`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not copy PNG to clipboard. Try downloading instead.'
      );
    } finally {
      setCopyBusy(false);
    }
  };

  const handleStartRender = async () => {
    const handle = viewportRef.current;
    if (!handle) return;
    revokePreviousVideo();
    setErrorMsg(null);
    setRendering(true);
    setProgressPct(0);
    setProgressFrame(0);
    setProgressTotal(estimatedFrames);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const result = await handle.renderVideo({
        width: videoDims.width,
        height: videoDims.height,
        fps: videoFps,
        bitrate: videoBitrate,
        includePath: videoIncludePath,
        includeGrid: videoIncludeGrid,
        duration: safeDuration,
        signal: controller.signal,
        onProgress: (pct, frame, total) => {
          setProgressPct(pct);
          setProgressFrame(frame);
          setProgressTotal(total);
        },
      });

      if (controller.signal.aborted) return;

      const objectUrl = URL.createObjectURL(result.blob);
      videoUrlRef.current = objectUrl;
      setRenderedVideo({
        url: objectUrl,
        ext: result.ext,
        sizeBytes: result.blob.size,
        mimeType: result.mimeType,
      });
    } catch (err) {
      if (controller.signal.aborted) {
        setErrorMsg('Render cancelled.');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Video render failed.');
      }
    } finally {
      abortRef.current = null;
      setRendering(false);
    }
  };

  const handleDownloadVideo = () => {
    if (!renderedVideo) return;
    const link = document.createElement('a');
    link.href = renderedVideo.url;
    link.download = `motionlab-render-${safeDuration.toFixed(1)}s.${renderedVideo.ext}`;
    link.click();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !rendering) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-xl bg-[#181c23] border border-white/[0.1] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.07]">
          <div className="flex items-center gap-2.5">
            {tab === 'frame' ? (
              <Camera className="w-4 h-4 text-amber-400" />
            ) : (
              <Film className="w-4 h-4 text-amber-400" />
            )}
            <h2 id="export-modal-title" className="text-sm font-semibold text-[#edf0f5]">
              Export Media
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={rendering ? 'Cancel render' : 'Close export modal'}
            className="p-1 text-[#8c95a5] hover:text-white hover:bg-white/[0.06] rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Segmented Tab Bar */}
        <div className="px-5 pt-4">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#0f1116] border border-white/[0.07]">
            <button
              type="button"
              disabled={rendering}
              onClick={() => {
                setTab('frame');
                setErrorMsg(null);
              }}
              className={`h-8 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
                tab === 'frame'
                  ? 'bg-amber-500/18 text-amber-300'
                  : 'text-[#8c95a5] hover:text-white'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              Export Frame
            </button>
            <button
              type="button"
              disabled={rendering}
              onClick={() => {
                setTab('video');
                setErrorMsg(null);
                setFrameSavedMsg(null);
              }}
              className={`h-8 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
                tab === 'video'
                  ? 'bg-amber-500/18 text-amber-300'
                  : 'text-[#8c95a5] hover:text-white'
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              Render Video
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {tab === 'frame' ? (
            <>
              {/* Image Format */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#b9c1cf]">
                  Image Format
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['png', 'jpeg'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => {
                        setFrameFormat(fmt);
                        setFrameSavedMsg(null);
                      }}
                      className={`h-9 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                        frameFormat === fmt
                          ? 'bg-amber-500/15 border-amber-500/50 text-amber-200'
                          : 'bg-[#0f1116] border-white/[0.08] text-[#9aa3b2] hover:text-white'
                      }`}
                    >
                      {fmt === 'png' ? 'PNG (Lossless)' : 'JPEG (Compact)'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Resolution */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-[#b9c1cf]">
                    Resolution
                  </label>
                  <span className="text-[11px] font-mono text-[#7c8596] tabular-nums">
                    {frameDims.width} × {frameDims.height} px
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {RESOLUTION_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setFrameRes(preset.id);
                        setFrameSavedMsg(null);
                      }}
                      className={`px-2.5 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                        frameRes === preset.id
                          ? 'bg-amber-500/15 border-amber-500/50 text-amber-200'
                          : 'bg-[#0f1116] border-white/[0.08] text-[#c7cdd8] hover:border-white/[0.18]'
                      }`}
                    >
                      <div className="text-[11px] font-medium whitespace-nowrap">
                        {preset.label}
                      </div>
                      <div className="text-[10px] text-[#7c8596]">{preset.hint}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Overlay toggles */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-[#c5ccd8] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={frameIncludeGrid}
                    onChange={(e) => setFrameIncludeGrid(e.target.checked)}
                    className="accent-amber-500 w-3.5 h-3.5 rounded"
                  />
                  Include floor & grid
                </label>
                {cameraKeyframeCount >= 1 && (
                  <label className="inline-flex items-center gap-2 text-xs text-[#c5ccd8] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={frameIncludePath}
                      onChange={(e) => setFrameIncludePath(e.target.checked)}
                      className="accent-amber-500 w-3.5 h-3.5 rounded"
                    />
                    Include 3D camera path
                  </label>
                )}
              </div>

              {frameSavedMsg && (
                <div className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{frameSavedMsg}</span>
                </div>
              )}

              {errorMsg && (
                <div className="flex items-start gap-2 text-xs text-red-300 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/[0.06]">
                <span className="text-[11px] font-mono text-[#7c8596] tabular-nums">
                  At t = {currentTime.toFixed(2)}s
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={frameBusy || copyBusy}
                    onClick={handleCopyFrame}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#e8ebf1] bg-white/[0.08] hover:bg-white/[0.14] disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copyBusy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    Copy PNG
                  </button>
                  <button
                    type="button"
                    disabled={frameBusy || copyBusy}
                    onClick={handleExportFrame}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#111317] bg-amber-500 hover:bg-amber-400 disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {frameBusy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    Export {frameFormat.toUpperCase()}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              {!renderedVideo ? (
                <>
                  {/* Resolution */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-medium text-[#b9c1cf]">
                        Resolution
                      </label>
                      <span className="text-[11px] font-mono text-[#7c8596] tabular-nums">
                        {detectedFormat.label}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                      {RESOLUTION_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          disabled={rendering}
                          onClick={() => setVideoRes(preset.id)}
                          className={`px-2.5 py-2 rounded-lg border text-left transition-colors cursor-pointer disabled:opacity-50 ${
                            videoRes === preset.id
                              ? 'bg-amber-500/15 border-amber-500/50 text-amber-200'
                              : 'bg-[#0f1116] border-white/[0.08] text-[#c7cdd8] hover:border-white/[0.18]'
                          }`}
                        >
                          <div className="text-[11px] font-medium whitespace-nowrap">
                            {preset.label}
                          </div>
                          <div className="text-[10px] text-[#7c8596]">{preset.hint}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* FPS & Bitrate */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#b9c1cf]">
                        Frame Rate
                      </label>
                      <div className="grid grid-cols-3 gap-1 bg-[#0f1116] p-1 rounded-lg border border-white/[0.08]">
                        {FPS_OPTIONS.map((f) => (
                          <button
                            key={f}
                            type="button"
                            disabled={rendering}
                            onClick={() => setVideoFps(f)}
                            className={`h-7 rounded text-[11px] font-mono tabular-nums transition-colors cursor-pointer disabled:opacity-50 ${
                              videoFps === f
                                ? 'bg-[#252b37] text-white font-semibold'
                                : 'text-[#848d9e] hover:text-white'
                            }`}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#b9c1cf]">
                        Quality
                      </label>
                      <div className="grid grid-cols-3 gap-1 bg-[#0f1116] p-1 rounded-lg border border-white/[0.08]">
                        {BITRATE_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            disabled={rendering}
                            onClick={() => setVideoBitrate(opt.value)}
                            className={`h-7 rounded text-[10px] font-mono tabular-nums transition-colors cursor-pointer disabled:opacity-50 ${
                              videoBitrate === opt.value
                                ? 'bg-[#252b37] text-white font-semibold'
                                : 'text-[#848d9e] hover:text-white'
                            }`}
                          >
                            {opt.label.replace(' Mbps', 'M')}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Overlay toggles */}
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="inline-flex items-center gap-2 text-xs text-[#c5ccd8] cursor-pointer">
                      <input
                        type="checkbox"
                        disabled={rendering}
                        checked={videoIncludeGrid}
                        onChange={(e) => setVideoIncludeGrid(e.target.checked)}
                        className="accent-amber-500 w-3.5 h-3.5 rounded"
                      />
                      Include floor & grid
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs text-[#c5ccd8] cursor-pointer">
                      <input
                        type="checkbox"
                        disabled={rendering}
                        checked={videoIncludePath}
                        onChange={(e) => setVideoIncludePath(e.target.checked)}
                        className="accent-amber-500 w-3.5 h-3.5 rounded"
                      />
                      Include 3D camera path
                    </label>
                  </div>

                  {/* Render summary */}
                  <div className="px-3.5 py-2.5 rounded-lg bg-[#11151b] border border-white/[0.07] flex items-center justify-between text-[11px] font-mono text-[#9aa3b2] tabular-nums">
                    <span>
                      {safeDuration.toFixed(2)}s · {estimatedFrames} frames
                    </span>
                    <span>
                      {videoDims.width} × {videoDims.height} @ {videoFps} fps
                    </span>
                  </div>

                  {cameraKeyframeCount >= 2 && !rendering && (
                    <p className="text-[11px] text-[#8a94a6]">
                      Camera keyframes ({cameraKeyframeCount}) will animate automatically during render.
                    </p>
                  )}

                  {/* Progress bar */}
                  {rendering && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                        <span className="text-amber-300 flex items-center gap-1.5">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Rendering frame {progressFrame} / {progressTotal}
                        </span>
                        <span className="text-[#c7cdd8]">{Math.round(progressPct)}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#0f1116] border border-white/[0.08] overflow-hidden">
                        <div
                          className="h-full bg-amber-500 transition-all duration-100"
                          style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {errorMsg && (
                    <div className="flex items-start gap-2 text-xs text-red-300 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/[0.06]">
                    {rendering ? (
                      <button
                        type="button"
                        onClick={() => abortRef.current?.abort()}
                        className="px-4 py-2 text-xs font-medium text-red-200 bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 rounded-lg transition-colors cursor-pointer"
                      >
                        Cancel Render
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={onClose}
                          className="px-3.5 py-2 text-xs font-medium text-[#b5bdcb] hover:text-white hover:bg-white/[0.06] rounded-lg transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={!detectedFormat.supported}
                          onClick={handleStartRender}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#111317] bg-amber-500 hover:bg-amber-400 disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Film className="w-3.5 h-3.5" />
                          Start Render
                        </button>
                      </>
                    )}
                  </div>
                </>
              ) : (
                <>
                  {/* Rendered Video Preview */}
                  <div className="rounded-lg overflow-hidden bg-black border border-white/[0.1]">
                    <video
                      src={renderedVideo.url}
                      controls
                      playsInline
                      loop
                      autoPlay
                      muted
                      className="w-full max-h-[280px] object-contain bg-black"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#9aa3b2] tabular-nums">
                    <span>
                      Ready · {renderedVideo.ext.toUpperCase()} ({formatFileSize(renderedVideo.sizeBytes)})
                    </span>
                    <span>
                      {videoDims.width} × {videoDims.height} @ {videoFps} fps
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/[0.06]">
                    <button
                      type="button"
                      onClick={revokePreviousVideo}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#b5bdcb] hover:text-white hover:bg-white/[0.06] rounded-lg transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Render Again
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadVideo}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#111317] bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download .{renderedVideo.ext}
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
