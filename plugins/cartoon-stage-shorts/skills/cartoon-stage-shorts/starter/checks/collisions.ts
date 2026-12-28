// Does anything go through anything? Checked on every frame, without rendering:   npm run collisions
// It reads the same direction as the render (src/direction.ts), so what it tests is what you see.
//   1. hands, feet and heads        against  set pieces with userData.solid = "name"
//   2. hands and feet               against  the head and the body of every other actor
//   3. actors                       against  each other (two bodies in the same place)
//   4. things with userData.moving  against  set pieces, and the heads and bodies of all actors
//   5. feet                         against  the floor (y = 0)
// Contacts that are meant to happen go in SHOT.allow, written exactly as they are printed here.
// Set pieces are treated as boxes and bodies as capsules, so a hollow piece (an arch, a cage) counts as full: split it or allow it.
// What is not in the picture in a frame (visible = false, or not on stage yet) touches nothing in that frame. The last lines say what and when.
// Exit code 1 if there is any hit, so it can stop a render.
import "./dom";
import * as THREE from "three";
import { Actor, SCALE } from "../src/actor";
import { cameraAt, direct, makeWorld, SHOT } from "../src/direction";
import { MED } from "../src/puppet/skeleton";

const W = makeWorld(process.argv.includes("--lineup"));
const cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.05, 200);
const hits = new Map<string, number[]>();
const mark = (what: string, f: number) => {
  if (SHOT.allow.includes(what)) return;
  const v = hits.get(what) ?? [];
  if (v[v.length - 1] !== f) v.push(f);
  hits.set(what, v);
};

const solids: { name: string; obj: THREE.Object3D }[] = [];
const movers: { name: string; obj: THREE.Object3D }[] = [];
W.stage.root.traverse((o) => {
  if (o.userData.solid) solids.push({ name: o.userData.solid, obj: o });
  if (o.userData.moving) movers.push({ name: o.userData.moving, obj: o });
});

/** Is it in the picture in this frame? */
const shown = (o: THREE.Object3D | null): boolean => !o || (o.visible && shown(o.parent));
const here = (a: Actor) => !!a.joints && shown(a.group);
const away = new Map<{ name: string }, number[]>();

/** Vertices of an object plus points along its longest axis, in world space. None while it is hidden. */
function points(o: THREE.Object3D, hiddenToo = false) {
  const out: THREE.Vector3[] = [];
  if (!hiddenToo && !shown(o)) return out;
  o.traverse((x) => {
    const m = x as THREE.Mesh;
    if (!m.isMesh || m.userData.esTinta) return;
    const p = m.geometry.attributes.position, step = Math.max(1, Math.floor(p.count / 60));
    for (let i = 0; i < p.count; i += step) out.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld));
    m.geometry.computeBoundingBox();
    const b = m.geometry.boundingBox!, s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
    const ax = s.x >= s.y && s.x >= s.z ? "x" : s.y >= s.z ? "y" : "z";
    for (let t = 0; t <= 1.0001; t += 0.1) { const q = c.clone(); q[ax] = b.min[ax] + s[ax] * t; out.push(q.applyMatrix4(m.matrixWorld)); }
  });
  return out;
}
const size = (a: Actor) => SCALE * (a.style.talla ?? 1);
/** Center line of the body, from hips to chin. */
const spine = (a: Actor) => new THREE.Line3(a.group.localToWorld(a.joints!.espina(0.1).p.clone()), a.world("barbilla"));
const near = new THREE.Vector3();
const inBody = (p: THREE.Vector3, a: Actor) => { if (!here(a)) return false; spine(a).closestPointToPoint(p, true, near); return near.distanceTo(p) < 0.8 * MED.rmax * size(a) * (a.style.ancho ?? 1); };
const inHead = (p: THREE.Vector3, a: Actor) => here(a) && a.world("cabeza").distanceTo(p) < 0.9 * MED.cabezaR * size(a);

