// Check your work: render stills at given times (seconds) in one go.
// usage: node scripts/stills.mjs out/check 0.5 1.2 3.4 8.0          (scale 0.5 = 540x960)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const [, , outDir = "out/check", scale = "0.5", ...times] = process.argv;
fs.mkdirSync(outDir, { recursive: true });
const gl = process.env.REMOTION_GL || (process.platform === "linux" ? "swangle" : "angle");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "Main", chromiumOptions: { gl } });
for (const t of times) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(t) * composition.fps));
  const output = path.join(outDir, `t${String(t).replace(".", "_")}.png`);
  await renderStill({ serveUrl, composition, frame, output, scale: Number(scale), chromiumOptions: { gl }, logLevel: "error" });
  console.log("still", t, "->", output);
}
