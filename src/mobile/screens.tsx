import { useEffect, useRef, useState } from "react";
import {
  Map as MapIcon, ParkingSquare, UserRound, Navigation, Star, Clock, Ruler, Car as CarIcon, Building2, Trees,
  ChevronLeft, ChevronRight, Phone, Ticket, History, Languages, LogOut, Pencil, X, BadgeCheck, Search,
  Moon, Check, CircleCheckBig, Crown,
} from "lucide-react";
import { LOTS, LOT_BY_ID, capacityOf, type LotId } from "../data/campus";
import { etaMinutes } from "../data/scenario";
import { lotName, useLang, useT, clockText, arDigits, arLetters, PLATE_LETTERS, type Lang } from "./i18n";
import type { Analysis } from "../algorithms/engine";
import { statusOf } from "../algorithms/engine";
import { PlatePic } from "./components/PlatePic";

export interface CarInfo { make: string; model: string; color: string; plate: string }
export type PlanId = "m1" | "m6" | "y1";
export interface UserInfo { loggedIn: boolean; name: string; phone: string; car: CarInfo; subscribed: boolean; plan?: PlanId }

/** Subscription plans (prototype prices in SAR; 6 months and yearly are discounted against 150 x months). */
export const PLANS: { id: PlanId; name: "planM1" | "planM6" | "planY1"; ends: "endsM1" | "endsM6" | "endsY1"; months: number; price: number; badge?: "popular" | "bestValue" }[] = [
  { id: "m1", name: "planM1", ends: "endsM1", months: 1, price: 150 },
  { id: "m6", name: "planM6", ends: "endsM6", months: 6, price: 750, badge: "popular" },
  { id: "y1", name: "planY1", ends: "endsY1", months: 12, price: 1320, badge: "bestValue" },
];
const MONTHLY = 150;
const money = (n: number) => n.toLocaleString("en-US");
export interface HistoryItem { lot: LotId; day: number; start: number; dur: number; spot?: string }
export interface TicketInfo { no: string; lot: LotId; time: string }

export const STATUS = { available: "#1f9d55", limited: "#e07b00", full: "#d64040" };

export interface LotInfo {
  id: LotId; free: number; cap: number; chance: number; status: keyof typeof STATUS;
  distance: number; eta: number; best: boolean; score: number;
}

export function lotInfos(a: Analysis, occupied: Record<LotId, number>): LotInfo[] {
  return LOTS.map((l) => {
    const x = a.lots[l.id];
    const cap = capacityOf(l);
    return {
      id: l.id, cap, free: Math.max(0, cap - occupied[l.id]), chance: x.availability.value,
      status: statusOf(x.availability.value), distance: x.distance, eta: Math.max(1, Math.round(etaMinutes(x.distance))),
      best: a.best === l.id, score: x.score,
    };
  });
}

/* ---------------- splash / login ---------------- */

export function Logo({ size = 64 }: { size?: number }) {
  return (
    <div className="logo-mark" style={{ width: size, height: size, borderRadius: size * 0.28 }}>
      <svg viewBox="0 0 64 64" width={size * 0.62} height={size * 0.62} aria-hidden>
        <path d="M20 52V12h14a12 12 0 0 1 0 24H20" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="46" cy="48" r="6" fill="#4cc38a" />
      </svg>
    </div>
  );
}

export function Splash() {
  const t = useT();
  return (
    <div className="splash">
      <div className="splash-in">
        <Logo size={88} />
        <h1>{t("appName")}</h1>
        <p>{t("tagline")}</p>
      </div>
      <div className="splash-foot">{t("prototype")}</div>
    </div>
  );
}

