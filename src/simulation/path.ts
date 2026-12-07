// Turns a list of graph nodes into a smooth drivable polyline:
// rounded corners, a loop around the roundabout, and right-hand lane offset.

import { NODES } from "../data/campus";

export interface Pt { x: number; y: number }

export interface Track {
  pts: Pt[];
  cum: number[]; // cumulative length at each point
  length: number;
  nodeS: number[]; // distance along the track where each graph node is passed
}

export const RB_RADIUS = 26;
export const LANE = 5.5;

const sub = (a: Pt, b: Pt) => ({ x: a.x - b.x, y: a.y - b.y });
const len = (v: Pt) => Math.hypot(v.x, v.y);
const norm = (v: Pt) => { const l = len(v) || 1; return { x: v.x / l, y: v.y / l }; };

export function makeTrack(pts: Pt[], nodeIdx: number[] = []): Track {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + len(sub(pts[i], pts[i - 1])));
  return { pts, cum, length: cum[cum.length - 1] || 0, nodeS: nodeIdx.map((i) => cum[Math.min(i, cum.length - 1)]) };
}

function offsetRight(pts: Pt[], d: number): Pt[] {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const t = norm(sub(b, a));
    return { x: p.x - t.y * d, y: p.y + t.x * d };
  });
}

/** Build a track through graph nodes. `startAt` lets a track begin mid-road (rerouting). */
export function buildRoadTrack(nodeIds: string[], startAt?: Pt): Track {
  const P = nodeIds.map((id) => ({ x: NODES[id].x, y: NODES[id].y }));
  if (startAt) P.unshift(startAt);
  const out: Pt[] = [P[0]];
  const nodeIdx: number[] = startAt ? [] : [0];

  for (let i = 1; i < P.length; i++) {
    const cur = P[i];
    const isLast = i === P.length - 1;
    const id = nodeIds[startAt ? i - 1 : i];
    if (isLast) {
      out.push(cur);
      nodeIdx.push(out.length - 1);
      break;
    }
    const prev = P[i - 1];
    const next = P[i + 1];
    const inDir = norm(sub(cur, prev));
    const outDir = norm(sub(next, cur));

    if (NODES[id]?.roundabout) {
      // Drive anticlockwise (as seen from above) around the island.
      // Entry and exit are smooth curves that join the ring tangentially, so the
      // route never cuts into the circle and hooks back (the old sharp corners did).
      const R = RB_RADIUS;
      const aIn = Math.atan2(-inDir.y, -inDir.x);
      const aOut = Math.atan2(outDir.y, outDir.x);
      let delta = aIn - aOut;
      while (delta <= 0.05) delta += Math.PI * 2;
      const phi = Math.min(0.55, delta / 2.4); // how far round the ring the entry/exit curves reach
      const onRing = (a: number) => ({ x: cur.x + R * Math.cos(a), y: cur.y + R * Math.sin(a) });
      const along = (a: number) => ({ x: Math.sin(a), y: -Math.cos(a) }); // travel direction as the angle decreases
      const aE = aIn - phi;
      const aX = aOut + phi;
      const E = onRing(aE);
      const X = onRing(aX);
      const dIn = Math.min(R + 26, len(sub(cur, prev)) - 4);
      const dOut = Math.min(R + 26, len(sub(next, cur)) - 4);
      const S = { x: cur.x - inDir.x * dIn, y: cur.y - inDir.y * dIn };
      const T = { x: cur.x + outDir.x * dOut, y: cur.y + outDir.y * dOut };
      const k = 0.5 * (dIn - R) + 4;
      const kO = 0.5 * (dOut - R) + 4;
      const tE = along(aE);
      const tX = along(aX);
      pushCubic(out, S, { x: S.x + inDir.x * k, y: S.y + inDir.y * k }, { x: E.x - tE.x * 12, y: E.y - tE.y * 12 }, E, 14);
      const arc = delta - 2 * phi;
      const steps = Math.max(3, Math.round(arc * 10));
      for (let j = 1; j <= steps; j++) {
        out.push(onRing(aE - (arc * j) / steps));
        if (j === Math.ceil(steps / 2)) nodeIdx.push(out.length - 1);
      }
      pushCubic(out, X, { x: X.x + tX.x * 12, y: X.y + tX.y * 12 }, { x: T.x - outDir.x * kO, y: T.y - outDir.y * kO }, T, 14, true);
      continue;
    }

    const r = Math.min(22, len(sub(cur, prev)) / 2, len(sub(next, cur)) / 2);
    const turn = Math.abs(inDir.x * outDir.y - inDir.y * outDir.x) + (inDir.x * outDir.x + inDir.y * outDir.y < 0 ? 1 : 0);
    if (turn < 0.05) {
      out.push(cur);
      nodeIdx.push(out.length - 1);
      continue;
    }
    const p0 = { x: cur.x - inDir.x * r, y: cur.y - inDir.y * r };
    const p2 = { x: cur.x + outDir.x * r, y: cur.y + outDir.y * r };
    const steps = 10;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const u = 1 - t;
      out.push({
        x: u * u * p0.x + 2 * u * t * cur.x + t * t * p2.x,
        y: u * u * p0.y + 2 * u * t * cur.y + t * t * p2.y,
      });
      if (k === steps / 2) nodeIdx.push(out.length - 1);
    }
  }
  return makeTrack(offsetRight(densify(out, 6), LANE), mapIdx(out, nodeIdx));
}

