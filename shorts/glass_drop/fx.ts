// Glass Drop Short · DYNAMIC STORY PROPS & VISUAL FX (pure function of frame F):
// Molten hook drop + bucket steam, anvil teardrop + crystal glint, 3-state sledgehammer (intact / dented / broken + flying head),
// Impact 1 sparks + smoke veil, BIG EXAGGERATION fracture lightning + dust shockwave + ground cracks + QUENCH TANK water geyser!
import * as THREE from "three";
import { ANVIL, BUCKET, TROUGH, BEATS, clamp01, smooth, lerp, lerp3 } from "./layout";
import { buildGlassDrop, buildSledgehammer } from "./props";
import { paintedMetal, paintedWood } from "../../kit/painted_wood";

export type StoryFX = ReturnType<typeof buildStoryFX>;

export const buildStoryFX = () => {
  const g = new THREE.Group();

  // =========================================================================
  // 1. MOLTEN DROP (Hook S01 f0-f33 & Seamless Loop S20 f1785-f1840) + BUCKET STEAM
  // =========================================================================
  const moltenDrop = buildGlassDrop({ molten: true, scale: 1.55 });
  moltenDrop.userData.noInk = true;
  g.add(moltenDrop);

  // Glassmaker's iron tongs holding the molten drop above the bucket on f0 & f1820-f1840
  const ironM = paintedMetal("#3f495a", { rough: 0.35, metal: 0.4 });
  const tongs = new THREE.Group();
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.68, 8), ironM);
    leg.position.set(s * 0.035, 0.32, 0);
    leg.rotation.z = s * 0.08;
    tongs.add(leg);
  }
  g.add(tongs);

  // Bucket steam puffs & concentric ripple ring on f8 ("dropped")
  const steamMat = new THREE.MeshBasicMaterial({ color: "#eaf8ff", transparent: true, opacity: 0.78 });
  const steamPuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.13 + (i % 3) * 0.04, 10, 8), steamMat.clone());
    m.userData.noInk = true;
    g.add(m);
    steamPuffs.push(m);
  }
  const rippleMat = new THREE.MeshBasicMaterial({ color: "#b6f2ff", transparent: true, opacity: 0.85, side: THREE.DoubleSide });
  const bucketRipple = new THREE.Mesh(new THREE.RingGeometry(0.04, 0.11, 24), rippleMat);
  bucketRipple.rotation.x = -Math.PI / 2;
  bucketRipple.userData.noInk = true;
  g.add(bucketRipple);

  // =========================================================================
  // 2. HERO QUENCHED TEARDROP ON ANVIL (plus gleaming star glint on S09 reveal!)
  // =========================================================================
  const anvilDrop = buildGlassDrop({ scale: 1.65 });
  g.add(anvilDrop);

  // 4-point crisp sparkling star glint above the untouched teardrop (f400 & f742-f773!)
  const glintGrp = new THREE.Group();
  const glintM = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.95 });
  const spike1 = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.24, 6), glintM);
  const spike2 = spike1.clone(); spike2.rotation.z = Math.PI;
  const spike3 = spike1.clone(); spike3.rotation.z = Math.PI / 2;
  const spike4 = spike1.clone(); spike4.rotation.z = -Math.PI / 2;
  glintGrp.add(spike1, spike2, spike3, spike4);
  glintGrp.userData.noInk = true;
  g.add(glintGrp);

  // =========================================================================
  // 3. THREE-STATE HERO SLEDGEHAMMER (Intact / Dented / Snapped stub + Detached flying head!)
  // =========================================================================
  const hammerIntact = buildSledgehammer({ dented: false, broken: false });
  const hammerDented = buildSledgehammer({ dented: true, broken: false });
  const hammerBroken = buildSledgehammer({ broken: true });
  g.add(hammerIntact, hammerDented, hammerBroken);

  // Detached dented steel hammerhead + short splintered oak collar (flies off at f931 and stays broken on cobbles!)
  const detachedHead = new THREE.Group();
  const steelM = paintedMetal("#4f5b6e", { rough: 0.34, metal: 0.38 });
  const faceM = paintedMetal("#8f9db0", { rough: 0.24, metal: 0.45 });
  const dentM = paintedMetal("#232b38", { rough: 0.55, metal: 0.2 });
  const stubWoodM = paintedWood({ base: "#c88d48", width: 0.08, metres: 0.6, vertical: true, nails: false });
  detachedHead.add(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.16), steelM));
  const fL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.14), faceM); fL.position.x = -0.175;
  const fR = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.14), faceM); fR.position.x = 0.175;
  const dent = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.025, 16), dentM); dent.position.y = -0.075;
  const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.24, 8), stubWoodM); stub.position.y = -0.18;
  detachedHead.add(fL, fR, dent, stub);
  detachedHead.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.add(detachedHead);

  // =========================================================================
  // 4. IMPACT SPARKS (f561, f879, f901, f931) & FALSE-ALARM SMOKE CLOUD (f561-f720)
  // =========================================================================
  const sparkMat = new THREE.MeshBasicMaterial({ color: "#ffd842" });
  const sparks: Array<{ m: THREE.Mesh; vx: number; vy: number; vz: number }> = [];
  for (let i = 0; i < 32; i++) {
    const ang = (i / 32) * Math.PI * 2 + (i % 3) * 0.2;
    const spd = 1.6 + ((i * 37) % 10) * 0.28;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.028, 0.14), sparkMat);
    sp.userData.noInk = true;
    g.add(sp);
    sparks.push({ m: sp, vx: Math.cos(ang) * spd, vy: 1.4 + ((i * 19) % 8) * 0.35, vz: Math.sin(ang) * spd });
  }

  const smokePuffs: Array<{ m: THREE.Mesh; mat: THREE.MeshStandardMaterial; ox: number; oy: number; oz: number; r: number }> = [];
  for (let i = 0; i < 14; i++) {
    const mat = new THREE.MeshStandardMaterial({ color: "#dce4ec", roughness: 0.96, transparent: true, opacity: 0.85, depthWrite: false });
    const r = 0.28 + (i % 4) * 0.11;
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
    m.userData.noInk = true;
    g.add(m);
    const a = (i / 14) * Math.PI * 2;
    smokePuffs.push({ m, mat, ox: Math.cos(a) * (0.18 + (i % 3) * 0.26), oy: 0.1 + (i % 4) * 0.22, oz: Math.sin(a) * (0.18 + (i % 3) * 0.24), r });
  }

  // =========================================================================
  // 5. BIG EXAGGERATION: FRACTURE FLASH, WHITE POWDER SHOCKWAVE, GROUND CRACKS & WATER GEYSER!
  // =========================================================================
  const flashMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.95 });
  const fractureFlash = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), flashMat);
  fractureFlash.userData.noInk = true;
  g.add(fractureFlash);

  const ringMat = new THREE.MeshBasicMaterial({ color: "#eefaff", transparent: true, opacity: 0.72, side: THREE.DoubleSide });
  const shockRing = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 10, 40), ringMat);
  shockRing.rotation.x = Math.PI / 2;
  shockRing.userData.noInk = true;
  g.add(shockRing);

  const dustBalls: Array<{ m: THREE.Mesh; mat: THREE.MeshBasicMaterial; vx: number; vy: number; vz: number; sz: number }> = [];
  for (let i = 0; i < 30; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? "#ffffff" : "#dcf0fa", transparent: true, opacity: 0.72 });
    const sz = 0.055 + (i % 4) * 0.025;
    const m = new THREE.Mesh(new THREE.SphereGeometry(sz, 10, 8), mat);
    m.userData.noInk = true;
    g.add(m);
    const a = (i / 30) * Math.PI * 2 + (i % 5) * 0.14;
    const sp = 1.6 + ((i * 29) % 11) * 0.34;
    // Keep puffs low/radial around the anvil so a crystal-clear sightline stays open around the flying Blacksmith's face!
    dustBalls.push({ m, mat, vx: Math.cos(a) * sp, vy: 0.12 + ((i * 17) % 6) * 0.22, vz: Math.sin(a) * sp, sz });
  }

  // Ground impact cracks radiating from the anvil stump (visible permanently after f1602! Sits cleanly >= 4 cm? Use polygonOffset + transparent decal!)
  const crackGroup = new THREE.Group();
  const crackMat = new THREE.MeshBasicMaterial({ color: "#222938", transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * Math.PI * 2 + 0.3;
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(1.15 + (i % 2) * 0.45, 0.055), crackMat);
    bar.rotation.x = -Math.PI / 2;
    bar.rotation.z = ang;
    bar.position.set(Math.cos(ang) * 0.72, 0.015, Math.sin(ang) * 0.72);
    bar.userData.noInk = true;
    crackGroup.add(bar);
  }
  g.add(crackGroup);

  // Towering turquoise & white WATER GEYSER erupting out of QUENCH TANK on splashdown (f1705-f1760)!
  const geyserDrops: Array<{ m: THREE.Mesh; mat: THREE.MeshBasicMaterial; vx: number; vy: number; vz: number }> = [];
  for (let i = 0; i < 28; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? "#4ed4f4" : "#e8faff", transparent: true, opacity: 0.92 });
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.08 + (i % 3) * 0.045, 10, 8), mat);
    m.userData.noInk = true;
    g.add(m);
    const a = (i / 28) * Math.PI * 2;
    const r = 0.45 + ((i * 13) % 7) * 0.24;
    geyserDrops.push({ m, mat, vx: Math.cos(a) * r, vy: 2.8 + ((i * 23) % 9) * 0.42, vz: Math.sin(a) * r });
  }

  // =========================================================================
  // PURE FRAME UPDATE: sync every prop & FX deterministically to F!
  // =========================================================================
  const update = (F: number, handPositions: { gmHandR: [number, number, number]; bsHandR: [number, number, number]; bsHandL: [number, number, number] }) => {
    const [bx, bz] = BUCKET.at;

    // --- 1. Molten Drop + Tongs + Bucket Steam (Hook f0-f33 & Seamless Loop f1795-f1840) ---
    const isHook = F < 34;
    const isLoopEnd = F >= 1796;
    moltenDrop.visible = isHook || isLoopEnd;
    tongs.visible = isHook || isLoopEnd;
    if (isHook) {
      const fall = smooth((F - 1) / 8); // splashes at f8!
      const dy = lerp(BUCKET.waterY + 0.48, BUCKET.waterY - 0.14, fall);
      moltenDrop.position.set(bx, dy, bz);
      moltenDrop.rotation.set(0, 0.3, -Math.PI / 2);
      moltenDrop.visible = F <= 10;
      tongs.position.set(bx, BUCKET.waterY + 0.54 + 0.06 * fall, bz);
    } else if (isLoopEnd) {
      // Returns smoothly to exact f0 position at f1840!
      const u = smooth((F - 1796) / 44);
      moltenDrop.position.set(bx, lerp(BUCKET.waterY + 0.64, BUCKET.waterY + 0.48, u), bz);
      moltenDrop.rotation.set(0, 0.3, -Math.PI / 2);
      tongs.position.set(bx, lerp(BUCKET.waterY + 0.70, BUCKET.waterY + 0.54, u), bz);
    }

    // Bucket steam & water ripple (f8-f44)
    const steamAge = (F - BEATS.hookDrop) / 30;
    const steamOn = F >= BEATS.hookDrop && F <= 44;
    bucketRipple.visible = F >= BEATS.hookDrop && F <= 26;
    if (bucketRipple.visible) {
      const ru = clamp01((F - BEATS.hookDrop) / 18);
      bucketRipple.position.set(bx, BUCKET.waterY + 0.015, bz);
      bucketRipple.scale.setScalar(0.5 + ru * 2.2);
      rippleMat.opacity = (1 - ru) * 0.85;
    }
    steamPuffs.forEach((m, i) => {
      m.visible = steamOn;
      if (!steamOn) return;
      const u = clamp01(steamAge / 1.15 - (i % 4) * 0.06);
      const a = i * 0.9;
      m.position.set(bx + Math.cos(a) * u * 0.28, BUCKET.waterY + 0.05 + u * 0.95, bz + Math.sin(a) * u * 0.25);
      m.scale.setScalar(0.45 + u * 1.35);
      (m.material as THREE.MeshBasicMaterial).opacity = Math.sin(u * Math.PI) * 0.72;
    });

    // --- 2. Quenched Hero Glass Drop (held by Glassmaker f34-f399 -> sits on anvil f400-f1595!) ---
    anvilDrop.visible = F >= 34 && F < BEATS.tailSnap + 4;
    if (anvilDrop.visible) {
      if (F < BEATS.placeDrop) {
        // Glassmaker presents the tiny glass tear in his right hand before laying it on the anvil!
        anvilDrop.position.set(handPositions.gmHandR[0] + 0.02, handPositions.gmHandR[1] + 0.02, handPositions.gmHandR[2] + 0.04);
        anvilDrop.rotation.set(0, 0.35, 0.15);
      } else {
        // Resting dead-center on anvil top face (trembles microscopically during S18 stillness f1541-f1595!)
        const vib = F >= BEATS.stillness ? Math.sin(F * 2.7) * 0.008 : 0;
        anvilDrop.position.set(ANVIL.at[0] - 0.06 + vib, ANVIL.topY, ANVIL.at[1]);
        anvilDrop.rotation.set(0, 0.25, 0);
      }
    }
    // Crystal star-glint pulses on placement (f400-f418) and untouched reveal (f735-f773)
    const glint1 = F >= 400 && F <= 418 ? Math.sin(((F - 400) / 18) * Math.PI) : 0;
    const glint2 = F >= 735 && F <= 773 ? Math.sin(((F - 735) / 38) * Math.PI) : 0;
    const gAmp = Math.max(glint1, glint2);
    glintGrp.visible = gAmp > 0.02;
    if (glintGrp.visible) {
      glintGrp.position.set(ANVIL.at[0] - 0.05, ANVIL.topY + 0.14, ANVIL.at[1] + 0.08);
      glintGrp.scale.setScalar(0.35 + gAmp * 0.95);
      glintGrp.rotation.z = F * 0.14;
    }

    // --- 3. Hero Sledgehammer (Intact / Dented / Snapped + Detached head!) ---
    const isDentedPhase = F >= BEATS.dentCut && F < BEATS.handleSnap;
    const isBrokenPhase = F >= BEATS.handleSnap;
    hammerIntact.visible = !isDentedPhase && !isBrokenPhase;
    hammerDented.visible = isDentedPhase;
    hammerBroken.visible = isBrokenPhase && F < BEATS.cutawayIn;
    detachedHead.visible = isBrokenPhase;

    const placeHammer = (hm: THREE.Object3D) => {
      if (F < 226) {
        // Leaning dramatically against anvil stump during Hook & Context
        hm.position.set(0.38, 0.98, 0.38);
        hm.rotation.set(0.06, -0.25, Math.PI + 0.54);
      } else if (F < 460) {
        // Blacksmith holds & points hammer smugly while mocking!
        const pt = smooth((F - 286) / 14) * (1 - smooth((F - 332) / 16));
        hm.position.set(handPositions.bsHandR[0], handPositions.bsHandR[1] - 0.12, handPositions.bsHandR[2] + 0.06);
        hm.rotation.set(0.15 + pt * 0.35, -0.4, 0.32 + pt * 0.85);
      } else if (F < 774) {
        // S07-S09: Massive overhead hoist (f460-f534) -> thunderous downward cleave onto anvil (f534-f561) -> rests on anvil face grinning!
        const hoistU = smooth((F - 466) / 36);
        const swingU = smooth((F - 534) / 27);
        const rotZ = lerp(0.35, -0.55, hoistU) + lerp(0, 2.15, swingU);
        const pos = lerp3(
          [handPositions.bsHandR[0], handPositions.bsHandR[1] - 0.15, handPositions.bsHandR[2] + 0.05],
          [0.98, ANVIL.topY + 0.12, 0.10],
          swingU
        );
        hm.position.set(...pos);
        hm.rotation.set(0.08 * (1 - swingU), 0, rotZ);
      } else if (F < 864) {
        // S10 Macro: Blacksmith grips handle and tilts the dented +Z steel cheek squarely toward camera so round crater gleams!
        const tilt = Math.sin((F - 774) * 0.08) * 0.10;
        hm.position.set(0.42, 0.26, 0.72);
        hm.rotation.set(0.08 + tilt, 0.22, 0.18);
      } else if (F < BEATS.handleSnap) {
        // S11: Furious Swing 2 (hit f879) + Swing 3 (hit f901) + Final fatal swing (snaps f931)!
        let ang = 0.2;
        if (F < 879) ang = lerp(-0.5, 1.55, smooth((F - 864) / 15));
        else if (F < 890) ang = lerp(1.55, -0.65, smooth((F - 879) / 11));
        else if (F < 901) ang = lerp(-0.65, 1.58, smooth((F - 890) / 11));
        else if (F < 916) ang = lerp(1.58, -0.78, smooth((F - 901) / 15));
        else ang = lerp(-0.78, 1.62, smooth((F - 916) / 15));
        hm.position.set(handPositions.bsHandR[0], handPositions.bsHandR[1] - 0.1, handPositions.bsHandR[2] + 0.04);
        hm.rotation.set(0.06, 0, ang);
      } else {
        // Broken oak stub stays gripped in stunned Blacksmith's recoiling hands until he drops it at f975
        const dropU = smooth((F - 970) / 14);
        const pos = lerp3(
          [handPositions.bsHandR[0], handPositions.bsHandR[1] - 0.12, handPositions.bsHandR[2]],
          [1.22, 0.04, 0.85],
          dropU
        );
        hm.position.set(...pos);
        hm.rotation.set(dropU * Math.PI * 0.5, 0.3, lerp(-0.35, 1.35, dropU));
      }
    };
    if (hammerIntact.visible) placeHammer(hammerIntact);
    if (hammerDented.visible) placeHammer(hammerDented);
    if (hammerBroken.visible) placeHammer(hammerBroken);

    // Detached flying steel head launches HIGH UP-AND-LEFT into open sky on f931 so the snap gap reads unmistakably, landing cleanly on cobbles at [-0.62, 0.08, 1.12]!
    if (detachedHead.visible) {
      const flight = clamp01((F - BEATS.handleSnap) / 28);
      const x = lerp(ANVIL.at[0] - 0.04, -0.62, flight);
      const z = lerp(ANVIL.at[1] + 0.08, 1.12, flight);
      const y = flight < 1 ? ANVIL.topY + 0.12 + Math.sin(flight * Math.PI) * 1.48 - ANVIL.topY * flight : 0.08;
      detachedHead.position.set(x, Math.max(0.08, y), z);
      const wob = F >= 1785 && F <= 1810 ? Math.sin((F - 1785) * 0.8) * 0.14 : 0;
      detachedHead.rotation.set(flight * 9.5 + wob, 0.45, -flight * 7.2);
    }

    // --- 4. Sparks on hits (f561, f879, f901, f931) + False-Alarm Smoke Cloud (f561-f725) ---
    const hits = [BEATS.impact1, BEATS.swing2Hit, BEATS.swing3Hit, BEATS.handleSnap];
    let lastHit = -999;
    for (const h of hits) if (F >= h && F - h < 22) lastHit = h;
    const spActive = lastHit >= 0;
    sparks.forEach((sp) => {
      sp.m.visible = spActive;
      if (!spActive) return;
      const dt = (F - lastHit) / 30;
      sp.m.position.set(ANVIL.at[0] + sp.vx * dt, ANVIL.topY + 0.05 + sp.vy * dt - 4.8 * dt * dt, ANVIL.at[1] + sp.vz * dt);
      sp.m.lookAt(sp.m.position.x + sp.vx, sp.m.position.y + sp.vy - 9.6 * dt, sp.m.position.z + sp.vz);
      const sc = Math.max(0.01, 1 - dt / 0.72);
      sp.m.scale.set(sc, sc, sc * 1.4);
    });

    const smokeOn = F >= BEATS.impact1 + 2 && F <= 728;
    smokePuffs.forEach((sm, i) => {
      sm.m.visible = smokeOn;
      if (!smokeOn) return;
      const expand = smooth((F - (BEATS.impact1 + 2)) / 24);
      const clear = smooth((F - BEATS.smokeClear) / 36);
      // Breeze pushes the smoke cloud cleanly off to the right (+X) on "clears"!
      sm.m.position.set(
        ANVIL.at[0] + sm.ox * (0.4 + expand * 1.35) + clear * (2.6 + (i % 3) * 0.6),
        ANVIL.topY + sm.oy * (0.4 + expand * 1.2) + clear * 0.75,
        ANVIL.at[1] + sm.oz * (0.4 + expand * 1.35)
      );
      sm.m.scale.setScalar(0.35 + expand * 1.05 + clear * 0.45);
      sm.mat.opacity = 0.86 * expand * (1 - clear);
    });

    // --- 5. BIG EXAGGERATION (f1595-f1765): crisp fracture flash, ground-hugging shockwave, clear-sightline dust cloud, cracks & QUENCH TANK splash! ---
    const boomAge = F - BEATS.tailSnap;
    fractureFlash.visible = boomAge >= 0 && boomAge <= 14;
    if (fractureFlash.visible) {
      const u = boomAge / 14;
      fractureFlash.position.set(ANVIL.at[0] + 0.05, ANVIL.topY + 0.08, ANVIL.at[1]);
      fractureFlash.scale.setScalar(0.35 + Math.sin(u * Math.PI) * 2.4);
      flashMat.opacity = (1 - u) * 0.88;
    }

    // Ground-hugging thin shockwave ring (y = 0.25, max scale 2.4, fades by boomAge = 26 -> never cuts milky fog across lens!)
    shockRing.visible = boomAge >= 3 && boomAge <= 26;
    if (shockRing.visible) {
      const u = clamp01((boomAge - 3) / 23);
      shockRing.position.set(ANVIL.at[0], 0.28, ANVIL.at[1]);
      shockRing.scale.setScalar(0.25 + u * 2.25);
      ringMat.opacity = (1 - u) * 0.72;
    }

    const dustOn = boomAge >= 5 && boomAge <= 96;
    dustBalls.forEach((db) => {
      db.m.visible = dustOn;
      if (!dustOn) return;
      const dt = (boomAge - 5) / 30;
      const drag = 1 - Math.exp(-dt * 2.4);
      db.m.position.set(
        ANVIL.at[0] + db.vx * drag * 1.15,
        Math.max(0.08, ANVIL.topY - 0.15 + db.vy * drag * 0.9 - 0.24 * dt),
        ANVIL.at[1] + db.vz * drag * 1.15
      );
      db.m.scale.setScalar(0.6 + drag * 1.15);
      db.mat.opacity = clamp01(1 - dt / 3.1) * 0.68;
    });

    // Ground cracks remain visibly cracked from f1600 onward!
    crackGroup.visible = F >= BEATS.tailSnap + 5;

    // Towering QUENCH TANK water splash geyser (f1705-f1765)!
    const splashAge = F - BEATS.troughSplash;
    const splashOn = splashAge >= 0 && splashAge <= 55;
    geyserDrops.forEach((gd) => {
      gd.m.visible = splashOn;
      if (!splashOn) return;
      const dt = splashAge / 30;
      gd.m.position.set(
        TROUGH.at[0] + gd.vx * dt,
        Math.max(TROUGH.waterY - 0.1, TROUGH.waterY + gd.vy * dt - 5.2 * dt * dt),
        TROUGH.at[1] + gd.vz * dt
      );
      gd.m.scale.setScalar(Math.max(0.01, 1 - dt / 1.85));
      gd.mat.opacity = clamp01(1 - dt / 1.7) * 0.92;
    });
  };

  return { g, update };
};
