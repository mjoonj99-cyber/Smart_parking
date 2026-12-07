import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play, Pause, RotateCcw, Maximize2, Minimize2, Sunrise, Sun, Ban, Ticket, ShieldAlert, Trees, Route, SlidersHorizontal,
  ScanText, Activity, ChevronDown, Zap, Cpu, CheckCircle2, Loader2, AlertTriangle, Circle, Smartphone,
} from "lucide-react";
import MobileApp from "../../mobile/MobileApp";
import { sim, useSim, commands, savePrefs, loadPrefs, type ScenarioId, type Status, type LogKind } from "../../simulation/store";
import { LOTS, LOT_BY_ID, type LotId } from "../../data/campus";
import { clockText } from "../../mobile/i18n";
import { useL, useSiteLang } from "../../i18n/site";
import { Badge } from "../components/ui";

const NAME: Record<LotId, { en: string; ar: string }> = {
  south: { en: "South", ar: "الجنوبية" }, west: { en: "West", ar: "الغربية" }, multi: { en: "Multi-Level", ar: "متعددة الطوابق" }, north: { en: "North", ar: "الشمالية" },
};

/* ---------------- scenarios ---------------- */

function useScenarios() {
  const L = useL();
  return [
    { id: "morning" as ScenarioId, I: Sunrise, t: L("1 · Morning", "1 · الصباح"), d: L("8:00 AM. South is recommended: high availability and the shortest route.", "8:00 ص. يوصي بالجنوبية: توفر عالٍ وأقصر مسار.") },
    { id: "afternoon" as ScenarioId, I: Sun, t: L("2 · Afternoon", "2 · الظهر"), d: L("1:00 PM. Multi-Level is recommended from the real 13:00 results.", "1:00 م. يوصي بمتعددة الطوابق حسب نتائج 13:00 الحقيقية.") },
    { id: "full" as ScenarioId, I: Ban, t: L("3 · Parking becomes full", "3 · امتلاء الموقف"), d: L("The destination fills up mid-trip; Fuzzy re-ranks and A-Star reroutes.", "تمتلئ الوجهة أثناء الرحلة؛ يعيد Fuzzy الترتيب وA-Star المسار.") },
    { id: "visitor" as ScenarioId, I: Ticket, t: L("4 · Visitor", "4 · زائر"), d: L("A guest without a subscription gets a digital ticket at the gate.", "زائر بدون اشتراك يحصل على تذكرة رقمية عند البوابة.") },
    { id: "lowconf" as ScenarioId, I: ShieldAlert, t: L("5 · Low confidence", "5 · ثقة منخفضة"), d: L("The plate is read with 27% confidence, so a security guard verifies it.", "تُقرأ اللوحة بثقة 27% فيتحقق منها موظف الأمن.") },
  ];
}

/* ---------------- phone frame (scales to fit, full-screen capable) ---------------- */

