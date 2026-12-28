// LAS CUATRO IMÁGENES DEL MUNDO (paso 2), desde la misma cámara: formas, arcilla, pintado y luz.   npm run looks
// verLook(root, "arcilla") cambia el aspecto de todo lo que ya está en la escena. "luz" no toca nada.
// Las luces, los halos y todo lo transparente se apagan solos en las tres primeras. Si algo más solo tiene sentido
// con la luz puesta (el cielo, por ejemplo), márcalo con userData.soloLuz = true.
import * as THREE from "three";

export const LOOKS = ["formas", "arcilla", "pintado", "luz"] as const;
export type Look = (typeof LOOKS)[number];

const PAPEL = "#f6efe2", LINEA = "#3a2a26", ARCILLA = "#cf9a78", FONDO = { formas: "#fbf6ec", arcilla: "#e6d5c6" } as const;

export function verLook(root: THREE.Scene, look: Look) {
  if (look === "luz") return;
  const mallas: THREE.Mesh[] = [], fuera: THREE.Object3D[] = [];
  root.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    if ((o as THREE.Light).isLight || (o as THREE.Sprite).isSprite || o.userData.soloLuz || (m && !Array.isArray(m) && m.transparent)) fuera.push(o);
    else if ((o as THREE.Mesh).isMesh) mallas.push(o as THREE.Mesh);
  });
  for (const o of fuera) o.visible = false; // un objeto que no se ve tampoco enseña lo que lleva dentro
  root.fog = null;
  if (look !== "pintado") root.background = new THREE.Color(FONDO[look]);
  if (look !== "formas") { // una luz igual para todo, sin sombras: aquí se juzgan las piezas, no la luz
    const d = new THREE.DirectionalLight("#ffffff", look === "arcilla" ? 1.5 : 0.6);
    d.position.set(-3, 5, 6);
    root.add(d, new THREE.HemisphereLight("#ffffff", "#b9aca2", look === "arcilla" ? 1.7 : 2.6));
  }
  if (look === "pintado") return;
  const arcilla = new THREE.MeshStandardMaterial({ color: ARCILLA, roughness: 0.95, side: THREE.DoubleSide });
  const papel = new THREE.MeshBasicMaterial({ color: PAPEL, side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const linea = new THREE.LineBasicMaterial({ color: LINEA, toneMapped: false });
  for (const m of mallas) {
    if (m.userData.esTinta) { m.visible = look === "formas"; continue; } // el contorno solo se queda en el dibujo a línea
    m.material = look === "formas" ? papel : arcilla;
    if (look === "formas") m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 28), linea));
  }
}
