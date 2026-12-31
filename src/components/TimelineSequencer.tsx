import { useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  Repeat,
  Repeat1,
  ArrowLeftRight,
  ChevronDown,
  ChevronUp,
  Grid3x3,
  Bone,
  Lock,
  Unlock,
  Camera,
  Plus,
  Trash2,
  Video,
  Layers,
  Route,
  RefreshCw,
  Film,
  User,
} from 'lucide-react';
import type {
  CameraPreset,
  PlaybackLoopMode,
  RigMode,
} from './MixamoViewport';
import {
  CAMERA_EASINGS,
  type CameraEasing,
  type CameraKeyframe,
  type TimelineClip,
} from '../lib/timelineTypes';

interface TimelineSequencerProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  tracksExpanded: boolean;
  onToggleTracksExpanded: () => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  currentTime: number;
  duration: number;
  fps: number;
  onSeek: (time: number) => void;
  onStepFrames: (delta: number) => void;
  onRestart: () => void;
  playbackSpeed: number;
  onSpeedChange: (speed: number) => void;
  loopMode: PlaybackLoopMode;
  onCycleLoopMode: () => void;
  rigMode: RigMode;
  onRigModeChange: (mode: RigMode) => void;
  hasEmbeddedMesh: boolean;
  showSkeleton: boolean;
  onToggleSkeleton: () => void;
  showGrid: boolean;
  onToggleGrid: () => void;
  inPlace: boolean;
  onToggleInPlace: () => void;
  onCameraPreset: (preset: CameraPreset) => void;
  onOpenExport: (tab: 'frame' | 'video') => void;

  // Multi-clip FBX track
  clips: TimelineClip[];
  activeClipId: string | null;
  selectedClipId: string | null;
  onSelectClip: (id: string | null) => void;
  onMoveClip: (id: string, newStartTime: number) => void;
  onUpdateClipCrossfade: (id: string, crossfade: number) => void;
  onRemoveClip: (id: string) => void;
  onClearClips: () => void;
  onOpenLibrary: () => void;

  // Camera keyframe track
  cameraKeyframes: CameraKeyframe[];
  selectedKeyframeId: string | null;
  onSelectKeyframe: (kf: CameraKeyframe | null) => void;
  onAddCameraKeyframe: () => void;
  onUpdateKeyframeFromView: (id: string) => void;
  onMoveKeyframe: (id: string, newTime: number) => void;
  onUpdateKeyframeProps: (
    id: string,
    patch: Partial<Pick<CameraKeyframe, 'easing' | 'fov' | 'roll'>>
  ) => void;
  onRemoveKeyframe: (id: string) => void;
  onClearKeyframes: () => void;
  cameraFollowEnabled: boolean;
  onToggleCameraFollow: () => void;
  showCameraPath: boolean;
  onToggleCameraPath: () => void;
  pathsDrawerOpen: boolean;
  onTogglePathsDrawer: () => void;
}

const SPEED_OPTIONS = [0.25, 0.5, 1, 1.5, 2];

const MIXAMO_MODEL_OPTIONS: { id: RigMode; label: string }[] = [
  { id: 'xbot', label: 'X-Bot' },
  { id: 'ybot', label: 'Y-Bot' },
  { id: 'swat', label: 'SWAT' },
  { id: 'knight', label: 'Knight' },
  { id: 'akai', label: 'Akai' },
];

const CAMERA_OPTIONS: { id: CameraPreset; label: string }[] = [
  { id: 'threeQuarter', label: '3/4' },
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'back', label: 'Back' },
  { id: 'top', label: 'Top' },
];