function PhoneFrame({ bare }: { bare: boolean }) {
  const L = useL();
  const { lang } = useSiteLang();
  const fullscreen = useSim((s) => s.fullscreen);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = box.current!;
    const measure = () => {
      if (bare && !fullscreen) { setScale(1); return; }
      const w = el.clientWidth, h = el.clientHeight;
      if (w && h) setScale(Math.min(1.25, w / (390 + 28), h / (844 + 28)));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const t1 = window.setTimeout(measure, 60);
    const t2 = window.setTimeout(measure, 400);
    return () => { ro.disconnect(); clearTimeout(t1); clearTimeout(t2); };
  }, [bare, fullscreen]);
  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && sim.set({ fullscreen: false });
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen]);
  const framed = !bare || fullscreen;
  return (
    <div className={fullscreen ? "fixed inset-0 z-[100] bg-black/90 backdrop-blur flex flex-col" : "h-full"}>
      {fullscreen && (
        <div className="flex items-center justify-between px-4 py-3 text-sm text-slate-300">
          <span>{L("Full screen · press Esc to exit", "ملء الشاشة · اضغط Esc للخروج")}</span>
          <button className="btn-ghost btn-sm" onClick={() => sim.set({ fullscreen: false })}><Minimize2 size={15} />{L("Exit", "خروج")}</button>
        </div>
      )}
      <div ref={box} className={`relative ${fullscreen ? "flex-1 min-h-0" : "h-full"} w-full grid place-items-center overflow-hidden`}>
        <div style={framed ? { width: 390 + 28, height: 844 + 28, position: "absolute", left: "50%", top: "50%", transform: `translate(-50%, -50%) scale(${scale})`, transformOrigin: "center" } : { width: "100%", height: "100%" }}
          className={framed ? "shrink-0 rounded-[58px] p-[14px] bg-gradient-to-b from-slate-700 via-slate-900 to-slate-800 shadow-[0_40px_120px_rgba(0,0,0,.6),inset_0_0_0_2px_rgba(255,255,255,.08)]" : ""}>
          <div className={framed ? "w-[390px] h-[844px] rounded-[44px] overflow-hidden bg-white" : "w-full h-full overflow-hidden bg-white"}>
            <MobileApp initialLang={lang} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- AI engine panel ---------------- */

function StatusIcon({ s }: { s: Status }) {
  if (s === "running") return <Loader2 size={15} className="animate-spin text-brand-300" />;
  if (s === "done") return <CheckCircle2 size={15} className="text-emerald-300" />;
  if (s === "warning") return <AlertTriangle size={15} className="text-amber-300" />;
  return <Circle size={15} className="text-slate-600" />;
}
function statusText(s: Status, L: (e: string, a: string) => string) {
  return { idle: L("Idle", "بانتظار"), running: L("Running", "يعمل"), done: L("Done", "تم"), warning: L("Needs attention", "يحتاج تدخل") }[s];
}

function EngineCard({ icon, color, name, task, status, badge, children }: { icon: ReactNode; color: string; name: string; task: string; status: Status; badge: ReactNode; children: ReactNode }) {
  const L = useL();
  return (
    <motion.div layout className={`card p-4 transition-colors ${status === "running" ? "border-brand-500/50 bg-brand-500/[0.06]" : ""}`}>
      <div className="flex items-center gap-2.5">
        <span className="w-8 h-8 rounded-lg grid place-items-center" style={{ background: color + "22", color }}>{icon}</span>
        <div className="flex-1 min-w-0">
          <div className="text-white font-semibold text-sm">{name}</div>
          <div className="text-[11px] text-slate-400 truncate">{task}</div>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] text-slate-300"><StatusIcon s={status} />{statusText(status, L)}</span>
      </div>
      <div className="mt-3 text-sm">{children}</div>
      <div className="mt-3">{badge}</div>
    </motion.div>
  );
}

