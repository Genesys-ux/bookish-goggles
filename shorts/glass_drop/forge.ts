// Glass Drop Short · FORGE COURTYARD SET:
// Complete sunlit coastal medieval royal forge courtyard: cobblestone terrace, limestone cliff,
// crenellated parapet overlooking the sea, stone hearth forge + chimney + roaring fire + smoke + embers + bellows,
// timber canopy with hanging ROYAL FORGE sign, KING'S ARMORY archway + steps + fluttering crimson cloth banners,
// foreground dark-timber horseshoe rack frame, distant royal coastal citadel, and wheeling seagulls.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, paintedMetal, paintedStone, flatPaint } from "../../kit/painted_wood";
import { cloth, type Cloth, type Drawing } from "../../kit/cloth";
import { Ropes, ropeMat } from "../../kit/rope";
import { paintedCobble, paintedBrick, paintedSign } from "./props";
import { FORGE, KING_STEPS, SEA_Y } from "./layout";

const shadowed = <T extends THREE.Object3D>(g: T) => {
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return g;
};

/** Heraldic royal crimson & gold cloth banner drawing */
const paintRoyalBanner: Drawing = (g, W, H) => {
  g.fillStyle = "#b82832";
  g.fillRect(0, 0, W, H);
  // Subtle vertical woven stripes
  g.fillStyle = "rgba(255,215,140,0.08)";
  for (let x = 0; x < W; x += W / 8) g.fillRect(x, 0, W / 16, H);
  // Gold border trim
  g.strokeStyle = "#f2c24a";
  g.lineWidth = Math.max(12, W * 0.055);
  g.strokeRect(W * 0.06, H * 0.04, W * 0.88, H * 0.90);
  // Simple bold gold crown emblem in center
  const cx = W / 2, cy = H * 0.44, s = W * 0.28;
  g.fillStyle = "#ffd14d";
  g.strokeStyle = "#2b1614";
  g.lineWidth = Math.max(6, W * 0.025);
  g.beginPath();
  g.moveTo(cx - s, cy + s * 0.55);
  g.lineTo(cx - s * 1.05, cy - s * 0.35);
  g.lineTo(cx - s * 0.42, cy + s * 0.08);
  g.lineTo(cx, cy - s * 0.58);
  g.lineTo(cx + s * 0.42, cy + s * 0.08);
  g.lineTo(cx + s * 1.05, cy - s * 0.35);
  g.lineTo(cx + s, cy + s * 0.55);
  g.closePath();
  g.fill();
  g.stroke();
  // Bottom swallowtail accent stripe
  g.fillStyle = "#f2c24a";
  g.fillRect(W * 0.14, H * 0.76, W * 0.72, H * 0.05);
};

export type ForgeSet = ReturnType<typeof buildForgeCourtyard>;

