import React from "react";
import { Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import { E, cl, pe, rnd } from "../lib/ease";
import type { EffectT } from "../types";

/* =====================================================================================================
 * Visual effects drawn in code (no stock files needed): Light Leak · Film Grain · Dust & Scratches · Vignette ·
 * Glitch (band displacement + RGB split, brightness-neutral). Plus `overlay` for files from the Effects folder.
 * ===================================================================================================== */

/* ---------- glitch ---------- */
export type GHit = [number, number, number]; // [start, end, strength]

export const glitchAt = (t: number, hits: GHit[]) => {
  let v = 0;
  for (const [a, b, k] of hits) {
    if (t < a || t > b) continue;
    const p = (t - a) / (b - a);
    const env = p < 0.25 ? p / 0.25 : Math.pow(1 - (p - 0.25) / 0.75, 1.4);
    const stutter = 0.55 + 0.45 * Math.abs(Math.sin(t * 73.3)) * (Math.sin(t * 191.7) > -0.3 ? 1 : 0.2);
    v = Math.max(v, k * env * stutter);
  }
  return v;
};

export const GlitchFX: React.FC<{ amt: number; seed: number; id: string; children: React.ReactNode }> = ({ amt, seed, id, children }) => {
  if (amt < 0.02) return <>{children}</>;
  const r = (k: number) => {
    const x = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  const bandF = 0.012 + r(1) * 0.03;
  const disp = 90 + 260 * amt * (0.5 + r(2));
  const split = 6 + 26 * amt;
  const jx = (r(3) - 0.5) * 34 * amt;
  const sk = (r(4) - 0.5) * 7 * amt;
  const table = Array.from({ length: 10 }, (_, i) => (r(10 + i) < 0.55 ? 0.5 : (0.5 + (r(30 + i) - 0.5) * 0.9).toFixed(3))).join(" ");
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id} x="-8%" y="0%" width="116%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency={`0.00005 ${bandF.toFixed(4)}`} numOctaves={1} seed={Math.floor(seed)} result="n" />
          <feComponentTransfer in="n" result="bands">
            <feFuncR type="discrete" tableValues={table} />
            <feFuncG type="linear" slope={0} intercept={0.5} />
          </feComponentTransfer>
          <feDisplacementMap in="SourceGraphic" in2="bands" scale={disp} xChannelSelector="R" yChannelSelector="G" result="d" />
          <feColorMatrix in="d" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
          <feOffset in="r" dx={split} dy={0} result="r2" />
          <feColorMatrix in="d" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
          <feColorMatrix in="d" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
          <feOffset in="b" dx={-split} dy={split * 0.15} result="b2" />
          <feComposite in="r2" in2="g" operator="arithmetic" k1={0} k2={1} k3={1} k4={0} result="rg" />
          <feComposite in="rg" in2="b2" operator="arithmetic" k1={0} k2={1} k3={1} k4={0} />
        </filter>
      </svg>
      <div style={{ position: "absolute", inset: 0, filter: `url(#${id})`, transform: `translateX(${jx.toFixed(1)}px) skewX(${sk.toFixed(2)}deg)` }}>{children}</div>
    </div>
  );
};

