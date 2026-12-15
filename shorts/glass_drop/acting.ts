// Glass Drop Short · THE ACTING: pure frame-driven poses for Glassmaker, Royal Blacksmith, and King.
// Uses kit/character/motion (stance, stepWalk, talk, blinkAt, faceChange, ramp, mix, mix3).
// Everything in D (1 D = D_SCALE = 0.5 m) inside courtyard group space. Same frame in -> same pose out.
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { stepWalk, talk, blinkAt, faceChange, ramp, mix, mix3, type StepPlan } from "../../kit/character/motion";
import { GLASSMAKER, BLACKSMITH, BLACKSMITH_DUSTED, KING, FACES } from "./cast";
import {
  ANVIL,
  BUCKET,
  TROUGH,
  KING_STEPS,
  MARKS,
  BEATS,
  m2D,
  D_SCALE,
  anvilSurface,
} from "./layout";
import { CHAR1_WORDS, CHAR2_WORDS, type WordCue } from "./words_data";

export const HAND_R = DIM.hand * D_SCALE;
const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

type Stance = {
  at: [number, number];
  groundY?: number; // in D (0 for cobbles, m2D(KING_STEPS.topY) for King on steps)
  turn: number;
  weight?: 1 | -1;
  open?: number;
  lean?: [number, number];
  bend?: [number, number];
  head?: Pose3["head"];
  handR: V3;
  handL: V3;
  handRAt?: V3;
  handLAt?: V3;
  elbowR?: V3;
  elbowL?: V3;
  coat?: number;
  face: Face;
};

const FREE_TOE = 0.42;
const FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);

export function stance(o: Stance): Pose3 {
  const g = o.turn;
  const w = o.weight ?? 1;
  const gy = o.groundY ?? 0;
  const c = local([o.at[0], gy + 1.21, o.at[1]], g, 0.09 * w, 0, 0);
  const floor: V3 = [o.at[0], gy + 0.034, o.at[1]];
  const support = { p: local(floor, g, 0.28 * w, 0, 0), heading: g - 0.55 * w };
  const free = { p: local(floor, g, -(0.34 + (o.open ?? 0)) * w, FREE_TOE_LIFT, 0.2), heading: g + 0.5 * w, toe: FREE_TOE };
  const kneeA = dl(g, 0.85 * w, 0, 0.45);
  const kneeB = dl(g, -0.25 * w, 0, 1);
  return {
    hips: c,
    turn: g,
    lean: o.lean,
    bend: o.bend,
    head: o.head,
    coat: o.coat,
    footR: w > 0 ? support : free,
    footL: w > 0 ? free : support,
    kneePoleR: w > 0 ? kneeA : kneeB,
    kneePoleL: w > 0 ? kneeB : kneeA,
    handR: o.handRAt ?? local(c, g, ...o.handR),
    handL: o.handLAt ?? local(c, g, ...o.handL),
    elbowPoleR: o.elbowR,
    elbowPoleL: o.elbowL,
    face: o.face,
  };
}

const speaking = (base: Face, f: number, words: WordCue[]): Face => {
  const s = talk(f, words);
  return s.talking ? { ...base, mouth: "talk", talk: s.mouth } : base;
};

// =========================================================================
// 1. GLASSMAKER (Hero): quenches molten drop (Hook) -> presents tear -> walks (stepWalk!) to anvil
//    -> places drop dead center (exact contact f400!) -> speaks Char2 -> steps calmly back -> ducks before explosion -> resets for loop!
// =========================================================================
const GM_HOOK = D2(MARKS.glassmakerHook);
const GM_ANVIL = D2(MARKS.glassmakerAnvil);
const GM_BACK = D2(MARKS.glassmakerBack);
const GM_DUCK = D2(MARKS.glassmakerDuck);

// Exact 2-step planted walk from GM_HOOK -> GM_ANVIL (f338..f360, 2 * 10.6 = 21.2 f!)
const GM_WALK_HEADING = towards(GM_HOOK, GM_ANVIL);
const GM_WALK_STEPS = 2;
const GM_WALK_STRIDE = Math.max(0.55, (Math.hypot(GM_ANVIL[0] - GM_HOOK[0], GM_ANVIL[1] - GM_HOOK[1]) - 0.14) / Math.max(1, GM_WALK_STEPS - 1));
export const GLASSMAKER_WALK: StepPlan = {
  f0: 338,
  origin: GM_HOOK,
  heading: GM_WALK_HEADING,
  L: GM_WALK_STRIDE,
  width: 0.17,
  steps: GM_WALK_STEPS,
  height: 1.21,
  drop: 0.14,
};
export const GM_WALK_END = 338 + Math.ceil(GM_WALK_STEPS * 10.6); // f360

