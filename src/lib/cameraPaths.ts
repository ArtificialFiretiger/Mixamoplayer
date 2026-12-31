import {
  createId,
  type CameraEasing,
  type CameraKeyframe,
  type Vec3Tuple,
} from './timelineTypes';

export type CameraPathCategory =
  | 'All'
  | 'Orbit'
  | 'Helix'
  | 'Flyover'
  | 'Zoom'
  | 'Bounce'
  | 'Dramatic';

export const CAMERA_PATH_CATEGORIES: CameraPathCategory[] = [
  'All',
  'Orbit',
  'Helix',
  'Flyover',
  'Zoom',
  'Bounce',
  'Dramatic',
];

export interface CameraPathPreset {
  id: string;
  name: string;
  category: Exclude<CameraPathCategory, 'All'>;
  description: string;
  defaultDuration: number;
  build: (duration: number, center: Vec3Tuple) => CameraKeyframe[];
}

function makeKf(
  time: number,
  x: number,
  y: number,
  z: number,
  target: Vec3Tuple,
  options?: { fov?: number; roll?: number; easing?: CameraEasing; label?: string }
): CameraKeyframe {
  return {
    id: createId('camkf'),
    time: Number(time.toFixed(3)),
    position: {
      x: Number(x.toFixed(3)),
      y: Number(y.toFixed(3)),
      z: Number(z.toFixed(3)),
    },
    target: {
      x: Number(target.x.toFixed(3)),
      y: Number(target.y.toFixed(3)),
      z: Number(target.z.toFixed(3)),
    },
    fov: options?.fov ?? 42,
    roll: options?.roll ?? 0,
    easing: options?.easing ?? 'smooth',
    label: options?.label,
  };
}

function orbitPoints(
  duration: number,
  center: Vec3Tuple,
  steps: number,
  params: {
    startAngle: number;
    endAngle: number;
    startRadius: number;
    endRadius: number;
    startY: number;
    endY: number;
    waveY?: number;
    waveFreq?: number;
    fovStart?: number;
    fovEnd?: number;
    rollAmp?: number;
    easing?: CameraEasing;
    targetYOffsetStart?: number;
    targetYOffsetEnd?: number;
  }
): CameraKeyframe[] {
  const kfs: CameraKeyframe[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const angle = params.startAngle + (params.endAngle - params.startAngle) * u;
    const radius = params.startRadius + (params.endRadius - params.startRadius) * u;
    const wave = params.waveY ? Math.sin(u * Math.PI * 2 * (params.waveFreq ?? 1)) * params.waveY : 0;
    const y = params.startY + (params.endY - params.startY) * u + wave;
    const x = center.x + Math.sin(angle) * radius;
    const z = center.z + Math.cos(angle) * radius;
    const fov =
      (params.fovStart ?? 42) + ((params.fovEnd ?? 42) - (params.fovStart ?? 42)) * u;
    const roll = params.rollAmp ? Math.sin(u * Math.PI * 2) * params.rollAmp : 0;
    const tyOff =
      (params.targetYOffsetStart ?? 0) +
      ((params.targetYOffsetEnd ?? 0) - (params.targetYOffsetStart ?? 0)) * u;

    kfs.push(
      makeKf(
        duration * u,
        x,
        y,
        z,
        { x: center.x, y: center.y + tyOff, z: center.z },
        { fov, roll, easing: i === 0 ? 'linear' : params.easing ?? 'smooth' }
      )
    );
  }
  return kfs;
}

/**
 * 30 mathematically distinct camera waypoint paths across 6 cinematic categories.
 */
