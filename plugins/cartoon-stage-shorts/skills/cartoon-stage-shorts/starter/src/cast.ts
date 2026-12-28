// The kit's names are in Spanish: piel = skin, ropa = clothes, gorro = hat, pelo = hair, marca = mustache or scar, cara = face, ojos = eyes, boca = mouth, cejas = brows, cadera = hips, giro = turn, inclina = lean, pie = foot, mano = hand (D = right, I = left), talla = size.
// Your characters. The kit gives you the body; everything people will remember (hat, hair, mustache, clothes, face) is yours.
// These two are bare mannequins, only to see that the kit draws. Do not publish them: design your own.
import { Actor } from "./actor";
import { parpadeo } from "./puppet/motion";
import type { Estilo3 } from "./puppet/build";
import { local, type Cara, type Pose3, type V3 } from "./puppet/skeleton";

const BARE: Estilo3 = {
  rayaA: "#b9b4ac", rayaB: "#b9b4ac", panuelo: "#b9b4ac", lunar: "#b9b4ac",
  piel: "#fbf6f1", sombraPiel: [0.9, 0.88, 0.95],
  ropa: [{ t: "liso", color: "#b9b4ac" }],
  gorro: null,
};
const CALM: Cara = { ojos: "luna", boca: "raya", cejas: null };

/** A relaxed standing pose. `f` only moves the breathing and the blink: replace it with something that has a reason. As it is, `npm run acting` calls it a statue. */
export function stand(f: number, seed: number, arms: [V3, V3] = [[0.46, 0.05, 0.1], [-0.46, 0.05, 0.1]]): Pose3 {
  const hips: V3 = [0, 1.24 + 0.012 * Math.sin(f / 9 + seed), 0], turn = seed % 2 ? 0.35 : -0.35;
  const hand = (h: V3) => local(hips, turn, h[0], h[1], h[2]);
  return {
    cadera: hips, giro: turn,
    inclina: [0.02 * Math.sin(f / 14 + seed), 0],
    pieD: { p: [-0.2, 0.034, 0], rumbo: turn - 0.5 }, pieI: { p: [0.2, 0.034, 0], rumbo: turn + 0.5 },
    manoD: hand(arms[0]), manoI: hand(arms[1]),
    cara: { ...CALM, cierre: parpadeo(f, [12 + seed * 5]) },
  };
}

export const mannequins = () => [
  new Actor("mannequin A", BARE, (f) => stand(f, 0), [-0.55, 0, 0]),
  new Actor("mannequin B", { ...BARE, talla: 0.9 }, (f) => stand(f, 1, [[0.95, 1.5, 0.15], [-0.46, 0.05, 0.1]]), [0.6, 0, 0.1]),
];
