import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const outDir = path.resolve("out/glass_keyframes");
fs.mkdirSync(outDir, { recursive: true });
const frames = [0, 120, 268, 360, 440, 564, 805, 940, 1260, 1430, 1618, 1755, 1839];
const t0 = Date.now();
const serveUrl = await bundle({ entryPoint: path.resolve("shorts/glass_drop/index.ts") });
const browser = await openBrowser("chrome", { chromiumOptions: { gl: "angle" } });
const comp = await selectComposition({ serveUrl, id: "GlassDrop", inputProps: { withAudio: false }, puppeteerInstance: browser });
for (const f of frames) {
  const out = path.join(outDir, `f${String(f).padStart(4, "0")}.png`);
  await renderStill({ composition: comp, serveUrl, output: out, frame: f, scale: 0.5, puppeteerInstance: browser, inputProps: { withAudio: false }, timeoutInMilliseconds: 120000 });
}
await browser.close({ silent: false });
console.log(`Rendered ${frames.length} keyframes in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
