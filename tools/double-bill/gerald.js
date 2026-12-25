// Gerald, Double Bill's crocodile, mouth shut and mouth open (moved here from the trivia story concepts). That isn't his hat.
// THREE=/path/to/node_modules/three node gerald.cjs <outdir>, then ../profile-chips/render.py on the two .glb files, then pack.py
import * as THREE from "three";
import { PI, mt, kit, rbox, at } from "/kit.js";
const T = THREE, cyl = (a, b, h) => new T.CylinderGeometry(a, b, h, 56, 1), cone = (r, h, n = 32) => new T.ConeGeometry(r, h, n);
const gloss = (c, o = {}) => mt(c, { roughness: .22, clearcoat: 1, ...o });
export const CAST = [{ id: "gerald" }, { id: "geraldopen" }];
function croc(open) {
  const K = kit("#8fcf5a", "#3f7f2a", "#10240c", "#d9efb0"), g = mt("#5da43a", { roughness: .5 }); for (const d of [1, -1]) { K.ball([d * .46, .92, .12], .3, g); K.ball([d * .46, .96, .34], .19, gloss("#fff4b8")); K.ball([d * .46, .97, .5], .075, gloss("#10140c"), [.6, 1.5, .6]); } const s = at(K, [0, -.18, .3]); K.add(rbox(1.25, .5, .95, .22), g, [0, .06, .3], [.1, 0, 0], [1, 1, 1], s); 
  if (!open) K.add(rbox(1.18, .26, .85, .12), mt("#8fcf5a"), [0, -.36, .22], [.24, 0, 0], [1, 1, 1], s);
  else { // the jaw drops: a red mouth, a tongue and a bottom row of teeth
    K.add(rbox(1.1, .72, .5, .14), mt("#7a1420"), [0, -.42, .1], [0, 0, 0], [1, 1, 1], s);
    const j = at(K, [0, -.98, .5], [.62, 0, 0]); K.add(rbox(1.2, .26, .95, .12), mt("#8fcf5a"), [0, 0, .12]  , [0, 0, 0], [1, 1, 1], j); K.ball([0, .16, .12], .34, mt("#ef5a75", { roughness: .4 }), [1.1, .3, 1.1], j);
    for (let i = 0; i < 8; i++) K.add(cone(.055, .19, 4), gloss("#fffaf0"), [-.46 + i * .131, .2, .52], [0, 0, 0], [1, 1, 1], j);
  }
   K.ball([-.26, .3, .7], .1, g, [1, .7, 1], s); K.ball([.26, .3, .7], .1, g, [1, .7, 1], s); for (let i = 0; i < 9; i++) K.add(cone(.06, .2, 4), gloss("#fffaf0"), [-.5 + i * .125, -.24, .77], [PI, 0, 0], [1, 1, 1], s); for (const d of [1, -1]) for (let i = 0; i < 3; i++) K.add(cone(.06, .18, 4), gloss("#fffaf0"), [d * .6, -.22, .15 + i * .22], [PI, 0, 0], [1, 1, 1], s); for (let i = 0; i < 5; i++) K.add(cone(.12, .26, 4), mt("#3f7f2a"), [Math.cos(.7 + i * .43) * 1.06, Math.sin(.7 + i * .43) * 1.06, -.1], [0, 0, .7 + i * .43 - PI / 2]);
    const h = at(K, [.1, 1.32, .1], [0, 0, -.2]); K.add(new T.SphereGeometry(1, 48, 20), mt("#e8c67a", { roughness: .9 }), [0, 0, 0], [0, 0, 0], [.78, .06, .66], h); K.add(cyl(.38, .43, .36), mt("#e8c67a", { roughness: .9 }), [0, .18, 0], [0, 0, 0], [1, 1, .9], h); K.add(cyl(.44, .445, .11), mt("#d3202c"), [0, .08, 0], [0, 0, 0], [1, 1, .9], h); return K;
}
export function character(id) { const g = new THREE.Group(); g.add(croc(id === "geraldopen").g); return g; }
