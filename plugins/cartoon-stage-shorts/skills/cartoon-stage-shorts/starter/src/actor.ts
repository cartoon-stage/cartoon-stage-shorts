// An actor = one puppet of the kit standing on the stage. The kit draws the whole puppet again on every frame,
// for the exact pose, camera and light of that frame: that is why the outline never breaks when the body turns.
// The kit measures in heads (1 head = SCALE meters); `at` is in meters, poses are in heads around the actor.
import * as THREE from "three";
import { construirMuneco, liberar, type Estilo3 } from "./puppet/build";
import type { LuzSitio } from "./puppet/paint";
import { MED, resolver, type Pose3, type V3 } from "./puppet/skeleton";

export const SCALE = 0.5;

export type PoseAt = (frame: number) => Pose3;
type Joints = ReturnType<typeof resolver>;

export class Actor {
  group = new THREE.Group();
  joints: Joints | null = null;
  /** The pose of the last solved frame. */
  now: Pose3 | null = null;
  /** The puppet as drawn, size included: hang wings, a tail or a bag from here. */
  drawn: THREE.Group | null = null;

  constructor(readonly name: string, readonly style: Estilo3, readonly pose: PoseAt, at: V3 = [0, 0, 0], turn = 0) {
    this.group.position.set(...at);
    this.group.rotation.y = turn;
    this.group.scale.setScalar(SCALE);
  }

  /** Joints of this frame, without drawing. The collision check uses it too. */
  solve(f: number, cam: THREE.Camera) {
    this.group.updateWorldMatrix(true, false);
    const p = this.pose(f), eye = this.group.worldToLocal(cam.position.clone());
    const toCam = eye.clone().sub(new THREE.Vector3(p.cadera[0], p.cadera[1] + 1.5, p.cadera[2])).normalize();
    const j = resolver(p, toCam);
    if (p.goma?.D?.length) j.manoD.set(...p.goma.D[p.goma.D.length - 1]); // a rubber arm (`goma`) ends at its last point
    if (p.goma?.I?.length) j.manoI.set(...p.goma.I[p.goma.I.length - 1]);
    this.joints = this.sized(j, p);
    this.now = p;
    return { p, eye, joints: this.joints };
  }

  /** A joint of the last solved frame in stage meters, e.g. actor.world("manoD") = right hand. */
  world(joint: "manoD" | "manoI" | "cabeza" | "puntaD" | "puntaI" | "tobilloD" | "tobilloI" | "barbilla") {
    return this.group.localToWorld(this.joints![joint].clone());
  }

  /** A taller or shorter puppet (`talla`) is drawn grown from its feet. Its joints grow the same way, so the checks look where the drawing is. */
  private sized(j: Joints, p: Pose3): Joints {
    const k = this.style.talla ?? 1, spine = j.espina;
    if (k === 1) return j;
    const feet = new THREE.Vector3(p.cadera[0], Math.min(j.tobilloD.y, j.tobilloI.y, j.puntaD.y, j.puntaI.y) - MED.trazo * 1.1, p.cadera[2]);
    const grow = (q: THREE.Vector3) => q.sub(feet).multiplyScalar(k).add(feet);
    const directions = [j.frente, j.derecha, j.ejeCabeza];
    for (const q of Object.values(j)) if (q instanceof THREE.Vector3 && !directions.includes(q)) grow(q);
    return { ...j, espina: (t) => { const s = spine(t); return { p: grow(s.p), tan: s.tan }; } };
  }

  /** `light` = the color of the place on the character, e.g. { color: "#fff0d2", ambiente: "#8f7fc4" }: lit side and shadow side. */
  draw(f: number, cam: THREE.Camera, toLight: THREE.Vector3, light?: LuzSitio) {
    const { p, eye } = this.solve(f, cam);
    const inv = this.group.getWorldQuaternion(new THREE.Quaternion()).invert();
    const l = toLight.clone().applyQuaternion(inv);
    if (this.drawn) { this.group.remove(this.drawn); liberar(this.drawn); }
    this.drawn = construirMuneco(p, this.style, { cam: [eye.x, eye.y, eye.z], luz: [toLight.x, toLight.y, toLight.z], luzSuelo: [l.x, l.y, l.z], sombra: "#2e1a30", sombraFuerza: 0.5, sitio: light });
    // The painted puppet also throws a real shadow, like everything else on the stage. What is see-through (face, blobs) throws none.
    this.drawn.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !(m.material as THREE.Material).transparent) m.castShadow = true; });
    this.group.add(this.drawn);
  }
}
