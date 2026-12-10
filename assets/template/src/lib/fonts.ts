import { loadFont as loadLocal } from "@remotion/fonts";
import { loadFont as loadAlexandria } from "@remotion/google-fonts/Alexandria";
import { loadFont as loadCairo } from "@remotion/google-fonts/Cairo";
import { loadFont as loadPlex } from "@remotion/google-fonts/IBMPlexSansArabic";
import { staticFile } from "remotion";

/**
 * Loads the brand font once and returns the CSS font-family stack.
 * "thmanyah" needs the four files in public/fonts/ (thmanyah-sans-Light/Regular/Medium/Bold.woff2).
 */
export const setupFonts = (font: string | undefined): string => {
  switch (font) {
    case "thmanyah":
      for (const [n, w] of [["Light", "300"], ["Regular", "400"], ["Medium", "500"], ["Bold", "700"]] as const) {
        loadLocal({ family: "Thmanyah Sans", url: staticFile(`fonts/thmanyah-sans-${n}.woff2`), weight: w });
      }
      return '"Thmanyah Sans", sans-serif';
    case "alexandria":
      return `"${loadAlexandria("normal", { weights: ["300", "400", "500", "700"], subsets: ["arabic", "latin"] }).fontFamily}", sans-serif`;
    case "cairo":
      return `"${loadCairo("normal", { weights: ["300", "400", "500", "700"], subsets: ["arabic", "latin"] }).fontFamily}", sans-serif`;
    default:
      return `"${loadPlex("normal", { weights: ["300", "400", "500", "700"], subsets: ["arabic", "latin"] }).fontFamily}", sans-serif`;
  }
};