function formatTime(sec: number): string {
  const safe = Number.isFinite(sec) && sec >= 0 ? sec : 0;
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, '0')}:${rem.toFixed(2).padStart(5, '0')}`;
}

export function TimelineSequencer({
  collapsed,
  onToggleCollapse,
  tracksExpanded,
  onToggleTracksExpanded,
  isPlaying,
  onTogglePlay,
  currentTime,
  duration,
  fps,
  onSeek,
  onStepFrames,
  onRestart,
  playbackSpeed,
  onSpeedChange,
  loopMode,
  onCycleLoopMode,
  rigMode,
  onRigModeChange,
  hasEmbeddedMesh,
  showSkeleton,
  onToggleSkeleton,
  showGrid,
  onToggleGrid,
  inPlace,
  onToggleInPlace,
  onCameraPreset,
  onOpenExport,
  clips,
  activeClipId,
  selectedClipId,
  onSelectClip,
  onMoveClip,
  onUpdateClipCrossfade,
  onRemoveClip,
  onClearClips,
  onOpenLibrary,
  cameraKeyframes,
  selectedKeyframeId,
  onSelectKeyframe,
  onAddCameraKeyframe,
  onUpdateKeyframeFromView,
  onMoveKeyframe,
  onUpdateKeyframeProps,
  onRemoveKeyframe,
  onClearKeyframes,
  cameraFollowEnabled,
  onToggleCameraFollow,
  showCameraPath,
  onToggleCameraPath,
  pathsDrawerOpen,
  onTogglePathsDrawer,
}: TimelineSequencerProps) {
  const trackLaneRef = useRef<HTMLDivElement | null>(null);
  const [draggingState, setDraggingState] = useState<{
    type: 'playhead' | 'clip' | 'keyframe';
    id?: string;
    startX: number;
    originTime: number;
  } | null>(null);

  const safeDuration = Math.max(duration, 1);
  const progressPct = Math.min(100, Math.max(0, (currentTime / safeDuration) * 100));
  const currentFrame = Math.round(currentTime * (fps || 30));
  const totalFrames = Math.max(1, Math.round(safeDuration * (fps || 30)));

  const selectedKeyframe =
    cameraKeyframes.find((k) => k.id === selectedKeyframeId) ?? null;
  const selectedClip = clips.find((c) => c.id === selectedClipId) ?? null;

  const LoopIcon =
    loopMode === 'once' ? Repeat1 : loopMode === 'pingpong' ? ArrowLeftRight : Repeat;
  const loopLabel =
    loopMode === 'once' ? 'Once' : loopMode === 'pingpong' ? 'Ping-Pong' : 'Loop';

  // Pointer drag helpers for ruler playhead, clip repositioning, and keyframe retiming
  const clientXToTime = (clientX: number): number => {
    const el = trackLaneRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(rect.width, 1)));
    return ratio * safeDuration;
  };

  const handleRulerPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    onSeek(clientXToTime(e.clientX));
    setDraggingState({ type: 'playhead', startX: e.clientX, originTime: currentTime });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingState) return;
    const el = trackLaneRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - draggingState.startX;
    const deltaTime = (dx / Math.max(rect.width, 1)) * safeDuration;

    if (draggingState.type === 'playhead') {
      onSeek(clientXToTime(e.clientX));
    } else if (draggingState.type === 'clip' && draggingState.id) {
      onMoveClip(draggingState.id, Math.max(0, draggingState.originTime + deltaTime));
    } else if (draggingState.type === 'keyframe' && draggingState.id) {
      onMoveKeyframe(
        draggingState.id,
        Math.max(0, Math.min(safeDuration, draggingState.originTime + deltaTime))
      );
    }
  };

  const handlePointerUp = () => {
    if (draggingState) setDraggingState(null);
  };

  // Ruler tick marks spaced cleanly
  const tickStep = safeDuration <= 4 ? 0.5 : safeDuration <= 10 ? 1 : safeDuration <= 24 ? 2 : 5;
  const ticks: number[] = [];
  for (let t = 0; t <= safeDuration + 0.001; t += tickStep) {
    ticks.push(Number(t.toFixed(2)));
  }

  if (collapsed) {
    return (
      <div
        className="absolute left-1/2 -translate-x-1/2 z-30 pointer-events-auto"
        style={{ bottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label="Show controls"
          className="h-11 px-5 inline-flex items-center gap-2 rounded-lg bg-[#16191f] border border-amber-500/45 text-xs font-semibold text-amber-300 hover:bg-[#1d222b] active:bg-[#252b37] shadow-2xl transition-colors cursor-pointer whitespace-nowrap touch-manipulation"
        >
          <ChevronUp className="w-4 h-4" />
          Show Controls
        </button>
      </div>
    );
  }

  return (
    <div
      className="absolute left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none"
      style={{
        width: 'min(1040px, calc(100% - 20px))',
        bottom: 'max(0.75rem, env(safe-area-inset-bottom))',
      }}
    >
      {/* Top dock collapse tab */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-label="Hide controls"
        className="pointer-events-auto mb-1 min-h-[36px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-t-lg bg-[#16191f]/95 border border-b-0 border-white/[0.12] text-xs font-medium text-[#b5bdcb] hover:text-white active:bg-white/[0.08] transition-colors cursor-pointer whitespace-nowrap touch-manipulation"
      >
        <ChevronDown className="w-4 h-4" />
        Hide Controls
      </button>

      {/* Main Dock */}
      <div className="pointer-events-auto w-full rounded-xl bg-[#16191f]/95 border border-white/[0.09] shadow-2xl overflow-hidden">
        {/* Row 1: Transport & Timecode */}
        <div className="px-3.5 py-2.5 flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onRestart}
              title="Restart (R)"
              aria-label="Restart animation"
              className="p-1.5 rounded-md text-[#9aa3b2] hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onStepFrames(-1)}
              title="Previous frame (Left Arrow)"
              aria-label="Previous frame"
              className="p-1.5 rounded-md text-[#9aa3b2] hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="w-8 h-8 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#111317] flex items-center justify-center transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onStepFrames(1)}
              title="Next frame (Right Arrow)"
              aria-label="Next frame"
              className="p-1.5 rounded-md text-[#9aa3b2] hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onCycleLoopMode}
              title={`Playback mode: ${loopLabel}`}
              className="px-2 py-1.5 rounded-md text-[#9aa3b2] hover:text-white hover:bg-white/[0.07] transition-colors inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap cursor-pointer"
            >
              <LoopIcon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{loopLabel}</span>
            </button>
          </div>

          {/* Compact scrubber when tracks collapsed, spacer when tracks open */}
          {!tracksExpanded ? (
            <div className="flex-1 min-w-[140px] flex items-center">
              <input
                type="range"
                aria-label="Animation timeline"
                min={0}
                max={safeDuration}
                step={0.005}
                value={Math.min(currentTime, safeDuration)}
                onChange={(e) => onSeek(Number(e.target.value))}
                className="timeline-slider"
                style={{ ['--progress' as string]: `${progressPct}%` }}
              />
            </div>
          ) : (
            <div className="flex-1" />
          )}

          {/* Timecode readout */}
          <div className="text-[11px] font-mono text-[#aeb6c5] tabular-nums whitespace-nowrap shrink-0 flex items-center gap-2">
            <span>
              {formatTime(currentTime)} / {formatTime(safeDuration)}
            </span>
            <span className="text-[#4a5261] hidden sm:inline" aria-hidden="true">·</span>
            <span className="text-[#80899a] hidden sm:inline">
              F {String(currentFrame).padStart(3, '0')}/{String(totalFrames).padStart(3, '0')}
            </span>
          </div>

          <div className="w-px h-4 bg-white/[0.08] hidden sm:block" aria-hidden="true" />

          {/* Quick Sequencer buttons */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onAddCameraKeyframe}
              title="Record camera keyframe at current playhead (K)"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-medium text-[#111317] bg-amber-500/90 hover:bg-amber-400 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Cam Key
            </button>
            <button
              type="button"
              onClick={onTogglePathsDrawer}
              title="Open 30 Camera Waypoint Paths"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                pathsDrawerOpen
                  ? 'bg-amber-500/18 text-amber-300'
                  : 'text-[#c5ccd8] hover:text-white bg-white/[0.05] hover:bg-white/[0.09]'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              Paths (30)
            </button>
            <button
              type="button"
              onClick={onToggleTracksExpanded}
              title="Toggle keyframe tracks"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                tracksExpanded
                  ? 'bg-white/[0.11] text-white'
                  : 'text-[#9aa3b2] hover:text-white bg-white/[0.04] hover:bg-white/[0.08]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Tracks
            </button>
          </div>
        </div>

        {/* Multi-Track Sequencer Body */}
        {tracksExpanded && (
          <div
            className="border-t border-white/[0.07] bg-[#12151a] select-none"
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            {/* Track headers + Interactive lane grid */}
            <div className="flex">
              {/* Left track labels column */}
              <div className="w-[144px] sm:w-[168px] shrink-0 border-r border-white/[0.07] flex flex-col">
                {/* Ruler corner */}
                <div className="h-6 px-2.5 flex items-center justify-between border-b border-white/[0.06] text-[10px] font-mono text-[#6c7586]">
                  <span>TIME</span>
                  <span>{safeDuration.toFixed(1)}s</span>
                </div>

                {/* Animation track header */}
                <div className="h-10 px-2.5 flex items-center justify-between border-b border-white/[0.05]">
                  <span className="text-[11px] font-medium text-[#cfd5e0] truncate">
                    FBX Clips ({clips.length})
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={onOpenLibrary}
                      title="Add FBX clip from Library"
                      className="p-1 text-amber-400 hover:text-amber-300 hover:bg-white/[0.06] rounded transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    {clips.length > 0 && (
                      <button
                        type="button"
                        onClick={onClearClips}
                        title="Clear all clips from timeline"
                        className="p-1 text-[#6c7586] hover:text-red-400 rounded transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Camera track header */}
                <div className="h-10 px-2.5 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-[#cfd5e0] truncate">
                    Camera ({cameraKeyframes.length})
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={onToggleCameraFollow}
                      title={cameraFollowEnabled ? 'Following camera keyframes (click to free orbit)' : 'Free orbit (click to follow camera keyframes)'}
                      className={`p-1 rounded transition-colors cursor-pointer ${
                        cameraFollowEnabled
                          ? 'text-amber-400 bg-amber-500/15'
                          : 'text-[#6c7586] hover:text-white'
                      }`}
                    >
                      <Video className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={onToggleCameraPath}
                      title="Toggle 3D camera path curve"
                      className={`p-1 rounded transition-colors cursor-pointer ${
                        showCameraPath
                          ? 'text-amber-400 bg-amber-500/15'
                          : 'text-[#6c7586] hover:text-white'
                      }`}
                    >
                      <Route className="w-3 h-3" />
                    </button>
                    {cameraKeyframes.length > 0 && (
                      <button
                        type="button"
                        onClick={onClearKeyframes}
                        title="Clear all camera keyframes"
                        className="p-1 text-[#6c7586] hover:text-red-400 rounded transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Right scrollable track lane area */}
              <div
                ref={trackLaneRef}
                className="flex-1 min-w-0 relative overflow-hidden"
              >
                {/* Time Ruler */}
                <div
                  onPointerDown={handleRulerPointerDown}
                  className="h-6 relative border-b border-white/[0.06] bg-[#14171d] cursor-ew-resize"
                >
                  {ticks.map((t) => {
                    const leftPct = (t / safeDuration) * 100;
                    return (
                      <div
                        key={t}
                        className="absolute top-0 bottom-0 pointer-events-none"
                        style={{ left: `${leftPct}%` }}
                      >
                        <div className="h-2 w-px bg-white/[0.18]" />
                        <span className="absolute top-2 left-1 text-[9px] font-mono text-[#767f91] tabular-nums whitespace-nowrap">
                          {t % 1 === 0 ? `${t}s` : `${t.toFixed(1)}`}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Track 1: FBX Animation Clips */}
                <div
                  className="h-10 relative border-b border-white/[0.05] bg-[#101318]"
                  onClick={(e) => {
                    if (e.target === e.currentTarget) {
                      onSelectClip(null);
                    }
                  }}
                >
                  {clips.map((clip) => {
                    const leftPct = (clip.startTime / safeDuration) * 100;
                    const widthPct = Math.max(2, (clip.duration / safeDuration) * 100);
                    const isSelected = clip.id === selectedClipId;
                    const isActive = clip.id === activeClipId;
                    return (
                      <div
                        key={clip.id}
                        role="button"
                        tabIndex={0}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                          onSelectClip(clip.id);
                          onSelectKeyframe(null);
                          setDraggingState({
                            type: 'clip',
                            id: clip.id,
                            startX: e.clientX,
                            originTime: clip.startTime,
                          });
                        }}
                        title={`${clip.title} (${clip.startTime.toFixed(2)}s – ${(clip.startTime + clip.duration).toFixed(2)}s). Drag to reposition.`}
                        className={`absolute top-1.5 bottom-1.5 rounded-md px-2 flex items-center justify-between gap-1 overflow-hidden cursor-grab active:cursor-grabbing transition-colors border ${
                          isSelected
                            ? 'bg-amber-500/28 border-amber-400 text-amber-100'
                            : isActive
                            ? 'bg-slate-600/45 border-amber-500/50 text-white'
                            : 'bg-[#212733] border-white/[0.1] text-[#cbd2df] hover:bg-[#2a3242]'
                        }`}
                        style={{
                          left: `${Math.min(leftPct, 98)}%`,
                          width: `${Math.min(widthPct, 100 - Math.min(leftPct, 98))}%`,
                        }}
                      >
                        <span className="text-[11px] font-medium truncate">
                          {clip.title}
                        </span>
                        <span className="text-[10px] font-mono opacity-65 shrink-0 hidden md:inline">
                          {clip.duration.toFixed(1)}s
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Track 2: Camera Keyframes */}
                <div
                  className="h-10 relative bg-[#0e1116]"
                  onDoubleClick={(e) => {
                    onSeek(clientXToTime(e.clientX));
                    onAddCameraKeyframe();
                  }}
                  title="Click + Cam Key or double-click track to record a camera keyframe"
                >
                  {cameraKeyframes.length === 0 ? (
                    <div className="h-full flex items-center px-3 text-[11px] text-[#5e6778]">
                      Click Cam Key (K) or pick a preset from Paths (30) to animate the camera
                    </div>
                  ) : (
                    <>
                      {/* Subtle connecting ribbon between first and last keyframe */}
                      {cameraKeyframes.length >= 2 && (() => {
                        const first = Math.min(...cameraKeyframes.map((k) => k.time));
                        const last = Math.max(...cameraKeyframes.map((k) => k.time));
                        return (
                          <div
                            className="absolute top-1/2 -translate-y-1/2 h-[2px] bg-amber-500/35 pointer-events-none"
                            style={{
                              left: `${(first / safeDuration) * 100}%`,
                              width: `${((last - first) / safeDuration) * 100}%`,
                            }}
                          />
                        );
                      })()}

                      {cameraKeyframes.map((kf) => {
                        const leftPct = Math.max(0.5, Math.min(99.5, (kf.time / safeDuration) * 100));
                        const isSelected = kf.id === selectedKeyframeId;
                        return (
                          <button
                            key={kf.id}
                            type="button"
                            onPointerDown={(e) => {
                              e.stopPropagation();
                              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                              onSelectKeyframe(kf);
                              onSelectClip(null);
                              setDraggingState({
                                type: 'keyframe',
                                id: kf.id,
                                startX: e.clientX,
                                originTime: kf.time,
                              });
                            }}
                            title={`Camera keyframe @ ${kf.time.toFixed(2)}s (${kf.easing}) — drag to retime`}
                            className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rotate-45 rounded-[2px] transition-transform cursor-grab active:cursor-grabbing ${
                              isSelected
                                ? 'bg-white ring-2 ring-amber-400 scale-115 z-10'
                                : 'bg-amber-500 hover:bg-amber-300 border border-[#12151a]'
                            }`}
                            style={{ left: `${leftPct}%` }}
                          />
                        );
                      })}
                    </>
                  )}
                </div>

                {/* Live Playhead vertical indicator */}
                <div
                  className="absolute top-0 bottom-0 w-px bg-amber-400 pointer-events-none z-20"
                  style={{ left: `${progressPct}%` }}
                >
                  <div className="w-2.5 h-2.5 -ml-[4.5px] -mt-[1px] bg-amber-400 rounded-b-sm" />
                </div>
              </div>
            </div>

            {/* Inline Contextual Inspector Bar (when a keyframe or clip is selected) */}
            {(selectedKeyframe || selectedClip) && (
              <div className="px-3.5 py-2 border-t border-white/[0.06] bg-[#161a21] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                {selectedKeyframe ? (
                  <>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#aeb6c5] font-mono tabular-nums">
                      <span className="font-sans font-semibold text-amber-300">
                        Camera Keyframe
                      </span>
                      <span>t={selectedKeyframe.time.toFixed(2)}s</span>
                      <span className="hidden md:inline text-[#838d9f]">
                        pos({selectedKeyframe.position.x.toFixed(1)}, {selectedKeyframe.position.y.toFixed(1)}, {selectedKeyframe.position.z.toFixed(1)})
                      </span>
                      <label className="inline-flex items-center gap-1 font-sans text-[#9aa3b2]">
                        Easing
                        <select
                          value={selectedKeyframe.easing}
                          onChange={(e) =>
                            onUpdateKeyframeProps(selectedKeyframe.id, {
                              easing: e.target.value as CameraEasing,
                            })
                          }
                          className="h-6 px-1.5 rounded bg-[#0e1116] border border-white/[0.1] text-[#e5e9f0] text-[11px] focus:outline-none focus:border-amber-500/60"
                        >
                          {CAMERA_EASINGS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="inline-flex items-center gap-1 font-sans text-[#9aa3b2]">
                        FOV
                        <input
                          type="number"
                          min={15}
                          max={95}
                          step={1}
                          value={Math.round(selectedKeyframe.fov)}
                          onChange={(e) =>
                            onUpdateKeyframeProps(selectedKeyframe.id, {
                              fov: Math.max(15, Math.min(95, Number(e.target.value) || 42)),
                            })
                          }
                          className="w-12 h-6 px-1.5 rounded bg-[#0e1116] border border-white/[0.1] text-[#e5e9f0] font-mono text-[11px]"
                        />
                      </label>
                      <label className="inline-flex items-center gap-1 font-sans text-[#9aa3b2]">
                        Roll°
                        <input
                          type="number"
                          min={-45}
                          max={45}
                          step={1}
                          value={Math.round(selectedKeyframe.roll)}
                          onChange={(e) =>
                            onUpdateKeyframeProps(selectedKeyframe.id, {
                              roll: Math.max(-45, Math.min(45, Number(e.target.value) || 0)),
                            })
                          }
                          className="w-12 h-6 px-1.5 rounded bg-[#0e1116] border border-white/[0.1] text-[#e5e9f0] font-mono text-[11px]"
                        />
                      </label>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onUpdateKeyframeFromView(selectedKeyframe.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/[0.06] hover:bg-white/[0.12] text-[#e5e9f0] transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        Set from View
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveKeyframe(selectedKeyframe.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-red-500/12 hover:bg-red-500/22 text-red-300 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </button>
                    </div>
                  </>
                ) : selectedClip ? (
                  <>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#aeb6c5] font-mono tabular-nums">
                      <span className="font-sans font-semibold text-amber-300 truncate max-w-[200px]">
                        {selectedClip.title}
                      </span>
                      <span>start={selectedClip.startTime.toFixed(2)}s</span>
                      <span>dur={selectedClip.duration.toFixed(2)}s</span>
                      <label className="inline-flex items-center gap-1 font-sans text-[#9aa3b2]">
                        Crossfade
                        <input
                          type="number"
                          min={0}
                          max={2}
                          step={0.05}
                          value={Number(selectedClip.crossfade.toFixed(2))}
                          onChange={(e) =>
                            onUpdateClipCrossfade(
                              selectedClip.id,
                              Math.max(0, Math.min(2, Number(e.target.value) || 0))
                            )
                          }
                          className="w-14 h-6 px-1.5 rounded bg-[#0e1116] border border-white/[0.1] text-[#e5e9f0] font-mono text-[11px]"
                        />
                        s
                      </label>
                    </div>
                    {clips.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onRemoveClip(selectedClip.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-red-500/12 hover:bg-red-500/22 text-red-300 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Remove Clip
                      </button>
                    )}
                  </>
                ) : null}
              </div>
            )}
          </div>
        )}

        {/* Row 3: Rig, Speed, View Toggles & Camera Presets */}
        <div className="px-3.5 py-2 border-t border-white/[0.06] flex items-center justify-between gap-3 overflow-x-auto studio-scroll">
          <div className="flex items-center gap-2.5 shrink-0">
            {!hasEmbeddedMesh ? (
              <label className="inline-flex items-center gap-1.5 bg-[#0f1115] border border-white/[0.08] hover:border-white/[0.16] rounded-md pl-2 pr-1 h-7 transition-colors shrink-0">
                <User className="w-3 h-3 text-amber-400 shrink-0" />
                <span className="text-[10px] font-medium text-[#7c8596] hidden sm:inline">
                  Model
                </span>
                <select
                  aria-label="Character model"
                  value={rigMode}
                  onChange={(e) => onRigModeChange(e.target.value as RigMode)}
                  className="bg-transparent text-[11px] font-medium text-[#edf0f5] focus:outline-none cursor-pointer pr-1"
                >
                  <optgroup label="Mixamo Models (5)" className="bg-[#16191f] text-[#9aa3b2]">
                    {MIXAMO_MODEL_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id} className="bg-[#16191f] text-[#edf0f5]">
                        {opt.label}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Utility Rigs" className="bg-[#16191f] text-[#9aa3b2]">
                    <option value="mannequin" className="bg-[#16191f] text-[#edf0f5]">
                      Mannequin
                    </option>
                    <option value="skeleton" className="bg-[#16191f] text-[#edf0f5]">
                      Bones Only
                    </option>
                  </optgroup>
                </select>
              </label>
            ) : (
              <span className="text-[11px] text-[#8a94a6] whitespace-nowrap">
                Embedded character mesh
              </span>
            )}

            <div className="flex items-center gap-0.5 bg-[#0f1115] p-0.5 rounded-md">
              {SPEED_OPTIONS.map((spd) => {
                const active = playbackSpeed === spd;
                return (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => onSpeedChange(spd)}
                    className={`px-1.5 py-1 text-[11px] font-mono tabular-nums rounded transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#252b37] text-[#f3f5f9]'
                        : 'text-[#7b8496] hover:text-[#d5dae3]'
                    }`}
                  >
                    {spd}x
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleInPlace}
              title="Lock Hips X, Y, and Z to a shared anchor across all timeline clips"
              className={`px-2 py-1 rounded-md text-[11px] font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                inPlace
                  ? 'bg-amber-500/18 text-amber-300'
                  : 'text-[#848d9e] hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              {inPlace ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
              Lock XYZ
            </button>
            <button
              type="button"
              onClick={onToggleSkeleton}
              title="Toggle bone overlay"
              className={`px-2 py-1 rounded-md text-[11px] font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                showSkeleton || rigMode === 'skeleton'
                  ? 'bg-white/[0.1] text-[#f3f5f9]'
                  : 'text-[#848d9e] hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <Bone className="w-3 h-3" />
              Bones
            </button>
            <button
              type="button"
              onClick={onToggleGrid}
              title="Toggle floor grid"
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                showGrid
                  ? 'bg-white/[0.1] text-[#f3f5f9]'
                  : 'text-[#848d9e] hover:text-white hover:bg-white/[0.05]'
              }`}
              aria-label="Toggle floor grid"
            >
              <Grid3x3 className="w-3.5 h-3.5" />
            </button>

            <div className="w-px h-4 bg-white/[0.08]" aria-hidden="true" />

            <div className="flex items-center gap-0.5 bg-[#0f1115] p-0.5 rounded-md">
              {CAMERA_OPTIONS.map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => onCameraPreset(cam.id)}
                  className="px-2 py-1 text-[11px] font-medium text-[#848d9e] hover:text-white hover:bg-white/[0.06] rounded transition-colors whitespace-nowrap cursor-pointer"
                >
                  {cam.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onOpenExport('frame')}
              title="Export current frame (PNG/JPEG)"
              aria-label="Export current frame"
              className="p-1.5 rounded-md text-[#848d9e] hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onOpenExport('video')}
              title="Render video (MP4/WebM)"
              aria-label="Render video"
              className="p-1.5 rounded-md text-[#848d9e] hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer"
            >
              <Film className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
