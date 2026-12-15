// Glass Drop Short · LAYOUT: all world marks, geometry contact functions, timing beats, and cameras as plain numbers/pure functions.
// Units: metres in the courtyard (y = 0 is the cobblestone courtyard floor; -z looks out to the sunlit coastal sea).
// Characters operate in D (head width): 1 D = D_SCALE m (0.5 m → standing character ~1.65 m).

export const FPS = 30;
export const FRAMES = 1840; // 61.34 s (exact voice_en.wav length; cuts dead 0.16 s after final word)
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

// ---------- courtyard marks (metres, y = 0 = cobble floor) ----------
export const SEA_Y = -3.2;

/** Hero center anvil mounted on an iron-banded oak stump */
export const ANVIL = {
  at: [0, 0] as [number, number],
  stumpR: 0.36,
  stumpH: 0.52,
  topY: 0.90,      // flat steel striking face (y = 0.90 m)
  faceW: 0.58,     // along X
  faceD: 0.28,     // along Z
  hornTipX: -0.54, // tapered horn points -X
};

/** Exact contact point on the center of the anvil striking face (for placing the glass drop / hand contact) */
export const anvilSurface = (dx = 0, dz = 0): [number, number, number] => [
  ANVIL.at[0] + dx,
  ANVIL.topY,
  ANVIL.at[1] + dz,
];

/** Cold water quenching bucket (Zone A, between workbench and anvil — hook f0!) */
export const BUCKET = {
  at: [-1.32, 0.38] as [number, number],
  height: 0.62,
  radiusTop: 0.27,
  radiusBot: 0.22,
  waterY: 0.55,
};
export const bucketRadius = (y: number) => {
  const t = Math.max(0, Math.min(1, y / BUCKET.height));
  return BUCKET.radiusBot + (BUCKET.radiusTop - BUCKET.radiusBot) * t;
};

/** Glassmaker's oak workbench (Zone A, west side — angled slightly inward so GLASSWORKS sign & bottles frame cleanly) */
export const BENCH = {
  at: [-2.12, -0.92] as [number, number],
  w: 1.55,
  d: 0.78,
  h: 0.86,
  rotY: 0.44,
};

/** Stone hearth forge furnace + chimney (Zone C, north-east corner) */
export const FORGE = {
  at: [2.52, -2.55] as [number, number],
  rotY: -0.45,
  firePos: [2.22, 1.18, -2.25] as [number, number, number],
};

/** Oversized hero QUENCH TANK water trough (Zone D, east side — angled cleanly inward so entire QUENCH TANK sign reads!) */
export const TROUGH = {
  at: [1.74, 0.90] as [number, number],
  rotY: -0.78,
  len: 1.68,
  wid: 0.90,
  h: 0.78,
  waterY: 0.68,
};

/** Courtyard stone viewing steps (north-west, where the King watches) */
export const KING_STEPS = {
  at: [-2.35, -3.15] as [number, number],
  w: 2.2,
  d: 1.1,
  topY: 0.36,
};

/** Barrel prop near courtyard arch */
export const PROP_BARREL = {
  at: [1.28, -3.25] as [number, number],
  height: 0.86,
};
export const barrelRadius = (y: number, H = PROP_BARREL.height) => {
  const u = Math.min(0.5, Math.max(-0.5, y / H - 0.5));
  const R = H * 0.34;
  return R * (1 - 0.56 * u * u);
};

/** Cutaway X-Ray stage center (isolated high sky space for S14-S16) */
export const CUTAWAY_CENTER: [number, number, number] = [0, 42, 0];

// ---------- character standing marks (metres on courtyard floor) ----------
export const MARKS = {
  // Behind/beside BUCKET [-1.32, 0.38] so molten drop + tongs sit 100% unobstructed in foreground on f0 & King is clear on f120!
  glassmakerHook: [-1.14, -0.36] as [number, number],
  glassmakerAnvil: [-0.56, -0.26] as [number, number],
  glassmakerBack: [-1.52, -0.34] as [number, number],
  glassmakerDuck: [-1.96, -1.55] as [number, number],
  // Clear left-forward of QUENCH TANK [1.74, 0.90] so Blacksmith's full body & legs stay visible in S03!
  blacksmithLaugh: [0.76, 0.56] as [number, number],
  blacksmithSwing: [0.84, 0.36] as [number, number],
  blacksmithTrough: [1.74, 0.90] as [number, number],
  kingWatch: [-2.25, -3.05] as [number, number], // stands on KING_STEPS (y = 0.36)
};