/** Cubic curve p0 → p3 with handles c1, c2. `skipFirst` avoids repeating a point already pushed. */
function pushCubic(out: Pt[], p0: Pt, c1: Pt, c2: Pt, p3: Pt, steps: number, skipFirst = false) {
  for (let k = skipFirst ? 1 : 0; k <= steps; k++) {
    const t = k / steps;
    const u = 1 - t;
    const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    out.push({ x: a * p0.x + b * c1.x + c * c2.x + d * p3.x, y: a * p0.y + b * c1.y + c * c2.y + d * p3.y });
  }
}

// densify keeps indices predictable: remember which original points map where
let lastMap: number[] = [];
function densify(pts: Pt[], step: number): Pt[] {
  const res: Pt[] = [pts[0]];
  lastMap = [0];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const n = Math.max(1, Math.ceil(len(sub(b, a)) / step));
    for (let k = 1; k <= n; k++) res.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
    lastMap.push(res.length - 1);
  }
  return res;
}
function mapIdx(_orig: Pt[], idx: number[]) {
  return idx.map((i) => lastMap[i] ?? 0);
}

export interface Pose { x: number; y: number; angle: number }

export function poseAt(t: Track, s: number): Pose {
  const S = Math.max(0, Math.min(t.length, s));
  let lo = 0;
  let hi = t.cum.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (t.cum[mid] <= S) lo = mid; else hi = mid;
  }
  const seg = t.cum[hi] - t.cum[lo] || 1;
  const f = (S - t.cum[lo]) / seg;
  const a = t.pts[lo];
  const b = t.pts[hi];
  const x = a.x + (b.x - a.x) * f;
  const y = a.y + (b.y - a.y) * f;
  // heading from a short look-ahead/behind window, for smooth turning
  const p1 = pointAt(t, S - 5);
  const p2 = pointAt(t, S + 5);
  return { x, y, angle: (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI };
}

function pointAt(t: Track, s: number): Pt {
  const S = Math.max(0, Math.min(t.length, s));
  let i = 1;
  while (i < t.cum.length - 1 && t.cum[i] < S) i++;
  const seg = t.cum[i] - t.cum[i - 1] || 1;
  const f = (S - t.cum[i - 1]) / seg;
  const a = t.pts[i - 1];
  const b = t.pts[i];
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}

export const trackToSvg = (t: Track, from = 0, to = t.length) => {
  const pts = t.pts.filter((_, i) => t.cum[i] >= from - 0.01 && t.cum[i] <= to + 0.01);
  if (from > 0) pts.unshift(poseAt(t, from));
  return pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("");
};

/** Plain polyline with rounded corners and no lane offset (used inside the car park). */
export function roundedTrack(points: Pt[], radius = 18): Track {
  const out: Pt[] = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const cur = points[i];
    const next = points[i + 1];
    const inDir = norm(sub(cur, prev));
    const outDir = norm(sub(next, cur));
    const r = Math.min(radius, len(sub(cur, prev)) / 2, len(sub(next, cur)) / 2);
    const p0 = { x: cur.x - inDir.x * r, y: cur.y - inDir.y * r };
    const p2 = { x: cur.x + outDir.x * r, y: cur.y + outDir.y * r };
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      const u = 1 - t;
      out.push({ x: u * u * p0.x + 2 * u * t * cur.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * cur.y + t * t * p2.y });
    }
  }
  out.push(points[points.length - 1]);
  return makeTrack(densify(out, 4));
}