for (let f = 0; f < SHOT.frames; f++) {
  cameraAt(f, cam);
  direct(f, W, cam, false);
  W.stage.root.updateMatrixWorld(true);
  for (const x of [...solids, ...movers, ...W.actors]) if (!(x instanceof Actor ? here(x) : shown(x.obj))) away.set(x, [...(away.get(x) ?? []), f]);
  const boxes = solids.filter((s) => shown(s.obj)).map((s) => ({ name: s.name, box: new THREE.Box3().setFromObject(s.obj) }));
  for (const a of W.actors.filter(here)) {
    const limbs: [string, THREE.Vector3][] = [["right hand", a.world("manoD")], ["left hand", a.world("manoI")], ["right foot", a.world("puntaD")], ["left foot", a.world("puntaI")]];
    const all = [...limbs, ["head", a.world("cabeza")] as [string, THREE.Vector3]];
    for (const b of boxes) for (const [n, p] of all) if (b.box.distanceToPoint(p) < (n === "head" ? 0.85 * MED.cabezaR : MED.trazo) * size(a)) mark(`${a.name}.${n} > ${b.name}`, f);
    for (const [n, p] of limbs) if (n.endsWith("foot") && p.y < -0.02) mark(`${a.name}.${n} > floor`, f);
    for (const o of W.actors) if (o !== a) for (const [n, p] of limbs) if (inBody(p, o) || inHead(p, o)) mark(`${a.name}.${n} > ${o.name}`, f);
  }
  for (let i = 0; i < W.actors.length; i++) for (let j = i + 1; j < W.actors.length; j++) {
    const a = W.actors[i], b = W.actors[j];
    if (here(a) && here(b) && a.world("cabeza").distanceTo(b.world("cabeza")) < 0.85 * MED.cabezaR * (size(a) + size(b))) mark(`${a.name} > ${b.name}`, f);
  }
  for (const m of movers) {
    const pts = points(m.obj);
    for (const b of boxes) if (b.name !== m.name && pts.some((p) => b.box.containsPoint(p))) mark(`${m.name} > ${b.name}`, f);
    for (const a of W.actors) if (pts.some((p) => inBody(p, a) || inHead(p, a))) mark(`${m.name} > ${a.name}`, f);
  }
}

const ranges = (v: number[]) => {
  const out: string[] = [];
  let s = v[0], p = v[0];
  for (const x of [...v.slice(1), Infinity]) { if (x !== p + 1) { out.push(s === p ? `${s}` : `${s}-${p}`); s = x; } p = x; }
  return out.join(", ");
};
// A moving thing that is never drawn here was never looked at. It must not pass in silence.
let unseen = movers.filter((m) => !points(m.obj, true).length);
for (let f = 0; f < SHOT.frames && unseen.length; f++) { cameraAt(f, cam); direct(f, W, cam, false); unseen = unseen.filter((m) => !points(m.obj, true).length); }
const unsolved = W.actors.filter((a) => !a.joints && shown(a.group)), blind = unseen.length + unsolved.length;
for (const m of unseen) console.log(`NOT CHECKED  ${m.name}: nothing is drawn here. Draw it in direct() also when draw is false.`);
for (const a of unsolved) console.log(`NOT CHECKED  ${a.name}: it has no pose here. Call a.solve(f, cam) in direct() when draw is false.`);
for (const [k, v] of hits) console.log(`FAIL  ${k}  ${v.length} f  (frames ${ranges(v)})`);
if (!hits.size && !blind) console.log(`PASS  collisions  0 hits in ${SHOT.frames} frames`);
const seen = (v: { name: string }[]) => v.filter((x) => (away.get(x)?.length ?? 0) < SHOT.frames).length;
console.log(`looked at: ${seen(solids)} solid pieces, ${seen(movers.filter((m) => !unseen.includes(m)))} moving things, ${seen(W.actors)} characters`);
const gone = new Map<string, Set<string>>();
for (const [x, v] of away) if (!unsolved.includes(x as Actor)) gone.set(ranges(v), (gone.get(ranges(v)) ?? new Set()).add(x.name));
for (const [r, names] of gone) console.log(`not in the picture, so not looked at  (frames ${r}): ${[...names].join(", ")}`);
process.exit(hits.size || blind ? 1 : 0);
