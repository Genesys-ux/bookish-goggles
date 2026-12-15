// Glass Drop Short · PROPS & PROCEDURAL PAINTED MATERIALS:
// Cobblestone pavers, terracotta brick, bold emissive English signboards, Hero Anvil + oak stump,
// Hero Sledgehammer (intact, dented, broken), Prince Rupert's Drop, Glassmaker's Workbench + crucible + bottles,
// Quenching Bucket, Oversized QUENCH TANK Water Trough, barrels, tool rack.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, paintedMetal, flatPaint } from "../../kit/painted_wood";
import { Ropes, ropeMat } from "../../kit/rope";
import { ANVIL, BENCH, BUCKET, TROUGH, PROP_BARREL, barrelRadius, bucketRadius } from "./layout";

const rnd = (s: number) => () => {
  s = (s * 16807) % 2147483647;
  return (s - 1) / 2147483646;
};

const shadowed = <T extends THREE.Object3D>(g: T) => {
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return g;
};

const msh = (
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  p: [number, number, number] = [0, 0, 0],
  r: [number, number, number] = [0, 0, 0]
) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p);
  m.rotation.set(...r);
  return m;
};

// ---------- procedural painted cobblestone & brick textures ("detailed drawing", zero photo noise) ----------
export const paintedCobble = (seed = 11) => {
  const W = 1024;
  const R = rnd(seed * 7919);
  const c = document.createElement("canvas");
  c.width = c.height = W;
  const g = c.getContext("2d")!;
  const b = document.createElement("canvas");
  b.width = b.height = W;
  const gb = b.getContext("2d")!;

  // Cool slate-blue mortar seams (prevents muddy brown cast!)
  g.fillStyle = "#455062";
  g.fillRect(0, 0, W, W);
  gb.fillStyle = "#000";
  gb.fillRect(0, 0, W, W);

  const palette = ["#8e9aa8", "#828e9e", "#9aa5b2", "#a2a8ae", "#7c8b9c", "#949faa"];
  const rows = 8;
  const rh = W / rows;
  const gap = 8;
  for (let row = 0; row < rows; row++) {
    const cols = row % 2 === 0 ? 5 : 6;
    const cw = W / cols;
    const off = (row % 2) * (cw * 0.48);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + off + gap * 0.5;
      const y = row * rh + gap * 0.5;
      const w = cw - gap;
      const h = rh - gap;
      const base = new THREE.Color(palette[Math.floor(R() * palette.length)]);
      const hsl = { h: 0, s: 0, l: 0 };
      base.getHSL(hsl);
      base.setHSL(hsl.h + (R() - 0.5) * 0.015, hsl.s * (0.9 + R() * 0.2), Math.min(0.84, hsl.l * (0.95 + R() * 0.1)));

      const drawStone = (dx: number) => {
        const rx = x + dx;
        const rad = 12;
        g.beginPath();
        g.roundRect(rx, y, w, h, rad);
        g.fillStyle = `#${base.getHexString()}`;
        g.fill();
        // Painted light bevel on top/left edge & cool shadow on bottom
        g.fillStyle = "rgba(255,252,244,0.28)";
        g.fillRect(rx + 6, y + 4, w - 12, 8);
        g.fillStyle = "rgba(52,66,92,0.22)";
        g.fillRect(rx + 6, y + h - 10, w - 12, 7);
        // Occasional soft chisel mark
        if (R() > 0.55) {
          g.strokeStyle = "rgba(70,82,104,0.28)";
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(rx + w * (0.2 + R() * 0.4), y + h * 0.35);
          g.lineTo(rx + w * (0.4 + R() * 0.35), y + h * 0.65);
          g.stroke();
        }
        gb.beginPath();
        gb.roundRect(rx, y, w, h, rad);
        gb.fillStyle = "#fff";
        gb.fill();
      };
      drawStone(0);
      if (x < 0) drawStone(W);
      if (x + w > W) drawStone(-W);
    }
  }
  const bb = document.createElement("canvas");
  bb.width = bb.height = W;
  const gbb = bb.getContext("2d")!;
  gbb.filter = "blur(4px)";
  gbb.drawImage(b, 0, 0);

  const mk = (cv: HTMLCanvasElement, srgb: boolean) => {
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(5.5, 5.5);
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  return new THREE.MeshStandardMaterial({
    map: mk(c, true),
    bumpMap: mk(bb, false),
    bumpScale: 0.9,
    roughness: 0.84,
    metalness: 0,
  });
};

