// Glass Drop Short · LIGHTS: clean sunlit coastal afternoon + X-Ray blueprint cutaway lighting.
// Built on kit/light.ts (NeutralToneMapping, painted sky over CC0 HDRI, strong warm sun + cool blue fill).
import * as THREE from "three";
import { palette, mountLight, skyBlend, paintedSky, type Light, type SkyBlend, type Preset } from "../../kit/light";
import type { SeaColors } from "../../kit/sea";

export type Hour = "afternoon" | "dawn" | "night";
export type ForgePreset = Preset & {
  skyTint: string;
  skyCol: string;
  groundCol: string;
  sea: SeaColors;
  expo: number;
  painted: { top: string; hor: string; paint: number; halo: number };
  character: { shadow: string; strength: number; length: number; color: string; ambient: string };
};

export const PRESETS: Record<Hour, ForgePreset> = {
  /** CLEAN COASTAL AFTERNOON: crisp warm sun from upper-left-back/side casting clear shadows across cool limestone cobbles,
   *  bright azure sky + turquoise coastal sea so warm orange-brown brick/wood stays balanced (< 65%) with zero sepia cast. */
  afternoon: {
    hdr: "sky/kloppenheim_06_puresky_2k.hdr",
    light: { sun: [-0.62, 0.72, 0.56], strength: 3.30, fill: 1.24, warm: "#fff0d6", soft: 1.6 },
    env: 0.28,
    bg: 1.0,
    blur: 0,
    fog: [36, 210],
    fogColor: "#cbe0f2",
    shadow: "#423256",
    satur: 0.12,
    skyTint: "#ffffff",
    skyCol: "#c8ddf5",
    groundCol: "#a2aec0",
    expo: 0.95,
    sea: {
      near: "#1a8ea8",
      far: "#34aec4",
      crest: "#7ee0dc",
      sky: "#5a9ed8",
      horizon: "#bce2ec",
      foam: "#f6faff",
      stroke: 0.9,
      sunGlint: 0.55,
      fog: "#cbe0f2",
      fogD: [140, 1200],
      warm: 0.08,
    },
    character: { shadow: "#3a2e52", strength: 0.48, length: 1.4, color: "#fff5e8", ambient: "#b8c6e4" },
    painted: { top: "#568ac6", hor: "#f8e4cc", paint: 1, halo: 0.85 },
  },
  dawn: {
    hdr: "sky/spruit_sunrise_2k.hdr",
    light: { sun: [-0.45, 0.42, 0.78], strength: 3.4, fill: 1.4, warm: "#ffe6cc", soft: 1.8 },
    env: 0.25,
    bg: 1.0,
    blur: 0,
    fog: [110, 1300],
    fogColor: "#dfe9f5",
    shadow: "#42529a",
    satur: 0.24,
    skyTint: "#ffffff",
    skyCol: "#dce8fc",
    groundCol: "#efe0d4",
    expo: 1.0,
    sea: {
      near: "#12a2b4",
      far: "#3cc8cc",
      crest: "#7cf0e4",
      sky: "#62b4ea",
      horizon: "#c4ecee",
      foam: "#ffffff",
      stroke: 1,
      sunGlint: 0.6,
      fog: "#dcecf2",
      fogD: [240, 1600],
      warm: 0.12,
    },
    character: { shadow: "#2e3660", strength: 0.5, length: 1.8, color: "#fff0e6", ambient: "#b0bce0" },
    painted: { top: "#4a96e8", hor: "#ffdec8", paint: 1, halo: 0.75 },
  },
  night: {
    hdr: "sky/rogland_moonlit_night_2k.hdr",
    light: { sun: [-0.85, 0.48, 0.35], strength: 1.2, fill: 1.05, warm: "#8ca8ff", soft: 2.2 },
    env: 0.25,
    bg: 0.55,
    blur: 0,
    fog: [60, 900],
    fogColor: "#2c4a96",
    shadow: "#1b284d",
    satur: 0.1,
    skyTint: "#cfdcff",
    skyCol: "#4874ea",
    groundCol: "#263c8c",
    expo: 1.0,
    sea: {
      near: "#1450a8",
      far: "#1f5cb4",
      crest: "#3f8fe0",
      sky: "#3566c4",
      horizon: "#5c8ee0",
      foam: "#d6e6ff",
      stroke: 0.9,
      sunGlint: 1.2,
      fog: "#3a5eb0",
      fogD: [160, 1500],
      warm: 0.25,
    },
    character: { shadow: "#0c1430", strength: 0.55, length: 1.0, color: "#c8d6fa", ambient: "#788cc8" },
    painted: { top: "#152a80", hor: "#4a7ad8", paint: 1, halo: 0 },
  },
};