export const buildForgeCourtyard = () => {
  const g = new THREE.Group();

  // Shared painted materials (clean, bright, varied cool-stone vs warm-brick/wood harmony)
  const cobbleM = paintedCobble(11);
  const stoneM = paintedStone({ base: "#92a0b0", metres: 4.5, cracks: 10, seed: 5, rough: 0.88 });
  const stoneTrimM = paintedStone({ base: "#aeb8c6", metres: 3.5, cracks: 6, seed: 9, rough: 0.84 });
  const cliffM = paintedStone({ base: "#7e8e9e", metres: 9, cracks: 16, seed: 17, rough: 0.92 });
  const brickM = paintedBrick("#b85d44", 23);
  const timberM = paintedWood({ base: "#a26a36", width: 0.16, metres: 1.6, grain: 1.4, variation: 0.09 });
  const darkTimberM = paintedWood({ base: "#68442c", width: 0.16, metres: 1.5, grain: 1.2, variation: 0.08 });
  const roofSlateM = paintedMetal("#3a5982", { rough: 0.65, metal: 0.12 }); // cool cobalt roof tiles!
  const ironM = paintedMetal("#3d485a", { rough: 0.38, metal: 0.32 });
  const brassM = paintedMetal("#d8a63c", { rough: 0.28, metal: 0.42 });
  const leatherM = flatPaint("#683826", 0.86);
  const ivyDarkM = flatPaint("#3b7540", 0.85);
  const ivyMidM = flatPaint("#52944c", 0.82);
  const ivyBrightM = flatPaint("#6eb05a", 0.80);

  // =========================================================================
  // 1. COURTYARD COBBLESTONE FLOOR & COASTAL CLIFF BLUFF (noInk on floor!)
  // =========================================================================
  const floorGeo = new THREE.BoxGeometry(14.5, 0.3, 13.5);
  const floor = new THREE.Mesh(floorGeo, cobbleM);
  floor.position.set(0, -0.15, 0.4);
  floor.receiveShadow = true;
  floor.castShadow = false;
  floor.userData.noInk = true;
  g.add(floor);

  // Coastal stone promontory cliff skirt descending from courtyard floor down below SEA_Y (-4.2)
  const cliffB = new Builder();
  cliffB.box(15.2, 5.2, 14.2, cliffM, 0, -2.85, 0.4, 0.35);
  // Stepped sea-facing rocky ledges below parapet
  cliffB.box(16.6, 2.6, 3.2, cliffM, 0, -4.1, -6.2, 0.45, [0, 0.04, 0]);
  cliffB.box(5.4, 3.4, 4.2, cliffM, -6.8, -3.5, -5.8, 0.4, [0, 0.25, 0]);
  cliffB.box(5.8, 3.0, 4.5, cliffM, 6.8, -3.8, -5.6, 0.4, [0, -0.2, 0]);
  const cliffMesh = cliffB.done(false);
  cliffMesh.userData.noInk = true;
  g.add(cliffMesh);

  // =========================================================================
  // 2. CRENELLATED COASTAL PARAPET WALL & ROYAL VIEWING STEPS
  // =========================================================================
  const wallB = new Builder();
  // Low coastal parapet wall along z = -4.65 (kept low at 0.68 m so sparkling turquoise sea & citadel shine widely above it!)
  wallB.box(13.8, 0.68, 0.56, stoneM, 0, 0.34, -4.65, 0.04);
  wallB.box(14.0, 0.10, 0.66, stoneTrimM, 0, 0.72, -4.65, 0.025);
  // Crenellations / merlons spaced widely so sea view stays open in center!
  for (const mx of [-5.8, -4.1, -0.55, 1.05, 4.8, 6.2]) {
    wallB.box(0.76, 0.38, 0.54, stoneM, mx, 0.96, -4.65, 0.03);
    wallB.box(0.84, 0.08, 0.62, stoneTrimM, mx, 1.18, -4.65, 0.02);
  }
  // West low boundary wall (frames Glassworks side)
  wallB.box(0.56, 1.15, 9.6, stoneM, -5.2, 0.575, 0.2, 0.04);
  wallB.box(0.66, 0.11, 9.8, stoneTrimM, -5.2, 1.18, 0.2, 0.025);

  // Royal Viewing Steps (North-West, where the King stands!)
  const [kx, kz] = KING_STEPS.at;
  wallB.box(KING_STEPS.w + 0.32, 0.18, KING_STEPS.d + 0.34, stoneTrimM, kx, 0.09, kz + 0.14, 0.02);
  wallB.box(KING_STEPS.w, KING_STEPS.topY, KING_STEPS.d, stoneTrimM, kx, KING_STEPS.topY / 2, kz, 0.02);

  // Stone Courtyard Archway behind the King's steps framing the ocean & citadel!
  const archX = -2.35, archZ = -4.55;
  wallB.box(0.68, 3.15, 0.72, stoneM, archX - 1.35, 1.575, archZ, 0.04);
  wallB.box(0.68, 3.15, 0.72, stoneM, archX + 1.35, 1.575, archZ, 0.04);
  // Stone pillar capitals
  wallB.box(0.82, 0.18, 0.84, stoneTrimM, archX - 1.35, 3.15, archZ, 0.025);
  wallB.box(0.82, 0.18, 0.84, stoneTrimM, archX + 1.35, 3.15, archZ, 0.025);
  // Arch lintel & stepped gable cap
  wallB.box(3.55, 0.56, 0.74, stoneM, archX, 3.48, archZ, 0.04);
  wallB.box(3.75, 0.14, 0.84, stoneTrimM, archX, 3.80, archZ, 0.025);
  // Keystone
  wallB.box(0.42, 0.68, 0.82, stoneTrimM, archX, 3.48, archZ, 0.025);
  g.add(shadowed(wallB.done()));

  // Emissive English sign "KING'S ARMORY" mounted cleanly >= 4.5 cm in front of the arch lintel
  const armorySign = paintedSign("KING'S ARMORY", 1.72, 0.38, { bg: "#203d78", border: "#f2c64b", fg: "#fff9ea" });
  armorySign.position.set(archX, 3.48, archZ + 0.46);
  g.add(armorySign);

  // Coastal ivy & moss clusters draping over the stone parapet, arch shoulders & courtyard corners (brings vibrant green accents!)
  const ivyB = new Builder();
  const ivyTufts: Array<[number, number, number, number, THREE.Material]> = [
    // Archway left & right shoulders + vines trailing down pillars
    [archX - 1.58, 3.88, archZ + 0.12, 0.30, ivyMidM],
    [archX - 1.25, 3.92, archZ + 0.18, 0.24, ivyBrightM],
    [archX - 1.65, 3.55, archZ + 0.24, 0.22, ivyDarkM],
    [archX - 1.52, 3.18, archZ + 0.28, 0.18, ivyMidM],
    [archX + 1.48, 3.86, archZ + 0.12, 0.28, ivyMidM],
    [archX + 1.65, 3.52, archZ + 0.22, 0.22, ivyDarkM],
    [archX + 1.38, 3.22, archZ + 0.28, 0.18, ivyBrightM],
    // Parapet merlons & coastal wall tufts (seated right on lowered parapet!)
    [-0.55, 1.24, -4.45, 0.24, ivyMidM],
    [-0.28, 1.14, -4.38, 0.18, ivyBrightM],
    [-0.78, 0.86, -4.34, 0.22, ivyDarkM],
    [0.85, 1.24, -4.46, 0.25, ivyMidM],
    [1.15, 1.08, -4.36, 0.20, ivyDarkM],
    [0.52, 0.78, -4.35, 0.18, ivyBrightM],
    [-3.95, 1.24, -4.42, 0.26, ivyMidM],
    // Lush potted/corner coastal shrub near west wall & arch base
    [-4.35, 0.45, -3.55, 0.46, ivyDarkM],
    [-4.05, 0.58, -3.45, 0.36, ivyMidM],
    [-4.25, 0.78, -3.52, 0.28, ivyBrightM],
    [-1.22, 0.25, -4.18, 0.26, ivyMidM],
    [-0.98, 0.18, -4.12, 0.20, ivyBrightM],
  ];
  for (const [ix, iy, iz, ir, im] of ivyTufts) {
    ivyB.ball(ir, im, ix, iy, iz, [1.2, 0.85, 1.05]);
  }
  g.add(shadowed(ivyB.done()));

  // =========================================================================
  // 3. ZONE C: STONE HEARTH FORGE FURNACE, CHIMNEY, BELLOWS & TIMBER CANOPY
  // =========================================================================
  const forgeGroup = new THREE.Group();
  forgeGroup.position.set(FORGE.at[0], 0, FORGE.at[1]);
  forgeGroup.rotation.y = FORGE.rotY;

  const fB = new Builder();
  // Dressed stone hearth base (2.2 m wide × 1.05 m high × 1.45 m deep)
  fB.box(2.25, 1.02, 1.48, stoneM, 0, 0.51, 0, 0.04);
  fB.box(2.38, 0.10, 1.58, stoneTrimM, 0, 1.04, 0, 0.025);
  // Arched terracotta brick firebox side piers + back wall
  fB.box(0.48, 1.32, 1.32, brickM, -0.82, 1.72, -0.02, 0.03);
  fB.box(0.48, 1.32, 1.32, brickM, 0.82, 1.72, -0.02, 0.03);
  fB.box(1.96, 1.32, 0.42, brickM, 0, 1.72, -0.48, 0.03);
  // Firebox brick hood & tapered chimney (shortened 0.75 m so crown + smoke sit comfortably inside upper frame!)
  fB.box(2.20, 0.46, 1.44, brickM, 0, 2.58, -0.02, 0.04);
  fB.box(2.32, 0.12, 1.56, stoneTrimM, 0, 2.84, -0.02, 0.025);
  fB.box(1.48, 0.75, 1.12, brickM, 0, 3.25, -0.14, 0.04);
  fB.box(1.04, 1.62, 0.90, brickM, 0, 4.38, -0.18, 0.04);
  // Corbeled stone chimney crown at y = 5.36
  fB.box(1.22, 0.20, 1.06, stoneTrimM, 0, 5.24, -0.18, 0.025);
  fB.box(0.90, 0.18, 0.76, stoneM, 0, 5.40, -0.18, 0.025);

  // Timber portico canopy framing the forge hearth + slanted cobalt-blue slate awning roof!
  for (const px of [-1.45, 1.45]) {
    fB.box(0.16, 3.25, 0.16, timberM, px, 1.625, 1.05, 0.02);
    // Diagonal timber knee braces
    fB.box(0.11, 0.72, 0.11, timberM, px * 0.78, 2.95, 1.05, 0.015, [0, 0, px > 0 ? -0.78 : 0.78]);
  }
  fB.box(3.30, 0.20, 0.20, timberM, 0, 3.25, 1.05, 0.02);
  // Slanted roof rafters & cool slate blue roof deck (adds strong cool accent balancing warm terracotta brick!)
  fB.box(3.45, 0.14, 1.72, roofSlateM, 0, 3.46, 0.45, 0.025, [0.22, 0, 0]);
  fB.box(3.52, 0.09, 0.14, timberM, 0, 3.27, 1.28, 0.015);

  // Leather & oak forge bellows beside the hearth (+X side)
  fB.box(0.68, 0.05, 0.44, timberM, 1.25, 1.26, 0.28, 0.01, [0, -0.35, 0.14]);
  fB.box(0.68, 0.05, 0.44, timberM, 1.25, 1.48, 0.28, 0.01, [0, -0.35, -0.12]);
  fB.box(0.56, 0.20, 0.36, leatherM, 1.26, 1.37, 0.28, 0.03, [0, -0.35, 0]);
  fB.cyl(0.038, 0.42, brassM, 0.84, 1.28, 0.18, [0, -0.35, Math.PI / 2], 12, 0.022);
  // Iron tongs & horseshoe rack on left timber post
  fB.box(0.46, 0.06, 0.06, ironM, -1.45, 1.65, 1.15, 0.01);
  for (const tx of [-1.60, -1.45, -1.30]) {
    fB.cyl(0.014, 0.56, ironM, tx, 1.36, 1.16, [0, 0, 0.05], 8);
  }
  forgeGroup.add(shadowed(fB.done()));

  // Hanging bold emissive signboard "ROYAL FORGE" dangling on chains beneath canopy beam
  const forgeSign = paintedSign("ROYAL FORGE", 1.56, 0.38, { bg: "#8c2620", border: "#f5c249", fg: "#fff7e2" });
  forgeSign.position.set(0, 2.86, 1.12);
  forgeGroup.add(forgeSign);
  const signChains = new Ropes();
  signChains.line([new THREE.Vector3(-0.55, 3.16, 1.12), new THREE.Vector3(-0.55, 3.04, 1.12)], 0.014);
  signChains.line([new THREE.Vector3(0.55, 3.16, 1.12), new THREE.Vector3(0.55, 3.04, 1.12)], 0.014);
  forgeGroup.add(signChains.mesh(ironM));

  // =========================================================================
  // 4. LIVING ELEMENT: LUMPY CHARCOAL MOUND, SCULPTED CURVED FLAMES & LEFT-CURLING SMOKE
  // =========================================================================
  const coalDarkM = flatPaint("#2b262e", 0.92);
  const coalHotM = new THREE.MeshStandardMaterial({
    color: "#ff6614",
    emissive: new THREE.Color("#ff4206"),
    emissiveIntensity: 2.2,
    roughness: 0.48,
  });
  const coalGoldM = new THREE.MeshStandardMaterial({
    color: "#ffaa24",
    emissive: new THREE.Color("#ff7e0c"),
    emissiveIntensity: 2.0,
    roughness: 0.4,
  });
  const coalB = new Builder();
  // Dark lumpy charcoal mound base + glowing coal nuggets nestled among them
  const moundSpecs: Array<[number, number, number, number, THREE.Material]> = [
    [0.0, 1.13, 0.04, 0.32, coalDarkM],
    [-0.36, 1.12, 0.06, 0.24, coalDarkM],
    [0.36, 1.12, 0.04, 0.25, coalDarkM],
    [-0.18, 1.14, 0.24, 0.18, coalDarkM],
    [0.20, 1.14, 0.22, 0.19, coalDarkM],
    [0.0, 1.19, 0.14, 0.14, coalHotM],
    [-0.22, 1.17, 0.12, 0.12, coalHotM],
    [0.22, 1.18, 0.10, 0.13, coalHotM],
    [-0.08, 1.21, 0.22, 0.09, coalGoldM],
    [0.12, 1.20, 0.20, 0.09, coalGoldM],
    [-0.34, 1.15, 0.18, 0.08, coalHotM],
    [0.34, 1.15, 0.16, 0.08, coalHotM],
  ];
  for (const [cx, cy, cz, cr, cm] of moundSpecs) {
    coalB.ball(cr, cm, cx, cy, cz, [1.25, 0.55, 1.05]);
  }
  const coalMound = coalB.done(false);
  coalMound.userData.noInk = true;
  forgeGroup.add(coalMound);

  // Visible practical warm firelight emanating right from the sculpted flames!
  const fireLight = new THREE.PointLight("#ff8a2a", 2.4, 7.5, 1.7);
  fireLight.position.set(0, 1.52, 0.28);
  forgeGroup.add(fireLight);

  // Sculpted curved S-shaped teardrop flame tongues (built from tapered Lathe/custom curved ribbons — zero primitive cones!)
  const makeCurvedFlame = (h: number, rBase: number, bend: number) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(bend * 0.45, h * 0.32, bend * 0.12),
      new THREE.Vector3(-bend * 0.35, h * 0.68, -bend * 0.08),
      new THREE.Vector3(bend * 0.55, h, 0),
    ]);
    const tub = 14, radSeg = 10;
    const frames = curve.computeFrenetFrames(tub, false);
    const pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= tub; i++) {
      const u = i / tub;
      const pt = curve.getPointAt(u);
      // Teardrop profile: plump rounded belly at u = 0.25 tapering smoothly to pointed flame tip at u = 1
      const r = rBase * Math.sin(Math.pow(u, 0.58) * Math.PI) * (1 - 0.18 * u);
      const Nv = frames.normals[i], Bv = frames.binormals[i];
      for (let j = 0; j <= radSeg; j++) {
        const a = (j / radSeg) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        pos.push(
          pt.x + r * (ca * Nv.x + sa * Bv.x),
          pt.y + r * (ca * Nv.y + sa * Bv.y),
          pt.z + r * (ca * Nv.z + sa * Bv.z)
        );
      }
    }
    for (let i = 0; i < tub; i++) {
      for (let j = 0; j < radSeg; j++) {
        const a = i * (radSeg + 1) + j;
        const b = a + radSeg + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  };

  const flameRedM = new THREE.MeshBasicMaterial({ color: "#ee5a18" });
  const flameMidM = new THREE.MeshBasicMaterial({ color: "#ffa222" });
  const flameCoreM = new THREE.MeshBasicMaterial({ color: "#fff086" });
  const flames: Array<{ m: THREE.Mesh; baseH: number; phase: number; bx: number; bz: number }> = [];
  const flameSpecs: Array<[number, number, number, number, number, THREE.Material]> = [
    [0.0, 0.04, 0.26, 0.78, 0.09, flameRedM],
    [-0.26, 0.04, 0.20, 0.62, -0.08, flameRedM],
    [0.26, 0.06, 0.20, 0.64, 0.08, flameRedM],
    [-0.06, 0.10, 0.20, 0.64, -0.06, flameMidM],
    [0.14, 0.10, 0.18, 0.56, 0.07, flameMidM],
    [0.02, 0.16, 0.14, 0.44, 0.04, flameCoreM],
    [-0.14, 0.15, 0.11, 0.36, -0.05, flameCoreM],
  ];
  flameSpecs.forEach(([fx, fz, fr, fh, bend, mat], idx) => {
    const fm = new THREE.Mesh(makeCurvedFlame(fh, fr, bend), mat);
    fm.position.set(fx, 1.18, fz);
    fm.userData.noInk = true;
    forgeGroup.add(fm);
    flames.push({ m: fm, baseH: fh, phase: idx * 1.37, bx: fx, bz: fz });
  });

  // 10 glowing rising hearth sparks
  const sparkM = new THREE.MeshBasicMaterial({ color: "#ffd84a" });
  const hearthSparks: Array<{ m: THREE.Mesh; phase: number; rx: number; rz: number }> = [];
  for (let i = 0; i < 10; i++) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), sparkM);
    sp.userData.noInk = true;
    forgeGroup.add(sp);
    hearthSparks.push({ m: sp, phase: i * 0.63, rx: ((i * 37) % 11 - 5) * 0.08, rz: ((i * 53) % 7 - 3) * 0.07 });
  }

  // 5 airy sunlit-cream billowy cartoon chimney smoke puffs curling gently LEFTWARD (-X) across the upper blue sky!
  const smokeM = new THREE.MeshStandardMaterial({
    color: "#f4f8fc",
    emissive: new THREE.Color("#dbe8f5"),
    emissiveIntensity: 0.45,
    roughness: 0.96,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const smokePuffs: Array<{ m: THREE.Group; mats: THREE.MeshStandardMaterial[]; offset: number }> = [];
  for (let i = 0; i < 5; i++) {
    const grp = new THREE.Group();
    const mats: THREE.MeshStandardMaterial[] = [];
    // Each puff is a soft asymmetric 3-lobe cloudlet so it reads as airy smoke rather than stacked discs!
    for (const [lx, ly, lz, lr] of [
      [0, 0, 0, 0.24],
      [-0.16, 0.06, 0.04, 0.18],
      [0.14, -0.04, -0.03, 0.16],
    ]) {
      const mat = smokeM.clone();
      const sp = new THREE.Mesh(new THREE.SphereGeometry(lr, 12, 10), mat);
      sp.position.set(lx, ly, lz);
      sp.userData.noInk = true;
      grp.add(sp);
      mats.push(mat);
    }
    grp.userData.noInk = true;
    forgeGroup.add(grp);
    smokePuffs.push({ m: grp, mats, offset: i / 5 });
  }

  g.add(forgeGroup);

  // =========================================================================
  // 5. LIVING ELEMENT: FLUTTERING ROYAL CLOTH BANNERS (kit/cloth.ts)
  // =========================================================================
  const banners: Cloth[] = [];
  const bannerPoles = new Builder();
  const bannerSpecs: Array<[number, number, number, number]> = [
    [-3.70, 0, -4.45, 0.15],
    [-1.00, 0, -4.45, -0.10],
  ];
  for (const [bx, by, bz, rotY] of bannerSpecs) {
    bannerPoles.cyl(0.045, 3.65, timberM, bx, by + 1.825, bz, [0, 0, 0], 10);
    bannerPoles.ball(0.085, brassM, bx, by + 3.68, bz);
    bannerPoles.cyl(0.032, 0.88, timberM, bx + 0.44, by + 3.45, bz, [0, 0, Math.PI / 2], 8);
    const bCloth = cloth({
      corners: [
        [0, -1.48],
        [0.82, -1.48],
        [0.82, 0],
        [0, 0],
      ],
      drawing: paintRoyalBanner,
      belly: 0.14,
      wind: 0.65,
      seg: [12, 16],
      px: [256, 512],
      boltRope: 0.012,
    });
    bCloth.position.set(bx + 0.03, by + 3.44, bz + 0.02);
    bCloth.rotation.y = rotY;
    bCloth.userData.noInk = true;
    g.add(bCloth);
    banners.push(bCloth);
  }
  g.add(shadowed(bannerPoles.done()));

  // =========================================================================
  // 6. FOREGROUND DEPTH LAYER 5 (dark timber pergola framing portrait edges + hanging horseshoes + lower corner crate/barrel)
  // =========================================================================
  const fgB = new Builder();
  // Overhead dark pergola beam & angled corner braces visibly cutting the top corners of the 9:16 portrait!
  fgB.box(0.24, 3.65, 0.24, darkTimberM, -1.78, 1.825, 3.22, 0.025);
  fgB.box(0.24, 3.65, 0.24, darkTimberM, 1.78, 1.825, 3.22, 0.025);
  fgB.box(4.25, 0.24, 0.26, darkTimberM, 0, 3.05, 3.22, 0.025);
  // Diagonal dark timber braces reaching slightly into top-left and top-right corners
  fgB.box(0.16, 0.95, 0.16, darkTimberM, -1.28, 2.74, 3.22, 0.018, [0, 0, -0.78]);
  fgB.box(0.16, 0.95, 0.16, darkTimberM, 1.28, 2.74, 3.22, 0.018, [0, 0, 0.78]);
  // Hanging forged iron horseshoe bar suspended cleanly inside S03's upper foreground corner!
  fgB.box(0.95, 0.06, 0.06, ironM, 1.05, 2.34, 3.10, 0.01);
  for (const hx of [0.76, 1.04, 1.32]) {
    fgB.cyl(0.010, 0.68, ironM, hx, 2.70, 3.10, [0, 0, 0], 6);
    fgB.put(new THREE.TorusGeometry(0.075, 0.017, 8, 16, Math.PI * 1.45), ironM, [hx, 2.18, 3.10], [0, 0, Math.PI * 0.78]);
  }
  // Dark wooden foreground crate & barrel silhouettes grazing lower-left & lower-right corners (breaks empty cobbles + adds Layer 5 parallax!)
  fgB.box(0.76, 0.62, 0.68, darkTimberM, -1.32, 0.31, 3.12, 0.02, [0, 0.26, 0]);
  fgB.box(0.80, 0.06, 0.72, ironM, -1.32, 0.56, 3.12, 0.01, [0, 0.26, 0]);
  fgB.cyl(0.32, 0.64, darkTimberM, 1.28, 0.32, 3.08, [0, 0, 0], 18, 0.30);
  fgB.cyl(0.33, 0.05, ironM, 1.28, 0.54, 3.08, [0, 0, 0], 18);
  fgB.cyl(0.33, 0.05, ironM, 1.28, 0.16, 3.08, [0, 0, 0], 18);
  const fgMesh = shadowed(fgB.done());
  g.add(fgMesh);

  // Coiled rope resting neatly beside the lower-left foreground crate
  const fgRopes = new Ropes();
  fgRopes.coil([-0.74, 0, 3.18], 0.30, 5, 0.018);
  g.add(fgRopes.mesh(ropeMat("#a67c46")));

  // =========================================================================
  // 7. FAR BACKGROUND DEPTH LAYER 2: ATMOSPHERIC HEADLAND, ROYAL CITADEL & READABLE SEAGULLS
  // =========================================================================
  const vista = new THREE.Group();
  const vB = new Builder();
  // Smooth, low-chroma atmospheric tones so headland + citadel clearly sit far across the turquoise sea!
  const distantCliffM = flatPaint("#9db6cc", 0.94);
  const distantTurfM = flatPaint("#6f9e74", 0.92);
  const castleStoneM = flatPaint("#dce6f0", 0.88);
  const castleRoofM = flatPaint("#5282b8", 0.72);

  // Shifted cleanly to z = -102, x = -46 and tapered lower so sparkling turquoise sea shines unobstructed through KING'S ARMORY arch!
  vB.box(34, 10, 20, distantCliffM, -46, SEA_Y + 3.0, -102, 2.8, [0, 0.22, 0]);
  vB.box(32, 2.2, 18, distantTurfM, -46, SEA_Y + 8.4, -102, 1.2, [0, 0.22, 0]);
  // Fairytale Royal Citadel silhouette perched cleanly on the distant headland
  vB.box(12, 7.5, 7, castleStoneM, -44, SEA_Y + 12.6, -101, 0.25);
  for (const [tx, tz, th, tr] of [
    [-51, -99, 11.5, 2.2],
    [-37, -99, 10.5, 2.0],
    [-44, -103, 15.0, 2.7],
  ] as const) {
    vB.cyl(tr, th, castleStoneM, tx, SEA_Y + 9.2 + th / 2, tz, [0, 0, 0], 14);
    vB.put(new THREE.ConeGeometry(tr * 1.22, tr * 2.3, 14), castleRoofM, [tx, SEA_Y + 9.2 + th + tr * 1.05, tz]);
  }
  // Small coastal islet on the far east horizon
  vB.box(16, 7, 12, distantCliffM, 34, SEA_Y + 1.2, -96, 2.2, [0, -0.3, 0]);
  vB.box(14, 1.8, 10, distantTurfM, 34, SEA_Y + 5.0, -96, 1.0, [0, -0.3, 0]);
  const vistaMesh = vB.done(false);
  vistaMesh.userData.noInk = true;
  vista.add(vistaMesh);
  g.add(vista);

  // 4 crisp readable white V-wing coastal seagulls wheeling visibly in the sky gap between archway and chimney!
  const gullM = new THREE.MeshBasicMaterial({ color: "#fffdf8", side: THREE.DoubleSide });
  const gulls: Array<{ grp: THREE.Group; lw: THREE.Mesh; rw: THREE.Mesh; radius: number; y: number; speed: number; phase: number; cx: number; cz: number }> = [];
  const wingGeo = new THREE.PlaneGeometry(0.95, 0.24);
  wingGeo.translate(0.475, 0, 0);
  const gullConfigs: Array<[number, number, number, number, number, number]> = [
    [-0.6, -16, 4.4, 5.4, 0.28, 0.4],
    [1.8, -22, 5.2, 6.2, 0.24, 2.1],
    [-2.4, -26, 6.5, 6.9, 0.22, 3.8],
    [0.5, -32, 7.5, 7.4, 0.20, 5.2],
  ];
  for (const [cx, cz, radius, y, speed, phase] of gullConfigs) {
    const gg = new THREE.Group();
    const lw = new THREE.Mesh(wingGeo, gullM);
    const rw = new THREE.Mesh(wingGeo, gullM);
    rw.scale.x = -1;
    lw.userData.noInk = true;
    rw.userData.noInk = true;
    gg.add(lw, rw);
    gg.userData.noInk = true;
    g.add(gg);
    gulls.push({ grp: gg, lw, rw, radius, y, speed, phase, cx, cz });
  }

  // =========================================================================
  // 8. PER-FRAME LIVING WORLD UPDATE
  // =========================================================================
  const update = (t: number, sun: THREE.Vector3, sunCol: THREE.Color, cam: THREE.Camera, windBoost = 1.0) => {
    // Flickering forge flames + practical firelight flicker (±4% per look_and_light.md)
    fireLight.intensity = 2.4 * (1 + 0.04 * Math.sin(t * 11.3) + 0.025 * Math.cos(t * 17.7));
    for (const fl of flames) {
      const k = 1 + 0.14 * Math.sin(t * 8.5 + fl.phase) + 0.08 * Math.cos(t * 13.1 + fl.phase * 2);
      fl.m.scale.set(1 + 0.06 * Math.cos(t * 9.2 + fl.phase), k, 1);
      fl.m.position.x = fl.bx + 0.025 * Math.sin(t * 7.2 + fl.phase) * windBoost;
      fl.m.rotation.z = 0.08 * Math.sin(t * 9.4 + fl.phase) * windBoost;
    }
    // Rising hearth embers
    for (const sp of hearthSparks) {
      const u = ((t * 0.65 + sp.phase) % 1 + 1) % 1;
      sp.m.position.set(sp.rx + 0.12 * Math.sin(t * 3.4 + sp.phase * 6), 1.32 + u * 1.45, sp.rz + 0.06 * Math.cos(t * 2.8 + sp.phase * 5));
      const sc = Math.sin(u * Math.PI) * 1.1;
      sp.m.scale.setScalar(Math.max(0.01, sc));
    }
    // Airy cloudlet chimney smoke puffs drifting smoothly LEFTWARD (-X) across the upper sky
    for (const sm of smokePuffs) {
      const u = ((t * 0.17 + sm.offset) % 1 + 1) % 1;
      sm.m.position.set(-u * 2.55 * windBoost + Math.sin(u * 4.5 + t) * 0.18, 5.56 + u * 2.15, -0.18 + u * 0.35);
      const sc = 0.62 + u * 1.45;
      sm.m.scale.set(sc * 1.18, sc * 0.88, sc);
      sm.m.rotation.z = u * 0.6;
      const op = Math.sin(u * Math.PI) * 0.48;
      for (const mat of sm.mats) mat.opacity = op;
    }
    // Fluttering cloth banners
    for (const b of banners) {
      b.update(t * windBoost, sun, sunCol, cam, 0.45);
    }
    // Wheeling coastal seagulls
    for (const gu of gulls) {
      const ang = t * gu.speed + gu.phase;
      const nx = gu.cx + Math.cos(ang) * gu.radius;
      const nz = gu.cz + Math.sin(ang) * gu.radius * 0.45;
      gu.grp.position.set(nx, gu.y + Math.sin(t * 1.4 + gu.phase) * 0.32, nz);
      gu.grp.rotation.y = -ang;
      const flap = 0.44 * Math.sin(t * 5.6 + gu.phase * 3);
      gu.lw.rotation.z = flap;
      gu.rw.rotation.z = -flap;
    }
  };

  return { g, forgeGroup, fireLight, banners, update };
};
