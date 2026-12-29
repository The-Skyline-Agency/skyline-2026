// The porthole at the end of the corridor, cut out of the frames while things still pass in front of it.
// From frame 161 the dark glass shows behind a cup, a pen, a stick, a colour card and a colour fan. Each frame gets an
// alpha where the glass, and the tracking dots printed on it, are 0 and everything in front of it stays 255.
// build-frames.mjs takes the smaller of this and its own key, which owns the frames after these.
import sharp from "sharp";

const W = 1920, H = 1080;
export const HATCH = { first: 161, clear: 214, last: 220 }; // from `clear` nothing passes in front of the glass
// 161 to 165: the cup hides most of the porthole, too much to fit a circle. A point on the glass that shows, per frame.
const CRESCENT = { 161: [1320, 530], 162: [1290, 530], 163: [1265, 525], 164: [1250, 520], 165: [1235, 515] };

const mx = (d, p) => Math.max(d[p * 3], d[p * 3 + 1], d[p * 3 + 2]);
const chroma = (d, p) => mx(d, p) - Math.min(d[p * 3], d[p * 3 + 1], d[p * 3 + 2]);
const isGlass = (d, p) => mx(d, p) < 75 || d[p * 3 + 1] - Math.max(d[p * 3], d[p * 3 + 2]) > 60;

/** The 4-connected region from `start` over pixels that pass `ok`, as a full-frame 0/1 mask. */
function flood(start, ok) {
  const seen = new Uint8Array(W * H), queue = [start];
  seen[start] = 1;
  while (queue.length) {
    const p = queue.pop(), x = p % W;
    for (const r of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) if (r >= 0 && r < W * H && !seen[r] && ok(r)) { seen[r] = 1; queue.push(r); }
  }
  return seen;
}

/** Grows (dilates) or shrinks (erodes) a 0/1 mask by a square of radius `rad`, inside `box`. */
function morph(m, box, rad, grow) {
  const out = new Uint8Array(m);
  for (let y = box[1]; y <= box[3]; y++) for (let x = box[0]; x <= box[2]; x++) {
    let v = grow ? 0 : 1;
    for (let dy = -rad; dy <= rad && (grow ? !v : v); dy++) for (let dx = -rad; dx <= rad; dx++) {
      const q = m[(y + dy) * W + x + dx];
      if (grow ? q : !q) { v = grow ? 1 : 0; break; }
    }
    out[y * W + x] = v;
  }
  return out;
}

// --- Where the glass is: a circle, fitted on each frame from the end of the corridor backwards ---

/** Where the glass ends along 180 rays from a point inside it. */
function rays(d, sx, sy) {
  const out = [];
  for (let a = 0; a < 180; a++) {
    const th = (a / 180) * 2 * Math.PI, dx = Math.cos(th), dy = Math.sin(th);
    let last = 0, miss = 0;
    for (let k = 0; k < 1400; k++) {
      const x = Math.round(sx + dx * k), y = Math.round(sy + dy * k);
      if (x < 0 || y < 0 || x >= W || y >= H) { last = -1; break; }
      if (isGlass(d, y * W + x)) { last = k; miss = 0; } else if (++miss > 6) break;
    }
    if (last > 0) out.push([sx + dx * last, sy + dy * last]);
  }
  return out;
}

/** Least-squares circle through points: [cx, cy, r]. */
export function circle(pts) {
  const n = pts.length;
  let sx = 0, sy = 0;
  for (const [x, y] of pts) { sx += x; sy += y; }
  const mx0 = sx / n, my0 = sy / n;
  let suu = 0, svv = 0, suv = 0, suuu = 0, svvv = 0, suvv = 0, svuu = 0;
  for (const [x, y] of pts) {
    const u = x - mx0, v = y - my0;
    suu += u * u; svv += v * v; suv += u * v; suuu += u * u * u; svvv += v * v * v; suvv += u * v * v; svuu += v * u * u;
  }
  const a = (suuu + suvv) / 2, b = (svvv + svuu) / 2, det = suu * svv - suv * suv;
  const uc = (a * svv - b * suv) / det, vc = (b * suu - a * suv) / det;
  return [mx0 + uc, my0 + vc, Math.sqrt(uc * uc + vc * vc + (suu + svv) / n)];
}

