// Distributed shard renderer for GitHub Actions (30-runner matrix) or multi-machine local renders.
// Follows SKILL.md Step 8: starts each shard 5 frames early (--preroll=5) and drops them so browser-tab warmup light never flickers.
// Example:
//   node scripts/render_shard.mjs --shard 0 --total 30 --entry shorts/glass_drop/index.ts --comp GlassDrop --frames 1840 --out out/shards/shard_00.mp4 --gl swangle --crf 16
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, cur, idx, arr) => {
    if (cur.startsWith("--")) acc.push([cur.slice(2), arr[idx + 1] && !arr[idx + 1].startsWith("--") ? arr[idx + 1] : "true"]);
    return acc;
  }, [])
);

const shard = Number(args.shard ?? 0);
const total = Number(args.total ?? 30);
const totalFrames = Number(args.frames ?? 1840);
const entry = args.entry ?? "shorts/glass_drop/index.ts";
const comp = args.comp ?? "GlassDrop";
const gl = args.gl ?? "swangle";
const crf = args.crf ?? "16";
const scale = args.scale ?? "1";
const preroll = Number(args.preroll ?? 5);
const concurrency = args.concurrency ?? (gl === "swangle" ? "1" : "2");
const outPath = path.resolve(args.out ?? `out/shards/shard_${String(shard).padStart(2, "0")}.mp4`);

if (!Number.isInteger(shard) || shard < 0 || shard >= total) {
  console.error(`Invalid shard ${shard} for total ${total}`);
  process.exit(1);
}

const start = Math.floor((shard * totalFrames) / total);
const end = Math.floor(((shard + 1) * totalFrames) / total) - 1;
if (end < start) {
  console.error(`Empty shard ${shard}: ${start}..${end}`);
  process.exit(1);
}

const renderStart = Math.max(0, start - preroll);
const drop = start - renderStart;
const expectedFrames = end - start + 1;

fs.mkdirSync(path.dirname(outPath), { recursive: true });
const rawPath = outPath.replace(/\.mp4$/i, ".raw.mp4");
const propsPath = outPath.replace(/\.mp4$/i, ".props.json");
fs.writeFileSync(propsPath, JSON.stringify({ withAudio: false, captions: args.captions !== "false" }));

console.log(
  `[shard ${shard}/${total}] target frames ${start}-${end} (${expectedFrames} f) | render ${renderStart}-${end} (drop ${drop} preroll) | gl=${gl} scale=${scale} crf=${crf}`
);

const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";
const remotionArgs = [
  "remotion",
  "render",
  entry,
  comp,
  rawPath,
  `--frames=${renderStart}-${end}`,
  `--crf=${crf}`,
  `--scale=${scale}`,
  `--gl=${gl}`,
  `--concurrency=${concurrency}`,
  "--timeout=240000",
  "--muted",
  `--props=${propsPath}`,
];

const r1 = spawnSync(npxCmd, remotionArgs, { stdio: "inherit", shell: process.platform === "win32" });
fs.rmSync(propsPath, { force: true });
if (r1.status !== 0) {
  console.error(`Remotion render failed on shard ${shard} with exit ${r1.status}`);
  process.exit(r1.status ?? 1);
}

// Always normalize EVERY shard (including shard 0!) to the exact same libx264 profile, FPS (30), and MP4 timescale (30000)
// so lossless `ffmpeg -f concat -c copy` never hits a 1/90000 vs 1/15360 timebase mismatch!
const vf = drop > 0 ? `select=gte(n\\,${drop}),setpts=PTS-STARTPTS` : "setpts=PTS-STARTPTS";
const r2 = spawnSync(
  "ffmpeg",
  [
    "-v", "error", "-y",
    "-i", rawPath,
    "-vf", vf,
    "-an",
    "-c:v", "libx264",
    "-crf", String(crf),
    "-preset", "medium",
    "-pix_fmt", "yuv420p",
    "-r", "30",
    "-video_track_timescale", "30000",
    outPath,
  ],
  { stdio: "inherit" }
);
if (r2.status !== 0) {
  console.error(`ffmpeg normalize/trim failed on shard ${shard}`);
  process.exit(r2.status ?? 1);
}
fs.rmSync(rawPath, { force: true });

// Verify exact output frame count via ffprobe
const probe = spawnSync(
  "ffprobe",
  ["-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", outPath],
  { encoding: "utf-8" }
);
const gotFrames = Number((probe.stdout || "").replace(/[^0-9]/g, ""));
console.log(`[shard ${shard}/${total}] wrote ${outPath} (${gotFrames} frames; expected ${expectedFrames})`);
if (gotFrames !== expectedFrames) {
  console.error(`Frame count mismatch on shard ${shard}: got ${gotFrames}, expected ${expectedFrames}`);
  process.exit(1);
}
