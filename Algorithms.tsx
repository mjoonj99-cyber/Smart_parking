import { useEffect, useState, type ReactNode } from "react";
import { TrendingUp, Route, SlidersHorizontal, ScanText } from "lucide-react";
import { useL } from "../../i18n/site";
import { Badge, KV, Reveal, type Kind } from "../components/ui";
import { ModelComparisonChart, ScenarioBars, MembershipChart, FuzzyPlayground, PerClassF1 } from "../components/Charts";
import { ForestDiagram, CnnArchitecture, PlateReader } from "../components/Visuals";
import { AStarExplorer } from "../components/Graph";
import { RULES } from "../../algorithms/fuzzy";
import { CNN_FACTS, RF_FACTS } from "../../data/results";

function Block({ id, icon, color, name, role, badges, info, children }: {
  id: string; icon: ReactNode; color: string; name: string; role: string; badges: Kind[];
  info: { k: string; v: ReactNode }[]; children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-32 py-12 md:py-16 border-t border-white/[0.06] first:border-0">
      <Reveal>
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <span className="w-12 h-12 rounded-2xl grid place-items-center" style={{ background: color + "22", color }}>{icon}</span>
          <div className="flex-1 min-w-[14rem]">
            <h2 className="text-3xl font-bold text-white tracking-tight">{name}</h2>
            <p className="text-slate-400">{role}</p>
          </div>
          <div className="flex flex-wrap gap-2">{badges.map((b) => <Badge key={b} kind={b} />)}</div>
        </div>
      </Reveal>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
        {info.map((x, i) => (
          <Reveal key={i} delay={i * 0.04}>
            <div className="card p-4 h-full">
              <div className="text-xs font-semibold text-slate-400 mb-1.5">{x.k}</div>
              <div className="text-sm text-slate-200 leading-relaxed">{x.v}</div>
            </div>
          </Reveal>
        ))}
      </div>
      {children}
    </section>
  );
}

