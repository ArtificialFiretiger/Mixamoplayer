import * as THREE from 'three';

export interface RigBuildResult {
  mannequinGroup: THREE.Group;
  boneCount: number;
  hasNativeMesh: boolean;
  scaleFactor: number;
  groundOffsetY: number;
  hipsBone: THREE.Bone | null;
  dispose: () => void;
}

/**
 * Normalizes Mixamo bone names so animations from different exports or rigs
 * (e.g. `mixamorig:Hips`, `mixamorig1:Hips`, `mixamorigHips`, `Hips`) match reliably.
 */
export function normalizeBoneName(raw: string): string {
  return raw
    .replace(/^mixamorig\d*:?/i, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();
}

/**
 * Collects all Bone nodes inside an Object3D hierarchy.
 */
export function collectBones(root: THREE.Object3D): THREE.Bone[] {
  const bones: THREE.Bone[] = [];
  root.traverse((obj) => {
    if ((obj as THREE.Bone).isBone) {
      bones.push(obj as THREE.Bone);
    }
  });
  return bones;
}

/**
 * Checks whether an Object3D contains visible Mesh/SkinnedMesh geometry.
 */
export function hasRenderableMesh(root: THREE.Object3D): boolean {
  let found = false;
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh || (obj as THREE.SkinnedMesh).isSkinnedMesh) {
      found = true;
    }
  });
  return found;
}

/**
 * Computes a sensible metric scale factor (cm -> m if needed) and vertical grounding offset
 * based on either real mesh bounds or skeleton bone world positions.
 */
export function measureRigMetrics(root: THREE.Object3D): {
  scaleFactor: number;
  minY: number;
  height: number;
  center: THREE.Vector3;
  hipsBone: THREE.Bone | null;
} {
  root.updateMatrixWorld(true);
  const bones = collectBones(root);
  const hipsBone =
    bones.find((b) => normalizeBoneName(b.name) === 'hips') ??
    bones.find((b) => normalizeBoneName(b.name).includes('pelvis')) ??
    null;

  const box = new THREE.Box3();
  const hasMesh = hasRenderableMesh(root);

  if (hasMesh) {
    box.setFromObject(root);
  }

  if (box.isEmpty() && bones.length > 0) {
    const tmp = new THREE.Vector3();
    for (const bone of bones) {
      bone.getWorldPosition(tmp);
      box.expandByPoint(tmp);
    }
  }

  if (box.isEmpty()) {
    return {
      scaleFactor: 1,
      minY: 0,
      height: 1.7,
      center: new THREE.Vector3(0, 0.9, 0),
      hipsBone,
    };
  }

  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const rawMax = Math.max(size.x, size.y, size.z, 0.001);

  // Mixamo FBX files typically export in centimeters (height ~140-200) or meters (~1.4-2.0)
  let scaleFactor = 1;
  if (rawMax > 40) {
    scaleFactor = 0.01;
  } else if (rawMax > 8) {
    scaleFactor = 1.75 / rawMax;
  } else if (rawMax < 0.2) {
    scaleFactor = 1.75 / rawMax;
  }

  return {
    scaleFactor,
    minY: box.min.y * scaleFactor,
    height: Math.max(size.y * scaleFactor, 0.6),
    center: center.multiplyScalar(scaleFactor),
    hipsBone,
  };
}

/**
 * Computes local-space segment thickness based on normalized Mixamo bone names
 * so the procedural mannequin reads with balanced human proportions.
 */
