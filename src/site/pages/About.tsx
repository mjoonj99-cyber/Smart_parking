import { GraduationCap, BookOpen, UserRound, Target, Wrench, Flag, Rocket } from "lucide-react";
import { useL } from "../../i18n/site";
import { Section, Reveal, Pill } from "../components/ui";

export default function About() {
  const L = useL();
  const team = [
    { en: "Faris Saud AlMutairi", ar: "فارس المطيري" },
    { en: "Mohammed Talei Asiri", ar: "محمد عسيري" },
    { en: "Abdulmajeed Hussain Najjar", ar: "عبدالمجيد نجار" },
  ];
  const initials = (s: string) => s.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("");
  return (
    <>
      <Section eyebrow={L("About Us", "من نحن")} title="Smart Parking Using Artificial Intelligence"
        lead={L("A course project that combines four AI techniques into one parking experience, from predicting space to opening the gate.", "مشروع مادة يجمع أربع تقنيات ذكاء اصطناعي في تجربة مواقف واحدة، من التنبؤ بالمكان إلى فتح البوابة.")}>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { I: GraduationCap, k: L("University", "الجامعة"), v: L("Umm Al-Qura University", "جامعة أم القرى") },
            { I: BookOpen, k: L("Course", "المادة"), v: "AI3101 – " + L("Principles and Techniques of Artificial Intelligence", "مبادئ وتقنيات الذكاء الاصطناعي") },
            { I: UserRound, k: L("Supervisor", "المشرف"), v: L("Dr. Mohammed A. Alghamdi", "د. محمد الغامدي") },
          ].map((x, i) => (
            <Reveal key={i} delay={i * 0.05}><div className="card p-5 h-full"><x.I className="text-brand-400" size={22} /><div className="text-xs text-slate-400 mt-3">{x.k}</div><div className="text-white font-semibold mt-0.5">{x.v}</div></div></Reveal>
          ))}
        </div>
        <h3 className="text-xl font-bold text-white mt-10 mb-4">{L("Team", "الفريق")}</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          {team.map((m, i) => (
            <Reveal key={m.en} delay={i * 0.05}>
              <div className="card p-5 flex items-center gap-4">
                <span className="w-12 h-12 rounded-2xl bg-ink-700 grid place-items-center text-white font-bold" aria-hidden>{initials(m.en)}</span>
                <div className="text-white font-semibold">{L(m.en, m.ar)}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="card p-6">
            <div className="flex items-center gap-2 text-white font-semibold"><Target size={18} className="text-brand-400" />{L("Project goals", "أهداف المشروع")}</div>
            <ul className="mt-3 grid gap-2 text-sm text-slate-300">
              {[
                L("Predict car park availability at the driver's arrival time.", "التنبؤ بتوفر المواقف عند وقت وصول السائق."),
                L("Route the driver on the shortest road path.", "توجيه السائق بأقصر طريق."),
                L("Recommend the car park that best balances chance and distance.", "التوصية بالموقف الذي يوازن بين الفرصة والمسافة."),
                L("Recognise Saudi plates to automate gate entry for subscribers and visitors.", "التعرف على اللوحات السعودية لأتمتة الدخول للمشتركين والزوار."),
                L("Build everything ourselves: no ready-made model or external AI API.", "بناء كل شيء بأنفسنا: بدون نموذج جاهز أو واجهة ذكاء خارجية."),
              ].map((x, i) => <li key={i} className="flex gap-2"><span className="text-slate-600">•</span>{x}</li>)}
            </ul>
          </div>
          <div className="card p-6">
            <div className="flex items-center gap-2 text-white font-semibold"><Wrench size={18} className="text-brand-400" />{L("Technologies", "التقنيات المستخدمة")}</div>
            <div className="mt-3 text-xs text-slate-400">{L("Models and analysis", "النماذج والتحليل")}</div>
            <div className="flex flex-wrap gap-2 mt-2">{["Python", "Google Colab (T4 GPU)", "Pandas", "NumPy", "scikit-learn", "TensorFlow / Keras", "NetworkX", "scikit-fuzzy", "Pillow", "Matplotlib"].map((x) => <Pill key={x}>{x}</Pill>)}</div>
            <div className="mt-4 text-xs text-slate-400">{L("This website", "هذا الموقع")}</div>
            <div className="flex flex-wrap gap-2 mt-2">{["React", "TypeScript", "Vite", "Tailwind CSS", "Framer Motion", "Recharts", "Lucide", "SVG", "GitHub Pages"].map((x) => <Pill key={x}>{x}</Pill>)}</div>
          </div>
        </div>
      </Section>

      <Section eyebrow={L("Timeline", "المراحل")} title={L("How the project was built", "كيف بُني المشروع")}>
        <ol className="relative border-s border-white/10 ms-3 grid gap-6">
          {[
            [L("Proposal", "المقترح"), L("Problem, title and the choice of AI techniques.", "المشكلة والعنوان واختيار التقنيات.")],
            [L("Data", "البيانات"), L("Collecting and describing the datasets, and classifying the task environment.", "جمع البيانات ووصفها، وتصنيف بيئة المهمة.")],
            [L("Design", "التصميم"), L("Data cleaning plan and the first app prototype.", "خطة تنظيف البيانات وأول نموذج للتطبيق.")],
            [L("Implementation", "التنفيذ"), L("Random Forest, A-Star, Fuzzy Logic and CNN in Colab with real results.", "Random Forest وA-Star وFuzzy وCNN في Colab بنتائج فعلية.")],
            [L("Showcase", "العرض"), L("This website and the interactive phone simulator.", "هذا الموقع ومحاكي الجوال التفاعلي.")],
          ].map(([t, d], i) => (
            <li key={i} className="ms-6">
              <span className="absolute -start-3 w-6 h-6 rounded-full bg-brand-500/20 border border-brand-500/50 grid place-items-center text-[11px] text-brand-200 font-bold">{i + 1}</span>
              <div className="text-white font-semibold flex items-center gap-2"><Flag size={14} className="text-brand-400" />{t}</div>
              <div className="text-sm text-slate-400">{d}</div>
            </li>
          ))}
        </ol>
        <div className="card p-6 mt-8">
          <div className="flex items-center gap-2 text-white font-semibold"><Rocket size={18} className="text-violet-300" />{L("Next steps", "الخطوات القادمة")}</div>
          <p className="text-sm text-slate-300 mt-2">{L("Collect occupancy from our own gate counters, add plate detection on full camera images, and run the trained models inside the app.", "جمع بيانات الإشغال من عدادات بواباتنا، وإضافة اكتشاف اللوحة من صورة الكاميرا كاملة، وتشغيل النماذج المدربة داخل التطبيق.")}</p>
        </div>
      </Section>
    </>
  );
}
