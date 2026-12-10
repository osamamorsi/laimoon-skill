/* Arabic text helpers: weights by importance and Latin runs kept whole inside RTL lines. */

export const WT = { minor: 300, word: 400, name: 500, key: 700 };

const MINOR = new Set(
  "هذا هذي هذه اللي الي ما في فيه فيها من على عن مع او أو يا مو كل بس عشان لو إذا اذا ثم هو هي انت أنت يعني كمان بعد قبل عند كذا زي مثل حتى إلى الى لين وش ليش اي أي ايش لك لكم له لها فيك".split(" "),
);
export const bare = (w: string) => w.replace(/[ً-ْـ«»"'.,،؟?!:؛…]/g, "");
export const isLatin = (w: string) => /[A-Za-z]/.test(w) && !/[؀-ۿ]/.test(w);

/** importance → font weight */
export const weightOf = (text: string, key?: boolean) => {
  if (key) return WT.key;
  if (isLatin(text)) return WT.name;
  const b = bare(text);
  return MINOR.has(b) || (b.startsWith("و") && MINOR.has(b.slice(1))) ? WT.minor : WT.word;
};

export type Unit<T> = { text: string; latin: boolean; key: boolean; src: T };

/** consecutive Latin words become one unit («Claude Code» never splits or flips); «وClaude» → «و» + Latin unit */
export const unitsOf = <T extends { w: string; key?: boolean }>(ws: T[]): Unit<T>[] => {
  const out: Unit<T>[] = [];
  ws.forEach((wd) => {
    const m = wd.w.match(/^و([A-Za-z].*)$/);
    const parts: [string, boolean][] = m ? [["و", false], [m[1], true]] : [[wd.w, isLatin(wd.w)]];
    parts.forEach(([text, latin]) => {
      const last = out[out.length - 1];
      if (latin && last && last.latin && last.key === !!wd.key) last.text += " " + text;
      else out.push({ text, latin, key: !!wd.key, src: wd });
    });
  });
  return out;
};
