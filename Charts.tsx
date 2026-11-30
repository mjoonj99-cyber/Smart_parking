import { useMemo, useState } from "react";
import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, Area, AreaChart, Legend as RLegend,
} from "recharts";
import { ML_BASELINE, ML_COMPARISON, CNN_REPORT, CNN_TRAINING, CNN_CLASS_COUNTS } from "../../data/results";
import { AVAILABILITY_SETS, DISTANCE_SETS, PRIORITY_SETS, RULES, fuzzyPriority } from "../../algorithms/fuzzy";
import { analyse } from "../../algorithms/engine";
import { LOTS, type LotId } from "../../data/campus";
import { useL, useSiteLang } from "../../i18n/site";
import { CHART } from "./ui";

const tick = { fill: CHART.axis, fontSize: 12 };
const ttStyle = { contentStyle: { background: "#0b1628", border: "1px solid rgba(255,255,255,.1)", borderRadius: 10, color: "#e2e8f0" }, labelStyle: { color: "#e2e8f0" } };

export function ModelComparisonChart() {
  const L = useL();
  const { lang } = useSiteLang();
  const data = ML_COMPARISON.map((m) => ({ ...m }));
  return (
    <div className="h-72" dir="ltr">
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ left: 20, right: 40, top: 10, bottom: 10 }}>
          <CartesianGrid stroke={CHART.grid} horizontal={false} />
          <XAxis type="number" domain={[80, 100]} tick={tick} unit="%" />
          <YAxis type="category" dataKey="model" tick={{ ...tick, fill: "#cbd5e1" }} width={130} />
          <Tooltip {...ttStyle} formatter={(v: number) => [`${v.toFixed(2)}%`, L("Accuracy", "الدقة")]} cursor={{ fill: "rgba(255,255,255,.04)" }} />
          <ReferenceLine x={ML_BASELINE} stroke={CHART.orange} strokeDasharray="5 4" label={{ value: `${L("Baseline", "خط الأساس")} ${ML_BASELINE}%`, fill: CHART.orange, fontSize: 12, position: "top" }} />
          <Bar dataKey="accuracy" radius={[0, 6, 6, 0]} label={{ position: "right", fill: "#e2e8f0", fontSize: 12, formatter: (v: number) => `${v.toFixed(2)}%` }}>
            {data.map((d) => <Cell key={d.model} fill={d.best ? CHART.blue : d.accuracy < ML_BASELINE ? CHART.red : "#475569"} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <span className="sr-only">{lang}</span>
    </div>
  );
}

const NAMES: Record<LotId, { en: string; ar: string }> = {
  south: { en: "South", ar: "الجنوبية" }, west: { en: "West", ar: "الغربية" }, multi: { en: "Multi-Level", ar: "متعددة الطوابق" }, north: { en: "North", ar: "الشمالية" },
};

