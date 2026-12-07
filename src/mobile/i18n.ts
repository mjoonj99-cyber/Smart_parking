import { createContext, useContext } from "react";
import type { Instruction } from "../simulation/instructions";
import type { LotGeometry } from "../data/campus";

export type Lang = "ar" | "en";

const D = {
  appName: { ar: "Smart Parking", en: "Smart Parking" },
  tagline: { ar: "موقفك جاهز قبل ما توصل", en: "Your spot, ready before you arrive" },
  prototype: { ar: "نموذج أولي تفاعلي", en: "Interactive prototype" },
  welcome: { ar: "أهلًا بك 👋", en: "Welcome 👋" },
  welcomeSub: { ar: "سجّل دخولك برقم جوالك لتصلك توصيات المواقف وتفتح لك البوابة تلقائيًا.", en: "Sign in with your mobile number to get parking suggestions and automatic gate entry." },
  phone: { ar: "رقم الجوال", en: "Mobile number" },
  phoneHint: { ar: "اكتب رقمك هنا وبنرسل لك رمز تحقق", en: "Type your number here and we'll text you a code" },
  login: { ar: "تسجيل الدخول", en: "Sign in" },
  guest: { ar: "المتابعة كزائر", en: "Continue as guest" },
  otpTitle: { ar: "أدخل رمز التحقق", en: "Enter the code" },
  otpSub: { ar: "أرسلنا رمزًا من 4 أرقام إلى", en: "We sent a 4-digit code to" },
  otpHint: { ar: "محاكاة: الرمز التجريبي 1234", en: "Simulation: demo code 1234" },
  verify: { ar: "تحقق", en: "Verify" },
  wrongCode: { ar: "الرمز غير صحيح، جرّب 1234", en: "Wrong code, try 1234" },
  resend: { ar: "إعادة الإرسال", en: "Resend" },
  back: { ar: "رجوع", en: "Back" },
  tabMap: { ar: "الخريطة", en: "Map" },
  tabLots: { ar: "المواقف", en: "Parking" },
  tabAccount: { ar: "حسابي", en: "Account" },
  search: { ar: "ابحث عن موقف", en: "Search parking" },
  noResults: { ar: "لا توجد نتائج", en: "No results" },
  recommended: { ar: "موصى به", en: "Recommended" },
  recForYou: { ar: "الموقف الموصى لك", en: "Recommended for you" },
  free: { ar: "مكان متاح", en: "free" },
  freeShort: { ar: "متاح", en: "free" },
  startNav: { ar: "ابدأ الملاحة", en: "Start navigation" },
  directions: { ar: "الاتجاهات", en: "Directions" },
  min: { ar: "د", en: "min" },
  m: { ar: "م", en: "m" },
  available: { ar: "متاح", en: "Available" },
  limited: { ar: "شبه ممتلئ", en: "Filling up" },
  full: { ar: "ممتلئ", en: "Full" },
  chance: { ar: "فرصة التوفر عند وصولك", en: "Chance of a space on arrival" },
  arriveAt: { ar: "الوصول", en: "Arrive" },
  lotsTitle: { ar: "المواقف", en: "Parking" },
  fAll: { ar: "الكل", en: "All" },
  fNear: { ar: "الأقرب", en: "Nearest" },
  fAvail: { ar: "المتاحة", en: "Available" },
  fRec: { ar: "الموصى بها", en: "Recommended" },
  capacity: { ar: "السعة", en: "Capacity" },
  freeNow: { ar: "متاح الآن", en: "Free now" },
  occupancy: { ar: "الإشغال", en: "Occupancy" },
  distance: { ar: "المسافة", en: "Distance" },
  eta: { ar: "وقت الوصول", en: "Arrival" },
  type: { ar: "نوع الموقف", en: "Type" },
  surface: { ar: "مواقف مكشوفة", en: "Open-air" },
  building: { ar: "مبنى متعدد الطوابق", en: "Multi-storey" },
  price: { ar: "السعر (تجريبي)", en: "Price (demo)" },
  perHour: { ar: "ر.س / ساعة", en: "SAR / hour" },
  included: { ar: "مشمول في اشتراكك", en: "Included in your plan" },
  recWhy: { ar: "ننصحك بهذا الموقف لأن فرصة توفر مكان عند وصولك أعلى.", en: "We suggest this one because you're more likely to find a space when you arrive." },
  notRec: { ar: "يوجد موقف بفرصة أعلى:", en: "Better chance at:" },
  end: { ar: "إنهاء", en: "End" },
  now: { ar: "الآن", en: "Now" },
  in: { ar: "بعد", en: "In" },
  then: { ar: "ثم", en: "Then" },
  remaining: { ar: "متبقٍ", en: "left" },
  fullAlertTitle: { ar: "امتلأ الموقف", en: "This car park just filled up" },
  fullAlertBody: { ar: "نقترح عليك موقفًا بديلًا بفرصة أعلى:", en: "Here's a better option:" },
  reroute: { ar: "غيّر المسار", en: "Reroute" },
  keep: { ar: "استمر", en: "Keep going" },
  rerouting: { ar: "جاري تغيير المسار إلى", en: "Rerouting to" },
  gateTitle: { ar: "البوابة الذكية", en: "Smart gate" },
  reading: { ar: "جاري قراءة اللوحة…", en: "Reading your plate…" },
  plateRead: { ar: "تم التعرف على اللوحة", en: "Plate recognised" },
  welcomeSubscriber: { ar: "أهلًا بك! اشتراكك فعّال، تفضل بالدخول", en: "Welcome! Your plan is active, go ahead" },
  visitorTicket: { ar: "تم إصدار تذكرة دخول رقمية", en: "Digital entry ticket issued" },
  lowConf: { ar: "لم نتمكن من قراءة اللوحة بوضوح", en: "We couldn't read the plate clearly" },
  waitGuard: { ar: "يرجى الانتظار، سيتحقق موظف الأمن من لوحتك", en: "Please wait, security will verify your plate" },
  guardOk: { ar: "تحقق موظف الأمن (محاكاة)", en: "Security verified (simulation)" },
  gateOpening: { ar: "البوابة تفتح…", en: "Gate opening…" },
  ticket: { ar: "تذكرة", en: "Ticket" },
  entry: { ar: "الدخول", en: "Entry" },
  plate: { ar: "اللوحة", en: "Plate" },
  rate: { ar: "التعرفة", en: "Rate" },
  confidence: { ar: "دقة القراءة", en: "Read confidence" },
  indoorNote: { ar: "عرض الأماكن الفردية محاكاة مستقبلية؛ النظام الحالي يعدّ السيارات عند المدخل والمخرج فقط.", en: "Individual spaces are a future simulation; today the system counts cars at the entry and exit only." },
  freeSpaces: { ar: "أماكن متاحة", en: "free spaces" },
  goingTo: { ar: "متجه إلى المكان", en: "Heading to space" },
  parkedOk: { ar: "تم إيقاف السيارة بنجاح", en: "Parked successfully" },
  spot: { ar: "المكان", en: "Space" },
  level: { ar: "الطابق", en: "Level" },
  done: { ar: "تم", en: "Done" },
  entryLbl: { ar: "مدخل", en: "ENTRY" },
  exitLbl: { ar: "مخرج", en: "EXIT" },
  account: { ar: "حسابي", en: "My account" },
  guestUser: { ar: "زائر", en: "Guest" },
  myCar: { ar: "سيارتي", en: "My car" },
  edit: { ar: "تعديل", en: "Edit" },
  save: { ar: "حفظ", en: "Save" },
  cancel: { ar: "إلغاء", en: "Cancel" },
  make: { ar: "الشركة", en: "Make" },
  model: { ar: "الطراز", en: "Model" },
  color: { ar: "اللون", en: "Colour" },
  plateNumber: { ar: "رقم اللوحة", en: "Plate number" },
  plateDigits: { ar: "الأرقام", en: "Digits" },
  plateLetters: { ar: "الحروف (إنجليزي)", en: "Letters (Latin)" },
  subscription: { ar: "الاشتراك", en: "Subscription" },
  subActive: { ar: "اشتراك موظف شهري · فعّال", en: "Employee monthly · active" },
  subUntil: { ar: "ينتهي 31 ديسمبر 2026", en: "Ends 31 Dec 2026" },
  subNone: { ar: "لا يوجد اشتراك · الدخول بتذكرة", en: "No plan · entry by ticket" },
  subPlans: { ar: "باقات الاشتراك", en: "Subscription plans" },
  subManage: { ar: "إدارة الاشتراك", en: "Manage plan" },
  subView: { ar: "عرض الباقات", en: "View plans" },
  subPick: { ar: "اختر الباقة المناسبة لك. كل الباقات تشمل:", en: "Pick the plan that suits you. Every plan includes:" },
  perkGate: { ar: "دخول تلقائي بقراءة اللوحة", en: "Automatic entry by plate reading" },
  perkRec: { ar: "توصية ذكية بأفضل موقف", en: "Smart best-spot recommendation" },
  perkAll: { ar: "كل مواقف الحرم الجامعي", en: "Every car park on campus" },
  planM1: { ar: "شهري", en: "Monthly" },
  planM6: { ar: "6 شهور", en: "6 months" },
  planY1: { ar: "سنوي", en: "Yearly" },
  perMonth: { ar: "شهريًا", en: "/ month" },
  sar: { ar: "ر.س", en: "SAR" },
  savePct: { ar: "وفّر", en: "Save" },
  popular: { ar: "الأكثر طلبًا", en: "Most popular" },
  bestValue: { ar: "أفضل قيمة", en: "Best value" },
  currentPlan: { ar: "باقتك الحالية", en: "Your current plan" },
  subscribeFor: { ar: "اشترك بـ", en: "Subscribe for" },
  loginToSub: { ar: "سجّل دخولك للاشتراك", en: "Sign in to subscribe" },
  demoPay: { ar: "دفع تجريبي: لا يتم خصم أي مبلغ", en: "Demo payment: nothing is charged" },
  subDone: { ar: "تم تفعيل اشتراكك", en: "Your plan is active" },
  endsM1: { ar: "ينتهي 31 ديسمبر 2026", en: "Ends 31 Dec 2026" },
  endsM6: { ar: "ينتهي 31 مايو 2027", en: "Ends 31 May 2027" },
  endsY1: { ar: "ينتهي 30 نوفمبر 2027", en: "Ends 30 Nov 2027" },
  darkMode: { ar: "الوضع الداكن", en: "Dark mode" },
  currentTicket: { ar: "التذكرة الحالية", en: "Current ticket" },
  noTicket: { ar: "لا توجد تذكرة حالية", en: "No active ticket" },
  history: { ar: "سجل المواقف (تجريبي)", en: "Parking history (demo)" },
  language: { ar: "اللغة", en: "Language" },
  presenter: { ar: "وضع العرض للمناقشة", en: "Presenter mode" },
  presenterSub: { ar: "يعرض عمل تقنيات الذكاء الاصطناعي", en: "Shows the AI techniques at work" },
  logout: { ar: "تسجيل الخروج", en: "Sign out" },
  parkedAt: { ar: "موقفك الحالي", en: "You're parked at" },
  hours: { ar: "س", en: "h" },
  editCar: { ar: "تعديل بيانات السيارة", en: "Edit car details" },
  savedLocally: { ar: "تُحفظ على هذا الجهاز فقط", en: "Saved on this device only" },
  locate: { ar: "موقعي", en: "My location" },
  you: { ar: "أنت", en: "You" },
} as const;