export type PointLamp = { pos: [number, number, number]; color: string; strength: number; reach: number };
export type CharacterLight = {
  key: { dir: [number, number, number]; color: string; strength: number };
  lamps: PointLamp[];
  shadow: string;
  shadowStrength: number;
  shadowLength: number;
  color: string;
  ambient: string;
};

export const haloTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.12, "rgba(255,255,255,0.62)");
    gr.addColorStop(0.32, "rgba(255,255,255,0.24)");
    gr.addColorStop(0.65, "rgba(255,255,255,0.06)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
})();

const mixC = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
const mixN = (a: number, b: number, k: number) => a + (b - a) * k;

export type Lights = {
  light: Light;
  sky: SkyBlend | null;
  halo: THREE.Sprite;
  load: (url: (h: Hour) => string) => Promise<void>;
  blend: (a: Hour, b: Hour, k: number, flash?: number) => {
    sea: SeaColors;
    sun: THREE.Vector3;
    sunCol: THREE.Color;
    character: CharacterLight;
    expo: number;
  };
};

export const mountLights = (scene: THREE.Scene, gl: THREE.WebGLRenderer): Lights => {
  const P = palette("#efe4cc", "#1eb3c2", "#ffae4c");
  const A0 = PRESETS.afternoon;
  const light = mountLight(scene, gl, P, { ...A0.light, map: 4096, skyCol: A0.skyCol, groundCol: A0.groundCol });
  scene.fog = new THREE.Fog(new THREE.Color(A0.fogColor), A0.fog[0], A0.fog[1]);

  let urlOf: (h: Hour) => string = () => "";
  const PP = palette("#efe4cc", "#1eb3c2", "#ffae4c");
  PP.skyTop = new THREE.Color(A0.painted.top);
  PP.horizon = new THREE.Color(A0.painted.hor);
  const paint = paintedSky(scene, PP, light.sunDir, { halo: A0.painted.halo });
  paint.renderOrder = -9;
  const pm = paint.material as THREE.ShaderMaterial;
  pm.transparent = true;
  pm.fragmentShader = pm.fragmentShader
    .replace("gl_FragColor = vec4(c, 1.0); }", "gl_FragColor = vec4(c, uPaint); }")
    .replace(
      "vec3 c = mix(uH, uA, pow(h, 0.45));",
      "vec3 cr = mix(vec3(1.0, 0.96, 0.88), uH * 1.1, uNight), az = mix(vec3(0.46, 0.76, 0.99), mix(uH, uA, 0.5), uNight); vec3 c = h < 0.03 ? mix(uH, cr, h / 0.03) : (h < 0.14 ? mix(cr, az, smoothstep(0.03, 0.14, h)) : mix(az, uA, pow((h - 0.14) / 0.86, 0.72)));"
    )
    .replace("vec3(0.62, 0.68, 0.82)", "vec3(0.97, 0.88, 0.82)")
    .replace("vec3(1.05, 1.02, 0.98)", "vec3(1.0, 0.99, 0.97)")
    .replace("uniform float uK;", "uniform float uK; uniform float uPaint; uniform float uNight;")
    .replace("c = mix(c, cloud, m * 0.9);", "c = mix(c, mix(cloud, uA * 2.2 + 0.02, uNight), m * 0.9 * (1.0 - 0.45 * uNight));")
    .replace(
      "vec3(1.0, 0.85, 0.6) * (0.45 * pow(s, 6.0) + 0.9 * pow(s, 48.0))",
      "vec3(1.0, 0.76, 0.46) * (0.2 * pow(s, 12.0) + 0.55 * pow(s, 120.0))"
    );
  pm.uniforms.uPaint = { value: 1 };
  pm.uniforms.uNight = { value: 0 };
  pm.needsUpdate = true;

  const envs: Partial<Record<Hour, { env: THREE.Texture; az: number }>> = {};
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: haloTex(),
      color: "#ffb668",
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
      toneMapped: false,
      transparent: true,
    })
  );
  halo.renderOrder = -8;
  halo.frustumCulled = false;
  scene.add(halo);

  const L: Lights = {
    light,
    sky: null,
    halo,
    load: async (url) => {
      urlOf = url;
      const hs: Hour[] = ["afternoon", "dawn", "night"];
      L.sky = await skyBlend(scene, gl, hs.map(url), { envCap: 3 });
      const { RGBELoader } = await import("three/examples/jsm/loaders/RGBELoader.js");
      for (const h of hs) {
        const t = await new RGBELoader().setDataType(THREE.FloatType).loadAsync(url(h));
        const img = t.image as unknown as { data: Float32Array; width: number; height: number };
        let best = -1, bi = 0;
        for (let i = 0; i < img.width * img.height; i++) {
          const l = img.data[i * 4] + img.data[i * 4 + 1] + img.data[i * 4 + 2];
          if (l > best) { best = l; bi = i; }
        }
        const d2 = new Float32Array(img.data.length);
        for (let i = 0; i < d2.length; i++) d2[i] = Math.min(img.data[i], 3);
        const noSun = new THREE.DataTexture(d2, img.width, img.height, THREE.RGBAFormat, THREE.FloatType);
        noSun.mapping = THREE.EquirectangularReflectionMapping;
        noSun.flipY = t.flipY;
        noSun.minFilter = noSun.magFilter = THREE.LinearFilter;
        noSun.needsUpdate = true;
        const pmr = new THREE.PMREMGenerator(gl);
        envs[h] = {
          env: pmr.fromEquirectangular(noSun).texture,
          az: (((bi % img.width) + 0.5) / img.width - 0.5) * 2 * Math.PI,
        };
        pmr.dispose();
        noSun.dispose();
        t.dispose();
      }
    },
    blend: (a, b, k, flash = 0) => {
      const A = PRESETS[a], B = PRESETS[b];
      const sun = new THREE.Vector3(...A.light.sun).normalize().lerp(new THREE.Vector3(...B.light.sun).normalize(), k).normalize();
      light.move(sun);
      light.sun.color.set(mixC(A.light.warm, B.light.warm, k)).lerp(new THREE.Color("#ffffff"), flash * 0.6);
      light.sun.intensity = mixN(A.light.strength, B.light.strength, k) + flash * 1.4;
      light.sky.color.set(mixC(A.skyCol, B.skyCol, k)).lerp(new THREE.Color("#e8f6ff"), flash * 0.7);
      light.sky.groundColor.set(mixC(A.groundCol, B.groundCol, k));
      light.sky.intensity = mixN(A.light.fill, B.light.fill, k) + flash * 0.6;
      scene.environmentIntensity = mixN(A.env, B.env, k);

      const f = scene.fog as THREE.Fog;
      f.color.set(mixC(A.fogColor, B.fogColor, k)).lerp(new THREE.Color("#eef8ff"), flash * 0.6);
      f.near = mixN(A.fog[0], B.fog[0], k);
      f.far = mixN(A.fog[1], B.fog[1], k);

      if (L.sky) {
        L.sky.set(
          { url: urlOf(a), sunDir: new THREE.Vector3(...A.light.sun), bg: A.bg, tint: new THREE.Color(A.skyTint) },
          { url: urlOf(b), sunDir: new THREE.Vector3(...B.light.sun), bg: B.bg, tint: new THREE.Color(B.skyTint) },
          k
        );
      }
      {
        const h = k < 0.5 ? a : b;
        const E = envs[h];
        if (E) {
          scene.environment = E.env;
          const Ps = PRESETS[h].light.sun;
          scene.environmentRotation.set(0, E.az - Math.atan2(Ps[2], Ps[0]), 0);
        }
      }
      {
        const cam = scene.userData.camera as THREE.Camera | undefined;
        const hk = mixN(A.painted.halo, B.painted.halo, k);
        const lo = 1 - Math.min(1, Math.max(0, (sun.y - 0.12) / 0.4));
        halo.visible = !!cam && hk > 0.05;
        if (cam) {
          halo.position.copy(cam.position).addScaledVector(sun, 700);
          halo.scale.setScalar(700 * 0.22);
        }
        (halo.material as THREE.SpriteMaterial).opacity = Math.min(1, 0.28 * hk * (0.5 + 0.5 * lo));
        (halo.material as THREE.SpriteMaterial).color.set(mixC(A.light.warm, B.light.warm, k));
      }
      PP.skyTop.set(mixC(A.painted.top, B.painted.top, k)).lerp(new THREE.Color("#b8e6ff"), flash * 0.55);
      PP.horizon.set(mixC(A.painted.hor, B.painted.hor, k)).lerp(new THREE.Color("#ffffff"), flash * 0.55);
      pm.uniforms.uK.value = mixN(A.painted.halo, B.painted.halo, k);
      pm.uniforms.uPaint.value = mixN(A.painted.paint, B.painted.paint, k);
      pm.uniforms.uNight.value = mixN(a === "night" ? 1 : 0, b === "night" ? 1 : 0, k);
      paint.visible = pm.uniforms.uPaint.value > 0.01;

      const ma = A.sea, mb = B.sea;
      const sea: SeaColors = {
        near: mixC(ma.near, mb.near, k),
        far: mixC(ma.far, mb.far, k),
        crest: mixC(ma.crest, mb.crest, k),
        sky: mixC(ma.sky, mb.sky, k),
        horizon: mixC(ma.horizon, mb.horizon, k),
        foam: mixC(ma.foam, mb.foam, k),
        stroke: mixN(ma.stroke, mb.stroke, k),
        sunGlint: mixN(ma.sunGlint, mb.sunGlint, k),
        fog: mixC(ma.fog, mb.fog, k),
        fogD: [mixN(ma.fogD[0], mb.fogD[0], k), mixN(ma.fogD[1], mb.fogD[1], k)],
        warm: mixN(ma.warm ?? 0, mb.warm ?? 0, k),
      };
      const sunCol = light.sun.color.clone();
      const character: CharacterLight = {
        key: { dir: [sun.x, sun.y, sun.z], color: `#${sunCol.getHexString()}`, strength: light.sun.intensity },
        lamps: [],
        shadow: mixC(A.character.shadow, B.character.shadow, k),
        shadowStrength: mixN(A.character.strength, B.character.strength, k),
        shadowLength: mixN(A.character.length, B.character.length, k),
        color: mixC(A.character.color, B.character.color, k),
        ambient: mixC(A.character.ambient, B.character.ambient, k),
      };
      return { sea, sun, sunCol, character, expo: mixN(A.expo, B.expo, k) };
    },
  };
  return L;
};

export const skyUrls = (sf: (p: string) => string) => (h: Hour) => sf(PRESETS[h].hdr);