export function Login({ phone, setPhone, onLogin, onGuest, lang, setLang }: {
  phone: string; setPhone: (v: string) => void; onLogin: () => void; onGuest: () => void; lang: Lang; setLang: (l: Lang) => void;
}) {
  const t = useT();
  const ok = phone.replace(/\D/g, "").length >= 9;
  return (
    <div className="login">
      <button className="langbtn" onClick={() => setLang(lang === "ar" ? "en" : "ar")}><Languages size={16} />{lang === "ar" ? "English" : "العربية"}</button>
      <div className="login-top">
        <Logo size={64} />
        <h1>{t("welcome")}</h1>
        <p>{t("welcomeSub")}</p>
      </div>
      <form className="login-form" onSubmit={(e) => { e.preventDefault(); if (ok) onLogin(); }}>
        <label htmlFor="phone">{t("phone")}</label>
        <label className={`phone-in${ok ? " ok" : ""}`} dir="ltr" htmlFor="phone">
          <span className="cc"><span className="flag">🇸🇦</span>+966</span>
          <input id="phone" inputMode="tel" autoComplete="tel" placeholder="5X XXX XXXX" value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/[^\d ]/g, "").slice(0, 12))} />
          <Phone size={18} className="ph-ic" />
        </label>
        <span className="phone-hint">{t("phoneHint")}</span>
        <button className="btn primary full lg" disabled={!ok} type="submit">{t("login")}</button>
        <button className="btn ghost full lg" type="button" onClick={onGuest}>{t("guest")}</button>
      </form>
      <div className="login-foot">{t("prototype")}</div>
    </div>
  );
}

export function Otp({ phone, code, setCode, onVerify, onBack }: {
  phone: string; code: string; setCode: (v: string) => void; onVerify: () => void; onBack: () => void;
}) {
  const t = useT();
  const lang = useLang();
  const [err, setErr] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  useEffect(() => { inputs.current[Math.min(code.length, 3)]?.focus(); }, [code.length]);
  const submit = () => {
    if (code === "1234") onVerify();
    else setErr(true);
  };
  useEffect(() => { if (code.length === 4) { const id = window.setTimeout(submit, 350); return () => clearTimeout(id); } }, [code]); // eslint-disable-line
  return (
    <div className="login">
      <button className="iconbtn back" onClick={onBack} aria-label={t("back")}>{lang === "ar" ? <ChevronRight size={22} /> : <ChevronLeft size={22} />}</button>
      <div className="login-top">
        <div className="otp-ic"><Phone size={26} /></div>
        <h1>{t("otpTitle")}</h1>
        <p>{t("otpSub")} <b dir="ltr">+966 {phone}</b></p>
      </div>
      <div className="otp" dir="ltr">
        {[0, 1, 2, 3].map((i) => (
          <input key={i} ref={(el) => (inputs.current[i] = el)} inputMode="numeric" maxLength={1} aria-label={`digit ${i + 1}`}
            value={code[i] ?? ""} className={err ? "err" : ""}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, "");
              setErr(false);
              if (!v) return;
              setCode((code.slice(0, i) + v[v.length - 1]).slice(0, 4));
            }}
            onKeyDown={(e) => { if (e.key === "Backspace") { setErr(false); setCode(code.slice(0, Math.max(0, i - (code[i] ? 0 : 1)))); } }} />
        ))}
      </div>
      <div className={`otp-hint${err ? " err" : ""}`}>{err ? t("wrongCode") : t("otpHint")}</div>
      <div className="login-form">
        <button className="btn primary full lg" disabled={code.length < 4} onClick={submit}>{t("verify")}</button>
        <button className="btn ghost full lg" onClick={() => setCode("")}>{t("resend")}</button>
      </div>
    </div>
  );
}

/* ---------------- tab bar ---------------- */

export type Tab = "map" | "lots" | "account";
export function TabBar({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  const t = useT();
  const items: { id: Tab; icon: JSX.Element; label: string }[] = [
    { id: "map", icon: <MapIcon size={22} />, label: t("tabMap") },
    { id: "lots", icon: <ParkingSquare size={22} />, label: t("tabLots") },
    { id: "account", icon: <UserRound size={22} />, label: t("tabAccount") },
  ];
  return (
    <nav className="tabbar" aria-label="Main">
      {items.map((i) => (
        <button key={i.id} className={tab === i.id ? "on" : ""} onClick={() => setTab(i.id)} aria-current={tab === i.id ? "page" : undefined}>
          {i.icon}<span>{i.label}</span>
        </button>
      ))}
    </nav>
  );
}

/* ---------------- shared bits ---------------- */

export function StatusChip({ s }: { s: keyof typeof STATUS }) {
  const t = useT();
  return <span className={`schip ${s}`}><i />{t(s === "available" ? "available" : s === "limited" ? "limited" : "full")}</span>;
}

export function SearchBar({ onPick }: { onPick: (id: LotId) => void }) {
  const t = useT();
  const lang = useLang();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const res = LOTS.filter((l) => (l.name + " " + l.nameAr).toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="search">
      <div className="search-in">
        <Search size={18} />
        <input value={q} placeholder={t("search")} aria-label={t("search")} onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)} onChange={(e) => setQ(e.target.value)} />
        {q && <button className="iconbtn sm" onClick={() => setQ("")} aria-label="clear"><X size={16} /></button>}
      </div>
      {open && (
        <div className="search-res">
          {res.length ? res.map((l) => (
            <button key={l.id} onMouseDown={(e) => e.preventDefault()} onClick={() => { onPick(l.id); setOpen(false); setQ(""); }}>
              <ParkingSquare size={18} />{lotName(l, lang)}
            </button>
          )) : <div className="muted">{t("noResults")}</div>}
        </div>
      )}
    </div>
  );
}

