import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { loadPrefs, savePrefs } from "../simulation/store";

export type SiteLang = "en" | "ar";
const Ctx = createContext<{ lang: SiteLang; setLang: (l: SiteLang) => void }>({ lang: "en", setLang: () => {} });

export function SiteLangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangS] = useState<SiteLang>(() => (loadPrefs().lang === "ar" ? "ar" : "en"));
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  const setLang = (l: SiteLang) => { setLangS(l); savePrefs({ lang: l }); };
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}

export const useSiteLang = () => useContext(Ctx);

/** Pick the English or Arabic text. */
export function useL() {
  const { lang } = useContext(Ctx);
  return (en: string, ar: string) => (lang === "ar" ? ar : en);
}

export const fmt = (n: number, lang: SiteLang, digits = 0) =>
  n.toLocaleString(lang === "ar" ? "en-US" : "en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
