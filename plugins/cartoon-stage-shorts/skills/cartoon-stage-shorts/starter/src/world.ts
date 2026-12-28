// The empty stage: floor, back wall, side walls, one lamp and one soft key light. Replace it with your own place.
// Rules for whatever you build here:
// - small reusable functions (wall, lamp, beam...), never one giant block;
// - no wall ends inside the camera path;
// - every lamp is a real light, with a warm pool and a real shadow;
// - give each solid piece `userData.solid = "name"` so checks/collisions.ts can see it.
// Units are meters. y is up, the camera looks toward -z.
import * as THREE from "three";
import { makeCanvas } from "./anim";
import { entintar } from "./kit/ink";
import { lisoPintado, metalPintado } from "./kit/painted";

export const LOOK = {
  background: "#cfc6bb",
  floor: "#c9b79f",
  wall: "#d8cdbd",
  baseboard: "#8a7763",
  key: "#fff0d8",
  fill: "#cfd6ee",
  bounce: "#a08a70",
  lamp: "#ffb066",
};

const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, solid?: string) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  if (solid) o.userData.solid = solid;
  return o;
};

/** A hanging lamp: cable, metal shade, glowing bulb, soft halo and a real light that throws a shadow. */
export function hangingLamp(x: number, y: number, z: number, power = 9) {
  const g = new THREE.Group();
  const metal = metalPintado("#4b4a52");
  metal.side = THREE.DoubleSide;
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 2, 8), metal);
  cable.position.y = 1.16;
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.24, 0.18, 32, 1, true), metal);
  shade.position.y = 0.08;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 14), new THREE.MeshBasicMaterial({ color: "#fff3cf", toneMapped: false }));
  const [c, p] = makeCanvas(128, 128);
  const r = p.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,205,140,0.45)");
  r.addColorStop(0.4, "rgba(255,160,80,0.1)");
  r.addColorStop(1, "rgba(255,130,50,0)");
  p.fillStyle = r;
  p.fillRect(0, 0, 128, 128);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c as HTMLCanvasElement), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  halo.scale.set(1.1, 1.1, 1);
  const light = new THREE.PointLight(LOOK.lamp, power, 9, 1.7);
  light.position.y = -0.09;
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.bias = -0.003;
  light.shadow.radius = 4;
  light.shadow.intensity = 0.3; // softer than the key light's shadow: at full strength it turns the floor greenish
  g.add(cable, shade, bulb, halo, light);
  g.position.set(x, y, z);
  return { g, light };
}

export function buildStage() {
  const root = new THREE.Scene();
  root.background = new THREE.Color(LOOK.background);
  root.fog = new THREE.Fog(LOOK.background, 9, 40);

  const set = new THREE.Group();
  const wall = lisoPintado(LOOK.wall, 0.9), baseboard = lisoPintado(LOOK.baseboard, 0.8);
  set.add(
    box(12, 0.2, 14, lisoPintado(LOOK.floor, 0.85), 0, -0.1, 3),
    box(12, 6, 0.2, wall, 0, 3, -2.6, "back wall"),
    box(0.2, 6, 14, wall, -4, 3, 3, "left wall"),
    box(0.2, 6, 14, wall, 4, 3, 3, "right wall"),
    box(8, 0.22, 0.06, baseboard, 0, 0.11, -2.46, "baseboard"),
  );
  // the walls receive shadows but throw none: the key light has to reach the room
  for (const o of set.children) if (String(o.userData.solid ?? "").endsWith("wall")) o.castShadow = false;
  root.add(set);
  const lamp = hangingLamp(0, 2.75, -0.6);
  root.add(lamp.g);
  entintar(set, { grosor: 0.012 });
  entintar(lamp.g, { grosor: 0.01 });

  const key = new THREE.DirectionalLight(LOOK.key, 1.7);
  key.position.set(-3.4, 5.4, 5.2);
  key.target.position.set(0, 0.8, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4.5, bottom: -3, near: 0.5, far: 18 });
  root.add(key, key.target, new THREE.HemisphereLight(LOOK.fill, LOOK.bounce, 1.1));

  return { root, lamps: [lamp], key, toKey: key.position.clone().sub(key.target.position).normalize() };
}
export type Stage = ReturnType<typeof buildStage>;