/* ---------------- parking list ---------------- */

type Filter = "all" | "near" | "avail" | "rec";

export function LotsScreen({ infos, onOpen, onDirections }: { infos: LotInfo[]; onOpen: (id: LotId) => void; onDirections: (id: LotId) => void }) {
  const t = useT();
  const [f, setF] = useState<Filter>("all");
  let list = [...infos];
  if (f === "near") list.sort((a, b) => a.distance - b.distance);
  else if (f === "avail") list = list.filter((x) => x.status !== "full");
  else if (f === "rec") list = list.filter((x) => x.best);
  else list.sort((a, b) => Number(b.best) - Number(a.best) || a.distance - b.distance);
  return (
    <div className="page">
      <h1 className="pagetitle">{t("lotsTitle")}</h1>
      <div className="filters" role="tablist">
        {(["all", "near", "avail", "rec"] as Filter[]).map((k) => (
          <button key={k} role="tab" aria-selected={f === k} className={f === k ? "on" : ""} onClick={() => setF(k)}>
            {t(k === "all" ? "fAll" : k === "near" ? "fNear" : k === "avail" ? "fAvail" : "fRec")}
          </button>
        ))}
      </div>
      <div className="cards">
        {list.map((x) => <LotCard key={x.id} x={x} onOpen={() => onOpen(x.id)} onDirections={() => onDirections(x.id)} />)}
      </div>
    </div>
  );
}

function LotCard({ x, onOpen, onDirections }: { x: LotInfo; onOpen: () => void; onDirections: () => void }) {
  const t = useT();
  const lang = useLang();
  const l = LOT_BY_ID[x.id];
  return (
    <div className={`lcard${x.best ? " best" : ""}`}>
      <button className="lcard-main" onClick={onOpen}>
        <div className="lcard-ic" style={{ background: STATUS[x.status] }}>{l.kind === "building" ? <Building2 size={20} /> : <ParkingSquare size={20} />}</div>
        <div className="lcard-body">
          <div className="lcard-top">
            <b>{lotName(l, lang)}</b>
            {x.best && <span className="recchip"><Star size={12} fill="currentColor" />{t("recommended")}</span>}
          </div>
          <div className="lcard-meta">
            <StatusChip s={x.status} />
            <span><Ruler size={13} />{x.distance} {t("m")}</span>
            <span><Clock size={13} />{x.eta} {t("min")}</span>
          </div>
          <div className="lcard-nums">
            <div><b style={{ color: STATUS[x.status] }}>{x.free}</b><span>{t("free")}</span></div>
            <div><b>{Math.round(x.chance)}%</b><span>{t("chance")}</span></div>
          </div>
        </div>
      </button>
      <button className="btn primary sm dir" onClick={onDirections}><Navigation size={16} />{t("directions")}</button>
    </div>
  );
}

/* ---------------- details bottom sheet ---------------- */

