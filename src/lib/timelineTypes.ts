import * as THREE from 'three';

export type CameraEasing =
  | 'smooth'
  | 'linear'
  | 'easeIn'
  | 'easeOut'
  | 'easeInOut'
  | 'bounce';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface CameraKeyframe {
  id: string;
  time: number;
  position: Vec3Tuple;
  target: Vec3Tuple;
  fov: number;
  roll: number; // degrees, for dynamic Dutch tilt
  easing: CameraEasing;
  label?: string;
}

export interface CameraStateSnapshot {
  position: Vec3Tuple;
  target: Vec3Tuple;
  fov: number;
  roll: number;
}

export interface TimelineClip {
  id: string;
  title: string;
  description: string;
  url: string;
  filename: string;
  buffer: ArrayBuffer;
  startTime: number;
  duration: number;
  fps: number;
  crossfade: number; // seconds
}

export const CAMERA_EASINGS: { id: CameraEasing; label: string }[] = [
  { id: 'smooth', label: 'Smooth' },
  { id: 'linear', label: 'Linear' },
  { id: 'easeIn', label: 'Ease In' },
  { id: 'easeOut', label: 'Ease Out' },
  { id: 'easeInOut', label: 'Ease In-Out' },
  { id: 'bounce', label: 'Bounce' },
];

export function createId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

/**
 * Computes total duration of the timeline from all animation clips and camera keyframes.
 */
export function computeTimelineDuration(
  clips: TimelineClip[],
  cameraKeyframes: CameraKeyframe[],
  fallbackDuration: number
): number {
  let maxEnd = 0;
  for (const clip of clips) {
    maxEnd = Math.max(maxEnd, clip.startTime + Math.max(clip.duration, 0.1));
  }
  for (const kf of cameraKeyframes) {
    maxEnd = Math.max(maxEnd, kf.time);
  }
  if (maxEnd <= 0) return Math.max(fallbackDuration, 4);
  return maxEnd;
}

/**
 * Easing functions for segment interpolation from keyframe[i] -> keyframe[i+1].
 */
export function applyCameraEasing(t: number, easing: CameraEasing): number {
  const x = Math.max(0, Math.min(1, t));
  switch (easing) {
    case 'linear':
      return x;
    case 'easeIn':
      return x * x * x;
    case 'easeOut':
      return 1 - Math.pow(1 - x, 3);
    case 'easeInOut':
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    case 'smooth':
      // Smoothstep (C1 continuous)
      return x * x * (3 - 2 * x);
    case 'bounce': {
      // Overshooting spring-like bounce landing (easeOutBack / subtle bounce settle)
      const n1 = 7.5625;
      const d1 = 2.75;
      if (x < 1 / d1) {
        return n1 * x * x;
      } else if (x < 2 / d1) {
        const xm = x - 1.5 / d1;
        return n1 * xm * xm + 0.75;
      } else if (x < 2.5 / d1) {
        const xm = x - 2.25 / d1;
        return n1 * xm * xm + 0.9375;
      } else {
        const xm = x - 2.625 / d1;
        return n1 * xm * xm + 0.984375;
      }
    }
    default:
      return x;
  }
}

export function sortCameraKeyframes(kfs: CameraKeyframe[]): CameraKeyframe[] {
  return [...kfs].sort((a, b) => a.time - b.time);
}

/**
 * Evaluates exact camera position, target, FOV, and roll at time `t` along a sorted keyframe list.
 *
 * Key smoothness fix:
 * - For multi-waypoint runs (3+ keyframes) whose intermediate keyframes use `'smooth'` easing
 *   (such as Orbit, Helix, Flyover, Drone, Figure-8, S-Curve), we evaluate a SINGLE continuous
 *   arc-length-parameterized `THREE.CatmullRomCurve3` (with automatic closed-loop wraparound
 *   when start ≈ end). This completely eliminates the velocity drop / micro-pause at every waypoint!
 * - Per-segment easing (`easeIn`, `easeOut`, `easeInOut`, `bounce`, `linear`) is applied precisely
 *   when explicitly selected (e.g. Bounce In, Snap Zoom, 4-Angle Showcase, or custom user keys).
 */
function buildContinuousSmoothCurves(sorted: CameraKeyframe[]): {
  posCurve: THREE.CatmullRomCurve3;
  tgtCurve: THREE.CatmullRomCurve3;
  isClosed: boolean;
} {
  const first = sorted[0].position;
  const last = sorted[sorted.length - 1].position;
  const dist = Math.hypot(last.x - first.x, last.y - first.y, last.z - first.z);
  const isClosed = sorted.length >= 4 && dist < 0.25;

  const baseKfs = isClosed ? sorted.slice(0, -1) : sorted;
  const posPts = baseKfs.map((k) => new THREE.Vector3(k.position.x, k.position.y, k.position.z));
  const tgtPts = baseKfs.map((k) => new THREE.Vector3(k.target.x, k.target.y, k.target.z));

  const posCurve = new THREE.CatmullRomCurve3(posPts, isClosed, 'centripetal', 0.5);
  const tgtCurve = new THREE.CatmullRomCurve3(tgtPts, isClosed, 'centripetal', 0.5);
  return { posCurve, tgtCurve, isClosed };
}

function isContinuousSmoothPath(sorted: CameraKeyframe[]): boolean {
  if (sorted.length < 3) return false;
  // Treat as continuous constant-velocity spline if all transitions after keyframe 0 are 'smooth'
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].easing !== 'smooth') return false;
  }
  return true;
}