// Exact contact point when laying the glass drop on the anvil face (f400)
const ANVIL_DROP_CONTACT: V3 = (() => {
  const s = anvilSurface(-0.06, 0);
  return [m2D(s[0]), m2D(s[1] + HAND_R + 0.002), m2D(s[2])];
})();

// Exact tongs grip point above BUCKET during Hook (f0-f33) and Seamless Loop (f1796-f1840)
const BUCKET_TONGS_HAND: V3 = [m2D(BUCKET.at[0]), m2D(BUCKET.waterY + 0.62), m2D(BUCKET.at[1])];

export function glassmakerPose(f: number): Pose3 {
  const blink = blinkAt(f, [24, 155, 290, 412, 520, 680, 840, 1020, 1500, 1785]);

  // Phase A: Hook & Context behind/beside BUCKET (f0-f337) — molten drop & tongs sit 100% unobstructed in foreground!
  if (f < 338) {
    const turn = -0.12;
    const isHook = f < 34;
    const present = ramp(f, 155, 175) * (1 - ramp(f, 325, 338));
    let face: Face = isHook
      ? faceChange(FACES.focus, FACES.smirk, ramp(f, 12, 22))
      : f < 226
      ? faceChange(FACES.smirk, FACES.proud, ramp(f, 160, 172))
      : FACES.deadpan;
    face = { ...face, blink: Math.max(face.blink ?? 0, blink) };
    const handRAt = isHook ? BUCKET_TONGS_HAND : undefined;
    const handR: V3 = mix3([0.52, 0.56, 0.42], [0.68, 1.15, 0.56], present);
    const handL: V3 = [-0.46, 0.36, 0.16];
    return stance({
      at: GM_HOOK,
      turn,
      weight: -1,
      lean: [-0.04 * (isHook ? 1 : 0), 0.10 * (isHook ? 1 : 0) + 0.04],
      head: { turn: f >= 228 ? 0.35 : -0.06, tilt: 0.05 * present },
      handR,
      handRAt,
      handL,
      elbowR: dl(turn, 0.9, -0.2, -0.25),
      elbowL: dl(turn, -0.9, -0.2, -0.2),
      face,
    });
  }

  // Phase B: Planted stepWalk toward anvil (f338-f360) — torso clamped to front-3/4 (+0.52 rad) so apron & buttons never hide!
  if (f <= GM_WALK_END) {
    const w = stepWalk(GLASSMAKER_WALK, f);
    const turn = 0.52;
    const sw = 0.24 * w.forwardR;
    const handR = local(w.hips, turn, 0.46, 0.72, 0.52);
    const handL = local(w.hips, turn, -0.46, 0.32, 0.12 + sw);
    return {
      hips: w.hips,
      turn,
      lean: [0, 0.05 * w.env],
      footR: w.footR,
      footL: w.footL,
      handR,
      handL,
      elbowPoleR: dl(turn, 0.9, -0.2, -0.3),
      elbowPoleL: dl(turn, -0.9, -0.2, -0.3),
      kneePoleR: dl(turn, 0.2, 0, 1),
      kneePoleL: dl(turn, -0.2, 0, 1),
      head: { turn: 0.15, tilt: 0.02 },
      face: { ...FACES.focus, blink },
    };
  }

  // Phase C: Place drop on anvil (f361-f425, exact contact at f400!) & Speak Char2 (f426-f459) gesturing toward anvil with anvil-side handL!
  if (f < 460) {
    const turn = 0.48;
    const placeIn = ramp(f, 384, 398);
    const placeOut = ramp(f, 405, 420);
    const placing = placeIn * (1 - placeOut);
    const restR = local([GM_ANVIL[0], 1.21, GM_ANVIL[1]], turn, 0.52, 0.72, 0.42);
    const handRAt: V3 = f < 424 ? mix3(restR, ANVIL_DROP_CONTACT, placing) : restR;
    const tap = ramp(f, 434, 444) * (1 - ramp(f, 452, 460));
    const handL: V3 = mix3([-0.46, 0.38, 0.18], [-0.74, 0.96, 0.56], tap); // anvil-side gesture toward screen-right!
    let face: Face = f < 426 ? FACES.focus : FACES.cool;
    face = speaking({ ...face, blink }, f, CHAR2_WORDS);
    const talking = f >= BEATS.char2[0] && f <= BEATS.char2[1];
    return stance({
      at: GM_ANVIL,
      turn,
      weight: 1,
      lean: [0.30 * placing, 0.16 * placing],
      bend: [0.10 * placing, 0.06 * placing],
      head: { turn: f < 426 ? 0.25 : 0.05, tilt: talking ? 0.06 : -0.04 * placing, dy: talking ? 0.015 * Math.sin(f * 0.9) : 0 },
      handR: [0.5, 0.6, 0.4],
      handRAt,
      handL,
      elbowR: dl(turn, 0.8, 0.1, -0.3),
      elbowL: dl(turn, -0.9, -0.1, -0.2),
      face,
    });
  }

  // Phase D: Step cleanly back to watch (f460-f1508) -> Duck in alarm when Blacksmith pinches tail (f1509-f1731)!
  if (f < 1732) {
    const duckU = ramp(f, 1508, 1528) * (1 - ramp(f, 1710, 1730));
    const at: [number, number] = [mix(GM_BACK[0], GM_DUCK[0], duckU), mix(GM_BACK[1], GM_DUCK[1], duckU)];
    const turn = 0.55;
    const shield = ramp(f, 548, 558) * (1 - ramp(f, 610, 635)); // shields eyes at strike 1!
    const coverEars = duckU;
    let face: Face = FACES.smirk;
    if (shield > 0.3) face = FACES.painHop;
    else if (f >= 740 && f < 1050) face = FACES.proud;
    else if (f >= 1050 && f < 1108) face = FACES.smirk;
    else if (duckU > 0.25) face = FACES.duckFear;
    face = { ...face, blink: Math.max(face.blink ?? 0, blink) };

    const handR: V3 = coverEars > 0.2 ? [0.42, 1.56, 0.16] : shield > 0.2 ? [0.35, 1.48, 0.45] : [0.36, 0.52, 0.34];
    const handL: V3 = coverEars > 0.2 ? [-0.42, 1.56, 0.16] : [-0.36, 0.50, 0.32];
    return stance({
      at,
      turn,
      weight: -1,
      lean: [0, 0.22 * coverEars],
      bend: [0, -0.18 * coverEars],
      head: { turn: 0.22, tilt: -0.08 * coverEars, dy: -0.26 * coverEars },
      handR,
      handL,
      elbowR: dl(turn, 0.9, 0.2, -0.2),
      elbowL: dl(turn, -0.9, 0.2, -0.2),
      face,
    });
  }

  // Phase E: Ending S20 (f1732-f1840) — returns cleanly to exact GM_HOOK & f0 pose for near-zero loop diff!
  const loopU = ramp(f, 1775, 1825);
  const at: [number, number] = [mix(GM_BACK[0], GM_HOOK[0], loopU), mix(GM_BACK[1], GM_HOOK[1], loopU)];
  const turn = mix(0.55, -0.12, loopU);
  const restR = local([at[0], 1.21, at[1]], turn, 0.48, 0.58, 0.36);
  const handRAt = mix3(restR, BUCKET_TONGS_HAND, loopU);
  const face = faceChange(FACES.proud, FACES.focus, ramp(f, 1815, 1835));
  return stance({
    at,
    turn,
    weight: -1,
    lean: [-0.04 * loopU, 0.10 * loopU + 0.04],
    head: { turn: mix(0.28, -0.06, loopU) },
    handR: [0.5, 0.6, 0.4],
    handRAt,
    handL: [-0.46, 0.36, 0.16],
    elbowR: dl(turn, 0.9, -0.2, -0.25),
    elbowL: dl(turn, -0.9, -0.2, -0.2),
    face: { ...face, blink: Math.max(face.blink ?? 0, blink) },
  });
}

