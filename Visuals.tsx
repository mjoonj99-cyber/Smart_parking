import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, Route, SlidersHorizontal, ScanText, ShieldAlert, CheckCircle2, Ticket } from "lucide-react";
import { CNN_LAYERS } from "../../data/results";
import { PLATE_READS, CONFIDENCE_THRESHOLD, type GateCase } from "../../data/plates";
import { useL } from "../../i18n/site";
import { Badge } from "./ui";

/* ---------------- Home: Predict → Navigate → Recommend → Recognize ---------------- */

export function Pipeline() {
  const L = useL();
  const steps = [
    { Icon: TrendingUp, t: L("Predict", "يتنبأ"), algo: "Random Forest", color: "#22c55e",
      d: L("Estimates the chance each car park has a free space at your arrival time.", "يقدّر فرصة وجود مكان فاضي في كل موقف عند وقت وصولك."),
      io: L("hour, day, capacity, car park → P(Available)", "الساعة، اليوم، السعة، الموقف ← احتمال التوفر") },
    { Icon: Route, t: L("Navigate", "يوجّه"), algo: "A-Star", color: "#3b82f6",
      d: L("Finds the shortest road route from the driver to every car park gate.", "يجد أقصر طريق من السائق إلى بوابة كل موقف."),
      io: L("road graph, start, gate → route + metres", "شبكة الطرق، البداية، البوابة ← المسار والمسافة") },
    { Icon: SlidersHorizontal, t: L("Recommend", "يوصي"), algo: "Fuzzy Logic", color: "#a78bfa",
      d: L("Balances availability against distance and ranks the car parks.", "يوازن بين التوفر والمسافة ويرتّب المواقف."),
      io: L("availability + distance → priority 0–100", "التوفر + المسافة ← أولوية 0–100") },
    { Icon: ScanText, t: L("Recognize", "يتعرّف"), algo: "CNN", color: "#f59e0b",
      d: L("Reads the licence plate at the gate: subscribers enter, visitors get a ticket.", "يقرأ اللوحة عند البوابة: المشترك يدخل والزائر يأخذ تذكرة."),
      io: L("plate characters → text + confidence", "حروف اللوحة ← نص + نسبة ثقة") },
  ];
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  useEffect(() => {
    if (hover) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % 4), 2600);
    return () => clearInterval(id);
  }, [hover]);
  const s = steps[i];
  return (
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {steps.map((x, k) => (
          <button key={k} onClick={() => setI(k)} className={`relative card p-4 text-start transition-all ${k === i ? "border-white/20 bg-white/[0.06]" : "hover:bg-white/[0.03]"}`}>
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl grid place-items-center" style={{ background: x.color + "22", color: x.color }}><x.Icon size={20} /></span>
              <div>
                <div className="text-white font-semibold">{k + 1}. {x.t}</div>
                <div className="text-xs text-slate-400">{x.algo}</div>
              </div>
            </div>
            {k === i && <motion.div layoutId="pipe" className="absolute inset-x-4 -bottom-px h-0.5 rounded" style={{ background: x.color }} />}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}
          className="card mt-3 p-5 grid md:grid-cols-[1fr_auto] gap-3 items-center">
          <div>
            <div className="text-lg text-white font-semibold">{s.algo}</div>
            <p className="text-slate-400 mt-1">{s.d}</p>
          </div>
          <div className="mono text-sm rounded-xl bg-ink-900 border border-white/5 px-4 py-3 text-slate-300" dir="ltr">{s.io}</div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ---------------- Random Forest illustration ---------------- */

export function ForestDiagram() {
  const L = useL();
  const examples = [
    { id: "multi", label: L("Multi-Level · Wed 1:00 PM", "متعددة الطوابق · الأربعاء 1:00 م"), votes: [1, 1, 1, 1, 1], p: 100 },
    { id: "west", label: L("West · Wed 1:00 PM", "الغربية · الأربعاء 1:00 م"), votes: [1, 0, 1, 0, 0], p: 47 },
    { id: "south", label: L("South · Wed 1:00 PM", "الجنوبية · الأربعاء 1:00 م"), votes: [0, 0, 1, 0, 0], p: 22.8 },
  ];
  const [k, setK] = useState(0);
  const ex = examples[k];
  const yes = ex.votes.filter(Boolean).length;
  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {examples.map((e, i) => (
          <button key={e.id} onClick={() => setK(i)} className={`btn-sm rounded-lg px-3 text-sm font-semibold border ${k === i ? "bg-brand-500 text-white border-brand-500" : "border-white/10 text-slate-300 hover:bg-white/5"}`}>{e.label}</button>
        ))}
        <span className="ms-auto"><Badge kind="simulated">{L("Illustration of the idea", "توضيح للفكرة")}</Badge></span>
      </div>
      <div className="grid grid-cols-5 gap-2" dir="ltr">
        {ex.votes.map((v, i) => (
          <svg key={i} viewBox="0 0 100 110" className="w-full">
            <line x1="50" y1="14" x2="26" y2="50" stroke="#334155" strokeWidth="3" />
            <line x1="50" y1="14" x2="74" y2="50" stroke="#334155" strokeWidth="3" />
            <line x1="26" y1="50" x2="14" y2="86" stroke="#334155" strokeWidth="3" />
            <line x1="26" y1="50" x2="38" y2="86" stroke="#334155" strokeWidth="3" />
            <line x1="74" y1="50" x2="62" y2="86" stroke="#334155" strokeWidth="3" />
            <line x1="74" y1="50" x2="86" y2="86" stroke="#334155" strokeWidth="3" />
            <motion.path key={`${k}-${i}`} d={(i + k) % 2 ? "M50 14 L26 50 L38 86" : "M50 14 L74 50 L62 86"} fill="none" stroke={v ? "#22c55e" : "#ef4444"} strokeWidth="5" strokeLinecap="round"
              initial={{ pathLength: 0 } as never} animate={{ pathLength: 1 } as never} transition={{ duration: 0.6, delay: i * 0.12 }} />
            {[[50, 14], [26, 50], [74, 50], [14, 86], [38, 86], [62, 86], [86, 86]].map(([x, y], j) => <circle key={j} cx={x} cy={y} r="7" fill="#0f1c33" stroke="#64748b" strokeWidth="2" />)}
            <text x="50" y="106" textAnchor="middle" fontSize="11" fill={v ? "#22c55e" : "#ef4444"} fontWeight="700">{v ? "Available" : "Full"}</text>
          </svg>
        ))}
      </div>
      <div className="mt-4 grid sm:grid-cols-2 gap-3 items-center">
        <div className="text-sm text-slate-400">
          {L("Each tree looks at a random part of the data and votes. The forest's probability is the share of trees voting Available.", "كل شجرة ترى جزءًا عشوائيًا من البيانات وتصوّت. احتمال الغابة = نسبة الأشجار التي صوّتت Available.")}
        </div>
        <div className="rounded-xl bg-ink-900 border border-white/5 p-3">
          <div className="flex justify-between text-sm"><span className="text-slate-400">{L("Votes in this sketch", "الأصوات في الرسم")}</span><b className="text-white num">{yes} / 5</b></div>
          <div className="flex justify-between text-sm mt-1"><span className="text-slate-400">{L("Real model output", "مخرج النموذج الحقيقي")}</span><b className="text-emerald-300 num">{ex.p}%</b></div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- CNN architecture ---------------- */

export function CnnArchitecture() {
  const L = useL();
  const color = { input: "#64748b", aug: "#a78bfa", conv: "#3b82f6", dense: "#0ea5e9", out: "#22c55e" } as Record<string, string>;
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="text-white font-semibold">{L("Network trained from scratch", "شبكة مدرَّبة من الصفر")}</div>
        <Badge kind="actual">{L("From model.summary()", "من model.summary()")}</Badge>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-2" dir="ltr">
        {CNN_LAYERS.map((l, i) => (
          <motion.div key={l.name} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07 }}
            className="flex items-center gap-2 shrink-0">
            <div className="rounded-xl border p-3 w-36" style={{ borderColor: color[l.kind] + "66", background: color[l.kind] + "14" }}>
              <div className="text-xs font-semibold" style={{ color: color[l.kind] }}>{l.name}</div>
              <div className="mono text-sm text-white mt-1">{l.shape}</div>
              <div className="text-[11px] text-slate-400 mt-1 num">{l.params.toLocaleString("en-US")} params</div>
            </div>
            {i < CNN_LAYERS.length - 1 && <span className="text-slate-600">→</span>}
          </motion.div>
        ))}
      </div>
      <div className="text-sm text-slate-400 mt-3 num">{L("Total parameters", "إجمالي المعاملات")}: <b className="text-white">620,571</b> · Adam · sparse categorical cross-entropy</div>
    </div>
  );
}

/* ---------------- CNN plate reading (real test-set outputs) ---------------- */

export function PlateReader() {
  const L = useL();
  const cases: GateCase[] = ["subscriber", "visitor", "lowconf"];
  const [c, setC] = useState<GateCase>("subscriber");
  const [n, setN] = useState(0);
  const p = PLATE_READS[c];
  const chars = p.read.replace(" ", "").split("");
  useEffect(() => {
    setN(0);
    const ids = chars.map((_, i) => window.setTimeout(() => setN(i + 1), 500 + i * 260));
    return () => ids.forEach(clearTimeout);
  }, [c]); // eslint-disable-line
  const done = n >= chars.length;
  const low = p.confidence < CONFIDENCE_THRESHOLD;
  return (
    <div className="card p-5 grid gap-4 md:grid-cols-[1.1fr_1fr]">
      <div>
        <div className="flex flex-wrap gap-2 mb-3">
          {cases.map((k) => (
            <button key={k} onClick={() => setC(k)} className={`btn-sm rounded-lg px-3 text-sm font-semibold border ${c === k ? "bg-brand-500 text-white border-brand-500" : "border-white/10 text-slate-300 hover:bg-white/5"}`}>{PLATE_READS[k].truth}</button>
          ))}
        </div>
        <div className="relative rounded-xl overflow-hidden bg-black grid place-items-center p-3">
          <img src={p.image} alt={`Test plate ${p.truth}`} className="max-h-40 rounded" />
          {!done && <motion.div className="absolute left-0 right-0 h-0.5 bg-brand-400 shadow-[0_0_12px_#60a5fa]" initial={{ top: "8%" }} animate={{ top: "92%" }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} />}
        </div>
        <div className="text-xs text-slate-500 mt-2">{L("Plate photo from the Saudi License Plate test split; blue boxes are the dataset annotations used to crop each character.", "صورة لوحة من بيانات الاختبار؛ المربعات الزرقاء هي تعليقات البيانات المستخدمة لقص الحروف.")}</div>
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex gap-1.5 flex-wrap" dir="ltr">
          {chars.map((ch, i) => (
            <motion.span key={`${c}-${i}`} initial={{ scale: 0.6, opacity: 0 }} animate={i < n ? { scale: 1, opacity: 1 } : { scale: 0.6, opacity: 0.15 }}
              className={`w-10 h-12 rounded-lg grid place-items-center mono text-xl font-bold border ${low && i === p.weakIndex ? "border-orange-400 text-orange-300 bg-orange-500/10" : "border-white/10 text-white bg-ink-900"}`}>{ch}</motion.span>
          ))}
        </div>
        <div>
          <div className="flex justify-between text-sm"><span className="text-slate-400">{L("Confidence (weakest character)", "الثقة (أضعف حرف)")}</span><b className={`num ${low ? "text-orange-300" : "text-emerald-300"}`}>{done ? `${p.confidence}%` : "…"}</b></div>
          <div className="relative h-2.5 rounded bg-white/5 mt-1.5 overflow-hidden">
            <motion.div className={`h-full ${low ? "bg-orange-400" : "bg-emerald-400"}`} initial={{ width: 0 }} animate={{ width: done ? `${p.confidence}%` : 0 }} />
            <div className="absolute top-0 bottom-0 w-0.5 bg-white" style={{ left: "80%" }} />
          </div>
          <div className="text-[11px] text-slate-500 mt-1">{L("Threshold 80%", "الحد 80%")}</div>
        </div>
        {done && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={`rounded-xl p-3 text-sm flex gap-2 ${c === "lowconf" ? "bg-orange-500/10 text-orange-200" : c === "visitor" ? "bg-brand-500/10 text-brand-200" : "bg-emerald-500/10 text-emerald-200"}`}>
            {c === "lowconf" ? <ShieldAlert size={18} /> : c === "visitor" ? <Ticket size={18} /> : <CheckCircle2 size={18} />}
            <span>
              {c === "subscriber" && L("Read correctly. Subscriber → gate opens.", "قراءة صحيحة. مشترك ← تفتح البوابة.")}
              {c === "visitor" && L("Read correctly. Not a subscriber → digital ticket.", "قراءة صحيحة. غير مشترك ← تذكرة رقمية.")}
              {c === "lowconf" && L(`Read ${p.read} but the plate is ${p.truth}. Confidence ${p.confidence}% < 80% → security guard checks instead of a wrong decision.`, `قرأ ${p.read} والصحيح ${p.truth}. الثقة ${p.confidence}% أقل من 80% ← يتحقق موظف الأمن بدل قرار خاطئ.`)}
            </span>
          </motion.div>
        )}
        <div className="flex flex-wrap gap-2">
          <Badge kind="actual">{L("Real CNN output on this plate", "مخرج الشبكة الحقيقي لهذه اللوحة")}</Badge>
          <Badge kind="future">{L("Finding the plate in a full photo", "اكتشاف اللوحة من صورة كاملة")}</Badge>
        </div>
      </div>
    </div>
  );
}