export const CAMERA_PATH_LIBRARY: CameraPathPreset[] = [
  // ==================== ORBIT (6) ====================
  {
    id: 'orbit-classic-360',
    name: 'Classic 360° Orbit',
    category: 'Orbit',
    description: 'Balanced level revolution around the character.',
    defaultDuration: 6,
    build: (dur, c) =>
      orbitPoints(dur, c, 8, {
        startAngle: 0.6,
        endAngle: 0.6 + Math.PI * 2,
        startRadius: 3.6,
        endRadius: 3.6,
        startY: c.y + 0.55,
        endY: c.y + 0.55,
      }),
  },
  {
    id: 'orbit-slow-hero',
    name: 'Hero 180° Arc',
    category: 'Orbit',
    description: 'Gentle cinematic sweep from left profile to right.',
    defaultDuration: 5,
    build: (dur, c) =>
      orbitPoints(dur, c, 5, {
        startAngle: -1.35,
        endAngle: 1.35,
        startRadius: 3.3,
        endRadius: 3.3,
        startY: c.y + 0.35,
        endY: c.y + 0.55,
        easing: 'easeInOut',
      }),
  },
  {
    id: 'orbit-counter-360',
    name: 'Counter-Orbit 360°',
    category: 'Orbit',
    description: 'Reverse full revolution for energetic turns.',
    defaultDuration: 5.5,
    build: (dur, c) =>
      orbitPoints(dur, c, 8, {
        startAngle: -0.4,
        endAngle: -0.4 - Math.PI * 2,
        startRadius: 3.4,
        endRadius: 3.4,
        startY: c.y + 0.65,
        endY: c.y + 0.65,
      }),
  },
  {
    id: 'orbit-low-angle',
    name: 'Low-Angle Orbit',
    category: 'Orbit',
    description: 'Ground-skimming heroic upward-looking circle.',
    defaultDuration: 6,
    build: (dur, c) =>
      orbitPoints(dur, c, 8, {
        startAngle: 0.2,
        endAngle: 0.2 + Math.PI * 2,
        startRadius: 2.9,
        endRadius: 2.9,
        startY: 0.32,
        endY: 0.32,
        fovStart: 48,
        fovEnd: 48,
        targetYOffsetStart: 0.18,
        targetYOffsetEnd: 0.18,
      }),
  },
  {
    id: 'orbit-high-angle',
    name: 'High-Angle Orbit',
    category: 'Orbit',
    description: 'Elevated turntable overview framing full floor motion.',
    defaultDuration: 6,
    build: (dur, c) =>
      orbitPoints(dur, c, 8, {
        startAngle: 0.5,
        endAngle: 0.5 + Math.PI * 2,
        startRadius: 4.1,
        endRadius: 4.1,
        startY: c.y + 2.2,
        endY: c.y + 2.2,
        fovStart: 40,
        fovEnd: 40,
      }),
  },
  {
    id: 'orbit-pendulum',
    name: 'Pendulum Orbit',
    category: 'Orbit',
    description: 'Sways smoothly left and right across the front view.',
    defaultDuration: 5,
    build: (dur, c) => {
      const steps = 6;
      const kfs: CameraKeyframe[] = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const angle = Math.sin(u * Math.PI * 2) * 0.95;
        const r = 3.25 - Math.cos(u * Math.PI * 2) * 0.25;
        kfs.push(
          makeKf(dur * u, c.x + Math.sin(angle) * r, c.y + 0.45, c.z + Math.cos(angle) * r, c, {
            easing: 'smooth',
          })
        );
      }
      return kfs;
    },
  },

  // ==================== HELIX & SPIRAL (5) ====================
  {
    id: 'helix-rising',
    name: 'Rising Helix',
    category: 'Helix',
    description: 'Spirals upward from ankle height to overhead view.',
    defaultDuration: 6,
    build: (dur, c) =>
      orbitPoints(dur, c, 10, {
        startAngle: 0,
        endAngle: Math.PI * 2.5,
        startRadius: 3.1,
        endRadius: 3.5,
        startY: 0.28,
        endY: c.y + 2.35,
        targetYOffsetStart: -0.1,
        targetYOffsetEnd: 0.15,
      }),
  },
  {
    id: 'helix-descending',
    name: 'Descending Helix',
    category: 'Helix',
    description: 'High aerial spiral tightening down to eye level.',
    defaultDuration: 6,
    build: (dur, c) =>
      orbitPoints(dur, c, 10, {
        startAngle: 0.4,
        endAngle: 0.4 + Math.PI * 2.5,
        startRadius: 4.3,
        endRadius: 2.5,
        startY: c.y + 2.6,
        endY: c.y + 0.25,
        fovStart: 44,
        fovEnd: 38,
      }),
  },
  {
    id: 'helix-corkscrew-in',
    name: 'Corkscrew Zoom In',
    category: 'Helix',
    description: 'Inward tightening spiral homing in on the upper body.',
    defaultDuration: 5,
    build: (dur, c) =>
      orbitPoints(dur, c, 10, {
        startAngle: -0.3,
        endAngle: -0.3 + Math.PI * 2.2,
        startRadius: 4.8,
        endRadius: 1.55,
        startY: c.y + 1.1,
        endY: c.y + 0.42,
        targetYOffsetStart: 0,
        targetYOffsetEnd: 0.32,
        fovStart: 44,
        fovEnd: 36,
      }),
  },
  {
    id: 'helix-spiral-out',
    name: 'Spiral Pull-Back',
    category: 'Helix',
    description: 'Starts tight on torso and unwinds into a wide orbit.',
    defaultDuration: 5.5,
    build: (dur, c) =>
      orbitPoints(dur, c, 10, {
        startAngle: 0.2,
        endAngle: 0.2 - Math.PI * 2.0,
        startRadius: 1.55,
        endRadius: 5.1,
        startY: c.y + 0.38,
        endY: c.y + 2.05,
        targetYOffsetStart: 0.3,
        targetYOffsetEnd: 0,
      }),
  },
  {
    id: 'helix-vortex-wave',
    name: 'Double-Loop Vortex',
    category: 'Helix',
    description: 'Two fast revolutions undulating high and low.',
    defaultDuration: 6.5,
    build: (dur, c) =>
      orbitPoints(dur, c, 14, {
        startAngle: 0,
        endAngle: Math.PI * 4,
        startRadius: 3.3,
        endRadius: 2.9,
        startY: c.y + 0.9,
        endY: c.y + 0.9,
        waveY: 0.72,
        waveFreq: 2,
      }),
  },

  // ==================== FLYOVER & DRONE (6) ====================
  {
    id: 'flyover-overhead',
    name: 'Overhead Flyover',
    category: 'Flyover',
    description: 'Soars forward directly over the character from front to back.',
    defaultDuration: 4.5,
    build: (dur, c) => [
      makeKf(0, c.x - 0.3, c.y + 0.65, c.z + 4.4, c, { fov: 44 }),
      makeKf(dur * 0.3, c.x - 0.15, c.y + 2.15, c.z + 2.1, c, { fov: 46 }),
      makeKf(dur * 0.5, c.x, c.y + 3.45, c.z + 0.08, c, { fov: 50 }),
      makeKf(dur * 0.7, c.x + 0.15, c.y + 2.15, c.z - 2.1, c, { fov: 46 }),
      makeKf(dur, c.x + 0.3, c.y + 0.65, c.z - 4.4, c, { fov: 44 }),
    ],
  },
  {
    id: 'drone-diagonal-sweep',
    name: 'Diagonal Drone Sweep',
    category: 'Flyover',
    description: 'High corner-to-corner aerial glide past the subject.',
    defaultDuration: 5,
    build: (dur, c) => [
      makeKf(0, c.x - 4.5, c.y + 2.5, c.z + 3.4, c, { fov: 44 }),
      makeKf(dur * 0.35, c.x - 1.5, c.y + 1.55, c.z + 2.2, c, { fov: 40 }),
      makeKf(dur * 0.65, c.x + 1.7, c.y + 1.25, c.z + 0.4, c, { fov: 40 }),
      makeKf(dur, c.x + 4.3, c.y + 2.2, c.z - 2.8, c, { fov: 44 }),
    ],
  },
  {
    id: 'drone-reveal-rise',
    name: 'Drone Reveal Rise',
    category: 'Flyover',
    description: 'Low floor skim pulling back and climbing high.',
    defaultDuration: 5,
    build: (dur, c) => [
      makeKf(0, c.x - 0.4, 0.25, c.z + 2.2, { x: c.x, y: c.y - 0.2, z: c.z }, { fov: 48 }),
      makeKf(dur * 0.35, c.x + 0.2, c.y + 0.35, c.z + 3.1, c, { fov: 44 }),
      makeKf(dur * 0.7, c.x + 1.2, c.y + 1.55, c.z + 3.9, c, { fov: 42 }),
      makeKf(dur, c.x + 2.1, c.y + 2.75, c.z + 4.6, c, { fov: 40 }),
    ],
  },
  {
    id: 'drone-figure-eight',
    name: 'Drone Figure-Eight',
    category: 'Flyover',
    description: 'Graceful looping aerial lemniscate in front of the stage.',
    defaultDuration: 6.5,
    build: (dur, c) => {
      const steps = 12;
      const kfs: CameraKeyframe[] = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const t = u * Math.PI * 2;
        const x = c.x + Math.sin(t) * 3.1;
        const y = c.y + 1.25 + Math.sin(t * 2) * 0.75;
        const z = c.z + 2.9 + Math.cos(t) * 0.8;
        kfs.push(makeKf(dur * u, x, y, z, c, { fov: 44 }));
      }
      return kfs;
    },
  },
  {
    id: 'drone-orbital-drop',
    name: 'Orbital Drone Drop',
    category: 'Flyover',
    description: 'Dives smoothly from a wide aerial perch to a crisp 3/4 view.',
    defaultDuration: 4.5,
    build: (dur, c) => [
      makeKf(0, c.x - 3.6, c.y + 3.8, c.z + 4.8, c, { fov: 48, roll: -4 }),
      makeKf(dur * 0.38, c.x - 1.1, c.y + 2.1, c.z + 3.8, c, { fov: 44, roll: 3 }),
      makeKf(dur * 0.72, c.x + 1.6, c.y + 0.9, c.z + 3.1, c, { fov: 41, roll: 1 }),
      makeKf(dur, c.x + 2.3, c.y + 0.62, c.z + 3.0, c, { fov: 40, roll: 0 }),
    ],
  },
  {
    id: 'drone-lateral-pass',
    name: 'Lateral Tracking Pass',
    category: 'Flyover',
    description: 'Parallel left-to-right drone slide maintaining subject lock.',
    defaultDuration: 4.5,
    build: (dur, c) => [
      makeKf(0, c.x - 4.4, c.y + 0.85, c.z + 2.8, c, { fov: 42 }),
      makeKf(dur * 0.5, c.x, c.y + 0.95, c.z + 2.45, c, { fov: 38 }),
      makeKf(dur, c.x + 4.4, c.y + 0.85, c.z + 2.8, c, { fov: 42 }),
    ],
  },

  // ==================== ZOOM & PUSH (5) ====================
  {
    id: 'zoom-slow-push',
    name: 'Slow Push-In',
    category: 'Zoom',
    description: 'Classic dramatic dolly move toward the subject face.',
    defaultDuration: 4.5,
    build: (dur, c) => [
      makeKf(0, c.x + 0.8, c.y + 0.55, c.z + 4.6, c, { fov: 42 }),
      makeKf(dur, c.x + 0.25, c.y + 0.42, c.z + 1.75, { x: c.x, y: c.y + 0.34, z: c.z }, {
        fov: 38,
        easing: 'easeInOut',
      }),
    ],
  },
  {
    id: 'zoom-pull-reveal',
    name: 'Pull-Back Reveal',
    category: 'Zoom',
    description: 'Starts tight on upper torso and reveals the entire stage.',
    defaultDuration: 4.5,
    build: (dur, c) => [
      makeKf(0, c.x - 0.15, c.y + 0.45, c.z + 1.5, { x: c.x, y: c.y + 0.35, z: c.z }, { fov: 38 }),
      makeKf(dur, c.x + 1.85, c.y + 0.85, c.z + 4.9, c, {
        fov: 45,
        easing: 'easeOut',
      }),
    ],
  },
  {
    id: 'zoom-vertigo-dolly',
    name: 'Vertigo Dolly Zoom',
    category: 'Zoom',
    description: 'Pulls camera back while narrowing FOV for perspective warp.',
    defaultDuration: 4.5,
    build: (dur, c) => [
      makeKf(0, c.x, c.y + 0.45, c.z + 2.0, { x: c.x, y: c.y + 0.15, z: c.z }, { fov: 66 }),
      makeKf(dur, c.x, c.y + 0.45, c.z + 6.4, { x: c.x, y: c.y + 0.15, z: c.z }, {
        fov: 22,
        easing: 'easeInOut',
      }),
    ],
  },
  {
    id: 'zoom-snap-closeup',
    name: 'Snap Zoom Close-Up',
    category: 'Zoom',
    description: 'Quick punch-in on head and shoulders with subtle hold.',
    defaultDuration: 3.5,
    build: (dur, c) => [
      makeKf(0, c.x + 1.4, c.y + 0.6, c.z + 4.3, c, { fov: 44 }),
      makeKf(dur * 0.28, c.x + 0.2, c.y + 0.45, c.z + 1.65, { x: c.x, y: c.y + 0.36, z: c.z }, {
        fov: 32,
        easing: 'easeOut',
      }),
      makeKf(dur, c.x + 0.08, c.y + 0.46, c.z + 1.5, { x: c.x, y: c.y + 0.36, z: c.z }, {
        fov: 31,
        easing: 'linear',
      }),
    ],
  },
  {
    id: 'zoom-telephoto-pan',
    name: 'Telephoto Pan-In',
    category: 'Zoom',
    description: 'Compressed long-lens arc zooming gently from side to front.',
    defaultDuration: 5,
    build: (dur, c) => [
      makeKf(0, c.x + 5.8, c.y + 0.9, c.z + 2.0, c, { fov: 26 }),
      makeKf(dur * 0.5, c.x + 3.1, c.y + 0.72, c.z + 4.5, c, { fov: 28 }),
      makeKf(dur, c.x + 0.4, c.y + 0.55, c.z + 4.8, { x: c.x, y: c.y + 0.2, z: c.z }, { fov: 24 }),
    ],
  },

  // ==================== BOUNCE & SPRING (4) ====================
  {
    id: 'bounce-in-34',
    name: 'Bounce In',
    category: 'Bounce',
    description: 'Energetic pull-in that bounces softly onto the 3/4 frame.',
    defaultDuration: 3.5,
    build: (dur, c) => [
      makeKf(0, c.x + 3.8, c.y + 1.9, c.z + 6.8, c, { fov: 50 }),
      makeKf(dur * 0.65, c.x + 2.15, c.y + 0.62, c.z + 2.95, c, {
        fov: 40,
        easing: 'bounce',
      }),
      makeKf(dur, c.x + 2.25, c.y + 0.65, c.z + 3.1, c, {
        fov: 42,
        easing: 'smooth',
      }),
    ],
  },
  {
    id: 'bounce-elastic-drop',
    name: 'Elastic Drop-In',
    category: 'Bounce',
    description: 'Drops vertically from overhead with playful spring settle.',
    defaultDuration: 3.8,
    build: (dur, c) => [
      makeKf(0, c.x + 0.6, c.y + 4.6, c.z + 2.6, c, { fov: 48 }),
      makeKf(dur * 0.72, c.x + 0.9, c.y + 0.5, c.z + 3.25, c, {
        fov: 42,
        easing: 'bounce',
      }),
      makeKf(dur, c.x + 1.1, c.y + 0.58, c.z + 3.35, c, {
        fov: 42,
        easing: 'smooth',
      }),
    ],
  },
  {
    id: 'bounce-hopping-arc',
    name: 'Hopping Arc',
    category: 'Bounce',
    description: 'Rhythmic double-hop lateral curve across the front stage.',
    defaultDuration: 4.5,
    build: (dur, c) => [
      makeKf(0, c.x - 3.2, c.y + 0.3, c.z + 3.2, c, { fov: 44 }),
      makeKf(dur * 0.25, c.x - 1.6, c.y + 1.75, c.z + 2.9, c, { fov: 42, easing: 'easeOut' }),
      makeKf(dur * 0.5, c.x, c.y + 0.25, c.z + 3.0, c, { fov: 45, easing: 'bounce' }),
      makeKf(dur * 0.75, c.x + 1.6, c.y + 1.75, c.z + 2.9, c, { fov: 42, easing: 'easeOut' }),
      makeKf(dur, c.x + 3.2, c.y + 0.35, c.z + 3.2, c, { fov: 44, easing: 'bounce' }),
    ],
  },
  {
    id: 'bounce-whip-reveal',
    name: 'Whip-Bounce Reveal',
    category: 'Bounce',
    description: 'Fast lateral whip sweeping around with damped rebound.',
    defaultDuration: 3.5,
    build: (dur, c) => [
      makeKf(0, c.x - 4.6, c.y + 0.65, c.z - 0.8, c, { fov: 48, roll: 7 }),
      makeKf(dur * 0.45, c.x + 2.8, c.y + 0.55, c.z + 2.6, c, {
        fov: 40,
        roll: -3,
        easing: 'bounce',
      }),
      makeKf(dur, c.x + 2.1, c.y + 0.58, c.z + 3.15, c, {
        fov: 42,
        roll: 0,
        easing: 'smooth',
      }),
    ],
  },

  // ==================== DRAMATIC & ACTION (4) ====================
  {
    id: 'dramatic-crane-up',
    name: 'Crane Up & Tilt',
    category: 'Dramatic',
    description: 'Vertical jib climb shifting focus from feet to full scene.',
    defaultDuration: 5,
    build: (dur, c) => [
      makeKf(0, c.x + 0.9, 0.28, c.z + 2.9, { x: c.x, y: 0.35, z: c.z }, { fov: 42 }),
      makeKf(dur * 0.5, c.x + 1.2, c.y + 0.65, c.z + 3.2, c, { fov: 42 }),
      makeKf(dur, c.x + 1.6, c.y + 2.95, c.z + 4.1, { x: c.x, y: c.y + 0.1, z: c.z }, { fov: 44 }),
    ],
  },
  {
    id: 'dramatic-dutch-roll',
    name: 'Dutch Roll Sweep',
    category: 'Dramatic',
    description: 'Banking tilted horizon curve for combat or stylized reels.',
    defaultDuration: 4.5,
    build: (dur, c) => [
      makeKf(0, c.x - 2.6, c.y + 0.25, c.z + 2.8, c, { fov: 46, roll: -12 }),
      makeKf(dur * 0.5, c.x + 0.1, c.y + 0.85, c.z + 2.55, c, { fov: 40, roll: 12 }),
      makeKf(dur, c.x + 2.8, c.y + 0.3, c.z + 2.9, c, { fov: 46, roll: -6 }),
    ],
  },
  {
    id: 'dramatic-turntable-cuts',
    name: '4-Angle Showcase',
    category: 'Dramatic',
    description: 'Crisp cardinal sweep holding front, right, back, and left.',
    defaultDuration: 6,
    build: (dur, c) => [
      makeKf(0, c.x, c.y + 0.48, c.z + 3.6, c, { fov: 42 }),
      makeKf(dur * 0.25, c.x + 3.6, c.y + 0.48, c.z, c, { fov: 42, easing: 'easeInOut' }),
      makeKf(dur * 0.5, c.x, c.y + 0.48, c.z - 3.6, c, { fov: 42, easing: 'easeInOut' }),
      makeKf(dur * 0.75, c.x - 3.6, c.y + 0.48, c.z, c, { fov: 42, easing: 'easeInOut' }),
      makeKf(dur, c.x, c.y + 0.48, c.z + 3.6, c, { fov: 42, easing: 'easeInOut' }),
    ],
  },
  {
    id: 'dramatic-s-curve',
    name: 'S-Curve Showcase',
    category: 'Dramatic',
    description: 'Sinuous weave swooping close across chest then wide out.',
    defaultDuration: 6,
    build: (dur, c) => [
      makeKf(0, c.x - 3.5, c.y + 1.45, c.z + 3.6, c, { fov: 44 }),
      makeKf(dur * 0.28, c.x - 1.2, c.y + 0.52, c.z + 2.0, { x: c.x, y: c.y + 0.25, z: c.z }, { fov: 38 }),
      makeKf(dur * 0.56, c.x + 1.4, c.y + 0.35, c.z + 3.8, c, { fov: 44 }),
      makeKf(dur * 0.82, c.x + 2.9, c.y + 1.25, c.z + 1.8, { x: c.x, y: c.y + 0.2, z: c.z }, { fov: 38 }),
      makeKf(dur, c.x + 1.9, c.y + 0.75, c.z + 3.3, c, { fov: 42 }),
    ],
  },
];

export function getCameraPathById(id: string): CameraPathPreset | undefined {
  return CAMERA_PATH_LIBRARY.find((p) => p.id === id);
}