export function sampleCameraKeyframes(
  keyframes: CameraKeyframe[],
  time: number,
  useSpline = true
): CameraStateSnapshot | null {
  if (keyframes.length === 0) return null;
  const sorted = sortCameraKeyframes(keyframes);

  if (sorted.length === 1 || time <= sorted[0].time) {
    const first = sorted[0];
    return {
      position: { ...first.position },
      target: { ...first.target },
      fov: first.fov,
      roll: first.roll,
    };
  }

  const last = sorted[sorted.length - 1];
  if (time >= last.time) {
    return {
      position: { ...last.position },
      target: { ...last.target },
      fov: last.fov,
      roll: last.roll,
    };
  }

  // Continuous arc-length Catmull-Rom spline for buttery-smooth multi-waypoint paths (ZERO pauses!)
  if (useSpline && isContinuousSmoothPath(sorted)) {
    const t0 = sorted[0].time;
    const tEnd = last.time;
    const globalSpan = Math.max(tEnd - t0, 0.0001);
    const u = Math.max(0, Math.min(1, (time - t0) / globalSpan));

    const { posCurve, tgtCurve } = buildContinuousSmoothCurves(sorted);
    const p = posCurve.getPointAt(u);
    const tg = tgtCurve.getPointAt(u);

    // Linearly interpolate FOV and Roll across the surrounding time segment
    let idx = 0;
    for (let i = 0; i < sorted.length - 1; i++) {
      if (time >= sorted[i].time && time <= sorted[i + 1].time) {
        idx = i;
        break;
      }
    }
    const k1 = sorted[idx];
    const k2 = sorted[idx + 1];
    const segU = Math.max(0, Math.min(1, (time - k1.time) / Math.max(k2.time - k1.time, 0.0001)));

    return {
      position: { x: p.x, y: p.y, z: p.z },
      target: { x: tg.x, y: tg.y, z: tg.z },
      fov: k1.fov + (k2.fov - k1.fov) * segU,
      roll: k1.roll + (k2.roll - k1.roll) * segU,
    };
  }

  // Locate surrounding segment [i, i+1] for explicitly eased or 2-keyframe moves
  let idx = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    if (time >= sorted[i].time && time <= sorted[i + 1].time) {
      idx = i;
      break;
    }
  }

  const k1 = sorted[idx];
  const k2 = sorted[idx + 1];
  const span = Math.max(k2.time - k1.time, 0.0001);
  const rawT = (time - k1.time) / span;
  // Use linear parameter (constant velocity) if this single segment in a mixed path is 'smooth'
  const effectiveEasing = k2.easing === 'smooth' && sorted.length >= 3 ? 'linear' : k2.easing;
  const easedT = applyCameraEasing(rawT, effectiveEasing);

  const target: Vec3Tuple = {
    x: k1.target.x + (k2.target.x - k1.target.x) * easedT,
    y: k1.target.y + (k2.target.y - k1.target.y) * easedT,
    z: k1.target.z + (k2.target.z - k1.target.z) * easedT,
  };
  const fov = k1.fov + (k2.fov - k1.fov) * easedT;
  const roll = k1.roll + (k2.roll - k1.roll) * easedT;

  if (useSpline && sorted.length >= 3 && k2.easing !== 'linear' && k2.easing !== 'bounce') {
    const k0 = sorted[Math.max(0, idx - 1)];
    const k3 = sorted[Math.min(sorted.length - 1, idx + 2)];
    const t2 = easedT * easedT;
    const t3 = t2 * easedT;
    const evalAxis = (a: number, b: number, c: number, d: number) =>
      0.5 *
      (2 * b +
        (-a + c) * easedT +
        (2 * a - 5 * b + 4 * c - d) * t2 +
        (-a + 3 * b - 3 * c + d) * t3);

    return {
      position: {
        x: evalAxis(k0.position.x, k1.position.x, k2.position.x, k3.position.x),
        y: evalAxis(k0.position.y, k1.position.y, k2.position.y, k3.position.y),
        z: evalAxis(k0.position.z, k1.position.z, k2.position.z, k3.position.z),
      },
      target,
      fov,
      roll,
    };
  }

  return {
    position: {
      x: k1.position.x + (k2.position.x - k1.position.x) * easedT,
      y: k1.position.y + (k2.position.y - k1.position.y) * easedT,
      z: k1.position.z + (k2.position.z - k1.position.z) * easedT,
    },
    target,
    fov,
    roll,
  };
}

/**
 * Generates sampled 3D points along the interpolated camera path for Three.js visualization.
 */
export function sampleCameraPathPoints(
  keyframes: CameraKeyframe[],
  samplesPerSegment = 18
): THREE.Vector3[] {
  if (keyframes.length < 2) return [];
  const sorted = sortCameraKeyframes(keyframes);
  const start = sorted[0].time;
  const end = sorted[sorted.length - 1].time;
  const totalSamples = Math.max(24, (sorted.length - 1) * samplesPerSegment);
  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= totalSamples; i++) {
    const t = start + ((end - start) * i) / totalSamples;
    const sample = sampleCameraKeyframes(sorted, t, true);
    if (sample) {
      points.push(new THREE.Vector3(sample.position.x, sample.position.y, sample.position.z));
    }
  }
  return points;
}
