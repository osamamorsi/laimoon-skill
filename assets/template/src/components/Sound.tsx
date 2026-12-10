import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { cl } from "../lib/ease";
import type { Plan, SfxT } from "../types";

/* =====================================================================================================
 * Voice, music (ducked under speech using the caption word timings) and the sound effects.
 * Every effect: [at, src, volume, max length]; all effects scaled by plan.sfxGain (default 0.6).
 * ===================================================================================================== */

const smooth = (x: number) => {
  const c = cl(x);
  return c * c * (3 - 2 * c);
};

export const SoundLayer: React.FC<{ plan: Plan; extraSfx: SfxT[]; fps: number; duration: number }> = ({ plan, extraSfx, fps, duration }) => {
  const words = (plan.captions?.chunks ?? []).flatMap((c) => c.words);
  // distance (s) from time t to the nearest spoken word → music duck
  const speechDist = (t: number) => {
    let d = Infinity;
    for (const w of words) {
      if (t >= w.t0 - 0.1 && t <= w.t1 + 0.15) return 0;
      d = Math.min(d, Math.abs(t - w.t0), Math.abs(t - w.t1));
    }
    return d;
  };
  const gain = plan.sfxGain ?? 0.6;
  const sfx = [...(plan.sfx ?? []), ...extraSfx];
  const music = plan.music;
  return (
    <>
      {plan.voice && (
        <Sequence from={0} name="voice">
          <Audio src={staticFile(plan.voice.src)} volume={plan.voice.volume ?? 1} trimBefore={Math.round((plan.voice.from ?? 0) * fps)} />
        </Sequence>
      )}
      {music && (
        <Sequence from={0} name="music">
          <Audio
            src={staticFile(music.src)}
            loop
            volume={(f) => {
              const t = f / fps;
              const base = music.volume ?? 0.12;
              const duck = words.length ? 1 - (1 - (music.duck ?? 0.35)) * (1 - smooth(speechDist(t) / 0.35)) : 1;
              const fin = smooth(t / (music.fadeIn ?? 0.6));
              const fout = smooth((duration - t) / (music.fadeOut ?? 1.5));
              return base * duck * fin * fout;
            }}
          />
        </Sequence>
      )}
      {sfx.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * fps))} durationInFrames={s.max ? Math.max(1, Math.round(s.max * fps)) : undefined} name={`sfx ${s.id ?? s.src}`} layout="none">
          <Audio src={staticFile(s.src)} volume={(s.volume ?? 0.3) * gain} />
        </Sequence>
      ))}
    </>
  );
};