function getSegmentRadius(parentNorm: string, childNorm: string, length: number): {
  rStart: number;
  rEnd: number;
  role: 'body' | 'joint' | 'accent';
} {
  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

  if (parentNorm === 'hips' && (childNorm.includes('spine') || childNorm.includes('chest'))) {
    return { rStart: clamp(length * 0.78, 0.06, 0.14), rEnd: clamp(length * 0.68, 0.055, 0.125), role: 'body' };
  }
  if (parentNorm.includes('spine') && childNorm.includes('spine')) {
    return { rStart: clamp(length * 0.72, 0.055, 0.13), rEnd: clamp(length * 0.85, 0.065, 0.145), role: 'body' };
  }
  if (parentNorm.includes('spine') && childNorm.includes('neck')) {
    return { rStart: clamp(length * 0.72, 0.06, 0.13), rEnd: clamp(length * 0.26, 0.032, 0.06), role: 'body' };
  }
  if (parentNorm.includes('neck') && childNorm.includes('head')) {
    return { rStart: clamp(length * 0.42, 0.035, 0.062), rEnd: clamp(length * 0.44, 0.038, 0.065), role: 'joint' };
  }
  if (parentNorm.includes('shoulder')) {
    return { rStart: clamp(length * 0.34, 0.034, 0.065), rEnd: clamp(length * 0.30, 0.032, 0.06), role: 'body' };
  }
  if (parentNorm === 'leftarm' || parentNorm === 'rightarm') {
    return { rStart: clamp(length * 0.19, 0.034, 0.062), rEnd: clamp(length * 0.15, 0.028, 0.048), role: 'body' };
  }
  if (parentNorm === 'leftforearm' || parentNorm === 'rightforearm') {
    return { rStart: clamp(length * 0.16, 0.028, 0.048), rEnd: clamp(length * 0.115, 0.020, 0.034), role: 'body' };
  }
  if (parentNorm.includes('upleg')) {
    return { rStart: clamp(length * 0.185, 0.048, 0.095), rEnd: clamp(length * 0.135, 0.036, 0.068), role: 'body' };
  }
  if (parentNorm === 'leftleg' || parentNorm === 'rightleg') {
    return { rStart: clamp(length * 0.145, 0.038, 0.068), rEnd: clamp(length * 0.098, 0.025, 0.044), role: 'body' };
  }
  if (parentNorm.includes('foot')) {
    return { rStart: clamp(length * 0.28, 0.028, 0.052), rEnd: clamp(length * 0.24, 0.022, 0.042), role: 'body' };
  }
  if (parentNorm.includes('hand') && (childNorm.includes('hand') || childNorm.includes('thumb'))) {
    return { rStart: clamp(length * 0.16, 0.006, 0.016), rEnd: clamp(length * 0.12, 0.005, 0.012), role: 'joint' };
  }
  if (parentNorm === 'hips' && childNorm.includes('upleg')) {
    return { rStart: clamp(length * 0.56, 0.048, 0.09), rEnd: clamp(length * 0.44, 0.04, 0.072), role: 'joint' };
  }
  return { rStart: clamp(length * 0.22, 0.006, 0.03), rEnd: clamp(length * 0.18, 0.005, 0.025), role: 'joint' };
}

function getJointRadius(boneNorm: string, refUnit: number): number {
  const s = refUnit;
  if (boneNorm === 'hips') return 0.075 * s;
  if (boneNorm === 'leftarm' || boneNorm === 'rightarm') return 0.054 * s;
  if (boneNorm === 'leftforearm' || boneNorm === 'rightforearm') return 0.041 * s;
  if (boneNorm === 'lefthand' || boneNorm === 'righthand') return 0.028 * s;
  if (boneNorm === 'leftupleg' || boneNorm === 'rightupleg') return 0.062 * s;
  if (boneNorm === 'leftleg' || boneNorm === 'rightleg') return 0.048 * s;
  if (boneNorm === 'leftfoot' || boneNorm === 'rightfoot') return 0.038 * s;
  if (boneNorm === 'lefttoebase' || boneNorm === 'righttoebase') return 0.024 * s;
  if (boneNorm === 'neck') return 0.036 * s;
  if (boneNorm.includes('shoulder')) return 0.042 * s;
  if (boneNorm.includes('spine')) return 0.048 * s;
  if (boneNorm.includes('hand')) return 0.011 * s;
  return 0;
}

/**
 * Builds an articulated, high-contrast PBR studio mannequin attached directly
 * to the loaded skeleton's bones so animation-only Mixamo FBX files look crisp
 * and readable immediately without waiting for extra character meshes.
 */
