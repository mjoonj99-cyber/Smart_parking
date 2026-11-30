// Glue between the three decision techniques:
// Random Forest availability (from scenario data) -> A-Star distance -> Fuzzy priority.

import { LOTS, START_NODE, type LotId } from "../data/campus";
import { SCENARIOS, type Hour, type Tagged } from "../data/scenario";
import { astar } from "./astar";
import { fuzzyPriority } from "./fuzzy";

export interface LotAnalysis {
  id: LotId;
  availability: Tagged<number>;
  distance: number;
  path: string[];
  expanded: number;
  score: number;
  firing: number[];
}

export interface Analysis {
  hour: Hour;
  lots: Record<LotId, LotAnalysis>;
  ranking: LotId[];
  best: LotId;
}

export function analyse(
  hour: Hour,
  opts: { from?: string; extraDistance?: number; override?: Partial<Record<LotId, number>> } = {}
): Analysis {
  const from = opts.from ?? START_NODE;
  const extra = opts.extraDistance ?? 0;
  const sc = SCENARIOS[hour];
  const lots = {} as Record<LotId, LotAnalysis>;
  for (const lot of LOTS) {
    const r = astar(from, lot.gate);
    const ov = opts.override?.[lot.id];
    const availability: Tagged<number> =
      ov !== undefined ? { value: ov, source: "simulated" } : sc.availability[lot.id];
    const distance = r.distance + extra;
    const fz = fuzzyPriority(availability.value, distance);
    lots[lot.id] = {
      id: lot.id, availability, distance, path: r.path, expanded: r.expanded,
      score: fz.score, firing: fz.firing,
    };
  }
  const ranking = (Object.keys(lots) as LotId[]).sort((a, b) => lots[b].score - lots[a].score);
  return { hour, lots, ranking, best: ranking[0] };
}

export type StatusColor = "available" | "limited" | "full";
export const statusOf = (prob: number): StatusColor =>
  prob >= 70 ? "available" : prob >= 40 ? "limited" : "full";
