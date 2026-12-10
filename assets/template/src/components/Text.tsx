import React from "react";
import { E, pe, rgba, shade } from "../lib/ease";
import { unitsOf, weightOf } from "../lib/text";
import type { Brand, CaptionsT, TitleT, Word } from "../types";

/* =====================================================================================================
 * Titles (the headline in the top band) and captions (what is being said).
 * Weights follow importance (filler 300 · content 400 · Latin names 500 · key word 700). The key word takes the
 * accent colour with a thin depth and a soft glow — no box, outline or highlighter behind words, no typewriter.
 * Every line sits inside <Fit>: measured and scaled down so it never comes closer than SAFE_X to the frame edge.
 * ===================================================================================================== */

export const SAFE_X = 90;

export const Fit: React.FC<{ width: number; children: React.ReactNode }> = ({ width, children }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [k, setK] = React.useState(1);
  const maxW = width - 2 * SAFE_X;
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.scrollWidth;
    const nk = w > maxW ? maxW / w : 1;
    if (Math.abs(nk - k) > 0.002) setK(nk);
  });
  return (
    <div style={{ display: "flex", justifyContent: "center", width: "100%" }}>
      <div ref={ref} style={{ display: "inline-flex", transform: `scale(${k})`, transformOrigin: "50% 60%" }}>
        {children}
      </div>
    </div>
  );
};

const depth = (b: Brand, light: boolean, g: number) => {
  const d1 = shade(b.accent, -0.15);
  const d2 = shade(b.accent, -0.4);
  const d3 = light ? b.ink : shade(b.accent, -0.7);
  return `0 1px 0 ${d1}, 0 2px 0 ${d2}, 0 3px 0 ${d3}, 0 10px 22px rgba(0,0,0,${light ? 0.22 : 0.6}), 0 0 ${(28 * g).toFixed(0)}px ${rgba(b.accent, 0.4 * g)}`;
};
const plain = (light: boolean) => (light ? "0 6px 16px rgba(0,0,0,.14)" : "0 2px 2px rgba(0,0,0,.35), 0 8px 22px rgba(0,0,0,.55)");

/** one row of words revealed one by one (rise + un-blur, Bezier) */
const Row: React.FC<{ t: number; words: Word[]; size: number; brand: Brand; font: string; light: boolean; width: number }> = ({ t, words, size, brand, font, light, width }) => {
  const us = unitsOf(words);
  return (
    <Fit width={width}>
      <div style={{ display: "flex", alignItems: "baseline", direction: "rtl", gap: size * 0.26, fontFamily: font, fontSize: size, lineHeight: 1.3, whiteSpace: "nowrap" }}>
        {us.map((u, i) => {
          const at = u.src.at;
          const p = pe(t, at - 0.06, at + 0.36, E.snap);
          const g = u.key ? pe(t, at + 0.05, at + 0.5) * (0.85 + 0.15 * Math.sin(t * 5.2)) : 0;
          const strike = u.src.strike;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                position: "relative",
                fontSize: u.key ? size * 1.08 : size,
                fontWeight: weightOf(u.text, u.key),
                color: u.key ? brand.accent : light ? brand.ink : brand.text,
                textShadow: u.key ? depth(brand, light, g) : plain(light),
                opacity: Math.min(1, p * 1.6),
                transform: `translateY(${(1 - p) * 34}px) scale(${0.94 + 0.06 * p})`,
                filter: p < 0.98 ? `blur(${((1 - p) * 12).toFixed(2)}px)` : undefined,
                direction: u.latin ? "ltr" : "rtl",
                unicodeBidi: "isolate",
              }}
            >
              {u.text}
              {strike !== undefined && t > strike && (
                <svg viewBox="0 0 100 40" preserveAspectRatio="none" style={{ position: "absolute", left: "-10%", top: "20%", width: "120%", height: "60%", overflow: "visible" }}>
                  <path d="M 2 30 C 30 24 64 16 98 8" stroke="#E5533D" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pe(t, strike, strike + 0.24)} style={{ strokeWidth: size * 0.09 }} vectorEffect="non-scaling-stroke" />
                </svg>
              )}
            </span>
          );
        })}
      </div>
    </Fit>
  );
};

/** a headline: rows stacked from y; leaves upward with blur at `until` */
export const Title: React.FC<{ t: number; title: TitleT; brand: Brand; font: string; width: number }> = ({ t, title, brand, font, width }) => {
  const first = Math.min(...title.rows.map((r) => (r.length ? r[0].at : title.at)));
  const q = pe(t, title.until, title.until + 0.26, E.exit);
  if (q >= 1 || t < Math.min(first, title.at) - 0.1) return null;
  const sizes = title.sizes ?? [64, 96];
  let top = 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: title.y ?? 150, transform: `translateY(${-q * 60}px)`, opacity: 1 - q, filter: q > 0.02 ? `blur(${(q * 14).toFixed(1)}px)` : undefined }}>
      {title.rows.map((r, i) => {
        const s = sizes[i] ?? sizes[sizes.length - 1];
        const el = (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top }}>
            <Row t={t} words={r} size={s} brand={brand} font={font} light={title.theme === "light"} width={width} />
          </div>
        );
        top += s * 1.3 + 14;
        return el;
      })}
    </div>
  );
};

/** captions: the current breath chunk; the spoken word solid, upcoming words waiting at 35 % */
export const Captions: React.FC<{ t: number; cap: CaptionsT; brand: Brand; font: string; width: number }> = ({ t, cap, brand, font, width }) => {
  const lead = cap.lead ?? 0.08;
  const size = cap.size ?? 56;
  const light = cap.theme === "light";
  const chunks = cap.chunks;
  let idx = -1;
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i].words;
    if (!c.length) continue;
    const start = c[0].t0 - lead;
    const nextStart = i + 1 < chunks.length && chunks[i + 1].words.length ? chunks[i + 1].words[0].t0 - lead : Infinity;
    const end = Math.min(nextStart, c[c.length - 1].t1 + 0.4);
    if (t >= start && t < end) {
      idx = i;
      break;
    }
  }
  if (idx < 0) return null;
  const ws = chunks[idx].words;
  const enter = pe(t, ws[0].t0 - lead, ws[0].t0 - lead + 0.22, E.snap);
  const us = unitsOf(ws);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: cap.y ?? 1460, opacity: enter, transform: `translateY(${(1 - enter) * 18}px)` }}>
      <Fit width={width}>
        <div style={{ display: "flex", alignItems: "baseline", direction: "rtl", gap: size * 0.24, fontFamily: font, fontSize: size, lineHeight: 1.35, whiteSpace: "nowrap" }}>
          {us.map((u, i) => {
            const spoken = t >= u.src.t0 - lead;
            const g = u.key && spoken ? pe(t, u.src.t0 - lead, u.src.t0 + 0.3) : 0;
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  fontWeight: weightOf(u.text, u.key),
                  color: u.key && spoken ? brand.accent : light ? brand.ink : brand.text,
                  opacity: spoken ? 1 : 0.35,
                  textShadow: u.key && spoken ? depth(brand, light, g) : plain(light),
                  transform: `scale(${u.key && spoken ? 1 + 0.06 * g : 1})`,
                  direction: u.latin ? "ltr" : "rtl",
                  unicodeBidi: "isolate",
                }}
              >
                {u.text}
              </span>
            );
          })}
        </div>
      </Fit>
    </div>
  );
};
