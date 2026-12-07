import { useEffect, useState } from "react";
import { Share, PlusSquare, X } from "lucide-react";
import MobileApp from "../../mobile/MobileApp";
import { useSiteLang } from "../../i18n/site";

const KEY = "sp-install-hint";
const isStandalone = () =>
  window.matchMedia?.("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;

/** The phone app alone, filling the screen. Opened from the QR code or the home-screen icon. */
export default function StandaloneApp() {
  const { lang } = useSiteLang();
  const [hint, setHint] = useState(false);
  useEffect(() => {
    const prev = document.body.style.background;
    document.body.style.background = "#f3f5f8";
    const meta = document.querySelector('meta[name="theme-color"]');
    const prevTheme = meta?.getAttribute("content");
    meta?.setAttribute("content", "#ffffff");
    let seen = false;
    try { seen = localStorage.getItem(KEY) === "1"; } catch { /* ignore */ }
    if (!isStandalone() && !seen && window.innerWidth < 768) setHint(true);
    return () => { document.body.style.background = prev; if (prevTheme) meta?.setAttribute("content", prevTheme); };
  }, []);
  const close = () => { setHint(false); try { localStorage.setItem(KEY, "1"); } catch { /* ignore */ } };
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const ar = lang === "ar";
  return (
    <div style={{ position: "fixed", inset: 0, height: "100dvh", background: "#f3f5f8" }}>
      <MobileApp initialLang={lang} standalone />
      {hint && (
        <div dir={ar ? "rtl" : "ltr"} style={{ top: "calc(env(safe-area-inset-top, 0px) + 10px)" }} className="fixed left-3 right-3 z-[200] rounded-2xl bg-[#12306b] text-white p-4 shadow-2xl flex gap-3 items-start">
          <PlusSquare size={22} className="shrink-0 mt-0.5" />
          <div className="text-sm leading-relaxed flex-1">
            <b className="block">{ar ? "أضفه للشاشة الرئيسية" : "Add it to your home screen"}</b>
            {ios ? (
              <span>{ar ? "اضغط زر المشاركة " : "Tap Share "}<Share size={14} className="inline -mt-1" />{ar ? " ثم «إضافة إلى الشاشة الرئيسية»." : " then “Add to Home Screen”."}</span>
            ) : (
              <span>{ar ? "من قائمة المتصفح ⋮ اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»." : "From the browser menu ⋮ choose “Install app” or “Add to Home screen”."}</span>
            )}
          </div>
          <button onClick={close} aria-label="Close" className="shrink-0 w-8 h-8 grid place-items-center rounded-lg bg-white/10"><X size={16} /></button>
        </div>
      )}
    </div>
  );
}
