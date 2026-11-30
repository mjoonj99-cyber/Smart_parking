import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Lang } from "../i18n";
import { BUILDINGS, LAWNS, LOTS, NODES, ROADS, capacityOf, type LotId, type LotGeometry } from "../../data/campus";
import { RB_RADIUS, type Pose, type Track, trackToSvg } from "../../simulation/path";
import { rng } from "../../simulation/interior";
import { Car } from "./Car";

export interface View { k: number; tx: number; ty: number }

export const STATUS_COLORS = { available: "#1f9d55", limited: "#e07b00", full: "#d64040", none: "#9aa3b2", best: "#1f6feb" };

const EXTERNAL = { x1: -80, y1: 600, x2: 100, y2: 600 };

function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

const inRect = (x: number, y: number, r: { x: number; y: number; w: number; h: number }, m = 8) =>
  x > r.x - m && x < r.x + r.w + m && y > r.y - m && y < r.y + r.h + m;

const TREES = (() => {
  const out: { x: number; y: number; r: number }[] = [];
  const segs = [...ROADS.map((r) => [NODES[r.a], NODES[r.b], r.main] as const), [{ x: EXTERNAL.x1, y: 600 }, { x: 100, y: 600 }, true] as const];
  const blocked = (x: number, y: number) =>
    BUILDINGS.some((b) => inRect(x, y, b, 8)) ||
    LOTS.some((l) => inRect(x, y, l.rect, 10)) ||
    segs.some(([a, b, main]) => segDist(x, y, a.x, a.y, b.x, b.y) < (main ? 24 : 20)) ||
    Object.values(NODES).some((n) => Math.hypot(n.x - x, n.y - y) < 48) ||
    Math.hypot(NODES.J3.x - x, NODES.J3.y - y) < 62;
  const R = rng(7);
  for (const [a, b, main] of segs) {
    const L = Math.hypot(b.x - a.x, b.y - a.y);
    const ux = (b.x - a.x) / L, uy = (b.y - a.y) / L;
    for (let s = 30; s < L - 20; s += 32) {
      for (const side of [-1, 1]) {
        const off = main ? 28 : 24;
        const x = a.x + ux * s - uy * off * side;
        const y = a.y + uy * s + ux * off * side;
        if (!blocked(x, y) && !out.some((t) => Math.hypot(t.x - x, t.y - y) < 18)) out.push({ x, y, r: 6.5 + R() * 2.5 });
      }
    }
  }
  for (const lw of LAWNS) {
    for (let i = 0; i < 10; i++) {
      const x = lw.x + 14 + R() * (lw.w - 28), y = lw.y + 14 + R() * (lw.h - 28);
      if (!blocked(x, y) && !out.some((t) => Math.hypot(t.x - x, t.y - y) < 20)) out.push({ x, y, r: 6 + R() * 4 });
    }
  }
  return out;
})();

const roadD = (a: { x: number; y: number }, b: { x: number; y: number }) => `M${a.x} ${a.y}L${b.x} ${b.y}`;

const BUILDING_FILL = { warm: ["#ece3d6", "#d9ccb9"], cool: ["#e1e6ee", "#c9d1dd"], mosque: ["#eee9dc", "#d8cfb8"], base: ["#e7e4df", "#d3cec6"] };

