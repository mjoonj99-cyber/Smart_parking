import { ExternalLink, Database, ScanText, FolderGit2 } from "lucide-react";
import { useL } from "../../i18n/site";
import { Section, Badge, KV, Reveal } from "../components/ui";
import { ClassCounts } from "../components/Charts";
import { DATASETS, FEATURES } from "../../data/results";
import { GITHUB_REPO_URL } from "../../config";
import { useSiteLang } from "../../i18n/site";

function Steps({ items }: { items: { t: string; d: string }[] }) {
  return (
    <ol className="grid gap-2">
      {items.map((s, i) => (
        <li key={i} className="flex gap-3">
          <span className="w-7 h-7 shrink-0 rounded-lg bg-brand-500/15 text-brand-300 grid place-items-center text-sm font-bold num">{i + 1}</span>
          <div><div className="text-white text-sm font-semibold">{s.t}</div><div className="text-slate-400 text-sm">{s.d}</div></div>
        </li>
      ))}
    </ol>
  );
}

export default function Dataset() {
  const L = useL();
  const { lang } = useSiteLang();
  return (
    <>
      <Section eyebrow={L("Dataset", "البيانات")} title={L("Where the data comes from", "من أين جاءت البيانات")}
        lead={L("Two public datasets: one table of car park occupancy for the prediction model, and one set of labelled Saudi plates for the character recogniser.", "مجموعتا بيانات عامتان: جدول إشغال مواقف لنموذج التنبؤ، ولوحات سعودية معلّمة لنموذج قراءة الحروف.")}>
        <div className="grid lg:grid-cols-2 gap-5">
          <Reveal>
            <div className="card p-6 h-full">
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-3 items-center">
                  <span className="w-11 h-11 rounded-xl grid place-items-center bg-emerald-500/15 text-emerald-300"><Database size={22} /></span>
                  <div><div className="text-xs text-slate-400">Dataset 1 · {DATASETS.birmingham.source}</div><div className="text-xl font-bold text-white">{DATASETS.birmingham.name}</div></div>
                </div>
                <Badge kind="actual">{L("Used for Random Forest", "لـ Random Forest")}</Badge>
              </div>
              <div className="mt-4">
                <KV k={L("Records", "السجلات")} v="35,717" />
                <KV k={L("Parking facilities", "المواقف")} v="30" />
                <KV k={L("Period", "الفترة")} v={L("October – December 2016", "أكتوبر – ديسمبر 2016")} />
                <KV k={L("Columns", "الأعمدة")} v="SystemCodeNumber, Capacity, Occupancy, LastUpdated" />
                <KV k={L("Reading interval", "تكرار القراءة")} v={L("about every 30 minutes", "تقريبًا كل 30 دقيقة")} />
              </div>
              <a href={DATASETS.birmingham.url} className="btn-ghost btn-sm mt-4"><ExternalLink size={15} />{L("Open on UCI", "افتح في UCI")}</a>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="card p-6 h-full">
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-3 items-center">
                  <span className="w-11 h-11 rounded-xl grid place-items-center bg-amber-500/15 text-amber-300"><ScanText size={22} /></span>
                  <div><div className="text-xs text-slate-400">Dataset 2 · {DATASETS.saudi.source}</div><div className="text-xl font-bold text-white">{DATASETS.saudi.name}</div></div>
                </div>
                <Badge kind="actual">{L("Used for CNN", "لـ CNN")}</Badge>
              </div>
              <div className="mt-4">
                <KV k={L("Licence plates", "اللوحات")} v="593" />
                <KV k={L("Labelled characters", "الحروف المعلّمة")} v="3,827" />
                <KV k={L("Classes", "الفئات")} v={L("27 (digits 0–9 and 17 letters)", "27 (الأرقام 0–9 و17 حرفًا)")} />
                <KV k={L("Annotations", "التعليقات")} v={L("Pascal VOC XML boxes per character", "مربعات Pascal VOC XML لكل حرف")} />
                <KV k={L("Images", "الصور")} v="456 .jpeg + 137 .png" />
              </div>
              <a href={DATASETS.saudi.url} className="btn-ghost btn-sm mt-4"><ExternalLink size={15} />{L("Open on Kaggle", "افتح في Kaggle")}</a>
            </div>
          </Reveal>
        </div>
        <div className="card p-4 mt-4 text-sm text-slate-400 flex flex-wrap items-center gap-3">
          <span>{L("A third dataset was prepared as a backup for pre-training and was not needed:", "مجموعة ثالثة جُهزت احتياطًا للتدريب المسبق ولم نحتجها:")}</span>
          <a className="text-brand-300 hover:underline inline-flex items-center gap-1" href={DATASETS.digits.url}>{DATASETS.digits.name}<ExternalLink size={13} /></a>
          {GITHUB_REPO_URL && <a className="btn-ghost btn-sm ms-auto" href={GITHUB_REPO_URL}><FolderGit2 size={15} />{L("Project repository", "مستودع المشروع")}</a>}
        </div>
      </Section>

      <Section eyebrow={L("Preparation", "التجهيز")} title={L("Cleaning and splitting", "التنظيف والتقسيم")}>
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4"><div className="text-white font-semibold">Parking Birmingham → Random Forest</div></div>
            <Steps items={[
              { t: L("Remove 216 duplicate rows", "حذف 216 صفًا مكررًا"), d: L("Same car park and same timestamp recorded twice.", "نفس الموقف ونفس الوقت مسجّل مرتين.") },
              { t: L("Remove 385 invalid readings", "حذف 385 قراءة غير منطقية"), d: L("e.g. negative occupancy such as −8, a recording error in the source system.", "مثل إشغال سالب (−8)، وهو خطأ في نظام التسجيل الأصلي.") },
              { t: L("35,116 rows remain (601 removed, 1.68%)", "يبقى 35,116 صفًا (حذف 601، أي 1.68%)"), d: L("35,717 − 601 = 35,116 rows used for training and testing.", "35,717 − 601 = 35,116 صفًا للتدريب والاختبار.") },
              { t: L("Engineer features", "استخراج الخصائص"), d: L("Hour, DayOfWeek and IsWeekend from LastUpdated; OccupancyRate = Occupancy / Capacity.", "الساعة واليوم ونهاية الأسبوع من LastUpdated؛ ونسبة الإشغال = Occupancy / Capacity.") },
              { t: L("Create the target", "إنشاء الهدف"), d: L("Available = OccupancyRate < 0.85 (87.92%), otherwise Full (12.08%).", "Available = نسبة الإشغال < 0.85 (87.92%)، وإلا Full (12.08%).") },
              { t: L("Encode and split", "الترميز والتقسيم"), d: L("One-hot car park ID → 34 features; stratified 80/20; StandardScaler fitted on the training set only. Occupancy is left out to avoid leakage.", "ترميز One-hot لرقم الموقف ← 34 خاصية؛ تقسيم 80/20 متوازن؛ StandardScaler على التدريب فقط. استبعدنا Occupancy لتجنب تسريب البيانات.") },
            ]} />
            <div className="mt-5 rounded-xl bg-ink-900 border border-white/5 p-4">
              <div className="text-xs font-semibold text-slate-400 mb-2">{L("The 34 features", "الخصائص الـ 34")}</div>
              {FEATURES.map((f) => <div key={f.name} className="text-sm flex justify-between gap-3 py-1"><span className="mono text-brand-300">{f.name}</span><span className="text-slate-400 text-end">{f.desc[lang]}</span></div>)}
            </div>
          </div>
          <div className="card p-6">
            <div className="text-white font-semibold mb-4">Saudi License Plates → CNN</div>
            <Steps items={[
              { t: L("Match XML files to images", "ربط ملفات XML بالصور"), d: L("593 annotation files; images use .jpeg and .png, all matched.", "593 ملف تعليقات؛ الصور بصيغة .jpeg و.png وكلها مطابقة.") },
              { t: L("Crop every character", "قص كل حرف"), d: L("3,827 boxes → grayscale → 64×32 pixels → divided by 255.", "3,827 مربعًا ← رمادي ← 64×32 بكسل ← القسمة على 255.") },
              { t: L("Encode labels", "ترميز الفئات"), d: L("LabelEncoder maps the 27 classes to 0–26.", "LabelEncoder يحوّل الفئات الـ 27 إلى 0–26.") },
              { t: L("Split by plate, 80/20", "التقسيم حسب اللوحة 80/20"), d: L("474 plates (3,053 characters) for training, 119 plates (774) for testing; all 27 classes in the test set.", "474 لوحة (3,053 حرفًا) للتدريب و119 لوحة (774) للاختبار؛ الفئات الـ 27 كلها في الاختبار.") },
              { t: L("Validation set", "بيانات التحقق"), d: L("15% of training plates kept aside: 2,584 to train, 469 to validate.", "15% من لوحات التدريب جانبًا: 2,584 للتدريب و469 للتحقق.") },
              { t: L("Handle imbalance", "معالجة عدم التوازن"), d: L("Classes range from 37 (U) to 276 (7): augmentation without flips plus class weights.", "الفئات من 37 (U) إلى 276 (7): تكبير بدون قلب مع أوزان للفئات.") },
            ]} />
            <div className="mt-5">
              <div className="text-xs font-semibold text-slate-400 mb-2">{L("Characters per class (whole dataset)", "عدد الحروف لكل فئة (كل البيانات)")}</div>
              <ClassCounts />
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
