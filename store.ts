// Shared simulation state. The phone app writes to it; the website panels
// (AI Engine, Live System Activity, demo controls) read from it.
// It also owns the simulation clock, so Pause / 1x-2x-4x affect the whole demo.

import { useSyncExternalStore } from "react";
import type { LotId } from "../data/campus";
import type { Hour } from "../data/scenario";
import { analyse, type Analysis } from "../algorithms/engine";
import type { GateCase } from "../data/plates";

export type Status = "idle" | "running" | "done" | "warning";
export type LogKind = "app" | "rf" | "astar" | "fuzzy" | "cnn" | "gate" | "indoor" | "system";
export type ScenarioId = "morning" | "afternoon" | "full" | "visitor" | "lowconf";

export interface LogEntry {
  id: number;
  at: number; // sim seconds since start
  kind: LogKind;
  en: string;
  ar: string;
}

export interface SimState {
  hour: Hour;
  speed: 1 | 2 | 4;
  paused: boolean;
  scenario: ScenarioId | null;
  running: boolean; // a scripted demo is running
  done: boolean;
  analysis: Analysis;
  rf: Status;
  astar: { status: Status; from: string; dest: LotId | null; distance: number; remaining: number; expanded: number; rerouted: boolean };
  fuzzy: Status;
  cnn: { status: Status; plate: string | null; truth: string | null; confidence: number | null; decision: "subscriber" | "visitor" | "guard" | null };
  appScreen: string;
  occupied: Record<LotId, number> | null;
  logs: LogEntry[];
  fullscreen: boolean;
  gateCase: "auto" | GateCase;
}

const init = (): SimState => ({
  hour: 13,
  speed: 1,
  paused: false,
  scenario: null,
  running: false,
  done: false,
  analysis: analyse(13),
  rf: "done",
  astar: { status: "idle", from: "Driver", dest: null, distance: 0, remaining: 0, expanded: 0, rerouted: false },
  fuzzy: "done",
  cnn: { status: "idle", plate: null, truth: null, confidence: null, decision: null },
  appScreen: "splash",
  occupied: null,
  logs: [],
  fullscreen: false,
  gateCase: "auto",
});

let state: SimState = init();
const listeners = new Set<() => void>();
const emitChange = () => listeners.forEach((l) => l());

export const sim = {
  get: () => state,
  set(patch: Partial<SimState> | ((s: SimState) => Partial<SimState>)) {
    const p = typeof patch === "function" ? patch(state) : patch;
    state = { ...state, ...p };
    emitChange();
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => { listeners.delete(l); };
  },
  reset() {
    const keep = { fullscreen: state.fullscreen, speed: state.speed };
    state = { ...init(), ...keep };
    clock.now = 0;
    clock.timers = [];
    logId = 0;
    emitChange();
  },
  log(kind: LogKind, en: string, ar: string) {
    const entry: LogEntry = { id: ++logId, at: clock.now / 1000, kind, en, ar };
    state = { ...state, logs: [...state.logs.slice(-199), entry] };
    emitChange();
  },
};
let logId = 0;

export function useSim<T>(sel: (s: SimState) => T): T {
  return useSyncExternalStore(sim.subscribe, () => sel(state), () => sel(state));
}

/* ---------------- commands from the website to the phone app ---------------- */

export type Command =
  | { type: "scenario"; id: ScenarioId }
  | { type: "reset" }
  | { type: "fill" };

const cmdListeners = new Set<(c: Command) => void>();
export const commands = {
  send: (c: Command) => cmdListeners.forEach((l) => l(c)),
  on: (l: (c: Command) => void) => {
    cmdListeners.add(l);
    return () => { cmdListeners.delete(l); };
  },
};

/* ---------------- simulation clock ---------------- */

interface Timer { at: number; fn: () => void; id: number }
const clock = { now: 0, timers: [] as Timer[], last: 0, tid: 0 };

/** Milliseconds of simulated time this frame (0 when paused). */
export let frameDt = 0;

function loop(t: number) {
  const real = clock.last ? Math.min(50, t - clock.last) : 16;
  clock.last = t;
  frameDt = state.paused ? 0 : real * state.speed;
  clock.now += frameDt;
  if (clock.timers.length) {
    const due = clock.timers.filter((x) => x.at <= clock.now);
    if (due.length) {
      clock.timers = clock.timers.filter((x) => x.at > clock.now);
      due.forEach((x) => x.fn());
    }
  }
  requestAnimationFrame(loop);
}
if (typeof window !== "undefined") requestAnimationFrame(loop);

/** setTimeout on simulated time: respects Pause and speed. Returns a cancel function. */
export function simTimeout(fn: () => void, ms: number) {
  const id = ++clock.tid;
  clock.timers.push({ at: clock.now + ms, fn, id });
  return () => { clock.timers = clock.timers.filter((x) => x.id !== id); };
}
export const simSleep = (ms: number) => new Promise<void>((r) => simTimeout(r, ms));
export const simNow = () => clock.now;

/* ---------------- light persistence ---------------- */

const KEY = "smart-parking-sim";
export function loadPrefs(): { speed?: 1 | 2 | 4; scenario?: ScenarioId; lang?: "en" | "ar" } {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
}
export function savePrefs(p: Record<string, unknown>) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...loadPrefs(), ...p })); } catch { /* storage unavailable */ }
}