/** The circle most ray ends agree on; the rays that hit the pen or the card disagree. Seeded, so every build fits the same. */
export function ransac(pts) {
  let best = null, most = -1, seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let it = 0; it < 800; it++) {
    const [a, b, c] = [0, 1, 2].map(() => pts[Math.floor(rnd() * pts.length)]);
    const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
    if (Math.abs(d) < 1e-6) continue;
    const s2 = (p) => p[0] * p[0] + p[1] * p[1];
    const ux = (s2(a) * (b[1] - c[1]) + s2(b) * (c[1] - a[1]) + s2(c) * (a[1] - b[1])) / d;
    const uy = (s2(a) * (c[0] - b[0]) + s2(b) * (a[0] - c[0]) + s2(c) * (b[0] - a[0])) / d;
    const r = Math.hypot(a[0] - ux, a[1] - uy);
    if (r < 5 || r > 1500) continue;
    const n = pts.filter(([x, y]) => Math.abs(Math.hypot(x - ux, y - uy) - r) < 2).length;
    if (n > most) { most = n; best = [ux, uy, r]; }
  }
  return best;
}

/** The glass circle on frames 166 to `last`, tracked back from 236, where the porthole sits square in the middle. */
async function fitCircles(read, last) {
  const fits = {};
  let cx = 960, cy = 540;
  for (let f = 236; f > HATCH.first + 4; f--) {
    const data = await read(f);
    let seed = null; // the glass pixel nearest the last centre
    for (let rr = 0; rr < 200 && !seed; rr += 2) for (let a = 0; a < 32 && !seed; a++) {
      const x = Math.round(cx + rr * Math.cos((a * Math.PI) / 16)), y = Math.round(cy + rr * Math.sin((a * Math.PI) / 16));
      if (x >= 0 && y >= 0 && x < W && y < H && isGlass(data, y * W + x)) seed = [x, y];
    }
    if (!seed) throw new Error(`hatch: no glass found on frame ${f}`);
    let c = ransac(rays(data, seed[0], seed[1]));
    const pts = rays(data, Math.round(c[0]), Math.round(c[1]));
    c = ransac(pts);
    c = circle(pts.filter(([x, y]) => Math.abs(Math.hypot(x - c[0], y - c[1]) - c[2]) < 2));
    if (f <= last) fits[f] = { cx: +c[0].toFixed(1), cy: +c[1].toFixed(1), r: +c[2].toFixed(1) };
    if (c[2] > 3 && c[2] < 2000) [cx, cy] = c;
  }
  return fits;
}

// --- What on the glass is glass ---

/** Behind the cup only a crescent shows: the dark run from inside it, stopped by the grey seal and the cup. */
function crescentCut(data, [gx, gy]) {
  let best = 1e9, seed = 0;
  for (let dy = -30; dy <= 30; dy++) for (let dx = -30; dx <= 30; dx++) {
    const p = (gy + dy) * W + gx + dx;
    if (mx(data, p) < best) { best = mx(data, p); seed = p; }
  }
  const sx = seed % W, sy = (seed - sx) / W;
  const m = flood(seed, (r) => mx(data, r) < 60 && Math.hypot((r % W) - sx, Math.floor(r / W) - sy) < 80);
  const box = [sx - 90, sy - 90, sx + 90, sy + 90], seen = new Uint8Array(W * H);
  for (let y = box[1]; y <= box[3]; y++) for (let x = box[0]; x <= box[2]; x++) { // small holes in it (tracking dots) are glass too
    const p = y * W + x;
    if (m[p] || seen[p]) continue;
    const hole = flood(p, (q) => !m[q] && Math.abs((q % W) - sx) <= 90 && Math.abs(Math.floor(q / W) - sy) <= 90), px = [];
    let open = false;
    for (let i = box[1] * W; i <= box[3] * W + W; i++) if (hole[i]) {
      seen[i] = 1;
      px.push(i);
      const ix = i % W, iy = (i - ix) / W;
      if (ix <= box[0] || ix >= box[2] || iy <= box[1] || iy >= box[3]) open = true;
    }
    if (!open && px.length < 60) for (const i of px) m[i] = 1;
  }
  return morph(m, box, 2, false);
}

