// Puppet kit 1/5, the skeleton: hips, feet and hands in, all the joints out.
// From an MIT project, changed. See NOTICE.md.
// esqueleto: del encargo del animador (caderas, inclinación, pies, manos, cara) salen las articulaciones.
// Todo es función pura de la pose: sin estado entre fotogramas.
import * as THREE from "three";

export type V3 = [number, number, number];

/** Pie: p = tobillo (final del trazo de la pierna), rumbo = hacia dónde apunta el gancho (rad, 0 = +z), punta = cabeceo del gancho (rad, + = punta hacia abajo). */
export interface Pie { p: V3; rumbo: number; punta?: number }

export type Ojos = "luna" | "raya" | "mayor" | "O" | "arco" | "blanco" | "aro" | "bola";
export type Boca = "mueca" | "raya" | "onda" | "dientes" | "o" | "risa" | "sonrisa" | "habla";
/** Forma de boca al hablar : ancho y alto en D; d = dientes, l = lengua, r = redonda. */
export interface FormaBoca { w: number; h: number; d?: number; l?: number; r?: number }
export interface Cara {
  ojos: Ojos;
  parpado?: number;   // 0..1, alto de la media luna del ojo «luna»
  cierre?: number;    // 0..1, parpadeo (aplasta el ojo hasta una raya)
  boca: Boca;
  bocaEsc?: number;   // escala del ancho de la boca (dibujo intermedio de un cambio)
  bocaGiro?: number;  // rad
  bocaX?: number;     // D, desplazamiento lateral propio de la boca
  bocaAbre?: number;  // 0..1
  cejas?: { ang: number; alto: number } | null;
  ojosY?: number;     // D, + hacia abajo
  habla?: FormaBoca;  // con boca "habla"
  mechones?: string;   // color: mechones sueltos sobre la frente y la sien
  puro?: { t: number; lado?: 1 | -1; ang?: number; humo?: number; brasa?: number; nariz?: number; tipo?: "puro" | "pitillo"; apagado?: boolean };   // brasa 0-1 = se aviva (calada); nariz 0-1 = humo que sale por la nariz
  // puro en la comisura: t = fotograma (mueve el humo), ang = cabeceo (rad), humo = 0-1
  mira?: [number, number];                                    // ojos "bola": desvío de la pupila (−1..1)
  gafas?: { color: string; cadena?: string; alto?: number };  // gafas de media luna sobre los ojos (se deslizan y comprimen con ellos); cadena por las mejillas; alto = D hacia abajo
  dienteOro?: { lado: 1 | -1; brillo?: number };             // con boca "dientes" o "risa": el diente de ese lado es de oro; brillo 0-1 = destello de 4 puntas
  chicle?: { r: number; color?: string };                   // globo de chicle en la boca, radio r en D (0 = nada)
  guino?: 1 | -1;                                            // cierra solo el ojo de ese lado (+1 = ojo izquierdo del muñeco, derecha de la imagen)
  sudor?: number;
  lengua?: number;
  bocaY?: number;
}

export interface Pose3 {
  cadera: V3;                 // centro de abajo de la alubia (bajo de la camisa)
  giro: number;               // giro del cuerpo (rad); 0 = mira a +z
  inclina?: [number, number]; // rad, inclinación del torso hacia +x y hacia +z del mundo
  curva?: [number, number];   // D, comba de la espina (x, z del mundo)
  cabeza?: { giro?: number; ladeo?: number; dx?: number; dy?: number; caraY?: number; gorroY?: number; gorroIncl?: number; cuelga?: number; recta?: number };
  pieD: Pie; pieI: Pie;       // D = derecha del muñeco, I = izquierda
  manoD: V3; manoI: V3;
  abrigo?: number;            // −1..1: vuelo lateral del faldón y del cuello de piel (lo que arrastra el movimiento)
  /** brazo de GOMA: el brazo de ese lado sale del hombro y pasa por estos puntos (D); el último es la mano. Sin dar = brazo normal por IK. */
  goma?: { D?: V3[]; I?: V3[]; /** escala del puño al final de la goma (1 si falta) */ puno?: number; /** grosor del trazo de goma (× el normal; 1,12 si falta) */ r?: number };
  poloCodoD?: V3; poloCodoI?: V3; poloRodD?: V3; poloRodI?: V3;
  cara: Cara;
}