export function buildArticulatedMannequin(
  skeletonRoot: THREE.Object3D,
  rigScaleFactor: number
): RigBuildResult {
  skeletonRoot.updateMatrixWorld(true);
  const bones = collectBones(skeletonRoot);
  const attached: THREE.Object3D[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const mannequinGroup = new THREE.Group();
  mannequinGroup.name = 'ProceduralMannequinTracker';

  // Compensate local attachment scale because parent bone hierarchy may be in cm (rigScaleFactor = 0.01)
  const invScale = rigScaleFactor > 0 ? 1 / rigScaleFactor : 1;

  // Curated studio PBR material palette (varied roughness & metalness)
  const ceramicBodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbd2dc,
    roughness: 0.44,
    metalness: 0.08,
    clearcoat: 0.22,
    clearcoatRoughness: 0.45,
  });

  const slateArmorMat = new THREE.MeshStandardMaterial({
    color: 0x353c48,
    roughness: 0.62,
    metalness: 0.28,
  });

  const jointMetalMat = new THREE.MeshStandardMaterial({
    color: 0x6b7485,
    roughness: 0.28,
    metalness: 0.78,
  });

  const accentAmberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.32,
    metalness: 0.22,
    emissive: 0x693a00,
    emissiveIntensity: 0.28,
  });

  materials.push(ceramicBodyMat, slateArmorMat, jointMetalMat, accentAmberMat);

  const unitSphereGeo = new THREE.SphereGeometry(1, 16, 12);
  geometries.push(unitSphereGeo);

  const upAxis = new THREE.Vector3(0, 1, 0);

  for (const bone of bones) {
    const boneNorm = normalizeBoneName(bone.name);
    if (boneNorm.includes('end') || boneNorm.includes('nub')) {
      continue;
    }

    // Joint pivot sphere
    const jointRadius = getJointRadius(boneNorm, invScale);
    if (jointRadius > 0) {
      const jointMesh = new THREE.Mesh(
        unitSphereGeo,
        boneNorm === 'hips' || boneNorm.includes('spine') ? slateArmorMat : jointMetalMat
      );
      jointMesh.scale.setScalar(jointRadius);
      jointMesh.castShadow = true;
      jointMesh.receiveShadow = true;
      bone.add(jointMesh);
      attached.push(jointMesh);
    }

    // Sculpted anatomical head + forward-facing amber visor so facing direction is unmistakable
    if (boneNorm === 'head') {
      const headGroup = new THREE.Group();
      const headHeight = 0.115 * invScale;
      const headGeo = new THREE.SphereGeometry(headHeight, 24, 18);
      geometries.push(headGeo);
      const headMesh = new THREE.Mesh(headGeo, ceramicBodyMat);
      headMesh.scale.set(0.84, 1.06, 0.96);
      headMesh.position.set(0, headHeight * 0.85, 0.012 * invScale);
      headMesh.castShadow = true;
      headMesh.receiveShadow = true;
      headGroup.add(headMesh);

      // Forward-facing visor band (+Z in Mixamo bone local space)
      const visorGeo = new THREE.BoxGeometry(headHeight * 1.15, headHeight * 0.24, headHeight * 0.48);
      geometries.push(visorGeo);
      const visorMesh = new THREE.Mesh(visorGeo, accentAmberMat);
      visorMesh.position.set(0, headHeight * 0.92, headHeight * 0.72);
      visorMesh.castShadow = true;
      headGroup.add(visorMesh);

      // Subtle dark chin guard for anatomical read
      const chinGeo = new THREE.BoxGeometry(headHeight * 0.82, headHeight * 0.45, headHeight * 0.65);
      geometries.push(chinGeo);
      const chinMesh = new THREE.Mesh(chinGeo, slateArmorMat);
      chinMesh.position.set(0, headHeight * 0.38, headHeight * 0.28);
      headGroup.add(chinMesh);

      bone.add(headGroup);
      attached.push(headGroup);
      continue;
    }

    // Sculpted torso plates for Chest / Spine2
    if (boneNorm === 'spine2' || boneNorm === 'spine1') {
      const chestGeo =
        boneNorm === 'spine2'
          ? new THREE.CylinderGeometry(0.145 * invScale, 0.118 * invScale, 0.175 * invScale, 14)
          : new THREE.CylinderGeometry(0.118 * invScale, 0.105 * invScale, 0.135 * invScale, 14);
      geometries.push(chestGeo);
      const chestMesh = new THREE.Mesh(chestGeo, boneNorm === 'spine2' ? ceramicBodyMat : slateArmorMat);
      chestMesh.scale.set(1.16, 1, 0.72);
      chestMesh.position.set(0, 0.045 * invScale, 0.008 * invScale);
      chestMesh.castShadow = true;
      chestMesh.receiveShadow = true;
      bone.add(chestMesh);
      attached.push(chestMesh);

      if (boneNorm === 'spine2') {
        // Subtle front sternum indicator
        const badgeGeo = new THREE.BoxGeometry(0.055 * invScale, 0.018 * invScale, 0.02 * invScale);
        geometries.push(badgeGeo);
        const badgeMesh = new THREE.Mesh(badgeGeo, accentAmberMat);
        badgeMesh.position.set(0, 0.08 * invScale, 0.102 * invScale);
        bone.add(badgeMesh);
        attached.push(badgeMesh);
      }
    }

    // Sculpted pelvis cradle on Hips
    if (boneNorm === 'hips') {
      const pelvisGeo = new THREE.CylinderGeometry(0.118 * invScale, 0.105 * invScale, 0.13 * invScale, 14);
      geometries.push(pelvisGeo);
      const pelvisMesh = new THREE.Mesh(pelvisGeo, slateArmorMat);
      pelvisMesh.scale.set(1.25, 1, 0.8);
      pelvisMesh.position.set(0, -0.01 * invScale, 0);
      pelvisMesh.castShadow = true;
      pelvisMesh.receiveShadow = true;
      bone.add(pelvisMesh);
      attached.push(pelvisMesh);
    }

    // Sculpted palm plates on Hands
    if (boneNorm === 'lefthand' || boneNorm === 'righthand') {
      const palmGeo = new THREE.BoxGeometry(0.072 * invScale, 0.076 * invScale, 0.026 * invScale);
      geometries.push(palmGeo);
      const palmMesh = new THREE.Mesh(palmGeo, ceramicBodyMat);
      palmMesh.position.set(0, 0.044 * invScale, 0);
      palmMesh.castShadow = true;
      palmMesh.receiveShadow = true;
      bone.add(palmMesh);
      attached.push(palmMesh);
    }

    // Connect bone to each direct child bone with a tapered limb segment
    const childBones = bone.children.filter((c): c is THREE.Bone => (c as THREE.Bone).isBone);
    for (const child of childBones) {
      const childNorm = normalizeBoneName(child.name);
      if (childNorm.includes('end') || childNorm.includes('nub')) {
        // Still allow small toe/finger tip caps
        if (!boneNorm.includes('toebase')) continue;
      }

      const dir = child.position.clone();
      const length = dir.length();
      const metricLength = length * rigScaleFactor;
      if (metricLength < 0.015 || metricLength > 1.2) continue;

      // Skip torso connector cylinders where sculpted pelvis/chest already sit
      if (boneNorm === 'hips' && (childNorm.includes('upleg') || childNorm.includes('spine'))) {
        continue;
      }
      if (boneNorm === 'spine1' && childNorm === 'spine2') {
        continue;
      }

      const { rStart, rEnd, role } = getSegmentRadius(boneNorm, childNorm, length);
      const segGeo = new THREE.CylinderGeometry(rEnd, rStart, length, boneNorm.includes('hand') ? 6 : 12);
      segGeo.translate(0, length / 2, 0);
      geometries.push(segGeo);

      const mat =
        role === 'accent'
          ? accentAmberMat
          : role === 'body'
          ? ceramicBodyMat
          : boneNorm.includes('hand')
          ? ceramicBodyMat
          : slateArmorMat;

      const segMesh = new THREE.Mesh(segGeo, mat);
      const quat = new THREE.Quaternion().setFromUnitVectors(upAxis, dir.normalize());
      segMesh.quaternion.copy(quat);

      // Slightly flatten foot wedges for natural ground contact look
      if (boneNorm.includes('foot')) {
        segMesh.scale.set(1.25, 1, 0.72);
      }

      segMesh.castShadow = true;
      segMesh.receiveShadow = true;
      bone.add(segMesh);
      attached.push(segMesh);
    }
  }

  const metrics = measureRigMetrics(skeletonRoot);

  return {
    mannequinGroup,
    boneCount: bones.length,
    hasNativeMesh: false,
    scaleFactor: metrics.scaleFactor,
    groundOffsetY: -metrics.minY,
    hipsBone: metrics.hipsBone,
    dispose: () => {
      for (const obj of attached) {
        obj.parent?.remove(obj);
      }
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}

/**
 * Retargets a Mixamo AnimationClip onto a different Mixamo character skeleton
 * (such as X-Bot or Y-Bot) by matching normalized bone names and adjusting
 * root Hips translation scale when proportions differ.
 */
export function retargetMixamoClip(
  sourceClip: THREE.AnimationClip,
  sourceRoot: THREE.Object3D,
  targetRoot: THREE.Object3D
): THREE.AnimationClip {
  const targetBones = collectBones(targetRoot);
  const boneNameMap = new Map<string, string>();
  let targetHips: THREE.Bone | null = null;

  for (const bone of targetBones) {
    const norm = normalizeBoneName(bone.name);
    boneNameMap.set(norm, bone.name);
    if (norm === 'hips') targetHips = bone;
  }

  const sourceBones = collectBones(sourceRoot);
  const sourceHips = sourceBones.find((b) => normalizeBoneName(b.name) === 'hips') ?? null;

  // Compute unit-scale ratio cleanly from full skeleton metrics (cm <-> m)
  // NEVER divide by raw Hips.y because seated/crouched animations have lower Hips.y!
  const sourceMetrics = measureRigMetrics(sourceRoot);
  const targetMetrics = measureRigMetrics(targetRoot);
  let hipsPosScale = 1;
  if (sourceMetrics.scaleFactor > 0 && targetMetrics.scaleFactor > 0) {
    const unitRatio = sourceMetrics.scaleFactor / targetMetrics.scaleFactor;
    if (unitRatio > 1.5 || unitRatio < 0.66) {
      hipsPosScale = unitRatio;
    }
  }

  const remappedTracks: THREE.KeyframeTrack[] = [];

  for (const track of sourceClip.tracks) {
    const dotIndex = track.name.lastIndexOf('.');
    if (dotIndex === -1) continue;
    const rawNodeName = track.name.slice(0, dotIndex);
    const propName = track.name.slice(dotIndex + 1);
    const norm = normalizeBoneName(rawNodeName);
    const matchedName = boneNameMap.get(norm);

    if (!matchedName) continue;

    // For Mixamo retargeting, apply quaternion rotations to all matched bones,
    // and only apply position translation to Hips so limb proportions remain intact.
    if (propName === 'position' && norm !== 'hips') continue;
    if (propName === 'scale') continue;

    const cloned = track.clone();
    cloned.name = `${matchedName}.${propName}`;

    if (propName === 'position' && norm === 'hips' && Math.abs(hipsPosScale - 1) > 0.001) {
      const vals = cloned.values;
      for (let i = 0; i < vals.length; i++) {
        vals[i] *= hipsPosScale;
      }
    }

    remappedTracks.push(cloned);
  }

  return new THREE.AnimationClip(sourceClip.name || 'MixamoClip', sourceClip.duration, remappedTracks);
}

/**
 * Clones an AnimationClip and anchors Hips (X, Y, Z) translation to a single shared
 * reference position `(0, refHipsY, 0)` so transitioning between different FBX clips
 * never causes sudden X, Y, or Z jumps:
 * - When `lockXyz` is true: locks X, Y, and Z to `(0, refHipsY, 0)` on every keyframe.
 * - When `lockXyz` is false: offsets each clip so its first frame starts at `(0, refHipsY, 0)`
 *   while preserving relative motion during the clip.
 */
export function applyInPlaceFilter(
  clip: THREE.AnimationClip,
  lockXyz: boolean,
  refHipsY?: number
): THREE.AnimationClip {
  const cloned = clip.clone();
  for (const track of cloned.tracks) {
    const dotIndex = track.name.lastIndexOf('.');
    if (dotIndex === -1) continue;
    const norm = normalizeBoneName(track.name.slice(0, dotIndex));
    const prop = track.name.slice(dotIndex + 1);
    if (norm === 'hips' && prop === 'position') {
      const vals = track.values;
      if (vals.length < 3) continue;
      const baseX = vals[0] ?? 0;
      const baseY = vals[1] ?? 0;
      const baseZ = vals[2] ?? 0;
      const anchorY = refHipsY !== undefined ? refHipsY : baseY;

      if (lockXyz) {
        for (let i = 0; i < vals.length; i += 3) {
          vals[i] = 0;
          vals[i + 1] = anchorY;
          vals[i + 2] = 0;
        }
      } else {
        for (let i = 0; i < vals.length; i += 3) {
          vals[i] -= baseX;
          vals[i + 1] = vals[i + 1] - baseY + anchorY;
          vals[i + 2] -= baseZ;
        }
      }
    }
  }
  return cloned;
}
