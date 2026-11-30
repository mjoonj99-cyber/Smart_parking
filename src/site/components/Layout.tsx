import { useEffect, useState, type ReactNode } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { GitBranch as Github, Menu, X, Languages, Play } from "lucide-react";
import { GITHUB_REPO_URL } from "../../config";
import { useL, useSiteLang } from "../../i18n/site";

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="18" fill="#12306b" />
      <path d="M20 52V12h14a12 12 0 0 1 0 24H20" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="46" cy="48" r="6" fill="#4cc38a" />
    </svg>
  );
}

export function Navbar() {
  const L = useL();
  const { lang, setLang } = useSiteLang();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  const links = [
    { to: "/", en: "Home", ar: "الرئيسية" },
    { to: "/algorithms", en: "Algorithms", ar: "الخوارزميات" },
    { to: "/dataset", en: "Dataset", ar: "البيانات" },
    { to: "/results", en: "Results", ar: "النتائج" },
    { to: "/demo", en: "Live Demo", ar: "العرض الحي" },
    { to: "/about", en: "About Us", ar: "من نحن" },
  ];
  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? "text-white bg-white/[0.07]" : "text-slate-400 hover:text-white"}`;
  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-ink-950/80 backdrop-blur-xl">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center gap-3" aria-label="Main">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <Logo />
          <span className="font-bold text-white leading-tight hidden sm:block">Smart Parking <span className="text-brand-400">AI</span></span>
        </Link>
        <div className="hidden lg:flex items-center gap-1 ms-6">
          {links.map((l) => <NavLink key={l.to} to={l.to} end={l.to === "/"} className={linkCls}>{L(l.en, l.ar)}</NavLink>)}
          {GITHUB_REPO_URL && (
            <a href={GITHUB_REPO_URL} className="px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-white inline-flex items-center gap-1.5"><Github size={16} />GitHub</a>
          )}
        </div>
        <div className="flex-1" />
        <button onClick={() => setLang(lang === "en" ? "ar" : "en")} className="btn-ghost btn-sm" aria-label="Change language">
          <Languages size={16} /><span>{lang === "en" ? "العربية" : "English"}</span>
        </button>
        <Link to="/demo" className="btn-primary btn-sm hidden sm:inline-flex"><Play size={15} />{L("Try Live Demo", "جرّب العرض الحي")}</Link>
        <button className="lg:hidden btn-ghost btn-sm" onClick={() => setOpen((v) => !v)} aria-label="Menu" aria-expanded={open}>{open ? <X size={18} /> : <Menu size={18} />}</button>
      </nav>
      {open && (
        <div className="lg:hidden border-t border-white/[0.06] px-4 py-3 grid gap-1">
          {links.map((l) => <NavLink key={l.to} to={l.to} end={l.to === "/"} className={linkCls}>{L(l.en, l.ar)}</NavLink>)}
          {GITHUB_REPO_URL && <a href={GITHUB_REPO_URL} className="px-3 py-2 text-sm text-slate-400 inline-flex items-center gap-1.5"><Github size={16} />GitHub</a>}
          <Link to="/demo" className="btn-primary mt-2"><Play size={15} />{L("Try Live Demo", "جرّب العرض الحي")}</Link>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const L = useL();
  return (
    <footer className="border-t border-white/[0.06] mt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 grid gap-6 md:grid-cols-3 text-sm">
        <div className="flex gap-3">
          <Logo size={36} />
          <div>
            <div className="font-semibold text-white">Smart Parking Using Artificial Intelligence</div>
            <div className="text-slate-400">AI3101 · {L("Umm Al-Qura University", "جامعة أم القرى")}</div>
          </div>
        </div>
        <div className="text-slate-400">
          {L("Supervisor", "إشراف")}: <span className="text-slate-200">{L("Dr. Mohammed A. Alghamdi", "د. محمد الغامدي")}</span><br />
          {L("Team", "الفريق")}: <span className="text-slate-200">{L("Faris AlMutairi · Mohammed Asiri · Abdulmajeed Najjar", "فارس المطيري · محمد عسيري · عبدالمجيد نجار")}</span>
        </div>
        <div className="text-slate-500 md:text-end">
          {L("Academic prototype. Map, counters and parts of the simulation are illustrative; model results come from our notebooks.", "نموذج أكاديمي. الخريطة والعدادات وأجزاء من المحاكاة توضيحية؛ نتائج النماذج من دفاترنا.")}
        </div>
      </div>
    </footer>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  const loc = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  return <main className="min-h-[70vh]">{children}</main>;
}
