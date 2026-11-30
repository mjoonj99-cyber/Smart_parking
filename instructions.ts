import { NODES, LOTS, type LotId } from "../data/campus";
import { ADJ, roadName, roadNameAr } from "../algorithms/astar";

export type Maneuver = "straight" | "left" | "right" | "slight-left" | "slight-right" | "roundabout" | "arrive" | "depart";

export interface Instruction {
  nodeIndex: number; // index in the node path where the maneuver happens
  maneuver: Maneuver;
  exit?: number; // roundabout exit number
  road: { en: string; ar: string };
  lot?: LotId;
}

const ang = (a: string, b: string) => Math.atan2(NODES[b].y - NODES[a].y, NODES[b].x - NODES[a].x);
const road = (a: string, b: string) => ({ en: roadName(a, b), ar: roadNameAr(a, b) });

export function buildInstructions(path: string[]): Instruction[] {
  const res: Instruction[] = [];
  if (path.length < 2) return res;
  res.push({ nodeIndex: 0, maneuver: "depart", road: road(path[0], path[1]) });
  for (let i = 1; i < path.length - 1; i++) {
    const prev = path[i - 1];
    const cur = path[i];
    const next = path[i + 1];
    if (NODES[cur].roundabout) {
      // count exits anticlockwise (as seen from above) from the entry arm
      const entry = Math.atan2(NODES[prev].y - NODES[cur].y, NODES[prev].x - NODES[cur].x);
      const arms = ADJ[cur]
        .filter((e) => e.to !== prev)
        .map((e) => {
          let d = entry - ang(cur, e.to);
          while (d <= 0) d += Math.PI * 2;
          return { to: e.to, d };
        })
        .sort((a, b) => a.d - b.d);
      res.push({ nodeIndex: i, maneuver: "roundabout", exit: arms.findIndex((a) => a.to === next) + 1, road: road(cur, next) });
      continue;
    }
    let d = ang(cur, next) - ang(prev, cur);
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    const deg = (d * 180) / Math.PI; // screen coords: positive = clockwise = right
    let m: Maneuver = "straight";
    if (deg > 60) m = "right";
    else if (deg > 20) m = "slight-right";
    else if (deg < -60) m = "left";
    else if (deg < -20) m = "slight-left";
    if (roadName(prev, cur) === roadName(cur, next) && Math.abs(deg) < 45) continue;
    res.push({ nodeIndex: i, maneuver: m, road: road(cur, next) });
  }
  const last = path[path.length - 1];
  const lot = LOTS.find((l) => l.gate === last);
  res.push({ nodeIndex: path.length - 1, maneuver: "arrive", road: { en: lot?.name ?? "", ar: lot?.nameAr ?? "" }, lot: lot?.id });
  return res;
}