// =========================================================================
// 2. ROYAL BLACKSMITH (Mocker): laughs -> speaks Char1 -> sky-high sledgehammer strike -> grins -> shocked at dent
//    -> wild double swings + handle snap -> kicks anvil & hops on one foot -> sneers & pinches hair-thin glass tail
//    -> EXPLOSIVE AIRBORNE TUMBLE INTO QUENCH TANK -> pops up white-dusted in S20!
// =========================================================================
const BS_LAUGH = D2(MARKS.blacksmithLaugh);
const BS_SWING = D2(MARKS.blacksmithSwing);
const BS_TROUGH = D2(MARKS.blacksmithTrough);

// Exact glass drop tail tip contact point during pinch (S17-S18, f1498-f1594!)
export const TAIL_TIP_CONTACT: V3 = [m2D(ANVIL.at[0] + 0.38), m2D(ANVIL.topY + 0.26), m2D(ANVIL.at[1] + 0.06)];

export function blacksmithPose(f: number): Pose3 {
  const blink = blinkAt(f, [95, 215, 360, 620, 760, 960, 1485, 1755, 1774]);

  // Phase A: Watching/Mocking & Char Line 1 (f0-f459)
  if (f < 460) {
    const turn = -0.36;
    const isLaughing = f >= 226 && f < 286;
    const laughBounce = isLaughing ? Math.abs(Math.sin((f - 226) * 0.42)) : 0;
    const pointing = ramp(f, 286, 300) * (1 - ramp(f, 330, 344));
    let face: Face = f < 226 ? FACES.smug : isLaughing ? (Math.floor(f / 6) % 2 === 0 ? FACES.laughWide : FACES.laughHard) : FACES.smug;
    face = speaking({ ...face, blink: Math.max(face.blink ?? 0, blink) }, f, CHAR1_WORDS);

    const handR: V3 = mix3([0.52, 0.54, 0.32], [0.85, 1.05, 0.72], pointing);
    const handL: V3 = isLaughing ? [-0.46, 0.18 + 0.16 * laughBounce, 0.34] : [-0.48, 0.32, 0.18];
    return stance({
      at: BS_LAUGH,
      turn,
      weight: 1,
      lean: [0, -0.14 * laughBounce + 0.08 * pointing],
      head: { turn: -0.2, tilt: -0.16 * laughBounce + 0.06 * pointing, dy: 0.08 * laughBounce },
      handR,
      handL,
      elbowR: dl(turn, 0.9, -0.1, -0.3),
      elbowL: dl(turn, -0.9, -0.2, -0.2),
      face,
    });
  }

  // Phase B: Massive Sledgehammer Hoist -> Cleave (f561) -> Smug Grin -> Jaw-Drop Reveal (f460-f773)
  if (f < 774) {
    const turn = -0.62;
    const hoistU = ramp(f, 466, 502);
    const swingU = ramp(f, 534, 561);
    const recoverU = ramp(f, 588, 620);
    // Hands rise overhead during hoist, slam down toward anvil on f561, then rest smugly on handle!
    const restR: V3 = [0.46, 0.56, 0.36];
    const upR: V3 = [0.22, 2.08, -0.18];
    const hitR: V3 = [0.28, 0.64, 0.78];
    const grinR: V3 = [0.42, 0.78, 0.45];
    const handR = mix3(mix3(mix3(restR, upR, hoistU), hitR, swingU), grinR, recoverU);
    const handL = mix3(mix3(mix3([-0.38, 0.52, 0.32], [-0.14, 1.98, -0.14], hoistU), [-0.12, 0.58, 0.72], swingU), [-0.46, 0.36, 0.18], recoverU);

    let face: Face = FACES.grimace;
    if (f >= 608 && f < 720) face = FACES.smug; // False-alarm victorious grin!
    else if (f >= 720) face = faceChange(FACES.smug, FACES.shock, ramp(f, 720, 730)); // Jaw-drop when smoke clears!
    face = { ...face, blink: Math.max(face.blink ?? 0, blink) };

    const torsoLean = mix(mix(-0.22 * hoistU, 0.46, swingU), -0.06, recoverU);
    return stance({
      at: BS_SWING,
      turn,
      weight: 1,
      open: 0.18,
      lean: [-torsoLean * 0.45, torsoLean],
      head: { turn: -0.25, tilt: -0.14 * hoistU + 0.12 * swingU },
      handR,
      handL,
      elbowR: dl(turn, 0.8, 0.3, -0.3),
      elbowL: dl(turn, -0.8, 0.3, -0.3),
      face,
    });
  }

  // Phase C: Macro Dented Hammerhead Shock (f774-f863) — both hands locked onto hammer handle [0.42, 0.78, 0.72]!
  if (f < 864) {
    const turn = -0.62;
    const tremble = Math.sin(f * 1.4) * 0.02;
    return stance({
      at: BS_SWING,
      turn,
      weight: 1,
      lean: [tremble, -0.05],
      head: { turn: 0.25, tilt: 0.05 + tremble, dy: 0.03 },
      handR: [0.2, 0.8, 0.6],
      handL: [-0.2, 0.7, 0.6],
      handRAt: [m2D(0.45) + tremble, m2D(0.86), m2D(0.72)],
      handLAt: [m2D(0.48) - tremble, m2D(0.62), m2D(0.72)],
      elbowR: dl(turn, 0.9, -0.2, -0.2),
      elbowL: dl(turn, -0.9, -0.2, -0.2),
      face: { ...FACES.shock, blink },
    });
  }

  // Phase D: Furious Double Swings + Handle Snap Recoil (f864-f967)
  if (f < 968) {
    const turn = -0.62;
    const snapShock = ramp(f, 931, 940);
    const wave = f < 931 ? Math.sin((f - 864) * 0.32) : 0;
    const face: Face = f < 895 ? FACES.ringGlare : f < 931 ? FACES.rage : FACES.shock;
    return stance({
      at: BS_SWING,
      turn,
      weight: 1,
      open: 0.2,
      lean: [0.18 * snapShock - 0.12 * wave, 0.28 * wave - 0.26 * snapShock],
      head: { turn: -0.25, tilt: -0.1 * wave + 0.16 * snapShock, dy: 0.06 * snapShock },
      handR: [0.32 + 0.38 * snapShock, 0.92 + 0.72 * wave + 0.45 * snapShock, 0.56 - 0.25 * wave - 0.28 * snapShock],
      handL: [-0.18 + 0.22 * snapShock, 0.88 + 0.65 * wave + 0.40 * snapShock, 0.52 - 0.22 * wave - 0.25 * snapShock],
      elbowR: dl(turn, 0.8, 0.2, -0.3),
      elbowL: dl(turn, -0.8, 0.2, -0.3),
      face: { ...face, blink },
    });
  }

  // Phase E: Angry Kick at Anvil (f980) + Hilarious One-Foot Hopping (f985-f1107)!
  if (f < 1108) {
    const turn = -0.45;
    const kickU = ramp(f, 970, 980) * (1 - ramp(f, 982, 992));
    const hopping = f >= 992;
    const hopPhase = hopping ? Math.abs(Math.sin((f - 992) * 0.38)) : 0;
    const hopX = BS_SWING[0] + ramp(f, 992, 1048) * 0.75;
    const gy = hopping ? hopPhase * 0.38 : 0;
    const c: V3 = [hopX, 1.21 + gy, BS_SWING[1]];
    const footR = { p: local([hopX, 0.034 + gy, BS_SWING[1]], turn, 0.22, 0, 0), heading: turn - 0.3 };
    // Left foot kicks anvil at f980, then stays clutched high in the air while hopping!
    const footL = hopping
      ? { p: local([hopX, 0.78 + gy, BS_SWING[1]], turn, -0.32, 0, 0.42), heading: turn + 0.4, toe: 0.6 }
      : { p: local([BS_SWING[0], 0.034 + 0.52 * kickU, BS_SWING[1]], turn, -0.25, 0, 0.75 * kickU), heading: turn, toe: 0.3 * kickU };
    return {
      hips: c,
      turn,
      lean: [hopping ? 0.14 * Math.sin(f * 0.4) : 0, hopping ? 0.24 : -0.18 * kickU],
      footR,
      footL,
      kneePoleR: dl(turn, 0.4, 0, 1),
      kneePoleL: dl(turn, -0.5, 0.2, 1),
      handR: hopping ? local(c, turn, 0.18, -0.22, 0.56) : local(c, turn, 0.65, 0.75, 0.2),
      handL: hopping ? local(c, turn, -0.32, -0.28, 0.58) : local(c, turn, -0.62, 0.65, 0.15),
      elbowPoleR: dl(turn, 0.9, -0.2, -0.2),
      elbowPoleL: dl(turn, -0.9, -0.2, -0.2),
      head: { turn: -0.15, tilt: hopping ? 0.18 * Math.sin(f * 0.38) : -0.1 * kickU },
      face: { ...(f < 982 ? FACES.rage : FACES.painHop), blink },
    };
  }

  // Phase F: Sneering & Pinching the Hair-Thin Glass Tail (f1468-f1594, exact contact at TAIL_TIP_CONTACT!)
  if (f < 1595) {
    const turn = -0.68;
    const reach = ramp(f, 1472, 1502);
    const restR = local([BS_SWING[0], 1.21, BS_SWING[1]], turn, 0.48, 0.65, 0.38);
    const handRAt = mix3(restR, TAIL_TIP_CONTACT, reach);
    return stance({
      at: BS_SWING,
      turn,
      weight: 1,
      lean: [-0.14 * reach, 0.18 * reach],
      head: { turn: -0.22, tilt: 0.08 * reach },
      handR: [0.4, 0.6, 0.4],
      handRAt,
      handL: [-0.52, 0.36, 0.12],
      elbowR: dl(turn, 0.8, 0.1, -0.3),
      elbowL: dl(turn, -0.9, -0.2, -0.2),
      face: { ...FACES.sneer, blink: f >= BEATS.stillness ? 0 : blink }, // zero blink during stillness!
    });
  }

  // Phase G: BIG EXAGGERATION! Punchy airborne blast launching right on f1600 -> high comic pinwheel arc straight into QUENCH TANK (f1705)!
  if (f < 1732) {
    const rawU = Math.max(0, Math.min(1, (f - 1600) / 105));
    // Punchy explosive ease-out on launch so by f1618 he is unmistakably soaring high in the air!
    const u = 1 - Math.pow(1 - rawU, 1.45);
    const x = mix(BS_SWING[0], BS_TROUGH[0], u);
    const z = mix(BS_SWING[1], BS_TROUGH[1], u);
    const arcY = f < 1705 ? 1.21 + Math.sin(u * Math.PI) * 3.45 : mix(1.21, 0.48, ramp(f, 1705, 1720));
    const spin = f < 1705 ? (f - 1600) * 0.38 : 0;
    const c: V3 = [x, arcY, z];
    const turn = -0.25;
    return {
      hips: c,
      turn,
      lean: [Math.sin(spin) * 1.15, Math.cos(spin) * 0.72],
      footR: { p: local(c, turn, 0.48, -0.78 + Math.sin(spin) * 0.5, 0.45), heading: turn },
      footL: { p: local(c, turn, -0.48, -0.68 - Math.sin(spin) * 0.5, 0.55), heading: turn },
      kneePoleR: dl(turn, 0.6, 0.4, 0.8),
      kneePoleL: dl(turn, -0.6, 0.4, 0.8),
      handR: local(c, turn, 0.88, 1.38, 0.35),
      handL: local(c, turn, -0.88, 1.42, 0.25),
      elbowPoleR: dl(turn, 1, 0.2, -0.2),
      elbowPoleL: dl(turn, -1, 0.2, -0.2),
      head: { turn: 0, tilt: Math.sin(spin) * 0.45 },
      face: { ...FACES.shock, blink: 0 },
    };
  }

  // Phase H: S20 Ending Payoff — Soaked & white-dusted Blacksmith pops up inside QUENCH TANK doing deadpan double-blink!
  const popU = ramp(f, 1732, 1746);
  const yBase = mix(0.45, 0.85, popU); // submerged chest-deep inside the water trough!
  const turn = -0.45;
  const c: V3 = [BS_TROUGH[0], yBase, BS_TROUGH[1]];
  return {
    hips: c,
    turn,
    lean: [0, 0.04],
    footR: { p: [BS_TROUGH[0] + 0.24, 0.22, BS_TROUGH[1]], heading: turn },
    footL: { p: [BS_TROUGH[0] - 0.24, 0.22, BS_TROUGH[1]], heading: turn },
    kneePoleR: dl(turn, 0.3, 0, 1),
    kneePoleL: dl(turn, -0.3, 0, 1),
    handR: local(c, turn, 0.62, 0.72, 0.45), // resting damp hands over trough rim!
    handL: local(c, turn, -0.62, 0.72, 0.45),
    elbowPoleR: dl(turn, 0.9, -0.2, -0.2),
    elbowPoleL: dl(turn, -0.9, -0.2, -0.2),
    head: { turn: -0.12, tilt: 0.04 * Math.sin(f * 0.12) },
    face: { ...FACES.soakedBlink, blink },
  };
}

