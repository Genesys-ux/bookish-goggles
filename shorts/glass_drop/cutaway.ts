// Glass Drop Short · X-RAY QUENCHING CUTAWAY STAGE (S14-S16, f1108-f1467, isolated at CUTAWAY_CENTER y = 42 m).
// Fixed front/back Z-split so the full top-to-bottom teardrop silhouette wraps cleanly around the shrinking molten core,
// red tension spring stays strictly inside the core & tail curve, 10 interlocking stone-arch wedges hug the bulb,
// and blueprint dome/lighting sits cleanly at readable L50 ~32-38!
import * as THREE from "three";
import { CUTAWAY_CENTER, smooth } from "./layout";
import { paintedSign } from "./props";

export type CutawayStage = ReturnType<typeof buildCutawayStage>;

export const buildCutawayStage = () => {
  const g = new THREE.Group();
  g.position.set(...CUTAWAY_CENTER);
  g.userData.noInk = true;

  // 1. Bright readable royal-slate blueprint dome (L50 ~34, crisp blueprint aesthetic, never dark/murky!)
  const domeMat = new THREE.MeshBasicMaterial({ color: "#2b5288", side: THREE.BackSide, fog: false });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(15, 24, 16), domeMat);
  dome.userData.noInk = true;
  g.add(dome);

  // Blueprint concentric target rings + crosshair accents behind the drop
  const gridMat = new THREE.MeshBasicMaterial({ color: "#68a2de", transparent: true, opacity: 0.34, fog: false });
  for (const r of [1.45, 2.35, 3.35]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 8, 48), gridMat);
    ring.position.set(0.35, 0.1, -2.5);
    ring.userData.noInk = true;
    g.add(ring);
  }

  // Strong clean studio key + rim lights inside cutaway space
  const keyL = new THREE.PointLight("#f2f9ff", 5.5, 26, 0.9);
  keyL.position.set(-2.2, 3.5, 5.2);
  g.add(keyL);
  const rimL = new THREE.PointLight("#86e4ff", 3.6, 22, 1.0);
  rimL.position.set(3.4, -1.6, -2.2);
  g.add(rimL);

  const dropRoot = new THREE.Group();
  g.add(dropRoot);

  // 2. Outer glass shell split cleanly FRONT (z >= 0) vs BACK (z <= 0)!
  // Note: LatheGeometry uses x = r*sin(phi), z = r*cos(phi). After rotateZ(-PI/2), z stays r*cos(phi)!
  // So phi in [PI/2, 3*PI/2] has cos(phi) <= 0 (BACK half, full top-to-bottom silhouette!)
  // and phi in [-PI/2, PI/2] has cos(phi) >= 0 (FRONT cap that slides cleanly open toward camera!).
  const makeShellHalf = (phiStart: number, phiLen: number, mat: THREE.Material) => {
    const pts: THREE.Vector2[] = [];
    const N = 28;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const y = (t - 0.36) * 2.02; // Bulb spans x ≈ -0.73 .. +1.29
      // Smooth teardrop tapering cleanly to exact neck radius 0.16 at t = 1 (matches tailCurve seamlessly!)
      const r = t < 0.88 ? Math.sin(Math.pow(t, 0.54) * Math.PI) * 0.74 : 0.16 + (0.31 - 0.16) * ((1 - t) / 0.12);
      pts.push(new THREE.Vector2(Math.max(0.004, r), y));
    }
    const geo = new THREE.LatheGeometry(pts, 32, phiStart, phiLen);
    geo.rotateZ(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData.noInk = true;
    return mesh;
  };

  const shellMat = new THREE.MeshStandardMaterial({
    color: "#ff922e",
    emissive: new THREE.Color("#ff5812"),
    emissiveIntensity: 0.9,
    roughness: 0.16,
    metalness: 0.1,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });
  const shellBack = makeShellHalf(Math.PI / 2, Math.PI, shellMat); // z <= 0: complete full-height back shell!
  const shellFront = makeShellHalf(-Math.PI / 2, Math.PI, shellMat.clone()); // z >= 0: front cap slides away!
  dropRoot.add(shellBack, shellFront);

  // Graceful tapered tail seamlessly joined at x = 1.24, y = 0, radius 0.16 -> 0.032 at x = 2.75!
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.22, 0.0, 0),
    new THREE.Vector3(1.70, -0.02, 0.03),
    new THREE.Vector3(2.22, 0.18, 0.04),
    new THREE.Vector3(2.68, 0.58, 0.01),
  ]);
  const makeTaperedTail = (rStart: number, rEnd: number, mat: THREE.Material) => {
    const tub = 28, rad = 14;
    const frames = tailCurve.computeFrenetFrames(tub, false);
    const pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= tub; i++) {
      const u = i / tub;
      const pt = tailCurve.getPointAt(u);
      const r = rStart * Math.pow(1 - u, 1.35) + rEnd;
      const Nv = frames.normals[i], Bv = frames.binormals[i];
      for (let j = 0; j <= rad; j++) {
        const a = (j / rad) * Math.PI * 2;
        pos.push(
          pt.x + r * (Math.cos(a) * Nv.x + Math.sin(a) * Bv.x),
          pt.y + r * (Math.cos(a) * Nv.y + Math.sin(a) * Bv.y),
          pt.z + r * (Math.cos(a) * Nv.z + Math.sin(a) * Bv.z)
        );
      }
    }
    for (let i = 0; i < tub; i++) {
      for (let j = 0; j < rad; j++) {
        const a = i * (rad + 1) + j, b = a + rad + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.userData.noInk = true;
    return m;
  };
  const tailShell = makeTaperedTail(0.16, 0.032, shellMat);
  dropRoot.add(tailShell);

  // 3. Cold water freezing wave ring sweeping across shell in S14
  const waterWaveMat = new THREE.MeshBasicMaterial({ color: "#68eeff", transparent: true, opacity: 0.8, side: THREE.DoubleSide });
  const waterWave = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.085, 10, 32), waterWaveMat);
  waterWave.rotation.y = Math.PI / 2;
  waterWave.userData.noInk = true;
  dropRoot.add(waterWave);

  // 4. Inner molten glowing core (shrinks smoothly inward in S15 inside the full teardrop shell!)
  const coreMat = new THREE.MeshStandardMaterial({
    color: "#ff5c18",
    emissive: new THREE.Color("#ff3c08"),
    emissiveIntensity: 2.0,
    roughness: 0.25,
  });
  const coreBulb = new THREE.Mesh(new THREE.SphereGeometry(0.50, 24, 18), coreMat);
  coreBulb.scale.set(1.26, 0.90, 0.88);
  coreBulb.position.set(0.14, 0, 0.02);
  coreBulb.userData.noInk = true;
  dropRoot.add(coreBulb);

  // 5. Radial inward tension arrows (show core yanking frozen shell tight from every direction in S15!)
  const arrowGroup = new THREE.Group();
  const arrowMat = new THREE.MeshBasicMaterial({ color: "#7ef4ff" });
  const arrows: Array<{ grp: THREE.Group; dir: THREE.Vector3 }> = [];
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const dir = new THREE.Vector3(Math.cos(ang), Math.sin(ang), 0).normalize();
    const ag = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.34, 8), arrowMat);
    shaft.rotation.z = Math.PI / 2;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.14, 10), arrowMat);
    tip.rotation.z = Math.PI / 2;
    tip.position.x = -0.22;
    ag.add(shaft, tip);
    ag.rotation.z = ang;
    ag.userData.noInk = true;
    arrowGroup.add(ag);
    arrows.push({ grp: ag, dir });
  }
  dropRoot.add(arrowGroup);

  // 6. Tight interlocking 10-stone ARCH compression ring hugging the exterior bulb in S16!
  const archGroup = new THREE.Group();
  const archMat = new THREE.MeshStandardMaterial({
    color: "#7ae0ff",
    emissive: new THREE.Color("#2a94d8"),
    emissiveIntensity: 0.72,
    roughness: 0.3,
  });
  const wedges: Array<{ m: THREE.Mesh; ang: number }> = [];
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    // Skip right-side neck exit slot (ang == 0) so arch frames the round head cleanly without crossing the tail!
    if (i === 0) continue;
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.44, 0.28), archMat);
    w.rotation.z = ang;
    w.userData.noInk = true;
    archGroup.add(w);
    wedges.push({ m: w, ang });
  }
  dropRoot.add(archGroup);

  // 7. Coiled glowing red tension SPRING built strictly INSIDE the core & along exact tailCurve!
  const fullSpine = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.32, 0, 0.04),
    new THREE.Vector3(0.45, 0, 0.04),
    ...tailCurve.getPoints(8),
  ]);
  const spineFrames = fullSpine.computeFrenetFrames(120, false);
  const springPts: THREE.Vector3[] = [];
  const turns = 14;
  for (let i = 0; i <= 120; i++) {
    const u = i / 120;
    const pt = fullSpine.getPointAt(u);
    const r = u < 0.4 ? 0.18 : Math.max(0.02, 0.12 * Math.pow(1 - (u - 0.4) / 0.6, 1.3));
    const th = u * turns * Math.PI * 2;
    const Nv = spineFrames.normals[i], Bv = spineFrames.binormals[i];
    springPts.push(
      new THREE.Vector3(
        pt.x + r * (Math.cos(th) * Nv.x + Math.sin(th) * Bv.x),
        pt.y + r * (Math.cos(th) * Nv.y + Math.sin(th) * Bv.y),
        pt.z + 0.06 + r * (Math.cos(th) * Nv.z + Math.sin(th) * Bv.z)
      )
    );
  }
  const springGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(springPts), 140, 0.028, 8, false);
  const totalSpringIndices = springGeo.index ? springGeo.index.count : 0;
  const springMat = new THREE.MeshBasicMaterial({ color: "#ff482a" });
  const springMesh = new THREE.Mesh(springGeo, springMat);
  springMesh.userData.noInk = true;
  dropRoot.add(springMesh);

  // Warning pulsing crimson spark sitting right on the exact end of tailCurve!
  const tailEnd = tailCurve.getPointAt(1);
  const tipGlowMat = new THREE.MeshBasicMaterial({ color: "#ff3a28", transparent: true, opacity: 0.92 });
  const tipGlow = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), tipGlowMat);
  tipGlow.position.copy(tailEnd);
  tipGlow.userData.noInk = true;
  dropRoot.add(tipGlow);

  // Crisp diegetic blueprint sign "50 TONS / IN²"
  const tonSign = paintedSign("50 TONS / IN²", 1.95, 0.44, { bg: "#143860", border: "#76ecff", fg: "#ffffff" });
  tonSign.position.set(0.35, 1.58, 0);
  dropRoot.add(tonSign);

  const warmCol = new THREE.Color("#ff922e"), coldCol = new THREE.Color("#56dcff");
  const warmEm = new THREE.Color("#ff5812"), coldEm = new THREE.Color("#2294d4");

  const update = (F: number) => {
    const active = F >= 1100 && F <= 1475;
    g.visible = active;
    if (!active) return;

    const t = (F - 1108) / 30;
    dropRoot.rotation.y = Math.sin(t * 0.42) * 0.22 - 0.08;
    dropRoot.position.y = Math.sin(t * 1.4) * 0.05;

    // S14 (f1108-f1183): cold water freezing wave sweeps across shell
    const freezeU = smooth((F - 1114) / 56);
    shellMat.color.copy(warmCol).lerp(coldCol, freezeU);
    shellMat.emissive.copy(warmEm).lerp(coldEm, freezeU);
    shellMat.emissiveIntensity = 0.9 - 0.35 * freezeU;
    (shellFront.material as THREE.MeshStandardMaterial).color.copy(shellMat.color);
    (shellFront.material as THREE.MeshStandardMaterial).emissive.copy(shellMat.emissive);

    waterWave.visible = F >= 1110 && F <= 1185;
    waterWave.position.x = -1.2 + freezeU * 4.2;
    waterWave.scale.setScalar(1.15 - freezeU * 0.65);
    waterWaveMat.opacity = Math.sin(freezeU * Math.PI) * 0.85;

    // S15 (f1187-f1304): front cap slides open toward camera -> full top-to-bottom back shell frames shrinking glowing core!
    const splitU = smooth((F - 1185) / 26);
    shellFront.position.set(0, splitU * 0.25, splitU * 1.6);
    (shellFront.material as THREE.MeshStandardMaterial).opacity = 0.78 * (1 - splitU);
    shellFront.visible = splitU < 0.98;

    const shrinkU = smooth((F - 1215) / 72);
    const coreScale = 1.0 - 0.24 * shrinkU;
    coreBulb.scale.set(1.26 * coreScale, 0.90 * coreScale, 0.88 * coreScale);
    coreMat.emissiveIntensity = 1.9 + 0.4 * Math.sin(t * 9.0);

    const arrowVis = smooth((F - 1230) / 24) * (1 - smooth((F - 1345) / 20));
    arrowGroup.visible = arrowVis > 0.02;
    for (const a of arrows) {
      const dist = 0.98 - 0.22 * shrinkU - 0.04 * Math.sin(t * 7.0);
      a.grp.position.set(0.14 + a.dir.x * dist, a.dir.y * dist, 0.16);
      a.grp.scale.setScalar(arrowVis);
    }

    // S16 (f1306-f1464): interlocking stone-arch ring hugs exterior + coiled red spring reveals strictly along core->tail via drawRange!
    const archU = smooth((F - 1335) / 48);
    archGroup.visible = archU > 0.02;
    for (const w of wedges) {
      const r = 1.32 - 0.44 * archU; // locks tightly at r = 0.88 around bulb!
      w.m.position.set(0.12 + Math.cos(w.ang) * r, Math.sin(w.ang) * r, 0.08);
      w.m.scale.setScalar(archU);
    }
    tonSign.visible = archU > 0.25;
    tonSign.scale.setScalar(Math.max(0.01, smooth((F - 1352) / 18)));

    const springU = smooth((F - 1405) / 42);
    springMesh.visible = springU > 0.02;
    if (totalSpringIndices > 0) {
      springGeo.setDrawRange(0, Math.floor(totalSpringIndices * springU));
    }
    const vib = springU > 0.35 ? Math.sin(F * 2.1) * 0.022 * springU : 0;
    springMesh.position.y = vib;

    tipGlow.visible = springU > 0.55;
    tipGlow.scale.setScalar(0.75 + 0.45 * Math.sin(F * 0.9) * springU);
  };

  return { g, update };
};
