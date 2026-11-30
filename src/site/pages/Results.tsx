import { CheckCircle2, AlertTriangle, Rocket, ArrowRight } from "lucide-react";
import { useL } from "../../i18n/site";
import { Section, Badge, KV, Reveal } from "../components/ui";
import { ModelComparisonChart, ScenarioBars, TrainingCurves, PerClassF1 } from "../components/Charts";
import { CNN_FACTS } from "../../data/results";

export default function Results() {
  const L = useL();
  return (
    <>
      <Section eyebrow={L("Results", "النتائج")} title={L("What the models achieved", "ماذا حققت النماذج")}
        lead={L("Every number on this page comes from our Colab notebooks. A-Star and Fuzzy values are also recomputed live by this website and match the notebook.", "كل رقم في هذه الصفحة من دفاتر Colab. قيم A-Star وFuzzy يعيد الموقع حسابها مباشرة وتطابق الدفتر.")}>
        <div className="grid lg:grid-cols-[1.3fr_1fr] gap-5">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-2"><div className="text-white font-semibold">{L("Machine learning comparison", "مقارنة خوارزميات تعلّم الآلة")}</div><Badge kind="actual" /></div>
            <ModelComparisonChart />
          </div>
          <div className="card p-5">
            <div className="flex items-center justify-between mb-3"><div className="text-white font-semibold">Random Forest</div><Badge kind="actual" /></div>
            <div className="text-5xl font-bold text-white num">94.11%</div>
            <div className="text-sm text-slate-400 mt-1">{L("accuracy on the 20% test set, +6.19 points over the baseline", "الدقة على 20% اختبار، أعلى بـ 6.19 نقطة من خط الأساس")}</div>
            <div className="mt-4">
              <KV k={L("Baseline (always Available)", "خط الأساس (دائمًا Available)")} v="87.92%" />
              <KV k={L("Full correctly identified", "Full صحيح")} v="627" />
              <KV k={L("Available correctly identified", "Available صحيح")} v="5,983" />
              <KV k={L("Runner-up", "الثاني")} v="Decision Tree 94.09%" />
            </div>
            <p className="text-xs text-slate-500 mt-3">{L("Because the classes are unbalanced, we also checked precision, recall and F1 in the notebook, not accuracy alone.", "لأن الفئات غير متوازنة، راجعنا Precision وRecall وF1 في الدفتر وليس الدقة فقط.")}</p>
          </div>
        </div>
      </Section>

      <Section eyebrow="CNN" title={L("Licence plate recognition", "التعرف على اللوحات")}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          {[
            [`${CNN_FACTS.charAccuracy}%`, L(`characters correct (755 of 774)`, `حروف صحيحة (755 من 774)`)],
            [`${CNN_FACTS.plateAccuracy}%`, L("whole plates correct (109 of 119)", "لوحات كاملة صحيحة (109 من 119)")],
            [`${CNN_FACTS.macroF1}`, L("macro F1 (precision 0.977, recall 0.982)", "Macro F1 (الدقة 0.977، الاستدعاء 0.982)")],
            [`${CNN_FACTS.bestValAcc}%`, L("best validation accuracy, epoch 27", "أفضل دقة تحقق، الدورة 27")],
          ].map(([v, k], i) => (
            <Reveal key={i} delay={i * 0.05}><div className="card p-5 h-full"><div className="text-3xl font-bold text-white num">{v}</div><div className="text-sm text-slate-400 mt-1">{k}</div></div></Reveal>
          ))}
        </div>
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-2"><div className="text-white font-semibold">{L("Training log (35 epochs, early stopping)", "سجل التدريب (35 دورة، إيقاف مبكر)")}</div><Badge kind="actual" /></div>
            <TrainingCurves />
            <p className="text-xs text-slate-500 mt-2">{L("Training accuracy is lower than validation because training images are augmented and dropout is active.", "دقة التدريب أقل من التحقق لأن صور التدريب معدّلة والـ Dropout يعمل أثناء التدريب.")}</p>
          </div>
          <div className="card p-5">
            <div className="flex items-center justify-between mb-2"><div className="text-white font-semibold">{L("F1 per class", "F1 لكل فئة")}</div><Badge kind="actual" /></div>
            <PerClassF1 />
            <p className="text-xs text-slate-500 mt-2">{L("Most of the 19 wrong characters come from blurred crops, badly placed boxes and one black image rather than look-alike characters.", "أغلب الأخطاء الـ 19 من صور مغبشة أو مربعات خاطئة وصورة سوداء، لا من تشابه الحروف.")}</p>
          </div>
        </div>
      </Section>

      <Section eyebrow={L("Decision layer", "طبقة القرار")} title={L("Routes and recommendation at 1:00 PM", "المسارات والتوصية عند 1:00 م")}>
        <div className="grid lg:grid-cols-3 gap-5">
          <div className="card p-5"><div className="flex items-center justify-between mb-1"><div className="text-white font-semibold text-sm">{L("Availability (Random Forest)", "التوفر (Random Forest)")}</div><Badge kind="actual" /></div><ScenarioBars metric="availability" /></div>
          <div className="card p-5"><div className="flex items-center justify-between mb-1"><div className="text-white font-semibold text-sm">{L("Distance (A-Star)", "المسافة (A-Star)")}</div><Badge kind="live" /></div><ScenarioBars metric="distance" /></div>
          <div className="card p-5"><div className="flex items-center justify-between mb-1"><div className="text-white font-semibold text-sm">{L("Priority (Fuzzy Logic)", "الأولوية (Fuzzy)")}</div><Badge kind="live" /></div><ScenarioBars metric="score" /></div>
        </div>
        <div className="card p-5 mt-5">
          <div className="text-white font-semibold mb-3">{L("How the four techniques connect", "كيف ترتبط التقنيات الأربع")}</div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            {[["Random Forest", L("availability %", "نسبة التوفر")], ["A-Star", L("distance in metres", "المسافة بالمتر")], ["Fuzzy Logic", L("one recommended car park", "موقف موصى به")], ["CNN", L("gate decision", "قرار البوابة")]].map(([a, b], i, arr) => (
              <span key={a} className="inline-flex items-center gap-2">
                <span className="rounded-xl bg-ink-900 border border-white/10 px-3 py-2"><b className="text-white">{a}</b><span className="text-slate-400"> → {b}</span></span>
                {i < arr.length - 1 && <ArrowRight size={16} className="text-slate-500 rtl:rotate-180" />}
              </span>
            ))}
          </div>
          <p className="text-sm text-slate-400 mt-3">{L("Random Forest and A-Star feed Fuzzy Logic, which recommends one car park; at the gate the CNN reads the plate, and every entry and exit updates the counters that new predictions learn from.", "Random Forest وA-Star يغذّيان Fuzzy الذي يوصي بموقف واحد؛ وعند البوابة تقرأ CNN اللوحة، وكل دخول وخروج يحدّث العدادات التي تتعلم منها التنبؤات الجديدة.")}</p>
        </div>
      </Section>

      <Section eyebrow={L("Assessment", "التقييم")} title={L("Strengths, limits and next steps", "نقاط القوة والقيود والخطوات القادمة")}>
        <div className="grid lg:grid-cols-3 gap-5">
          {[
            { I: CheckCircle2, c: "text-emerald-300", t: L("Strengths", "نقاط القوة"), items: [
              L("Clear gain over baselines: +6.19 points (RF) and 97.55% vs 8.14% (CNN).", "تحسن واضح عن خطوط الأساس: +6.19 نقطة (RF) و97.55% مقابل 8.14% (CNN)."),
              L("No data leakage: scaler fitted on training only; CNN split by plate.", "بدون تسريب بيانات: التوحيد على التدريب فقط؛ وتقسيم CNN حسب اللوحة."),
              L("The system knows when it is unsure: low-confidence plates go to a guard.", "النظام يعرف متى لا يكون متأكدًا: اللوحات منخفضة الثقة تذهب للحارس."),
              L("A-Star is guaranteed shortest; Fuzzy explains its choice with rules.", "A-Star مضمون الأقصر؛ وFuzzy يفسّر اختياره بالقواعد."),
            ] },
            { I: AlertTriangle, c: "text-amber-300", t: L("Current limitations", "القيود الحالية"), items: [
              L("Training data is from Birmingham (2016), not our campus.", "بيانات التدريب من برمنغهام (2016) وليست من حرمنا."),
              L("The CNN reads cropped characters; locating the plate in a full photo is not done yet.", "الشبكة تقرأ حروفًا مقصوصة؛ تحديد اللوحة في صورة كاملة لم يُنفَّذ بعد."),
              L("The campus map is illustrative; only the graph distances are used by A-Star.", "خريطة الحرم توضيحية؛ A-Star يستخدم مسافات الشبكة فقط."),
              L("The system counts cars at entrances; it does not know which individual space is free.", "النظام يعدّ السيارات عند المداخل؛ ولا يعرف أي مكان بعينه فارغ."),
            ] },
            { I: Rocket, c: "text-violet-300", t: L("Future work", "العمل المستقبلي"), items: [
              L("Train on our own campus data from the gate counters.", "التدريب على بيانات حرمنا من عدادات البوابات."),
              L("Add a plate-detection model before the character CNN.", "إضافة نموذج لاكتشاف اللوحة قبل شبكة الحروف."),
              L("Export the models (e.g. ONNX / TensorFlow.js) to run inside the app.", "تصدير النماذج (مثل ONNX / TensorFlow.js) لتعمل داخل التطبيق."),
              L("Spot-level guidance indoors once per-space detection exists.", "إرشاد داخلي لكل مكان عند توفر كشف حالة كل مكان."),
            ] },
          ].map((b, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <div className="card p-5 h-full">
                <div className={`flex items-center gap-2 font-semibold ${b.c}`}><b.I size={18} />{b.t}</div>
                <ul className="mt-3 grid gap-2 text-sm text-slate-300">{b.items.map((x, j) => <li key={j} className="flex gap-2"><span className="text-slate-600">•</span><span>{x}</span></li>)}</ul>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}