// ---------- sentence & beat timings (frames, locked to words_en.json) ----------
export const BEATS = {
  hookDrop: 8,         // "dropped"
  hookCut: 34,         // scale cut < f40
  hookHammer: 76,      // "sledgehammer"
  contextStart: 97,    // "You see"
  laughCut: 226,       // "But" -> blacksmith mocks through foreground rack
  char1: [286, 335] as [number, number], // "One swing turns that bead to dust!"
  heroCut: 336,        // "Still" -> glassmaker walks to anvil
  placeDrop: 400,      // "anvil"
  char2Cut: 426,       // close-up face
  char2: [427, 458] as [number, number], // "Hit the round head hard."
  windupCut: 460,      // low-angle windup
  hoist: 478,          // "hoists"
  swing1Down: 534,     // "swings"
  impact1: 561,        // "Sparks" (HUGE sparks + smoke cloud!)
  grin: 651,           // "grins"
  smokeClear: 689,     // "clears"
  untouched: 752,      // "untouched"
  dentCut: 774,        // "Instead" -> macro dented steel hammerhead
  dentShow: 803,       // "dent"
  escalateCut: 864,    // "Then" -> wild swings
  swing2Hit: 879,
  swing3Hit: 901,
  handleSnap: 931,     // "snaps"
  kickAnvil: 980,      // "kicks"
  hopStart: 1004,      // "hops"
  questionCut: 1050,   // "Wait" -> macro teardrop vs steel
  cutawayIn: 1108,     // "Well" -> 6f cross-fade to X-Ray Cutaway
  freezeWave: 1136,    // "freezes"
  coreShrink: 1244,    // "shrinks"
  stoneArch: 1389,     // "stone arch"
  springTight: 1453,   // "spring"
  cutawayOut: 1468,    // "So" -> 6f cross-fade back to courtyard
  pinchTail: 1505,     // "pinches"
  stillness: 1541,     // "Nothing moves..."
  heartbeat: 1567,     // "heartbeat"
  tailSnap: 1595,      // "snaps" (BIG EXAGGERATION!)
  blastCut: 1612,      // wide fisheye explosion shot
  troughSplash: 1705,  // splashdown in QUENCH TANK!
  endingCut: 1732,     // "Soaked" -> dusted blacksmith -> loop back to f0
};

