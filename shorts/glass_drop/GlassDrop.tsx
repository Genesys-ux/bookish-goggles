// Glass Drop Short · MAIN COMPOSITION:
// 2D card characters on 3D planted-feet skeletons inside the Coastal Royal Forge Courtyard + X-Ray Cutaway + word-by-word captions + audio.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { addSkeletonOverlay, skeletonDebugDefault } from "../../kit/character/debug";
import { mountWorld } from "./world";
import { getCastAt, handAnchorsM } from "./acting";
import { glassCam, SET_STILL_CAM, BEATS, WIDTH, HEIGHT } from "./layout";
import { CAPTION_LINES } from "./words_data";
import type { Hour } from "./lights";

export type GlassDropProps = {
  hour?: Hour;
  setStill?: boolean;
  skeleton?: boolean;
  captions?: boolean;
  withAudio?: boolean;
};

const Inner: React.FC<{ hour: Hour; setStill: boolean; skeleton: boolean }> = ({ hour, setStill, skeleton }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, advance, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);

  const [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => {
    (async () => {
      try {
        await W.load();
      } catch (e) {
        console.error(e);
      }
      advance(performance.now());
      requestAnimationFrame(() => {
        advance(performance.now());
        continueRender(handle);
      });
    })();
  }, [W, handle, advance]);

  W.root.updateMatrixWorld(true);
  const s = setStill ? SET_STILL_CAM : glassCam(F);
  const M = W.courtyard.matrixWorld;
  const cp = new THREE.Vector3(...s.pos).applyMatrix4(M);
  const tp = new THREE.Vector3(...s.target).applyMatrix4(M);
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll));
  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.fov = s.fov;
  cam.near = 0.05;
  cam.far = 2500;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  // Explosion sky flash (gentle so L90-L50 >= 20 and luma stays crisp!) & banner wind burst during S19
  const boomFlash = !setStill && F >= BEATS.tailSnap && F <= BEATS.tailSnap + 24 ? 0.42 * Math.exp(-(F - BEATS.tailSnap) * 0.16) : 0;
  const windBoost = !setStill && F >= BEATS.tailSnap && F <= BEATS.tailSnap + 75 ? 1 + 2.6 * Math.exp(-(F - BEATS.tailSnap) * 0.04) : 1.0;

  // Toggle static set-still props vs animated story props & X-ray cutaway
  W.heroDrop.visible = setStill;
  W.heroHammer.visible = setStill;
  W.fx.g.visible = !setStill && !s.cutaway;
  if (!setStill) {
    W.cutaway.update(F);
    W.fx.update(F, handAnchorsM(F));
  } else {
    W.cutaway.g.visible = false;
  }

  const e = W.update(F, cam, { a: hour }, { flash: boomFlash, windBoost });

  // Mount & pose the 3 characters every frame (hidden during isolated Cutaway or Set Still!)
  const camD = W.chars.worldToLocal(cam.position.clone());
  const qInv = W.chars.getWorldQuaternion(new THREE.Quaternion()).invert();
  const keyD = new THREE.Vector3(...e.character.key.dir).applyQuaternion(qInv);
  const env: Env = {
    cam: [camD.x, camD.y, camD.z],
    light: [keyD.x, keyD.y, keyD.z],
    shadow: e.character.shadow,
    shadowStrength: e.character.shadowStrength,
    shadowLength: e.character.shadowLength,
  };

  useLayoutEffect(() => {
    if (setStill || s.cutaway) {
      invalidate();
      return;
    }
    const cast = getCastAt(F);
    const gs = cast.map((c) => {
      const g = buildCharacter(c.pose, c.style, env);
      if (skeleton) addSkeletonOverlay(g);
      return g;
    });
    gs.forEach((g) => W.chars.add(g));
    W.siteLight(W.chars, e);
    invalidate();
    return () =>
      gs.forEach((g) => {
        W.chars.remove(g);
        disposeCharacter(g);
      });
  });

  return null;
};

/** 6-frame smooth cross-fade veil around X-Ray Cutaway entry (f1108) and exit (f1468) */
const CutawayFade: React.FC = () => {
  const F = useCurrentFrame();
  const d1 = Math.abs(F - BEATS.cutawayIn);
  const d2 = Math.abs(F - BEATS.cutawayOut);
  const d = Math.min(d1, d2);
  if (d >= 4) return null;
  const op = (1 - d / 4) * 0.85;
  return <AbsoluteFill style={{ backgroundColor: `rgba(24, 46, 82, ${op.toFixed(3)})`, pointerEvents: "none" }} />;
};

/** Crisp word-by-word captions synchronized to words_en.json: dead-center flex layout (renders only shown words so no left-stranding), clean spacing, ends cleanly before f1838 for seamless loop! */
const Captions: React.FC = () => {
  const F = useCurrentFrame();
  if (F >= 1837) return null; // Clean frame for seamless loop handoff to f0!
  const line = CAPTION_LINES.find((l) => F >= l[0].f0 - 1 && F <= Math.min(1836, l[l.length - 1].f1 + 3));
  if (!line) return null;
  const visibleWords = line.filter((w) => F >= w.f0 - 1);
  if (!visibleWords.length) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 385, pointerEvents: "none" }}>
      <div
        style={{
          maxWidth: 920,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          columnGap: 28,
          rowGap: 6,
          fontFamily: "Arial Black, Impact, Arial, sans-serif",
          fontSize: 70,
          lineHeight: 1.15,
          fontWeight: 900,
          textTransform: "uppercase",
        }}
      >
        {visibleWords.map((w, i) => {
          const on = F >= w.f0 && F <= w.f1 + 2;
          return (
            <span
              key={i}
              style={{
                color: on ? "#ffd43b" : "#ffffff",
                WebkitTextStroke: "9px #1d121c",
                paintOrder: "stroke",
                display: "inline-block",
                transform: `scale(${on ? 1.04 : 1})`,
              }}
            >
              {w.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const GlassDrop: React.FC<GlassDropProps> = ({
  hour = "afternoon",
  setStill = false,
  skeleton,
  captions = true,
  withAudio = false,
}) => (
  <AbsoluteFill style={{ backgroundColor: "#cbe0f2" }}>
    <ThreeCanvas
      width={WIDTH}
      height={HEIGHT}
      shadows
      gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: 82, near: 0.05, far: 2500 }}
    >
      <Inner hour={hour} setStill={setStill} skeleton={skeleton ?? skeletonDebugDefault()} />
    </ThreeCanvas>
    {!setStill && <CutawayFade />}
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse 84% 76% at 50% 48%, rgba(0,0,0,0) 64%, rgba(28,22,36,0.18) 100%)",
        pointerEvents: "none",
      }}
    />
    {captions && !setStill && <Captions />}
    {withAudio && !setStill && <Audio src={staticFile("audio/glass_drop_mix.wav")} />}
  </AbsoluteFill>
);