function AIEnginePanel() {
  const L = useL();
  const { lang } = useSiteLang();
  const s = useSim((x) => x);
  const a = s.analysis;
  const dest = s.astar.dest;
  const anySim = LOTS.some((l) => a.lots[l.id].availability.source === "simulated");
  const nearest = [...LOTS].sort((x, y) => a.lots[x.id].distance - a.lots[y.id].distance)[0].id;
  return (
    <div className="grid gap-3">
      <EngineCard icon={<Trees size={17} />} color="#22c55e" name="Random Forest" task={L("Predicting availability", "التنبؤ بالتوفر")} status={s.rf}
        badge={<div className="flex flex-wrap gap-1.5"><Badge kind="actual" />{anySim && <Badge kind="simulated" />}</div>}>
        <div className="flex justify-between text-xs text-slate-400 mb-1.5"><span>{L("Arrival time", "وقت الوصول")}</span><b className="text-slate-200">{clockText(s.hour * 60, lang)}</b></div>
        {LOTS.map((l) => {
          const v = a.lots[l.id].availability;
          const col = v.value >= 70 ? "#22c55e" : v.value >= 40 ? "#f59e0b" : "#ef4444";
          return (
            <div key={l.id} className="grid grid-cols-[5.5rem_1fr_3rem] items-center gap-2 py-0.5">
              <span className="text-xs text-slate-300 truncate">{NAME[l.id][lang]}{v.source === "simulated" ? "*" : ""}</span>
              <div className="h-1.5 rounded bg-white/5 overflow-hidden"><motion.div className="h-full" style={{ background: col }} animate={{ width: s.rf === "running" ? "0%" : `${v.value}%` }} /></div>
              <span className="text-xs num text-end text-slate-200">{s.rf === "running" ? "…" : `${v.value.toFixed(v.value % 1 ? 1 : 0)}%`}</span>
            </div>
          );
        })}
        {anySim && <div className="text-[11px] text-slate-500 mt-1">* {L("simulated value (no saved model output for this hour)", "قيمة محاكاة (لا يوجد مخرج محفوظ لهذه الساعة)")}</div>}
      </EngineCard>

      <EngineCard icon={<Route size={17} />} color="#3b82f6" name="A-Star" task={L("Calculating optimal route", "حساب المسار الأمثل")} status={s.astar.status === "idle" && dest ? "done" : s.astar.status}
        badge={<Badge kind="live" />}>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg bg-ink-900 p-2"><div className="text-slate-400">{L("Start", "البداية")}</div><div className="text-slate-100 font-semibold">{s.astar.from === "Driver" ? L("Driver", "السائق") : s.astar.from}</div></div>
          <div className="rounded-lg bg-ink-900 p-2"><div className="text-slate-400">{L("Destination", "الوجهة")}</div><div className="text-slate-100 font-semibold">{dest ? NAME[dest][lang] : "—"}</div></div>
          <div className="rounded-lg bg-ink-900 p-2"><div className="text-slate-400">{L("Total distance", "المسافة الكلية")}</div><div className="text-slate-100 font-semibold num">{dest ? `${s.astar.distance} m` : "—"}</div></div>
          <div className="rounded-lg bg-ink-900 p-2"><div className="text-slate-400">{L("Remaining", "المتبقي")}</div><div className="text-slate-100 font-semibold num">{dest ? `${s.astar.remaining} m` : "—"}</div></div>
        </div>
        {!dest && (
          <div className="mt-2 text-xs text-slate-400">{LOTS.map((l) => `${NAME[l.id][lang]} ${Math.round(a.lots[l.id].distance)} m`).join(" · ")}</div>
        )}
        {s.astar.rerouted && <div className="mt-2 text-xs text-amber-300">{L("Re-planned after the destination filled up", "أُعيد التخطيط بعد امتلاء الوجهة")}</div>}
        {dest && <div className="mt-2 text-[11px] text-slate-500">{L("Nodes expanded", "العقد الموسّعة")}: {s.astar.expanded}</div>}
      </EngineCard>

      <EngineCard icon={<SlidersHorizontal size={17} />} color="#a78bfa" name="Fuzzy Logic" task={L("Selecting best parking", "اختيار أفضل موقف")} status={s.fuzzy}
        badge={<Badge kind="live" />}>
        {a.ranking.map((id, i) => (
          <div key={id} className={`flex justify-between text-xs py-1 px-2 rounded ${i === 0 ? "bg-violet-500/10 text-white" : "text-slate-300"}`}>
            <span>{i === 0 ? "★ " : ""}{NAME[id][lang]}</span><b className="num">{a.lots[id].score.toFixed(1)}</b>
          </div>
        ))}
        <div className="mt-2 text-xs text-slate-400">
          {a.best === nearest
            ? L(`${NAME[a.best].en} is the nearest and likely to have space.`, `${NAME[a.best].ar} هو الأقرب وفرصته عالية.`)
            : L(`${NAME[nearest].en} is nearer but only ${a.lots[nearest].availability.value.toFixed(0)}% likely; ${NAME[a.best].en} is ${Math.round(a.lots[a.best].distance - a.lots[nearest].distance)} m further and ${a.lots[a.best].availability.value.toFixed(0)}% likely.`,
              `${NAME[nearest].ar} أقرب لكن فرصته ${a.lots[nearest].availability.value.toFixed(0)}% فقط؛ ${NAME[a.best].ar} أبعد بـ ${Math.round(a.lots[a.best].distance - a.lots[nearest].distance)} م وفرصته ${a.lots[a.best].availability.value.toFixed(0)}%.`)}
        </div>
      </EngineCard>

      <EngineCard icon={<ScanText size={17} />} color="#f59e0b" name="CNN" task={L("Recognizing licence plate", "التعرف على اللوحة")} status={s.cnn.status}
        badge={<Badge kind="actual">{L("Replayed real test-set output", "مخرج حقيقي معاد من بيانات الاختبار")}</Badge>}>
        {s.cnn.plate ? (
          <>
            <div className="flex items-center justify-between">
              <span className="mono text-lg text-white tracking-widest">{s.cnn.plate}</span>
              <span className={`num font-bold ${(s.cnn.confidence ?? 0) < 80 ? "text-amber-300" : "text-emerald-300"}`}>{s.cnn.confidence}%</span>
            </div>
            <div className="relative h-1.5 rounded bg-white/5 mt-1.5 overflow-hidden">
              <div className={`h-full ${(s.cnn.confidence ?? 0) < 80 ? "bg-amber-400" : "bg-emerald-400"}`} style={{ width: `${s.cnn.confidence}%` }} />
              <div className="absolute top-0 bottom-0 w-0.5 bg-white" style={{ left: "80%" }} />
            </div>
            <div className="text-xs text-slate-300 mt-2">
              {s.cnn.decision === "subscriber" && L("Verified: active subscription → gate opens", "تم التحقق: اشتراك فعّال ← تفتح البوابة")}
              {s.cnn.decision === "visitor" && L("Not a subscriber → digital ticket issued", "غير مشترك ← إصدار تذكرة رقمية")}
              {s.cnn.decision === "guard" && L(`Below 80% → security guard (true plate ${s.cnn.truth})`, `أقل من 80% ← موظف الأمن (اللوحة الصحيحة ${s.cnn.truth})`)}
            </div>
          </>
        ) : <div className="text-xs text-slate-400">{L("Waiting for a vehicle at the gate", "بانتظار وصول سيارة للبوابة")}</div>}
      </EngineCard>
    </div>
  );
}

