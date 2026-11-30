import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Ticket, ShieldAlert, ScanLine } from "lucide-react";
import { CONFIDENCE_THRESHOLD, PLATE_READS, type GateCase } from "../../data/plates";
import type { LotGeometry } from "../../data/campus";
import { lotName, useLang, useT, arDigits, arLetters } from "../i18n";
import { PlatePic } from "./PlatePic";
import { simTimeout, useSim } from "../../simulation/store";

export type GateDecision = "subscriber" | "visitor" | "guard";
export interface GateResult { plate: string; confidence: number; decision: GateDecision; ticket?: string }

type Phase = "approach" | "reading" | "decided" | "opening" | "drive" | "closing";

/** Side view of the gate: car arrives, camera reads the plate, barrier opens, car drives in. */
export function GateScene({ lot, gateCase, userPlate, clock, auto, onRead, onDone }: {
  lot: LotGeometry;
  gateCase: GateCase; // what the plate recogniser returns for this car
  userPlate: string;
  clock: string;
  auto: boolean;
  onRead: (r: GateResult) => void;
  onDone: () => void;
}) {
  const t = useT();
  const lang = useLang();
  const [phase, setPhase] = useState<Phase>("approach");
  const [guardOk, setGuardOk] = useState(false);
  const cbs = useRef({ onRead, onDone });
  cbs.current = { onRead, onDone };
  const ref = PLATE_READS[gateCase];
  // the plate the camera sees: the user's own plate, except the low-confidence example from the test set
  const plate = gateCase === "lowconf" ? ref.truth : userPlate;
  const read = gateCase === "lowconf" ? ref.read : userPlate;
  const confidence = ref.confidence;
  const decision: GateDecision = confidence < CONFIDENCE_THRESHOLD ? "guard" : gateCase === "subscriber" ? "subscriber" : "visitor";
  const ticketNo = `T-${clock.replace(/\D/g, "").slice(0, 4)}-${(lot.id.length * 97) % 900 + 100}`;

  useEffect(() => {
    const T: (() => void)[] = [];
    const at = (ms: number, f: () => void) => T.push(simTimeout(f, ms));
    at(1500, () => setPhase("reading"));
    at(3300, () => {
      setPhase("decided");
      cbs.current.onRead({ plate: read, confidence, decision, ticket: decision === "visitor" ? ticketNo : undefined });
    });
    if (decision !== "guard") {
      const wait = decision === "visitor" ? 2200 : 900;
      at(3300 + wait, () => setPhase("opening"));
      at(3300 + wait + 1000, () => setPhase("drive"));
      at(3300 + wait + 2700, () => setPhase("closing"));
      at(3300 + wait + 3500, () => cbs.current.onDone());
    } else if (auto) {
      at(5600, () => setGuardOk(true));
    }
    return () => T.forEach((c) => c());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!guardOk) return;
    const T = [
      simTimeout(() => setPhase("opening"), 300),
      simTimeout(() => setPhase("drive"), 1300),
      simTimeout(() => setPhase("closing"), 3000),
      simTimeout(() => cbs.current.onDone(), 3800),
    ];
    return () => T.forEach((c) => c());
  }, [guardOk]);

  const speed = useSim((s) => (s.paused ? 0.0001 : s.speed));
  const open = phase === "opening" || phase === "drive";
  const [mounted, setMounted] = useState(false);
  useEffect(() => { const r = window.setTimeout(() => setMounted(true), 60); return () => clearTimeout(r); }, []);
  const gone = phase === "drive" || phase === "closing";
  const pos = !mounted ? { x: 195, y: 380, s: 1.35, o: 1 } : gone ? { x: 195, y: 214, s: 0.32, o: 0 } : { x: 195, y: 292, s: 1, o: 1 };
  const carDur = (gone ? 1.7 : 1.4) / speed;
  const [d, l] = read.split(" ");
  const [pd, pl] = plate.split(" ");

  return (
    <div className="gatescene" dir="ltr">
      <div className="gs-head" dir={lang === "ar" ? "rtl" : "ltr"}>
        <b>{t("gateTitle")}</b>
        <span>{lotName(lot, lang)}</span>
      </div>
      <svg viewBox="0 0 390 300" className="gs-svg" aria-hidden>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dbe8f7" /><stop offset="1" stopColor="#eef3f9" /></linearGradient>
          <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4da3ff" stopOpacity=".55" /><stop offset="1" stopColor="#4da3ff" stopOpacity="0.05" /></linearGradient>
          <linearGradient id="tunnel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2130" /><stop offset="1" stopColor="#2e3746" /></linearGradient>
        </defs>
        <rect width="390" height="300" fill="url(#sky)" />
        {/* car park building */}
        <rect x="40" y="58" width="310" height="150" rx="8" fill="#cdd6e2" />
        <rect x="40" y="58" width="310" height="16" rx="8" fill="#b9c4d3" />
        {[0, 1].map((r) => [0, 1, 2, 3, 4, 5, 6, 7].map((c) => (c === 3 || c === 4) ? null : <rect key={`${r}${c}`} x={56 + c * 36} y={86 + r * 34} width="24" height="20" rx="3" fill="#aebdd0" />))}
        <rect x="142" y="120" width="106" height="88" rx="6" fill="url(#tunnel)" />
        <rect x="170" y="84" width="50" height="28" rx="6" fill="#12306b" />
        <text x="195" y="104" fontSize="17" fontWeight="800" textAnchor="middle" fill="#fff">P</text>
        {/* road in perspective */}
        <path d="M148 208 L242 208 L372 300 L18 300 Z" fill="#5b6472" />
        <path d="M195 214 L195 226 M195 238 L195 254 M195 268 L195 292" stroke="#fff" strokeWidth="3" opacity=".7" />
        <path d="M148 208 L18 300 M242 208 L372 300" stroke="#c3cad4" strokeWidth="4" />
        {/* camera pole */}
        <rect x="98" y="132" width="6" height="96" fill="#3a4250" />
        <rect x="98" y="130" width="34" height="6" rx="3" fill="#3a4250" />
        <g transform="translate(138 140) rotate(35)">
          <rect x="-12" y="-7" width="26" height="14" rx="4" fill="#1b2029" />
          <circle cx="13" cy="0" r="4.5" fill="#0b0f14" />
          <circle cx="13" cy="0" r="2" fill={phase === "reading" ? "#4da3ff" : "#3ddc84"} />
        </g>
        {phase === "reading" && <path d="M150 150 L176 272 L218 272 Z" fill="url(#beam)" className="gs-beam" />}
        {/* barrier */}
        <rect x="256" y="196" width="18" height="36" rx="4" fill="#2b313b" />
        <circle cx="265" cy="205" r="4" fill={open ? "#3ddc84" : decision === "guard" && phase === "decided" ? "#ffb020" : "#ff5a5a"} />
        <g style={{ transformOrigin: "262px 216px", transform: `rotate(${open ? 80 : 0}deg)`, transition: `transform ${1 / speed}s cubic-bezier(.3,.7,.3,1)` }}>
          <rect x="126" y="212" width="138" height="7" rx="3.5" fill="#fff" stroke="#c6ccd5" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={136 + i * 32} y="212" width="14" height="7" fill="#e04848" />)}
        </g>
        {/* user's car, rear view */}
        <g style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${pos.s})`, opacity: pos.o, transition: mounted ? `transform ${carDur}s cubic-bezier(.4,.1,.2,1), opacity ${carDur}s` : "none" }}>
          <ellipse cx="0" cy="2" rx="82" ry="8" fill="rgba(0,0,0,.28)" />
          <rect x="-74" y="-14" width="18" height="18" rx="5" fill="#1b1f26" />
          <rect x="56" y="-14" width="18" height="18" rx="5" fill="#1b1f26" />
          <path d="M-50 -82 Q-46 -96 -30 -97 L30 -97 Q46 -96 50 -82 L58 -60 L-58 -60 Z" fill="#163a80" />
          <path d="M-44 -80 Q-41 -90 -28 -91 L28 -91 Q41 -90 44 -80 L50 -64 L-50 -64 Z" fill="#cfe0f5" />
          <path d="M-78 -54 Q-78 -62 -66 -62 L66 -62 Q78 -62 78 -54 L78 -12 Q78 -6 70 -6 L-70 -6 Q-78 -6 -78 -12 Z" fill="#12306b" />
          <rect x="-74" y="-52" width="26" height="10" rx="3" fill="#ff5a5a" />
          <rect x="48" y="-52" width="26" height="10" rx="3" fill="#ff5a5a" />
          <rect x="-30" y="-40" width="60" height="24" rx="3" fill="#fff" stroke="#1d2430" strokeWidth="1.5" />
          <text x="0" y="-31" fontSize="8" fontWeight="700" textAnchor="middle" fill="#1d2430">{arDigits(pd ?? "")} {arLetters(pl ?? "")}</text>
          <text x="0" y="-20" fontSize="9" fontWeight="800" textAnchor="middle" fill="#1d2430" letterSpacing="1">{pd} {pl}</text>
          <rect x="-80" y="-10" width="160" height="8" rx="4" fill="#0e2350" />
        </g>
      </svg>

      <div className="gs-card" dir={lang === "ar" ? "rtl" : "ltr"}>
        <div className="gs-cap">
          <PlatePic plate={plate} className="gs-plate" />
          {phase === "reading" && <div className="scan" />}
        </div>
        {phase === "approach" || phase === "reading" ? (
          <div className="gs-msg"><ScanLine size={22} className="spin-soft" /><div><b>{t("reading")}</b></div></div>
        ) : (
          <>
            <div className="gs-read" dir="ltr">
              <span>{d}</span><span>{l}</span>
              <span className="ar">{arDigits(d ?? "")}</span><span className="ar">{arLetters(l ?? "")}</span>
            </div>
            <div className={`gs-msg ${decision}`}>
              {decision === "subscriber" && <><CheckCircle2 size={22} /><div><b>{t("plateRead")}</b><span>{t("welcomeSubscriber")}</span></div></>}
              {decision === "visitor" && <><Ticket size={22} /><div><b>{t("visitorTicket")}</b><span>{t("ticket")} {ticketNo} · {t("entry")} {clock} · 5 {t("perHour")}</span></div></>}
              {decision === "guard" && <><ShieldAlert size={22} /><div><b>{t("lowConf")}</b><span>{t("waitGuard")}</span></div></>}
            </div>
            <div className="gs-conf"><span>{t("confidence")}</span><div className="bar"><i style={{ width: `${confidence}%`, background: confidence < CONFIDENCE_THRESHOLD ? "var(--orange)" : "var(--green)" }} /></div><b>{confidence}%</b></div>
            {decision === "guard" && !guardOk && phase === "decided" && (
              <button className="btn primary full" onClick={() => setGuardOk(true)}>{t("guardOk")}</button>
            )}
            {open && <div className="gs-open">{t("gateOpening")}</div>}
          </>
        )}
      </div>
    </div>
  );
}
