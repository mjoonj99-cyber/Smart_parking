// Every number the prototype shows is tagged with where it comes from:
//   "model"     = a real output of our trained models in the Colab notebook
//   "simulated" = prototype data made up to fill the scenario
// Keep this file separate from the UI so the real models can be plugged in later.

import type { LotId } from "./campus";

export type Source = "model" | "simulated";

export interface Tagged<T> {
  value: T;
  source: Source;
}

const m = <T,>(value: T): Tagged<T> => ({ value, source: "model" });
const s = <T,>(value: T): Tagged<T> => ({ value, source: "simulated" });

export const MODEL_METRICS = {
  randomForestAccuracy: m(94.11),
  baseline: m(87.92),
  cnnCharAccuracy: m(97.55),
  cnnPlateAccuracy: m(91.6),
  cnnMacroF1: m(0.978),
};

export type Hour = 8 | 13 | 16;
export const HOURS: Hour[] = [8, 13, 16];
export const DAY_LABEL = "Wednesday"; // DAY = 2 in the notebook

export interface HourScenario {
  hour: Hour;
  // Random Forest: probability (0-100) that the car park is Available (< 85 % full) at arrival
  availability: Record<LotId, Tagged<number>>;
  // Gate counters: cars inside right now (prototype counts)
  occupiedNow: Record<LotId, number>;
}

export const SCENARIOS: Record<Hour, HourScenario> = {
  13: {
    hour: 13,
    availability: {
      south: m(22.8), // BHMNCPNHS01
      west: m(47.0), // Others-CCCPS135a
      multi: m(100), // BHMBCCMKT01
      north: m(30.2), // BHMBCCSNH01
    },
    occupiedNow: { south: 42, west: 32, multi: 74, north: 49 },
  },
  8: {
    hour: 8,
    availability: {
      south: m(100), // notebook cell 11: BHMNCPNHS01 at 08:00 = AVAILABLE 100 %
      west: s(97),
      multi: s(100),
      north: s(95),
    },
    occupiedNow: { south: 9, west: 8, multi: 21, north: 14 },
  },
  16: {
    hour: 16,
    availability: {
      south: m(100), // notebook cell 11: BHMNCPNHS01 at 16:00 = AVAILABLE 100 %
      west: s(78),
      multi: s(100),
      north: s(61),
    },
    occupiedNow: { south: 24, west: 25, multi: 66, north: 38 },
  },
};

// Notebook reference values, used by the AI Insights panel to show that the
// in-app A-Star and Fuzzy reproduce the Colab results.
export const NOTEBOOK_REFERENCE = {
  distances: { south: 800, west: 850, multi: 900, north: 1000 } as Record<LotId, number>,
  fuzzyAt13: { multi: 77.5, west: 42.8, north: 31.7, south: 21.1 } as Record<LotId, number>,
};

export const DRIVE_SPEED_KMH = 30; // campus speed limit used for ETA
export const etaMinutes = (metres: number) => metres / ((DRIVE_SPEED_KMH * 1000) / 60);
