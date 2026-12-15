import * as THREE from "three";

/**
 * The particle world of the footer scene (part 08a): where the ridges run,
 * and the point clouds built on them. Pure functions, no React, so the lab
 * and the footer build the same thing.
 */

/** One ridge of the landscape: a crest that winds across the band. */
type Ridge = {
  /** Crest line: z = z + slope * x + wind * sin(freq * x + phase) */
  z: number;
  slope: number;
  wind: number;
  freq: number;
  phase: number;
  /** Crest height and half width of its slope */
  height: number;
  width: number;
};

/** The figures stand on the first ridge, at x 0. Tuned in the lab against the storyboard. */
const RIDGES: Ridge[] = [
  { z: 0, slope: 0.08, wind: 1.3, freq: 0.24, phase: 0, height: 1, width: 1.4 },
  { z: -5.5, slope: 0.22, wind: 2.4, freq: 0.15, phase: 1.3, height: 2.2, width: 2.4 },
  { z: 3.6, slope: -0.12, wind: 1.6, freq: 0.3, phase: 2.2, height: 0.6, width: 1.1 },
  { z: -12, slope: -0.3, wind: 3.2, freq: 0.1, phase: 0.4, height: 3.6, width: 3.2 },
  { z: -2.5, slope: -0.35, wind: 1.1, freq: 0.34, phase: 4.1, height: 0.7, width: 1.2 },
];

/** Extent of the landscape in world units */
export const FIELD = { xMin: -20, xMax: 20, zMin: -20, zMax: 8 };

const crestZ = (ridge: Ridge, x: number) => ridge.z + ridge.slope * x + ridge.wind * Math.sin(ridge.freq * x + ridge.phase);

function rawHeight(x: number, z: number) {
  let y = 0.18 * Math.sin(0.31 * x + 0.5 * z) + 0.12 * Math.sin(0.53 * x - 0.27 * z + 1.1);
  for (const ridge of RIDGES) {
    const d = (z - crestZ(ridge, x)) / ridge.width;
    y += ridge.height * Math.exp(-d * d);
  }
  return y;
}

/** Ground height, shifted so the figures' spot (0, 0) is at y 0. */
const BASE = rawHeight(0, 0);
export const groundHeight = (x: number, z: number) => rawHeight(x, z) - BASE;

/** How close a spot is to any crest, 0 (open slope) to 1 (on a crest). */
function crestness(x: number, z: number) {
  let c = 0;
  for (const ridge of RIDGES) {
    const d = (z - crestZ(ridge, x)) / (ridge.width * 0.3);
    c = Math.max(c, Math.exp(-d * d));
  }
  return c;
}

/** A seeded random, so the landscape is the same on every load. */
export function random(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Cloud = { position: Float32Array; seed: Float32Array; bright: Float32Array; count: number };

/**
 * The dust landscape: dots spread over the field, much denser along the
 * crests, so the ridges read as lit edges and the slopes as haze.
 */
export function buildLandscape(count: number): Cloud {
  const rand = random(7);
  const position = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  const bright = new Float32Array(count);
  let n = 0;
  while (n < count) {
    const x = FIELD.xMin + rand() * (FIELD.xMax - FIELD.xMin);
    const z = FIELD.zMin + rand() * (FIELD.zMax - FIELD.zMin);
    const c = crestness(x, z);
    if (rand() > 0.16 + 0.84 * c) continue;
    // A little loft above the ground, more on the slopes, like blown sand.
    const y = groundHeight(x, z) + rand() * rand() * 0.12 * (1.4 - c);
    position.set([x, y, z], n * 3);
    seed[n] = rand();
    bright[n] = 0.14 + 0.86 * c * c * c;
    n++;
  }
  return { position, seed, bright, count };
}

/** Stars: a thin sprinkle on a far dome above the ridges. */
export function buildStars(count: number): Cloud {
  const rand = random(11);
  const position = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  const bright = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const x = (rand() - 0.5) * 70;
    const y = 2 + rand() * 18;
    position.set([x, y, -28 - rand() * 10], i * 3);
    seed[i] = rand();
    bright[i] = 0.25 + rand() * rand() * 0.75;
  }
  return { position, seed, bright, count };
}

/**
 * Dust that flows along the crests: each dot keeps its ridge and an offset
 * from the crest, and the shader moves it along x (see FLOW_GLSL).
 */
export function buildFlow(count: number) {
  const rand = random(23);
  const along = new Float32Array(count);
  const ridge = new Float32Array(count);
  const offset = new Float32Array(count);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    along[i] = rand();
    ridge[i] = Math.floor(rand() * RIDGES.length);
    offset[i] = (rand() - 0.5) * (rand() * 0.6);
    seed[i] = rand();
  }
  return { along, ridge, offset, seed, count };
}

