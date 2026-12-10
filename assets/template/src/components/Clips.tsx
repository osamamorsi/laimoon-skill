import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import { CUSTOM } from "../custom";
import { E, cl, lerp, pe, rnd, shade, zoom } from "../lib/ease";
import type { Brand, ClipT, Transition, TransitionType } from "../types";
import { LightLeak } from "./Effects";

/* =====================================================================================================
 * Clips + transitions. A transition belongs to the incoming clip (`in`). For an overlapping transition of length d
 * the outgoing clip keeps playing d seconds past the incoming clip's start. All motion is Bezier-eased.
 *   cut · whip · slide · zoom · glitch (hard cut + global glitch) · wipe (brand disc) · iris · ink · paper · leak
 * ===================================================================================================== */

export const DEF_D: Record<TransitionType, number> = { cut: 0, whip: 0.32, slide: 0.45, zoom: 0.4, glitch: 0.2, wipe: 0.62, iris: 0.55, ink: 0.9, paper: 0.7, leak: 0.6 };
export const overlapOf = (tr?: Transition) => (!tr || tr.type === "cut" || tr.type === "glitch" ? 0 : tr.d ?? DEF_D[tr.type]);

type Look = { transform?: string; opacity?: number; clipPath?: string; blur?: [number, number]; cssBlur?: number };

const axis = (dir: Transition["dir"]) => {
  switch (dir) {
    case "right":
      return [1, 0];
    case "up":
      return [0, -1];
    case "down":
      return [0, 1];
    default:
      return [-1, 0]; // "left": content travels right → left (Arabic reading order)
  }
};

