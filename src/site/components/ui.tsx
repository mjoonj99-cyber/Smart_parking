import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView } from "framer-motion";
import { CheckCircle2, Cpu, FlaskConical, Rocket } from "lucide-react";
import { useL } from "../../i18n/site";

export type Kind = "actual" | "live" | "simulated" | "future";

const KIND = {
  actual: { en: "Actual model result", ar: "نتيجة النموذج الفعلية", cls: "bg-emerald-500/10 text-emerald-300 border-emerald-500/25", Icon: CheckCircle2 },
  live: { en: "Live algorithm execution", ar: "تنفيذ فعلي للخوارزمية", cls: "bg-brand-500/10 text-brand-300 border-brand-500/30", Icon: Cpu },
  simulated: { en: "Simulated output", ar: "مخرجات محاكاة", cls: "bg-slate-500/10 text-slate-300 border-slate-500/30", Icon: FlaskConical },
  future: { en: "Future feature", ar: "ميزة مستقبلية", cls: "bg-violet-500/10 text-violet-300 border-violet-500/30", Icon: Rocket },
} as const;

export function Badge({ kind, children }: { kind: Kind; children?: ReactNode }) {
  const L = useL();
  const k = KIND[kind];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${k.cls}`}>
      <k.Icon size={13} />
      {children ?? L(k.en, k.ar)}
    </span>
  );
}

export function Legend() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge kind="actual" /><Badge kind="live" /><Badge kind="simulated" /><Badge kind="future" />
    </div>
  );
}

export function Section({ id, eyebrow, title, lead, children, className = "" }: {
  id?: string; eyebrow?: string; title?: string; lead?: ReactNode; children?: ReactNode; className?: string;
}) {
  return (
    <section id={id} className={`mx-auto max-w-7xl px-4 sm:px-6 py-14 md:py-20 ${className}`}>
      {(eyebrow || title || lead) && (
        <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.45 }} className="max-w-3xl mb-10">
          {eyebrow && <div className="eyebrow mb-2">{eyebrow}</div>}
          {title && <h2 className="h-section">{title}</h2>}
          {lead && <p className="lead mt-3">{lead}</p>}
        </motion.div>
      )}
      {children}
    </section>
  );
}

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.45, delay }} className={className}>
      {children}
    </motion.div>
  );
}

export function CountUp({ to, decimals = 0, suffix = "", prefix = "" }: { to: number; decimals?: number; suffix?: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 1100);
      setV(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  return <span ref={ref} className="num">{prefix}{v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}</span>;
}

export function Stat({ value, decimals, suffix, label, sub }: { value: number; decimals?: number; suffix?: string; label: string; sub?: ReactNode }) {
  return (
    <div className="card p-5">
      <div className="text-3xl md:text-4xl font-bold text-white tracking-tight"><CountUp to={value} decimals={decimals} suffix={suffix} /></div>
      <div className="mt-1 text-sm text-slate-400">{label}</div>
      {sub && <div className="mt-3">{sub}</div>}
    </div>
  );
}

export function KV({ k, v }: { k: ReactNode; v: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2 border-b border-white/[0.06] last:border-0 text-sm">
      <span className="text-slate-400">{k}</span>
      <span className="text-slate-100 font-semibold num text-end">{v}</span>
    </div>
  );
}

export function Pill({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`inline-flex items-center rounded-md bg-white/[0.05] border border-white/[0.08] px-2 py-0.5 text-xs text-slate-300 ${className}`}>{children}</span>;
}

export const CHART = {
  grid: "rgba(148,163,184,.12)",
  axis: "#64748b",
  blue: "#3b82f6",
  blue2: "#93c5fd",
  green: "#22c55e",
  orange: "#f59e0b",
  red: "#ef4444",
  violet: "#a78bfa",
  slate: "#64748b",
};
