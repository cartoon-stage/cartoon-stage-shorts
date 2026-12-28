// Does the camera glide? Checked on every frame, without rendering:   npm run camera
// It reads the same direction as the render (src/direction.ts), so what it tests is what you see.
// It measures how many pixels the picture moves from each frame to the next, and fails for any of the reasons in WHY.
// Point the camera with cam.lookAt(what you show): the movement is measured there, and also behind it.
// In kit/camera.ts, "quieta" alone counts as frozen and "barrido" as a jerk. To rest, use a slow "empuje": 10% in two seconds.
// To see the speed of every frame:   npm run camera -- --all
// Exit code 1 if anything fails, so it can stop a render.
import "./dom";
import * as THREE from "three";
import { cameraAt, direct, makeWorld, SHOT } from "../src/direction";

// The limits, in pixels of a 1080x1920 picture at 30 frames per second.
const JERK = 14; // how much the speed may change from one frame to the next
const STILL = 0.5; // slower than this, the picture is frozen
const FROZEN = 13; // how many frames in a row it may be frozen
const SETTLED = 6; // slower than this, the move is over: the next speed-up belongs to a new one
const CLEAR = 1.3; // slowing down or speeding up counts from here: the speed has to change this many times
const STEADY = 15; // the move is also over after this many frames at the same speed: the camera is following someone who runs
const BUMP = 4; // when it slows down and speeds up within this many frames, it is a bump and not a move
const PUSH = 2; // a push weaker than this is not seen
const SHAKES = 7; // how many times in a row a push may undo the one before (one bump does it four or five times)

const WHY = {
  JERK: "the speed changes all at once",
  FROZEN: `the picture is still for more than ${FROZEN} frames`,
  "SPEED-UP": "it was slowing down and speeds up again before it settles: only one speed-up per move",
  SHAKING: "the picture is pushed one way and back, again and again",
  CUT: "the picture jumps and SHOT.cuts does not say so",
  "NO CUT": "SHOT.cuts says so, but the picture does not jump",
  BROKEN: "a number of the camera is NaN, so the picture is empty",
};

/** A camera that remembers what it looks at. */
class Camera extends THREE.PerspectiveCamera {
  target = new THREE.Vector3();
  lookAt(x: THREE.Vector3 | number, y = 0, z = 0) {
    this.target = typeof x === "number" ? new THREE.Vector3(x, y, z) : x.clone();
    super.lookAt(this.target);
  }
}

// What the camera sees in each frame, and nine points spread over the picture: as far away as what it looks at, and twice as far.
const W = makeWorld(), cam = new Camera(40, 1080 / 1920, 0.05, 200), spread = [-0.6, 0, 0.6];
const views = Array.from({ length: SHOT.frames }, (_, f) => {
  cameraAt(f, cam);
  direct(f, W, cam, false);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
  const h = Math.tan(THREE.MathUtils.degToRad(cam.getEffectiveFOV() / 2)), far = THREE.MathUtils.clamp(cam.position.distanceTo(cam.target), 1, 8);
  const points = (d: number) => spread.flatMap((x) => spread.map((y) => new THREE.Vector3(x * h * cam.aspect, y * h, -1).multiplyScalar(d).applyMatrix4(cam.matrixWorld)));
  return { toPicture: new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), points: [...points(far), ...points(2 * far)] };
});
/** Where a point falls in the picture of frame f, in pixels. */
const at = (p: THREE.Vector3, f: number) => p.clone().applyMatrix4(views[f].toPicture).multiply(new THREE.Vector3(540, 960, 0));
/** moves[f]: how far each point goes from frame f to the next. The first nine are on the subject, and the other nine behind it. */
const moves = views.slice(1).map((_, f) => views[f].points.map((p) => at(p, f + 1).sub(at(p, f))));
/** speed[f]: the same in one number. What is behind may run twice as much, because the eye follows the subject. */
const mean = (v: THREE.Vector3[]) => v.reduce((sum, d) => sum + d.length(), 0) / v.length;
const speed = moves.map((v) => Math.max(mean(v.slice(0, 9)), mean(v.slice(9)) / 2));
/** Has the speed been the same for a while? */
const steady = (f: number) => { const v = speed.slice(Math.max(0, f + 1 - STEADY), f + 1); return v.length === STEADY && Math.max(...v) < Math.min(...v) * 1.05; };
/** push[f]: how the movement changes in frame f. A smooth move is pushed once and stopped once. A shake is pushed all the time. */
const push = moves.map((v, f) => v.map((d, i) => d.clone().sub(moves[Math.max(0, f - 1)][i])));
const dot = (a: THREE.Vector3[], b: THREE.Vector3[]) => a.reduce((sum, d, i) => sum + d.dot(b[i]), 0) / a.length;

