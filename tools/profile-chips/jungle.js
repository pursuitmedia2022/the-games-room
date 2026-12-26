// The cheeky monkey in Double Bill's "monkey swing" close-up (Kevin 2026-12-27 on the first one, a whole monkey with arms and legs: "looks terrible"),
// made with the same parts as the player characters: a chip with a furry face, big ears, a little red fez and a curly tail. monkey1 = laughing.
import { mt, GOLD, HAIR, kit, cheeks, at } from "./kit.js";
import { cyl, gloss, grin } from "./cast.js";
function monkey(laugh) {
  const K = kit("#7a4320", "#e0a21a", "#1d0e07"), H = [HAIR(0x8a4c22), HAIR(0x6d3a18), HAIR(0xa05c2b)], C = mt("#f3cf9f", { roughness: .7 }), pink = mt("#e99a86", { roughness: .8 }), red = mt("#c9202b", { roughness: .85, sheen: 1 }), au = GOLD();
  for (const d of [1, -1]) { K.ball([d * 1.08, .16, -.02], .36, H[0], [.86, 1, .42]); K.ball([d * 1.1, .15, .1], .235, pink, [.86, 1, .3]); for (let i = 0; i < 5; i++) K.tube([[d * .97, .5 - i * .17, .1], [d * (1.08 + (i % 2) * .05), .42 - i * .2, .16], [d * (1.12 + (i % 2) * .08), .28 - i * .21, .13]], .1, H[i % 3], K.g, 1); } // ears and side whiskers
  for (const d of [1, -1]) K.ball([d * .27, .16, .1], .36, C, [1, 1.12, .3]); K.ball([0, -.33, .13], .6, C, [1.12, .74, .42]); // the pale mask and the muzzle
  for (const d of [1, -1]) K.ball([d * .07, -.13, .37], .028, K.dark, [1, .8, .5]); // nostrils
  for (let i = 0; i < 11; i++) { const u = i / 5 - 1; K.tube([[u * .5, 1.0 - Math.abs(u) * .1, .1], [u * .56, .84 - Math.abs(u) * .1, .26], [u * .5 + (i % 2 ? .06 : -.05), .58 - Math.abs(u) * .08 + (i % 3) * .03, .22]], .1, H[i % 3], K.g, 1); } // a fringe
  { const h = at(K, [.2, .98, .02], [.06, 0, -.2]); K.add(cyl(.33, .47, .58), red, [0, .22, 0], [0, 0, 0], [1, 1, .86], h); K.add(cyl(.478, .482, .07), au, [0, -.04, 0], [0, 0, 0], [1, 1, .87], h); K.ball([0, .53, 0], .05, au, [1, 1, 1], h); K.tube([[0, .54, 0], [.2, .56, .12], [.4, .42, .2], [.45, .2, .22]], .022, au, h); K.ball([.45, .14, .22], .07, au, [.8, 1.7, .8], h); } // the fez
  if (laugh) { for (const d of [1, -1]) K.tube([[d * .14, .14, .24], [d * .25, .25, .25], [d * .37, .14, .23]], .034, K.dark); K.ball([0, -.4, .33], .3, K.dark, [1.15, .8, .3]); K.ball([0, -.52, .39], .17, gloss("#e2566c"), [1.1, .55, .3]); K.tube([[-.24, -.24, .4], [0, -.21, .44], [.24, -.24, .4]], .05, mt("#fffaf0")); K.brows(.46, .26, .18, H[1], .055, .25); }
  else { K.eyes(.17, .25, undefined, .088); K.brows(.38, .26, .2, H[1], .06, -.3); grin(K, -.34, .3, .2).position.z = .36; }
  cheeks(K, "#e58c62", .56, -.12, .13);
  K.tube([[.5, -.8, -.15], [1.1, -1.02, -.2], [1.62, -.7, -.2], [1.72, -.05, -.18], [1.46, .3, -.16], [1.22, .06, -.15], [1.4, -.16, -.14]].map(([x, y, z]) => [x * .98, y, z]), .1, H[0], K.g, .35); // the tail
  return K;
}
const BUILD = { monkey: () => monkey(false), monkey1: () => monkey(true) };
export const JUNGLE_IDS = Object.keys(BUILD);
export const jungler = (id) => BUILD[id]().g;