export const paintedBrick = (baseHex = "#c76246", seed = 23) => {
  const W = 1024;
  const R = rnd(seed * 7919);
  const c = document.createElement("canvas");
  c.width = c.height = W;
  const g = c.getContext("2d")!;
  g.fillStyle = "#5c4c4a";
  g.fillRect(0, 0, W, W);

  const base = new THREE.Color(baseHex);
  const hsl = { h: 0, s: 0, l: 0 };
  base.getHSL(hsl);
  const rows = 12, cols = 6, rh = W / rows, cw = W / cols, gap = 7;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let k = -1; k <= cols; k++) {
      const x = k * cw + off + gap * 0.5, y = r * rh + gap * 0.5, w = cw - gap, h = rh - gap;
      const cl = base.clone().setHSL(hsl.h + (R() - 0.5) * 0.025, hsl.s * (0.88 + R() * 0.2), hsl.l * (0.86 + R() * 0.26));
      for (const dx of [0, W, -W]) {
        g.fillStyle = `#${cl.getHexString()}`;
        g.beginPath();
        g.roundRect(x + dx, y, w, h, 5);
        g.fill();
        g.fillStyle = "rgba(255,238,216,0.22)";
        g.fillRect(x + dx + 4, y + 3, w - 8, 5);
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.86, metalness: 0 });
  const U = { uScale: { value: 1 / 1.9 } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader =
      "uniform float uScale;\n" +
      sh.vertexShader.replace(
        "#include <uv_vertex>",
        `#include <uv_vertex>
        { vec3 an = abs(normal); vec2 q = an.x > an.y && an.x > an.z ? position.zy : (an.y > an.z ? position.xz : position.xy); vMapUv = q * uScale; }`
      );
  };
  m.customProgramCacheKey = () => "brickp";
  return m;
};