/** Medidas en D . */
export const MED = {
  LT: 1.28,        // largo de la espina de la alubia (lo de arriba queda dentro de la cabeza)
  barbilla: 1.08,
  rmax: 0.365, rtop: 0.31, sb: 0.3, st: 1.06, // perfil de alubia: 0,73 D abajo (culo redondo) y 0,57 D bajo la barbilla
  cabezaR: 0.5, cabezaAlto: 0.93,
  muslo: 0.65, espinilla: 0.65,
  brazo: 0.66, antebrazo: 0.46,
  trazo: 0.031,
  mano: 0.08,
  pie: 0.22,
  tintaCabeza: 0.055, tintaTorso: 0.045,
  hombroS: 0.97, hombroX: 0.235, caderaS: 0.07, caderaX: 0.13,
};

const v = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);

/** IK analítica de dos huesos (ley del coseno) con vector polo. Longitudes constantes; nunca del todo recta (tope 98,5 %). */
export function ik2(raiz: THREE.Vector3, meta: THREE.Vector3, l1: number, l2: number, polo: THREE.Vector3) {
  const d = meta.clone().sub(raiz);
  let L = d.length();
  const dir = L > 1e-5 ? d.clone().divideScalar(L) : new THREE.Vector3(0, -1, 0);
  L = Math.min(Math.max(L, Math.abs(l1 - l2) + 0.02), (l1 + l2) * 0.985);
  const punta = raiz.clone().addScaledVector(dir, L);
  const cosA = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L);
  const m = l1 * cosA, h = l1 * Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const perp = polo.clone().addScaledVector(dir, -polo.dot(dir));
  if (perp.lengthSq() < 1e-8) perp.set(dir.y, -dir.x, 0.3);
  perp.normalize();
  const codo = raiz.clone().addScaledVector(dir, m).addScaledVector(perp, h);
  return { codo, punta };
}

export interface Articulaciones {
  espina: (t: number) => { p: THREE.Vector3; tan: THREE.Vector3 };
  frente: THREE.Vector3; derecha: THREE.Vector3;
  barbilla: THREE.Vector3; cabeza: THREE.Vector3; ejeCabeza: THREE.Vector3;
  hombroD: THREE.Vector3; hombroI: THREE.Vector3; codoD: THREE.Vector3; codoI: THREE.Vector3; manoD: THREE.Vector3; manoI: THREE.Vector3;
  caderaD: THREE.Vector3; caderaI: THREE.Vector3; rodillaD: THREE.Vector3; rodillaI: THREE.Vector3; tobilloD: THREE.Vector3; tobilloI: THREE.Vector3;
  puntaD: THREE.Vector3; puntaI: THREE.Vector3;
}

