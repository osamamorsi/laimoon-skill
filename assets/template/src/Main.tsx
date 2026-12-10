import { CameraMotionBlur } from "@remotion/motion-blur";
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ClipsLayer } from "./components/Clips";
import { EffectsLayer, GlitchFX, glitchAt, type GHit } from "./components/Effects";
import { Object3D } from "./components/Object3D";
import { SoundLayer } from "./components/Sound";
import { Captions, Title } from "./components/Text";
import { CUSTOM } from "./custom";
import { E, pe, shake } from "./lib/ease";
import { setupFonts } from "./lib/fonts";
import plan0 from "./plan.json";
import sfx0 from "./sfx.json";
import type { Plan, SfxT } from "./types";

/* =====================================================================================================
 * The whole video, drawn from plan.json (+ sfx.json from scripts/sfx_pick.py).
 * Layers, bottom → top: clips (with transitions) · 3D objects · visual effects   ← the "picture" (glitch/shake/punch)
 *                       · custom overlays · titles · captions · sound.
 * ===================================================================================================== */

export const plan = plan0 as unknown as Plan;
const extraSfx = sfx0 as unknown as SfxT[];
const FONT = setupFonts(plan.brand.font);

export type MainProps = { fps: number; blur: boolean; samples: number };

export const Main: React.FC<MainProps> = ({ blur, samples }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const effects = plan.effects ?? [];

  const hits: GHit[] = [
    ...effects.filter((e) => e.type === "glitch").map((e): GHit => [e.at, e.at + e.dur, e.amount ?? 0.7]),
    ...plan.clips.filter((c) => c.in?.type === "glitch").map((c): GHit => [c.at - 0.07, c.at + (c.in?.d ?? 0.2) - 0.07, 0.75]),
  ];
  const g = glitchAt(t, hits);

  let px = 0;
  let py = 0;
  let rot = 0;
  let sc = 1;
  for (const e of effects) {
    if (e.type === "shake") {
      const [x, y, r] = shake(t, e.at, e.amount ?? 10, e.dur);
      px += x;
      py += y;
      rot += r;
    } else if (e.type === "punch") {
      const p = pe(t, e.at, e.at + 0.12, E.snap) * (1 - pe(t, e.at + 0.12, e.at + e.dur, E.soft));
      sc *= 1 + (e.amount ?? 0.06) * p;
    }
  }

  const picture = (
    <AbsoluteFill style={{ background: plan.brand.bg, transform: `translate(${px.toFixed(2)}px, ${py.toFixed(2)}px) rotate(${rot.toFixed(3)}deg) scale(${sc.toFixed(4)})` }}>
      <ClipsLayer t={t} fps={fps} clips={plan.clips} brand={plan.brand} W={W} H={H} />
      {(plan.objects3d ?? []).map((o, i) => (
        <Object3D key={i} t={t} o={o} brand={plan.brand} />
      ))}
      <EffectsLayer t={t} frame={frame} fps={fps} effects={effects} width={W} height={H} />
    </AbsoluteFill>
  );

  const content = (
    <AbsoluteFill style={{ fontFamily: FONT, background: plan.brand.bg, overflow: "hidden" }}>
      <GlitchFX amt={g} seed={Math.floor(t * 12)} id="glitch">
        {picture}
      </GlitchFX>
      {(plan.overlays ?? []).map((o, i) => {
        const C = CUSTOM[o.name];
        if (!C || t < o.at || t > o.until) return null;
        return <C key={i} t={t} at={o.at} until={o.until} brand={plan.brand} width={W} height={H} font={FONT} {...(o.props ?? {})} />;
      })}
      {(plan.titles ?? []).map((ti, i) => (
        <Title key={i} t={t} title={ti} brand={plan.brand} font={FONT} width={W} />
      ))}
      {plan.captions && <Captions t={t} cap={plan.captions} brand={plan.brand} font={FONT} width={W} />}
    </AbsoluteFill>
  );

  return (
    <>
      {blur ? (
        <CameraMotionBlur samples={samples} shutterAngle={180}>
          {content}
        </CameraMotionBlur>
      ) : (
        content
      )}
      <SoundLayer plan={plan} extraSfx={extraSfx} fps={fps} duration={durationInFrames / fps} />
    </>
  );
};