export function LotSheet({ x, best, subscribed, arriveClock, onClose, onStart }: {
  x: LotInfo; best: LotInfo; subscribed: boolean; arriveClock: string; onClose: () => void; onStart: () => void;
}) {
  const t = useT();
  const lang = useLang();
  const l = LOT_BY_ID[x.id];
  const occ = Math.round(((x.cap - x.free) / x.cap) * 100);
  return (
    <div className="sheet-wrap" onClick={onClose}>
      <div className="bsheet" role="dialog" aria-label={lotName(l, lang)} onClick={(e) => e.stopPropagation()}>
        <div className="grab" />
        <div className="row between">
          <div>
            <h2>{lotName(l, lang)}</h2>
            <div className="row" style={{ gap: 8, marginTop: 6 }}>
              <StatusChip s={x.status} />
              {x.best && <span className="recchip"><Star size={12} fill="currentColor" />{t("recommended")}</span>}
            </div>
          </div>
          <button className="iconbtn" onClick={onClose} aria-label="close"><X size={18} /></button>
        </div>
        {x.best ? (
          <div className="recmsg"><BadgeCheck size={18} />{t("recWhy")}</div>
        ) : (
          <div className="recmsg alt"><Star size={16} />{t("notRec")} <b>{lotName(LOT_BY_ID[best.id], lang)}</b></div>
        )}
        <div className="bigstats">
          <div><b style={{ color: STATUS[x.status] }}>{x.free}</b><span>{t("freeNow")}</span></div>
          <div><b>{x.cap}</b><span>{t("capacity")}</span></div>
          <div><b>{Math.round(x.chance)}%</b><span>{t("chance")}</span></div>
        </div>
        <div className="occbar"><span>{t("occupancy")} {occ}%</span><div className="bar"><i style={{ width: `${occ}%`, background: STATUS[x.status] }} /></div></div>
        <div className="kvs">
          <div><Ruler size={16} /><span>{t("distance")}</span><b>{x.distance} {t("m")}</b></div>
          <div><Clock size={16} /><span>{t("eta")}</span><b>{x.eta} {t("min")} · {arriveClock}</b></div>
          <div>{l.kind === "building" ? <Building2 size={16} /> : <Trees size={16} />}<span>{t("type")}</span><b>{t(l.kind === "building" ? "building" : "surface")}</b></div>
          <div><Ticket size={16} /><span>{t("price")}</span><b>{subscribed ? t("included") : `${l.kind === "building" ? 5 : 3} ${t("perHour")}`}</b></div>
        </div>
        <button className="btn primary full lg" onClick={onStart}><Navigation size={18} />{t("startNav")}</button>
      </div>
    </div>
  );
}

/* ---------------- account ---------------- */

