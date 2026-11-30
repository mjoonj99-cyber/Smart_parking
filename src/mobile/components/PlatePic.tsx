import { PLATE_READS } from "../../data/plates";
import { arDigits, arLetters } from "../i18n";

/** A real test-set photo when we have one for this plate, otherwise a drawn Saudi-style plate. */
export function PlatePic({ plate, photo, className, drawn }: { plate: string; photo?: string; className?: string; drawn?: boolean }) {
  const real = drawn ? undefined : photo ?? Object.values(PLATE_READS).find((p) => p.truth === plate)?.image;
  if (real) return <img className={className} src={real} alt={plate} />;
  const [digits = "", letters = ""] = plate.split(" ");
  return (
    <svg className={className} viewBox="0 0 320 150" role="img" aria-label={plate}>
      <rect x="2" y="2" width="316" height="146" rx="12" fill="#fff" stroke="#1d2430" strokeWidth="4" />
      <line x1="2" y1="75" x2="276" y2="75" stroke="#1d2430" strokeWidth="3" />
      <line x1="150" y1="2" x2="150" y2="148" stroke="#1d2430" strokeWidth="3" />
      <rect x="276" y="2" width="42" height="146" rx="0" fill="#eef2f6" stroke="#1d2430" strokeWidth="3" />
      <text x="297" y="70" fontSize="15" fontWeight="800" textAnchor="middle" fill="#1d2430">K</text>
      <text x="297" y="92" fontSize="15" fontWeight="800" textAnchor="middle" fill="#1d2430">S</text>
      <text x="297" y="114" fontSize="15" fontWeight="800" textAnchor="middle" fill="#1d2430">A</text>
      {arDigits(digits).split("").map((c, i, arr) => (
        <text key={`d${i}`} x={76 + (i - (arr.length - 1) / 2) * 30} y="56" fontSize="38" fontWeight="700" textAnchor="middle" fill="#1d2430" style={{ fontFamily: "IBM Plex Sans Arabic, sans-serif" }}>{c}</text>
      ))}
      {letters.split("").map((c, i, arr) => (
        <text key={`l${i}`} x={213 + (i - (arr.length - 1) / 2) * 34} y="56" fontSize="34" fontWeight="700" textAnchor="middle" fill="#1d2430" style={{ fontFamily: "IBM Plex Sans Arabic, sans-serif" }}>{arLetters(c)}</text>
      ))}
      <text x="76" y="128" fontSize="44" fontWeight="700" textAnchor="middle" fill="#1d2430" letterSpacing="4">{digits}</text>
      <text x="213" y="128" fontSize="42" fontWeight="700" textAnchor="middle" fill="#1d2430" letterSpacing="6">{letters}</text>
    </svg>
  );
}