/** Bold readable English wooden signboard — emissive painted front face (look_and_light.md §6) + 5 cm thick wood backing */
export const paintedSign = (
  text: string,
  w: number,
  h: number,
  opts: { bg?: string; border?: string; fg?: string; accent?: string } = {}
) => {
  const bg = opts.bg ?? "#223b66";
  const border = opts.border ?? "#e8b648";
  const fg = opts.fg ?? "#fff7e2";
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = Math.max(128, Math.round(512 * (h / w)));
  const g = cv.getContext("2d")!;
  g.fillStyle = bg;
  g.fillRect(0, 0, cv.width, cv.height);
  // Crisp decorative border + corner rivets
  g.strokeStyle = border;
  g.lineWidth = 14;
  g.strokeRect(14, 14, cv.width - 28, cv.height - 28);
  g.fillStyle = border;
  for (const [rx, ry] of [
    [32, 32],
    [cv.width - 32, 32],
    [32, cv.height - 32],
    [cv.width - 32, cv.height - 32],
  ]) {
    g.beginPath();
    g.arc(rx, ry, 7, 0, Math.PI * 2);
    g.fill();
  }
  // Bold centered lettering
  const fs = Math.min(cv.height * 0.48, (cv.width * 0.84) / Math.max(4, text.length * 0.62));
  g.font = `900 ${Math.round(fs)}px Arial Black, Impact, sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineWidth = Math.max(6, fs * 0.14);
  g.strokeStyle = "#16121c";
  g.strokeText(text, cv.width / 2, cv.height / 2 + 2);
  g.fillStyle = fg;
  g.fillText(text, cv.width / 2, cv.height / 2 + 2);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const grp = new THREE.Group();
  const backingM = paintedWood({ base: "#7c4f2b", width: 0.14, metres: 1.0, grain: 1.2, nails: false });
  const B = new Builder();
  B.box(w, h, 0.055, backingM, 0, 0, 0, 0.015);
  grp.add(B.done());

  // Emissive painted face sits 0.032 m in front of the backing center (clean clearance, zero flicker)
  const faceM = new THREE.MeshStandardMaterial({
    map: tex,
    emissive: new THREE.Color("#ffffff"),
    emissiveMap: tex,
    emissiveIntensity: 0.42,
    roughness: 0.55,
    metalness: 0,
  });
  const face = msh(new THREE.PlaneGeometry(w - 0.03, h - 0.03), faceM, [0, 0, 0.03]);
  face.userData.noInk = true;
  grp.add(face);
  return grp;
};

/** Water surface material with subtle animated painterly shimmer */
export const waterSurfaceMat = (color = "#1ea6cc") =>
  new THREE.MeshStandardMaterial({
    color,
    emissive: new THREE.Color("#104e6e"),
    emissiveIntensity: 0.25,
    roughness: 0.16,
    metalness: 0.1,
    transparent: true,
    opacity: 0.9,
  });

/** HERO ANVIL ON IRON-BANDED OAK STUMP (origin = center of stump base on courtyard floor) */
export const buildHeroAnvil = () => {
  const g = new THREE.Group();
  const stumpM = paintedWood({ base: "#a96e38", width: 0.14, metres: 1.0, vertical: true, box: false, grain: 1.6, nails: false });
  const stumpTopM = paintedWood({ base: "#cca06a", width: 0.2, metres: 0.8, grain: 0.8, nails: false });
  const ironDark = paintedMetal("#424d5e", { rough: 0.36, metal: 0.32 });
  const steelFace = paintedMetal("#92a0b4", { rough: 0.22, metal: 0.45 });
  const brass = paintedMetal("#e2ae3b", { rough: 0.3, metal: 0.4 });

  // Stump body
  const stump = msh(new THREE.CylinderGeometry(ANVIL.stumpR * 0.96, ANVIL.stumpR * 1.04, ANVIL.stumpH, 24), stumpM, [0, ANVIL.stumpH / 2, 0]);
  g.add(stump);
  g.add(msh(new THREE.CylinderGeometry(ANVIL.stumpR * 0.95, ANVIL.stumpR * 0.95, 0.02, 24), stumpTopM, [0, ANVIL.stumpH, 0]));
  // Two heavy iron hoops around the oak stump
  for (const hy of [0.14, 0.41]) {
    g.add(msh(new THREE.CylinderGeometry(ANVIL.stumpR + 0.012, ANVIL.stumpR + 0.012, 0.055, 24, 1, true), ironDark, [0, hy, 0]));
  }

  // Sculpted medieval anvil sitting from y = ANVIL.stumpH (0.52) up to ANVIL.topY (0.90)
  const B = new Builder();
  // Stepped base feet
  B.box(0.56, 0.07, 0.34, ironDark, 0.02, 0.555, 0, 0.015);
  B.box(0.42, 0.06, 0.26, ironDark, 0.02, 0.61, 0, 0.015);
  // Narrow waist
  B.box(0.32, 0.13, 0.20, ironDark, 0.02, 0.70, 0, 0.02);
  // Heavy upper body block
  B.box(0.58, 0.12, 0.28, ironDark, 0.02, 0.815, 0, 0.022);
  // Polished striking top plate (top at exactly y = ANVIL.topY = 0.90!)
  B.box(0.56, 0.045, 0.27, steelFace, 0.02, 0.878, 0, 0.008);
  // Tapered conical horn pointing -X
  B.cyl(0.095, 0.34, ironDark, -0.40, 0.81, 0, [0, 0, Math.PI / 2], 18, 0.022);
  // Heel tail pointing +X
  B.box(0.18, 0.085, 0.21, ironDark, 0.35, 0.825, 0, 0.016);
  // Four brass anchor spikes holding anvil feet to the oak stump
  for (const sx of [-0.24, 0.28]) {
    for (const sz of [-0.14, 0.14]) {
      B.cyl(0.018, 0.04, brass, sx, 0.56, sz, [0, 0, 0], 8);
    }
  }
  g.add(B.done());
  return shadowed(g);
};

/** HERO PRINCE RUPERT'S DROP (smooth single continuous teardrop + graceful curved tapered tail, crisp cyan-teal rim + specular glint) */
export const buildGlassDrop = (opts: { molten?: boolean; scale?: number } = {}) => {
  const g = new THREE.Group();
  const s = opts.scale ?? 1.0;

  // Deep glossy cyan-teal shell with crisp contrast so the teardrop + tail read unmistakably against stone/sky
  const mat = opts.molten
    ? new THREE.MeshStandardMaterial({
        color: "#ff8c20",
        emissive: new THREE.Color("#ff4e08"),
        emissiveIntensity: 2.1,
        roughness: 0.16,
        metalness: 0,
      })
    : new THREE.MeshStandardMaterial({
        color: "#6cd8f0",
        emissive: new THREE.Color("#1f7fa0"),
        emissiveIntensity: 0.42,
        roughness: 0.08,
        metalness: 0.22,
      });

  // 1. Smooth Lathe teardrop body (from bulbous nose at x = -0.068 tapering cleanly into neck at x = +0.065)
  const lathePts: THREE.Vector2[] = [];
  const N = 22;
  for (let i = 0; i <= N; i++) {
    const t = i / N; // 0 = round nose tip, 1 = neck start
    const y = (t - 0.35) * 0.145 * s;
    const r = Math.sin(Math.pow(t, 0.52) * Math.PI) * 0.056 * s;
    lathePts.push(new THREE.Vector2(Math.max(t > 0.85 ? 0.015 * s : 0.001, r), y));
  }
  const bulbGeo = new THREE.LatheGeometry(lathePts, 24);
  bulbGeo.rotateZ(-Math.PI / 2); // Align bulb along +X (nose at -X, neck toward +X)
  const bulb = msh(bulbGeo, mat, [0, 0.054 * s, 0]);
  g.add(bulb);

  // 2. Crisp white glass specular glint dot on upper-left cheek of bulb
  const glint = msh(
    new THREE.SphereGeometry(0.016 * s, 10, 8),
    new THREE.MeshBasicMaterial({ color: opts.molten ? "#fff6b0" : "#ffffff" }),
    [-0.018 * s, 0.086 * s, 0.026 * s]
  );
  glint.scale.set(1.5, 0.75, 0.6);
  glint.userData.noInk = true;
  g.add(glint);

  // 3. Smooth continuous tapered glass tail (single custom tube mesh along curved S-tail, zero segment seams!)
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.072 * s, 0.054 * s, 0),
    new THREE.Vector3(0.135 * s, 0.050 * s, 0.012 * s),
    new THREE.Vector3(0.205 * s, 0.082 * s, 0.020 * s),
    new THREE.Vector3(0.265 * s, 0.138 * s, 0.005 * s),
    new THREE.Vector3(0.295 * s, 0.172 * s, -0.006 * s),
  ]);
  const tubular = 28, radial = 10;
  const frames = curve.computeFrenetFrames(tubular, false);
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= tubular; i++) {
    const u = i / tubular;
    const pt = curve.getPointAt(u);
    const rad = (0.0165 * Math.pow(1 - u, 1.35) + 0.0032) * s;
    const Nv = frames.normals[i], Bv = frames.binormals[i];
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      pos.push(
        pt.x + rad * (ca * Nv.x + sa * Bv.x),
        pt.y + rad * (ca * Nv.y + sa * Bv.y),
        pt.z + rad * (ca * Nv.z + sa * Bv.z)
      );
    }
  }
  for (let i = 0; i < tubular; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j;
      const b = a + radial + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const tailGeo = new THREE.BufferGeometry();
  tailGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  tailGeo.setIndex(idx);
  tailGeo.computeVertexNormals();
  const tailMesh = new THREE.Mesh(tailGeo, mat);
  g.add(tailMesh);

  // 4. Subtle dark contact shadow disc directly beneath the bulb so it anchors cleanly onto the steel anvil
  const sh = msh(
    new THREE.CircleGeometry(0.056 * s, 16),
    new THREE.MeshBasicMaterial({ color: "#1c2838", transparent: true, opacity: 0.35 }),
    [0, 0.004, 0],
    [-Math.PI / 2, 0, 0]
  );
  sh.userData.noInk = true;
  g.add(sh);

  return g;
};

/** HERO SLEDGEHAMMER (origin = grip center near bottom of oak handle; head sits at y = +1.05 m) */
export const buildSledgehammer = (opts: { dented?: boolean; broken?: boolean } = {}) => {
  const g = new THREE.Group();
  const handleM = paintedWood({ base: "#c88d48", width: 0.08, metres: 0.8, vertical: true, grain: 1.5, nails: false });
  const steelM = paintedMetal("#4f5b6e", { rough: 0.34, metal: 0.38 });
  const faceM = paintedMetal("#8f9db0", { rough: 0.24, metal: 0.45 });
  const dentM = paintedMetal("#252d3c", { rough: 0.55, metal: 0.2 });
  const gripM = flatPaint("#6e3824", 0.85);

  const B = new Builder();
  // Leather wrap grip near base
  B.cyl(0.026, 0.26, gripM, 0, 0.14, 0, [0, 0, 0], 12);
  // Oak handle (shortened jagged stub if broken)
  const hLen = opts.broken ? 0.56 : 1.06;
  B.cyl(0.022, hLen, handleM, 0, hLen / 2 + 0.02, 0, [0, 0, 0], 12, 0.025);
  if (!opts.broken) {
    // Massive double-faced steel sledgehammer head at y = 1.06
    B.box(0.34, 0.16, 0.16, steelM, 0, 1.06, 0, 0.022);
    // Chamfered bright steel striking cheeks
    B.box(0.03, 0.14, 0.14, faceM, -0.175, 1.06, 0, 0.008);
    B.box(0.03, 0.14, 0.14, faceM, 0.175, 1.06, 0, 0.008);
    // Steel collar band
    B.box(0.08, 0.17, 0.17, steelM, 0, 1.06, 0, 0.01);
    if (opts.dented) {
      // Deep comical round crater stamped squarely into BOTH the +Z camera-facing cheek and bottom striking face!
      B.cyl(0.056, 0.028, dentM, 0, 1.06, 0.075, [Math.PI / 2, 0, 0], 18);
      B.put(new THREE.TorusGeometry(0.056, 0.014, 10, 20), faceM, [0, 1.06, 0.086], [0, 0, 0]);
      B.cyl(0.046, 0.025, dentM, 0, 0.985, 0, [0, 0, 0], 16);
    }
  }
  g.add(B.done());
  return shadowed(g);
};

/** COLD WATER QUENCHING BUCKET (origin = bottom center on courtyard floor) */
export const buildQuenchBucket = () => {
  const g = new THREE.Group();
  const H = BUCKET.height;
  const staves = paintedWood({ base: "#be8342", width: 0.09, metres: 0.8, box: false, vertical: true, grain: 1.4, nails: false });
  const hoopM = paintedMetal("#4a5568", { rough: 0.35, metal: 0.35 });

  // Tapered open staved cylinder
  const wall = msh(new THREE.CylinderGeometry(BUCKET.radiusTop, BUCKET.radiusBot, H, 28, 1, true), staves, [0, H / 2, 0]);
  (wall.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  g.add(wall);
  // Bottom disc
  g.add(msh(new THREE.CylinderGeometry(BUCKET.radiusBot, BUCKET.radiusBot, 0.03, 24), staves, [0, 0.02, 0]));
  // Thick wooden rim ring
  const rim = msh(new THREE.TorusGeometry(BUCKET.radiusTop, 0.018, 10, 28), staves, [0, H, 0], [Math.PI / 2, 0, 0]);
  g.add(rim);
  // Iron hoops
  for (const u of [0.22, 0.78]) {
    const r = bucketRadius(u * H) + 0.008;
    g.add(msh(new THREE.CylinderGeometry(r, r - 0.004, 0.042, 28, 1, true), hoopM, [0, u * H, 0]));
  }
  // Sparkling blue cold water surface inside
  const water = msh(new THREE.CircleGeometry(BUCKET.radiusTop - 0.016, 24), waterSurfaceMat("#26b2dc"), [0, BUCKET.waterY, 0], [-Math.PI / 2, 0, 0]);
  water.userData.noInk = true;
  water.name = "bucketWater";
  g.add(water);
  return shadowed(g);
};

/** OVERSIZED QUENCH TANK WATER TROUGH (Zone D, origin = bottom center on courtyard floor) */
export const buildQuenchTrough = () => {
  const g = new THREE.Group();
  const { len, wid, h, waterY } = TROUGH;
  const woodM = paintedWood({ base: "#a96e38", width: 0.16, metres: 1.4, grain: 1.5, variation: 0.1 });
  const woodDarkM = paintedWood({ base: "#7c4e28", width: 0.14, metres: 1.2, grain: 1.2 });
  const ironM = paintedMetal("#434e60", { rough: 0.38, metal: 0.32 });
  const t = 0.075;

  const B = new Builder();
  // Thick bottom floor + timber skid feet
  B.box(len, 0.08, wid, woodDarkM, 0, 0.12, 0, 0.015);
  B.box(0.14, 0.10, wid * 0.92, woodDarkM, -len * 0.36, 0.05, 0, 0.015);
  B.box(0.14, 0.10, wid * 0.92, woodDarkM, len * 0.36, 0.05, 0, 0.015);
  // Four sturdy plank walls
  B.box(len, h - 0.12, t, woodM, 0, (h + 0.12) / 2, wid / 2 - t / 2, 0.015);
  B.box(len, h - 0.12, t, woodM, 0, (h + 0.12) / 2, -wid / 2 + t / 2, 0.015);
  B.box(t, h - 0.12, wid - t * 2, woodM, -len / 2 + t / 2, (h + 0.12) / 2, 0, 0.015);
  B.box(t, h - 0.12, wid - t * 2, woodM, len / 2 - t / 2, (h + 0.12) / 2, 0, 0.015);
  // Heavy iron corner bindings & horizontal tie-bands
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      B.box(0.09, h - 0.08, 0.09, ironM, sx * (len / 2 - 0.02), (h + 0.10) / 2, sz * (wid / 2 - 0.02), 0.01);
    }
  }
  for (const hy of [0.30, 0.68]) {
    B.box(len + 0.03, 0.048, wid + 0.03, ironM, 0, hy, 0, 0.008);
  }
  g.add(B.done());

  // Sparkling animated water surface
  const water = msh(new THREE.PlaneGeometry(len - t * 2.1, wid - t * 2.1, 12, 8), waterSurfaceMat("#1ca8d4"), [0, waterY, 0], [-Math.PI / 2, 0, 0]);
  water.userData.noInk = true;
  water.name = "troughWater";
  g.add(water);

  // Bold English plaque "QUENCH TANK" mounted on cleats >= 4.5 cm off the front wall (zero z-fighting!)
  const sign = paintedSign("QUENCH TANK", 0.92, 0.26, { bg: "#1c4a6e", border: "#76d4f0", fg: "#ffffff" });
  sign.position.set(-0.08, 0.48, wid / 2 + 0.055);
  g.add(sign);
  return shadowed(g);
};

/** GLASSMAKER'S WORKBENCH WITH CRUCIBLE, COLORFUL GLASS BOTTLES & GLASSWORKS SIGN (Zone A) */
export const buildGlassWorkbench = () => {
  const g = new THREE.Group();
  const { w, d, h } = BENCH;
  const topM = paintedWood({ base: "#cc9252", width: 0.16, metres: 1.4, grain: 1.4 });
  const legM = paintedWood({ base: "#935f32", width: 0.12, metres: 1.0, grain: 1.2 });
  const ironM = paintedMetal("#4a5364", { rough: 0.4, metal: 0.3 });
  const clayM = flatPaint("#8a5846", 0.86);
  const lavaM = new THREE.MeshStandardMaterial({
    color: "#ff9e2e",
    emissive: new THREE.Color("#ff5208"),
    emissiveIntensity: 2.0,
    roughness: 0.3,
  });

  const B = new Builder();
  // Tabletop + lower shelf + four thick legs
  B.box(w, 0.075, d, topM, 0, h - 0.038, 0, 0.015);
  B.box(w - 0.16, 0.045, d - 0.14, legM, 0, 0.24, 0, 0.01);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      B.box(0.085, h - 0.05, 0.085, legM, sx * (w / 2 - 0.10), (h - 0.05) / 2, sz * (d / 2 - 0.09), 0.012);
    }
  }
  // Two vertical sign posts rising behind the bench to hold "GLASSWORKS"
  for (const sx of [-0.62, 0.62]) {
    B.box(0.07, 1.38, 0.07, legM, sx, h + 0.68, -d / 2 + 0.06, 0.01);
  }
  // Small glowing crucible pot on iron brazier tripod (right end of bench)
  B.cyl(0.14, 0.22, clayM, 0.44, h + 0.11, 0.06, [0, 0, 0], 14, 0.17);
  B.cyl(0.12, 0.04, lavaM, 0.44, h + 0.21, 0.06, [0, 0, 0], 14);
  // Glassmaker's long iron blowpipe resting diagonally across bench
  B.cyl(0.014, 1.05, ironM, 0.08, h + 0.025, 0.16, [0, 0.18, Math.PI / 2], 10);
  // Glowing molten bead on the tip of the blowpipe
  B.ball(0.042, lavaM, 0.58, h + 0.04, 0.06);
  g.add(B.done());

  // Vibrant colored blown-glass bottles on the bench (strong emerald/teal + cobalt + ruby + amber accents)
  const bottles: Array<[number, number, number, string, number]> = [
    [-0.50, h, -0.10, "#1d74d8", 0.27],
    [-0.30, h, -0.14, "#1aa86a", 0.34],
    [-0.10, h, -0.06, "#289c52", 0.25],
    [-0.42, h, 0.12, "#d8464c", 0.22],
    [0.06, h, -0.18, "#e6a42c", 0.29],
  ];
  for (const [bx, by, bz, col, bh] of bottles) {
    const bm = new THREE.MeshStandardMaterial({
      color: col,
      emissive: new THREE.Color(col),
      emissiveIntensity: 0.16,
      roughness: 0.14,
      metalness: 0.08,
    });
    g.add(msh(new THREE.SphereGeometry(bh * 0.30, 14, 12), bm, [bx, by + bh * 0.28, bz]));
    g.add(msh(new THREE.CylinderGeometry(bh * 0.09, bh * 0.13, bh * 0.52, 12), bm, [bx, by + bh * 0.65, bz]));
  }

  // Coiled rope neatly tucked on lower shelf
  const R = new Ropes();
  R.coil([-0.32, 0.27, 0.04], 0.22, 5, 0.015);
  g.add(R.mesh(ropeMat("#d0a96c")));

  // Emissive bold English sign "GLASSWORKS" perched on the bench posts
  const sign = paintedSign("GLASSWORKS", 1.38, 0.34, { bg: "#175468", border: "#8be6f2", fg: "#ffffff" });
  sign.position.set(0, h + 1.18, -d / 2 + 0.12);
  g.add(sign);
  return shadowed(g);
};

/** OAK BARREL (reuses exact layout.ts barrelRadius profile for checker consistency) */
export const buildOakBarrel = (H = PROP_BARREL.height, tint = "#c2823e") => {
  const g = new THREE.Group();
  const prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    const y = (i / 14) * H;
    prof.push(new THREE.Vector2(barrelRadius(y, H), y));
  }
  const geo = new THREE.LatheGeometry(prof, 32);
  const uv = geo.attributes.uv;
  const R = barrelRadius(H / 2, H);
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * 2 * Math.PI * R) / 0.9, (uv.getY(i) * H) / 0.9);
  const staves = paintedWood({ base: tint, metres: 0.9, box: false, width: 0.1, len: 0, nails: false, grain: 1.4, variation: 0.1 });
  g.add(msh(geo, staves));
  const hoopM = paintedMetal("#465060", { rough: 0.36, metal: 0.3 });
  for (const u of [0.1, 0.28, 0.72, 0.9]) {
    const y0 = u * H - 0.025, y1 = u * H + 0.025;
    g.add(msh(new THREE.CylinderGeometry(barrelRadius(y1, H) + 0.008, barrelRadius(y0, H) + 0.008, 0.05, 32, 1, true), hoopM, [0, u * H, 0]));
  }
  const lidM = paintedWood({ base: "#b47a3a", metres: 0.6, box: false, width: 0.1, len: 0, nails: false });
  const rTop = barrelRadius(H, H) * 0.86;
  g.add(msh(new THREE.CylinderGeometry(rTop, rTop, 0.02, 24), lidM, [0, H - 0.02, 0]));
  return shadowed(g);
};

/** EMERALD BLOWN-GLASS CARBOY JUG + STACKED FIREWOOD + INGOTS (micro-dressing + green accent!) */
export const buildCourtyardMicroProps = () => {
  const g = new THREE.Group();
  const emeraldGlass = new THREE.MeshStandardMaterial({
    color: "#229e62",
    emissive: new THREE.Color("#145e3a"),
    emissiveIntensity: 0.2,
    roughness: 0.12,
    metalness: 0.1,
  });
  const wickerM = paintedWood({ base: "#b48244", width: 0.08, metres: 0.6, grain: 1.2, nails: false });
  const logM = paintedWood({ base: "#7e502c", width: 0.12, metres: 0.8, grain: 1.8, nails: false });
  const ingotM = paintedMetal("#566276", { rough: 0.36, metal: 0.42 });

  // Big emerald glass carboy jug resting beside the cold-water quenching bucket
  const carboy = new THREE.Group();
  carboy.position.set(-1.72, 0, 0.72);
  carboy.add(msh(new THREE.CylinderGeometry(0.18, 0.16, 0.22, 18), wickerM, [0, 0.11, 0]));
  carboy.add(msh(new THREE.SphereGeometry(0.18, 18, 14), emeraldGlass, [0, 0.28, 0]));
  carboy.add(msh(new THREE.CylinderGeometry(0.048, 0.072, 0.18, 14), emeraldGlass, [0, 0.48, 0]));
  carboy.add(msh(new THREE.TorusGeometry(0.056, 0.015, 8, 16), emeraldGlass, [0, 0.56, 0], [Math.PI / 2, 0, 0]));
  g.add(carboy);

  // Neatly stacked firewood logs beside the stone forge hearth base
  const B = new Builder();
  const logCoords: Array<[number, number, number, number]> = [
    [1.18, 0.06, -1.62, 0.18],
    [1.32, 0.06, -1.58, -0.10],
    [1.46, 0.06, -1.55, 0.06],
    [1.25, 0.16, -1.60, -0.05],
    [1.39, 0.16, -1.56, 0.12],
    [1.32, 0.26, -1.58, 0.02],
  ];
  for (const [lx, ly, lz, ry] of logCoords) {
    B.cyl(0.058, 0.52, logM, lx, ly, lz, [Math.PI / 2, ry, 0.12], 10);
  }
  // Two cast iron ingots & a spare horseshoe resting on the cobbles near the anvil stump
  B.box(0.24, 0.06, 0.10, ingotM, -0.58, 0.03, 0.42, 0.012, [0, 0.35, 0]);
  B.box(0.24, 0.06, 0.10, ingotM, -0.46, 0.03, 0.56, 0.012, [0, -0.22, 0]);
  B.box(0.22, 0.06, 0.09, ingotM, -0.52, 0.09, 0.49, 0.012, [0, 0.12, 0]);
  B.put(new THREE.TorusGeometry(0.07, 0.015, 8, 16, Math.PI * 1.45), ingotM, [0.42, 0.018, 0.68], [Math.PI / 2, 0, 0.6]);
  g.add(B.done());

  // Subtle translucent water splash puddles beside bucket and QUENCH TANK (sits 1 cm above floor? Wait: SKILL.md says >= 4 cm or transparent depthWrite false with polygonOffset!)
  const puddleM = new THREE.MeshStandardMaterial({
    color: "#3b8db0",
    roughness: 0.12,
    metalness: 0.15,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  for (const [px, pz, rx, rz] of [
    [-1.12, 0.66, 0.28, 0.20],
    [1.35, 1.32, 0.38, 0.26],
  ]) {
    const p = msh(new THREE.CircleGeometry(1, 20), puddleM, [px, 0.012, pz], [-Math.PI / 2, 0, 0]);
    p.scale.set(rx, rz, 1);
    p.userData.noInk = true;
    g.add(p);
  }

  return shadowed(g);
};

/** TIMBER WARNING POST ("KEEP CLEAR") + HAMMER/TONGS TOOL RACK */
export const buildWarningPost = () => {
  const g = new THREE.Group();
  const postM = paintedWood({ base: "#8c5b32", width: 0.1, metres: 0.8, vertical: true, grain: 1.3 });
  const B = new Builder();
  B.box(0.09, 1.36, 0.09, postM, 0, 0.68, 0, 0.012);
  B.box(0.24, 0.07, 0.24, paintedMetal("#485466"), 0, 0.035, 0, 0.01);
  g.add(B.done());
  const sign = paintedSign("KEEP CLEAR", 0.66, 0.24, { bg: "#9e2b2b", border: "#f2c248", fg: "#fff8e8" });
  sign.position.set(0, 1.18, 0.085); // >= 4.5 cm forward of post face!
  g.add(sign);
  return shadowed(g);
};