export function AccountScreen({ user, setCar, ticket, history, lang, setLang, onLogout, parkedAt, dark, setDark, onSubscribe }: {
  user: UserInfo; setCar: (c: CarInfo) => void; ticket: TicketInfo | null; history: HistoryItem[];
  lang: Lang; setLang: (l: Lang) => void; onLogout: () => void;
  parkedAt: { lot: LotId; spot: string } | null;
  dark: boolean; setDark: (v: boolean) => void; onSubscribe: (p: PlanId) => void;
}) {
  const t = useT();
  const [editing, setEditing] = useState(false);
  const [plans, setPlans] = useState(false);
  const curPlan = PLANS.find((p) => p.id === (user.plan ?? "m1"))!;
  const c = user.car;
  const [d, l] = c.plate.split(" ");
  return (
    <div className="page">
      <h1 className="pagetitle">{t("account")}</h1>
      <div className="profile">
        <div className="avatar">{user.loggedIn ? user.name.trim()[0] : <UserRound size={26} />}</div>
        <div>
          <b>{user.loggedIn ? user.name : t("guestUser")}</b>
          <span dir="ltr">{user.loggedIn ? `+966 ${user.phone}` : "—"}</span>
        </div>
      </div>

      <section className="acard">
        <div className="row between"><h3><CarIcon size={18} />{t("myCar")}</h3><button className="btn ghost sm" onClick={() => setEditing(true)}><Pencil size={14} />{t("edit")}</button></div>
        <div className="carrow">
          <PlatePic plate={c.plate} className="mini-plate" drawn />
          <div>
            <b>{c.make} {c.model}</b>
            <span>{c.color}</span>
            <span dir="ltr" className="plate-txt">{d} {l} · {arDigits(d ?? "")} {arLetters(l ?? "")}</span>
          </div>
        </div>
      </section>

      <section className="acard">
        <h3><BadgeCheck size={18} />{t("subscription")}</h3>
        <button className={`sub ${user.subscribed ? "ok" : "none"} subbtn`} onClick={() => setPlans(true)}>
          <span className="subtxt">
            {user.subscribed ? (
              <><b>{t(curPlan.name)} · {lang === "ar" ? "فعّال" : "active"}</b><span>{t(curPlan.ends)}</span></>
            ) : (
              <><b>{t("subNone")}</b><span className="sublink">{t("subView")}</span></>
            )}
          </span>
          <span className="subgo">{user.subscribed ? t("subManage") : ""}{lang === "ar" ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}</span>
        </button>
      </section>

      <section className="acard">
        <h3><Ticket size={18} />{t("currentTicket")}</h3>
        {ticket ? (
          <div className="ticketbox">
            <div><span>{t("ticket")}</span><b dir="ltr">{ticket.no}</b></div>
            <div><span>{t("entry")}</span><b>{ticket.time}</b></div>
            <div><span>{t("tabLots")}</span><b>{lotName(LOT_BY_ID[ticket.lot], lang)}</b></div>
          </div>
        ) : <div className="muted">{t("noTicket")}</div>}
        {parkedAt && <div className="parkedrow">{t("parkedAt")} <b>{lotName(LOT_BY_ID[parkedAt.lot], lang)} · <span dir="ltr">{parkedAt.spot}</span></b></div>}
      </section>

      <section className="acard">
        <h3><History size={18} />{t("history")}</h3>
        <div className="hist">
          {history.map((h, i) => (
            <div key={i}><ParkingSquare size={18} /><div><b>{lotName(LOT_BY_ID[h.lot], lang)}</b><span>{h.day} {lang === "ar" ? "نوفمبر" : "Nov"} · {clockText(h.start, lang)}{h.spot ? ` · ${h.spot}` : ""}</span></div><em>{h.dur ? `${Math.floor(h.dur / 60)} ${t("hours")} ${h.dur % 60} ${t("min")}` : lang === "ar" ? "الآن" : "Now"}</em></div>
          ))}
        </div>
      </section>

      <section className="acard settings">
        <div className="setrow"><Languages size={18} /><span>{t("language")}</span>
          <div className="seg"><button className={lang === "ar" ? "on" : ""} onClick={() => setLang("ar")}>العربية</button><button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>English</button></div>
        </div>
        <label className="setrow"><Moon size={18} /><span>{t("darkMode")}</span>
          <input type="checkbox" className="switch" checked={dark} onChange={(e) => setDark(e.target.checked)} aria-label={t("darkMode")} />
        </label>
        <button className="setrow danger" onClick={onLogout}><LogOut size={18} /><span>{t("logout")}</span></button>
      </section>
      <div className="muted center" style={{ padding: "4px 0 20px" }}>{t("prototype")}</div>

      {editing && <CarEditor car={c} onClose={() => setEditing(false)} onSave={(v) => { setCar(v); setEditing(false); }} />}
      {plans && <PlansSheet user={user} onClose={() => setPlans(false)} onSubscribe={onSubscribe} onLogin={onLogout} />}
    </div>
  );
}