const Scenery = memo(function Scenery({ k, lotColor, bestId, selectedId, occupancy, showBest, lang }: {
  k: number; lotColor: Record<LotId, string>; bestId: LotId | null; selectedId: LotId | null;
  occupancy: Record<LotId, number>; showBest: boolean; lang: Lang;
}) {
  const label = Math.min(16, Math.max(9, 10.5 / k));
  return (
    <g>
      <rect x={-400} y={-400} width={2000} height={1800} fill="#eef0eb" />
      {/* campus boundary */}
      <rect x={-46} y={8} width={1160} height={890} rx={30} fill="#f3f4ef" stroke="#e1e4dc" strokeWidth={2} />
      {LAWNS.map((l, i) => <rect key={i} x={l.x} y={l.y} width={l.w} height={l.h} rx={l.r} fill="#d9ebc9" />)}

      {/* roads: sidewalk, casing, asphalt */}
      {[0, 1, 2].map((layer) => (
        <g key={layer} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={roadD({ x: EXTERNAL.x1, y: 600 }, NODES.Driver)} stroke={["#e4e2db", "#cdd2d9", "#ffffff"][layer]} strokeWidth={[44, 32, 27][layer]} />
          {ROADS.map((r, i) => (
            <path key={i} d={roadD(NODES[r.a], NODES[r.b])}
              stroke={["#e4e2db", "#cdd2d9", "#ffffff"][layer]}
              strokeWidth={r.main ? [44, 32, 27][layer] : [34, 24, 20][layer]} />
          ))}
          <circle cx={NODES.J3.x} cy={NODES.J3.y} r={RB_RADIUS + [22, 16, 13.5][layer]} fill={["#e4e2db", "#cdd2d9", "#ffffff"][layer]} stroke="none" />
        </g>
      ))}
      {/* lane dividers on main roads */}
      <g stroke="#dfe3e8" strokeWidth={1.2} strokeDasharray="7 7" fill="none">
        {ROADS.filter((r) => r.main).map((r, i) => {
          const a = NODES[r.a], b = NODES[r.b];
          const L = Math.hypot(b.x - a.x, b.y - a.y);
          const cut = (n: { x: number; y: number }, o: { x: number; y: number }, d: number) => ({ x: n.x + ((o.x - n.x) / L) * d, y: n.y + ((o.y - n.y) / L) * d });
          const ca = a.id === "J3" ? 42 : 16, cb = b.id === "J3" ? 42 : 16;
          return <path key={i} d={roadD(cut(a, b, ca), cut(b, a, cb))} />;
        })}
      </g>
      {/* roundabout island */}
      <circle cx={NODES.J3.x} cy={NODES.J3.y} r={RB_RADIUS - 10} fill="#cfe5bb" stroke="#ffffff" strokeWidth={3} />
      <circle cx={NODES.J3.x} cy={NODES.J3.y} r={6} fill="#86bf6a" />
      {/* campus entrance */}
      <g>
        <rect x={-30} y={572} width={9} height={10} rx={2} fill="#8d96a5" />
        <rect x={-30} y={618} width={9} height={10} rx={2} fill="#8d96a5" />
        <text x={-26} y={560} fontSize={label} textAnchor="middle" fill="#6d7480" fontWeight={600}>{lang === "ar" ? "مدخل الحرم" : "Campus Entrance"}</text>
      </g>

      {/* buildings */}
      {BUILDINGS.map((b, i) => {
        const [top, side] = BUILDING_FILL[b.tone ?? "base"];
        return (
          <g key={i}>
            <rect x={b.x + 3} y={b.y + 5} width={b.w} height={b.h} rx={8} fill="rgba(60,60,50,.10)" />
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={8} fill={side} />
            <rect x={b.x} y={b.y} width={b.w} height={b.h - 5} rx={8} fill={top} />
            {b.tone === "mosque" && <circle cx={b.x + b.w / 2} cy={b.y + b.h / 2 - 4} r={14} fill="#e2d8bd" stroke="#cbbd99" />}
            <text x={b.x + b.w / 2} y={b.y + b.h / 2 + (b.tone === "mosque" ? 26 : 3)} fontSize={label} textAnchor="middle" fill="#7b7f86" fontWeight={500}>{lang === "ar" ? b.nameAr ?? b.name : b.name}</text>
          </g>
        );
      })}

      {/* trees */}
      {TREES.map((t, i) => (
        <g key={i}>
          <circle cx={t.x + 1.5} cy={t.y + 2.5} r={t.r} fill="rgba(40,70,30,.13)" />
          <circle cx={t.x} cy={t.y} r={t.r} fill="#8cc472" />
          <circle cx={t.x - t.r * 0.3} cy={t.y - t.r * 0.3} r={t.r * 0.45} fill="#a6d48e" />
        </g>
      ))}

      {/* car parks */}
      {LOTS.map((l) => (
        <LotShape key={l.id} lot={l} color={lotColor[l.id]} best={showBest && bestId === l.id}
          selected={selectedId === l.id} occupancy={occupancy[l.id]} label={label} lang={lang} />
      ))}
    </g>
  );
});