// =========================================================================
// 3. THE KING (Witness on NW royal steps): chain reactions (+3..+5 f after every major beat!)
// =========================================================================
const KING_AT = D2(MARKS.kingWatch);
const KING_GROUND_D = m2D(KING_STEPS.topY);

export function kingPose(f: number): Pose3 {
  const turn = 0.28;
  const blink = blinkAt(f, [62, 240, 480, 710, 995, 1650]);
  let face: Face = KING.face;
  let headTilt = 0;
  let armLift = 0;
  let laughB = 0;

  if (f >= 232 && f < 340) {
    // Chuckles +4f after Blacksmith bursts out laughing
    face = FACES.smirk;
    headTilt = 0.06;
  } else if (f >= 404 && f < 560) {
    // Leans forward intrigued (+4f after glass tear hits anvil)
    face = FACES.focus;
    armLift = 0.3;
  } else if (f >= 565 && f < 685) {
    // Disappointed/wincing at smoke cloud
    face = FACES.deadpan;
  } else if (f >= 730 && f < 984) {
    // Shocked gasp (+4f after untouched reveal & dent!)
    face = FACES.shock;
    armLift = 0.85;
  } else if (f >= 984 && f < 1470) {
    // Bursts out laughing clapping at hopping Blacksmith (+4f chain reaction!)
    face = FACES.laughWide;
    laughB = Math.abs(Math.sin((f - 984) * 0.4));
    armLift = 0.55 + 0.25 * laughB;
  } else if (f >= 1514 && f < 1615) {
    // Steps back worried when Blacksmith pinches tail
    face = FACES.duckFear;
    armLift = 0.7;
  } else if (f >= 1615 && f < 1815) {
    // Stunned wide-eyed clapping/impressed at explosion finale!
    face = f < 1732 ? FACES.shock : FACES.proud;
    armLift = f < 1732 ? 1.0 : 0.45;
  } else if (f >= 1815) {
    // Smoothly returns to resting KING.face before f1840 for seamless visual loop!
    face = KING.face;
    armLift = 0;
  }

  return stance({
    at: KING_AT,
    groundY: KING_GROUND_D,
    turn,
    weight: 1,
    lean: [0, 0.06 * armLift - 0.08 * laughB],
    coat: 0.22 * Math.sin(f * 0.08),
    head: { turn: 0.14, tilt: headTilt - 0.1 * laughB, dy: 0.06 * laughB },
    handR: [0.46, 0.46 + 0.55 * armLift, 0.28 + 0.18 * armLift],
    handL: [-0.46, 0.44 + 0.52 * armLift, 0.26 + 0.18 * armLift],
    elbowR: dl(turn, 0.9, -0.1, -0.2),
    elbowL: dl(turn, -0.9, -0.1, -0.2),
    face: { ...face, blink: Math.max(face.blink ?? 0, blink) },
  });
}

/** Returns exact world/courtyard-metres hand anchors of Glassmaker & Blacksmith so FX props lock to hands with 0 px gap! */
export function handAnchorsM(f: number) {
  const gm = glassmakerPose(f);
  const bs = blacksmithPose(f);
  return {
    gmHandR: [gm.handR[0] * D_SCALE, gm.handR[1] * D_SCALE, gm.handR[2] * D_SCALE] as [number, number, number],
    bsHandR: [bs.handR[0] * D_SCALE, bs.handR[1] * D_SCALE, bs.handR[2] * D_SCALE] as [number, number, number],
    bsHandL: [bs.handL[0] * D_SCALE, bs.handL[1] * D_SCALE, bs.handL[2] * D_SCALE] as [number, number, number],
  };
}

export const getCastAt = (f: number) => [
  { id: "glassmaker", pose: glassmakerPose(f), style: GLASSMAKER.style },
  {
    id: "blacksmith",
    pose: blacksmithPose(f),
    style: f >= 1732 ? BLACKSMITH_DUSTED.style : BLACKSMITH.style,
  },
  { id: "king", pose: kingPose(f), style: KING.style },
];