const found = new Map<string, Set<number>>();
const mark = (what: keyof typeof WHY, f: number) => found.set(what, (found.get(what) ?? new Set<number>()).add(f));

views.forEach((v, f) => { if (v.toPicture.elements.some(Number.isNaN)) mark("BROKEN", f); });

// A cut is a jump far bigger than what comes just before and just after. The direction has to know about every one.
const around = (f: number) => Math.max(speed[f - 2] ?? 0, speed[f] ?? 0);
const jumps = speed.map((_, i) => i + 1).filter((f) => speed[f - 1] > 70 && speed[f - 1] > 4 * around(f));
const isCut = (f: number) => SHOT.cuts.includes(f) || jumps.includes(f);
for (const f of jumps) if (!SHOT.cuts.includes(f)) mark("CUT", f);
for (const f of SHOT.cuts) if (f > 0 && !(speed[f - 1] > around(f) + JERK)) mark("NO CUT", f);

let still = 0, longest = 0, top = 0, low = 0, calm = -1, last = 0, hardest = 0, shakes: number[] = [];
for (let f = 0; f < speed.length; f++) {
  if (isCut(f + 1)) { still = last = hardest = 0; top = low = f + 1; calm = -1; shakes = []; continue; } // after a cut, start again

  // 1. No jerks: the speed never changes all at once.
  if (f > 0 && !isCut(f) && Math.abs(speed[f] - speed[f - 1]) > JERK) mark("JERK", f);

  // 2. Never frozen for more than 13 frames in a row.
  still = speed[f] < STILL ? still + 1 : 0;
  if (still > FROZEN) for (let k = f - FROZEN; k <= f; k++) mark("FROZEN", k);

  // 3. One speed-up per move: once it slows down, it settles before it speeds up again.
  //    top is the fastest frame of the move, low the slowest one after it, and calm the last one that was settled.
  const slowedDown = speed[top] > speed[low] * CLEAR;
  const speedsUp = speed[f] > speed[low] * CLEAR;
  const twice = top !== calm && f - top > BUMP; // to slow down once from a steady speed is one move, not two
  if (speed[f] < SETTLED || steady(f)) top = low = calm = f; // settled: what comes next is a new move
  else if (slowedDown && speedsUp) { if (twice) mark("SPEED-UP", low); top = low = f; }
  else if (speed[f] > speed[top]) top = low = f; // still speeding up
  else if (speed[f] < speed[low]) low = f; // slowing down

  // 4. No shaking to hide that nothing happens. One soft bump is fine, because it dies away.
  const force = f > 0 && !isCut(f) ? Math.sqrt(dot(push[f], push[f])) : 0;
  hardest = Math.max(force, hardest * 0.97); // the hardest push of late: the weak ones that come after it do not count
  if (force > Math.max(PUSH, hardest / 2)) {
    const same = dot(push[f], push[last]); // below 0, this push undoes the last one
    if (same < 0) shakes = f - last > 8 ? [f] : [...shakes, f];
    if (same <= 0) last = f;
    if (shakes.length > SHAKES && f - last < 8) for (let k = shakes[0]; k <= f; k++) mark("SHAKING", k);
  }

  longest = Math.max(longest, still);
}

const ranges = (v: number[]) => {
  const out: string[] = [];
  let s = v[0], p = v[0];
  for (const x of [...v.slice(1), Infinity]) { if (x !== p + 1) { out.push(s === p ? `${s}` : `${s}-${p}`); s = x; } p = x; }
  return out.join(", ");
};
if (process.argv.includes("--all")) for (let f = 0; f < speed.length; f += 10) console.log(`f${f}`.padEnd(6) + speed.slice(f, f + 10).map((s) => " " + s.toFixed(1).padStart(6)).join(""));
for (const [what, why] of Object.entries(WHY)) if (found.has(what)) console.log(`${what.padEnd(8)}  ${why}  (frames ${ranges([...found.get(what)!])})`);
const fastest = Math.max(0, ...speed.filter((_, f) => !isCut(f + 1)));
console.log(`${found.size ? "FAIL" : "PASS"}  camera  (${SHOT.frames} frames, ${SHOT.cuts.length} cuts, top speed ${fastest.toFixed(1)} px per frame, longest stop ${longest} frames)`);
process.exit(found.size ? 1 : 0);
