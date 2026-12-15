// Glass Drop Short · THE CAST (data only — styles and ≥15 expressive Face presets, character_sheet.md).
// 2-4 big saturated shapes per character, distinct hats/hair, at most one mark on the face, zero nose/blush.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const SKIN = "#FFF6EC";
const SKIN_SHADE: [number, number, number] = [0.85, 0.81, 0.95]; // cool lilac daylight shade (character_sheet.md §8)
const BASE = {
  stripeA: "#168B8E",
  stripeB: "#F8EFE2",
  bandana: "#B8282A",
  dots: "#F6CA58",
  skin: SKIN,
  skinShade: SKIN_SHADE,
};

export interface CastMember {
  id: string;
  style: Style3;
  face: Face;
}

/** 1. THE GLASSMAKER (nameless hero "he"): vibrant teal-turquoise tunic, cream linen artisan apron, warm brown belt, tousled dark chestnut hair */
export const GLASSMAKER: CastMember = {
  id: "glassmaker",
  style: {
    ...BASE,
    width: 0.96,
    clothes: [
      { t: "plain", color: "#0F8A92" },
      { t: "panel", s0: 0.08, s1: 0.96, a: 0.72, color: "#F4E8D6" },
      { t: "band", s0: 0.34, s1: 0.45, color: "#8B5028" },
      { t: "buttons", ang: 0, s0: 0.62, s1: 0.84, n: 2, r: 0.036, color: "#E6B23C" },
    ],
    hat: null,
    hair: { color: "#442B20", theta: 0.98, amp: 0.14, spikes: 7, tufts: 5, vol: 0.13 },
    seed: 101,
  },
  face: { eyes: "moon", lid: 0.56, mouth: "smirk", mouthTilt: 0.08, brows: { ang: 0.06, height: 0.01 }, eyesY: 0.025 },
};

/** 2. THE ROYAL BLACKSMITH (mocker): burly broad frame, rich crimson smith tunic, dark leather forge apron, gold buckle belt, spotted crimson bandana & proud mustache */
export const BLACKSMITH: CastMember = {
  id: "blacksmith",
  style: {
    ...BASE,
    width: 1.18,
    size: 1.07,
    bandana: "#BD2828",
    dots: "#F4C452",
    clothes: [
      { t: "plain", color: "#C8322E" },
      { t: "panel", s0: 0.06, s1: 1.02, a: 0.88, color: "#5C3522" },
      { t: "band", s0: 0.30, s1: 0.44, color: "#E6AF32" },
      { t: "buttons", ang: 0.44, s0: 0.82, s1: 0.94, n: 2, r: 0.038, color: "#E6AF32" },
      { t: "buttons", ang: -0.44, s0: 0.82, s1: 0.94, n: 2, r: 0.038, color: "#E6AF32" },
    ],
    // hat omitted -> kit draws the bold bandana!
    hair: { color: "#2D1E1B", theta: 0.78 },
    mark: { t: "mustache" },
    seed: 207,
  },
  face: { eyes: "moon", lid: 0.40, mouth: "teeth", mouthTilt: -0.10, brows: { ang: -0.18, height: -0.01 }, eyesY: 0.035 },
};

/** 2b. BLACKSMITH DUSTED (S20 climax payoff: caked head-to-toe in chalk-white glass powder!) */
export const BLACKSMITH_DUSTED: CastMember = {
  id: "blacksmith_dusted",
  style: {
    ...BLACKSMITH.style,
    skin: "#FFFFFF",
    skinShade: [0.88, 0.91, 0.97],
    bandana: "#E6EEF4",
    dots: "#FFFFFF",
    clothes: [
      { t: "plain", color: "#E2EBF2" },
      { t: "panel", s0: 0.06, s1: 1.02, a: 0.88, color: "#CFDCE6" },
      { t: "band", s0: 0.30, s1: 0.44, color: "#E8D9B5" },
      { t: "buttons", ang: 0.44, s0: 0.82, s1: 0.94, n: 2, r: 0.038, color: "#F2EFE8" },
      { t: "buttons", ang: -0.44, s0: 0.82, s1: 0.94, n: 2, r: 0.038, color: "#F2EFE8" },
    ],
    hair: { color: "#DCE6EE", theta: 0.78 },
  },
  face: { eyes: "O", mouth: "line", mouthScale: 0.9, brows: { ang: 0.14, height: 0.04 }, eyesY: 0.03 },
};