function LotShape({ lot, color, best, selected, occupancy, label, lang }: {
  lot: LotGeometry; color: string; best: boolean; selected: boolean; occupancy: number; label: number; lang: Lang;
}) {
  const { x, y, w, h } = lot.rect;
  const g = NODES[lot.gate];
  const ring = color;
  const cap = capacityOf(lot);
  const R = rng(lot.id.length * 31 + 5);
  const cars: ReactNode[] = [];
  if (lot.kind === "surface") {
    const cols = Math.floor((w - 24) / 14);
    const rowsY = [y + 18, y + 44, y + h - 44, y + h - 18];
    const total = cols * rowsY.length;
    const filled = Math.round((occupancy / cap) * total);
    let n = 0;
    const order = Array.from({ length: total }, (_, i) => i).sort(() => R() - 0.5);
    const on = new Set(order.slice(0, filled));
    rowsY.forEach((ry, ri) => {
      for (let c = 0; c < cols; c++) {
        const cx = x + 18 + c * 14;
        if (on.has(n)) cars.push(<rect key={n} x={cx - 4} y={ry - 7.5} width={8} height={15} rx={2.4} fill={["#c9ced6", "#9aa5b5", "#e7e9ec", "#6f7b8c", "#b9c2cf"][n % 5]} />);
        n++;
      }
      void ri;
    });
  }
  return (
    <g>
      {best && <rect x={x - 12} y={y - 12} width={w + 24} height={h + 24} rx={20} fill="none" stroke={STATUS_COLORS.best} strokeWidth={4} strokeDasharray="10 6" />}
      {selected && <rect x={x - 9} y={y - 9} width={w + 18} height={h + 18} rx={18} fill="none" stroke={ring} strokeOpacity={0.35} strokeWidth={8} />}
      {lot.kind === "surface" ? (
        <g>
          <rect x={x} y={y} width={w} height={h} rx={12} fill="#596274" stroke={ring} strokeWidth={5} />
          {[y + 31, y + h - 31].map((ly, i) => <line key={i} x1={x + 10} x2={x + w - 10} y1={ly} y2={ly} stroke="#6b7487" strokeWidth={22} />)}
          {[y + 18, y + 44, y + h - 44, y + h - 18].map((ry, i) =>
            Array.from({ length: Math.floor((w - 24) / 14) + 1 }, (_, c) => (
              <line key={`${i}-${c}`} x1={x + 11 + c * 14} x2={x + 11 + c * 14} y1={ry - 9} y2={ry + 9} stroke="rgba(255,255,255,.45)" strokeWidth={1} />
            ))
          )}
          {cars}
        </g>
      ) : (
        <g>
          <rect x={x + 4} y={y + 8} width={w} height={h} rx={14} fill="rgba(30,35,45,.18)" />
          <rect x={x} y={y} width={w} height={h} rx={14} fill="#5f687b" stroke={ring} strokeWidth={5} />
          <rect x={x + 10} y={y + 10} width={w - 20} height={h - 20} rx={10} fill="#6f7a8f" />
          <rect x={x + 20} y={y + 20} width={w - 40} height={h - 40} rx={8} fill="#7e899f" />
          <circle cx={x + w / 2} cy={y + h / 2} r={20} fill="#1f6feb" />
          <text x={x + w / 2} y={y + h / 2 + 8} fontSize={23} fontWeight={800} textAnchor="middle" fill="#fff">P</text>
          <text x={x + w / 2} y={y + h - 26} fontSize={10} textAnchor="middle" fill="#e4e8f0" fontWeight={600}>{lang === "ar" ? "3 طوابق" : "3 LEVELS"}</text>
        </g>
      )}
      {/* smart gate with camera */}
      <g transform={`translate(${g.x} ${g.y})`}>
        <rect x={-6} y={-16} width={12} height={32} rx={4} fill="#fff" stroke="#c3c9d2" />
        <rect x={-2} y={-13} width={4} height={26} rx={2} fill={ring} />
        <circle cx={0} cy={-22} r={5} fill="#15191f" />
        <circle cx={0} cy={-22} r={2} fill="#4da3ff" />
      </g>
      <text x={lot.labelAt.x} y={lot.labelAt.y} fontSize={label * 1.05} textAnchor="middle" fill="#3f4652" fontWeight={700}>{lang === "ar" ? lot.nameAr : lot.name}</text>
    </g>
  );
}

export interface MapProps {
  lang: Lang;
  onSize?: (w: number, h: number) => void;
  view: View;
  setView: (v: View) => void;
  onUserPan: () => void;
  lotColor: Record<LotId, string>;
  bestId: LotId | null;
  showBest: boolean;
  selectedId: LotId | null;
  occupancy: Record<LotId, number>;
  route?: { track: Track; s: number } | null;
  compare?: { track: Track; color: string; label: string; at: Pose }[];
  npc: { pose: Pose; color: string }[];
  user: Pose;
  onBackgroundClick: () => void;
  children?: ReactNode; // screen-space overlays
}

