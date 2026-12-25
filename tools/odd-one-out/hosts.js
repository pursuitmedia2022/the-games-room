// The night guard for the museum idea: a chip with a cap and a moustache, built from the parts in ../profile-chips/kit.js
import * as THREE from "three";
import { PI, mt, GOLD, HAIR, kit, star, cheeks, at } from "/kit.js";
const T = THREE;
export const CAST = [{ id: "guard" }];
const BUILD = { guard() {
  const K = kit("#efb795", "#24427e", "#26100c"), navy = mt("#1d2f5c", { roughness: .7 }), blk = mt("#0e1118", { roughness: .12, clearcoat: 1 }), H = HAIR(0x8a8078), h = at(K, [0, .98, -.02], [-.1, 0, -.1]);
  K.add(new T.CylinderGeometry(.84, .86, .34, 64), mt("#142042", { roughness: .7 }), [0, 0, 0], [0, 0, 0], [1, 1, .86], h); K.add(new T.SphereGeometry(1.14, 64, 32), navy, [0, .34, .02], [.1, 0, 0], [1, .3, .9], h); K.add(new T.TorusGeometry(.86, .035, 12, 80), GOLD(), [0, -.06, 0], [PI / 2, 0, 0], [1, .88, 1], h);
  K.add(new T.SphereGeometry(.8, 48, 24, 0, PI * 2, 0, PI / 2), blk, [0, -.16, .46], [.3, 0, 0], [.95, .13, .66], h); star(K, [0, .12, .8], .22, GOLD(), h, -.1);
  K.ball([0, -.08, .22], .17, mt("#dd8064", { roughness: .5 }), [1.1, .95, .9]); K.eyes(.13, .28); K.brows(.36, .28, .2, H, .075, -.25);
  for (const d of [1, -1]) K.tube([[d * .01, -.27, .3], [d * .26, -.36, .35], [d * .5, -.33, .31], [d * .66, -.16, .27]], .14, H, K.g, 1);
  K.ball([0, -.52, .17], .13, mt("#2a0a10"), [1.2, .9, .2]); for (const d of [1, -1]) K.ball([d * .98, .02, .04], .17, H, [.6, 1.7, .8]); cheeks(K, "#e87a62", .58, -.1, .13); return K; } };
export function character(id) { const g = new THREE.Group(); g.add(BUILD[id]().g); return g; }
