/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Upload,
  X,
} from 'lucide-react';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import {
  MixamoViewport,
  estimateClipFps,
  type CameraPreset,
  type MixamoViewportHandle,
  type PlaybackLoopMode,
  type RigMode,
  type SceneMetadata,
} from './components/MixamoViewport';
import {
  AnimationLibraryDrawer,
  type LibraryTab,
  type RecentItem,
} from './components/AnimationLibraryDrawer';
import { LoadUrlModal } from './components/LoadUrlModal';
import { ExportModal, type ExportTab } from './components/ExportModal';
import { TimelinesModal, type TimelinesModalTab } from './components/TimelinesModal';
import { TimelineSequencer } from './components/TimelineSequencer';
import { CameraWaypointLibrary } from './components/CameraWaypointLibrary';
import {
  DEFAULT_ANIMATION_BLOB_URL,
  DEFAULT_ANIMATION_FILENAME,
  formatAnimationTitle,
  fetchFbxViaProxy,
  fetchPromptsCatalog,
  normalizeFbxUrl,
  type AnimationCatalogEntry,
} from './lib/fbxUrl';
import {
  computeTimelineDuration,
  createId,
  sortCameraKeyframes,
  type CameraKeyframe,
  type TimelineClip,
} from './lib/timelineTypes';
import { getCameraPathById, type CameraPathPreset } from './lib/cameraPaths';
import {
  loadSavedTimelines,
  persistSavedTimelines,
  serializeTimelineProject,
  type TimelineProject,
} from './lib/timelineProject';

const FAVORITES_KEY = 'motionlab_favorites_v1';
const RECENT_KEY = 'motionlab_recent_v1';
const CAM_KEYS_STORAGE_KEY = 'motionlab_camera_keyframes_v1';
const MAX_RECENT = 24;

function loadStoredFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [DEFAULT_ANIMATION_FILENAME];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [DEFAULT_ANIMATION_FILENAME];
  }
}