/** 3. THE KING (witness on courtyard steps): cobalt royal robe, crimson inner vest, white ermine fur collar, sweeping coat tail, gold-trimmed royal hat & mustache */
export const KING: CastMember = {
  id: "king",
  style: {
    ...BASE,
    width: 1.12,
    size: 1.04,
    clothes: [
      { t: "plain", color: "#1C4BB6" },
      { t: "open", s0: 0.42, s1: 1.18, a0: 0.12, a1: 0.30, inner: "#C92E36" },
      { t: "band", s0: 0.30, s1: 0.44, color: "#F2BD34" },
      { t: "buttons", ang: 0.46, s0: 0.58, s1: 0.90, n: 3, r: 0.038, color: "#F2BD34" },
      { t: "buttons", ang: -0.46, s0: 0.58, s1: 0.90, n: 3, r: 0.038, color: "#F2BD34" },
    ],
    hat: { t: "tricorn", color: "#E0A422", trim: "#FFF3B0" },
    hair: { color: "#524648", theta: 0.76 },
    furCollar: { color: "#FAF5EE", s: 1.08, thick: 0.14 },
    coatTail: { color: "#1C4BB6", lining: "#C92E36", length: 0.65 },
    mark: { t: "mustache" },
    seed: 309,
  },
  face: { eyes: "moon", lid: 0.46, mouth: "line", mouthTilt: -0.06, brows: { ang: -0.10, height: 0.0 }, eyesY: 0.03 },
};

// ---------- expressive face catalogue (15 distinct faces, acting_and_poses.md §3 >= 13!) ----------
export const FACES: Record<string, Face> = {
  focus: { eyes: "moon", lid: 0.48, mouth: "line", mouthScale: 0.75, brows: { ang: -0.12, height: -0.02 }, eyesY: 0.025 },
  smirk: { eyes: "moon", lid: 0.52, mouth: "smirk", mouthTilt: 0.12, brows: { ang: 0.10, height: 0.02 }, eyesY: 0.025 },
  proud: { eyes: "arc", mouth: "smile", mouthScale: 1.1, brows: { ang: 0.14, height: 0.04 }, eyesY: 0.02 },
  cool: { eyes: "moon", lid: 0.36, mouth: "smirk", mouthTilt: 0.06, brows: { ang: -0.04, height: 0.01 }, eyesY: 0.03 },
  deadpan: { eyes: "moon", lid: 0.42, mouth: "line", mouthScale: 0.85, brows: { ang: 0.0, height: 0.0 }, eyesY: 0.03 },
  laughWide: { eyes: "arc", mouth: "laugh", mouthOpen: 0.9, brows: { ang: 0.22, height: 0.06 }, eyesY: 0.02 },
  laughHard: { eyes: "chevron", mouth: "laugh", mouthOpen: 1.0, brows: { ang: 0.26, height: 0.07 }, eyesY: 0.02 },
  smug: { eyes: "moon", lid: 0.38, mouth: "teeth", mouthTilt: 0.14, brows: { ang: 0.14, height: 0.03 }, eyesY: 0.035 },
  grimace: { eyes: "chevron", mouth: "teeth", mouthTilt: -0.08, brows: { ang: -0.32, height: -0.04 }, eyesY: 0.03 },
  shock: { eyes: "O", mouth: "o", mouthOpen: 0.95, brows: { ang: 0.28, height: 0.09 }, eyesY: 0.02 },
  ringGlare: { eyes: "ring", mouth: "teeth", mouthTilt: -0.14, brows: { ang: -0.34, height: -0.05 }, eyesY: 0.03 },
  rage: { eyes: "ring", mouth: "laugh", mouthOpen: 0.85, brows: { ang: -0.40, height: -0.06 }, eyesY: 0.03 },
  painHop: { eyes: "chevron", mouth: "wavy", mouthScale: 1.15, brows: { ang: 0.25, height: 0.06 }, eyesY: 0.025 },
  sneer: { eyes: "moon", lid: 0.34, mouth: "smirk", mouthTilt: -0.18, brows: { ang: -0.22, height: -0.01 }, eyesY: 0.035 },
  duckFear: { eyes: "O", mouth: "wavy", mouthScale: 0.9, brows: { ang: 0.26, height: 0.08 }, eyesY: 0.02 },
  soakedBlink: { eyes: "O", mouth: "line", mouthScale: 0.78, brows: { ang: 0.12, height: 0.04 }, eyesY: 0.03 },
};