/** radius that covers the whole frame from a focus point */
const coverR = (W: number, H: number, f: [number, number]) => Math.max(...[[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => Math.hypot(x - f[0] * W, y - f[1] * H)));

/** organic ink blob(s) as an SVG path for clip-path */
const blob = (cx: number, cy: number, r: number, seed: number, t: number) => {
  let d = "";
  const N = 144;
  for (let i = 0; i <= N; i++) {
    const th = (2 * Math.PI * i) / N;
    const rr = r * (1 + 0.13 * Math.sin(5 * th + seed) + 0.08 * Math.sin(9 * th + seed * 2.1 + t * 2) + 0.035 * Math.sin(17 * th + seed * 3.7));
    d += `${i ? "L" : "M"}${(cx + rr * Math.cos(th)).toFixed(1)} ${(cy + rr * Math.sin(th)).toFixed(1)} `;
  }
  return d + "Z ";
};
const inkPath = (p: number, W: number, H: number, fx: number, fy: number, seed: number, t: number) => {
  const R = coverR(W, H, [fx, fy]) / 0.74; // the wobble shrinks the blob to 74 % at worst → still covers at p = 1
  return (
    blob(fx * W, fy * H, R * p, seed, t) +
    blob(0.82 * W, 0.22 * H, R * 0.42 * pe(p, 0.1, 0.8), seed + 2, t) +
    blob(0.18 * W, 0.8 * H, R * 0.38 * pe(p, 0.18, 0.9), seed + 5, t)
  );
};
const tornEdge = (x: number, H: number, seed: number) => {
  const N = 26;
  return Array.from({ length: N + 1 }, (_, k) => [x + (k % 2 ? 14 : 0) + rnd(k, seed) * 18, (k / N) * H] as const);
};

const inLook = (tr: Transition | undefined, p: number, W: number, H: number, focus: [number, number], t: number, seed: number): Look => {
  if (!tr || p >= 1) return {};
  const [ax, ay] = axis(tr.dir);
  switch (tr.type) {
    case "whip": {
      const e = E.whip(p);
      const b = 46 * Math.sin(Math.PI * p);
      return { transform: `translate(${-ax * (1 - e) * W}px, ${-ay * (1 - e) * H}px)`, blur: [Math.abs(ax) * b, Math.abs(ay) * b] };
    }
    case "slide": {
      const e = E.heavy(p);
      return { transform: `translate(${-ax * (1 - e) * W}px, ${-ay * (1 - e) * H}px)` };
    }
    case "zoom": {
      if (p < 0.5) return { opacity: 0 };
      const e = E.snap((p - 0.5) / 0.5);
      return { transform: `scale(${lerp(1.8, 1, e)})`, cssBlur: 22 * (1 - e) };
    }
    case "iris": {
      const r = coverR(W, H, focus) * E.heavy(p);
      return { clipPath: `circle(${r.toFixed(1)}px at ${focus[0] * 100}% ${focus[1] * 100}%)` };
    }
    case "wipe": {
      const R = W * 0.3;
      const cx = lerp(W + R, -R, E.soft(p));
      return { clipPath: `polygon(${cx}px 0, ${W}px 0, ${W}px ${H}px, ${cx}px ${H}px)` };
    }
    case "ink": {
      const p2 = E.soft(cl((p - 0.35) / 0.65));
      return p2 <= 0 ? { opacity: 0 } : { clipPath: `path("${inkPath(p2, W, H, focus[0], focus[1], seed + 1, t)}")` };
    }
    case "paper": {
      const x = lerp(W + 80, -140, E.light(p));
      const pts = tornEdge(x, H, seed);
      return { clipPath: `polygon(${W}px 0px, ${pts.map(([a, b]) => `${a.toFixed(1)}px ${b.toFixed(1)}px`).join(", ")}, ${W}px ${H}px)` };
    }
    case "leak":
      return { opacity: pe(p, 0.3, 0.7, E.soft) };
    default:
      return {};
  }
};

const outLook = (tr: Transition | undefined, p: number, W: number, H: number): Look => {
  if (!tr || p <= 0) return {};
  const [ax, ay] = axis(tr.dir);
  switch (tr.type) {
    case "whip": {
      const e = E.whip(p);
      const b = 46 * Math.sin(Math.PI * p);
      return { transform: `translate(${ax * e * W}px, ${ay * e * H}px)`, blur: [Math.abs(ax) * b, Math.abs(ay) * b] };
    }
    case "slide": {
      const e = E.heavy(p);
      return { transform: `translate(${ax * e * W}px, ${ay * e * H}px)` };
    }
    case "zoom": {
      if (p >= 0.5) return { opacity: 0 };
      const e = E.exit(p / 0.5);
      return { transform: `scale(${zoom(1, 2.2, e)})`, cssBlur: 24 * e };
    }
    default:
      return {};
  }
};

const styleOf = (l: Look, id: string): React.CSSProperties => ({
  position: "absolute",
  inset: 0,
  transform: l.transform,
  opacity: l.opacity,
  clipPath: l.clipPath,
  filter: l.blur && (l.blur[0] > 0.3 || l.blur[1] > 0.3) ? `url(#${id})` : l.cssBlur && l.cssBlur > 0.3 ? `blur(${l.cssBlur.toFixed(1)}px)` : undefined,
});

/** the brand disc that sweeps across in the `wipe` transition (accent colour, citrus-slice segments or the logo) */
export const BrandDisc: React.FC<{ r: number; rot: number; brand: Brand }> = ({ r, rot, brand }) => (
  <div style={{ position: "absolute", left: -r, top: -r, width: 2 * r, height: 2 * r, transform: `rotate(${rot}deg)`, filter: "drop-shadow(0 18px 30px rgba(0,0,0,.35))" }}>
    <svg width={2 * r} height={2 * r} viewBox="-100 -100 200 200">
      <circle r={100} fill={shade(brand.accent, -0.12)} />
      <circle r={92} fill={brand.paper} />
      <circle r={86} fill={brand.accent} />
      {!brand.logo &&
        Array.from({ length: 10 }).map((_, i) => {
          const a0 = (i / 10) * Math.PI * 2;
          const a1 = ((i + 1) / 10) * Math.PI * 2;
          const g = 0.07;
          const P = (a: number, rr: number) => `${(Math.cos(a) * rr).toFixed(2)} ${(Math.sin(a) * rr).toFixed(2)}`;
          return <path key={i} d={`M ${P(a0 + g, 14)} L ${P(a0 + g, 78)} A 78 78 0 0 1 ${P(a1 - g, 78)} L ${P(a1 - g, 14)} Z`} fill={shade(brand.accent, 0.35)} opacity={0.85} />;
        })}
      {!brand.logo && <circle r={12} fill={brand.paper} />}
    </svg>
    {brand.logo && <Img src={staticFile(brand.logo)} style={{ position: "absolute", left: "22%", top: "22%", width: "56%", height: "56%", objectFit: "contain" }} />}
  </div>
);

/** media of one clip with its camera move */
const Media: React.FC<{ clip: ClipT; t: number; total: number; fps: number; brand: Brand; W: number; H: number }> = ({ clip, t, total, fps, brand, W, H }) => {
  const mv = clip.move ?? { type: "none" };
  const amt = mv.amount ?? 0.08;
  const f = mv.focus ?? [0.5, 0.5];
  const m = pe(t, clip.at, clip.at + total, E.drift);
  let s = 1;
  let tx = 0;
  if (mv.type === "push") s = zoom(1, 1 + amt, m);
  else if (mv.type === "pull") s = zoom(1 + amt, 1, m);
  else if (mv.type === "drift") {
    s = 1 + amt * 0.6;
    tx = (m - 0.5) * amt * W * 0.6;
  } else if (mv.type === "pan") {
    s = 1 + amt;
    tx = (mv.dir === "right" ? 1 : -1) * (m - 0.5) * amt * W;
  }
  const fit = clip.fit ?? "cover";
  const style: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: fit, objectPosition: `${f[0] * 100}% ${f[1] * 100}%` };
  let el: React.ReactNode = null;
  if (clip.kind === "video" && clip.src) {
    el = <OffthreadVideo src={staticFile(clip.src)} trimBefore={Math.round((clip.from ?? 0) * fps)} volume={clip.volume ?? 0} muted={!clip.volume} style={style} />;
  } else if (clip.kind === "image" && clip.src) {
    el = <Img src={staticFile(clip.src)} style={style} />;
  } else if (clip.kind === "custom" && clip.name && CUSTOM[clip.name]) {
    const C = CUSTOM[clip.name];
    el = (
      <>
        <AbsoluteFill style={{ background: clip.color ?? brand.bg }} />
        <C t={t} at={clip.at} until={clip.at + total} brand={brand} width={W} height={H} {...(clip.props ?? {})} />
      </>
    );
  } else {
    el = <AbsoluteFill style={{ background: clip.color ?? brand.bg }} />;
  }
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: fit === "contain" ? brand.bg : undefined }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${tx}px) scale(${s})`, transformOrigin: `${f[0] * 100}% ${f[1] * 100}%` }}>{el}</div>
    </div>
  );
};

export const ClipsLayer: React.FC<{ t: number; fps: number; clips: ClipT[]; brand: Brand; W: number; H: number }> = ({ t, fps, clips, brand, W, H }) => (
  <>
    {clips.map((clip, i) => {
      const next = clips[i + 1];
      const dIn = overlapOf(clip.in);
      const dOut = next ? overlapOf(next.in) : 0;
      const end = next ? Math.max(clip.at + clip.dur, next.at + dOut) : clip.at + clip.dur;
      const total = end - clip.at;
      const pin = dIn > 0 ? cl((t - clip.at) / dIn) : 1;
      const pout = next && dOut > 0 ? cl((t - next.at) / dOut) : 0;
      const focus = clip.move?.focus ?? [0.5, 0.5];
      const li = inLook(clip.in, pin, W, H, focus, t, i * 3 + 1);
      const lo = outLook(next?.in, pout, W, H);
      const idIn = `tin${i}`;
      const idOut = `tout${i}`;
      const tr = clip.in?.type;
      const active = pin < 1 && dIn > 0;
      return (
        <Sequence key={i} from={Math.round(clip.at * fps)} durationInFrames={Math.max(1, Math.round(total * fps))} name={`clip ${i + 1} ${clip.kind}${clip.name ? " " + clip.name : ""}`}>
          <svg width={0} height={0} style={{ position: "absolute" }}>
            <filter id={idIn} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation={`${(li.blur?.[0] ?? 0).toFixed(1)} ${(li.blur?.[1] ?? 0).toFixed(1)}`} />
            </filter>
            <filter id={idOut} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation={`${(lo.blur?.[0] ?? 0).toFixed(1)} ${(lo.blur?.[1] ?? 0).toFixed(1)}`} />
            </filter>
          </svg>
          {/* ink: the ink colour blooms first, the new shot grows out of it */}
          {tr === "ink" && active && (
            <div style={{ position: "absolute", inset: 0, background: brand.ink, clipPath: `path("${inkPath(E.soft(cl(pin / 0.7)), W, H, focus[0], focus[1], i * 3, t)}")` }} />
          )}
          <div style={styleOf(lo, idOut)}>
            <div style={styleOf(li, idIn)}>
              <Media clip={clip} t={t} total={total} fps={fps} brand={brand} W={W} H={H} />
            </div>
          </div>
          {/* paper: the torn sheet riding the edge */}
          {tr === "paper" && active && (() => {
            const x = lerp(W + 80, -140, E.light(pin));
            const a = tornEdge(x, H, i * 3 + 1);
            const b = tornEdge(x - 64, H, i * 3 + 7);
            const poly = [...b, ...a.slice().reverse()].map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
            return (
              <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(-8px 0 10px rgba(0,0,0,.35))" }}>
                <polygon points={poly} fill={brand.paper} />
              </svg>
            );
          })()}
          {tr === "wipe" && active && (
            <div style={{ position: "absolute", left: lerp(W + W * 0.3, -W * 0.3, E.soft(pin)), top: H / 2, width: 0, height: 0 }}>
              <BrandDisc r={W * 0.3} rot={-pin * 150} brand={brand} />
            </div>
          )}
          {tr === "iris" && active && (
            <div style={{ position: "absolute", left: focus[0] * W, top: focus[1] * H, width: 0, height: 0 }}>
              {(() => {
                const r = coverR(W, H, focus) * E.heavy(pin);
                return <div style={{ position: "absolute", left: -r, top: -r, width: 2 * r, height: 2 * r, borderRadius: "50%", border: `6px solid ${brand.accent}`, opacity: 1 - pin }} />;
              })()}
            </div>
          )}
          {tr === "leak" && active && <LightLeak u={pin} amount={1} width={W} height={H} />}
        </Sequence>
      );
    })}
  </>
);
