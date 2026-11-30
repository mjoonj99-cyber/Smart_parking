import { useEffect, useMemo, useRef, useState } from "react";
import { Info, CheckCircle2 } from "lucide-react";
import { lotName, useLang, useT } from "../i18n";
import { capacityOf, type LotGeometry } from "../../data/campus";
import { makeLayout, rng, SPOT_H, SPOT_W, trackIn, trackOut, trackReverse, type Spot } from "../../simulation/interior";
import { poseAt, trackToSvg, type Track } from "../../simulation/path";
import { Car } from "./Car";
import { frameDt, simTimeout } from "../../simulation/store";

interface Mover {
  id: number;
  kind: "user" | "in" | "out";
  track: Track;
  s: number;
  reverse: boolean;
  spot: number;
  stage: number; // for "out": 0 reversing, 1 driving out
  color: string;
  counted: boolean;
}

const COLORS = ["#c9ced6", "#8e99aa", "#e9ebee", "#5f6b7d", "#b5bfcc", "#d0c4b3", "#a8b7c9"];

export function InteriorView({ lot, occupied, onDelta, onParked, onBack, auto, speed, onUserEnter }: {
  onUserEnter?: () => void;
  lot: LotGeometry;
  occupied: number; // whole car park, live counter
  onDelta: (d: number) => void;
  onParked: (spotId: string) => void;
  onBack: () => void;
  auto: boolean;
  speed: number;
}) {
  const t = useT();
  const lang = useLang();
  const L = useMemo(() => makeLayout(lot), [lot]);
  const boxRef = useRef<HTMLDivElement>(null);
  const [portrait, setPortrait] = useState(true);
  useEffect(() => {
    const el = boxRef.current!;
    const ro = new ResizeObserver(() => setPortrait(el.clientHeight > el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const cap = capacityOf(lot);
  const levelCap = L.spots.length;

  // initial occupancy of the drawn level, seeded so it is stable
  const init = useMemo(() => {
    const R = rng(lot.id.charCodeAt(0) * 13 + 3);
    const onLevel = Math.min(levelCap - 3, Math.round(occupied / lot.levels));
    const idx = L.spots.map((_, i) => i).sort(() => R() - 0.5).slice(0, onLevel);
    const occ = L.spots.map(() => false);
    idx.forEach((i) => (occ[i] = true));
    // the user's target: a free spot on aisle 1, nearest the middle
    const free = L.spots.map((s, i) => ({ s, i })).filter(({ s, i }) => !occ[i] && s.row < 2);
    free.sort((a, b) => Math.abs(a.s.i - lot.perRow * 0.45) - Math.abs(b.s.i - lot.perRow * 0.45));
    const target = free.length ? free[0].i : L.spots.findIndex((_, i) => !occ[i]);
    return { occ, target };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lot]);

  const occ = useRef<boolean[]>(init.occ.slice());
  const reserved = useRef<Set<number>>(new Set([init.target]));
  const movers = useRef<Mover[]>([]);
  const nextId = useRef(1);
  const [, setFrame] = useState(0);
  const [parked, setParked] = useState<string | null>(null);
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const cbs = useRef({ onDelta, onParked, onUserEnter });
  cbs.current = { onDelta, onParked, onUserEnter };

  useEffect(() => {
    const R = rng(99);
    const tStart = simTimeout(() => {
      movers.current.push({ id: 0, kind: "user", track: trackIn(L, L.spots[init.target]), s: 0, reverse: false, spot: init.target, stage: 0, color: "#1f6feb", counted: false });
    }, 700);
    let last = performance.now();
    let spawnIn = 1.8;
    let raf = 0;
    const tick = (now: number) => {
      void now; void last;
      const dt = Math.min(0.2, frameDt / 1000) * speedRef.current;
      last = now;
      spawnIn -= dt;
      if (spawnIn <= 0) {
        spawnIn = 2.4 + R() * 2.2;
        const freeIdx = L.spots.map((_, i) => i).filter((i) => !occ.current[i] && !reserved.current.has(i));
        const occIdx = L.spots.map((_, i) => i).filter((i) => occ.current[i] && !reserved.current.has(i) && !movers.current.some((m) => m.spot === i));
        const busy = movers.current.filter((m) => m.kind !== "user").length >= 3;
        if (!busy) {
          if ((R() < 0.5 && freeIdx.length > 2) || occIdx.length === 0) {
            const i = freeIdx[Math.floor(R() * freeIdx.length)];
            if (i !== undefined) {
              reserved.current.add(i);
              movers.current.push({ id: nextId.current++, kind: "in", track: trackIn(L, L.spots[i]), s: 0, reverse: false, spot: i, stage: 0, color: COLORS[Math.floor(R() * COLORS.length)], counted: false });
            }
          } else {
            const i = occIdx[Math.floor(R() * occIdx.length)];
            movers.current.push({ id: nextId.current++, kind: "out", track: trackReverse(L, L.spots[i]), s: 0, reverse: true, spot: i, stage: 0, color: COLORS[i % COLORS.length], counted: false });
          }
        }
      }
      const keep: Mover[] = [];
      for (const m of movers.current) {
        const v = (m.reverse ? 28 : 70) * (m.kind === "user" ? 1 : 1.1);
        m.s += v * dt;
        if (m.kind !== "out" && !m.counted && m.s > 70) {
          m.counted = true;
          cbs.current.onDelta(+1); // entry camera counts the car
          if (m.kind === "user") cbs.current.onUserEnter?.();
        }
        if (m.s >= m.track.length) {
          if (m.kind === "user") {
            occ.current[m.spot] = true;
            reserved.current.delete(m.spot);
            setParked(L.spots[m.spot].id);
            cbs.current.onParked(L.spots[m.spot].id);
            continue;
          }
          if (m.kind === "in") {
            occ.current[m.spot] = true;
            reserved.current.delete(m.spot);
            continue;
          }
          if (m.kind === "out" && m.stage === 0) {
            occ.current[m.spot] = false;
            m.stage = 1;
            m.reverse = false;
            m.track = trackOut(L, L.spots[m.spot]);
            m.s = 0;
            m.spot = -1;
          } else if (m.kind === "out") {
            cbs.current.onDelta(-1); // exit camera counts the car
            continue;
          }
        }
        keep.push(m);
      }
      movers.current = keep;
      setFrame((f) => (f + 1) % 1e6);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); tStart(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [L]);

  const backRef = useRef(onBack);
  backRef.current = onBack;
  useEffect(() => {
    if (auto && parked) {
      const t = window.setTimeout(() => backRef.current(), 3500);
      return () => clearTimeout(t);
    }
  }, [auto, parked]);

  const free = cap - occupied;
  const levelFree = L.spots.filter((_, i) => !occ.current[i]).length;
  const user = movers.current.find((m) => m.kind === "user");
  const movingSpots = new Set(movers.current.filter((m) => m.kind === "out" && m.stage === 0).map((m) => m.spot));
  const nearGate = (x: number) => movers.current.some((m) => {
    const p = poseAt(m.track, m.s);
    return Math.abs(p.x - x) < 30 && p.y > L.H - 30 && p.y < L.H + 70;
  });
  const entryOpen = nearGate(L.leftX);
  const exitOpen = nearGate(L.rightX);

  const arrow = (x: number, y: number, a: number, k: number) => (
    <path key={k} d="M-7 -5 L5 0 L-7 5 L-4 0 Z" transform={`translate(${x} ${y}) rotate(${a})`} fill="#ffffff" opacity={0.55} />
  );

  const userTarget = L.spots[init.target];
  const upright = (x: number, y: number) => (portrait ? `rotate(-90 ${x} ${y})` : undefined);
  const vb = portrait ? `${-(L.H + 120)} -16 ${L.H + 136} ${L.W + 32}` : `-16 -16 ${L.W + 32} ${L.H + 112}`;

  return (
    <div className="inside">
      <div className="inhead">
        <div style={{ flex: 1 }}>
          <h2>{lotName(lot, lang)}</h2>
          <div className="insub">{lot.levels > 1 ? `${t("level")} 1 / ${lot.levels}` : t("surface")}</div>
        </div>
        <div className="incount" aria-live="polite"><b>{free}</b><span>{t("freeSpaces")}</span></div>
      </div>
      <div className="note"><Info size={14} style={{ flex: "none", marginTop: 2 }} />{t("indoorNote")}</div>
      <div className="inmap" ref={boxRef}>
        <svg viewBox={vb} preserveAspectRatio="xMidYMid meet">
          <g transform={portrait ? "rotate(90)" : undefined}>
          <rect x={-12} y={-12} width={L.W + 24} height={L.H + 24} rx={22} fill="#2f353f" />
          <rect x={0} y={0} width={L.W} height={L.H} rx={16} fill="#434b58" />
          {L.laneY.map((y, i) => <rect key={i} x={14} y={y - 26} width={L.W - 28} height={52} fill="#4b5462" />)}
          <rect x={14} y={L.laneY[0] - 26} width={52} height={L.H - L.laneY[0] + 26} fill="#4b5462" />
          <rect x={L.W - 66} y={L.laneY[0] - 26} width={52} height={L.H - L.laneY[0] + 26} fill="#4b5462" />
          {[0.25, 0.5, 0.75].map((f, i) => arrow(14 + 26, L.laneY[0] + (L.H - L.laneY[0]) * f, -90, i))}
          {[0.25, 0.5, 0.75].map((f, i) => arrow(L.W - 40, L.laneY[0] + (L.H - L.laneY[0]) * f, 90, 10 + i))}
          {L.laneY.map((y, j) => [0.2, 0.4, 0.6, 0.8].map((f, i) => arrow(L.W * f, y, 0, 20 + j * 10 + i)))}
          {L.spots.map((s: Spot, i) => {
            const isTarget = i === init.target && !parked;
            const taken = occ.current[i];
            const lx = s.x, ly = s.row % 2 === 0 ? s.y - SPOT_H / 2 + 12 : s.y + SPOT_H / 2 - 8;
            return (
              <g key={s.id}>
                <rect x={s.x - SPOT_W / 2 + 2} y={s.y - SPOT_H / 2 + 2} width={SPOT_W - 4} height={SPOT_H - 4} rx={5}
                  fill={isTarget ? "rgba(31,111,235,.35)" : taken ? "rgba(214,64,64,.32)" : "rgba(31,157,85,.32)"}
                  stroke={isTarget ? "#7fb0ff" : taken ? "#e06a6a" : "#46c07a"} strokeWidth={isTarget ? 2.4 : 1.2}
                  strokeDasharray={isTarget ? "4 3" : undefined} />
                {(!taken || isTarget) && <text x={lx} y={ly + 3} fontSize={8} textAnchor="middle" fill="#fff" opacity={0.8} transform={upright(lx, ly)}>{s.id}</text>}
                {taken && !movingSpots.has(i) && !(parked && i === init.target) && (
                  <Car x={s.x} y={s.y} angle={s.facing} color={COLORS[i % COLORS.length]} scale={2.15} />
                )}
              </g>
            );
          })}
          {user && !parked && (
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={trackToSvg(user.track, user.s)} stroke="#fff" strokeWidth={9} opacity={0.9} />
              <path d={trackToSvg(user.track, user.s)} stroke="#1f6feb" strokeWidth={6} />
              <path d={trackToSvg(user.track, user.s)} stroke="#9cc3ff" strokeWidth={1.6} strokeDasharray="2 10" className="flowline" />
            </g>
          )}
          {[{ x: L.leftX, open: entryOpen, label: t("entryLbl") }, { x: L.rightX, open: exitOpen, label: t("exitLbl") }].map((g, i) => (
            <g key={i}>
              <rect x={g.x - 30} y={L.H - 4} width={60} height={70} fill="#4b5462" />
              <rect x={g.x - 34} y={L.H + 8} width={8} height={18} rx={2} fill="#1b1f26" />
              <circle cx={g.x - 30} cy={L.H + 4} r={4} fill="#15191f" />
              <circle cx={g.x - 30} cy={L.H + 4} r={1.6} fill="#4da3ff" />
              <g style={{ transformOrigin: `${g.x - 30}px ${L.H + 16}px`, transform: `rotate(${g.open ? -80 : 0}deg)`, transition: "transform .6s" }}>
                <rect x={g.x - 30} y={L.H + 13} width={58} height={5} rx={2.5} fill="#fff" />
                <rect x={g.x - 12} y={L.H + 13} width={10} height={5} fill="#e04848" />
                <rect x={g.x + 8} y={L.H + 13} width={10} height={5} fill="#e04848" />
              </g>
              <text x={g.x} y={L.H + 84} fontSize={13} fontWeight={800} textAnchor="middle" fill="#59606b" transform={upright(g.x, L.H + 80)}>{g.label}</text>
            </g>
          ))}
          {movers.current.map((m) => {
            const p = poseAt(m.track, m.s);
            return <Car key={m.id} x={p.x} y={p.y} angle={p.angle} reverse={m.reverse} color={m.color} user={m.kind === "user"} scale={m.kind === "user" ? 2.3 : 2.15} />;
          })}
          {parked && <Car x={userTarget.x} y={userTarget.y} angle={userTarget.facing} color="#1f6feb" user scale={2.3} />}
          </g>
        </svg>
        {!parked && user && (
          <div className="inpill">{t("goingTo")} <b dir="ltr">{userTarget.id}</b></div>
        )}
        {parked && (
          <div className="parked">
            <CheckCircle2 size={40} color="var(--green)" />
            <b style={{ fontSize: 18 }}>{t("parkedOk")}</b>
            <div className="parkedspot"><span>{t("spot")}</span><b dir="ltr">{parked}</b>{lot.levels > 1 && <><span>· {t("level")}</span><b>1</b></>}</div>
            <div style={{ fontSize: 13, color: "var(--ink-3)" }}>{free} {t("freeSpaces")}</div>
            <button className="btn primary full" style={{ marginTop: 6 }} onClick={onBack}>{t("done")}</button>
          </div>
        )}
      </div>
    </div>
  );
}
