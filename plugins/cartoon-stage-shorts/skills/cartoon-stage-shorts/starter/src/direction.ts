// THE DIRECTION: camera and characters as pure functions of the frame.
// The render (Shot.tsx) and the checks (checks/collisions.ts and checks/camera.ts) read this file, so what is checked is what you see.
import * as THREE from "three";
import { Actor } from "./actor";
import { lerp, span } from "./anim";
import { mannequins } from "./cast";
import { buildStage } from "./world";

export const SHOT = {
  frames: 30, // 1 second at 30 fps
  /** Cuts: the first frame of each new view, e.g. [45, 110]. The camera check fails if the picture jumps anywhere else. */
  cuts: [] as number[],
  /** Contacts that are meant to happen, e.g. "miner.right hand > cage". Write the reason next to each one. */
  allow: [] as string[],
};

export function makeWorld(lineup = false) {
  const stage = buildStage();
  const actors: Actor[] = lineup ? mannequins() : []; // your characters go here
  const props: THREE.Object3D[] = []; // things that move or are held; name them with userData.moving = "cage", and userData.solid = "cage" too, or hands can go through them
  for (const o of [...actors.map((a) => a.group), ...props]) stage.root.add(o);
  return { stage, actors, props };
}
export type World = ReturnType<typeof makeWorld>;

/** One smooth move: it speeds up, peaks once and slows down. It starts before frame 0, so the shot opens already moving. */
export function cameraAt(f: number, cam: THREE.PerspectiveCamera) {
  const k = span(f, -12, SHOT.frames + 12);
  cam.position.set(lerp(0.5, 0.1, k), lerp(1.65, 1.45, k), lerp(6.4, 5.5, k));
  cam.fov = 40;
  cam.lookAt(0, lerp(1.35, 1.2, k), 0);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
}

export function direct(f: number, W: World, cam: THREE.PerspectiveCamera, draw = true) {
  for (const a of W.actors) {
    if (draw) a.draw(f, cam, W.stage.toKey);
    else a.solve(f, cam);
  }
}
