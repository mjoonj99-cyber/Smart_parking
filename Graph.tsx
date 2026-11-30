import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Play, Pause, StepForward, RotateCcw } from "lucide-react";
import { LOTS, NODES, ROADS, LOT_BY_ID, type LotId } from "../../data/campus";
import { astarSteps, heuristic } from "../../algorithms/astar";
import { useL } from "../../i18n/site";
import { Badge } from "./ui";

const VB = "-90 -20 1240 940";
const label = (id: string) => (id === "Driver" ? "Start" : id.startsWith("gate:") ? LOT_BY_ID[id.slice(5) as LotId].short : id);
const LOT_COLOR: Record<string, string> = { available: "#22c55e", limited: "#f59e0b", full: "#ef4444" };

export function GraphBase({ nodeFill, nodeStroke, edgeStyle, extra, lotColors, showWeights = true, highlightPath }: {
  nodeFill?: (id: string) => string;
  nodeStroke?: (id: string) => string;
  edgeStyle?: (a: string, b: string) => { stroke: string; width: number; opacity?: number } | null;
  extra?: React.ReactNode;
  lotColors?: Partial<Record<LotId, string>>;
  showWeights?: boolean;
  highlightPath?: string[];
}) {
  const onPath = (a: string, b: string) => {
    if (!highlightPath) return false;
    for (let i = 1; i < highlightPath.length; i++) {
      if ((highlightPath[i - 1] === a && highlightPath[i] === b) || (highlightPath[i - 1] === b && highlightPath[i] === a)) return true;
    }
    return false;
  };
  return (
    <svg viewBox={VB} className="w-full h-auto" role="img" aria-label="Campus road graph">
      <defs>
        <pattern id="gridp" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="rgba(148,163,184,.06)" /></pattern>
      </defs>
      <rect x="-90" y="-20" width="1240" height="940" fill="url(#gridp)" />
      {LOTS.map((l) => (
        <g key={l.id}>
          <rect x={l.rect.x} y={l.rect.y} width={l.rect.w} height={l.rect.h} rx={14}
            fill={(lotColors?.[l.id] ?? "#334155") + "22"} stroke={lotColors?.[l.id] ?? "#334155"} strokeWidth={3} />
          <text x={l.rect.x + l.rect.w / 2} y={l.rect.y + l.rect.h / 2 + 8} textAnchor="middle" fill="#cbd5e1" fontSize="24" fontWeight="700">P</text>
        </g>
      ))}
      {ROADS.map((r, i) => {
        const a = NODES[r.a], b = NODES[r.b];
        const st = edgeStyle?.(r.a, r.b);
        const hp = onPath(r.a, r.b);
        const w = Math.round(Math.hypot(a.x - b.x, a.y - b.y));
        return (
          <g key={i}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={hp ? "#3b82f6" : st?.stroke ?? "#334155"} strokeWidth={hp ? 12 : st?.width ?? 6} strokeLinecap="round" opacity={st?.opacity ?? 1} />
            {showWeights && (
              <g transform={`translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2})`}>
                <rect x={-24} y={-14} width={48} height={24} rx={8} fill="#0b1628" stroke="rgba(148,163,184,.25)" />
                <text y={4} textAnchor="middle" fontSize="15" fill="#94a3b8" className="mono">{w}</text>
              </g>
            )}
          </g>
        );
      })}
      {Object.values(NODES).map((n) => {
        const isGate = n.id.startsWith("gate:");
        return (
          <g key={n.id} transform={`translate(${n.x} ${n.y})`}>
            <circle r={isGate ? 16 : n.id === "Driver" ? 20 : 18} fill={nodeFill?.(n.id) ?? (n.id === "Driver" ? "#3b82f6" : "#0f1c33")} stroke={nodeStroke?.(n.id) ?? (isGate ? "#64748b" : "#94a3b8")} strokeWidth={3} />
            <text y={isGate ? -26 : 5} textAnchor="middle" fontSize={isGate ? 20 : 15} fontWeight={700} fill={isGate ? "#e2e8f0" : "#e2e8f0"}>{label(n.id)}</text>
          </g>
        );
      })}
      {extra}
    </svg>
  );
}

/** Hero illustration: availability colours and a pulsing route to the recommended car park. */
export function HeroGraph({ colors, path }: { colors: Partial<Record<LotId, string>>; path: string[] }) {
  const d = path.map((id, i) => `${i ? "L" : "M"}${NODES[id].x} ${NODES[id].y}`).join("");
  return (
    <GraphBase showWeights={false} lotColors={colors}
      extra={
        <>
          <path d={d} fill="none" stroke="#3b82f6" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={0.35} />
          <motion.path d={d} fill="none" stroke="#93c5fd" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round"
            initial={{ pathLength: 0 } as never} animate={{ pathLength: 1 } as never} transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 0.8, ease: "easeInOut" }} />
        </>
      } />
  );
}

