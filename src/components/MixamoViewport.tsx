import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CHARACTER_PRESETS,
  fetchFbxViaProxy,
  type CharacterPresetId,
} from '../lib/fbxUrl';
import {
  applyInPlaceFilter,
  buildArticulatedMannequin,
  collectBones,
  hasRenderableMesh,
  measureRigMetrics,
  retargetMixamoClip,
  type RigBuildResult,
} from '../lib/mixamoMannequin';
import {
  sampleCameraKeyframes,
  sampleCameraPathPoints,
  type CameraKeyframe,
  type CameraStateSnapshot,
  type TimelineClip,
} from '../lib/timelineTypes';

export type RigMode = 'mannequin' | CharacterPresetId | 'skeleton';
export type CameraPreset = 'threeQuarter' | 'front' | 'side' | 'back' | 'top';
export type PlaybackLoopMode = 'repeat' | 'once' | 'pingpong';

export interface SceneMetadata {
  boneCount: number;
  clipNames: string[];
  activeClipName: string;
  duration: number;
  fpsEstimate: number;
  hasEmbeddedMesh: boolean;
  activeRigLabel: string;
}

export interface ExportFrameOptions {
  format: 'png' | 'jpeg';
  width?: number;
  height?: number;
  includePath?: boolean;
  includeGrid?: boolean;
  filename?: string;
}

export interface RenderVideoOptions {
  width: number;
  height: number;
  fps: number;
  bitrate: number;
  includePath: boolean;
  includeGrid: boolean;
  duration: number;
  onProgress: (pct: number, frame: number, total: number) => void;
  signal: AbortSignal;
}

export interface RenderVideoResult {
  blob: Blob;
  mimeType: string;
  ext: string;
}

export interface MixamoViewportHandle {
  setTime: (seconds: number) => void;
  stepFrames: (deltaFrames: number) => void;
  setCameraPreset: (preset: CameraPreset) => void;
  getCameraState: () => CameraStateSnapshot | null;
  applyCameraState: (state: CameraStateSnapshot) => void;
  getCharacterFocusCenter: () => { x: number; y: number; z: number };
  getViewportSize: () => { width: number; height: number };
  captureScreenshot: () => void;
  exportFrame: (options: ExportFrameOptions) => Promise<void>;
  copyFrameToClipboard: (options: Omit<ExportFrameOptions, 'format' | 'filename'>) => Promise<void>;
  renderVideo: (options: RenderVideoOptions) => Promise<RenderVideoResult>;
}

interface MixamoViewportProps {
  timelineClips: TimelineClip[];
  timelineDuration: number;
  rigMode: RigMode;
  isPlaying: boolean;
  playbackSpeed: number;
  loopMode: PlaybackLoopMode;
  inPlace: boolean;
  showSkeleton: boolean;
  showGrid: boolean;
  cameraKeyframes: CameraKeyframe[];
  selectedKeyframeId: string | null;
  cameraFollowEnabled: boolean;
  showCameraPath: boolean;
  onManualCameraInteract?: () => void;
  onMetadata?: (meta: SceneMetadata) => void;
  onTimeUpdate?: (time: number, duration: number, activeClipId: string | null) => void;
  onPlayingChange?: (playing: boolean) => void;
  onCharacterLoading?: (loading: boolean, label?: string) => void;
  onError?: (message: string | null) => void;
}

interface PreparedClipAction {
  clip: TimelineClip;
  action: THREE.AnimationAction;
  rawDuration: number;
}

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function createStudioFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#181b21';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    const minorStep = size / 16;
    for (let i = 0; i <= 16; i++) {
      const p = i * minorStep;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
    ctx.lineWidth = 2;
    const majorStep = size / 4;
    for (let i = 0; i <= 4; i++) {
      const p = i * majorStep;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.52)');
    grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.24)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function estimateClipFps(clip: THREE.AnimationClip): number {
  const track = clip.tracks.find((t) => t.times && t.times.length > 2);
  if (!track) return 30;
  const times = track.times;
  const deltas: number[] = [];
  for (let i = 1; i < Math.min(times.length, 40); i++) {
    const d = times[i] - times[i - 1];
    if (d > 0.001 && d < 0.2) deltas.push(d);
  }
  if (deltas.length === 0) return 30;
  deltas.sort((a, b) => a - b);
  const median = deltas[Math.floor(deltas.length / 2)];
  const fps = Math.round(1 / median);
  if (fps >= 23 && fps <= 25) return 24;
  if (fps >= 28 && fps <= 32) return 30;
  if (fps >= 58 && fps <= 62) return 60;
  return Math.max(12, Math.min(120, fps));
}

function disposeObjectResources(root: THREE.Object3D | null): void {
  if (!root) return;
  const disposedGeos = new Set<THREE.BufferGeometry>();
  const disposedMats = new Set<THREE.Material>();
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !disposedGeos.has(mesh.geometry)) {
      disposedGeos.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      for (const m of mat) {
        if (!disposedMats.has(m)) {
          disposedMats.add(m);
          m.dispose();
        }
      }
    } else if (mat && !disposedMats.has(mat)) {
      disposedMats.add(mat);
      mat.dispose();
    }
  });
}

function enhanceImportedMaterials(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh || (obj as THREE.SkinnedMesh).isSkinnedMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        if (mat instanceof THREE.MeshStandardMaterial || mat instanceof THREE.MeshPhysicalMaterial) {
          mat.envMapIntensity = 0.85;
          if (!mat.map && mat.color && mat.color.r > 0.9 && mat.color.g > 0.9 && mat.color.b > 0.9) {
            mat.color.setHex(0xd4dae3);
          }
          mat.roughness = Math.max(0.28, Math.min(0.85, mat.roughness));
        } else if (mat instanceof THREE.MeshPhongMaterial || mat instanceof THREE.MeshLambertMaterial) {
          if ('shininess' in mat) {
            mat.shininess = 32;
          }
        }
      }
    }
  });
}

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: THREE.Vector3; target: THREE.Vector3 }
> = {
  threeQuarter: {
    pos: new THREE.Vector3(2.35, 1.65, 3.15),
    target: new THREE.Vector3(0, 0.92, 0),
  },
  front: {
    pos: new THREE.Vector3(0, 1.38, 3.85),
    target: new THREE.Vector3(0, 0.92, 0),
  },
  side: {
    pos: new THREE.Vector3(3.85, 1.38, 0),
    target: new THREE.Vector3(0, 0.92, 0),
  },
  back: {
    pos: new THREE.Vector3(0, 1.45, -3.85),
    target: new THREE.Vector3(0, 0.92, 0),
  },
  top: {
    pos: new THREE.Vector3(0.05, 4.4, 1.35),
    target: new THREE.Vector3(0, 0.72, 0),
  },
};

// Reusable math objects outside the animation loop (zero GC pressure)
const _tmpVec3 = new THREE.Vector3();
const _worldUp = new THREE.Vector3(0, 1, 0);
const _lookDir = new THREE.Vector3();
const _rolledUp = new THREE.Vector3();