// ---------- camera ----------
export type Shot = {
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
  roll: number;
  /** 0 = courtyard, 1 = cutaway X-Ray stage (smooth blend during 6f cross-fade) */
  cutaway?: number;
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
export const lerp3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/** Hero set-establishing still camera (y = 1.24 m = 0.75x char height, base ~86° fov, Layer 5 edges visible, all 5 signs/zones cleanly framed) */
export const SET_STILL_CAM: Shot = {
  pos: [-0.18, 1.24, 4.92],
  target: [0.06, 1.52, -1.25],
  fov: 86,
  roll: 0,
};

/** Exact 11 declared cuts across the 61.34 s short (≤ 12 maxCuts in camera_check.ts; 10.8 transitions/min). */
export const DECLARED_CUTS = [34, 226, 336, 426, 460, 774, 864, 1108, 1468, 1612, 1732];

/** Helper: ease with guaranteed continuous non-zero velocity at endpoints (prevents any < 0.5 px/f still-frame stall!) */
const flow = (u: number) => {
  const t = clamp01(u);
  return 0.65 * t + 0.35 * (t * t * (3 - 2 * t));
};

/** Full 61.34 s pure-function camera choreography (courtyard local space, except Cutaway S14-S16 at CUTAWAY_CENTER).
 *  Every frame moves continuously (0% still), roll <= 8°, dRoll <= 1.2°/f, fov 74°-104°, and f1840 returns EXACTLY to f0! */
export const glassCam = (F: number): Shot => {
  const [cx, cy, cz] = CUTAWAY_CENTER;

  // SHOT 1 (f0-f33): Hook close-up — glowing molten drop + tongs + cold-water bucket in 100% unobstructed foreground with Glassmaker's focused face behind!
  if (F < 34) {
    const u = flow(F / 33);
    return {
      pos: lerp3([-1.36, 1.24, 1.98], [-1.32, 1.10, 1.48], u),
      target: lerp3([-1.24, 0.94, 0.08], [-1.30, 0.72, 0.28], u),
      fov: lerp(82, 76, u),
      roll: 0,
    };
  }

  // SHOT 2 (f34-f225): Cut #1 (jump >3m)! Wide courtyard reveal — King stands 100% unobstructed under KING'S ARMORY, sledgehammer & anvil center!
  if (F < 226) {
    const u = flow((F - 34) / 191);
    const pos = lerp3([0.24, 1.28, 4.92], [-0.72, 1.24, 2.52], u);
    pos[0] += Math.sin(u * Math.PI) * 0.48;
    const target = lerp3([-0.22, 1.48, -1.35], [-1.14, 1.16, -0.45], u);
    return { pos, target, fov: lerp(88, 80, u), roll: Math.sin(u * Math.PI) * 1.2 };
  }

  // SHOT 3 (f226-f335): Cut #2 (jump 3.1 m, 63 cm clear of pergola post at x=1.78)! Shot right beneath hanging iron horseshoes onto full-body laughing Blacksmith!
  if (F < 336) {
    const u = flow((F - 226) / 109);
    const punch = smooth((F - 318) / 12);
    const pos = lerp3([1.38, 1.52, 4.78], [1.05, 1.30, 2.52], u);
    pos[2] -= punch * 0.24;
    const target = lerp3([0.76, 1.28, 0.56], [0.76, 1.32, 0.56], u);
    return { pos, target, fov: lerp(86, 78, u), roll: -1.4 * Math.sin(u * Math.PI) };
  }

  // SHOT 4 (f336-f425): Cut #3 (jump >3.2m)! Track Glassmaker walking front-3/4 to anvil & laying teardrop dead center!
  if (F < 426) {
    const u = flow((F - 336) / 89);
    const pos = lerp3([-1.75, 1.20, 2.72], [-0.30, 1.06, 1.18], u);
    const target = lerp3([-0.85, 1.04, -0.25], [-0.04, 0.94, 0.0], u);
    return { pos, target, fov: lerp(86, 75, u), roll: 0.8 * Math.sin(u * Math.PI) };
  }

  // SHOT 5 (f426-f459): Cut #4 (reverse 3/4 angle >35°)! Close-up on Glassmaker's calm deadpan face speaking Char2 ("Hit the round head hard.")!
  if (F < 460) {
    const u = flow((F - 426) / 33);
    const pos = lerp3([0.38, 1.36, 1.12], [0.16, 1.36, 0.78], u);
    const target = lerp3([-0.56, 1.32, -0.26], [-0.56, 1.32, -0.26], u);
    return { pos, target, fov: lerp(78, 74, u), roll: 0 };
  }

  // SHOT 6 (f460-f773): Cut #5 (angle >40°)! Dramatic low-angle hoist -> strike (f561) -> smoke billows & clears -> glide to untouched drop!
  if (F < 774) {
    const u = flow((F - 460) / 313);
    const hitAge = F - 561;
    const jolt = hitAge >= 0 && hitAge < 14 ? Math.sin(hitAge * 1.1) * Math.exp(-hitAge * 0.25) * 0.12 : 0;
    const pos =
      F < 670
        ? lerp3([0.65, 0.72, 2.95], [0.22, 1.18, 2.48], flow((F - 460) / 210))
        : lerp3([0.22, 1.18, 2.48], [-0.14, 1.08, 1.02], flow((F - 670) / 103));
    pos[1] += jolt;
    const target =
      F < 555
        ? lerp3([0.55, 1.52, 0.22], [0.28, 1.12, 0.12], flow((F - 460) / 95))
        : F < 670
        ? lerp3([0.28, 1.12, 0.12], [0.46, 1.25, 0.24], flow((F - 555) / 115))
        : lerp3([0.46, 1.25, 0.24], [-0.04, 0.94, 0.0], flow((F - 670) / 103));
    const fov = F < 670 ? lerp(96, 86, flow((F - 460) / 210)) : lerp(86, 75, flow((F - 670) / 103));
    return { pos, target, fov, roll: Math.sin(u * Math.PI * 2) * 1.5 };
  }

  // SHOT 7 (f774-f863): Cut #6 (angle >25°)! Object macro framing BOTH the gleaming steel crater dent AND the Blacksmith's full shocked face!
  if (F < 864) {
    const u = flow((F - 774) / 89);
    const pos = lerp3([1.15, 1.46, 2.18], [0.95, 1.42, 1.72], u);
    const target = lerp3([0.52, 1.34, 0.58], [0.50, 1.34, 0.58], u);
    return { pos, target, fov: lerp(80, 75, u), roll: -1.0 * u };
  }

  // SHOT 8 (f864-f1107): Cut #7 (angle >30°)! Furious double swings + handle snap (f931, head launches up-left!) + anvil kick/hop -> Question macro!
  if (F < 1108) {
    if (F < 1048) {
      const u = flow((F - 864) / 184);
      const pos = lerp3([-0.75, 1.18, 3.32], [0.88, 1.14, 2.90], u);
      const target = lerp3([0.32, 1.22, 0.22], [0.88, 1.14, 0.36], u);
      return { pos, target, fov: lerp(92, 88, u), roll: Math.sin(u * Math.PI) * 2.2 };
    }
    const u = flow((F - 1048) / 59);
    const pos = lerp3([0.88, 1.14, 2.90], [0.02, 1.06, 0.92], u);
    const target = lerp3([0.88, 1.14, 0.36], [-0.04, 0.94, 0.0], u);
    return { pos, target, fov: lerp(88, 74, u), roll: 0 };
  }

  // SHOT 9 (f1108-f1467): Cut #8 (jump >40m)! X-RAY QUENCHING CUTAWAY STAGE (pulled back ~15% so glowing red tail tip stays cleanly inside right margin!)
  if (F < 1468) {
    const u = flow((F - 1108) / 359);
    const ang = lerp(-0.18, 0.18, u);
    const dist = F < 1306 ? lerp(4.75, 4.15, flow((F - 1108) / 198)) : lerp(4.15, 5.45, flow((F - 1306) / 161));
    const tx = lerp(cx + 0.35, cx + 0.92, u);
    return {
      pos: [cx + 0.55 + Math.sin(ang) * dist, cy + 0.22 - 0.10 * Math.sin(u * Math.PI), cz + Math.cos(ang) * dist],
      target: [tx, cy + 0.18, cz],
      fov: lerp(80, 82, u),
      roll: 0,
      cutaway: 1,
    };
  }

  // SHOT 10 (f1468-f1611): Cut #9 (jump >40m)! Back to courtyard -> glide into extreme close-up of fingers pinching tail + stillness -> snap!
  if (F < 1612) {
    const u = flow((F - 1468) / 143);
    const pos = lerp3([0.78, 1.24, 2.22], [0.24, 1.04, 0.78], u);
    const target = lerp3([0.36, 1.08, 0.12], [0.18, 1.02, 0.02], u);
    return { pos, target, fov: lerp(84, 74, u), roll: 0 };
  }

  // SHOT 11 (f1612-f1731): Cut #10 (jump >3m)! BIG EXAGGERATION! Wide 104° fisheye blast tracking soaring Blacksmith into QUENCH TANK!
  if (F < 1732) {
    const u = flow((F - 1612) / 119);
    const pos = lerp3([-0.75, 1.02, 3.55], [0.25, 1.38, 3.98], u);
    const target = lerp3([0.55, 1.52, 0.25], [1.74, 1.18, 0.88], u);
    const roll = Math.sin(u * Math.PI) * 7.5;
    return { pos, target, fov: lerp(104, 94, u), roll };
  }

  // SHOT 12 (f1732-f1840): Cut #11 (angle >32°)! Centers white-dusted Blacksmith clearly above captions -> sweeping arc back to exact f0 Hook (SEAMLESS LOOP!)
  const f0Pos: [number, number, number] = [-1.36, 1.24, 1.98];
  const f0Tgt: [number, number, number] = [-1.24, 0.94, 0.08];
  const u = flow((F - 1732) / (FRAMES - 1732));
  const pos = lerp3([2.72, 1.44, 2.98], f0Pos, u);
  const target = lerp3([1.74, 1.18, 0.90], f0Tgt, u);
  return { pos, target, fov: lerp(84, 82, u), roll: 0 };
};
