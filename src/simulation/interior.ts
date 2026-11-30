// Top-down layout of one car park level, and the driving lines inside it.
// NOTE: spot-level detail is a future simulation; the current system only counts
// cars at the car park entrance and exit.

import type { LotGeometry } from "../data/campus";
import { roundedTrack, type Pt, type Track } from "./path";

export const SPOT_W = 34;
export const SPOT_H = 56;
const LANE_W = 52;
const SIDE = 40; // centre of the side lanes from the edge
const X0 = 92;
const TOP = 30;

export interface Spot {
  id: string; // e.g. B-07
  row: number; // 0..3
  i: number;
  x: number; // centre
  y: number;
  facing: number; // car angle when parked (deg)
  laneY: number;
}

export interface Layout {
  W: number;
  H: number;
  spots: Spot[];
  laneY: [number, number];
  leftX: number;
  rightX: number;
  entry: Pt;
  exit: Pt;
}

export function makeLayout(lot: LotGeometry): Layout {
  const n = lot.perRow;
  const W = X0 + n * SPOT_W + X0;
  const rowTop = [TOP, TOP + SPOT_H + LANE_W, TOP + 2 * SPOT_H + LANE_W, TOP + 3 * SPOT_H + 2 * LANE_W];
  const lane1 = TOP + SPOT_H + LANE_W / 2;
  const lane2 = TOP + 3 * SPOT_H + LANE_W * 1.5;
  const H = rowTop[3] + SPOT_H + 46;
  const spots: Spot[] = [];
  const letters = ["A", "B", "C", "D"];
  for (let r = 0; r < 4; r++) {
    for (let i = 0; i < n; i++) {
      spots.push({
        id: `${letters[r]}-${String(i + 1).padStart(2, "0")}`,
        row: r,
        i,
        x: X0 + i * SPOT_W + SPOT_W / 2,
        y: rowTop[r] + SPOT_H / 2,
        facing: r % 2 === 0 ? -90 : 90,
        laneY: r < 2 ? lane1 : lane2,
      });
    }
  }
  return {
    W, H, spots, laneY: [lane1, lane2], leftX: SIDE, rightX: W - SIDE,
    entry: { x: SIDE, y: H + 60 }, exit: { x: W - SIDE, y: H + 60 },
  };
}

/** Entry gate -> up the left lane -> along the aisle -> into the spot. */
export function trackIn(L: Layout, s: Spot): Track {
  return roundedTrack([L.entry, { x: L.leftX, y: s.laneY }, { x: s.x, y: s.laneY }, { x: s.x, y: s.y }], 18);
}

/** Reverse out of the spot into the aisle (car faces east afterwards). */
export function trackReverse(L: Layout, s: Spot): Track {
  return roundedTrack([{ x: s.x, y: s.y }, { x: s.x, y: s.laneY }, { x: s.x - 30, y: s.laneY }], 16);
}

/** From the aisle to the exit gate, one-way loop. */
export function trackOut(L: Layout, s: Spot): Track {
  return roundedTrack([{ x: s.x - 30, y: s.laneY }, { x: L.rightX, y: s.laneY }, L.exit], 18);
}

/** Seeded random so the same car park always looks the same. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