export type Key = keyof typeof D;

export const LangCtx = createContext<Lang>("ar");
export const useLang = () => useContext(LangCtx);
export const tr = (lang: Lang, k: Key) => D[k][lang];
export const useT = () => {
  const lang = useLang();
  return (k: Key) => D[k][lang];
};

export const lotName = (l: LotGeometry, lang: Lang, short = false) =>
  lang === "ar" ? (short ? l.shortAr : l.nameAr) : short ? l.short : l.name;

const ORD_AR = ["الأول", "الثاني", "الثالث", "الرابع"];
const ORD_EN = ["1st", "2nd", "3rd", "4th"];

export function instructionText(i: Instruction, lang: Lang): string {
  const r = i.road[lang];
  if (lang === "ar") {
    switch (i.maneuver) {
      case "depart": return `اتجه على ${r}`;
      case "straight": return `استمر مباشرة إلى ${r}`;
      case "left": return `انعطف يسارًا إلى ${r}`;
      case "right": return `انعطف يمينًا إلى ${r}`;
      case "slight-left": return `ابقَ يسارًا نحو ${r}`;
      case "slight-right": return `ابقَ يمينًا نحو ${r}`;
      case "roundabout": return `عند الدوار، اسلك المخرج ${ORD_AR[(i.exit ?? 1) - 1]} إلى ${r}`;
      case "arrive": return `الوصول إلى بوابة ${r}`;
    }
  }
  switch (i.maneuver) {
    case "depart": return `Head out on ${r}`;
    case "straight": return `Continue onto ${r}`;
    case "left": return `Turn left onto ${r}`;
    case "right": return `Turn right onto ${r}`;
    case "slight-left": return `Keep left onto ${r}`;
    case "slight-right": return `Keep right onto ${r}`;
    case "roundabout": return `At the roundabout, take the ${ORD_EN[(i.exit ?? 1) - 1]} exit onto ${r}`;
    case "arrive": return `Arrive at ${r} gate`;
  }
}

/** Western digits, 12-hour clock with Arabic suffix. */
export function clockText(minutesOfDay: number, lang: Lang) {
  const h24 = Math.floor(minutesOfDay / 60) % 24;
  const m = Math.round(minutesOfDay % 60);
  const h = ((h24 + 11) % 12) + 1;
  const suf = lang === "ar" ? (h24 < 12 ? "ص" : "م") : h24 < 12 ? "AM" : "PM";
  return `${h}:${String(m).padStart(2, "0")} ${suf}`;
}

const AR_LETTERS: Record<string, string> = {
  A: "ا", B: "ب", J: "ح", D: "د", R: "ر", S: "س", X: "ص", T: "ط", E: "ع", G: "ق", K: "ك", L: "ل", Z: "م", N: "ن", H: "هـ", U: "و", V: "ى",
};
export const PLATE_LETTERS = Object.keys(AR_LETTERS);
export const arDigits = (s: string) => s.replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);
export const arLetters = (s: string) => s.split("").map((c) => AR_LETTERS[c] ?? c).join(" ");
