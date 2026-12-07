// The Smart Parking phone app. Runs entirely in the browser; it reports what it does
// to the shared simulation store so the website panels can show the AI at work.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Navigation, Plus, Minus, LocateFixed, X, Star, ArrowUp, CornerUpLeft, CornerUpRight, ArrowUpLeft, ArrowUpRight,
  RefreshCw, Flag, AlertTriangle, Signal, Wifi, BatteryFull,
} from "lucide-react";
import { LOTS, LOT_BY_ID, WORLD, capacityOf, type LotId } from "../data/campus";
import { SCENARIOS, etaMinutes, type Hour } from "../data/scenario";
import type { GateCase } from "../data/plates";
import { PLATE_READS } from "../data/plates";
import { analyse, type Analysis } from "../algorithms/engine";
import { buildRoadTrack, poseAt, LANE, type Track, type Pose } from "../simulation/path";
import { buildInstructions, type Instruction } from "../simulation/instructions";
import { sim, useSim, commands, simSleep, frameDt, type ScenarioId } from "../simulation/store";
import { MapView, project, type View } from "./components/MapView";
import { GateScene, type GateResult } from "./components/GateScene";
import { InteriorView } from "./components/InteriorView";
import { LangCtx, instructionText, lotName, tr, clockText, type Lang } from "./i18n";
import {
  Splash, Login, Otp, TabBar, LotsScreen, LotSheet, AccountScreen, SearchBar, STATUS, lotInfos,
  type Tab, type UserInfo, type CarInfo, type HistoryItem, type TicketInfo, type PlanId,
} from "./screens";
import "./mobile.css";

type Screen = "splash" | "login" | "otp" | "app";
type Mode = "browse" | "nav" | "gate" | "indoor";

interface Nav {
  lot: LotId;
  path: string[];
  track: Track;
  meters: number;
  instr: (Instruction & { s: number })[];
}

const SHOW_TRAFFIC = false;
const LOOPS = [
  { nodes: ["J3", "J4", "J2", "J1", "J3", "J4", "J2"], from: 1, to: 5, cars: 3, v: 30 },
  { nodes: ["J2", "J4", "J3", "J1", "J2", "J4", "J3"], from: 1, to: 5, cars: 2, v: 27 },
  { nodes: ["J4", "J3", "J6", "J4", "J3", "J6"], from: 1, to: 4, cars: 2, v: 25 },
  { nodes: ["J1", "J2", "J4", "J6", "J3", "J1", "J2", "J4"], from: 1, to: 6, cars: 2, v: 32 },
].map((l) => {
  const t = buildRoadTrack(l.nodes);
  return { ...l, track: t, s0: t.nodeS[l.from], s1: t.nodeS[l.to] };
});
const NPC_COLORS = ["#e7e9ec", "#9aa5b5", "#3d4655", "#c94f4f", "#d9d2c3", "#6f8fb3", "#b5bfcc", "#2e7d5b", "#f0c05a"];
const START_POSE: Pose = { ...poseAt(buildRoadTrack(["Driver", "J1"]), 6), angle: 0 };

const TURN_ICON: Record<string, JSX.Element> = {
  left: <CornerUpLeft size={28} />, right: <CornerUpRight size={28} />,
  "slight-left": <ArrowUpLeft size={28} />, "slight-right": <ArrowUpRight size={28} />,
  straight: <ArrowUp size={28} />, depart: <ArrowUp size={28} />, roundabout: <RefreshCw size={26} />, arrive: <Flag size={26} />,
};

const defaultUser = (lang: Lang, loggedIn: boolean, phone = ""): UserInfo => ({
  loggedIn,
  subscribed: loggedIn,
  plan: loggedIn ? "m1" : undefined,
  name: lang === "ar" ? "محمد أحمد" : "Mohammed Ahmed",
  phone,
  car: loggedIn
    ? { make: lang === "ar" ? "تويوتا" : "Toyota", model: lang === "ar" ? "كامري 2022" : "Camry 2022", color: lang === "ar" ? "أبيض" : "White", plate: "5854 UDJ" }
    : { make: lang === "ar" ? "هيونداي" : "Hyundai", model: lang === "ar" ? "إلنترا 2021" : "Elantra 2021", color: lang === "ar" ? "رمادي" : "Grey", plate: "6389 BVJ" },
});

const HISTORY: HistoryItem[] = [
  { lot: "south", day: 26, start: 8 * 60 + 5, dur: 220, spot: "B-04" },
  { lot: "multi", day: 24, start: 12 * 60 + 52, dur: 185, spot: "A-11" },
  { lot: "west", day: 23, start: 9 * 60 + 40, dur: 95 },
];