/* ---------- light leak ---------- */
export const LightLeak: React.FC<{ u: number; amount: number; width: number; height: number }> = ({ u, amount, width: w, height: h }) => {
  const env = Math.sin(Math.PI * cl(u)) * amount;
  if (env <= 0.01) return null;
  return (
    <div style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity: env, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: (-0.7 + 1.6 * u) * w - w * 0.4, top: -h * 0.15, width: w * 1.2, height: h * 0.9, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,150,60,.95), rgba(255,90,60,.45) 45%, rgba(255,60,80,0) 100%)", filter: "blur(30px)" }} />
      <div style={{ position: "absolute", left: (1.1 - 1.3 * u) * w - w * 0.3, top: h * 0.35, width: w * 0.9, height: h * 0.7, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,226,140,.9), rgba(255,180,90,0))", filter: "blur(40px)" }} />
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(${110 + 40 * u}deg, rgba(255,120,40,0) 30%, rgba(255,170,80,.35) 50%, rgba(255,120,40,0) 70%)` }} />
    </div>
  );
};

/* ---------- film grain ---------- */
export const Grain: React.FC<{ frame: number; amount: number; width: number; height: number; id: string }> = ({ frame, amount, width: w, height: h, id }) => (
  <>
    <svg width={w} height={h} style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: Math.min(1, amount * 1.6), pointerEvents: "none" }}>
      <filter id={id}>
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 97} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={w} height={h} filter={`url(#${id})`} />
    </svg>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(closest-side, rgba(0,0,0,0) 60%, rgba(0,0,0,.4) 100%)", opacity: amount, pointerEvents: "none" }} />
  </>
);

/* ---------- dust & scratches ---------- */
export const Dust: React.FC<{ t: number; frame: number; amount: number; width: number; height: number }> = ({ t, frame: f, amount, width: w, height: h }) => (
  <div style={{ position: "absolute", inset: 0, opacity: amount, pointerEvents: "none" }}>
    {Array.from({ length: 22 }).map((_, i) => {
      const s = 3 + rnd(i + f, 9) * 9;
      return <div key={i} style={{ position: "absolute", left: rnd(f * 13 + i, 4) * w, top: rnd(f * 17 + i, 6) * h, width: s, height: s * (0.5 + rnd(i, 3)), borderRadius: "50%", background: i % 3 ? "rgba(20,15,10,.65)" : "rgba(255,250,235,.75)" }} />;
    })}
    {[0, 1].map((i) => (
      <div key={i} style={{ position: "absolute", left: rnd(Math.floor(t * 4) + i * 7, 5) * w, top: 0, width: 2, height: h, background: "rgba(255,250,235,.45)" }} />
    ))}
  </div>
);

/** the decorative effects of one moment, drawn on top of the picture (below titles/captions) */
export const EffectsLayer: React.FC<{ t: number; frame: number; fps: number; effects: EffectT[]; width: number; height: number }> = ({ t, frame, fps, effects, width, height }) => (
  <>
    {effects.map((e, i) => {
      const inside = t >= e.at && t < e.at + e.dur;
      const amt = e.amount ?? 1;
      if (e.type === "overlay" && e.src) {
        const isImg = /\.(png|jpe?g|webp)$/i.test(e.src);
        const fade = pe(t, e.at, e.at + 0.15) * (1 - pe(t, e.at + e.dur - 0.2, e.at + e.dur));
        return (
          <Sequence key={i} from={Math.round(e.at * fps)} durationInFrames={Math.max(1, Math.round(e.dur * fps))} layout="none">
            <div style={{ position: "absolute", inset: 0, mixBlendMode: (e.blend ?? "screen") as React.CSSProperties["mixBlendMode"], opacity: amt * fade, pointerEvents: "none" }}>
              {isImg ? <Img src={staticFile(e.src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <OffthreadVideo src={staticFile(e.src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
            </div>
          </Sequence>
        );
      }
      if (!inside) return null;
      const u = (t - e.at) / e.dur;
      if (e.type === "leak") return <LightLeak key={i} u={u} amount={amt} width={width} height={height} />;
      if (e.type === "grain") return <Grain key={i} frame={frame} amount={amt * 0.6} width={width} height={height} id={`grain${i}`} />;
      if (e.type === "dust") return <Dust key={i} t={t} frame={frame} amount={amt} width={width} height={height} />;
      if (e.type === "vignette") return <div key={i} style={{ position: "absolute", inset: 0, background: "radial-gradient(closest-side, rgba(0,0,0,0) 55%, rgba(0,0,0,.75) 100%)", opacity: amt * E.soft(Math.min(1, u * 6)) }} />;
      return null;
    })}
  </>
);
