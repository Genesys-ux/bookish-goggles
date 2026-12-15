// Glass Drop Short · THE WORLD: coastal sea + sunlit lights + forge courtyard + hero props + ink outlines + chars group.
import * as THREE from "three";
import { staticFile } from "remotion";
import { Sea } from "../../kit/sea";
import { inkOutline, INK } from "../../kit/ink";
import { texBase, texturesReady } from "../../kit/materials";
import { ropeTime } from "../../kit/rope";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import { mountLights, skyUrls, type Hour, type Lights } from "./lights";
import { buildForgeCourtyard } from "./forge";
import {
  buildHeroAnvil,
  buildGlassDrop,
  buildSledgehammer,
  buildQuenchBucket,
  buildQuenchTrough,
  buildGlassWorkbench,
  buildOakBarrel,
  buildWarningPost,
  buildCourtyardMicroProps,
} from "./props";
import { buildCutawayStage } from "./cutaway";
import { buildStoryFX } from "./fx";
import { ANVIL, BENCH, BUCKET, TROUGH, PROP_BARREL, SEA_Y, D_SCALE, FORGE } from "./layout";

export type HourMix = { a: Hour; b?: Hour; k?: number };
export type World = ReturnType<typeof mountWorld>;

export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  texBase(staticFile("tex/"));
  gl.toneMapping = THREE.NeutralToneMapping; // Painted colors stay crisp and faithful (never muddy/grey)
  gl.toneMappingExposure = 1.0;
  gl.localClippingEnabled = true;

  const root = new THREE.Group();
  const L: Lights = mountLights(scene, gl);
  const sea = new Sea(root); // Sea renders at world y = 0; courtyard sits elevated at y = -SEA_Y (+4.2 m)

  const courtyard = new THREE.Group();
  courtyard.position.set(0, -SEA_Y, 0);
  root.add(courtyard);

  // 1. Main Coastal Forge Courtyard architecture & living elements
  const forge = buildForgeCourtyard();
  courtyard.add(forge.g);

  // 2. Hero Courtyard Props placed strictly from layout.ts constants
  const propsGroup = new THREE.Group();

  const anvil = buildHeroAnvil();
  anvil.position.set(ANVIL.at[0], 0, ANVIL.at[1]);
  propsGroup.add(anvil);

  const bench = buildGlassWorkbench();
  bench.position.set(BENCH.at[0], 0, BENCH.at[1]);
  bench.rotation.y = BENCH.rotY;
  propsGroup.add(bench);

  const bucket = buildQuenchBucket();
  bucket.position.set(BUCKET.at[0], 0, BUCKET.at[1]);
  propsGroup.add(bucket);

  const trough = buildQuenchTrough();
  trough.position.set(TROUGH.at[0], 0, TROUGH.at[1]);
  trough.rotation.y = TROUGH.rotY;
  propsGroup.add(trough);

  const barrel1 = buildOakBarrel(PROP_BARREL.height, "#c2823e");
  barrel1.position.set(PROP_BARREL.at[0], 0, PROP_BARREL.at[1]);
  barrel1.rotation.y = 0.5;
  propsGroup.add(barrel1);

  const barrel2 = buildOakBarrel(0.72, "#a96e36");
  barrel2.position.set(PROP_BARREL.at[0] - 0.66, 0, PROP_BARREL.at[1] - 0.25);
  barrel2.rotation.y = -1.1;
  propsGroup.add(barrel2);

  const warnPost = buildWarningPost();
  warnPost.position.set(-1.12, 0, -1.55);
  warnPost.rotation.y = 0.22;
  propsGroup.add(warnPost);

  // Ground-level courtyard micro-dressing (emerald carboy jug, firewood logs, iron ingots, horseshoes, splash puddles)
  const microProps = buildCourtyardMicroProps();
  propsGroup.add(microProps);

  // Hero Prince Rupert's Drop resting cleanly & unobstructed on center anvil face (angled slightly in 3/4 view so tail silhouette pops!)
  const heroDrop = buildGlassDrop({ scale: 1.75 });
  heroDrop.position.set(ANVIL.at[0] - 0.06, ANVIL.topY, ANVIL.at[1]);
  heroDrop.rotation.y = 0.28;
  propsGroup.add(heroDrop);

  // Hero Sledgehammer resting steel-head-down cleanly on cobbles to the right of the stump (100% clear of anvil top!)
  const heroHammer = buildSledgehammer();
  // Head rests cleanly on cobbles at x ≈ 0.88, y ≈ 0.08; handle leans diagonally against the right side of the oak stump
  heroHammer.position.set(0.38, 0.98, 0.38);
  heroHammer.rotation.set(0.06, -0.25, Math.PI + 0.54);
  propsGroup.add(heroHammer);

  courtyard.add(propsGroup);

  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).receiveShadow = true;
  });

  // Dynamic story props & FX (molten drop, tongs, steam, anvil drop, 3-state hammer, sparks, smoke, shockwave, geyser)
  const fx = buildStoryFX();
  courtyard.add(fx.g);

  // Isolated X-Ray Quenching Cutaway stage at CUTAWAY_CENTER (y = 42 m in courtyard space)
  const cutaway = buildCutawayStage();
  courtyard.add(cutaway.g);

  // Softened world ink outlines (look_and_light.md §5: thin subtle world lines so characters' bold plum ink pops!)
  inkOutline(forge.g, { width: 0.0085, min: 0.9, max: 2.1 });
  inkOutline(propsGroup, { width: 0.0095, min: 1.0, max: 2.3 });
  inkOutline(fx.g, { width: 0.0095, min: 1.0, max: 2.4 });
  scene.add(root);

  // Character mounting group (1 unit = 1 D = D_SCALE m)
  const chars = new THREE.Group();
  chars.scale.setScalar(D_SCALE);
  courtyard.add(chars);

  const nightOf = (h: HourMix) => (h.a === "night" ? 1 - (h.k ?? 0) : 0) + (h.b === "night" ? (h.k ?? 0) : 0);

  return {
    root,
    courtyard,
    L,
    sea,
    forge,
    propsGroup,
    anvil,
    bucket,
    trough,
    heroDrop,
    heroHammer,
    fx,
    cutaway,
    chars,
    load: async () => {
      await L.load(skyUrls(staticFile));
      await texturesReady();
    },
    update: (F: number, cam: THREE.PerspectiveCamera, h: HourMix, opts: { flash?: number; windBoost?: number } = {}) => {
      const t = 2 + F / 30;
      const e = L.blend(h.a, h.b ?? h.a, h.k ?? 0, opts.flash ?? 0);
      gl.toneMappingExposure = e.expo;
      const kN = nightOf(h);
      L.light.fit(cam, 24, 14);
      scene.userData.camera = cam;

      sea.foam = [{ a: [-9, -7.2], b: [9, -7.2], r: 3.4 }];
      sea.update(t, cam, { ...e.sea, sun: e.sun, sunCol: e.sunCol });
      forge.update(t, e.sun, e.sunCol, cam, opts.windBoost ?? 1.0);
      ropeTime.value = t;

      // Subtle ripple shimmer on quenching trough & bucket water
      const tw = trough.getObjectByName("troughWater");
      if (tw) tw.position.y = TROUGH.waterY + Math.sin(t * 3.1) * 0.008;
      const bw = bucket.getObjectByName("bucketWater");
      if (bw) bw.position.y = BUCKET.waterY + Math.sin(t * 3.8 + 1.2) * 0.006;

      INK.color.set("#281714").lerp(new THREE.Color("#090d20"), kN);
      return { ...e, night: kN };
    },
    siteLight: (group: THREE.Object3D, e: { character: { color: string; ambient: string }; night: number }) => {
      const fp = group.worldToLocal(courtyard.localToWorld(new THREE.Vector3(...FORGE.firePos)));
      const lamps: Lamp[] = [{ pos: [fp.x, fp.y, fp.z], color: "#ff9a36", strength: 0.75 + 0.55 * e.night, reach: 5.5 / D_SCALE }];
      applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, lamps });
    },
  };
};