const EN_NAME: Record<LotId, string> = { south: "South", west: "West", multi: "Multi-Level", north: "North" };
const AR_NAME: Record<LotId, string> = { south: "الجنوبية", west: "الغربية", multi: "متعددة الطوابق", north: "الشمالية" };
const hourEn = (h: number) => clockText(h * 60, "en");
const hourAr = (h: number) => clockText(h * 60, "ar");

export const SCENARIO_SETUP: Record<ScenarioId, { hour: Hour; loggedIn: boolean; gate: GateCase; fill: boolean }> = {
  morning: { hour: 8, loggedIn: true, gate: "subscriber", fill: false },
  afternoon: { hour: 13, loggedIn: true, gate: "subscriber", fill: false },
  full: { hour: 13, loggedIn: true, gate: "subscriber", fill: true },
  visitor: { hour: 13, loggedIn: false, gate: "visitor", fill: false },
  lowconf: { hour: 13, loggedIn: true, gate: "lowconf", fill: false },
};

export default function MobileApp({ initialLang = "en", standalone = false }: { initialLang?: Lang; standalone?: boolean }) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [dark, setDarkS] = useState<boolean>(() => { try { return localStorage.getItem("spm-dark") === "1"; } catch { return false; } });
  const setDark = (v: boolean) => {
    setDarkS(v);
    try { localStorage.setItem("spm-dark", v ? "1" : "0"); } catch { /* ignore */ }
    sim.log("app", `Dark mode ${v ? "on" : "off"}`, v ? "تم تفعيل الوضع الداكن" : "تم إيقاف الوضع الداكن");
  };
  useEffect(() => {
    if (!standalone) return;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0e131b" : "#ffffff");
    document.body.style.background = dark ? "#0e131b" : "#f3f5f8";
  }, [dark, standalone]);
  const [screen, setScreenS] = useState<Screen>("splash");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [user, setUser] = useState<UserInfo>(() => defaultUser(initialLang, true));
  const [tab, setTab] = useState<Tab>("map");
  const [mode, setModeS] = useState<Mode>("browse");
  const [sheet, setSheet] = useState<LotId | null>(null);
  const hour = useSim((s) => s.hour);
  const storeGate = useSim((s) => s.gateCase);
  const running = useSim((s) => s.running);
  const [analysis, setAnalysisS] = useState<Analysis>(() => analyse(13));
  const [occupied, setOccupiedS] = useState<Record<LotId, number>>({ ...SCENARIOS[13].occupiedNow });
  const [reveal, setReveal] = useState({ pred: true, best: true });
  const [compare, setCompare] = useState(false);
  const [ticket, setTicket] = useState<TicketInfo | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>(HISTORY);
  const [parkedAt, setParkedAt] = useState<{ lot: LotId; spot: string } | null>(null);
  const [view, setView] = useState<View>({ k: 0.3, tx: 0, ty: 0 });
  const mapSize = useRef({ w: 390, h: 700 });
  const [follow, setFollow] = useState(false);
  const [nav, setNav] = useState<Nav | null>(null);
  const sRef = useRef(0);
  const arrivedRef = useRef(false);
  const [alert, setAlert] = useState<null | { from: LotId; alt: LotId; a2: Analysis }>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [, setFrame] = useState(0);
  const timeRef = useRef(0);
  const waiters = useRef<Record<string, () => void>>({});
  const token = useRef(0);
  const lastPush = useRef(0);
  const t = (k: Parameters<typeof tr>[1]) => tr(lang, k);

  const emit = (name: string) => { waiters.current[name]?.(); delete waiters.current[name]; };
  const flash = (m: string, ms = 2400) => { setToast(m); window.setTimeout(() => setToast((x) => (x === m ? null : x)), ms); };

  // ----- state setters that also report to the website -----
  const setScreen = (s: Screen) => { setScreenS(s); sim.set({ appScreen: s }); };
  const setMode = (m: Mode) => { setModeS(m); sim.set({ appScreen: m === "browse" ? "app" : m }); };
  const setAnalysis = (a: Analysis) => { setAnalysisS(a); sim.set({ analysis: a }); };
  const setOccupied = (f: (o: Record<LotId, number>) => Record<LotId, number>) =>
    setOccupiedS((o) => { const n = f(o); sim.set({ occupied: n }); return n; });

  useEffect(() => { sim.set({ occupied, analysis, appScreen: screen }); }, []); // eslint-disable-line

  // splash -> login (only when no scripted scenario is driving the app)
  useEffect(() => {
    if (screen !== "splash" || running) return;
    const id = window.setTimeout(() => setScreen("login"), 1900);
    return () => clearTimeout(id);
  }, [screen, running]); // eslint-disable-line

  const fit = useCallback(() => {
    const { w, h } = mapSize.current;
    const top = 74, bottom = 178;
    const ww = WORLD.maxX - WORLD.minX, wh = WORLD.maxY - WORLD.minY;
    const k = Math.min((w - 16) / ww, (h - top - bottom) / wh);
    setView({ k, tx: (w - ww * k) / 2 - WORLD.minX * k, ty: top + (h - top - bottom - wh * k) / 2 - WORLD.minY * k });
  }, []);

  const applyHour = (h: Hour) => {
    sim.set({ hour: h });
    const a = analyse(h);
    setAnalysis(a);
    const occ = { ...SCENARIOS[h].occupiedNow };
    setOccupiedS(occ);
    sim.set({ occupied: occ });
    return a;
  };

  // ---------- frame loop ----------
  const live = useRef({ mode, nav, follow, alert });
  live.current = { mode, nav, follow, alert };
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const dt = Math.min(0.2, frameDt / 1000);
      timeRef.current += dt;
      const L = live.current;
      if (L.mode === "nav" && L.nav && !L.alert) {
        sRef.current = Math.min(L.nav.track.length, sRef.current + dt * 36);
        const now = performance.now();
        if (now - lastPush.current > 200) {
          lastPush.current = now;
          const rem = Math.max(0, (L.nav.track.length - sRef.current) * (L.nav.meters / L.nav.track.length));
          sim.set((s) => ({ astar: { ...s.astar, remaining: Math.round(rem) } }));
        }
        if (sRef.current >= L.nav.track.length && !arrivedRef.current) {
          arrivedRef.current = true;
          live.current.mode = "gate";
          const lot = L.nav.lot;
          window.setTimeout(() => {
            setMode("gate");
            sim.set((s) => ({ astar: { ...s.astar, remaining: 0, status: "done" }, cnn: { ...s.cnn, status: "running" } }));
            sim.log("app", `Arrived at the smart gate of ${LOT_BY_ID[lot].name}`, `الوصول إلى البوابة الذكية: ${lotName(LOT_BY_ID[lot], "ar")}`);
            emit("arrived");
          }, 300);
        }
        if (L.follow) {
          const p = poseAt(L.nav.track, sRef.current);
          const { w, h } = mapSize.current;
          setView((v) => {
            const k = v.k + (1.55 - v.k) * 0.08;
            const tx = w / 2 - p.x * k, ty = h * 0.47 - p.y * k;
            return { k, tx: v.tx + (tx - v.tx) * 0.12, ty: v.ty + (ty - v.ty) * 0.12 };
          });
        }
      }
      setFrame((f) => (f + 1) % 1e6);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line

  // ---------- derived ----------
  const infos = useMemo(() => lotInfos(analysis, occupied), [analysis, occupied]);
  const info = (id: LotId) => infos.find((x) => x.id === id)!;
  const best = info(analysis.best);
  const lotColor = useMemo(() => {
    const o = {} as Record<LotId, string>;
    infos.forEach((x) => (o[x.id] = reveal.pred ? STATUS[x.status] : "#9aa3b2"));
    return o;
  }, [infos, reveal.pred]);

  // Background traffic is switched off so the map shows only the user's car.
  const npc = !SHOW_TRAFFIC ? [] : LOOPS.flatMap((l, li) =>
    Array.from({ length: l.cars }, (_, i) => {
      const span = l.s1 - l.s0;
      const s = l.s0 + ((timeRef.current * l.v + (i * span) / l.cars + li * 37) % span);
      return { pose: poseAt(l.track, s), color: NPC_COLORS[(li * 3 + i) % NPC_COLORS.length] };
    })
  );
  const userPose: Pose = nav ? poseAt(nav.track, sRef.current) : START_POSE;
  const navProgress = nav ? sRef.current / nav.track.length : 0;
  const nowMin = hour * 60 - 2 + (nav ? navProgress * 2 : mode !== "browse" ? 2 : 0);
  const arriveClock = clockText(hour * 60, lang);

  const previewTrack = useMemo(() => (sheet && mode === "browse" && tab === "map" ? buildRoadTrack(analysis.lots[sheet].path) : null), [sheet, mode, tab, analysis]);
  const compareTracks = useMemo(() => {
    if (!compare) return undefined;
    return LOTS.map((l) => {
      const tk = buildRoadTrack(analysis.lots[l.id].path);
      return { track: tk, color: lotColor[l.id], label: `${lotName(l, lang, true)} · ${Math.round(analysis.lots[l.id].distance)} ${tr(lang, "m")}`, at: poseAt(tk, tk.length * 0.62) };
    });
  }, [compare, analysis, lotColor, lang]);

  // ---------- logging helpers ----------
  const logPredictions = (a: Analysis) => {
    const en = LOTS.map((l) => `${EN_NAME[l.id]} ${a.lots[l.id].availability.value.toFixed(0)}%`).join(", ");
    const ar = LOTS.map((l) => `${AR_NAME[l.id]} ${a.lots[l.id].availability.value.toFixed(0)}%`).join("، ");
    sim.log("rf", `Parking availability predicted for ${hourEn(a.hour)}: ${en}`, `تم التنبؤ بالتوفر عند ${hourAr(a.hour)}: ${ar}`);
  };
  const logRoutes = (a: Analysis) => {
    const en = LOTS.map((l) => `${EN_NAME[l.id]} ${Math.round(a.lots[l.id].distance)} m`).join(", ");
    const ar = LOTS.map((l) => `${AR_NAME[l.id]} ${Math.round(a.lots[l.id].distance)} م`).join("، ");
    sim.log("astar", `A-Star routes calculated: ${en}`, `حساب مسارات A-Star: ${ar}`);
  };
  const logFuzzy = (a: Analysis) => {
    const b = a.best;
    sim.log("fuzzy", `Fuzzy recommendation generated: ${EN_NAME[b]} (priority ${a.lots[b].score.toFixed(1)})`, `توصية Fuzzy: ${AR_NAME[b]} (الأولوية ${a.lots[b].score.toFixed(1)})`);
  };

  const openSheet = (id: LotId, by = true) => {
    setSheet(id);
    if (by) sim.log("app", `User selected destination: ${LOT_BY_ID[id].name}`, `اختار المستخدم الوجهة: ${lotName(LOT_BY_ID[id], "ar")}`);
  };

  // ---------- navigation ----------
  const startNav = (lot: LotId, a: Analysis = analysis) => {
    const path = a.lots[lot].path;
    const track = buildRoadTrack(path);
    const instr = buildInstructions(path).map((i) => ({ ...i, s: track.nodeS[i.nodeIndex] ?? track.length }));
    sRef.current = 0;
    arrivedRef.current = false;
    setNav({ lot, path, track, meters: a.lots[lot].distance, instr });
    setSheet(null);
    setCompare(false);
    setTab("map");
    setFollow(true);
    setMode("nav");
    sim.set({ astar: { status: "running", from: "Driver", dest: lot, distance: Math.round(a.lots[lot].distance), remaining: Math.round(a.lots[lot].distance), expanded: a.lots[lot].expanded, rerouted: false } });
    sim.log("astar", `A-Star route calculated to ${LOT_BY_ID[lot].name}: ${Math.round(a.lots[lot].distance)} m via ${path.filter((p) => !p.startsWith("gate")).join(" → ")}`,
      `حساب مسار A-Star إلى ${lotName(LOT_BY_ID[lot], "ar")}: ${Math.round(a.lots[lot].distance)} م`);
    sim.log("app", "Vehicle navigation started", "بدأت ملاحة السيارة");
  };

  const simulateFill = () => {
    const n = live.current.nav;
    if (!n || live.current.mode !== "nav") return null;
    const s = sRef.current;
    const idx = n.track.nodeS.findIndex((ns) => ns > s + 2);
    const i = idx < 0 ? n.path.length - 1 : idx;
    const from = n.path[i];
    const toNext = ((n.track.nodeS[i] - s) / n.track.length) * n.meters;
    const a2 = analyse(sim.get().hour, { from, extraDistance: Math.max(0, toNext), override: { [n.lot]: 4 } });
    const alt = a2.ranking.find((id) => id !== n.lot)!;
    setOccupied((o) => ({ ...o, [n.lot]: capacityOf(LOT_BY_ID[n.lot]) }));
    setAlert({ from: n.lot, alt, a2 });
    sim.set({ fuzzy: "running" });
    sim.log("system", `${LOT_BY_ID[n.lot].name} became full (gate counter reached capacity)`, `امتلأ ${lotName(LOT_BY_ID[n.lot], "ar")} (عداد البوابة وصل للسعة)`);
    sim.log("fuzzy", `Fuzzy re-ranked from ${from}: ${EN_NAME[alt]} suggested (priority ${a2.lots[alt].score.toFixed(1)})`, `أعاد Fuzzy الترتيب من ${from}: نقترح ${AR_NAME[alt]} (${a2.lots[alt].score.toFixed(1)})`);
    return { alt, a2 };
  };

  const reroute = (al = alert) => {
    const n = live.current.nav;
    if (!n || !al) return;
    const p = poseAt(n.track, sRef.current);
    const r = (p.angle * Math.PI) / 180;
    const center = { x: p.x + Math.sin(r) * LANE, y: p.y - Math.cos(r) * LANE };
    const path = al.a2.lots[al.alt].path;
    const track = buildRoadTrack(path, center);
    const idx = n.path.indexOf(path[0]);
    const prev = idx > 0 ? n.path[idx - 1] : null;
    const instr = (prev ? buildInstructions([prev, ...path]).slice(1).map((i) => ({ ...i, nodeIndex: i.nodeIndex - 1 })) : buildInstructions(path).slice(1))
      .map((i) => ({ ...i, s: track.nodeS[i.nodeIndex] ?? track.length }));
    sRef.current = 0;
    setNav({ lot: al.alt, path, track, meters: al.a2.lots[al.alt].distance, instr });
    setAnalysis(al.a2);
    sim.set({ fuzzy: "done", astar: { status: "running", from: path[0], dest: al.alt, distance: Math.round(al.a2.lots[al.alt].distance), remaining: Math.round(al.a2.lots[al.alt].distance), expanded: al.a2.lots[al.alt].expanded, rerouted: true } });
    sim.log("astar", `Route recalculated with A-Star from ${path[0]} to ${LOT_BY_ID[al.alt].name}: ${Math.round(al.a2.lots[al.alt].distance)} m`, `أُعيد حساب المسار بـ A-Star من ${path[0]} إلى ${lotName(LOT_BY_ID[al.alt], "ar")}: ${Math.round(al.a2.lots[al.alt].distance)} م`);
    flash(`${t("rerouting")} ${lotName(LOT_BY_ID[al.alt], lang)}`);
    setAlert(null);
  };

  const backToBrowse = () => {
    sRef.current = 0;
    setNav(null);
    setMode("browse");
    setAlert(null);
    setFollow(false);
    setAnalysis(analyse(sim.get().hour));
    setTab("map");
    sim.set((s) => ({ astar: { ...s.astar, status: s.astar.status === "running" ? "idle" : s.astar.status } }));
    window.setTimeout(fit, 30);
  };

  const effectiveCase: GateCase = storeGate !== "auto" ? storeGate : user.subscribed ? "subscriber" : "visitor";

  // ---------- scenarios ----------
  const resetAll = (toScreen: Screen) => {
    sRef.current = 0;
    setNav(null);
    setModeS("browse");
    setAlert(null);
    setFollow(false);
    setTab("map");
    setScreen(toScreen);
    setSheet(null);
    setCompare(false);
    setTicket(null);
    setParkedAt(null);
    setHistory(HISTORY);
    setReveal({ pred: true, best: true });
    setPhone("");
    setCode("");
    applyHour(13);
    window.setTimeout(fit, 30);
  };

  const runScenario = async (id: ScenarioId) => {
    const my = ++token.current;
    const alive = () => token.current === my;
    const wait = async (ms: number) => { await simSleep(ms); if (!alive()) throw new Error("stop"); };
    const waitFor = (name: string) => new Promise<void>((res, rej) => { waiters.current[name] = () => (alive() ? res() : rej(new Error("stop"))); });
    const S = SCENARIO_SETUP[id];
    sim.reset();
    sim.set({ scenario: id, running: true, done: false, gateCase: S.gate, rf: "idle", fuzzy: "idle" });
    resetAll("splash");
    try {
      sim.log("system", `Scenario started: ${id}`, `بدأ السيناريو: ${id}`);
      await wait(1700);
      setScreen("login");
      await wait(700);
      if (S.loggedIn) {
        const num = "55 123 4567";
        for (let i = 1; i <= num.length; i++) { setPhone(num.slice(0, i)); await wait(60); }
        await wait(300);
        setScreen("otp");
        await wait(600);
        for (let i = 1; i <= 4; i++) { setCode("1234".slice(0, i)); await wait(220); }
        await wait(500);
        setUser(defaultUser(lang, true, num));
        sim.log("app", "User signed in with mobile number (OTP simulated)", "سجّل المستخدم دخوله برقم الجوال (رمز تحقق محاكى)");
      } else {
        setUser(defaultUser(lang, false));
        sim.log("app", "User continued as guest (visitor, no subscription)", "تابع المستخدم كزائر (بدون اشتراك)");
      }
      setReveal({ pred: false, best: false });
      setScreen("app");
      setTab("map");
      window.setTimeout(fit, 30);
      await wait(700);
      // Random Forest
      sim.set({ rf: "running" });
      sim.log("system", `Arrival time set to ${hourEn(S.hour)}`, `تحديد وقت الوصول ${hourAr(S.hour)}`);
      const a = applyHour(S.hour);
      await wait(1300);
      setReveal({ pred: true, best: false });
      sim.set({ rf: "done" });
      logPredictions(a);
      await wait(1500);
      // A-Star
      sim.set((s) => ({ astar: { ...s.astar, status: "running" } }));
      setCompare(true);
      logRoutes(a);
      await wait(2800);
      sim.set((s) => ({ astar: { ...s.astar, status: "done" } }));
      // Fuzzy
      sim.set({ fuzzy: "running" });
      await wait(800);
      setCompare(false);
      setReveal({ pred: true, best: true });
      sim.set({ fuzzy: "done" });
      logFuzzy(a);
      await wait(900);
      openSheet(a.best);
      await wait(2600);
      startNav(a.best, a);
      const arrived = waitFor("arrived");
      if (S.fill) {
        await wait(9000);
        const r = simulateFill();
        await wait(2600);
        if (r) reroute({ from: a.best, ...r });
      }
      await arrived;
      const read = waitFor("read");
      const entered = waitFor("entered");
      await read;
      await entered;
      const parked = waitFor("parked");
      await parked;
      await wait(1200);
      sim.set({ running: false, done: true });
      sim.log("system", "Scenario finished", "انتهى السيناريو");
    } catch {
      /* scenario was stopped */
    }
  };

  useEffect(() => commands.on((c) => {
    if (c.type === "scenario") runScenario(c.id);
    else if (c.type === "reset") { token.current++; waiters.current = {}; sim.reset(); resetAll("splash"); setUser(defaultUser(lang, true)); }
    else if (c.type === "fill") simulateFill();
  }), [lang]); // eslint-disable-line

  // ---------- map overlays ----------
  const youAt = project(view, userPose.x, userPose.y);
  const pins = (
    <div className="pins">
      {mode === "browse" && (
        <div className="pin you" style={{ left: youAt.x, top: youAt.y - 12 }}><div className="bubble">{t("you")}</div><span className="stem" /></div>
      )}
      {infos.map((x) => {
        const l = LOT_BY_ID[x.id];
        const raw = project(view, l.rect.x + l.rect.w / 2, l.rect.y - 4);
        const half = (44 + lotName(l, lang, true).length * 7.5) / 2;
        const pos = { x: Math.min(mapSize.current.w - half - 6, Math.max(half + 6, raw.x)), y: raw.y };
        const isBest = reveal.best && x.best && mode === "browse";
        const muted = mode === "nav" && nav?.lot !== x.id;
        return (
          <button key={x.id} className={`pin${isBest ? " best" : ""}${sheet === x.id ? " sel" : ""}${muted ? " muted" : ""}`}
            style={{ left: pos.x, top: pos.y }} onClick={(e) => { e.stopPropagation(); if (mode === "browse") openSheet(x.id); }}
            aria-label={`${lotName(l, lang)}: ${x.free} ${t("free")}`}>
            <div className="bubble">
              {isBest && <span className="tag"><Star size={10} fill="currentColor" /></span>}
              <span className="dot" style={{ background: lotColor[x.id] }}>{reveal.pred ? x.free : "…"}</span>
              <span className="nm">{lotName(l, lang, true)}</span>
            </div>
            <span className="stem" />
          </button>
        );
      })}
    </div>
  );

  let navUI = null;
  if (mode === "nav" && nav) {
    const s = sRef.current;
    const ratio = nav.meters / nav.track.length;
    const remaining = Math.max(0, (nav.track.length - s) * ratio);
    const upcoming = nav.instr.filter((i) => i.s > s + 1);
    const next = upcoming[0] ?? nav.instr[nav.instr.length - 1];
    const then = upcoming[1];
    const toNext = Math.max(0, (next.s - s) * ratio);
    const eta = etaMinutes(remaining);
    navUI = (
      <>
        <div className="navtop" role="status">
          <div className="turn">{TURN_ICON[next.maneuver]}</div>
          <div style={{ flex: 1 }}>
            <div className="d">{toNext < 15 ? t("now") : `${t("in")} ${Math.round(toNext / 10) * 10} ${t("m")}`}</div>
            <div className="tx">{instructionText(next, lang)}</div>
            {then && <div className="then">{t("then")}: {instructionText(then, lang)}</div>}
          </div>
        </div>
        <div className="navbottom">
          <div className="row between">
            <div>
              <div className="big">{eta < 1 ? "<1" : Math.round(eta)} <small>{t("min")}</small> · {Math.round(remaining)} <small>{t("m")}</small></div>
              <div className="meta">{lotName(LOT_BY_ID[nav.lot], lang)} · {t("arriveAt")} {arriveClock}</div>
            </div>
            <button className="btn danger sm" onClick={() => { sim.log("app", "Navigation ended by the user", "أنهى المستخدم الملاحة"); backToBrowse(); }}><X size={16} />{t("end")}</button>
          </div>
          <div className="prog"><i style={{ width: `${navProgress * 100}%` }} /></div>
        </div>
      </>
    );
  }

  const zoomBy = (f: number) => setView((v) => {
    const { w, h } = mapSize.current;
    const nk = Math.min(4, Math.max(0.2, v.k * f));
    return { k: nk, tx: w / 2 - ((w / 2 - v.tx) / v.k) * nk, ty: h / 2 - ((h / 2 - v.ty) / v.k) * nk };
  });

  return (
    <LangCtx.Provider value={lang}>
      <div className={`spm${standalone ? " standalone" : ""}${dark ? " dark" : ""}`} dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}>
        <div className="statusbar" dir="ltr">
          <b>{clockText(nowMin, "en").replace(/ (AM|PM)/, "")}</b>
          <span className="island" />
          <span className="sb-ic"><Signal size={14} /><Wifi size={14} /><BatteryFull size={18} /></span>
        </div>
        <div className="screen">
          {screen === "splash" && <Splash />}
          {screen === "login" && (
            <Login phone={phone} setPhone={setPhone} lang={lang} setLang={setLang}
              onLogin={() => { setCode(""); setScreen("otp"); }}
              onGuest={() => { setUser(defaultUser(lang, false)); setScreen("app"); setTab("map"); sim.log("app", "User continued as guest", "تابع المستخدم كزائر"); }} />
          )}
          {screen === "otp" && (
            <Otp phone={phone} code={code} setCode={setCode} onBack={() => setScreen("login")}
              onVerify={() => { if (sim.get().running) return; setUser(defaultUser(lang, true, phone)); setScreen("app"); setTab("map"); sim.log("app", "User signed in (OTP simulated)", "سجّل المستخدم دخوله (رمز تحقق محاكى)"); }} />
          )}
          {screen === "app" && (
            <>
              <div className="content">
                <div className="maparea" style={{ visibility: tab === "map" || mode !== "browse" ? "visible" : "hidden" }}>
                  <MapView
                    lang={lang}
                    onSize={(w, h) => { const first = mapSize.current.w === 390 && mapSize.current.h === 700; mapSize.current = { w, h }; if (first || live.current.mode === "browse") fit(); }}
                    view={view} setView={setView} onUserPan={() => setFollow(false)}
                    lotColor={lotColor} bestId={analysis.best} showBest={reveal.best && mode === "browse"} selectedId={sheet}
                    occupancy={occupied}
                    route={nav ? { track: nav.track, s: sRef.current } : previewTrack ? { track: previewTrack, s: 0 } : null}
                    compare={compareTracks} npc={npc} user={userPose} onBackgroundClick={() => {}}
                  >
                    {pins}
                  </MapView>
                  {mode === "browse" && (
                    <>
                      <SearchBar onPick={(id) => openSheet(id)} />
                      <div className="mapctl">
                        <button onClick={() => zoomBy(1.25)} aria-label="zoom in"><Plus size={20} /></button>
                        <button onClick={() => zoomBy(0.8)} aria-label="zoom out"><Minus size={20} /></button>
                        <button onClick={fit} aria-label={t("locate")}><LocateFixed size={20} /></button>
                      </div>
                      {!sheet && reveal.best && (
                        <div className="reccard">
                          <button className="rec-main" onClick={() => openSheet(best.id)}>
                            <span className="rec-dot" style={{ background: STATUS[best.status] }}>{best.free}</span>
                            <span className="rec-txt">
                              <small><Star size={12} fill="currentColor" />{t("recForYou")}</small>
                              <b>{lotName(LOT_BY_ID[best.id], lang)}</b>
                              <span>{best.free} {t("free")} · {best.eta} {t("min")} · {Math.round(best.chance)}%</span>
                            </span>
                          </button>
                          <button className="btn primary" onClick={() => { sim.log("app", `User selected destination: ${LOT_BY_ID[best.id].name}`, `اختار المستخدم الوجهة: ${lotName(LOT_BY_ID[best.id], "ar")}`); startNav(best.id); }}><Navigation size={18} />{t("startNav")}</button>
                        </div>
                      )}
                    </>
                  )}
                  {mode === "nav" && !follow && (
                    <div className="mapctl nav"><button onClick={() => setFollow(true)} aria-label={t("locate")}><LocateFixed size={20} /></button></div>
                  )}
                  {navUI}
                </div>
                {mode === "browse" && tab === "lots" && (
                  <LotsScreen infos={infos} onOpen={(id) => openSheet(id)} onDirections={(id) => { sim.log("app", `User selected destination: ${LOT_BY_ID[id].name}`, `اختار المستخدم الوجهة: ${lotName(LOT_BY_ID[id], "ar")}`); startNav(id); }} />
                )}
                {mode === "browse" && tab === "account" && (
                  <AccountScreen user={user} setCar={(c: CarInfo) => setUser((u) => ({ ...u, car: c }))} ticket={ticket} history={history}
                    lang={lang} setLang={setLang} parkedAt={parkedAt} dark={dark} setDark={setDark}
                    onSubscribe={(p: PlanId) => {
                      setUser((u) => ({ ...u, subscribed: true, plan: p }));
                      const n = { m1: ["monthly", "الشهري"], m6: ["6-month", "6 شهور"], y1: ["yearly", "السنوي"] }[p];
                      sim.log("app", `User subscribed to the ${n[0]} plan (demo payment)`, `اشترك المستخدم في باقة ${n[1]} (دفع تجريبي)`);
                    }}
                    onLogout={() => { sim.log("app", "User signed out", "سجّل المستخدم خروجه"); resetAll("login"); }} />
                )}
              </div>
              {mode === "browse" && <TabBar tab={tab} setTab={(x) => { setTab(x); setSheet(null); if (x === "map") window.setTimeout(fit, 20); }} />}
              {sheet && mode === "browse" && (
                <LotSheet x={info(sheet)} best={best} subscribed={user.subscribed} arriveClock={arriveClock}
                  onClose={() => setSheet(null)} onStart={() => startNav(sheet)} />
              )}
              {alert && (
                <div className="sheet-wrap center">
                  <div className="alertbox" role="alertdialog">
                    <AlertTriangle size={30} color="var(--orange)" />
                    <h3>{t("fullAlertTitle")}</h3>
                    <p>{lotName(LOT_BY_ID[alert.from], lang)}</p>
                    <div className="altlot">
                      <span>{t("fullAlertBody")}</span>
                      <b>{lotName(LOT_BY_ID[alert.alt], lang)}</b>
                      <em>{Math.round(alert.a2.lots[alert.alt].distance)} {t("m")} · {Math.round(alert.a2.lots[alert.alt].availability.value)}%</em>
                    </div>
                    <button className="btn primary full lg" onClick={() => { sim.log("app", "User accepted the new route", "وافق المستخدم على المسار الجديد"); reroute(); }}><RefreshCw size={18} />{t("reroute")}</button>
                    <button className="btn ghost full" onClick={() => { sim.set({ fuzzy: "done" }); sim.log("app", "User kept the original destination", "استمر المستخدم على وجهته"); setAlert(null); }}>{t("keep")}</button>
                  </div>
                </div>
              )}
              {mode === "gate" && nav && (
                <GateScene key={`${nav.lot}-${effectiveCase}`} lot={LOT_BY_ID[nav.lot]} gateCase={effectiveCase} userPlate={user.car.plate}
                  clock={clockText(hour * 60, lang)} auto={running}
                  onRead={(r: GateResult) => {
                    const ref = PLATE_READS[effectiveCase];
                    sim.set({ cnn: { status: r.decision === "guard" ? "warning" : "done", plate: r.plate, truth: effectiveCase === "lowconf" ? ref.truth : r.plate, confidence: r.confidence, decision: r.decision } });
                    sim.log("cnn", `License plate recognized: ${r.plate} (confidence ${r.confidence}%)`, `تم التعرف على اللوحة: ${r.plate} (الثقة ${r.confidence}%)`);
                    if (r.decision === "subscriber") sim.log("gate", "Gate access granted: active employee subscription", "تم السماح بالدخول: اشتراك موظف فعّال");
                    if (r.decision === "visitor") {
                      sim.log("gate", `Visitor: digital ticket ${r.ticket} issued, gate opening`, `زائر: إصدار تذكرة رقمية ${r.ticket}، البوابة تفتح`);
                      if (r.ticket) setTicket({ no: r.ticket, lot: nav.lot, time: clockText(hour * 60, lang) });
                    }
                    if (r.decision === "guard") sim.log("gate", `Confidence ${r.confidence}% is below 80%: sent to the security guard`, `الثقة ${r.confidence}% أقل من 80%: تحويل لموظف الأمن`);
                    emit("read");
                  }}
                  onDone={() => {
                    if (effectiveCase === "lowconf") sim.log("gate", "Security guard verified the plate, gate opened", "تحقق موظف الأمن من اللوحة وفتحت البوابة");
                    setMode("indoor");
                    emit("entered");
                  }} />
              )}
              {mode === "indoor" && nav && (
                <InteriorView lot={LOT_BY_ID[nav.lot]} occupied={occupied[nav.lot]} speed={1} auto={false}
                  onDelta={(d) => setOccupied((o) => ({ ...o, [nav.lot]: Math.max(0, Math.min(capacityOf(LOT_BY_ID[nav.lot]), o[nav.lot] + d)) }))}
                  onUserEnter={() => sim.log("indoor", `Vehicle entered ${LOT_BY_ID[nav.lot].name}: entry counter +1`, `دخلت السيارة ${lotName(LOT_BY_ID[nav.lot], "ar")}: عداد الدخول +1`)}
                  onParked={(spot) => {
                    setParkedAt({ lot: nav.lot, spot });
                    setHistory((h) => [{ lot: nav.lot, day: 30, start: hour * 60, dur: 0, spot }, ...h]);
                    sim.log("indoor", `Vehicle parked successfully at ${spot} (space marked occupied)`, `تم إيقاف السيارة بنجاح في ${spot} (تحوّل المكان إلى مشغول)`);
                    emit("parked");
                  }}
                  onBack={() => backToBrowse()} />
              )}
            </>
          )}
          {toast && <div className="toast">{toast}</div>}
        </div>
      </div>
    </LangCtx.Provider>
  );
}

