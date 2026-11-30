import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Play, Clock, MapPinned, Car } from "lucide-react";
import { useL } from "../../i18n/site";
import { Section, Stat, Badge, Reveal } from "../components/ui";
import { HeroGraph } from "../components/Graph";
import { Pipeline } from "../components/Visuals";
import { analyse } from "../../algorithms/engine";
import { statusOf } from "../../algorithms/engine";
import type { LotId } from "../../data/campus";

const A13 = analyse(13);
const COLORS = { available: "#22c55e", limited: "#f59e0b", full: "#ef4444" };
const lotColors = Object.fromEntries(Object.values(A13.lots).map((l) => [l.id, COLORS[statusOf(l.availability.value)]])) as Record<LotId, string>;

export default function Home() {
  const L = useL();
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(900px_420px_at_75%_10%,rgba(37,99,235,.18),transparent),radial-gradient(700px_380px_at_0%_80%,rgba(18,48,107,.35),transparent)]" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-14 md:pt-20 pb-10 grid lg:grid-cols-[1.05fr_1fr] gap-10 items-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-slate-300 mb-5">
              AI3101 · {L("Umm Al-Qura University", "جامعة أم القرى")}
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-white leading-[1.05]" style={{ textWrap: "balance" } as React.CSSProperties}>
              Smart Parking Using <span className="text-brand-400">Artificial Intelligence</span>
            </h1>
            <p className="mt-5 text-lg text-slate-300 max-w-xl">
              {L("An Intelligent Parking System Powered by Machine Learning, Pathfinding, Fuzzy Logic, and Computer Vision.",
                "نظام مواقف ذكي يعمل بتعلّم الآلة، وإيجاد المسارات، والمنطق الضبابي، والرؤية الحاسوبية.")}
            </p>
            <p className="mt-4 text-slate-400 max-w-xl">
              {L("Drivers lose time circling full car parks. Our system predicts which car park will have space when you arrive, routes you there on the shortest road, recommends the best balance of chance and distance, and opens the gate by reading your plate.",
                "يضيّع السائق وقته يلفّ على مواقف ممتلئة. نظامنا يتنبأ أي موقف سيكون فيه مكان عند وصولك، ويوجّهك بأقصر طريق، ويوصي بأفضل توازن بين الفرصة والمسافة، ويفتح البوابة بقراءة لوحتك.")}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/algorithms" className="btn-ghost">{L("Explore Project", "استكشف المشروع")}<ArrowRight size={17} className="rtl:rotate-180" /></Link>
              <Link to="/demo" className="btn-primary"><Play size={16} />{L("Try Live Demo", "جرّب العرض الحي")}</Link>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.1 }} className="card p-4 md:p-5">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-slate-300 font-semibold">{L("Wednesday · arriving 1:00 PM", "الأربعاء · الوصول 1:00 م")}</div>
              <Badge kind="live" />
            </div>
            <HeroGraph colors={lotColors} path={A13.lots[A13.best].path} />
            <div className="grid grid-cols-4 gap-2 mt-2 text-center">
              {(["south", "west", "multi", "north"] as LotId[]).map((id) => (
                <div key={id} className={`rounded-lg p-2 ${A13.best === id ? "bg-brand-500/15 border border-brand-500/40" : "bg-white/[0.03]"}`}>
                  <div className="text-[11px] text-slate-400">{{ south: L("South", "الجنوبية"), west: L("West", "الغربية"), multi: L("Multi-Level", "المتعددة"), north: L("North", "الشمالية") }[id]}</div>
                  <div className="text-sm font-bold num" style={{ color: lotColors[id] }}>{A13.lots[id].availability.value.toFixed(0)}%</div>
                  <div className="text-[11px] text-slate-500 num">{Math.round(A13.lots[id].distance)} m</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Stat value={4} label={L("AI techniques working together", "تقنيات ذكاء اصطناعي تعمل معًا")} />
          <Stat value={35717} label={L("parking records (UCI Birmingham)", "سجل مواقف (UCI Birmingham)")} />
          <Stat value={94.11} decimals={2} suffix="%" label={L("availability prediction accuracy", "دقة التنبؤ بالتوفر")} />
          <Stat value={97.55} decimals={2} suffix="%" label={L("character recognition accuracy", "دقة التعرف على الحروف")} />
        </div>
      </section>

      <Section eyebrow={L("How it works", "كيف يعمل")} title={L("Four techniques, one decision", "أربع تقنيات، قرار واحد")}
        lead={L("Each technique solves a part the others cannot. Click a step to see what goes in and what comes out.", "كل تقنية تحل جزءًا لا تقدر عليه الأخرى. اضغط على أي خطوة لترى المدخلات والمخرجات.")}>
        <Pipeline />
      </Section>

      <Section eyebrow={L("The problem", "المشكلة")} title={L("Know before you drive", "اعرف قبل ما تتحرك")}>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { I: Clock, t: L("Time lost searching", "وقت ضائع في البحث"), d: L("Drivers find out a car park is full only after reaching it.", "السائق يكتشف أن الموقف ممتلئ بعد ما يوصله.") },
            { I: MapPinned, t: L("Nearest is not always best", "الأقرب مو دايمًا الأفضل"), d: L("At 1:00 PM the nearest car park has a 23% chance of space; one 100 m further has 100%.", "الساعة 1:00 م أقرب موقف فرصته 23%، وموقف أبعد بـ 100 م فرصته 100%.") },
            { I: Car, t: L("Queues at the gate", "طوابير عند البوابة"), d: L("Reading plates automatically lets subscribers in and gives visitors a ticket without stopping.", "قراءة اللوحة تلقائيًا تدخّل المشترك وتعطي الزائر تذكرة بدون توقف.") },
          ].map((x, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <div className="card p-5 h-full">
                <x.I className="text-brand-400" size={22} />
                <div className="text-white font-semibold mt-3">{x.t}</div>
                <p className="text-slate-400 text-sm mt-1">{x.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <div className="card-hi p-8 md:p-10 grid md:grid-cols-[1fr_auto] gap-6 items-center">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-white">{L("See the whole system run", "شاهد النظام كاملًا وهو يعمل")}</h2>
            <p className="text-slate-400 mt-2 max-w-2xl">{L("A working phone app sits between the AI engine and a live activity log. Pick a scenario: morning, afternoon, a car park filling up, a visitor, or a low-confidence plate.", "تطبيق جوال يعمل بين محرك الذكاء الاصطناعي وسجل العمليات المباشر. اختر سيناريو: الصباح، الظهر، امتلاء الموقف، زائر، أو لوحة بثقة منخفضة.")}</p>
          </div>
          <Link to="/demo" className="btn-primary h-12 px-6"><Play size={17} />{L("Open the Live Demo", "افتح العرض الحي")}</Link>
        </div>
      </Section>
    </>
  );
}