/** The ridge data and height function again, in GLSL, for the flowing dust. Same numbers as RIDGES. */
export const FLOW_GLSL = /* glsl */ `
  const int RIDGES = ${RIDGES.length};
  const float RZ[RIDGES] = float[](${RIDGES.map((r) => r.z.toFixed(4)).join(",")});
  const float RS[RIDGES] = float[](${RIDGES.map((r) => r.slope.toFixed(4)).join(",")});
  const float RW[RIDGES] = float[](${RIDGES.map((r) => r.wind.toFixed(4)).join(",")});
  const float RF[RIDGES] = float[](${RIDGES.map((r) => r.freq.toFixed(4)).join(",")});
  const float RP[RIDGES] = float[](${RIDGES.map((r) => r.phase.toFixed(4)).join(",")});
  const float RH[RIDGES] = float[](${RIDGES.map((r) => r.height.toFixed(4)).join(",")});
  const float RWD[RIDGES] = float[](${RIDGES.map((r) => r.width.toFixed(4)).join(",")});
  const float BASE = ${BASE.toFixed(6)};
  float crestZ(int i, float x) { return RZ[i] + RS[i] * x + RW[i] * sin(RF[i] * x + RP[i]); }
  float groundHeight(float x, float z) {
    float y = 0.18 * sin(0.31 * x + 0.5 * z) + 0.12 * sin(0.53 * x - 0.27 * z + 1.1);
    for (int i = 0; i < RIDGES; i++) {
      float d = (z - crestZ(i, x)) / RWD[i];
      y += RH[i] * exp(-d * d);
    }
    return y - BASE;
  }
`;

/** A figure as a point cloud: two poses on the same dots, the surface normal, and where each dot rises from. */
export type FigureCloud = {
  reach: Float32Array;
  clasp: Float32Array;
  normal: Float32Array;
  start: Float32Array;
  delay: Float32Array;
  seed: Float32Array;
  count: number;
};

/**
 * Samples a baked figure mesh (base shape = reach, morph target 0 = clasp)
 * evenly by area. Each dot is a face and a spot on it, placed on both poses,
 * so the dots slide from one pose to the other. `place` puts the figure in
 * the world; the dots start on the ground around its feet.
 */
export function sampleFigure(mesh: THREE.Mesh, count: number, place: THREE.Matrix4, seedValue: number): FigureCloud {
  const geometry = mesh.geometry;
  const base = geometry.getAttribute("position");
  const morph = geometry.morphAttributes.position?.[0];
  const relative = geometry.morphTargetsRelative;
  const index = geometry.getIndex();
  const triangles = index ? index.count / 3 : base.count / 3;
  const corner = (t: number, k: number) => (index ? index.getX(t * 3 + k) : t * 3 + k);

  // Cumulative face areas (on the reach pose) to pick faces by area.
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const areas = new Float32Array(triangles);
  let total = 0;
  for (let t = 0; t < triangles; t++) {
    a.fromBufferAttribute(base, corner(t, 0));
    b.fromBufferAttribute(base, corner(t, 1));
    c.fromBufferAttribute(base, corner(t, 2));
    total += b.sub(a).cross(c.sub(a)).length() / 2;
    areas[t] = total;
  }

  const rand = random(seedValue);
  const out: FigureCloud = {
    reach: new Float32Array(count * 3),
    clasp: new Float32Array(count * 3),
    normal: new Float32Array(count * 3),
    start: new Float32Array(count * 3),
    delay: new Float32Array(count),
    seed: new Float32Array(count),
    count,
  };
  const normalMatrix = new THREE.Matrix3().getNormalMatrix(place);
  const p = new THREE.Vector3();
  const q = new THREE.Vector3();
  const v = new THREE.Vector3();
  const m = new THREE.Vector3();
  const pick = (attribute: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, t: number, u: number, w: number, target: THREE.Vector3, add?: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) => {
    target.set(0, 0, 0);
    const weights = [1 - u - w, u, w];
    for (let k = 0; k < 3; k++) {
      v.fromBufferAttribute(attribute, corner(t, k));
      if (add) {
        m.fromBufferAttribute(add, corner(t, k));
        if (relative) v.add(m);
        else v.copy(m);
      }
      target.addScaledVector(v, weights[k]);
    }
    return target;
  };
  const normals = geometry.getAttribute("normal");

  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < count; i++) {
    // Binary search the face by area.
    const r = rand() * total;
    let lo = 0;
    let hi = triangles - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (areas[mid] < r) lo = mid + 1;
      else hi = mid;
    }
    let u = rand();
    let w = rand();
    if (u + w > 1) {
      u = 1 - u;
      w = 1 - w;
    }
    pick(base, lo, u, w, p).applyMatrix4(place);
    out.reach.set([p.x, p.y, p.z], i * 3);
    if (morph) pick(base, lo, u, w, q, morph).applyMatrix4(place);
    else q.copy(p);
    out.clasp.set([q.x, q.y, q.z], i * 3);
    if (normals) {
      const n = pick(normals, lo, u, w, new THREE.Vector3()).applyMatrix3(normalMatrix).normalize();
      out.normal.set([n.x, n.y, n.z], i * 3);
    }
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
    out.seed[i] = rand();
  }

  // Each dot rises from the ground nearby (wider for the higher dots) and
  // forms feet first.
  for (let i = 0; i < count; i++) {
    const x = out.reach[i * 3];
    const y = out.reach[i * 3 + 1];
    const z = out.reach[i * 3 + 2];
    const h = (y - minY) / (maxY - minY);
    const angle = rand() * Math.PI * 2;
    const spread = 0.4 + h * 2.2 * rand();
    const sx = x + Math.cos(angle) * spread;
    const sz = z + Math.sin(angle) * spread * 0.6;
    out.start.set([sx, groundHeight(sx, sz) + rand() * 0.05, sz], i * 3);
    out.delay[i] = Math.min(1, h * 0.85 + rand() * 0.15);
  }
  return out;
}