export function ScenarioBars({ metric, hour = 13 }: { metric: "distance" | "score" | "availability"; hour?: 8 | 13 | 16 }) {
  const L = useL();
  const { lang } = useSiteLang();
  const a = useMemo(() => analyse(hour), [hour]);
  const data = LOTS.map((l) => ({
    name: NAMES[l.id][lang],
    value: metric === "distance" ? Math.round(a.lots[l.id].distance) : metric === "score" ? +a.lots[l.id].score.toFixed(1) : +a.lots[l.id].availability.value.toFixed(1),
    best: a.best === l.id,
  })).sort((x, y) => (metric === "distance" ? x.value - y.value : y.value - x.value));
  const unit = metric === "distance" ? " m" : metric === "availability" ? "%" : "";
  const color = (d: { best: boolean; value: number }) =>
    metric === "distance" ? (d.best ? CHART.blue : "#475569") : metric === "score" ? (d.best ? CHART.blue : "#475569") : d.value >= 70 ? CHART.green : d.value >= 40 ? CHART.orange : CHART.red;
  return (
    <div className="h-60" dir="ltr">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 24, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={CHART.grid} vertical={false} />
          <XAxis dataKey="name" tick={{ ...tick, fill: "#cbd5e1" }} interval={0} />
          <YAxis tick={tick} width={40} domain={metric === "distance" ? [0, 1100] : [0, 100]} />
          <Tooltip {...ttStyle} formatter={(v: number) => [`${v}${unit}`, metric === "distance" ? L("A-Star distance", "مسافة A-Star") : metric === "score" ? L("Fuzzy priority", "أولوية Fuzzy") : L("Availability", "التوفر")]} cursor={{ fill: "rgba(255,255,255,.04)" }} />
          <Bar dataKey="value" radius={[6, 6, 0, 0]} label={{ position: "top", fill: "#e2e8f0", fontSize: 12, formatter: (v: number) => `${v}${unit}` }}>
            {data.map((d) => <Cell key={d.name} fill={color(d)} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TrainingCurves() {
  const L = useL();
  const [which, setWhich] = useState<"acc" | "loss">("acc");
  const data = CNN_TRAINING.map(([e, acc, loss, vacc, vloss]) => ({ e, train: which === "acc" ? +(acc * 100).toFixed(2) : loss, val: which === "acc" ? +(vacc * 100).toFixed(2) : vloss }));
  return (
    <div>
      <div className="flex gap-2 mb-3">
        {(["acc", "loss"] as const).map((k) => (
          <button key={k} onClick={() => setWhich(k)} className={`btn-sm rounded-lg px-3 text-sm font-semibold border ${which === k ? "bg-brand-500 text-white border-brand-500" : "border-white/10 text-slate-300"}`}>
            {k === "acc" ? L("Accuracy", "الدقة") : L("Loss", "الخطأ")}
          </button>
        ))}
      </div>
      <div className="h-64" dir="ltr">
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={CHART.grid} />
            <XAxis dataKey="e" tick={tick} label={{ value: L("Epoch", "الدورة"), position: "insideBottomRight", offset: -2, fill: CHART.axis, fontSize: 12 }} />
            <YAxis tick={tick} width={44} domain={which === "acc" ? [0, 100] : [0, "auto"]} />
            <Tooltip {...ttStyle} />
            <RLegend wrapperStyle={{ fontSize: 12, color: "#cbd5e1" }} />
            <ReferenceLine x={27} stroke={CHART.green} strokeDasharray="4 4" label={{ value: L("best epoch 27", "أفضل دورة 27"), fill: CHART.green, fontSize: 11, position: "insideTopLeft" }} />
            <Line type="monotone" dataKey="train" name={L("Training (augmented)", "التدريب (مع التكبير)")} stroke={CHART.blue2} dot={false} strokeWidth={2} />
            <Line type="monotone" dataKey="val" name={L("Validation", "التحقق")} stroke={CHART.green} dot={false} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function PerClassF1() {
  const L = useL();
  const data = CNN_REPORT.map(([c, p, r, f, n]) => ({ c, f1: f, p, r, n }));
  return (
    <div className="h-64" dir="ltr">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={CHART.grid} vertical={false} />
          <XAxis dataKey="c" tick={{ ...tick, fill: "#cbd5e1" }} interval={0} />
          <YAxis domain={[0.8, 1]} tick={tick} width={40} />
          <Tooltip {...ttStyle} formatter={(v: number, k: string) => [v.toFixed(3), k]} labelFormatter={(c) => `${L("Class", "الفئة")} ${c}`} />
          <Bar dataKey="f1" name="F1" radius={[4, 4, 0, 0]}>
            {data.map((d) => <Cell key={d.c} fill={d.f1 >= 0.999 ? CHART.green : d.f1 < 0.9 ? CHART.orange : CHART.blue} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ClassCounts() {
  const data = CNN_CLASS_COUNTS.map(([c, n]) => ({ c, n }));
  return (
    <div className="h-56" dir="ltr">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={CHART.grid} vertical={false} />
          <XAxis dataKey="c" tick={{ ...tick, fill: "#cbd5e1" }} interval={0} />
          <YAxis tick={tick} width={36} />
          <Tooltip {...ttStyle} />
          <Bar dataKey="n" name="characters" fill={CHART.blue} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ---------------- fuzzy membership functions (original definitions) ---------------- */

export function MembershipChart({ variable }: { variable: "availability" | "distance" | "priority" }) {
  const L = useL();
  const cfg = {
    availability: { max: 100, step: 1, sets: AVAILABILITY_SETS, names: ["low", "medium", "high"], unit: "%" },
    distance: { max: 1500, step: 10, sets: DISTANCE_SETS, names: ["near", "medium", "far"], unit: " m" },
    priority: { max: 100, step: 1, sets: PRIORITY_SETS, names: ["low", "medium", "high", "very_high"], unit: "" },
  }[variable];
  const colors = variable === "distance" ? [CHART.green, CHART.orange, CHART.red] : [CHART.red, CHART.orange, CHART.green, CHART.blue];
  const data = [];
  for (let x = 0; x <= cfg.max; x += cfg.step) {
    const row: Record<string, number> = { x };
    cfg.names.forEach((n) => (row[n] = +(cfg.sets as Record<string, (v: number) => number>)[n](x).toFixed(3)));
    data.push(row);
  }
  return (
    <div className="h-44" dir="ltr">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
          <CartesianGrid stroke={CHART.grid} />
          <XAxis dataKey="x" tick={tick} type="number" domain={[0, cfg.max]} ticks={variable === "distance" ? [0, 300, 700, 1000, 1300, 1500] : [0, 20, 50, 80, 100]} />
          <YAxis domain={[0, 1]} tick={tick} ticks={[0, 0.5, 1]} />
          <Tooltip {...ttStyle} labelFormatter={(x) => `${x}${cfg.unit}`} />
          <RLegend wrapperStyle={{ fontSize: 11 }} />
          {cfg.names.map((n, i) => <Line key={n} type="linear" dataKey={n} stroke={colors[i]} dot={false} strokeWidth={2} isAnimationActive={false} />)}
        </LineChart>
      </ResponsiveContainer>
      <span className="sr-only">{L("membership", "الانتماء")}</span>
    </div>
  );
}

export function FuzzyPlayground() {
  const L = useL();
  const [av, setAv] = useState(100);
  const [di, setDi] = useState(900);
  const r = useMemo(() => fuzzyPriority(av, di), [av, di]);
  const curve = r.X.map((x, i) => ({ x: +x.toFixed(2), mu: +r.Y[i].toFixed(3) }));
  const presets: { id: LotId; av: number; di: number }[] = [
    { id: "multi", av: 100, di: 900 }, { id: "west", av: 47, di: 850 }, { id: "north", av: 30.2, di: 1000 }, { id: "south", av: 22.8, di: 800 },
  ];
  const { lang } = useSiteLang();
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="card p-5 flex flex-col gap-5">
        <div className="flex flex-wrap gap-2">
          <span className="text-sm text-slate-400 me-1">{L("13:00 inputs", "مدخلات 1:00 م")}:</span>
          {presets.map((p) => (
            <button key={p.id} onClick={() => { setAv(p.av); setDi(p.di); }} className={`btn-sm rounded-lg px-3 text-sm font-semibold border ${av === p.av && di === p.di ? "bg-brand-500 text-white border-brand-500" : "border-white/10 text-slate-300 hover:bg-white/5"}`}>{NAMES[p.id][lang]}</button>
          ))}
        </div>
        <label className="grid gap-2">
          <span className="flex justify-between text-sm"><span className="text-slate-300">{L("Availability probability", "احتمال التوفر")}</span><b className="text-white num">{av.toFixed(1)}%</b></span>
          <input type="range" min={0} max={100} step={0.1} value={av} onChange={(e) => setAv(+e.target.value)} />
        </label>
        <label className="grid gap-2">
          <span className="flex justify-between text-sm"><span className="text-slate-300">{L("Distance (A-Star)", "المسافة (A-Star)")}</span><b className="text-white num">{di} m</b></span>
          <input type="range" min={0} max={1500} step={10} value={di} onChange={(e) => setDi(+e.target.value)} />
        </label>
        <div className="grid gap-1.5">
          <div className="text-xs font-semibold text-slate-400">{L("Rule firing strength", "قوة تفعيل القواعد")}</div>
          {RULES.map((rule, i) => (
            <div key={i} className="grid grid-cols-[1fr_auto] items-center gap-3 text-xs">
              <div>
                <div className="text-slate-300" dir="ltr">{rule.text}</div>
                <div className="h-1.5 rounded bg-white/5 mt-1 overflow-hidden"><div className="h-full bg-brand-500 transition-all" style={{ width: `${r.firing[i] * 100}%` }} /></div>
              </div>
              <span className="num text-slate-400 w-10 text-end">{(r.firing[i] * 100).toFixed(0)}%</span>
            </div>
          ))}
        </div>
      </div>
      <div className="card p-5 flex flex-col gap-3">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-sm text-slate-400">{L("Parking priority (centroid)", "أولوية الموقف (المركز)")}</div>
            <div className="text-5xl font-bold text-white num">{r.score.toFixed(1)}</div>
          </div>
          <div className="text-xs text-slate-500 text-end max-w-[14rem]">{L("Aggregated output after clipping each consequent by its rule strength", "المخرج المجمّع بعد قصّ كل نتيجة بقوة قاعدتها")}</div>
        </div>
        <div className="h-56" dir="ltr">
          <ResponsiveContainer>
            <AreaChart data={curve} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
              <CartesianGrid stroke={CHART.grid} />
              <XAxis dataKey="x" type="number" domain={[0, 100]} tick={tick} />
              <YAxis domain={[0, 1]} tick={tick} ticks={[0, 0.5, 1]} />
              <Area type="linear" dataKey="mu" stroke={CHART.blue} fill={CHART.blue} fillOpacity={0.25} isAnimationActive={false} />
              <ReferenceLine x={+r.score.toFixed(2)} stroke={CHART.green} strokeWidth={2} label={{ value: r.score.toFixed(1), fill: CHART.green, fontSize: 12, position: "top" }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