export function resolver(pose: Pose3, haciaCam: THREE.Vector3): Articulaciones {
  const M = MED;
  const P0 = v(pose.cadera);
  const [ax, az] = pose.inclina ?? [0, 0];
  const dir = new THREE.Vector3(Math.sin(ax), Math.cos(ax) * Math.cos(az), Math.sin(az) * Math.cos(ax)).normalize();
  const [cx, cz] = pose.curva ?? [0, 0];
  const P2 = P0.clone().addScaledVector(dir, M.LT);
  const P1 = P0.clone().addScaledVector(dir, M.LT / 2).add(new THREE.Vector3(cx, 0, cz));
  const espina = (t: number) => {
    const u = 1 - t;
    const p = P0.clone().multiplyScalar(u * u).addScaledVector(P1, 2 * u * t).addScaledVector(P2, t * t);
    const tan = P1.clone().sub(P0).multiplyScalar(2 * u).addScaledVector(P2.clone().sub(P1), 2 * t).normalize();
    return { p, tan };
  };
  const g = pose.giro;
  const frente = new THREE.Vector3(Math.sin(g), 0, Math.cos(g));
  const derecha = new THREE.Vector3(-Math.cos(g), 0, Math.sin(g));
  const barbilla = espina(M.barbilla / M.LT).p;
  const c = pose.cabeza ?? {};
  const eje0 = espina(1).tan.clone().multiplyScalar(0.8).add(new THREE.Vector3(0, 0.2, 0)).normalize();
  if (c.recta) { const arribaPant = new THREE.Vector3(0, 1, 0).addScaledVector(haciaCam, -haciaCam.y).normalize(); eje0.lerp(arribaPant, Math.min(1, c.recta)).normalize(); }
  const ejeCabeza = eje0.applyAxisAngle(haciaCam, c.ladeo ?? 0);
  const cabeza = barbilla.clone().addScaledVector(ejeCabeza, 0.455).add(new THREE.Vector3(c.dx ?? 0, c.dy ?? 0, 0));
  const eh = espina(M.hombroS / M.LT), ec = espina(M.caderaS / M.LT);
  const hombroD = eh.p.clone().addScaledVector(derecha, M.hombroX), hombroI = eh.p.clone().addScaledVector(derecha, -M.hombroX);
  const caderaD = ec.p.clone().addScaledVector(derecha, M.caderaX), caderaI = ec.p.clone().addScaledVector(derecha, -M.caderaX);
  const abajo = new THREE.Vector3(0, -0.4, 0);
  const poloCD = pose.poloCodoD ? v(pose.poloCodoD) : frente.clone().multiplyScalar(-0.7).addScaledVector(derecha, 0.6).add(abajo);
  const poloCI = pose.poloCodoI ? v(pose.poloCodoI) : frente.clone().multiplyScalar(-0.7).addScaledVector(derecha, -0.6).add(abajo);
  const poloRD = pose.poloRodD ? v(pose.poloRodD) : frente.clone().addScaledVector(derecha, 0.3);
  const poloRI = pose.poloRodI ? v(pose.poloRodI) : frente.clone().addScaledVector(derecha, -0.3);
  const bD = ik2(hombroD, v(pose.manoD), M.brazo, M.antebrazo, poloCD), bI = ik2(hombroI, v(pose.manoI), M.brazo, M.antebrazo, poloCI);
  const pD = ik2(caderaD, v(pose.pieD.p), M.muslo, M.espinilla, poloRD), pI = ik2(caderaI, v(pose.pieI.p), M.muslo, M.espinilla, poloRI);
  const punta = (t: THREE.Vector3, pie: Pie) => {
    const k = pie.punta ?? 0;
    return t.clone().add(new THREE.Vector3(Math.sin(pie.rumbo) * Math.cos(k), -Math.sin(k), Math.cos(pie.rumbo) * Math.cos(k)).multiplyScalar(M.pie));
  };
  return {
    espina, frente, derecha, barbilla, cabeza, ejeCabeza,
    hombroD, hombroI, codoD: bD.codo, codoI: bI.codo, manoD: bD.punta, manoI: bI.punta,
    caderaD, caderaI, rodillaD: pD.codo, rodillaI: pI.codo, tobilloD: pD.punta, tobilloI: pI.punta,
    puntaD: punta(pD.punta, pose.pieD), puntaI: punta(pI.punta, pose.pieI),
  };
}

/** Punto relativo al cuerpo: a la derecha del muñeco, arriba y al frente, desde el bajo de la camisa. */
export function local(cadera: V3, giro: number, der: number, arriba: number, frente: number): V3 {
  return [cadera[0] - Math.cos(giro) * der + Math.sin(giro) * frente, cadera[1] + arriba, cadera[2] + Math.sin(giro) * der + Math.cos(giro) * frente];
}
