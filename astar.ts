// A-Star on the campus road graph. Edge weight = road length in metres,
// heuristic = straight-line (Euclidean) distance, which never overestimates.

import { NODES, ROADS, type GraphNode } from "../data/campus";

export interface Edge {
  to: string;
  w: number;
  name: string;
  nameAr: string;
}

const dist = (a: GraphNode, b: GraphNode) => Math.hypot(a.x - b.x, a.y - b.y);

export const ADJ: Record<string, Edge[]> = (() => {
  const adj: Record<string, Edge[]> = {};
  for (const id of Object.keys(NODES)) adj[id] = [];
  for (const r of ROADS) {
    const w = Math.round(dist(NODES[r.a], NODES[r.b]));
    adj[r.a].push({ to: r.b, w, name: r.name, nameAr: r.nameAr });
    adj[r.b].push({ to: r.a, w, name: r.name, nameAr: r.nameAr });
  }
  return adj;
})();

export const roadName = (a: string, b: string) =>
  ADJ[a]?.find((e) => e.to === b)?.name ?? "";
export const roadNameAr = (a: string, b: string) =>
  ADJ[a]?.find((e) => e.to === b)?.nameAr ?? "";

export interface AStarResult {
  path: string[];
  distance: number;
  expanded: number; // nodes taken off the open list
}

export function heuristic(a: string, b: string) {
  return dist(NODES[a], NODES[b]);
}

export function astar(start: string, goal: string): AStarResult {
  const g: Record<string, number> = { [start]: 0 };
  const came: Record<string, string> = {};
  const open = new Set<string>([start]);
  const closed = new Set<string>();
  const f = (n: string) => g[n] + heuristic(n, goal);
  let expanded = 0;

  while (open.size) {
    let cur = "";
    for (const n of open) if (!cur || f(n) < f(cur) - 1e-9) cur = n;
    open.delete(cur);
    expanded++;
    if (cur === goal) {
      const path = [cur];
      while (came[path[0]]) path.unshift(came[path[0]]);
      return { path, distance: g[goal], expanded };
    }
    closed.add(cur);
    for (const e of ADJ[cur]) {
      if (closed.has(e.to)) continue;
      const tentative = g[cur] + e.w;
      if (g[e.to] === undefined || tentative < g[e.to]) {
        g[e.to] = tentative;
        came[e.to] = cur;
        open.add(e.to);
      }
    }
  }
  return { path: [], distance: Infinity, expanded };
}

/* ---------- step-by-step version for the visual explorer ---------- */

export interface AStarStep {
  current: string;
  open: string[];
  closed: string[];
  g: Record<string, number>;
  f: Record<string, number>;
  came: Record<string, string>;
  relaxed: string[]; // neighbours improved in this step
  done: boolean;
  path: string[];
}

export function astarSteps(start: string, goal: string): AStarStep[] {
  const g: Record<string, number> = { [start]: 0 };
  const f: Record<string, number> = { [start]: heuristic(start, goal) };
  const came: Record<string, string> = {};
  const open = new Set<string>([start]);
  const closed = new Set<string>();
  const steps: AStarStep[] = [];
  while (open.size) {
    let cur = "";
    for (const n of open) if (!cur || f[n] < f[cur] - 1e-9) cur = n;
    open.delete(cur);
    if (cur === goal) {
      const path = [cur];
      while (came[path[0]]) path.unshift(came[path[0]]);
      steps.push({ current: cur, open: [...open], closed: [...closed], g: { ...g }, f: { ...f }, came: { ...came }, relaxed: [], done: true, path });
      return steps;
    }
    closed.add(cur);
    const relaxed: string[] = [];
    for (const e of ADJ[cur]) {
      if (closed.has(e.to)) continue;
      const tg = g[cur] + e.w;
      if (g[e.to] === undefined || tg < g[e.to]) {
        g[e.to] = tg;
        f[e.to] = tg + heuristic(e.to, goal);
        came[e.to] = cur;
        open.add(e.to);
        relaxed.push(e.to);
      }
    }
    steps.push({ current: cur, open: [...open], closed: [...closed], g: { ...g }, f: { ...f }, came: { ...came }, relaxed, done: false, path: [] });
  }
  return steps;
}
