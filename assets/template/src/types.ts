/* plan.json types — see references/plan-schema.md in the skill. All times in seconds, positions in px. */

export type Brand = {
  bg: string;
  accent: string;
  text: string;
  ink: string;
  paper: string;
  font?: "thmanyah" | "ibm-plex-arabic" | "alexandria" | "cairo" | string;
  logo?: string;
};

export type TransitionType = "cut" | "whip" | "slide" | "zoom" | "glitch" | "wipe" | "iris" | "ink" | "paper" | "leak";
export type Dir = "left" | "right" | "up" | "down";
export type Transition = { type: TransitionType; d?: number; dir?: Dir };

export type Move = { type: "push" | "pull" | "drift" | "pan" | "none"; amount?: number; focus?: [number, number]; dir?: Dir };

export type ClipT = {
  kind: "video" | "image" | "color" | "custom";
  src?: string;
  color?: string;
  name?: string;
  props?: Record<string, unknown>;
  at: number;
  dur: number;
  from?: number;
  volume?: number;
  fit?: "cover" | "contain";
  move?: Move;
  in?: Transition;
};

export type Word = { w: string; at: number; key?: boolean; strike?: number };
export type TitleT = { at: number; until: number; y?: number; sizes?: number[]; rows: Word[][]; theme?: "dark" | "light" };

export type CapWord = { w: string; t0: number; t1: number; key?: boolean };
export type CaptionsT = { y?: number; size?: number; lead?: number; theme?: "dark" | "light"; chunks: { words: CapWord[] }[] };

export type EffectType = "leak" | "grain" | "dust" | "vignette" | "glitch" | "punch" | "shake" | "overlay";
export type EffectT = { type: EffectType; at: number; dur: number; amount?: number; src?: string; blend?: string };

export type Obj3DKind = "lemon" | "gem" | "cube" | "torus" | "sphere" | "coin";
export type Obj3DT = { kind: Obj3DKind; at: number; until: number; x: number; y: number; size?: number; color?: string; turns?: number; scatterAt?: number; regroupAt?: number };

export type OverlayT = { name: string; at: number; until: number; props?: Record<string, unknown> };
export type SfxT = { at: number; src: string; volume?: number; max?: number; id?: string };

export type Plan = {
  meta: { width: number; height: number; fps: number; duration: number };
  brand: Brand;
  voice?: { src: string; volume?: number; from?: number };
  music?: { src: string; volume?: number; duck?: number; fadeIn?: number; fadeOut?: number };
  sfxGain?: number;
  clips: ClipT[];
  titles?: TitleT[];
  captions?: CaptionsT;
  effects?: EffectT[];
  objects3d?: Obj3DT[];
  overlays?: OverlayT[];
  sfx?: SfxT[];
};

/** what custom components receive */
export type CustomProps = { t: number; at: number; until: number; brand: Brand; width: number; height: number } & Record<string, unknown>;