function loadStoredRecent(): RecentItem[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadStoredCameraKeyframes(): CameraKeyframe[] {
  try {
    const raw = localStorage.getItem(CAM_KEYS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function probeFbxDurationAndFps(buffer: ArrayBuffer): { duration: number; fps: number } {
  try {
    const loader = new FBXLoader();
    const obj = loader.parse(buffer.slice(0), '');
    const clip = obj.animations?.[0];
    if (!clip) return { duration: 3, fps: 30 };
    return {
      duration: Math.max(clip.duration, 0.25),
      fps: estimateClipFps(clip),
    };
  } catch {
    return { duration: 3, fps: 30 };
  }
}

export default function App() {
  const viewportRef = useRef<MixamoViewportHandle | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const fetchAbortRef = useRef<AbortController | null>(null);

  // Library catalog state
  const [catalog, setCatalog] = useState<AnimationCatalogEntry[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 960 : true
  );
  const [pathsDrawerOpen, setPathsDrawerOpen] = useState(false);
  const [libraryTab, setLibraryTab] = useState<LibraryTab>('catalog');
  const [urlModalOpen, setUrlModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportInitialTab, setExportInitialTab] = useState<ExportTab>('frame');
  const [timelinesModalOpen, setTimelinesModalOpen] = useState(false);
  const [timelinesInitialTab, setTimelinesInitialTab] = useState<TimelinesModalTab>('presets');
  const [currentProjectName, setCurrentProjectName] = useState('Untitled Timeline');
  const [savedTimelines, setSavedTimelines] = useState<TimelineProject[]>(loadSavedTimelines);
  const [useEmbeddedYbot, setUseEmbeddedYbot] = useState(false);

  // Favorites & recent history
  const [favorites, setFavorites] = useState<string[]>(loadStoredFavorites);
  const [recentItems, setRecentItems] = useState<RecentItem[]>(loadStoredRecent);

  // Multi-clip FBX Timeline State
  const [timelineClips, setTimelineClips] = useState<TimelineClip[]>([]);
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null);
  const [activeClipId, setActiveClipId] = useState<string | null>(null);

  // Camera Keyframes & Waypoint Path State
  const [cameraKeyframes, setCameraKeyframes] = useState<CameraKeyframe[]>(
    loadStoredCameraKeyframes
  );
  const [selectedKeyframeId, setSelectedKeyframeId] = useState<string | null>(null);
  const [activePathId, setActivePathId] = useState<string | null>(null);
  const [cameraFollowEnabled, setCameraFollowEnabled] = useState(true);
  const [showCameraPath, setShowCameraPath] = useState(true);

  // Loading & error states
  const [loadingFbx, setLoadingFbx] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState<string | null>(null);
  const [characterLoadingLabel, setCharacterLoadingLabel] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  // Playback & scene options
  const [rigMode, setRigMode] = useState<RigMode>('mannequin');
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [loopMode, setLoopMode] = useState<PlaybackLoopMode>('repeat');
  const [inPlace, setInPlace] = useState(true);
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [tracksExpanded, setTracksExpanded] = useState(true);

  // Telemetry / HUD readouts from Three.js viewport
  const [currentTime, setCurrentTime] = useState(0);
  const [sceneMeta, setSceneMeta] = useState<SceneMetadata>({
    boneCount: 0,
    clipNames: [],
    activeClipName: '',
    duration: 0,
    fpsEstimate: 30,
    hasEmbeddedMesh: false,
    activeRigLabel: 'Studio Mannequin',
  });

  const timelineDuration = useMemo(
    () => computeTimelineDuration(timelineClips, cameraKeyframes, sceneMeta.duration || 4),
    [timelineClips, cameraKeyframes, sceneMeta.duration]
  );

  const activeClip = useMemo(
    () => timelineClips.find((c) => c.id === activeClipId) ?? timelineClips[0] ?? null,
    [timelineClips, activeClipId]
  );

  // Persist favorites, recents, and camera keyframes
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore quota errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recentItems));
    } catch {
      // Ignore quota errors
    }
  }, [recentItems]);

  useEffect(() => {
    try {
      localStorage.setItem(CAM_KEYS_STORAGE_KEY, JSON.stringify(cameraKeyframes));
    } catch {
      // Ignore quota errors
    }
  }, [cameraKeyframes]);

  useEffect(() => {
    persistSavedTimelines(savedTimelines);
  }, [savedTimelines]);

  const currentProject = useMemo(
    () =>
      serializeTimelineProject({
        name: currentProjectName,
        clips: timelineClips,
        cameraKeyframes,
        cameraPathId: activePathId,
        settings: {
          rigMode,
          inPlace,
          loopMode,
          playbackSpeed,
          showGrid,
          showSkeleton,
          showCameraPath,
          cameraFollowEnabled,
        },
      }),
    [
      currentProjectName,
      timelineClips,
      cameraKeyframes,
      activePathId,
      rigMode,
      inPlace,
      loopMode,
      playbackSpeed,
      showGrid,
      showSkeleton,
      showCameraPath,
      cameraFollowEnabled,
    ]
  );

  const recordRecent = useCallback((item: Omit<RecentItem, 'id' | 'timestamp'>) => {
    setRecentItems((prev) => {
      const id = item.url || item.filename;
      const filtered = prev.filter((x) => x.id !== id);
      return [{ ...item, id, timestamp: Date.now() }, ...filtered].slice(0, MAX_RECENT);
    });
  }, []);

  // Load prompts catalog from Node Express (/api/prompts) or PHP (./api/prompts.php)
  const fetchCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const res = await fetchPromptsCatalog();
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `HTTP ${res.status}`);
      }
      const data = (await res.json()) as { entries: AnimationCatalogEntry[] };
      setCatalog(data.entries ?? []);
    } catch (err) {
      setCatalogError(
        err instanceof Error ? err.message : 'Could not fetch animation prompts catalog.'
      );
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  // Core remote FBX loader (supports replace OR append onto multi-clip timeline)
  const loadRemoteFbx = useCallback(
    async (
      rawUrl: string,
      options?: {
        title?: string;
        description?: string;
        filename?: string;
        isCustom?: boolean;
        appendToTimeline?: boolean;
      }
    ) => {
      const append = Boolean(options?.appendToTimeline);
      if (!append && fetchAbortRef.current) {
        fetchAbortRef.current.abort();
      }
      const controller = new AbortController();
      if (!append) {
        fetchAbortRef.current = controller;
      }

      const normalized = normalizeFbxUrl(rawUrl);
      const displayName =
        options?.title || formatAnimationTitle(normalized.filename);

      setLoadingFbx(true);
      setLoadingLabel(displayName);
      setErrorMessage(null);

      try {
        const res = await fetchFbxViaProxy(normalized.resolvedUrl, controller.signal);
        if (!res.ok) {
          const payload = await res.json().catch(() => ({}));
          throw new Error(
            payload.error || `Failed to download FBX file (HTTP ${res.status}).`
          );
        }

        const buffer = await res.arrayBuffer();
        if (controller.signal.aborted) return;

        const { duration, fps } = probeFbxDurationAndFps(buffer);
        const newClipId = createId('clip');

        if (append) {
          let newStart = 0;
          setTimelineClips((prev) => {
            const endOfTimeline = prev.reduce(
              (max, c) => Math.max(max, c.startTime + c.duration),
              0
            );
            newStart = Number(endOfTimeline.toFixed(2));
            const clip: TimelineClip = {
              id: newClipId,
              title: displayName,
              description: options?.description ?? '',
              url: normalized.resolvedUrl,
              filename: options?.filename || normalized.filename,
              buffer,
              startTime: newStart,
              duration,
              fps,
              crossfade: 0.25,
            };
            return [...prev, clip];
          });
          setSelectedClipId(newClipId);
          setActiveClipId(newClipId);
          setTracksExpanded(true);
          setIsPlaying(true);
          // Smoothly jump playhead to the newly added clip so the user immediately sees it
          setTimeout(() => viewportRef.current?.setTime(newStart), 60);
        } else {
          const clip: TimelineClip = {
            id: newClipId,
            title: displayName,
            description: options?.description ?? '',
            url: normalized.resolvedUrl,
            filename: options?.filename || normalized.filename,
            buffer,
            startTime: 0,
            duration,
            fps,
            crossfade: 0.25,
          };
          setTimelineClips([clip]);
          setSelectedClipId(null);
          setActiveClipId(newClipId);
          setCurrentTime(0);
          setIsPlaying(true);
          setTimeout(() => viewportRef.current?.setTime(0), 20);
        }

        recordRecent({
          title: displayName,
          subtitle: options?.description || normalized.filename,
          url: normalized.resolvedUrl,
          filename: options?.filename || normalized.filename,
          isCustom: options?.isCustom,
        });
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Unable to load the requested FBX file.'
        );
      } finally {
        if (!append && fetchAbortRef.current === controller) {
          setLoadingFbx(false);
          setLoadingLabel(null);
        } else if (append) {
          setLoadingFbx(false);
          setLoadingLabel(null);
        }
      }
    },
    [recordRecent]
  );

  // Load default example animation on initial mount
  useEffect(() => {
    loadRemoteFbx(DEFAULT_ANIMATION_BLOB_URL, {
      title: 'Angry Gesture',
      description: 'Seated Idle With Hands On A Table Being Rude',
      filename: DEFAULT_ANIMATION_FILENAME,
    });
    return () => {
      fetchAbortRef.current?.abort();
    };
  }, [loadRemoteFbx]);

  // Catalog handlers — clicking a row replaces the stage; clicking + appends to timeline
  const handleSelectEntry = useCallback(
    (entry: AnimationCatalogEntry) => {
      const targetUrl = useEmbeddedYbot ? entry.ybotUrl : entry.motionUrl;
      loadRemoteFbx(targetUrl, {
        title: entry.title,
        description: entry.description,
        filename: entry.filename,
        isCustom: false,
        appendToTimeline: false,
      });
    },
    [loadRemoteFbx, useEmbeddedYbot]
  );

  const handleAddEntryToTimeline = useCallback(
    (entry: AnimationCatalogEntry) => {
      const targetUrl = useEmbeddedYbot ? entry.ybotUrl : entry.motionUrl;
      loadRemoteFbx(targetUrl, {
        title: entry.title,
        description: entry.description,
        filename: entry.filename,
        isCustom: false,
        appendToTimeline: true,
      });
    },
    [loadRemoteFbx, useEmbeddedYbot]
  );

  const handleSelectRecent = useCallback(
    (item: RecentItem) => {
      loadRemoteFbx(item.url, {
        title: item.title,
        description: item.subtitle,
        filename: item.filename,
        isCustom: item.isCustom,
        appendToTimeline: false,
      });
    },
    [loadRemoteFbx]
  );

  // Local file upload / drag-and-drop
  const loadLocalFile = useCallback(async (file: File, appendToTimeline = false) => {
    if (!file.name.toLowerCase().endsWith('.fbx')) {
      setErrorMessage('Please select a valid .fbx file.');
      return;
    }
    setLoadingFbx(true);
    setLoadingLabel(file.name);
    setErrorMessage(null);
    try {
      const buffer = await file.arrayBuffer();
      const { duration, fps } = probeFbxDurationAndFps(buffer);
      const title = formatAnimationTitle(file.name);
      const newClipId = createId('clip');

      if (appendToTimeline) {
        setTimelineClips((prev) => {
          const end = prev.reduce((max, c) => Math.max(max, c.startTime + c.duration), 0);
          return [
            ...prev,
            {
              id: newClipId,
              title,
              description: 'Local FBX file',
              url: '',
              filename: file.name,
              buffer,
              startTime: Number(end.toFixed(2)),
              duration,
              fps,
              crossfade: 0.25,
            },
          ];
        });
        setSelectedClipId(newClipId);
        setTracksExpanded(true);
      } else {
        setTimelineClips([
          {
            id: newClipId,
            title,
            description: 'Local FBX file',
            url: '',
            filename: file.name,
            buffer,
            startTime: 0,
            duration,
            fps,
            crossfade: 0.25,
          },
        ]);
        setActiveClipId(newClipId);
        setSelectedClipId(null);
        setCurrentTime(0);
        setIsPlaying(true);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Could not read local FBX file.'
      );
    } finally {
      setLoadingFbx(false);
      setLoadingLabel(null);
    }
  }, []);

  // Clip timeline editing handlers
  const handleMoveClip = useCallback((id: string, newStartTime: number) => {
    setTimelineClips((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, startTime: Number(Math.max(0, newStartTime).toFixed(2)) } : c
      )
    );
  }, []);

  const handleUpdateClipCrossfade = useCallback((id: string, crossfade: number) => {
    setTimelineClips((prev) =>
      prev.map((c) => (c.id === id ? { ...c, crossfade } : c))
    );
  }, []);

  const handleRemoveClip = useCallback((id: string) => {
    setTimelineClips((prev) => (prev.length <= 1 ? prev : prev.filter((c) => c.id !== id)));
    setSelectedClipId((prev) => (prev === id ? null : prev));
  }, []);

  const handleClearClips = useCallback(() => {
    setTimelineClips((prev) => {
      if (prev.length <= 1) return prev;
      const keep = prev.find((c) => c.id === activeClipId) ?? prev[0];
      return [{ ...keep, startTime: 0 }];
    });
    setSelectedClipId(null);
    setCurrentTime(0);
    setTimeout(() => viewportRef.current?.setTime(0), 20);
  }, [activeClipId]);

  // Camera keyframe authoring handlers
  const handleAddCameraKeyframe = useCallback(() => {
    const camState = viewportRef.current?.getCameraState();
    if (!camState) return;
    const t = Number(currentTime.toFixed(2));
    const newKf: CameraKeyframe = {
      id: createId('camkf'),
      time: t,
      position: camState.position,
      target: camState.target,
      fov: camState.fov,
      roll: camState.roll,
      easing: 'smooth',
    };
    // Replace if a keyframe already exists within 0.05s
    const filtered = cameraKeyframes.filter((k) => Math.abs(k.time - t) > 0.05);
    const next = sortCameraKeyframes([...filtered, newKf]);
    setCameraKeyframes(next);
    if (next.length >= 2) {
      setCameraFollowEnabled(true);
    }
    setSelectedKeyframeId(newKf.id);
    setSelectedClipId(null);
    setActivePathId(null);
    setTracksExpanded(true);
  }, [currentTime, cameraKeyframes]);

  const handleSelectKeyframe = useCallback((kf: CameraKeyframe | null) => {
    setSelectedKeyframeId(kf ? kf.id : null);
    if (kf) {
      viewportRef.current?.setTime(kf.time);
      viewportRef.current?.applyCameraState({
        position: kf.position,
        target: kf.target,
        fov: kf.fov,
        roll: kf.roll,
      });
      setIsPlaying(false);
    }
  }, []);

  const handleUpdateKeyframeFromView = useCallback((id: string) => {
    const camState = viewportRef.current?.getCameraState();
    if (!camState) return;
    setCameraKeyframes((prev) =>
      prev.map((k) =>
        k.id === id
          ? {
              ...k,
              position: camState.position,
              target: camState.target,
              fov: camState.fov,
              roll: camState.roll,
            }
          : k
      )
    );
    if (cameraKeyframes.length >= 2) {
      setCameraFollowEnabled(true);
    }
  }, [cameraKeyframes.length]);

  const handleMoveKeyframe = useCallback((id: string, newTime: number) => {
    setCameraKeyframes((prev) =>
      sortCameraKeyframes(
        prev.map((k) => (k.id === id ? { ...k, time: Number(newTime.toFixed(2)) } : k))
      )
    );
  }, []);

  const handleUpdateKeyframeProps = useCallback(
    (id: string, patch: Partial<Pick<CameraKeyframe, 'easing' | 'fov' | 'roll'>>) => {
      setCameraKeyframes((prev) =>
        prev.map((k) => (k.id === id ? { ...k, ...patch } : k))
      );
      if (patch.fov !== undefined || patch.roll !== undefined) {
        const current = cameraKeyframes.find((k) => k.id === id);
        if (current) {
          viewportRef.current?.applyCameraState({
            position: current.position,
            target: current.target,
            fov: patch.fov ?? current.fov,
            roll: patch.roll ?? current.roll,
          });
        }
      }
    },
    [cameraKeyframes]
  );

  const handleRemoveKeyframe = useCallback((id: string) => {
    setCameraKeyframes((prev) => prev.filter((k) => k.id !== id));
    setSelectedKeyframeId((prev) => (prev === id ? null : prev));
  }, []);

  const handleClearKeyframes = useCallback(() => {
    setCameraKeyframes([]);
    setSelectedKeyframeId(null);
    setActivePathId(null);
  }, []);

  // Apply one of the 30 Camera Waypoint Paths
  const handleApplyCameraPath = useCallback(
    (preset: CameraPathPreset, fitToTimeline: boolean) => {
      const focus = viewportRef.current?.getCharacterFocusCenter() ?? {
        x: 0,
        y: 0.92,
        z: 0,
      };
      const dur = fitToTimeline
        ? Math.max(timelineDuration, 2)
        : preset.defaultDuration;
      const generated = preset.build(dur, focus);
      setCameraKeyframes(generated);
      setActivePathId(preset.id);
      setSelectedKeyframeId(null);
      setSelectedClipId(null);
      setCameraFollowEnabled(true);
      setShowCameraPath(true);
      setTracksExpanded(true);
      setCurrentTime(0);
      viewportRef.current?.setTime(0);
      setIsPlaying(true);
    },
    [timelineDuration]
  );

  // Save / delete / load full TimelineProject JSON or Cinematic Presets
  const handleSaveCurrentTimeline = useCallback(
    (name: string, description: string) => {
      const snapshot = serializeTimelineProject({
        name,
        description,
        category: 'Saved',
        clips: timelineClips,
        cameraKeyframes,
        cameraPathId: activePathId,
        settings: {
          rigMode,
          inPlace,
          loopMode,
          playbackSpeed,
          showGrid,
          showSkeleton,
          showCameraPath,
          cameraFollowEnabled,
        },
      });
      setCurrentProjectName(snapshot.name);
      setSavedTimelines((prev) => [snapshot, ...prev]);
    },
    [
      timelineClips,
      cameraKeyframes,
      activePathId,
      rigMode,
      inPlace,
      loopMode,
      playbackSpeed,
      showGrid,
      showSkeleton,
      showCameraPath,
      cameraFollowEnabled,
    ]
  );

  const handleSaveProjectDirect = useCallback((project: TimelineProject) => {
    const stamped: TimelineProject = {
      ...project,
      id: `tl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      updatedAt: new Date().toISOString(),
    };
    setSavedTimelines((prev) => [stamped, ...prev]);
  }, []);

  const handleDeleteSavedTimeline = useCallback((id: string) => {
    setSavedTimelines((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleLoadProject = useCallback(
    async (project: TimelineProject) => {
      if (fetchAbortRef.current) {
        fetchAbortRef.current.abort();
      }
      const controller = new AbortController();
      fetchAbortRef.current = controller;

      setLoadingFbx(true);
      setLoadingLabel(`${project.name} (${project.clips.length} clips)`);
      setErrorMessage(null);

      try {
        const fetched = await Promise.all(
          project.clips.map(async (ref) => {
            const normalized = normalizeFbxUrl(ref.url);
            const res = await fetchFbxViaProxy(normalized.resolvedUrl, controller.signal);
            if (!res.ok) {
              const payload = await res.json().catch(() => ({}));
              throw new Error(
                payload.error || `Could not load "${ref.title}" (HTTP ${res.status}).`
              );
            }
            const buffer = await res.arrayBuffer();
            const probed = probeFbxDurationAndFps(buffer);
            return { ref, url: normalized.resolvedUrl, buffer, probed };
          })
        );

        if (controller.signal.aborted) return;

        let cursor = 0;
        const loadedClips: TimelineClip[] = fetched.map(({ ref, url, buffer, probed }) => {
          const duration = Math.max(0.25, probed.duration || ref.duration || 3);
          const startTime = project.autoChainClips
            ? Number(cursor.toFixed(2))
            : Number(Math.max(0, ref.startTime).toFixed(2));
          cursor += duration;
          return {
            id: createId('clip'),
            title: ref.title,
            description: ref.description,
            url,
            filename: ref.filename,
            buffer,
            startTime,
            duration,
            fps: probed.fps || ref.fps || 30,
            crossfade: ref.crossfade ?? 0.25,
          };
        });

        const totalDur = Math.max(
          loadedClips.reduce((max, c) => Math.max(max, c.startTime + c.duration), 0),
          1
        );

        let nextKeyframes: CameraKeyframe[] = project.cameraKeyframes;
        if (project.autoChainClips && project.cameraPathId) {
          const preset = getCameraPathById(project.cameraPathId);
          if (preset) {
            const focus = viewportRef.current?.getCharacterFocusCenter() ?? {
              x: 0,
              y: 0.92,
              z: 0,
            };
            nextKeyframes = preset.build(totalDur, focus);
          }
        } else if (project.autoChainClips && project.cameraKeyframes.length >= 2) {
          const oldEnd = Math.max(
            ...project.cameraKeyframes.map((k) => k.time),
            0.01
          );
          nextKeyframes = project.cameraKeyframes.map((k) => ({
            ...k,
            id: createId('camkf'),
            time: Number(((k.time / oldEnd) * totalDur).toFixed(3)),
          }));
        }

        setTimelineClips(loadedClips);
        setActiveClipId(loadedClips[0]?.id ?? null);
        setSelectedClipId(null);
        setCameraKeyframes(nextKeyframes);
        setSelectedKeyframeId(null);
        setActivePathId(project.cameraPathId ?? null);
        setCurrentProjectName(project.name);

        setRigMode(project.settings.rigMode);
        setInPlace(project.settings.inPlace);
        setLoopMode(project.settings.loopMode);
        setPlaybackSpeed(project.settings.playbackSpeed);
        setShowGrid(project.settings.showGrid);
        setShowSkeleton(project.settings.showSkeleton);
        setShowCameraPath(project.settings.showCameraPath);
        setCameraFollowEnabled(
          nextKeyframes.length >= 2 ? project.settings.cameraFollowEnabled : false
        );

        setTracksExpanded(true);
        setCurrentTime(0);
        setIsPlaying(true);
        setTimeout(() => viewportRef.current?.setTime(0), 60);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Unable to load the selected timeline project.'
        );
      } finally {
        if (fetchAbortRef.current === controller) {
          setLoadingFbx(false);
          setLoadingLabel(null);
        }
      }
    },
    []
  );

  const handleToggleFavorite = useCallback((filename: string) => {
    setFavorites((prev) =>
      prev.includes(filename) ? prev.filter((x) => x !== filename) : [filename, ...prev]
    );
  }, []);

  const handleCycleLoopMode = useCallback(() => {
    setLoopMode((prev) =>
      prev === 'repeat' ? 'once' : prev === 'once' ? 'pingpong' : 'repeat'
    );
  }, []);

  const handleCameraPreset = useCallback((preset: CameraPreset) => {
    viewportRef.current?.setCameraPreset(preset);
  }, []);

  const handleRestart = useCallback(() => {
    viewportRef.current?.setTime(0);
    setIsPlaying(true);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape' && urlModalOpen) {
        setUrlModalOpen(false);
        return;
      }
      if (e.key === 'Escape' && exportModalOpen) {
        setExportModalOpen(false);
        return;
      }
      if (e.key === 'Escape' && timelinesModalOpen) {
        setTimelinesModalOpen(false);
        return;
      }
      if (inInput || exportModalOpen || timelinesModalOpen) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        viewportRef.current?.stepFrames(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        viewportRef.current?.stepFrames(1);
      } else if (e.key === 'k' || e.key === 'K') {
        e.preventDefault();
        handleAddCameraKeyframe();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleRestart();
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        setDockCollapsed((c) => !c);
      } else if (e.key === '/') {
        e.preventDefault();
        setDrawerOpen(true);
        setLibraryTab('catalog');
        setTimeout(() => searchInputRef.current?.focus(), 40);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [urlModalOpen, exportModalOpen, timelinesModalOpen, handleRestart, handleAddCameraKeyframe]);

  // Drag-and-drop local FBX onto viewport
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isDraggingFile) setIsDraggingFile(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDraggingFile(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file) loadLocalFile(file, timelineClips.length > 0 && e.shiftKey);
  };

  return (
    <div
      className="fixed inset-0 h-screen supports-[height:100dvh]:h-[100dvh] w-full flex flex-col overflow-hidden bg-[#111317] text-[#e8ebf1]"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".fbx"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) loadLocalFile(file, false);
          e.target.value = '';
        }}
      />

      {/* Minimal 3-Zone Top Bar (scrollable nav keeps every control reachable on iPad) */}
      <header className="h-14 shrink-0 px-3 sm:px-5 flex items-center justify-between gap-3 sm:gap-5 bg-[#14171c] border-b border-white/[0.08] z-30">
        <span className="text-sm sm:text-base font-semibold tracking-tight text-[#f3f5f8] whitespace-nowrap shrink-0">
          MotionLab
        </span>

        <nav className="flex-1 min-w-0 flex items-center justify-start md:justify-center gap-4 lg:gap-6 text-xs sm:text-sm font-medium overflow-x-auto studio-scroll py-1">
          <button
            type="button"
            onClick={() => {
              if (drawerOpen && libraryTab === 'catalog') {
                setDrawerOpen(false);
              } else {
                setDrawerOpen(true);
                setLibraryTab('catalog');
              }
            }}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 touch-manipulation ${
              drawerOpen && libraryTab === 'catalog'
                ? 'text-white border-b border-amber-500'
                : 'text-[#9aa3b2] hover:text-white border-b border-transparent'
            }`}
          >
            Library
          </button>
          <button
            type="button"
            onClick={() => setUrlModalOpen(true)}
            className="text-[#9aa3b2] hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b border-transparent cursor-pointer touch-manipulation"
          >
            Load URL
          </button>
          <button
            type="button"
            onClick={() => {
              setTimelinesInitialTab('presets');
              setTimelinesModalOpen(true);
            }}
            className={`transition-colors whitespace-nowrap shrink-0 pb-0.5 touch-manipulation ${
              timelinesModalOpen
                ? 'text-white border-b border-amber-500'
                : 'text-[#9aa3b2] hover:text-white border-b border-transparent'
            } cursor-pointer`}
          >
            Timelines
          </button>
          <button
            type="button"
            onClick={() => setPathsDrawerOpen((p) => !p)}
            className={`transition-colors whitespace-nowrap shrink-0 pb-0.5 touch-manipulation ${
              pathsDrawerOpen
                ? 'text-white border-b border-amber-500'
                : 'text-[#9aa3b2] hover:text-white border-b border-transparent'
            } cursor-pointer`}
          >
            Camera Paths
          </button>
          <button
            type="button"
            onClick={() => setDockCollapsed((c) => !c)}
            className={`transition-colors whitespace-nowrap shrink-0 pb-0.5 touch-manipulation ${
              !dockCollapsed
                ? 'text-white border-b border-amber-500'
                : 'text-amber-300 hover:text-white border-b border-transparent'
            } cursor-pointer`}
          >
            Controls
          </button>
          <button
            type="button"
            onClick={() => {
              setExportInitialTab('frame');
              setExportModalOpen(true);
            }}
            className={`transition-colors whitespace-nowrap shrink-0 pb-0.5 touch-manipulation ${
              exportModalOpen
                ? 'text-white border-b border-amber-500'
                : 'text-[#9aa3b2] hover:text-white border-b border-transparent'
            } cursor-pointer`}
          >
            Export
          </button>
          <button
            type="button"
            onClick={() => {
              if (drawerOpen && libraryTab === 'favorites') {
                setDrawerOpen(false);
              } else {
                setDrawerOpen(true);
                setLibraryTab('favorites');
              }
            }}
            className={`hidden sm:inline-block transition-colors whitespace-nowrap shrink-0 pb-0.5 touch-manipulation ${
              drawerOpen && libraryTab === 'favorites'
                ? 'text-white border-b border-amber-500'
                : 'text-[#9aa3b2] hover:text-white border-b border-transparent'
            } cursor-pointer`}
          >
            Saved
          </button>
        </nav>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 sm:py-1.5 text-xs font-semibold text-[#111317] bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-manipulation"
        >
          <Upload className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Upload FBX</span>
          <span className="sm:hidden">Upload</span>
        </button>
      </header>

      {/* Main Split Workspace: Left Library + 3D Stage + Right Camera Paths */}
      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        <AnimationLibraryDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          activeTab={libraryTab}
          onTabChange={setLibraryTab}
          entries={catalog}
          catalogLoading={catalogLoading}
          catalogError={catalogError}
          onRetryCatalog={fetchCatalog}
          activeUrl={activeClip?.url ?? ''}
          activeFilename={activeClip?.filename ?? ''}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          recentItems={recentItems}
          onSelectEntry={handleSelectEntry}
          onAddToTimeline={handleAddEntryToTimeline}
          onSelectRecent={handleSelectRecent}
          onOpenUrlModal={() => setUrlModalOpen(true)}
          useEmbeddedYbot={useEmbeddedYbot}
          onToggleEmbeddedYbot={setUseEmbeddedYbot}
          searchInputRef={searchInputRef}
        />

        {/* 3D Viewport Stage */}
        <main className="flex-1 min-w-0 h-full relative overflow-hidden bg-[#111317]">
          <MixamoViewport
            ref={viewportRef}
            timelineClips={timelineClips}
            timelineDuration={timelineDuration}
            rigMode={rigMode}
            isPlaying={isPlaying}
            playbackSpeed={playbackSpeed}
            loopMode={loopMode}
            inPlace={inPlace}
            showSkeleton={showSkeleton}
            showGrid={showGrid}
            cameraKeyframes={cameraKeyframes}
            selectedKeyframeId={selectedKeyframeId}
            cameraFollowEnabled={cameraFollowEnabled}
            showCameraPath={showCameraPath}
            onManualCameraInteract={() => setCameraFollowEnabled(false)}
            onMetadata={(meta) => setSceneMeta(meta)}
            onTimeUpdate={(t, _dur, clipId) => {
              setCurrentTime(t);
              if (clipId && clipId !== activeClipId) {
                setActiveClipId(clipId);
              }
            }}
            onPlayingChange={setIsPlaying}
            onCharacterLoading={(loading, label) => {
              setCharacterLoadingLabel(loading ? label || 'character' : null);
            }}
            onError={setErrorMessage}
          />

          {/* Top-left unboxed stage caption */}
          <div className="absolute top-5 left-5 right-5 z-10 pointer-events-none flex items-start justify-between gap-4">
            <div className="max-w-md space-y-1">
              <h1 className="text-lg font-semibold tracking-tight text-[#f3f5f9] leading-tight">
                {activeClip?.title || 'Angry Gesture'}
              </h1>
              {activeClip?.description && (
                <p className="text-xs text-[#9aa3b2] leading-snug line-clamp-2">
                  {activeClip.description}
                </p>
              )}
              {sceneMeta.boneCount > 0 && (
                <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-[11px] font-mono text-[#7c8596] tabular-nums pt-0.5">
                  <span>{sceneMeta.activeRigLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{sceneMeta.boneCount} bones</span>
                  <span aria-hidden="true">·</span>
                  <span>{timelineClips.length} {timelineClips.length === 1 ? 'clip' : 'clips'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{timelineDuration.toFixed(2)}s</span>
                  {cameraKeyframes.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{cameraKeyframes.length} cam keys</span>
                    </>
                  )}
                </div>
              )}
            </div>

            {(loadingFbx || characterLoadingLabel) && (
              <div className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#16191f]/95 border border-white/[0.1] text-xs text-[#e5e9f0] shrink-0">
                <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                <span className="whitespace-nowrap">
                  {characterLoadingLabel
                    ? `Loading ${characterLoadingLabel}...`
                    : `Loading ${loadingLabel || 'animation'}...`}
                </span>
              </div>
            )}
          </div>

          {/* Inline Error Banner */}
          {errorMessage && (
            <div className="absolute top-20 left-1/2 -translate-x-1/2 z-30 max-w-md w-[calc(100%-32px)] flex items-start gap-2.5 px-4 py-3 rounded-lg bg-[#23191a] border border-red-500/30 text-xs text-red-100 shadow-xl">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <p className="flex-1 leading-relaxed">{errorMessage}</p>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                aria-label="Dismiss error"
                className="p-0.5 text-red-300 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Drag-and-drop overlay */}
          {isDraggingFile && (
            <div className="absolute inset-4 z-40 rounded-2xl border-2 border-dashed border-amber-500/70 bg-[#111317]/88 flex flex-col items-center justify-center text-center pointer-events-none">
              <Upload className="w-8 h-8 text-amber-400 mb-3" />
              <p className="text-base font-semibold text-white">Drop FBX file to play</p>
              <p className="text-xs text-[#9aa3b2] mt-1">
                Hold Shift while dropping to append to the timeline
              </p>
            </div>
          )}

          {/* Unified Collapsible Multi-Track Timeline Dock */}
          <TimelineSequencer
            collapsed={dockCollapsed}
            onToggleCollapse={() => setDockCollapsed((c) => !c)}
            tracksExpanded={tracksExpanded}
            onToggleTracksExpanded={() => setTracksExpanded((v) => !v)}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            currentTime={currentTime}
            duration={timelineDuration}
            fps={sceneMeta.fpsEstimate}
            onSeek={(t) => viewportRef.current?.setTime(t)}
            onStepFrames={(d) => viewportRef.current?.stepFrames(d)}
            onRestart={handleRestart}
            playbackSpeed={playbackSpeed}
            onSpeedChange={setPlaybackSpeed}
            loopMode={loopMode}
            onCycleLoopMode={handleCycleLoopMode}
            rigMode={rigMode}
            onRigModeChange={setRigMode}
            hasEmbeddedMesh={sceneMeta.hasEmbeddedMesh}
            showSkeleton={showSkeleton}
            onToggleSkeleton={() => setShowSkeleton((s) => !s)}
            showGrid={showGrid}
            onToggleGrid={() => setShowGrid((g) => !g)}
            inPlace={inPlace}
            onToggleInPlace={() => setInPlace((ip) => !ip)}
            onCameraPreset={handleCameraPreset}
            onOpenExport={(tab) => {
              setExportInitialTab(tab);
              setExportModalOpen(true);
            }}
            clips={timelineClips}
            activeClipId={activeClipId}
            selectedClipId={selectedClipId}
            onSelectClip={setSelectedClipId}
            onMoveClip={handleMoveClip}
            onUpdateClipCrossfade={handleUpdateClipCrossfade}
            onRemoveClip={handleRemoveClip}
            onClearClips={handleClearClips}
            onOpenLibrary={() => {
              setDrawerOpen(true);
              setLibraryTab('catalog');
            }}
            cameraKeyframes={cameraKeyframes}
            selectedKeyframeId={selectedKeyframeId}
            onSelectKeyframe={handleSelectKeyframe}
            onAddCameraKeyframe={handleAddCameraKeyframe}
            onUpdateKeyframeFromView={handleUpdateKeyframeFromView}
            onMoveKeyframe={handleMoveKeyframe}
            onUpdateKeyframeProps={handleUpdateKeyframeProps}
            onRemoveKeyframe={handleRemoveKeyframe}
            onClearKeyframes={handleClearKeyframes}
            cameraFollowEnabled={cameraFollowEnabled}
            onToggleCameraFollow={() => setCameraFollowEnabled((v) => !v)}
            showCameraPath={showCameraPath}
            onToggleCameraPath={() => setShowCameraPath((v) => !v)}
            pathsDrawerOpen={pathsDrawerOpen}
            onTogglePathsDrawer={() => setPathsDrawerOpen((v) => !v)}
          />
        </main>

        {/* Right Camera Waypoint Library (30 Paths) */}
        <CameraWaypointLibrary
          open={pathsDrawerOpen}
          onClose={() => setPathsDrawerOpen(false)}
          activePathId={activePathId}
          onApplyPath={handleApplyCameraPath}
          timelineDuration={timelineDuration}
        />
      </div>

      {/* Add FBX by URL Modal */}
      <LoadUrlModal
        open={urlModalOpen}
        onClose={() => setUrlModalOpen(false)}
        isLoading={loadingFbx}
        onLoadUrl={(url, title, appendToTimeline) =>
          loadRemoteFbx(url, {
            title,
            description: 'Loaded from remote URL',
            isCustom: true,
            appendToTimeline,
          })
        }
      />

      {/* Export Current Frame & Render Video Modal */}
      <ExportModal
        open={exportModalOpen}
        initialTab={exportInitialTab}
        onClose={() => setExportModalOpen(false)}
        viewportRef={viewportRef}
        timelineDuration={timelineDuration}
        currentTime={currentTime}
        showGrid={showGrid}
        showCameraPath={showCameraPath}
        cameraKeyframeCount={cameraKeyframes.length}
      />

      {/* Save / Import / Export JSON & 10 Cinematic Example Timelines */}
      <TimelinesModal
        open={timelinesModalOpen}
        initialTab={timelinesInitialTab}
        onClose={() => setTimelinesModalOpen(false)}
        currentProject={currentProject}
        savedTimelines={savedTimelines}
        onSaveCurrent={handleSaveCurrentTimeline}
        onSaveProject={handleSaveProjectDirect}
        onDeleteSaved={handleDeleteSavedTimeline}
        onLoadProject={handleLoadProject}
        isLoadingProject={loadingFbx}
        loadingLabel={loadingLabel}
      />
    </div>
  );
}