/** Interactive A-Star: watch the open/closed sets grow, then the final path. */
export function AStarExplorer() {
  const L = useL();
  const [goal, setGoal] = useState<LotId>("multi");
  const steps = useMemo(() => astarSteps("Driver", LOT_BY_ID[goal].gate), [goal]);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => { setI(0); setPlaying(false); }, [goal]);
  useEffect(() => {
    if (!playing) return;
    if (i >= steps.length - 1) { setPlaying(false); return; }
    const id = window.setTimeout(() => setI((x) => x + 1), 900);
    return () => clearTimeout(id);
  }, [playing, i, steps.length]);
  const st = steps[Math.min(i, steps.length - 1)];
  const gateId = LOT_BY_ID[goal].gate;
  const pathEdges = new Set<string>();
  if (st.done) for (let k = 1; k < st.path.length; k++) { pathEdges.add(st.path[k - 1] + "|" + st.path[k]); pathEdges.add(st.path[k] + "|" + st.path[k - 1]); }
  const treeEdge = (a: string, b: string) => st.came[b] === a || st.came[a] === b;
  const rows = Object.keys(st.g).sort((a, b) => st.f[a] - st.f[b]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="text-sm text-slate-400 me-1">{L("Destination", "الوجهة")}:</span>
          {LOTS.map((l) => (
            <button key={l.id} onClick={() => setGoal(l.id)} className={`btn-sm rounded-lg px-3 text-sm font-semibold border ${goal === l.id ? "bg-brand-500 text-white border-brand-500" : "border-white/10 text-slate-300 hover:bg-white/5"}`}>{l.short}</button>
          ))}
        </div>
        <GraphBase
          highlightPath={st.done ? st.path : undefined}
          nodeFill={(id) => (id === st.current ? "#facc15" : st.closed.includes(id) ? "#334155" : st.open.includes(id) ? "#1e3a8a" : id === "Driver" ? "#3b82f6" : "#0f1c33")}
          nodeStroke={(id) => (id === gateId ? "#22c55e" : st.relaxed.includes(id) ? "#60a5fa" : st.open.includes(id) ? "#60a5fa" : "#94a3b8")}
          edgeStyle={(a, b) => (pathEdges.has(a + "|" + b) ? null : treeEdge(a, b) ? { stroke: "#1d4ed8", width: 7 } : null)}
        />
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <button className="btn-primary btn-sm" onClick={() => { if (i >= steps.length - 1) setI(0); setPlaying((p) => !p); }}>{playing ? <Pause size={15} /> : <Play size={15} />}{playing ? L("Pause", "إيقاف") : L("Run A-Star", "شغّل A-Star")}</button>
          <button className="btn-ghost btn-sm" onClick={() => { setPlaying(false); setI((x) => Math.min(steps.length - 1, x + 1)); }}><StepForward size={15} />{L("Step", "خطوة")}</button>
          <button className="btn-ghost btn-sm" onClick={() => { setPlaying(false); setI(0); }}><RotateCcw size={15} />{L("Reset", "إعادة")}</button>
          <span className="text-sm text-slate-400 ms-auto num">{L("Step", "الخطوة")} {Math.min(i, steps.length - 1) + 1} / {steps.length}</span>
        </div>
        <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5"><i className="w-3 h-3 rounded-full bg-yellow-400 inline-block" />{L("Current", "الحالية")}</span>
          <span className="inline-flex items-center gap-1.5"><i className="w-3 h-3 rounded-full bg-blue-900 border border-blue-400 inline-block" />{L("Open set", "المفتوحة")}</span>
          <span className="inline-flex items-center gap-1.5"><i className="w-3 h-3 rounded-full bg-slate-700 inline-block" />{L("Closed set", "المغلقة")}</span>
          <span className="inline-flex items-center gap-1.5"><i className="w-6 h-1.5 rounded bg-blue-500 inline-block" />{L("Final path", "المسار النهائي")}</span>
        </div>
      </div>
      <div className="card p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div className="mono text-lg text-white">f(n) = g(n) + h(n)</div>
          <Badge kind="live" />
        </div>
        <p className="text-sm text-slate-400">
          {L("g = road metres from the start, h = straight-line metres to the gate. The node with the lowest f is expanded next.",
            "g = الأمتار المقطوعة على الطرق من البداية، وh = المسافة المستقيمة إلى البوابة. تُوسَّع العقدة ذات أقل f أولًا.")}
        </p>
        <div className="rounded-xl bg-ink-900/70 border border-white/5 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="text-xs text-slate-400 bg-white/[0.03]"><tr><th className="text-start px-3 py-2">{L("Node", "العقدة")}</th><th className="px-2 py-2 text-end">g</th><th className="px-2 py-2 text-end">h</th><th className="px-3 py-2 text-end">f</th></tr></thead>
            <tbody>
              {rows.map((n) => (
                <tr key={n} className={`border-t border-white/5 ${n === st.current ? "bg-yellow-400/10" : ""}`}>
                  <td className="px-3 py-1.5">{label(n)}{st.closed.includes(n) ? <span className="text-slate-500"> ✓</span> : ""}</td>
                  <td className="px-2 py-1.5 text-end num mono">{Math.round(st.g[n])}</td>
                  <td className="px-2 py-1.5 text-end num mono text-slate-400">{Math.round(heuristic(n, gateId))}</td>
                  <td className="px-3 py-1.5 text-end num mono text-white">{Math.round(st.f[n])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {st.done ? (
          <div className="rounded-xl border border-brand-500/30 bg-brand-500/10 p-3 text-sm">
            <div className="text-white font-semibold">{L("Shortest route found", "تم إيجاد أقصر مسار")}: <span className="num">{Math.round(st.g[gateId])} m</span></div>
            <div className="text-slate-300 mt-1 mono text-xs">{st.path.map(label).join(" → ")}</div>
            <div className="text-slate-400 mt-1 text-xs">{L("Nodes expanded", "العقد الموسّعة")}: {steps.length}</div>
          </div>
        ) : (
          <div className="text-sm text-slate-400">{L("Expanding", "يتم توسيع")} <b className="text-yellow-300">{label(st.current)}</b>{st.relaxed.length ? <> → {L("updated", "تحديث")} {st.relaxed.map(label).join(", ")}</> : null}</div>
        )}
      </div>
    </div>
  );
}

export { LOT_COLOR };
