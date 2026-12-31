import { DATASET_BASE_URL } from './fbxUrl';
import { getCameraPathById } from './cameraPaths';
import { GENERATED_TIMELINE_SEEDS } from './generatedTimelines';
import type { TimelineClipRef, TimelineProject } from './timelineProject';
import type { CameraKeyframe } from './timelineTypes';
import type { RigMode } from '../components/MixamoViewport';

const DEFAULT_FOCUS = { x: 0, y: 0.92, z: 0 };

function motionUrl(filename: string): string {
  return `${DATASET_BASE_URL}/animation_motion/${filename}`;
}

function makeClips(
  items: { filename: string; title: string; description: string; approxDuration: number; crossfade?: number }[]
): TimelineClipRef[] {
  let cursor = 0;
  return items.map((item) => {
    const clip: TimelineClipRef = {
      title: item.title,
      description: item.description,
      url: motionUrl(item.filename),
      filename: item.filename,
      startTime: Number(cursor.toFixed(2)),
      duration: item.approxDuration,
      fps: 30,
      crossfade: item.crossfade ?? 0.3,
    };
    cursor += item.approxDuration;
    return clip;
  });
}

function buildPathKeyframes(presetId: string, duration: number): CameraKeyframe[] {
  const preset = getCameraPathById(presetId);
  if (!preset) return [];
  return preset.build(duration, DEFAULT_FOCUS);
}

function totalClipDuration(clips: TimelineClipRef[]): number {
  return Number(
    clips.reduce((max, c) => Math.max(max, c.startTime + c.duration), 4).toFixed(2)
  );
}

const TIMESTAMP = '2026-12-30T00:00:00.000Z';

function buildExample(params: {
  id: string;
  name: string;
  category: string;
  description: string;
  rigMode: RigMode;
  cameraPathId: string;
  cameraLabel: string;
  inPlace?: boolean;
  showGrid?: boolean;
  playbackSpeed?: number;
  clips: { filename: string; title: string; description: string; approxDuration: number; crossfade?: number }[];
}): TimelineProject & { cameraLabel: string } {
  const clips = makeClips(params.clips);
  const duration = totalClipDuration(clips);
  const cameraKeyframes = buildPathKeyframes(params.cameraPathId, duration);

  return {
    version: 1,
    id: params.id,
    name: params.name,
    category: params.category,
    description: params.description,
    cameraLabel: params.cameraLabel,
    createdAt: TIMESTAMP,
    updatedAt: TIMESTAMP,
    autoChainClips: true,
    cameraPathId: params.cameraPathId,
    settings: {
      rigMode: params.rigMode,
      inPlace: params.inPlace ?? true,
      loopMode: 'repeat',
      playbackSpeed: params.playbackSpeed ?? 1,
      showGrid: params.showGrid ?? true,
      showSkeleton: false,
      showCameraPath: false,
      cameraFollowEnabled: true,
    },
    clips,
    cameraKeyframes,
  };
}

export type ExampleTimelineProject = TimelineProject & { cameraLabel: string };

