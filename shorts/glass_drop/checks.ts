// Glass Drop Short · AUTOMATED CAMERA & CONTACT CHECKS (no rendering needed, ~1 second across all 1840 frames).
// Run: npx esbuild shorts/glass_drop/checks.ts --bundle --platform=node --outfile=out/glass_checks.cjs --log-level=error && node out/glass_checks.cjs
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, capsuleAir, plane, type P3 } from "../../checkers/contacts";
import { solvePose, DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import {
  glassCam,
  DECLARED_CUTS,
  FRAMES,
  HEIGHT,
  D_SCALE,
  ANVIL,
  BUCKET,
  KING_STEPS,
  anvilSurface,
} from "./layout";
import { glassmakerPose, blacksmithPose, kingPose, HAND_R, GM_WALK_END, TAIL_TIP_CONTACT } from "./acting";
import { GLASSMAKER, BLACKSMITH, KING } from "./cast";

const m = (p: V3 | THREE.Vector3): P3 =>
  Array.isArray(p) ? [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE] : [p.x * D_SCALE, p.y * D_SCALE, p.z * D_SCALE];

const joints = (pose: Pose3, F: number) => {
  const c = glassCam(F).pos.map((v) => v / D_SCALE);
  return solvePose(pose, new THREE.Vector3(c[0] - pose.hips[0], c[1] - pose.hips[1] - 1.5, c[2] - pose.hips[2]).normalize());
};

type Cap = { x: number; z: number; y0: number; y1: number; r: number };
const body = (pose: Pose3, width = 1): Cap[] => {
  const x = pose.hips[0] * D_SCALE;
  const z = pose.hips[2] * D_SCALE;
  const y = pose.hips[1];
  const hr = DIM.headR + DIM.inkHead;
  return [
    { x, z, y0: y * D_SCALE, y1: (y + 1.3) * D_SCALE, r: 0.365 * width * D_SCALE },
    { x, z, y0: (y + 1.5) * D_SCALE, y1: (y + 2.2 - hr) * D_SCALE, r: hr * D_SCALE },
  ];
};
const air = (A: Cap | Cap[], B: Cap | Cap[]) => {
  let w = Infinity;
  for (const a of [A].flat()) for (const b of [B].flat()) w = Math.min(w, capsuleAir(a, b));
  return w;
};

const anvilBody: Cap = { x: ANVIL.at[0], z: ANVIL.at[1], y0: 0, y1: ANVIL.topY, r: ANVIL.stumpR };
const bucketBody: Cap = { x: BUCKET.at[0], z: BUCKET.at[1], y0: 0, y1: BUCKET.height, r: BUCKET.radiusTop };
const ANKLE = 0.034 * D_SCALE;
const KING_ANKLE = KING_STEPS.topY + ANKLE;

const pointSurface = (pt: P3) => (q: P3) => Math.hypot(q[0] - pt[0], q[1] - pt[1], q[2] - pt[2]);

const cam = checkCamera({
  frames: FRAMES,
  height: HEIGHT,
  shot: glassCam,
  cuts: DECLARED_CUTS,
  limits: { maxCuts: 12, loop: true },
});

const con = checkContacts({
  frames: FRAMES,
  touches: [
    {
      name: "glassmaker right hand places drop on anvil (f398-405)",
      from: 398,
      to: 405,
      point: (F) => m(joints(glassmakerPose(F), F).handR),
      radius: HAND_R,
      surface: plane(anvilSurface()[1]),
    },
    {
      name: "blacksmith fingers pinch glass drop tail tip (f1503-1594)",
      from: 1503,
      to: 1594,
      point: (F) => m(joints(blacksmithPose(F), F).handR),
      radius: 0.0,
      surface: pointSurface(m(TAIL_TIP_CONTACT)),
    },
  ],
  feet: [
    { name: "glassmaker left foot standing (f0-337)", from: 0, to: 337, foot: (F) => m(glassmakerPose(F).footL.p), ground: ANKLE },
    { name: "glassmaker right foot walking (f338-360)", from: 338, to: GM_WALK_END, minOnGround: 0.45, foot: (F) => m(glassmakerPose(F).footR.p), ground: ANKLE },
    { name: "glassmaker left foot walking (f338-360)", from: 338, to: GM_WALK_END, minOnGround: 0.45, foot: (F) => m(glassmakerPose(F).footL.p), ground: ANKLE },
    { name: "glassmaker right foot standing at anvil", from: GM_WALK_END + 1, to: 459, foot: (F) => m(glassmakerPose(F).footR.p), ground: ANKLE },
    { name: "blacksmith right foot standing (f0-459)", from: 0, to: 459, foot: (F) => m(blacksmithPose(F).footR.p), ground: ANKLE },
    { name: "blacksmith right foot swinging/standing (f460-967)", from: 460, to: 967, foot: (F) => m(blacksmithPose(F).footR.p), ground: ANKLE },
    { name: "blacksmith right foot pinching tail (f1468-1594)", from: 1468, to: 1594, foot: (F) => m(blacksmithPose(F).footR.p), ground: ANKLE },
    { name: "king right foot planted on royal steps (f0-1839)", from: 0, to: FRAMES - 1, foot: (F) => m(kingPose(F).footR.p), ground: KING_ANKLE },
  ],
  clear: [
    { name: "glassmaker ↔ anvil (f0-1839)", air: (F) => air(body(glassmakerPose(F), GLASSMAKER.style.width), anvilBody) },
    { name: "glassmaker ↔ bucket (f0-1839)", air: (F) => air(body(glassmakerPose(F), GLASSMAKER.style.width), bucketBody) },
    { name: "blacksmith ↔ anvil (f0-1594)", from: 0, to: 1594, air: (F) => air(body(blacksmithPose(F), BLACKSMITH.style.width), anvilBody) },
    { name: "glassmaker ↔ blacksmith (f0-1594)", from: 0, to: 1594, minAir: 0.1, air: (F) => air(body(glassmakerPose(F), GLASSMAKER.style.width), body(blacksmithPose(F), BLACKSMITH.style.width)) },
    { name: "king ↔ glassmaker (f0-1839)", minAir: 0.1, air: (F) => air(body(kingPose(F), KING.style.width), body(glassmakerPose(F), GLASSMAKER.style.width)) },
  ],
});

console.log(["CAMERA", ...cam.lines, "", "CONTACTS", ...con.lines, "", `RESULT: ${cam.pass && con.pass ? "PASS" : "FAIL"}`].join("\n"));
process.exit(cam.pass && con.pass ? 0 : 1);
