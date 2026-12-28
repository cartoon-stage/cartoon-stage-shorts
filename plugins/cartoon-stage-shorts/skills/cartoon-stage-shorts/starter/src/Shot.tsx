// Renders one shot. Everything that happens in it is decided in direction.ts, which the checks also read.
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { cameraAt, direct, makeWorld } from "./direction";
import { LOOKS, verLook } from "./kit/looks";
import { WORDS, type Word } from "./words";

/** `looks`: the four images of the world, one per frame, from the camera of frame `at` (0 if it is missing) and with no characters. */
export type ShotProps = { lineup: boolean; looks?: boolean; at?: number };

const Scene: React.FC<ShotProps> = ({ lineup, looks, at = 0 }) => {
  const now = useCurrentFrame(), f = looks ? at : now, look = looks ? LOOKS[now] : "luz";
  const { scene, camera, gl } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => {
    const w = makeWorld(lineup);
    if (looks) { // direct() runs only once here: it could switch on again what the look switches off
      cameraAt(f, cam);
      direct(f, w, cam);
      for (const o of [...w.actors.map((a) => a.group), ...w.props]) o.visible = false;
      verLook(w.stage.root, look);
    }
    return w;
  }, [lineup, looks, look, at, cam]);
  gl.toneMapping = THREE.NeutralToneMapping; // keeps painted colors clean
  gl.toneMappingExposure = 1;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  for (const o of [...scene.children]) if ((o as THREE.Scene).isScene && o !== W.stage.root) scene.remove(o);
  if (!scene.children.includes(W.stage.root)) scene.add(W.stage.root);
  cameraAt(f, cam);
  if (!looks) direct(f, W, cam);
  // read after direct(): a shot in another place can bring its own background and haze
  scene.background = W.stage.root.background;
  scene.fog = W.stage.root.fog;
  return null;
};

/** Subtitles: the words of words.ts, up to 3 at a time; a comma, a full stop or a pause starts a new group. No words, no subtitles. */
const GROUPS: Word[][] = [];
for (const w of WORDS) {
  const g = GROUPS[GROUPS.length - 1], last = g?.[g.length - 1];
  if (!last || g.length === 3 || /[.,;:!?…]$/.test(last.word.trim()) || w.from - last.to > 0.2) GROUPS.push([w]);
  else g.push(w);
}
/** How low they are at frame `f`, in % from the top. Move them in the shots where they would cover a face or a hand. */
const subtitleTop = (f: number) => 78;

const Subtitles: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30, g = GROUPS.filter((x) => x[0].from <= t).pop();
  if (!g || t > g[g.length - 1].to + 0.3) return null;
  return (
    <div style={{ position: "absolute", top: `${subtitleTop(f)}%`, width: "100%", padding: "0 80px", boxSizing: "border-box", textAlign: "center", font: "900 64px Arial, sans-serif", textTransform: "uppercase", color: "#fff", WebkitTextStroke: "12px #1c1018", paintOrder: "stroke fill" }}>
      {g.map((w) => w.word.trim()).join(" ")}
    </div>
  );
};

export const Shot: React.FC<ShotProps> = (p) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 40, near: 0.05, far: 200 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
      <Scene {...p} />
    </ThreeCanvas>
    {!p.looks && <Subtitles />}
  </AbsoluteFill>
);