export const EXAMPLE_TIMELINES: ExampleTimelineProject[] = [
  buildExample({
    id: 'ex-sword-duel',
    name: 'Blade Duel Showcase',
    category: 'Action',
    description: 'Unsheathe, spinning strike, heavy slash, and battlecry framed by a heroic low-angle orbit.',
    rigMode: 'knight',
    cameraPathId: 'orbit-low-angle',
    cameraLabel: 'Low-Angle Orbit',
    clips: [
      { filename: 'Draw_Sword_1.fbx', title: 'Draw Sword', description: 'Heroic blade draw', approxDuration: 1.8, crossfade: 0.25 },
      { filename: 'Great_Sword_High_Spin_Attack.fbx', title: 'High Spin Attack', description: '360° spinning sword arc', approxDuration: 2.2, crossfade: 0.25 },
      { filename: 'Great_Sword_Slash_2.fbx', title: 'Heavy Slash', description: 'Power finishing strike', approxDuration: 1.9, crossfade: 0.25 },
      { filename: 'Standing_Taunt_Battlecry.fbx', title: 'Battlecry', description: 'Victorious roar', approxDuration: 2.4, crossfade: 0.3 },
    ],
  }),
  buildExample({
    id: 'ex-street-fight',
    name: 'Street Fight Combo',
    category: 'Combat',
    description: 'Fighting stance into jab combo, knee uppercut, and flip kick with a dramatic Dutch roll sweep.',
    rigMode: 'akai',
    cameraPathId: 'dramatic-dutch-roll',
    cameraLabel: 'Dutch Roll Sweep',
    clips: [
      { filename: 'Action_Idle_To_Fight_Idle.fbx', title: 'Fight Stance', description: 'Ready guard transition', approxDuration: 1.4, crossfade: 0.2 },
      { filename: 'Combo_Punch.fbx', title: 'Combo Punch', description: 'Rapid boxing flurry', approxDuration: 2.1, crossfade: 0.2 },
      { filename: 'Knee_Jabs_To_Uppercut.fbx', title: 'Knee to Uppercut', description: 'Close-quarters finisher', approxDuration: 2.3, crossfade: 0.2 },
      { filename: 'Flip_Kick.fbx', title: 'Flip Kick', description: 'Acrobatic knockout kick', approxDuration: 1.8, crossfade: 0.25 },
    ],
  }),
  buildExample({
    id: 'ex-breakdance-cipher',
    name: 'Breakdance Cipher',
    category: 'Dance',
    description: '1990 handspin, flair, head spin, and freeze ending swept by a rising helix camera.',
    rigMode: 'ybot',
    cameraPathId: 'helix-rising',
    cameraLabel: 'Rising Helix',
    clips: [
      { filename: 'Breakdance_1990.fbx', title: 'Breakdance 1990', description: 'One-hand power spin', approxDuration: 2.6, crossfade: 0.3 },
      { filename: 'Flair.fbx', title: 'Flair', description: 'Sweeping gymnastic flair', approxDuration: 2.4, crossfade: 0.3 },
      { filename: 'Head_Spinning.fbx', title: 'Head Spin', description: 'Continuous floor headspin', approxDuration: 2.2, crossfade: 0.25 },
      { filename: 'Breakdance_Ending_1.fbx', title: 'Freeze Ending', description: 'Signature b-boy freeze', approxDuration: 1.9, crossfade: 0.3 },
    ],
  }),
  buildExample({
    id: 'ex-stealth-recon',
    name: 'Stealth Recon',
    category: 'Thriller',
    description: 'Crouched scan, lateral sneak, corner peek, and drawn pistol shot with a tense slow push-in.',
    rigMode: 'swat',
    cameraPathId: 'zoom-slow-push',
    cameraLabel: 'Slow Push-In',
    clips: [
      { filename: 'Crouch_Idle_02_Looking_Around.fbx', title: 'Crouch Scan', description: 'Checking surroundings', approxDuration: 2.4, crossfade: 0.35 },
      { filename: 'Crouched_Sneaking_Left.fbx', title: 'Sneak Left', description: 'Low silent advance', approxDuration: 2.0, crossfade: 0.3 },
      { filename: 'Crouch_Look_Around_Corner.fbx', title: 'Peek Corner', description: 'Tactical lean check', approxDuration: 2.0, crossfade: 0.3 },
      { filename: 'Shooting_Pistol.fbx', title: 'Pistol Shot', description: 'Clean quick-draw shot', approxDuration: 1.8, crossfade: 0.2 },
    ],
  }),
  buildExample({
    id: 'ex-heroic-landing',
    name: 'Heroic Descent',
    category: 'Cinema',
    description: 'Skyfall loop, heavy landing, power leap, and crisp salute tracked by an orbital drone drop.',
    rigMode: 'xbot',
    cameraPathId: 'drone-orbital-drop',
    cameraLabel: 'Orbital Drone Drop',
    clips: [
      { filename: 'Fall_A_Loop.fbx', title: 'Skyfall Loop', description: 'Mid-air freefall', approxDuration: 1.8, crossfade: 0.25 },
      { filename: 'Falling_To_Landing.fbx', title: 'Impact Landing', description: 'Three-point recovery', approxDuration: 1.9, crossfade: 0.25 },
      { filename: 'Big_Jump.fbx', title: 'Power Leap', description: 'Vertical burst jump', approxDuration: 1.8, crossfade: 0.25 },
      { filename: 'Salute.fbx', title: 'Salute', description: 'Crisp final salute', approxDuration: 2.0, crossfade: 0.3 },
    ],
  }),
  buildExample({
    id: 'ex-championship-ring',
    name: 'Championship Ring',
    category: 'Sports',
    description: 'Two boxing rounds into elbow uppercut combo and crowd cheer framed in a classic 360° orbit.',
    rigMode: 'ybot',
    cameraPathId: 'orbit-classic-360',
    cameraLabel: 'Classic 360° Orbit',
    clips: [
      { filename: 'Boxing_2.fbx', title: 'Boxing Round 1', description: 'Tight guard & jab rhythm', approxDuration: 2.2, crossfade: 0.25 },
      { filename: 'Boxing_3.fbx', title: 'Boxing Round 2', description: 'Heavy hook sequence', approxDuration: 2.2, crossfade: 0.25 },
      { filename: 'Elbow_Uppercut_Combo.fbx', title: 'Elbow Uppercut', description: 'Knockout combo', approxDuration: 2.3, crossfade: 0.25 },
      { filename: 'Cheering.fbx', title: 'Victory Cheer', description: 'Champion celebration', approxDuration: 2.4, crossfade: 0.3 },
    ],
  }),
  buildExample({
    id: 'ex-capoeira-flow',
    name: 'Capoeira Flow',
    category: 'Dance',
    description: 'Three linked capoeira sequences weaving smoothly under a flying figure-eight drone camera.',
    rigMode: 'mannequin',
    cameraPathId: 'drone-figure-eight',
    cameraLabel: 'Drone Figure-Eight',
    clips: [
      { filename: 'Capoeira.fbx', title: 'Capoeira I', description: 'Fluid ginga kick opening', approxDuration: 2.8, crossfade: 0.35 },
      { filename: 'Capoeira_2.fbx', title: 'Capoeira II', description: 'Low rotational sweep', approxDuration: 2.8, crossfade: 0.35 },
      { filename: 'Capoeira_3.fbx', title: 'Capoeira III', description: 'Acrobatic follow-through', approxDuration: 2.8, crossfade: 0.35 },
    ],
  }),
  buildExample({
    id: 'ex-salsa-spotlight',
    name: 'Salsa Spotlight',
    category: 'Dance',
    description: 'Three rhythmic salsa phrases filmed along a graceful sweeping S-curve showcase path.',
    rigMode: 'ybot',
    cameraPathId: 'dramatic-s-curve',
    cameraLabel: 'S-Curve Showcase',
    clips: [
      { filename: 'Salsa_Dancing.fbx', title: 'Salsa Phrase I', description: 'Opening footwork groove', approxDuration: 2.8, crossfade: 0.35 },
      { filename: 'Salsa_Dancing_2.fbx', title: 'Salsa Phrase II', description: 'Mid-tempo spin sequence', approxDuration: 2.8, crossfade: 0.35 },
      { filename: 'Salsa_Dancing_3.fbx', title: 'Salsa Phrase III', description: 'Expressive closing turn', approxDuration: 2.8, crossfade: 0.35 },
    ],
  }),
  buildExample({
    id: 'ex-horror-awakening',
    name: 'Horror Awakening',
    category: 'Horror',
    description: 'Agonizing rise, eerie crawl, and sudden lunge accentuated by a suspenseful vertigo dolly zoom.',
    rigMode: 'xbot',
    cameraPathId: 'zoom-vertigo-dolly',
    cameraLabel: 'Vertigo Dolly Zoom',
    clips: [
      { filename: 'Zombie_Agonizing.fbx', title: 'Agonizing Rise', description: 'Shaking awakening', approxDuration: 2.6, crossfade: 0.35 },
      { filename: 'Zombie_Crawl.fbx', title: 'Creeping Crawl', description: 'Relentless forward crawl', approxDuration: 2.4, crossfade: 0.3 },
      { filename: 'Zombie_Attack.fbx', title: 'Lunge Attack', description: 'Sudden ambush swipe', approxDuration: 2.0, crossfade: 0.25 },
    ],
  }),
  buildExample({
    id: 'ex-dramatic-argument',
    name: 'Dramatic Argument',
    category: 'Drama',
    description: 'Look around, heated table outburst, sharp accusatory point, and parting call-out in 4-angle cuts.',
    rigMode: 'mannequin',
    cameraPathId: 'dramatic-turntable-cuts',
    cameraLabel: '4-Angle Showcase',
    clips: [
      { filename: 'Look_Around.fbx', title: 'Look Around', description: 'Checking the room', approxDuration: 2.2, crossfade: 0.3 },
      { filename: 'Angry_Gesture_2.fbx', title: 'Angry Gesture', description: 'Heated outburst', approxDuration: 2.8, crossfade: 0.3 },
      { filename: 'Angry_Point.fbx', title: 'Angry Point', description: 'Sharp confrontation', approxDuration: 2.1, crossfade: 0.25 },
      { filename: 'Pointing_Forward.fbx', title: 'Final Point', description: 'Decisive exit cue', approxDuration: 2.0, crossfade: 0.25 },
    ],
  }),
  ...GENERATED_TIMELINE_SEEDS.map((seed) =>
    buildExample({
      id: seed.id,
      name: seed.name,
      category: seed.category,
      description: seed.description,
      rigMode: seed.rigMode,
      cameraPathId: seed.cameraPathId,
      cameraLabel: seed.cameraLabel,
      clips: seed.clips.map(([filename, title]) => ({
        filename,
        title,
        description: title,
        approxDuration: 2.2,
        crossfade: 0.3,
      })),
    })
  ),
];