function applyCameraSnapshot(
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls,
  snap: CameraStateSnapshot
) {
  camera.position.set(snap.position.x, snap.position.y, snap.position.z);
  controls.target.set(snap.target.x, snap.target.y, snap.target.z);
  if (Math.abs(camera.fov - snap.fov) > 0.05) {
    camera.fov = Math.max(12, Math.min(100, snap.fov));
    camera.updateProjectionMatrix();
  }
  if (Math.abs(snap.roll) > 0.01) {
    _lookDir.subVectors(controls.target, camera.position).normalize();
    _rolledUp.copy(_worldUp).applyAxisAngle(_lookDir, THREE.MathUtils.degToRad(snap.roll));
    camera.up.copy(_rolledUp);
  } else {
    camera.up.copy(_worldUp);
  }
  camera.lookAt(controls.target);
}

/**
 * Evaluates multi-clip FBX timeline at time `t`, computing smooth crossfade blend weights
 * across overlapping clips and holding nearest frame inside gaps.
 */
function evaluateTimelineActions(
  mixer: THREE.AnimationMixer | null,
  prepared: PreparedClipAction[],
  t: number
): string | null {
  if (!mixer || prepared.length === 0) return null;

  // Sort by startTime ascending
  const ordered = prepared;
  const activeIndices: number[] = [];

  for (let i = 0; i < ordered.length; i++) {
    const c = ordered[i].clip;
    const end = c.startTime + Math.max(c.duration, 0.05);
    if (t >= c.startTime - 0.0001 && t <= end + 0.0001) {
      activeIndices.push(i);
    }
  }

  let primaryId: string | null = null;

  if (activeIndices.length === 0) {
    // Hold nearest preceding clip's last frame (or first clip's start frame)
    let holdIdx = 0;
    let holdTime = 0;
    let bestEnd = -Infinity;
    for (let i = 0; i < ordered.length; i++) {
      const c = ordered[i].clip;
      const end = c.startTime + Math.max(c.duration, 0.05);
      if (end <= t && end > bestEnd) {
        bestEnd = end;
        holdIdx = i;
        holdTime = Math.max(0, ordered[i].rawDuration - 0.001);
      }
    }
    if (bestEnd === -Infinity) {
      // Before first clip
      let earliest = Infinity;
      for (let i = 0; i < ordered.length; i++) {
        if (ordered[i].clip.startTime < earliest) {
          earliest = ordered[i].clip.startTime;
          holdIdx = i;
          holdTime = 0;
        }
      }
    }
    for (let i = 0; i < ordered.length; i++) {
      const p = ordered[i];
      if (i === holdIdx) {
        p.action.enabled = true;
        p.action.setEffectiveWeight(1);
        p.action.time = holdTime;
        primaryId = p.clip.id;
      } else {
        p.action.setEffectiveWeight(0);
        p.action.enabled = false;
      }
    }
  } else if (activeIndices.length === 1) {
    const idx = activeIndices[0];
    const active = ordered[idx];
    const localTime = Math.max(0, Math.min(active.rawDuration, t - active.clip.startTime));
    primaryId = active.clip.id;

    // Also smoothly crossfade out/in if the neighboring clip has crossfade > 0 touching this boundary
    let neighborIdx = -1;
    let blendWeight = 1;
    let neighborTime = 0;

    if (idx > 0) {
      const prev = ordered[idx - 1];
      const cf = Math.min(active.clip.crossfade, Math.min(prev.clip.duration, active.clip.duration) * 0.45);
      const timeIntoClip = t - active.clip.startTime;
      const prevEnd = prev.clip.startTime + prev.clip.duration;
      if (cf > 0.01 && Math.abs(prevEnd - active.clip.startTime) < 0.06 && timeIntoClip < cf) {
        const u = Math.max(0, Math.min(1, timeIntoClip / cf));
        blendWeight = u * u * (3 - 2 * u);
        neighborIdx = idx - 1;
        neighborTime = Math.max(0, prev.rawDuration - 0.001);
      }
    }

    for (let i = 0; i < ordered.length; i++) {
      const p = ordered[i];
      if (i === idx) {
        p.action.enabled = true;
        p.action.setEffectiveWeight(blendWeight);
        p.action.time = localTime;
      } else if (i === neighborIdx) {
        p.action.enabled = true;
        p.action.setEffectiveWeight(1 - blendWeight);
        p.action.time = neighborTime;
      } else {
        p.action.setEffectiveWeight(0);
        p.action.enabled = false;
      }
    }
  } else {
    // 2+ overlapping clips: pick the last two overlapping and smoothstep crossfade across the overlap window
    const aIdx = activeIndices[activeIndices.length - 2];
    const bIdx = activeIndices[activeIndices.length - 1];
    const a = ordered[aIdx];
    const b = ordered[bIdx];
    const aEnd = a.clip.startTime + a.clip.duration;
    const overlapStart = Math.max(a.clip.startTime, b.clip.startTime);
    const overlapEnd = Math.min(aEnd, b.clip.startTime + b.clip.duration);
    const span = Math.max(overlapEnd - overlapStart, 0.01);
    const u = Math.max(0, Math.min(1, (t - overlapStart) / span));
    const wB = u * u * (3 - 2 * u);
    const wA = 1 - wB;
    primaryId = wB >= 0.5 ? b.clip.id : a.clip.id;

    for (let i = 0; i < ordered.length; i++) {
      const p = ordered[i];
      if (i === aIdx) {
        p.action.enabled = true;
        p.action.setEffectiveWeight(wA);
        p.action.time = Math.max(0, Math.min(p.rawDuration, t - p.clip.startTime));
      } else if (i === bIdx) {
        p.action.enabled = true;
        p.action.setEffectiveWeight(wB);
        p.action.time = Math.max(0, Math.min(p.rawDuration, t - p.clip.startTime));
      } else {
        p.action.setEffectiveWeight(0);
        p.action.enabled = false;
      }
    }
  }

  mixer.update(0);
  return primaryId;
}