/** 1 where the glass inside circle `c` shows, 0 where something passes in front of it. */
export function glassCut(data, c, clear = false) {
  const cut = new Uint8Array(W * H), rc = c.r * 0.92, R = Math.ceil(c.r) + 2; // 0.92: the rim keeps its seal
  const box = [Math.max(2, Math.floor(c.cx - R)), Math.max(2, Math.floor(c.cy - R)), Math.min(W - 3, Math.ceil(c.cx + R)), Math.min(H - 3, Math.ceil(c.cy + R))];
  const dist = (p) => Math.hypot((p % W) - c.cx, Math.floor(p / W) - c.cy);
  if (clear) {
    for (let y = box[1]; y <= box[3]; y++) for (let x = box[0]; x <= box[2]; x++) if (dist(y * W + x) < rc) cut[y * W + x] = 1;
    return cut;
  }
  // The glass's own look ring by ring: the median brightness of glass pixels at each radius.
  const rings = Array.from({ length: R + 1 }, () => []);
  for (let y = box[1]; y <= box[3]; y++) for (let x = box[0]; x <= box[2]; x++) {
    const p = y * W + x, d = Math.hypot(x - c.cx, y - c.cy);
    if (d < rc && isGlass(data, p)) rings[Math.round(d)].push(mx(data, p));
  }
  const model = rings.map((v) => (v.length ? v.sort((a, b) => a - b)[v.length >> 1] : 40));
  const rel = (p) => mx(data, p) - model[Math.round(dist(p))];
  // Anything brighter or more coloured than the glass at its radius is in front of it.
  const front = new Uint8Array(W * H);
  for (let y = box[1]; y <= box[3]; y++) for (let x = box[0]; x <= box[2]; x++) {
    const p = y * W + x, d = Math.hypot(x - c.cx, y - c.cy);
    front[p] = d >= rc || mx(data, p) - model[Math.round(d)] > 10 || chroma(data, p) > 30 ? 1 : 0;
  }
  // Judge each blob on the glass whole. The tracking dots are rows of small bright cores in soft halos;
  // a pen, a stick or a card carries at least one long lit edge.
  const inGlass = (q) => dist(q) < rc - 1;
  const minCore = Math.max(30, 0.004 * Math.PI * c.r * c.r), cap = 0.05 * Math.PI * c.r * c.r, seen = new Uint8Array(W * H);
  for (let y = box[1]; y <= box[3]; y++) for (let x = box[0]; x <= box[2]; x++) {
    const p = y * W + x;
    if (!front[p] || seen[p] || !inGlass(p)) continue;
    const blob = flood(p, (q) => front[q] && inGlass(q)), px = [];
    for (let i = box[1] * W; i <= box[3] * W + W; i++) if (blob[i]) { seen[i] = 1; px.push(i); }
    const cores = new Uint8Array(W * H), big = new Uint8Array(W * H);
    let bigCore = false;
    for (const i of px) {
      if (cores[i] || rel(i) <= 22) continue;
      const core = flood(i, (q) => blob[q] && rel(q) > 22), part = [];
      let x0 = W, x1 = 0, y0 = H, y1 = 0;
      for (const j of px) if (core[j]) {
        cores[j] = 1;
        part.push(j);
        const jx = j % W, jy = (j - jx) / W;
        x0 = Math.min(x0, jx); x1 = Math.max(x1, jx); y0 = Math.min(y0, jy); y1 = Math.max(y1, jy);
      }
      // a lit edge is long; a dot, or two run together, is short
      if (part.length >= minCore && (Math.hypot(x1 - x0, y1 - y0) >= 0.45 * c.r || part.length >= 0.03 * Math.PI * c.r * c.r)) {
        bigCore = true;
        for (const j of part) big[j] = 1;
      }
    }
    let lit = 0, n = 0;
    for (const i of px) if (big[i]) { lit += rel(i); n++; }
    if (bigCore && lit / n > 100) {
      // A bright object (card, fan, stick): open it to take off the dots stuck to its edge, but only what comes off as a
      // dot-sized crumb. A fan's thin dark card edges come off long and stay. Never the dark pen: opening eats its tip.
      const k = Math.max(3, Math.round(c.r * 0.06)), m = new Uint8Array(W * H);
      for (let yy = box[1]; yy <= box[3]; yy++) for (let xx = box[0]; xx <= box[2]; xx++) { const q = yy * W + xx; m[q] = blob[q] || !inGlass(q) ? 1 : 0; }
      const open = morph(morph(m, box, k, false), box, k, true);
      const gone = new Uint8Array(W * H), crumb = Math.PI * (k + 2) ** 2;
      for (const j of px) if (!open[j]) gone[j] = 1;
      for (const j of px) if (gone[j] === 1) {
        const part = flood(j, (q) => gone[q] === 1), list = [];
        for (const i of px) if (part[i]) { gone[i] = 2; list.push(i); }
        if (list.length <= crumb) for (const i of list) front[i] = 0;
      }
    } else if (!bigCore && px.length <= cap && px.every((i) => chroma(data, i) <= 30)) for (const i of px) front[i] = 0; // dots
  }
  const closed = morph(morph(front, box, 1, true), box, 1, false); // seals gaps in a dark pen's lit outline
  // The glass: every run of it big enough not to be a gap inside an object. A smaller pocket (glass seen between two
  // objects) only if it is as smooth as the glass; the dark inside of a pen or a fan card is lighter and grainier.
  const minGlass = Math.max(60, 0.03 * Math.PI * c.r * c.r), done = new Uint8Array(W * H);
  for (let y = box[1]; y <= box[3]; y++) for (let x = box[0]; x <= box[2]; x++) {
    const p = y * W + x;
    if (closed[p] || done[p] || Math.hypot(x - c.cx, y - c.cy) >= rc) continue;
    const m = flood(p, (q) => !closed[q] && dist(q) < rc), run = [];
    for (let i = box[1] * W; i < (box[3] + 1) * W; i++) if (m[i]) { done[i] = 1; run.push(i); }
    const mean = run.reduce((a, i) => a + rel(i), 0) / run.length;
    const sd = Math.sqrt(run.reduce((a, i) => a + (rel(i) - mean) ** 2, 0) / run.length);
    if (run.length >= minGlass || (run.length >= 60 && Math.abs(mean) < 2.5 && sd < 4)) for (const i of run) cut[i] = 1;
  }
  return cut;
}

/** Frame number to a 1-channel alpha (0 on the glass, softened by a pixel), for frames HATCH.first to HATCH.last. */
export async function hatchAlphas(read) {
  const fits = await fitCircles(read, HATCH.last), out = new Map();
  for (let f = HATCH.first; f <= HATCH.last; f++) {
    const data = await read(f);
    const cut = CRESCENT[f] ? crescentCut(data, CRESCENT[f]) : glassCut(data, fits[f], f >= HATCH.clear);
    const hard = Buffer.alloc(W * H, 255);
    for (let p = 0; p < W * H; p++) if (cut[p]) hard[p] = 0;
    out.set(f, await sharp(hard, { raw: { width: W, height: H, channels: 1 } }).blur(0.8).toColourspace("b-w").raw().toBuffer());
  }
  return out;
}
