// Is anybody a statue? Checked on every frame, without rendering:   npm run acting
// It reads the pose of each character and the pieces of each thing with userData.moving, never the picture:
// a camera that moves cannot make a statue look alive.
// Rule of the style: nobody stays still for more than 12 frames. Breathing, a blink, a look or a shift of weight is enough.
// "Still" = no hand, foot, turn or face moved more than 1 cm (or 0.02 rad) since the hold began.
// Holds on purpose go in HOLDS: "name": [[first, last]].
// "Broken" = a number of the pose or of the place came out as NaN (a division by zero, for example): it breaks or disappears.
// Exit code 1 if somebody is a statue or broken, or was never looked at.
import "./dom";
import * as THREE from "three";
import { cameraAt, direct, makeWorld, SHOT } from "../src/direction";

const MAX = 12, STEP = 0.02; // frames · heads and radians (1 head = 0.5 m)
const HOLDS: Record<string, [number, number][]> = {};

const W = makeWorld(false), cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.05, 200);
type Mark = (number | string)[];
/** Every number and word of a pose, in order. */
const flat = (x: unknown, out: Mark = []): Mark => {
  if (typeof x === "number") out.push(Number.isFinite(x) ? x : NaN);
  else if (typeof x === "string") out.push(x);
  else if (typeof x === "boolean") out.push(x ? 1 : 0);
  else if (x && typeof x === "object") for (const v of Object.values(x as object)) flat(v, out);
  return out;
};
const same = (a: Mark, b: Mark) => a.length === b.length && a.every((v, i) => (typeof v === "number" && typeof b[i] === "number" ? Math.abs(v - (b[i] as number)) < STEP : v === b[i]));
/** Middle of every piece of a moving thing, in heads. */
const pieces = (o: THREE.Object3D) => {
  const out: Mark = [];
  o.traverse((x) => { const m = x as THREE.Mesh; if (!m.isMesh || m.userData.esTinta) return; const b = new THREE.Box3().setFromObject(m, true); out.push(...b.min.multiplyScalar(2).toArray(), ...b.max.multiplyScalar(2).toArray()); });
  return out;
};

/** Is it in the picture in this frame? */
const shown = (o: THREE.Object3D | null): boolean => !o || (o.visible && shown(o.parent));
const movers: THREE.Object3D[] = [];
W.stage.root.traverse((o) => { if (o.userData.moving) movers.push(o); });
const from = new Map<string, { f: number; m: Mark }>(), longest = new Map<string, [number, number]>(), statues: string[] = [], broken = new Map<string, number[]>();
const nan = (name: string, f: number, v: Mark) => { const b = broken.get(name) ?? []; if (v.some(Number.isNaN) && b[b.length - 1] !== f) broken.set(name, [...b, f]); };
const look = (name: string, f: number, m: Mark) => {
  nan(name, f, m);
  const h = from.get(name), last = f === SHOT.frames - 1;
  if (h && same(h.m, m) && !last) return;
  if (h) {
    const n = f - h.f, best = longest.get(name) ?? [0, 0];
    if (n > best[1] - best[0]) longest.set(name, [h.f, f]);
    if (n > MAX && !(HOLDS[name] ?? []).some(([a, b]) => h.f >= a && f <= b)) statues.push(`STATUE  ${name}  frames ${h.f}-${f}`);
  }
  from.set(name, { f, m });
};
for (let f = 0; f < SHOT.frames; f++) {
  for (const a of W.actors) a.now = null;
  cameraAt(f, cam);
  direct(f, W, cam, false);
  W.stage.root.updateMatrixWorld(true);
  // Who is not on stage in this frame is not a statue: the count starts again when they come back.
  // Who stays in the picture and is not drawn again is still the last drawing.
  for (const a of W.actors) { const m = a.now ? flat(a.now) : from.get(a.name)?.m; if (m && shown(a.group)) { look(a.name, f, m); nan(a.name, f, a.group.matrixWorld.elements); } else from.delete(a.name); }
  for (const o of movers) { const m = shown(o) ? pieces(o) : []; if (m.length) look(o.userData.moving, f, m); else from.delete(o.userData.moving); }
}
const unsolved = W.actors.filter((a) => !a.joints && shown(a.group));
for (const a of unsolved) console.log(`NOT CHECKED  ${a.name}: it has no pose here. Call a.solve(f, cam) in direct() when draw is false.`);
if (!longest.size && !unsolved.length) { console.log("NOBODY ON STAGE YET: nothing to check"); process.exit(0); }
const list = [...longest].map(([n, [a, b]]) => `${n} ${b - a}`).join(", ");
for (const s of statues) console.log(s);
for (const [n, v] of broken) console.log(`BROKEN  ${n}  a number of its pose or its place is NaN  (${v.length} frames, the first one is ${v[0]})`);
const bad = statues.length + unsolved.length + broken.size;
console.log(`${bad ? "FAIL" : "PASS"}  acting  (${SHOT.frames} frames; longest still stretch, in frames: ${list || "nobody was looked at"}; limit ${MAX})`);
process.exit(bad ? 1 : 0);