export function MapView(p: MapProps) {
  const ref = useRef<HTMLDivElement>(null);
  const ptrs = useRef(new Map<number, { x: number; y: number }>());
  const start = useRef<{ view: View; x: number; y: number; dist?: number; cx?: number; cy?: number; moved: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);
  const { k, tx, ty } = p.view;
  const onSize = useRef(p.onSize);
  onSize.current = p.onSize;
  useEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(() => onSize.current?.(el.clientWidth, el.clientHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const zoomAt = (factor: number, sx: number, sy: number, base = p.view) => {
    const nk = Math.min(4, Math.max(0.35, base.k * factor));
    const wx = (sx - base.tx) / base.k, wy = (sy - base.ty) / base.k;
    p.setView({ k: nk, tx: sx - wx * nk, ty: sy - wy * nk });
  };

  const local = (e: { clientX: number; clientY: number }) => {
    const r = ref.current!.getBoundingClientRect();
    const sc = r.width / (ref.current!.clientWidth || r.width);
    return { x: (e.clientX - r.left) / sc, y: (e.clientY - r.top) / sc };
  };

  const routeD = useMemo(() => (p.route ? trackToSvg(p.route.track, p.route.s) : ""), [p.route]);
  const doneD = useMemo(() => (p.route && p.route.s > 0 ? trackToSvg(p.route.track, 0, p.route.s) : ""), [p.route]);

  return (
    <div
      ref={ref}
      className={`map${dragging ? " dragging" : ""}`}
      onWheel={(e) => {
        const l = local(e);
        zoomAt(Math.exp(-e.deltaY * 0.0015), l.x, l.y);
        p.onUserPan();
      }}
      onPointerDown={(e) => {
        (e.target as Element).setPointerCapture?.(e.pointerId);
        ptrs.current.set(e.pointerId, local(e));
        const pts = [...ptrs.current.values()];
        if (pts.length === 1) start.current = { view: p.view, x: pts[0].x, y: pts[0].y, moved: false };
        if (pts.length === 2) {
          start.current = {
            view: p.view, x: 0, y: 0, moved: true,
            dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
            cx: (pts[0].x + pts[1].x) / 2, cy: (pts[0].y + pts[1].y) / 2,
          };
        }
      }}
      onPointerMove={(e) => {
        if (!ptrs.current.has(e.pointerId) || !start.current) return;
        ptrs.current.set(e.pointerId, local(e));
        const pts = [...ptrs.current.values()];
        const st = start.current;
        if (pts.length === 1 && !st.dist) {
          const dx = pts[0].x - st.x, dy = pts[0].y - st.y;
          if (!st.moved && Math.hypot(dx, dy) < 4) return;
          st.moved = true;
          setDragging(true);
          p.setView({ k: st.view.k, tx: st.view.tx + dx, ty: st.view.ty + dy });
          p.onUserPan();
        } else if (pts.length === 2 && st.dist) {
          const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          zoomAt(d / st.dist, st.cx!, st.cy!, st.view);
          p.onUserPan();
        }
      }}
      onPointerUp={(e) => {
        ptrs.current.delete(e.pointerId);
        const st = start.current;
        if (ptrs.current.size === 0) {
          setDragging(false);
          if (st && !st.moved && (e.target as Element).closest?.("[data-bg]")) p.onBackgroundClick();
          start.current = null;
        }
      }}
      onPointerCancel={(e) => { ptrs.current.delete(e.pointerId); setDragging(false); start.current = null; }}
    >
      <svg>
        <g transform={`translate(${tx} ${ty}) scale(${k})`} data-bg="1">
          <Scenery k={Math.round(k * 10) / 10} lotColor={p.lotColor} bestId={p.bestId} selectedId={p.selectedId}
            occupancy={p.occupancy} showBest={p.showBest} lang={p.lang} />
          {p.compare?.map((c, i) => (
            <g key={i}>
              <path d={trackToSvg(c.track)} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
              <path d={trackToSvg(c.track)} fill="none" stroke={c.color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} strokeDasharray="1 11" />
            </g>
          ))}
          {p.route && (
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              {doneD && <path d={doneD} stroke="#aab3c2" strokeWidth={7} opacity={0.7} />}
              <path d={routeD} stroke="#ffffff" strokeWidth={13} />
              <path d={routeD} stroke="#1f6feb" strokeWidth={8.5} />
              <path d={routeD} stroke="#7fb0ff" strokeWidth={2} strokeDasharray="2 14" className="flow" />
            </g>
          )}
          {p.npc.map((c, i) => <Car key={i} x={c.pose.x} y={c.pose.y} angle={c.pose.angle} color={c.color} />)}
          <Car x={p.user.x} y={p.user.y} angle={p.user.angle} color="#1f6feb" user scale={1.15} />
        </g>
      </svg>
      {p.compare && (
        <div className="pins">
          {p.compare.map((c, i) => (
            <div key={i} className="pin" style={{ left: c.at.x * k + tx, top: c.at.y * k + ty + 14, transform: "translate(-50%,-50%)" }}>
              <div className="bubble" style={{ padding: "3px 8px", fontSize: 12, fontWeight: 700, color: c.color }}>{c.label}</div>
            </div>
          ))}
        </div>
      )}
      {p.children}
    </div>
  );
}

export function project(v: View, x: number, y: number) {
  return { x: x * v.k + v.tx, y: y * v.k + v.ty };
}
