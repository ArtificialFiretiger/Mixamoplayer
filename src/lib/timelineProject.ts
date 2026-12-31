import { normalizeFbxUrl } from './fbxUrl';
import {
  sortCameraKeyframes,
  type CameraEasing,
  type CameraKeyframe,
  type TimelineClip,
} from './timelineTypes';
import type { PlaybackLoopMode, RigMode } from '../components/MixamoViewport';

export const TIMELINE_PROJECT_VERSION = 1;
export const SAVED_TIMELINES_STORAGE_KEY = 'motionlab_saved_timelines_v1';

const VALID_RIG_MODES: RigMode[] = ['mannequin', 'xbot', 'ybot', 'swat', 'knight', 'akai', 'skeleton'];
const VALID_LOOP_MODES: PlaybackLoopMode[] = ['repeat', 'once', 'pingpong'];
const VALID_EASINGS: CameraEasing[] = [
  'smooth',
  'linear',
  'easeIn',
  'easeOut',
  'easeInOut',
  'bounce',
];

export interface TimelineClipRef {
  title: string;
  description: string;
  url: string;
  filename: string;
  startTime: number;
  duration: number;
  fps: number;
  crossfade: number;
}

export interface TimelineProjectSettings {
  rigMode: RigMode;
  inPlace: boolean;
  loopMode: PlaybackLoopMode;
  playbackSpeed: number;
  showGrid: boolean;
  showSkeleton: boolean;
  showCameraPath: boolean;
  cameraFollowEnabled: boolean;
}

export interface TimelineProject {
  version: 1;
  id: string;
  name: string;
  description?: string;
  category?: string;
  createdAt: string;
  updatedAt: string;
  settings: TimelineProjectSettings;
  /** When true, loaded clips are chained sequentially using their actual FBX durations and camera keyframes scale to match. */
  autoChainClips?: boolean;
  cameraPathId?: string | null;
  clips: TimelineClipRef[];
  cameraKeyframes: CameraKeyframe[];
}

export interface SerializeProjectInput {
  id?: string;
  name: string;
  description?: string;
  category?: string;
  clips: TimelineClip[];
  cameraKeyframes: CameraKeyframe[];
  cameraPathId?: string | null;
  settings: TimelineProjectSettings;
}

function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function toVec3(raw: unknown, fallback: { x: number; y: number; z: number }) {
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Record<string, unknown>;
  return {
    x: isFiniteNumber(obj.x) ? Number(obj.x.toFixed(3)) : fallback.x,
    y: isFiniteNumber(obj.y) ? Number(obj.y.toFixed(3)) : fallback.y,
    z: isFiniteNumber(obj.z) ? Number(obj.z.toFixed(3)) : fallback.z,
  };
}

export function sanitizeFilenameSlug(name: string): string {
  const cleaned = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'motionlab-timeline';
}