export default function Algorithms() {
  const L = useL();
  const tabs = [
    { id: "rf", label: "Random Forest", Icon: TrendingUp },
    { id: "astar", label: "A-Star", Icon: Route },
    { id: "fuzzy", label: "Fuzzy Logic", Icon: SlidersHorizontal },
    { id: "cnn", label: "CNN", Icon: ScanText },
  ];
  const [active, setActive] = useState("rf");
  useEffect(() => {
    const obs = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-40% 0px -55% 0px" });
    tabs.forEach((t) => { const el = document.getElementById(t.id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []); // eslint-disable-line
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="pt-12 md:pt-16 max-w-3xl">
        <div className="eyebrow mb-2">{L("Algorithms", "الخوارزميات")}</div>
        <h1 className="h-section">{L("The four techniques behind the system", "التقنيات الأربع خلف النظام")}</h1>
        <p className="lead mt-3">{L("Each section gives the definition, why we chose it, its inputs and outputs, how it works, our real results and an interactive figure.", "كل قسم فيه التعريف، وسبب الاختيار، والمدخلات والمخرجات، وطريقة العمل، ونتائجنا الفعلية، ورسم تفاعلي.")}</p>
      </div>
      <div className="sticky top-16 z-40 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 mt-6 bg-ink-950/85 backdrop-blur border-b border-white/[0.06]">
        <div className="flex gap-2 overflow-x-auto">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => go(t.id)} className={`btn-sm rounded-lg px-3 inline-flex items-center gap-2 text-sm font-semibold whitespace-nowrap border ${active === t.id ? "bg-white/10 text-white border-white/20" : "border-transparent text-slate-400 hover:text-white"}`}>
              <t.Icon size={16} />{t.label}
            </button>
          ))}
        </div>
      </div>

      <Block id="rf" icon={<TrendingUp size={24} />} color="#22c55e" name="Random Forest"
        role={L("Predicts the status of each car park at the expected arrival time.", "يتنبأ بحالة كل موقف عند وقت الوصول المتوقع.")}
        badges={["actual"]}
        info={[
          { k: L("Definition", "التعريف"), v: L("An ensemble of decision trees. Each tree is trained on a random sample of rows and features; the forest averages their votes.", "مجموعة من أشجار القرار، كل شجرة تتدرب على عينة عشوائية من الصفوف والخصائص، والغابة تجمع أصواتها.") },
          { k: L("Why we chose it", "سبب الاختيار"), v: L("The link between time and occupancy is not linear (quiet morning, busy noon, quiet again later). Logistic Regression fell below the baseline; the forest handled it best.", "العلاقة بين الوقت والإشغال غير خطية (صباح هادئ، ظهر زحمة، ثم هدوء). Logistic Regression نزل تحت خط الأساس، والغابة كانت الأفضل.") },
          { k: L("Role in the project", "دوره في المشروع"), v: L("Gives the probability that each car park is Available when the driver arrives.", "يعطي احتمال أن يكون كل موقف Available عند وصول السائق.") },
          { k: L("Inputs", "المدخلات"), v: <span>Hour, DayOfWeek, IsWeekend, Capacity, SystemCodeNumber (one-hot) → <b>{RF_FACTS.features}</b> {L("features", "خاصية")}</span> },
          { k: L("Output", "المخرج"), v: L("Available (1) when the occupancy rate is below 85%, otherwise Full (0), with a probability. This is our model's label: Full does not mean zero free spaces.", "Available (1) إذا كانت نسبة الإشغال أقل من 85%، وإلا Full (0)، مع احتمال. هذا تصنيف النموذج: Full لا يعني بالضرورة صفر أماكن فارغة.") },
          { k: L("How it works", "طريقة العمل"), v: L("Clean data → engineer features → stratified 80/20 split → scale on training data only → train four models → compare on the test set.", "تنظيف ← استخراج الخصائص ← تقسيم 80/20 متوازن ← توحيد المقاييس على التدريب فقط ← تدريب 4 نماذج ← مقارنة على الاختبار.") },
        ]}>
        <div className="grid lg:grid-cols-[1.25fr_1fr] gap-5">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-2"><div className="text-white font-semibold">{L("Test-set accuracy", "الدقة على الاختبار")}</div><Badge kind="actual" /></div>
            <ModelComparisonChart />
            <p className="text-xs text-slate-500 mt-2">{L("Baseline = always predicting Available (87.92% of rows). Logistic Regression is the only model below it.", "خط الأساس = توقّع Available دائمًا (87.92% من الصفوف). Logistic Regression الوحيد تحته.")}</p>
          </div>
          <div className="card p-5">
            <div className="text-white font-semibold mb-2">{L("Facts", "حقائق")}</div>
            <KV k={L("Dataset", "البيانات")} v="Parking Birmingham (UCI)" />
            <KV k={L("Original records", "السجلات الأصلية")} v="35,717" />
            <KV k={L("Removed", "المحذوف")} v={`601 (216 ${L("duplicates", "مكرر")} + 385 ${L("invalid", "غير منطقي")})`} />
            <KV k={L("Features", "الخصائص")} v="34" />
            <KV k={L("Train / test", "تدريب / اختبار")} v="80 / 20" />
            <KV k={L("Available / Full", "Available / Full")} v="87.92% / 12.08%" />
            <KV k={L("Accuracy", "الدقة")} v={<span className="text-emerald-300">94.11%</span>} />
            <KV k={L("Correct on test set", "صحيح على الاختبار")} v={`627 Full + 5,983 Available`} />
          </div>
        </div>
        <div className="mt-5"><ForestDiagram /></div>
      </Block>

      <Block id="astar" icon={<Route size={24} />} color="#3b82f6" name="A-Star"
        role={L("Finds the shortest road route to each car park.", "يجد أقصر طريق إلى كل موقف.")}
        badges={["live"]}
        info={[
          { k: L("Definition", "التعريف"), v: L("A best-first graph search that expands the node with the lowest f(n) = g(n) + h(n).", "بحث في الشبكة يوسّع العقدة ذات أقل f(n) = g(n) + h(n).") },
          { k: L("Why we chose it", "سبب الاختيار"), v: L("Same shortest path as Dijkstra, but the heuristic points the search towards the goal, so it expands fewer nodes.", "نفس أقصر مسار مثل Dijkstra، لكن الدالة التقديرية توجّه البحث نحو الهدف فيفحص عقدًا أقل.") },
          { k: L("Role in the project", "دوره في المشروع"), v: L("Gives the road distance and the route the car follows on the map.", "يعطي المسافة والمسار الذي تمشي عليه السيارة في الخريطة.") },
          { k: L("Inputs", "المدخلات"), v: L("Graph of the driver, 7 junctions and 4 car park gates linked by 13 roads; weights = road length in metres.", "شبكة: السائق، 7 تقاطعات، 4 بوابات مواقف، و13 طريقًا؛ الأوزان = طول الطريق بالمتر.") },
          { k: L("Output", "المخرج"), v: L("The node path and its length: South 800 m, West 850 m, Multi-Level 900 m, North 1,000 m.", "مسار العقد وطوله: الجنوبية 800، الغربية 850، متعددة الطوابق 900، الشمالية 1000 م.") },
          { k: L("How it works", "طريقة العمل"), v: L("h(n) is the straight-line distance. A straight line is never longer than a road, so h never overestimates (admissible) and the path is guaranteed shortest.", "h(n) هي المسافة المستقيمة، والخط المستقيم لا يكون أطول من الطريق، فـ h لا تبالغ (Admissible) والمسار مضمون الأقصر.") },
        ]}>
        <AStarExplorer />
        <p className="text-xs text-slate-500 mt-3">{L("Runs in TypeScript in your browser on the same graph as our notebook (1 unit = 1 m). The map geometry is illustrative.", "تعمل بـ TypeScript في متصفحك على نفس شبكة الدفتر (الوحدة = متر). شكل الخريطة توضيحي.")}</p>
      </Block>

      <Block id="fuzzy" icon={<SlidersHorizontal size={24} />} color="#a78bfa" name="Fuzzy Logic"
        role={L("Chooses the best car park from availability and distance.", "يختار أفضل موقف بناءً على التوفر والمسافة.")}
        badges={["live", "actual"]}
        info={[
          { k: L("Definition", "التعريف"), v: L("A Mamdani fuzzy system: values belong partly to several sets (e.g. 850 m is partly near and partly medium), rules combine them, centroid gives one number.", "نظام Mamdani: القيمة تنتمي جزئيًا لأكثر من مجموعة (850 م قريبة جزئيًا ومتوسطة جزئيًا)، والقواعد تجمعها، والمركز يعطي رقمًا واحدًا.") },
          { k: L("Why we chose it", "سبب الاختيار"), v: L("A percentage and metres cannot be compared directly, and hard cut-offs (799 m near, 801 m far) make no sense.", "النسبة والمتر لا يُقارنان مباشرة، والحدود القاطعة (799 م قريب و801 م بعيد) غير منطقية.") },
          { k: L("Role in the project", "دوره في المشروع"), v: L("Turns the Random Forest probability and the A-Star distance into one priority score per car park.", "يحوّل احتمال Random Forest ومسافة A-Star إلى درجة أولوية واحدة لكل موقف.") },
          { k: L("Inputs", "المدخلات"), v: L("Input 1: availability probability (0–100%) · Input 2: distance (0–1,500 m)", "المدخل 1: احتمال التوفر (0–100%) · المدخل 2: المسافة (0–1500 م)") },
          { k: L("Output", "المخرج"), v: L("Parking priority 0–100 (low, medium, high, very high) · 7 rules", "أولوية الموقف 0–100 (منخفضة، متوسطة، عالية، عالية جدًا) · 7 قواعد") },
          { k: L("How it works", "طريقة العمل"), v: L("Fuzzify both inputs → fire the 7 rules (AND = min) → clip and combine outputs (max) → centroid.", "تحويل المدخلات لدرجات انتماء ← تفعيل 7 قواعد (AND = min) ← قص وتجميع المخرجات (max) ← المركز.") },
        ]}>
        <div className="grid md:grid-cols-3 gap-3 mb-5">
          {(["availability", "distance", "priority"] as const).map((v) => (
            <div key={v} className="card p-4">
              <div className="flex items-center justify-between mb-1">
                <div className="text-sm text-white font-semibold">{v === "availability" ? L("Input 1 · Availability (%)", "المدخل 1 · التوفر (%)") : v === "distance" ? L("Input 2 · Distance (m)", "المدخل 2 · المسافة (م)") : L("Output · Priority", "المخرج · الأولوية")}</div>
              </div>
              <MembershipChart variable={v} />
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 mb-3 text-xs text-slate-400">
          <Badge kind="actual">{L("Original definitions from notebook cell 14", "التعريفات الأصلية من خلية الدفتر 14")}</Badge>
          <span>{L("Re-implemented in TypeScript; reproduces scikit-fuzzy exactly (77.5 / 42.8 / 31.7 / 21.1).", "أُعيد تنفيذها بـ TypeScript وتطابق scikit-fuzzy تمامًا (77.5 / 42.8 / 31.7 / 21.1).")}</span>
        </div>
        <FuzzyPlayground />
        <div className="grid lg:grid-cols-2 gap-5 mt-5">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-2"><div className="text-white font-semibold">{L("Priority at 1:00 PM", "الأولوية عند 1:00 م")}</div><Badge kind="actual" /></div>
            <ScenarioBars metric="score" />
          </div>
          <div className="card p-5">
            <div className="text-white font-semibold mb-2">{L("Why Multi-Level, not the nearest?", "ليش متعددة الطوابق مو الأقرب؟")}</div>
            <p className="text-sm text-slate-300 leading-relaxed">{L("South is the nearest (800 m) but has only a 22.8% chance of space at 1:00 PM, so the rule “low availability → low” fires (score 21.1). Multi-Level is 100 m further (900 m) with a 100% chance; “high availability AND medium distance → high” fires and it scores 77.5.", "الجنوبية الأقرب (800 م) لكن فرصتها 22.8% فقط عند 1:00 م، فتُفعَّل قاعدة «توفر منخفض ← أولوية منخفضة» (21.1). متعددة الطوابق أبعد بـ 100 م (900 م) وفرصتها 100%، فتُفعَّل «توفر عالٍ و مسافة متوسطة ← عالية» وتحصل على 77.5.")}</p>
            <div className="mt-4 grid gap-1.5">
              {RULES.map((r, i) => <div key={i} className="text-xs text-slate-400 mono" dir="ltr">R{i + 1}. {r.text}</div>)}
            </div>
          </div>
        </div>
      </Block>

      <Block id="cnn" icon={<ScanText size={24} />} color="#f59e0b" name="CNN"
        role={L("Recognizes the characters and digits of Saudi licence plates.", "يتعرف على حروف وأرقام اللوحات السعودية.")}
        badges={["actual", "future"]}
        info={[
          { k: L("Definition", "التعريف"), v: L("A convolutional neural network: filters slide over the image to learn edges, then curves, then whole characters.", "شبكة عصبية التفافية: فلاتر تمر على الصورة فتتعلم الحواف ثم المنحنيات ثم شكل الحرف كاملًا.") },
          { k: L("Why we chose it", "سبب الاختيار"), v: L("Images are pixels, not table columns. A CNN learns its own features from examples instead of hand-made ones.", "الصور بكسلات وليست أعمدة جدول، والشبكة تتعلم الخصائص بنفسها من الأمثلة.") },
          { k: L("Role in the project", "دورها في المشروع"), v: L("At the gate: subscriber → open, visitor → ticket, confidence below 80% → security guard.", "عند البوابة: مشترك ← تفتح، زائر ← تذكرة، ثقة أقل من 80% ← موظف الأمن.") },
          { k: L("Inputs", "المدخلات"), v: L("A cropped character, grayscale 64×32, pixels scaled to 0–1. Each crop shows the Arabic character above its Latin one.", "حرف مقصوص، رمادي 64×32، بكسلات من 0 إلى 1. كل صورة فيها الحرف العربي فوق اللاتيني.") },
          { k: L("Output", "المخرج"), v: L("One of 27 classes (0–9 and 17 letters) with a probability; a plate's confidence is its weakest character.", "واحدة من 27 فئة (0–9 و17 حرفًا) مع احتمال؛ ثقة اللوحة = ثقة أضعف حرف.") },
          { k: L("How it works", "طريقة العمل"), v: L("Split 80/20 by plate (no plate on both sides), augmentation without flips, class weights, early stopping on a validation set.", "تقسيم 80/20 حسب اللوحة، تكبير بدون قلب، أوزان للفئات، وإيقاف مبكر على بيانات تحقق.") },
        ]}>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 mb-5">
          {[
            [CNN_FACTS.plates.toLocaleString("en-US"), L("licence plates", "لوحة")],
            [CNN_FACTS.characters.toLocaleString("en-US"), L("characters", "حرف")],
            [CNN_FACTS.classes, L("classes", "فئة")],
            [`${CNN_FACTS.trainPlates} / ${CNN_FACTS.testPlates}`, L("training / testing plates", "لوحات تدريب / اختبار")],
            [CNN_FACTS.params.toLocaleString("en-US"), L("parameters", "معامل")],
            [`${CNN_FACTS.charAccuracy}%`, L("character accuracy", "دقة الحروف")],
            [`${CNN_FACTS.plateAccuracy}%`, L("full-plate accuracy", "دقة اللوحة كاملة")],
            [CNN_FACTS.macroF1, L("macro F1", "Macro F1")],
            [`${CNN_FACTS.baseline}%`, L("baseline (most common class)", "خط الأساس")],
            [`${CNN_FACTS.trainingSeconds} s`, L("training on a T4 GPU", "تدريب على T4 GPU")],
          ].map(([v, k], i) => (
            <div key={i} className="card p-4"><div className="text-2xl font-bold text-white num">{v}</div><div className="text-xs text-slate-400 mt-1">{k}</div></div>
          ))}
        </div>
        <CnnArchitecture />
        <div className="mt-5"><PlateReader /></div>
        <div className="card p-5 mt-5">
          <div className="flex items-center justify-between mb-2"><div className="text-white font-semibold">{L("F1 score per class (774 test characters)", "F1 لكل فئة (774 حرف اختبار)")}</div><Badge kind="actual" /></div>
          <PerClassF1 />
          <p className="text-xs text-slate-500 mt-2">{L("13 of 27 classes reach F1 = 1.0. Z is lowest (0.828): unclear crops tended to be classified as Z.", "13 من 27 فئة وصلت F1 = 1.0. Z الأقل (0.828): الصور غير الواضحة كانت تُصنَّف Z.")}</p>
        </div>
      </Block>
    </div>
  );
}