function PlansSheet({ user, onClose, onSubscribe, onLogin }: { user: UserInfo; onClose: () => void; onSubscribe: (p: PlanId) => void; onLogin: () => void }) {
  const t = useT();
  const current = user.subscribed ? user.plan ?? "m1" : null;
  const [sel, setSel] = useState<PlanId>(current === "m6" || current === "y1" ? current : "m6");
  const [done, setDone] = useState<PlanId | null>(null);
  const p = PLANS.find((x) => x.id === sel)!;
  if (done) {
    const d = PLANS.find((x) => x.id === done)!;
    return (
      <div className="sheet-wrap center" onClick={onClose}>
        <div className="alertbox" onClick={(e) => e.stopPropagation()}>
          <div className="subok-ic"><CircleCheckBig size={34} /></div>
          <h3>{t("subDone")}</h3>
          <p>{t(d.name)} · {money(d.price)} {t("sar")}<br />{t(d.ends)}</p>
          <button className="btn primary full lg" onClick={onClose}>{t("done")}</button>
        </div>
      </div>
    );
  }
  return (
    <div className="sheet-wrap" onClick={onClose}>
      <div className="bsheet plansheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={t("subPlans")}>
        <div className="grab" />
        <div className="row between"><h2>{t("subPlans")}</h2><button type="button" className="iconbtn" onClick={onClose} aria-label="close"><X size={18} /></button></div>
        <div className="perks">
          <span className="muted">{t("subPick")}</span>
          {(["perkGate", "perkRec", "perkAll"] as const).map((k) => <div key={k}><Check size={15} />{t(k)}</div>)}
        </div>
        <div className="plans" role="radiogroup">
          {PLANS.map((x) => {
            const save = Math.round((1 - x.price / (MONTHLY * x.months)) * 100);
            return (
              <button key={x.id} role="radio" aria-checked={sel === x.id} className={`plan${sel === x.id ? " on" : ""}`} onClick={() => setSel(x.id)}>
                <span className="pradio" />
                <span className="pmain">
                  <b>{t(x.name)}{x.badge && <em className={x.badge}>{x.badge === "bestValue" && <Crown size={11} />}{t(x.badge)}</em>}</b>
                  <small>{x.months > 1 ? <>{money(Math.round(x.price / x.months))} {t("sar")} {t("perMonth")} · <i>{t("savePct")} {save}%</i></> : <>{t("perMonth")}</>}</small>
                  {current === x.id && <small className="pcur">{t("currentPlan")}</small>}
                </span>
                <span className="pprice"><b>{money(x.price)}</b><small>{t("sar")}</small></span>
              </button>
            );
          })}
        </div>
        {user.loggedIn ? (
          <button className="btn primary full lg" disabled={current === sel} onClick={() => { onSubscribe(sel); setDone(sel); }}>
            {current === sel ? t("currentPlan") : <>{t("subscribeFor")} {money(p.price)} {t("sar")}</>}
          </button>
        ) : (
          <button className="btn primary full lg" onClick={onLogin}>{t("loginToSub")}</button>
        )}
        <div className="muted center">{t("demoPay")}</div>
      </div>
    </div>
  );
}

function CarEditor({ car, onSave, onClose }: { car: CarInfo; onSave: (c: CarInfo) => void; onClose: () => void }) {
  const t = useT();
  const [d0, l0] = car.plate.split(" ");
  const [v, setV] = useState({ ...car, digits: d0 ?? "", letters: l0 ?? "" });
  const lettersOk = v.letters.length >= 1 && v.letters.split("").every((c) => PLATE_LETTERS.includes(c));
  const ok = /^\d{1,4}$/.test(v.digits) && lettersOk && v.make.trim() && v.model.trim();
  return (
    <div className="sheet-wrap" onClick={onClose}>
      <form className="bsheet" onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); if (ok) onSave({ make: v.make.trim(), model: v.model.trim(), color: v.color.trim(), plate: `${v.digits} ${v.letters}` }); }}>
        <div className="grab" />
        <div className="row between"><h2>{t("editCar")}</h2><button type="button" className="iconbtn" onClick={onClose} aria-label="close"><X size={18} /></button></div>
        <div className="form">
          <label>{t("make")}<input value={v.make} onChange={(e) => setV({ ...v, make: e.target.value })} /></label>
          <label>{t("model")}<input value={v.model} onChange={(e) => setV({ ...v, model: e.target.value })} /></label>
          <label>{t("color")}<input value={v.color} onChange={(e) => setV({ ...v, color: e.target.value })} /></label>
          <div className="row" style={{ gap: 10 }}>
            <label style={{ flex: 1 }}>{t("plateDigits")}<input dir="ltr" inputMode="numeric" value={v.digits} onChange={(e) => setV({ ...v, digits: e.target.value.replace(/\D/g, "").slice(0, 4) })} /></label>
            <label style={{ flex: 1 }}>{t("plateLetters")}<input dir="ltr" value={v.letters} onChange={(e) => setV({ ...v, letters: e.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 3) })} /></label>
          </div>
          {!lettersOk && v.letters && <div className="muted" dir="ltr">{PLATE_LETTERS.join(" ")}</div>}
          <PlatePic plate={`${v.digits || "0"} ${v.letters || "A"}`} className="edit-plate" drawn />
          <div className="muted">{t("savedLocally")}</div>
        </div>
        <div className="row" style={{ gap: 10 }}>
          <button type="button" className="btn ghost full lg" onClick={onClose}>{t("cancel")}</button>
          <button type="submit" className="btn primary full lg" disabled={!ok}>{t("save")}</button>
        </div>
      </form>
    </div>
  );
}

export const clock = clockText;