export function serializeTimelineProject(input: SerializeProjectInput): TimelineProject {
  const now = new Date().toISOString();
  const clipRefs: TimelineClipRef[] = input.clips
    .filter((c) => Boolean(c.url && c.url.trim()))
    .map((c) => ({
      title: c.title,
      description: c.description || '',
      url: c.url,
      filename: c.filename,
      startTime: Number(Math.max(0, c.startTime).toFixed(3)),
      duration: Number(Math.max(0.25, c.duration).toFixed(3)),
      fps: Math.round(clamp(c.fps || 30, 12, 120)),
      crossfade: Number(clamp(c.crossfade ?? 0.25, 0, 2).toFixed(2)),
    }));

  const kfs: CameraKeyframe[] = sortCameraKeyframes(input.cameraKeyframes).map((k) => ({
    id: k.id,
    time: Number(Math.max(0, k.time).toFixed(3)),
    position: {
      x: Number(k.position.x.toFixed(3)),
      y: Number(k.position.y.toFixed(3)),
      z: Number(k.position.z.toFixed(3)),
    },
    target: {
      x: Number(k.target.x.toFixed(3)),
      y: Number(k.target.y.toFixed(3)),
      z: Number(k.target.z.toFixed(3)),
    },
    fov: Number(clamp(k.fov, 15, 95).toFixed(1)),
    roll: Number(clamp(k.roll, -45, 45).toFixed(1)),
    easing: VALID_EASINGS.includes(k.easing) ? k.easing : 'smooth',
  }));

  return {
    version: TIMELINE_PROJECT_VERSION,
    id: input.id || `tl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: input.name.trim() || 'Untitled Timeline',
    description: input.description?.trim() || '',
    category: input.category?.trim() || 'Custom',
    createdAt: now,
    updatedAt: now,
    settings: { ...input.settings },
    autoChainClips: false,
    cameraPathId: input.cameraPathId ?? null,
    clips: clipRefs,
    cameraKeyframes: kfs,
  };
}

export function parseTimelineProjectJson(raw: string): {
  project?: TimelineProject;
  error?: string;
} {
  if (!raw || !raw.trim()) {
    return { error: 'Paste or upload a valid JSON timeline file.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    return {
      error: `Invalid JSON syntax: ${err instanceof Error ? err.message : 'parse error'}`,
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { error: 'Timeline JSON must be a top-level object.' };
  }

  const obj = parsed as Record<string, unknown>;
  const rawClips = Array.isArray(obj.clips) ? obj.clips : [];
  if (rawClips.length === 0) {
    return { error: 'Timeline JSON must contain at least one clip with an HTTPS URL.' };
  }

  const clips: TimelineClipRef[] = [];
  for (let i = 0; i < rawClips.length; i++) {
    const item = rawClips[i];
    if (!item || typeof item !== 'object') continue;
    const c = item as Record<string, unknown>;
    const rawUrl = typeof c.url === 'string' ? c.url.trim() : '';
    if (!rawUrl || !rawUrl.toLowerCase().startsWith('https://')) {
      return {
        error: `Clip ${i + 1} is missing a valid https:// URL. Local-only files cannot be imported from JSON.`,
      };
    }
    const normalized = normalizeFbxUrl(rawUrl);
    clips.push({
      title: typeof c.title === 'string' && c.title.trim() ? c.title.trim() : normalized.filename,
      description: typeof c.description === 'string' ? c.description : '',
      url: normalized.resolvedUrl,
      filename:
        typeof c.filename === 'string' && c.filename.trim()
          ? c.filename.trim()
          : normalized.filename,
      startTime: isFiniteNumber(c.startTime) ? Number(Math.max(0, c.startTime).toFixed(3)) : 0,
      duration: isFiniteNumber(c.duration) ? Number(Math.max(0.25, c.duration).toFixed(3)) : 3,
      fps: isFiniteNumber(c.fps) ? Math.round(clamp(c.fps, 12, 120)) : 30,
      crossfade: isFiniteNumber(c.crossfade) ? Number(clamp(c.crossfade, 0, 2).toFixed(2)) : 0.25,
    });
  }

  if (clips.length === 0) {
    return { error: 'No valid FBX clips found in JSON.' };
  }

  const rawKfs = Array.isArray(obj.cameraKeyframes) ? obj.cameraKeyframes : [];
  const cameraKeyframes: CameraKeyframe[] = sortCameraKeyframes(
    rawKfs
      .filter((k): k is Record<string, unknown> => Boolean(k && typeof k === 'object'))
      .map((k, idx) => {
        const easing =
          typeof k.easing === 'string' && VALID_EASINGS.includes(k.easing as CameraEasing)
            ? (k.easing as CameraEasing)
            : 'smooth';
        return {
          id:
            typeof k.id === 'string' && k.id.trim()
              ? k.id.trim()
              : `imp_camkf_${idx}_${Math.random().toString(36).slice(2, 6)}`,
          time: isFiniteNumber(k.time) ? Number(Math.max(0, k.time).toFixed(3)) : idx,
          position: toVec3(k.position, { x: 2.2, y: 1.5, z: 3.1 }),
          target: toVec3(k.target, { x: 0, y: 0.92, z: 0 }),
          fov: isFiniteNumber(k.fov) ? Number(clamp(k.fov, 15, 95).toFixed(1)) : 42,
          roll: isFiniteNumber(k.roll) ? Number(clamp(k.roll, -45, 45).toFixed(1)) : 0,
          easing,
        };
      })
  );

  const s = (obj.settings && typeof obj.settings === 'object'
    ? obj.settings
    : {}) as Record<string, unknown>;

  const settings: TimelineProjectSettings = {
    rigMode:
      typeof s.rigMode === 'string' && VALID_RIG_MODES.includes(s.rigMode as RigMode)
        ? (s.rigMode as RigMode)
        : 'mannequin',
    inPlace: typeof s.inPlace === 'boolean' ? s.inPlace : true,
    loopMode:
      typeof s.loopMode === 'string' && VALID_LOOP_MODES.includes(s.loopMode as PlaybackLoopMode)
        ? (s.loopMode as PlaybackLoopMode)
        : 'repeat',
    playbackSpeed: isFiniteNumber(s.playbackSpeed) ? clamp(s.playbackSpeed, 0.25, 2) : 1,
    showGrid: typeof s.showGrid === 'boolean' ? s.showGrid : true,
    showSkeleton: typeof s.showSkeleton === 'boolean' ? s.showSkeleton : false,
    showCameraPath: typeof s.showCameraPath === 'boolean' ? s.showCameraPath : true,
    cameraFollowEnabled:
      typeof s.cameraFollowEnabled === 'boolean'
        ? s.cameraFollowEnabled
        : cameraKeyframes.length >= 2,
  };

  const now = new Date().toISOString();
  const project: TimelineProject = {
    version: TIMELINE_PROJECT_VERSION,
    id:
      typeof obj.id === 'string' && obj.id.trim()
        ? obj.id.trim()
        : `tl_${Date.now().toString(36)}`,
    name: typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim() : 'Imported Timeline',
    description: typeof obj.description === 'string' ? obj.description : '',
    category: typeof obj.category === 'string' ? obj.category : 'Imported',
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : now,
    updatedAt: now,
    settings,
    autoChainClips: Boolean(obj.autoChainClips),
    cameraPathId: typeof obj.cameraPathId === 'string' ? obj.cameraPathId : null,
    clips,
    cameraKeyframes,
  };

  return { project };
}

export function downloadTimelineJson(project: TimelineProject): void {
  const json = JSON.stringify(project, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${sanitizeFilenameSlug(project.name)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function loadSavedTimelines(): TimelineProject[] {
  try {
    const raw = localStorage.getItem(SAVED_TIMELINES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => parseTimelineProjectJson(JSON.stringify(item)).project)
      .filter((p): p is TimelineProject => Boolean(p));
  } catch {
    return [];
  }
}

export function persistSavedTimelines(list: TimelineProject[]): void {
  try {
    localStorage.setItem(SAVED_TIMELINES_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

export function estimateProjectDuration(project: TimelineProject): number {
  const clipEnd = project.clips.reduce(
    (max, c) => Math.max(max, c.startTime + c.duration),
    0
  );
  const camEnd = project.cameraKeyframes.reduce((max, k) => Math.max(max, k.time), 0);
  return Math.max(clipEnd, camEnd, 1);
}
