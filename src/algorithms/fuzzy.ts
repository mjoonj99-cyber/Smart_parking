// Mamdani fuzzy system, rebuilt to match our scikit-fuzzy cell (notebook cell 14):
// same universes, same membership functions, same 7 rules, AND = min,
// aggregation = max, defuzzification = centroid.
// It reproduces the notebook scores: 77.5 / 42.8 / 31.7 / 21.1 at 13:00.

const trimf = (x: number, [a, b, c]: number[]) => {
  if (x <= a) return a === b && x === a ? 1 : 0;
  if (x >= c) return b === c && x === c ? 1 : 0;
  return x < b ? (x - a) / (b - a) : x === b ? 1 : (c - x) / (c - b);
};

const trapmf = (x: number, [a, b, c, d]: number[]) => {
  if (x < a || x > d) return 0;
  if (x >= b && x <= c) return 1;
  return x < b ? (x - a) / (b - a) : (d - x) / (d - c);
};

export const AVAILABILITY_SETS = {
  low: (x: number) => trimf(x, [0, 0, 50]),
  medium: (x: number) => trimf(x, [20, 50, 80]),
  high: (x: number) => trimf(x, [50, 100, 100]),
};

export const DISTANCE_SETS = {
  near: (x: number) => trapmf(x, [0, 0, 700, 1000]),
  medium: (x: number) => trimf(x, [700, 1000, 1300]),
  far: (x: number) => trapmf(x, [1000, 1300, 1500, 1500]),
};

export const PRIORITY_PARAMS = {
  low: [0, 0, 40],
  medium: [20, 45, 70],
  high: [55, 75, 90],
  very_high: [80, 100, 100],
};

export const PRIORITY_SETS = {
  low: (x: number) => trimf(x, PRIORITY_PARAMS.low),
  medium: (x: number) => trimf(x, PRIORITY_PARAMS.medium),
  high: (x: number) => trimf(x, PRIORITY_PARAMS.high),
  very_high: (x: number) => trimf(x, PRIORITY_PARAMS.very_high),
};

type A = keyof typeof AVAILABILITY_SETS;
type D = keyof typeof DISTANCE_SETS;
type P = keyof typeof PRIORITY_PARAMS;

export const RULES: { a: A; d?: D; out: P; text: string }[] = [
  { a: "high", d: "near", out: "very_high", text: "High availability AND near → very high" },
  { a: "high", d: "medium", out: "high", text: "High availability AND medium distance → high" },
  { a: "high", d: "far", out: "medium", text: "High availability AND far → medium" },
  { a: "medium", d: "near", out: "medium", text: "Medium availability AND near → medium" },
  { a: "medium", d: "medium", out: "medium", text: "Medium availability AND medium distance → medium" },
  { a: "medium", d: "far", out: "low", text: "Medium availability AND far → low" },
  { a: "low", out: "low", text: "Low availability → low (any distance)" },
];

export interface FuzzyResult {
  score: number;
  firing: number[]; // strength of each rule
  X: number[]; // output universe (with scikit-fuzzy's extra crossing points)
  Y: number[]; // aggregated output membership
  cut: Record<"low" | "medium" | "high" | "very_high", number>;
}

export function fuzzyPriority(availability: number, distance: number): FuzzyResult {
  // scikit-fuzzy clips inputs to the universe
  const av = Math.min(100, Math.max(0, availability));
  const di = Math.min(1500, Math.max(0, distance));
  const firing = RULES.map((r) => {
    const ma = AVAILABILITY_SETS[r.a](av);
    return r.d ? Math.min(ma, DISTANCE_SETS[r.d](di)) : ma;
  });
  // Clip level of each output term (rules with the same consequent combine with max)
  const cut: Record<P, number> = { low: 0, medium: 0, high: 0, very_high: 0 };
  RULES.forEach((r, i) => (cut[r.out] = Math.max(cut[r.out], firing[i])));

  // Like scikit-fuzzy: add the points where each clipped term crosses its cut level
  const xs = new Set<number>();
  for (let y = 0; y <= 100; y++) xs.add(y);
  for (const k of Object.keys(PRIORITY_PARAMS) as P[]) {
    const [a, b, c] = PRIORITY_PARAMS[k];
    const h = cut[k];
    if (h <= 0 || h >= 1) continue;
    if (b > a) xs.add(a + h * (b - a));
    if (c > b) xs.add(c - h * (c - b));
  }
  const X = [...xs].sort((p, q) => p - q);
  const Y = X.map((x) =>
    Math.max(...(Object.keys(PRIORITY_SETS) as P[]).map((k) => Math.min(cut[k], PRIORITY_SETS[k](x))))
  );

  // Centroid of the piecewise-linear area (scikit-fuzzy's formula)
  let moment = 0;
  let area = 0;
  for (let i = 1; i < X.length; i++) {
    const [x1, x2, y1, y2] = [X[i - 1], X[i], Y[i - 1], Y[i]];
    if ((y1 === 0 && y2 === 0) || x1 === x2) continue;
    let mo: number, ar: number;
    if (y1 === y2) { mo = 0.5 * (x1 + x2); ar = (x2 - x1) * y1; }
    else if (y1 === 0) { mo = (2 / 3) * (x2 - x1) + x1; ar = 0.5 * (x2 - x1) * y2; }
    else if (y2 === 0) { mo = (1 / 3) * (x2 - x1) + x1; ar = 0.5 * (x2 - x1) * y1; }
    else { mo = ((2 / 3) * (x2 - x1) * (y2 + 0.5 * y1)) / (y1 + y2) + x1; ar = 0.5 * (x2 - x1) * (y1 + y2); }
    moment += mo * ar;
    area += ar;
  }
  return { score: area ? moment / area : 0, firing, X, Y, cut };
}