/* ---------------- activity log ---------------- */

const KIND_STYLE: Record<LogKind, { c: string; t: string }> = {
  app: { c: "#94a3b8", t: "APP" }, rf: { c: "#22c55e", t: "RF" }, astar: { c: "#3b82f6", t: "A*" }, fuzzy: { c: "#a78bfa", t: "FUZZY" },
  cnn: { c: "#f59e0b", t: "CNN" }, gate: { c: "#f97316", t: "GATE" }, indoor: { c: "#14b8a6", t: "INDOOR" }, system: { c: "#e2e8f0", t: "SYS" },
};

function ActivityLog() {
  const L = useL();
  const { lang } = useSiteLang();
  const logs = useSim((s) => s.logs);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" }); }, [logs.length]);
  const mmss = (t: number) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  return (
    <div ref={ref} className="h-full overflow-auto pe-1 grid content-start gap-1.5" aria-live="polite">
      {logs.length === 0 && <div className="text-sm text-slate-500 p-3">{L("No activity yet. Start a scenario or use the app.", "لا توجد عمليات بعد. ابدأ سيناريو أو استخدم التطبيق.")}</div>}
      <AnimatePresence initial={false}>
        {logs.map((e) => (
          <motion.div key={e.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="grid grid-cols-[3rem_auto_1fr] gap-2 items-start rounded-lg px-2 py-1.5 hover:bg-white/[0.03]">
            <span className="mono text-[11px] text-slate-500 pt-0.5">{mmss(e.at)}</span>
            <span className="mono text-[10px] font-bold rounded px-1.5 py-0.5 mt-px" style={{ color: KIND_STYLE[e.kind].c, background: KIND_STYLE[e.kind].c + "1f" }}>{KIND_STYLE[e.kind].t}</span>
            <span className="text-[13px] text-slate-200 leading-snug">{lang === "ar" ? e.ar : e.en}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ---------------- controls ---------------- */

function Controls() {
  const L = useL();
  const scenarios = useScenarios();
  const st = useSim((x) => x);
  const s = { speed: st.speed, paused: st.paused, running: st.running, done: st.done, scenario: st.scenario, screen: st.appScreen };
  const [pick, setPick] = useState<ScenarioId>(() => loadPrefs().scenario ?? "afternoon");
  useEffect(() => { const sp = loadPrefs().speed; if (sp) sim.set({ speed: sp }); }, []);
  const start = () => { sim.set({ paused: false }); commands.send({ type: "scenario", id: pick }); savePrefs({ scenario: pick }); };
  const goFull = () => { sim.set({ fullscreen: true }); };
  const cur = scenarios.find((x) => x.id === pick)!;
  return (
    <div className="card p-2.5 md:p-3 grid gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex gap-1 overflow-x-auto w-full xl:w-auto pb-0.5" role="radiogroup" aria-label={L("Scenario", "السيناريو")}>
          {scenarios.map((x) => (
            <button key={x.id} role="radio" aria-checked={pick === x.id} title={x.d} onClick={() => { setPick(x.id); savePrefs({ scenario: x.id }); }}
              className={`shrink-0 h-9 px-3 rounded-lg text-sm font-semibold whitespace-nowrap inline-flex items-center gap-1.5 border ${pick === x.id ? "border-brand-500/60 bg-brand-500/15 text-white" : "border-white/[0.07] text-slate-400 hover:text-white"}`}>
              <x.I size={15} />{x.t}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 ms-auto">
          <button className="btn-primary btn-sm" onClick={start}><Play size={15} />{L("Start Demo", "ابدأ العرض")}</button>
          <button className="btn-ghost btn-sm" disabled={s.paused} onClick={() => sim.set({ paused: true })}><Pause size={15} />{L("Pause", "إيقاف مؤقت")}</button>
          <button className="btn-ghost btn-sm" disabled={!s.paused} onClick={() => sim.set({ paused: false })}><Play size={15} />{L("Resume", "استئناف")}</button>
          <div className="inline-flex rounded-lg border border-white/10 p-0.5" role="group" aria-label={L("Simulation speed", "سرعة المحاكاة")}>
            {([1, 2, 4] as const).map((v) => (
              <button key={v} onClick={() => { sim.set({ speed: v }); savePrefs({ speed: v }); }} className={`h-8 px-2.5 rounded-md text-sm font-semibold ${s.speed === v ? "bg-white/10 text-white" : "text-slate-400"}`}>{v}x</button>
            ))}
          </div>
          <button className="btn-ghost btn-sm" onClick={() => commands.send({ type: "reset" })}><RotateCcw size={15} />{L("Reset Demo", "إعادة العرض")}</button>
          <button className="btn-ghost btn-sm" onClick={goFull}><Maximize2 size={15} />{L("Full Screen", "ملء الشاشة")}</button>
          <a className="btn-ghost btn-sm" href="#/app" title={L("The phone app alone, full screen. Add it to your home screen on a phone.", "التطبيق وحده بملء الشاشة. أضفه للشاشة الرئيسية من الجوال.")}><Smartphone size={15} />{L("App only", "التطبيق فقط")}</a>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs px-1">
        <span className="text-slate-300">{cur.d}</span>
        <button className="text-brand-300 disabled:text-slate-600 inline-flex items-center gap-1" disabled={s.screen !== "nav"} onClick={() => commands.send({ type: "fill" })}><Zap size={13} />{L("Make the destination full now", "اجعل الوجهة ممتلئة الآن")}</button>
        <span className="ms-auto text-slate-400 inline-flex items-center gap-1.5">
          {s.paused ? <><Pause size={13} />{L("Paused", "متوقف مؤقتًا")}</> : s.running ? <><Loader2 size={13} className="animate-spin" />{L("Running", "يعمل")}: {scenarios.find((x) => x.id === s.scenario)?.t}</> : s.done ? <><CheckCircle2 size={13} className="text-emerald-300" />{L("Scenario complete", "اكتمل السيناريو")}</> : <><Cpu size={13} />{L("Interactive: use the phone or start a scenario", "تفاعلي: استخدم الجوال أو ابدأ سيناريو")}</>}
        </span>
      </div>
    </div>
  );
}

/* ---------------- page ---------------- */

function Drawer({ title, icon, children, defaultOpen = false }: { title: string; icon: ReactNode; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="card">
      <button className="w-full flex items-center gap-2 p-4 text-white font-semibold" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {icon}{title}<ChevronDown size={18} className={`ms-auto transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="px-3 pb-3">{children}</div>}
    </div>
  );
}

export default function LiveDemo() {
  const L = useL();
  const [w, setW] = useState(() => window.innerWidth);
  const [tab, setTab] = useState<"engine" | "log">("engine");
  useEffect(() => {
    const on = () => setW(window.innerWidth);
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  useEffect(() => () => { sim.set({ fullscreen: false }); }, []);
  const mobile = w < 768;
  const three = w >= 1280;
  const note = L("The phone app runs here in your browser. A-Star and Fuzzy Logic are executed live; Random Forest probabilities and CNN plate readings are real outputs from our notebooks, replayed. Map, counters and the space-level indoor view are simulated: the current system counts cars at car park entrances and exits only.",
    "تطبيق الجوال يعمل هنا في متصفحك. A-Star وFuzzy يُنفَّذان فعليًا؛ احتمالات Random Forest وقراءات CNN مخرجات حقيقية من دفاترنا تُعاد. الخريطة والعدادات والعرض الداخلي لكل مكان محاكاة: النظام الحالي يعدّ السيارات عند مداخل ومخارج المواقف فقط.");

  if (mobile) {
    return (
      <div className="px-3 pt-4 pb-8 grid gap-3">
        <h1 className="text-2xl font-bold text-white">{L("Live Demo", "العرض الحي")}</h1>
        <Controls />
        <div className="h-[calc(100svh-80px)] min-h-[560px] -mx-3 overflow-hidden border-y border-white/10"><PhoneFrame bare /></div>
        <Drawer title={L("AI Engine", "محرك الذكاء الاصطناعي")} icon={<Cpu size={18} className="text-brand-300" />}><AIEnginePanel /></Drawer>
        <Drawer title={L("Live System Activity", "سجل العمليات المباشر")} icon={<Activity size={18} className="text-brand-300" />} defaultOpen><div className="h-80"><ActivityLog /></div></Drawer>
        <p className="text-xs text-slate-500">{note}</p>
      </div>
    );
  }

  return (
    <div className="px-3 sm:px-4 pt-3 pb-6">
      <div className="h-[calc(100vh-64px-24px)] min-h-[640px] flex flex-col gap-3">
        <Controls />
        {three ? (
          <div className="flex-1 min-h-0 grid grid-cols-[minmax(300px,350px)_1fr_minmax(320px,380px)] gap-3">
            <div className="min-h-0 overflow-auto pe-1">
              <div className="flex items-center gap-2 text-white font-semibold mb-2"><Cpu size={18} className="text-brand-300" />{L("AI Engine", "محرك الذكاء الاصطناعي")}</div>
              <AIEnginePanel />
            </div>
            <div className="min-h-0"><PhoneFrame bare={false} /></div>
            <div className="card p-3 flex flex-col min-h-0">
              <div className="flex items-center gap-2 text-white font-semibold p-1 mb-2"><Activity size={18} className="text-brand-300" />{L("Live System Activity", "سجل العمليات المباشر")}</div>
              <div className="flex-1 min-h-0"><ActivityLog /></div>
            </div>
          </div>
        ) : (
          <div className="flex-1 min-h-0 grid grid-cols-[1fr_minmax(320px,380px)] gap-3">
            <div className="min-h-0"><PhoneFrame bare={false} /></div>
            <div className="card p-3 flex flex-col min-h-0">
              <div className="flex gap-1 mb-2">
                <button onClick={() => setTab("engine")} className={`h-9 px-3 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 ${tab === "engine" ? "bg-white/10 text-white" : "text-slate-400"}`}><Cpu size={15} />{L("AI Engine", "محرك الذكاء")}</button>
                <button onClick={() => setTab("log")} className={`h-9 px-3 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 ${tab === "log" ? "bg-white/10 text-white" : "text-slate-400"}`}><Activity size={15} />{L("Activity", "السجل")}</button>
              </div>
              <div className="flex-1 min-h-0 overflow-auto">{tab === "engine" ? <AIEnginePanel /> : <ActivityLog />}</div>
            </div>
          </div>
        )}
      </div>
      <p className="text-xs text-slate-500 mt-3 max-w-5xl">{note}</p>
    </div>
  );
}