export const MixamoViewport = forwardRef<MixamoViewportHandle, MixamoViewportProps>(
  function MixamoViewport(
    {
      timelineClips,
      timelineDuration,
      rigMode,
      isPlaying,
      playbackSpeed,
      loopMode,
      inPlace,
      showSkeleton,
      showGrid,
      cameraKeyframes,
      selectedKeyframeId,
      cameraFollowEnabled,
      showCameraPath,
      onManualCameraInteract,
      onMetadata,
      onTimeUpdate,
      onPlayingChange,
      onCharacterLoading,
      onError,
    },
    ref
  ) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const [contextLost, setContextLost] = useState(false);

    const propsRef = useRef({
      timelineClips,
      timelineDuration,
      isPlaying,
      playbackSpeed,
      loopMode,
      inPlace,
      showSkeleton,
      showGrid,
      rigMode,
      cameraKeyframes,
      selectedKeyframeId,
      cameraFollowEnabled,
      showCameraPath,
      onManualCameraInteract,
      onMetadata,
      onTimeUpdate,
      onPlayingChange,
      onCharacterLoading,
      onError,
    });
    propsRef.current = {
      timelineClips,
      timelineDuration,
      isPlaying,
      playbackSpeed,
      loopMode,
      inPlace,
      showSkeleton,
      showGrid,
      rigMode,
      cameraKeyframes,
      selectedKeyframeId,
      cameraFollowEnabled,
      showCameraPath,
      onManualCameraInteract,
      onMetadata,
      onTimeUpdate,
      onPlayingChange,
      onCharacterLoading,
      onError,
    };

    // Fingerprint for rebuilding the mounted rig when clip IDs, rigMode, or inPlace change
    const clipsSignature = timelineClips
      .map((c) => `${c.id}:${c.url || c.filename}`)
      .join('|');

    const engineRef = useRef<{
      scene: THREE.Scene;
      camera: THREE.PerspectiveCamera;
      renderer: THREE.WebGLRenderer;
      controls: OrbitControls;
      stageGroup: THREE.Group;
      gridHelper: THREE.GridHelper;
      contactShadow: THREE.Mesh;
      cameraPathGroup: THREE.Group;
      activeRoot: THREE.Group | null;
      skeletonHelper: THREE.SkeletonHelper | null;
      rigBuild: RigBuildResult | null;
      mixer: THREE.AnimationMixer | null;
      preparedActions: PreparedClipAction[];
      hipsBone: THREE.Bone | null;
      focusCenter: THREE.Vector3;
      characterBuffers: Map<string, ArrayBuffer>;
      isSoftwareGl: boolean;
      transitioningCamera: boolean;
      camGoalPos: THREE.Vector3;
      camGoalTarget: THREE.Vector3;
      currentTime: number;
      currentRoll: number;
      pingPongDir: number;
      currentFps: number;
      lastTimeEmit: number;
      lastActiveClipId: string | null;
      loadSeq: number;
      isExporting: boolean;
      requestRender: () => void;
    } | null>(null);

    const mountTimelineRef = useRef<
      ((clips: TimelineClip[], mode: RigMode, inPlaceFlag: boolean) => Promise<void>) | null
    >(null);

    const syncPathVisualizerRef = useRef<((forceShow?: boolean) => void) | null>(null);

    useImperativeHandle(ref, () => ({
      setTime(seconds: number) {
        const eng = engineRef.current;
        if (!eng) return;
        const dur = Math.max(propsRef.current.timelineDuration, 0.01);
        const clamped = Math.max(0, Math.min(dur, seconds));
        eng.currentTime = clamped;

        const activeId = evaluateTimelineActions(eng.mixer, eng.preparedActions, clamped);
        eng.lastActiveClipId = activeId;

        if (eng.hipsBone) {
          eng.hipsBone.getWorldPosition(_tmpVec3);
          eng.contactShadow.position.set(_tmpVec3.x, 0.008, _tmpVec3.z);
        }

        if (
          propsRef.current.cameraFollowEnabled &&
          propsRef.current.cameraKeyframes.length >= 2
        ) {
          const snap = sampleCameraKeyframes(propsRef.current.cameraKeyframes, clamped, true);
          if (snap) {
            eng.transitioningCamera = false;
            eng.currentRoll = snap.roll;
            applyCameraSnapshot(eng.camera, eng.controls, snap);
          }
        }

        propsRef.current.onTimeUpdate?.(clamped, dur, activeId);
        eng.requestRender();
      },
      stepFrames(deltaFrames: number) {
        const eng = engineRef.current;
        if (!eng) return;
        const dur = Math.max(propsRef.current.timelineDuration, 0.01);
        const frameDur = 1 / (eng.currentFps || 30);
        let next = eng.currentTime + deltaFrames * frameDur;
        next = ((next % dur) + dur) % dur;
        eng.currentTime = next;

        const activeId = evaluateTimelineActions(eng.mixer, eng.preparedActions, next);
        eng.lastActiveClipId = activeId;

        if (eng.hipsBone) {
          eng.hipsBone.getWorldPosition(_tmpVec3);
          eng.contactShadow.position.set(_tmpVec3.x, 0.008, _tmpVec3.z);
        }

        if (
          propsRef.current.cameraFollowEnabled &&
          propsRef.current.cameraKeyframes.length >= 2
        ) {
          const snap = sampleCameraKeyframes(propsRef.current.cameraKeyframes, next, true);
          if (snap) {
            eng.transitioningCamera = false;
            eng.currentRoll = snap.roll;
            applyCameraSnapshot(eng.camera, eng.controls, snap);
          }
        }

        propsRef.current.onPlayingChange?.(false);
        propsRef.current.onTimeUpdate?.(next, dur, activeId);
        eng.requestRender();
      },
      setCameraPreset(preset: CameraPreset) {
        const eng = engineRef.current;
        if (!eng) return;
        const spec = CAMERA_PRESETS[preset];
        eng.camera.up.copy(_worldUp);
        eng.currentRoll = 0;
        eng.camGoalPos.copy(spec.pos);
        eng.camGoalTarget.copy(spec.target);
        eng.transitioningCamera = true;
        propsRef.current.onManualCameraInteract?.();
        eng.requestRender();
      },
      getCameraState() {
        const eng = engineRef.current;
        if (!eng) return null;
        return {
          position: {
            x: Number(eng.camera.position.x.toFixed(3)),
            y: Number(eng.camera.position.y.toFixed(3)),
            z: Number(eng.camera.position.z.toFixed(3)),
          },
          target: {
            x: Number(eng.controls.target.x.toFixed(3)),
            y: Number(eng.controls.target.y.toFixed(3)),
            z: Number(eng.controls.target.z.toFixed(3)),
          },
          fov: Number(eng.camera.fov.toFixed(1)),
          roll: Number(eng.currentRoll.toFixed(1)),
        };
      },
      applyCameraState(snap: CameraStateSnapshot) {
        const eng = engineRef.current;
        if (!eng) return;
        eng.transitioningCamera = false;
        eng.currentRoll = snap.roll;
        applyCameraSnapshot(eng.camera, eng.controls, snap);
        eng.controls.update();
        eng.requestRender();
      },
      getCharacterFocusCenter() {
        const eng = engineRef.current;
        if (!eng) return { x: 0, y: 0.92, z: 0 };
        return {
          x: Number(eng.focusCenter.x.toFixed(3)),
          y: Number(eng.focusCenter.y.toFixed(3)),
          z: Number(eng.focusCenter.z.toFixed(3)),
        };
      },
      getViewportSize() {
        const eng = engineRef.current;
        if (!eng) return { width: 1280, height: 720 };
        const size = new THREE.Vector2();
        eng.renderer.getSize(size);
        return { width: Math.max(1, Math.round(size.x)), height: Math.max(1, Math.round(size.y)) };
      },
      captureScreenshot() {
        const eng = engineRef.current;
        if (!eng) return;
        const prevPathVis = eng.cameraPathGroup.visible;
        eng.cameraPathGroup.visible = false;
        eng.renderer.render(eng.scene, eng.camera);
        const dataUrl = eng.renderer.domElement.toDataURL('image/png');
        eng.cameraPathGroup.visible = prevPathVis;
        eng.requestRender();
        const link = document.createElement('a');
        link.download = `motionlab-frame-${eng.currentTime.toFixed(2)}s.png`;
        link.href = dataUrl;
        link.click();
      },
      async exportFrame(options: ExportFrameOptions) {
        const eng = engineRef.current;
        if (!eng) throw new Error('3D viewport is not ready yet.');

        const prevSize = new THREE.Vector2();
        eng.renderer.getSize(prevSize);
        const prevPixelRatio = eng.renderer.getPixelRatio();
        const prevAspect = eng.camera.aspect;
        const prevStageVis = eng.stageGroup.visible;
        const prevGridVis = eng.gridHelper.visible;
        const prevPathVis = eng.cameraPathGroup.visible;

        eng.isExporting = true;
        try {
          const targetW = options.width ? Math.round(options.width) : Math.max(1, Math.round(prevSize.x));
          const targetH = options.height ? Math.round(options.height) : Math.max(1, Math.round(prevSize.y));

          const includePath = Boolean(options.includePath);
          if (includePath) {
            syncPathVisualizerRef.current?.(true);
          }
          eng.cameraPathGroup.visible = includePath;

          if (options.includeGrid !== undefined) {
            eng.stageGroup.visible = options.includeGrid;
            eng.gridHelper.visible = options.includeGrid;
          }
          if (targetW !== Math.round(prevSize.x) || targetH !== Math.round(prevSize.y)) {
            eng.renderer.setPixelRatio(1);
            eng.renderer.setSize(targetW, targetH, false);
            eng.camera.aspect = targetW / targetH;
            eng.camera.updateProjectionMatrix();
          }

          eng.renderer.render(eng.scene, eng.camera);
          const mime = options.format === 'jpeg' ? 'image/jpeg' : 'image/png';
          const quality = options.format === 'jpeg' ? 0.94 : undefined;
          const dataUrl = eng.renderer.domElement.toDataURL(mime, quality);

          const link = document.createElement('a');
          link.download =
            options.filename ||
            `motionlab-frame-${eng.currentTime.toFixed(2)}s.${options.format === 'jpeg' ? 'jpg' : 'png'}`;
          link.href = dataUrl;
          link.click();
        } finally {
          eng.stageGroup.visible = prevStageVis;
          eng.gridHelper.visible = prevGridVis;
          eng.cameraPathGroup.visible = prevPathVis;
          eng.renderer.setPixelRatio(prevPixelRatio);
          eng.renderer.setSize(Math.max(1, prevSize.x), Math.max(1, prevSize.y), false);
          eng.camera.aspect = prevAspect;
          eng.camera.updateProjectionMatrix();
          eng.isExporting = false;
          syncPathVisualizerRef.current?.(false);
          eng.requestRender();
        }
      },
      async copyFrameToClipboard(options: Omit<ExportFrameOptions, 'format' | 'filename'>) {
        const eng = engineRef.current;
        if (!eng) throw new Error('3D viewport is not ready yet.');
        if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
          throw new Error('Copying images to the clipboard is not supported in this browser.');
        }

        const prevSize = new THREE.Vector2();
        eng.renderer.getSize(prevSize);
        const prevPixelRatio = eng.renderer.getPixelRatio();
        const prevAspect = eng.camera.aspect;
        const prevStageVis = eng.stageGroup.visible;
        const prevGridVis = eng.gridHelper.visible;
        const prevPathVis = eng.cameraPathGroup.visible;

        let pngBlob: Blob;
        eng.isExporting = true;
        try {
          const targetW = options.width ? Math.round(options.width) : Math.max(1, Math.round(prevSize.x));
          const targetH = options.height ? Math.round(options.height) : Math.max(1, Math.round(prevSize.y));

          const includePath = Boolean(options.includePath);
          if (includePath) {
            syncPathVisualizerRef.current?.(true);
          }
          eng.cameraPathGroup.visible = includePath;

          if (options.includeGrid !== undefined) {
            eng.stageGroup.visible = options.includeGrid;
            eng.gridHelper.visible = options.includeGrid;
          }
          if (targetW !== Math.round(prevSize.x) || targetH !== Math.round(prevSize.y)) {
            eng.renderer.setPixelRatio(1);
            eng.renderer.setSize(targetW, targetH, false);
            eng.camera.aspect = targetW / targetH;
            eng.camera.updateProjectionMatrix();
          }

          eng.renderer.render(eng.scene, eng.camera);
          const dataUrl = eng.renderer.domElement.toDataURL('image/png');
          const base64 = dataUrl.split(',')[1] ?? '';
          const binary = atob(base64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
          }
          pngBlob = new Blob([bytes], { type: 'image/png' });
        } finally {
          eng.stageGroup.visible = prevStageVis;
          eng.gridHelper.visible = prevGridVis;
          eng.cameraPathGroup.visible = prevPathVis;
          eng.renderer.setPixelRatio(prevPixelRatio);
          eng.renderer.setSize(Math.max(1, prevSize.x), Math.max(1, prevSize.y), false);
          eng.camera.aspect = prevAspect;
          eng.camera.updateProjectionMatrix();
          eng.isExporting = false;
          syncPathVisualizerRef.current?.(false);
          eng.requestRender();
        }

        await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
      },
      async renderVideo(options: RenderVideoOptions): Promise<RenderVideoResult> {
        const eng = engineRef.current;
        if (!eng) throw new Error('3D viewport is not ready yet.');
        if (typeof MediaRecorder === 'undefined') {
          throw new Error('This browser does not support video recording via MediaRecorder.');
        }

        const canvas = eng.renderer.domElement as HTMLCanvasElement & {
          captureStream?: (fps?: number) => MediaStream;
        };
        if (typeof canvas.captureStream !== 'function') {
          throw new Error('This browser does not support canvas video capture.');
        }

        // Select best supported MIME type (prefer MP4 H.264 on Safari/iOS, WebM VP9/VP8 on Chromium/Firefox)
        const candidates = [
          { mime: 'video/mp4;codecs=avc1.42E01E', ext: 'mp4' },
          { mime: 'video/mp4', ext: 'mp4' },
          { mime: 'video/webm;codecs=vp9', ext: 'webm' },
          { mime: 'video/webm;codecs=vp8', ext: 'webm' },
          { mime: 'video/webm', ext: 'webm' },
        ];
        const chosen = candidates.find((c) => MediaRecorder.isTypeSupported(c.mime)) ?? {
          mime: '',
          ext: 'webm',
        };

        const prevSize = new THREE.Vector2();
        eng.renderer.getSize(prevSize);
        const prevPixelRatio = eng.renderer.getPixelRatio();
        const prevAspect = eng.camera.aspect;
        const prevStageVis = eng.stageGroup.visible;
        const prevPathVis = eng.cameraPathGroup.visible;
        const prevGridVis = eng.gridHelper.visible;
        const prevTime = eng.currentTime;
        const prevCamSnap: CameraStateSnapshot = {
          position: { x: eng.camera.position.x, y: eng.camera.position.y, z: eng.camera.position.z },
          target: { x: eng.controls.target.x, y: eng.controls.target.y, z: eng.controls.target.z },
          fov: eng.camera.fov,
          roll: eng.currentRoll,
        };

        eng.isExporting = true;
        propsRef.current.onPlayingChange?.(false);

        const targetW = Math.max(2, Math.round(options.width / 2) * 2);
        const targetH = Math.max(2, Math.round(options.height / 2) * 2);
        const fps = Math.max(12, Math.min(60, Math.round(options.fps)));
        const duration = Math.max(0.25, options.duration);
        const totalFrames = Math.max(2, Math.ceil(duration * fps));
        const frameIntervalMs = 1000 / fps;

        let stream: MediaStream | null = null;
        let recorder: MediaRecorder | null = null;

        try {
          if (options.includePath) {
            syncPathVisualizerRef.current?.(true);
          }
          eng.cameraPathGroup.visible = options.includePath;
          eng.stageGroup.visible = options.includeGrid;
          eng.gridHelper.visible = options.includeGrid;
          eng.renderer.setPixelRatio(1);
          eng.renderer.setSize(targetW, targetH, false);
          eng.camera.aspect = targetW / targetH;
          eng.camera.updateProjectionMatrix();

          // Prefer manual frame stepping via captureStream(0) + requestFrame() for crisp deterministic output
          const manualStream = canvas.captureStream(0);
          const videoTrack = manualStream.getVideoTracks()[0] as MediaStreamTrack & {
            requestFrame?: () => void;
          };
          const useManualFrame = Boolean(videoTrack && typeof videoTrack.requestFrame === 'function');
          if (!useManualFrame) {
            manualStream.getTracks().forEach((t) => t.stop());
            stream = canvas.captureStream(fps);
          } else {
            stream = manualStream;
          }

          const recorderOpts: MediaRecorderOptions = {
            videoBitsPerSecond: options.bitrate,
          };
          if (chosen.mime) recorderOpts.mimeType = chosen.mime;

          const chunks: BlobPart[] = [];
          recorder = new MediaRecorder(stream, recorderOpts);
          recorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) chunks.push(ev.data);
          };

          const stoppedPromise = new Promise<Blob>((resolve, reject) => {
            if (!recorder) return reject(new Error('Recorder failed to initialize.'));
            recorder.onerror = () => reject(new Error('Video encoder encountered an error.'));
            recorder.onstop = () => {
              const mimeType = recorder?.mimeType || chosen.mime || 'video/webm';
              resolve(new Blob(chunks, { type: mimeType }));
            };
          });

          recorder.start();

          for (let f = 0; f < totalFrames; f++) {
            if (options.signal.aborted) {
              throw new Error('Render cancelled.');
            }
            const frameStart = performance.now();
            const t = Math.min(duration, f / fps);
            eng.currentTime = t;
            evaluateTimelineActions(eng.mixer, eng.preparedActions, t);

            if (propsRef.current.cameraKeyframes.length >= 2) {
              const snap = sampleCameraKeyframes(propsRef.current.cameraKeyframes, t, true);
              if (snap) {
                eng.currentRoll = snap.roll;
                applyCameraSnapshot(eng.camera, eng.controls, snap);
              }
            }

            if (eng.hipsBone) {
              eng.hipsBone.getWorldPosition(_tmpVec3);
              eng.contactShadow.position.set(_tmpVec3.x, 0.008, _tmpVec3.z);
            }

            eng.renderer.render(eng.scene, eng.camera);
            if (useManualFrame && videoTrack.requestFrame) {
              videoTrack.requestFrame();
            }

            options.onProgress(((f + 1) / totalFrames) * 100, f + 1, totalFrames);

            // Pace frames against real wall-clock elapsed time so MediaRecorder timestamps match true 1x playback speed
            const elapsed = performance.now() - frameStart;
            const waitMs = Math.max(0, frameIntervalMs - elapsed);
            await new Promise((res) => setTimeout(res, waitMs));
          }

          if (recorder.state !== 'inactive') {
            recorder.stop();
          }

          const blob = await stoppedPromise;
          const finalMime = blob.type || chosen.mime || 'video/webm';
          const ext = finalMime.includes('mp4') ? 'mp4' : 'webm';
          return { blob, mimeType: finalMime, ext };
        } finally {
          if (recorder && recorder.state !== 'inactive') {
            try {
              recorder.stop();
            } catch {
              // ignore
            }
          }
          if (stream) {
            stream.getTracks().forEach((t) => t.stop());
          }
          eng.stageGroup.visible = prevStageVis;
          eng.cameraPathGroup.visible = prevPathVis;
          eng.gridHelper.visible = prevGridVis;
          eng.renderer.setPixelRatio(prevPixelRatio);
          eng.renderer.setSize(Math.max(1, prevSize.x), Math.max(1, prevSize.y), false);
          eng.camera.aspect = prevAspect;
          eng.camera.updateProjectionMatrix();
          eng.currentTime = prevTime;
          evaluateTimelineActions(eng.mixer, eng.preparedActions, prevTime);
          eng.currentRoll = prevCamSnap.roll;
          applyCameraSnapshot(eng.camera, eng.controls, prevCamSnap);
          eng.isExporting = false;
          syncPathVisualizerRef.current?.(false);
          eng.requestRender();
        }
      },
    }));

    // Initialize WebGL scene once
    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = detectSoftwareWebGL();
      const width = container.clientWidth || 1280;
      const height = container.clientHeight || 720;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x111317);
      scene.fog = new THREE.FogExp2(0x111317, 0.068);

      const camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 80);
      camera.position.copy(CAMERA_PRESETS.threeQuarter.pos);

      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.appendChild(renderer.domElement);

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        setContextLost(true);
      };
      const handleContextRestored = () => {
        setContextLost(false);
        requestRender();
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

      // Procedural studio environment reflections
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      pmremGenerator.dispose();

      // Balanced 3-point warm/cool lighting rig
      const hemiLight = new THREE.HemisphereLight(0xbdd1ea, 0x22262e, 0.95);
      hemiLight.position.set(0, 8, 0);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.35);
      keyLight.position.set(3.6, 5.8, 3.8);
      keyLight.castShadow = !isSoftwareGl;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 16;
      keyLight.shadow.camera.left = -2.8;
      keyLight.shadow.camera.right = 2.8;
      keyLight.shadow.camera.top = 2.8;
      keyLight.shadow.camera.bottom = -2.8;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x88b4ea, 1.15);
      rimLight.position.set(-3.2, 3.4, -3.5);
      scene.add(rimLight);

      // Floor stage & procedural grid
      const stageGroup = new THREE.Group();
      scene.add(stageGroup);

      const floorTex = createStudioFloorTexture(renderer.capabilities.getMaxAnisotropy());
      const floorGeo = new THREE.CircleGeometry(14, 64);
      const floorMat = new THREE.MeshStandardMaterial({
        map: floorTex,
        color: 0xffffff,
        roughness: 0.86,
        metalness: 0.06,
      });
      const floorMesh = new THREE.Mesh(floorGeo, floorMat);
      floorMesh.rotation.x = -Math.PI / 2;
      floorMesh.receiveShadow = true;
      stageGroup.add(floorMesh);

      const gridHelper = new THREE.GridHelper(12, 24, 0x3b4352, 0x22262f);
      gridHelper.position.y = 0.004;
      const gridMats = Array.isArray(gridHelper.material)
        ? gridHelper.material
        : [gridHelper.material];
      for (const gm of gridMats) {
        gm.transparent = true;
        gm.opacity = 0.42;
      }
      stageGroup.add(gridHelper);

      const ringGeo = new THREE.RingGeometry(0.68, 0.70, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const centerRing = new THREE.Mesh(ringGeo, ringMat);
      centerRing.rotation.x = -Math.PI / 2;
      centerRing.position.y = 0.006;
      stageGroup.add(centerRing);

      const contactTex = createContactShadowTexture();
      const contactGeo = new THREE.PlaneGeometry(1.35, 1.35);
      const contactMat = new THREE.MeshBasicMaterial({
        map: contactTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.85,
      });
      const contactShadow = new THREE.Mesh(contactGeo, contactMat);
      contactShadow.rotation.x = -Math.PI / 2;
      contactShadow.position.y = 0.008;
      stageGroup.add(contactShadow);

      // 3D Camera Path Visualizer Group
      const cameraPathGroup = new THREE.Group();
      cameraPathGroup.name = 'CameraPathVisualizer';
      scene.add(cameraPathGroup);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.07;
      controls.minDistance = 0.8;
      controls.maxDistance = 14.0;
      controls.maxPolarAngle = Math.PI * 0.495;
      controls.target.copy(CAMERA_PRESETS.threeQuarter.target);
      controls.update();

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      let frameId = 0;
      let disposed = false;
      let renderBusy = false;
      let renderDirty = false;
      let lastTickTime = performance.now();

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || !gl.fenceSync) {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      }

      function needsContinuousFrame(): boolean {
        const eng = engineRef.current;
        if (!eng) return false;
        if (eng.transitioningCamera) return true;
        if (propsRef.current.isPlaying && propsRef.current.timelineDuration > 0) {
          return true;
        }
        return false;
      }

      function renderOnce() {
        if (disposed) return;
        const eng = engineRef.current;
        if (!eng || eng.isExporting) {
          renderBusy = false;
          return;
        }

        const now = performance.now();
        const delta = Math.min((now - lastTickTime) / 1000, 0.1);
        lastTickTime = now;

        const dur = Math.max(propsRef.current.timelineDuration, 0.01);

        // Advance timeline playhead
        if (propsRef.current.isPlaying) {
          const dt = delta * propsRef.current.playbackSpeed;
          const mode = propsRef.current.loopMode;
          let nextT = eng.currentTime + dt * eng.pingPongDir;

          if (mode === 'repeat') {
            if (nextT >= dur) nextT = nextT % dur;
            if (nextT < 0) nextT = dur - (-nextT % dur);
            eng.pingPongDir = 1;
          } else if (mode === 'pingpong') {
            if (nextT >= dur) {
              nextT = dur;
              eng.pingPongDir = -1;
            } else if (nextT <= 0) {
              nextT = 0;
              eng.pingPongDir = 1;
            }
          } else {
            if (nextT >= dur) {
              nextT = dur;
              propsRef.current.onPlayingChange?.(false);
            }
            eng.pingPongDir = 1;
          }

          eng.currentTime = nextT;
          const activeId = evaluateTimelineActions(eng.mixer, eng.preparedActions, nextT);
          eng.lastActiveClipId = activeId;

          if (now - eng.lastTimeEmit > 33) {
            eng.lastTimeEmit = now;
            propsRef.current.onTimeUpdate?.(nextT, dur, activeId);
          }
        }

        // Follow Camera Keyframes if enabled and at least 2 keyframes exist
        if (
          propsRef.current.cameraFollowEnabled &&
          propsRef.current.cameraKeyframes.length >= 2 &&
          !eng.transitioningCamera
        ) {
          const snap = sampleCameraKeyframes(
            propsRef.current.cameraKeyframes,
            eng.currentTime,
            true
          );
          if (snap) {
            eng.currentRoll = snap.roll;
            applyCameraSnapshot(camera, controls, snap);
          }
        } else if (eng.transitioningCamera) {
          const lambda = 7.5;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, eng.camGoalPos.x, lambda, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, eng.camGoalPos.y, lambda, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, eng.camGoalPos.z, lambda, delta);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, eng.camGoalTarget.x, lambda, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, eng.camGoalTarget.y, lambda, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, eng.camGoalTarget.z, lambda, delta);
          camera.up.copy(_worldUp);

          if (
            camera.position.distanceTo(eng.camGoalPos) < 0.01 &&
            controls.target.distanceTo(eng.camGoalTarget) < 0.01
          ) {
            camera.position.copy(eng.camGoalPos);
            controls.target.copy(eng.camGoalTarget);
            eng.transitioningCamera = false;
          }
        }

        // Track contact shadow beneath hips
        if (eng.hipsBone) {
          eng.hipsBone.getWorldPosition(_tmpVec3);
          eng.contactShadow.position.set(_tmpVec3.x, 0.008, _tmpVec3.z);
        }

        if (!propsRef.current.cameraFollowEnabled || propsRef.current.cameraKeyframes.length < 2) {
          controls.update();
        }
        renderer.render(scene, camera);

        const finish = () => {
          renderBusy = false;
          if (disposed) return;
          if (renderDirty || needsContinuousFrame()) {
            renderDirty = false;
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(finish);
        else finish();
      }

      function requestRender() {
        if (disposed) return;
        if (renderBusy) {
          renderDirty = true;
          return;
        }
        renderBusy = true;
        frameId = requestAnimationFrame(renderOnce);
      }

      controls.addEventListener('start', () => {
        if (engineRef.current) {
          engineRef.current.transitioningCamera = false;
          engineRef.current.currentRoll = 0;
          camera.up.copy(_worldUp);
        }
        if (propsRef.current.cameraFollowEnabled && propsRef.current.cameraKeyframes.length >= 2) {
          propsRef.current.onManualCameraInteract?.();
        }
      });
      controls.addEventListener('change', requestRender);

      const handleResize = () => {
        if (disposed || !container) return;
        const w = Math.max(container.clientWidth, 1);
        const h = Math.max(container.clientHeight, 1);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      };

      const resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
      window.addEventListener('resize', handleResize);

      engineRef.current = {
        scene,
        camera,
        renderer,
        controls,
        stageGroup,
        gridHelper,
        contactShadow,
        cameraPathGroup,
        activeRoot: null,
        skeletonHelper: null,
        rigBuild: null,
        mixer: null,
        preparedActions: [],
        hipsBone: null,
        focusCenter: new THREE.Vector3(0, 0.92, 0),
        characterBuffers: new Map(),
        isSoftwareGl,
        transitioningCamera: false,
        camGoalPos: CAMERA_PRESETS.threeQuarter.pos.clone(),
        camGoalTarget: CAMERA_PRESETS.threeQuarter.target.clone(),
        currentTime: 0,
        currentRoll: 0,
        pingPongDir: 1,
        currentFps: 30,
        lastTimeEmit: 0,
        lastActiveClipId: null,
        loadSeq: 0,
        isExporting: false,
        requestRender,
      };

      const clearCameraPath = () => {
        while (cameraPathGroup.children.length > 0) {
          const child = cameraPathGroup.children[0];
          cameraPathGroup.remove(child);
          const mesh = child as THREE.Mesh | THREE.Line;
          if (mesh.geometry) mesh.geometry.dispose();
          if (mesh.material) {
            if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
            else mesh.material.dispose();
          }
        }
      };

      const syncPathVisualizer = (forceShow = false) => {
        const eng = engineRef.current;
        if (!eng) return;
        clearCameraPath();
        const kfs = propsRef.current.cameraKeyframes;
        if (!(forceShow || propsRef.current.showCameraPath) || kfs.length === 0) {
          cameraPathGroup.visible = false;
          eng.requestRender();
          return;
        }
        cameraPathGroup.visible = true;

        if (kfs.length >= 2) {
          const pts = sampleCameraPathPoints(kfs, 18);
          const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
          const lineMat = new THREE.LineBasicMaterial({
            color: 0xf59e0b,
            transparent: true,
            opacity: 0.72,
          });
          cameraPathGroup.add(new THREE.Line(lineGeo, lineMat));
        }

        const markerGeo = new THREE.OctahedronGeometry(0.065, 0);
        const selMarkerGeo = new THREE.OctahedronGeometry(0.105, 0);
        const normalMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
        const selectedMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

        for (const kf of kfs) {
          const isSelected = kf.id === propsRef.current.selectedKeyframeId;
          const m = new THREE.Mesh(
            isSelected ? selMarkerGeo : markerGeo,
            isSelected ? selectedMat : normalMat
          );
          m.position.set(kf.position.x, kf.position.y, kf.position.z);
          cameraPathGroup.add(m);
        }
        eng.requestRender();
      };
      syncPathVisualizerRef.current = syncPathVisualizer;

      const clearActiveRig = () => {
        const eng = engineRef.current;
        if (!eng) return;
        if (eng.mixer) {
          eng.mixer.stopAllAction();
          eng.mixer = null;
        }
        eng.preparedActions = [];
        eng.hipsBone = null;
        if (eng.skeletonHelper) {
          eng.scene.remove(eng.skeletonHelper);
          eng.skeletonHelper.dispose();
          eng.skeletonHelper = null;
        }
        if (eng.rigBuild) {
          eng.rigBuild.dispose();
          eng.rigBuild = null;
        }
        if (eng.activeRoot) {
          eng.scene.remove(eng.activeRoot);
          disposeObjectResources(eng.activeRoot);
          eng.activeRoot = null;
        }
      };

      const mountTimeline = async (
        clips: TimelineClip[],
        mode: RigMode,
        inPlaceFlag: boolean
      ) => {
        const eng = engineRef.current;
        if (!eng || disposed || clips.length === 0) return;

        const seq = ++eng.loadSeq;
        const loader = new FBXLoader();
        propsRef.current.onError?.(null);

        // Parse each clip's FBX
        const parsedEntries: {
          clip: TimelineClip;
          group: THREE.Group;
          rawClip: THREE.AnimationClip | null;
          hasMesh: boolean;
        }[] = [];

        for (const clip of clips) {
          try {
            const g = loader.parse(clip.buffer.slice(0), '');
            parsedEntries.push({
              clip,
              group: g,
              rawClip: g.animations?.[0] ?? null,
              hasMesh: hasRenderableMesh(g),
            });
          } catch (err) {
            if (seq !== eng.loadSeq) return;
            propsRef.current.onError?.(
              `Could not parse "${clip.title}": ${err instanceof Error ? err.message : 'invalid FBX'}`
            );
          }
        }

        if (parsedEntries.length === 0 || seq !== eng.loadSeq || disposed) return;

        const meshEntry = parsedEntries.find((e) => e.hasMesh);
        const primaryEntry = meshEntry ?? parsedEntries[0];

        let displayRoot: THREE.Group = primaryEntry.group;
        let activeRigLabel = primaryEntry.hasMesh ? 'Embedded Mesh' : 'Studio Mannequin';
        let rigBuild: RigBuildResult | null = null;
        let retargetedBase = false;

        // If user selected one of the 5 Mixamo FBX character models on skeleton-only clips
        if (mode in CHARACTER_PRESETS && !primaryEntry.hasMesh) {
          const preset = CHARACTER_PRESETS[mode as CharacterPresetId];
          let charBuf = eng.characterBuffers.get(preset.id);
          if (!charBuf) {
            propsRef.current.onCharacterLoading?.(true, preset.label);
            try {
              const res = await fetchFbxViaProxy(preset.url);
              if (!res.ok) {
                const payload = await res.json().catch(() => ({}));
                throw new Error(payload.error || `HTTP ${res.status}`);
              }
              charBuf = await res.arrayBuffer();
              eng.characterBuffers.set(preset.id, charBuf);
            } catch (err) {
              if (seq !== eng.loadSeq) return;
              propsRef.current.onCharacterLoading?.(false);
              propsRef.current.onError?.(
                `Could not load ${preset.label} (${err instanceof Error ? err.message : 'network error'}). Using Studio Mannequin.`
              );
              charBuf = undefined;
            }
          }
          if (seq !== eng.loadSeq) return;
          propsRef.current.onCharacterLoading?.(false);

          if (charBuf) {
            try {
              const charGroup = loader.parse(charBuf.slice(0), '');
              enhanceImportedMaterials(charGroup);
              displayRoot = charGroup;
              activeRigLabel = preset.label;
              retargetedBase = true;
            } catch {
              // Fall back cleanly to Studio Mannequin
            }
          }
        }

        if (seq !== eng.loadSeq || disposed) return;

        clearActiveRig();

        const metrics = measureRigMetrics(displayRoot);
        displayRoot.scale.setScalar(metrics.scaleFactor);

        if (primaryEntry.hasMesh && !retargetedBase) {
          enhanceImportedMaterials(displayRoot);
          activeRigLabel = 'Embedded Mesh';
        } else if (!retargetedBase && mode !== 'skeleton') {
          rigBuild = buildArticulatedMannequin(displayRoot, metrics.scaleFactor);
          activeRigLabel = 'Studio Mannequin';
        } else if (!retargetedBase && mode === 'skeleton') {
          activeRigLabel = 'Skeleton Only';
        }

        // Anchor displayRoot cleanly at X=0, Z=0 with safe rest-pose grounding only
        displayRoot.position.set(0, 0, 0);
        displayRoot.updateMatrixWorld(true);
        const groundedMetrics = measureRigMetrics(displayRoot);
        const bones = collectBones(displayRoot);

        eng.scene.add(displayRoot);
        eng.activeRoot = displayRoot;
        eng.rigBuild = rigBuild;
        eng.hipsBone = groundedMetrics.hipsBone;

        if (bones.length > 0) {
          const skelHelper = new THREE.SkeletonHelper(displayRoot);
          const skelMat = skelHelper.material as THREE.LineBasicMaterial;
          skelMat.color.setHex(mode === 'skeleton' ? 0xf59e0b : 0x5eead4);
          skelMat.depthTest = mode === 'skeleton';
          skelMat.transparent = true;
          skelMat.opacity = mode === 'skeleton' ? 0.95 : 0.65;
          skelHelper.renderOrder = 999;
          skelHelper.visible = propsRef.current.showSkeleton || mode === 'skeleton';
          eng.scene.add(skelHelper);
          eng.skeletonHelper = skelHelper;
        }

        // Shared canonical Hips Y anchor for ALL clips on the timeline so transitions never jump in X, Y, or Z
        const refHipsY =
          groundedMetrics.hipsBone && Math.abs(groundedMetrics.hipsBone.position.y) > 0.01
            ? groundedMetrics.hipsBone.position.y
            : metrics.scaleFactor > 0
            ? 0.99 / metrics.scaleFactor
            : 99;

        // Retarget all timeline clips onto displayRoot's AnimationMixer
        const mixer = new THREE.AnimationMixer(displayRoot);
        const prepared: PreparedClipAction[] = [];

        for (const entry of parsedEntries) {
          if (!entry.rawClip) continue;
          const needsRetarget = entry.group !== displayRoot;
          const matchedClip = needsRetarget
            ? retargetMixamoClip(entry.rawClip, entry.group, displayRoot)
            : entry.rawClip;
          const processed = applyInPlaceFilter(matchedClip, inPlaceFlag, refHipsY);
          // Give each timeline instance a unique clip name so two copies of the same FBX never collide
          processed.name = `${entry.clip.id}`;

          const action = mixer.clipAction(processed);
          action.setLoop(THREE.LoopOnce, 1);
          action.clampWhenFinished = true;
          action.play();
          action.enabled = false;
          action.setEffectiveWeight(0);

          prepared.push({
            clip: entry.clip,
            action,
            rawDuration: Math.max(processed.duration, 0.05),
          });
        }

        // Clean up unused temporary parsed source groups
        for (const entry of parsedEntries) {
          if (entry.group !== displayRoot) {
            disposeObjectResources(entry.group);
          }
        }

        eng.mixer = mixer;
        eng.preparedActions = prepared;
        eng.currentFps = parsedEntries[0].clip.fps || 30;

        // Evaluate immediately at current playhead time
        const safeTime = Math.min(eng.currentTime, Math.max(propsRef.current.timelineDuration, 0.01));
        eng.currentTime = safeTime;
        const activeId = evaluateTimelineActions(mixer, prepared, safeTime);
        eng.lastActiveClipId = activeId;

        displayRoot.updateMatrixWorld(true);

        if (eng.hipsBone) {
          eng.hipsBone.getWorldPosition(_tmpVec3);
          eng.focusCenter.set(0, THREE.MathUtils.clamp(_tmpVec3.y, 0.72, 1.08), 0);
          eng.contactShadow.position.set(_tmpVec3.x, 0.008, _tmpVec3.z);
        } else {
          eng.focusCenter.set(0, 0.92, 0);
          eng.contactShadow.position.set(0, 0.008, 0);
        }

        propsRef.current.onMetadata?.({
          boneCount: bones.length,
          clipNames: prepared.map((p) => p.clip.title),
          activeClipName: primaryEntry.clip.title,
          duration: propsRef.current.timelineDuration,
          fpsEstimate: eng.currentFps,
          hasEmbeddedMesh: primaryEntry.hasMesh && !retargetedBase,
          activeRigLabel,
        });
        propsRef.current.onTimeUpdate?.(safeTime, propsRef.current.timelineDuration, activeId);
        eng.requestRender();
      };

      mountTimelineRef.current = mountTimeline;
      syncPathVisualizer();
      requestRender();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        resizeObserver.disconnect();
        window.removeEventListener('resize', handleResize);
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
        clearCameraPath();
        clearActiveRig();
        controls.dispose();
        floorGeo.dispose();
        floorMat.dispose();
        floorTex.dispose();
        ringGeo.dispose();
        ringMat.dispose();
        contactGeo.dispose();
        contactMat.dispose();
        contactTex.dispose();
        envRT.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
        engineRef.current = null;
      };
    }, []);

    // Rebuild mixer & mounted rig when clip list, rig mode, or in-place lock changes
    useEffect(() => {
      if (timelineClips.length === 0 || !mountTimelineRef.current) return;
      mountTimelineRef.current(timelineClips, rigMode, inPlace);
    }, [clipsSignature, rigMode, inPlace]);

    // Update timing/startTime/crossfade on existing preparedActions without re-parsing FBX buffers!
    useEffect(() => {
      const eng = engineRef.current;
      if (!eng) return;
      const byId = new Map(timelineClips.map((c) => [c.id, c]));
      for (const p of eng.preparedActions) {
        const updated = byId.get(p.clip.id);
        if (updated) {
          p.clip = updated;
        }
      }
      eng.preparedActions.sort((a, b) => a.clip.startTime - b.clip.startTime);
      evaluateTimelineActions(eng.mixer, eng.preparedActions, eng.currentTime);
      eng.requestRender();
    }, [timelineClips]);

    // Wake render loop when play state or speed changes
    useEffect(() => {
      engineRef.current?.requestRender();
    }, [isPlaying, playbackSpeed, loopMode, cameraFollowEnabled]);

    // Sync skeleton overlay visibility
    useEffect(() => {
      const eng = engineRef.current;
      if (!eng) return;
      if (eng.skeletonHelper) {
        eng.skeletonHelper.visible = showSkeleton || rigMode === 'skeleton';
      }
      eng.requestRender();
    }, [showSkeleton, rigMode]);

    // Sync floor grid visibility
    useEffect(() => {
      const eng = engineRef.current;
      if (!eng) return;
      eng.gridHelper.visible = showGrid;
      eng.requestRender();
    }, [showGrid]);

    // Sync 3D camera path visualizer
    useEffect(() => {
      syncPathVisualizerRef.current?.();
    }, [cameraKeyframes, selectedKeyframeId, showCameraPath]);

    return (
      <div className="relative w-full h-full overflow-hidden bg-[#111317]">
        <div ref={mountRef} className="w-full h-full" />
        {contextLost && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#111317]/95 text-center p-6 z-30">
            <div className="max-w-sm">
              <p className="text-base font-semibold text-white mb-2">
                WebGL Context Paused
              </p>
              <p className="text-sm text-[#9aa3b2]">
                The 3D renderer temporarily lost GPU context. It will resume automatically once restored.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }
);
