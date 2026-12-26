// The bus driver in Ride the Bus's intro film, "Shotgun!" (Kevin's pick 2026-12-26), made with the same parts as the player characters: a chip with a cap, a moustache and a tie.
// driver = calm, driver1 = shouting, driver2 = watching his bus leave without him.
import { PI, mt, GOLD, HAIR, kit, rbox, cheeks, at, bow, star } from "./kit.js";
import { cyl, gloss, grin, nose } from "./cast.js";
function driver(mood = 0) {
  const K = kit("#e9ae86", "#e8621a", "#24130c"), H = [HAIR(0xb9b2aa), HAIR(0xa39b93)], F = mt("#24406b", { roughness: .8, sheen: .7 }), F2 = mt("#1b3155", { roughness: .8 }), P = gloss("#15161d"), au = GOLD();
  for (const d of [1, -1]) { K.ball([d * 1.03, -.02, .02], .2, mt("#e9ae86"), [.62, 1, .5]); for (let i = 0; i < 4; i++) K.ball([d * (.95 - i * .01), .5 - i * .13, .06], .13, H[i % 2]); }
  const h = at(K, [0, .7, 0], [.05, 0, [-.08, .16, -.02][mood]]); // a peaked cap
  K.add(cyl(.93, .9, .3), F2, [0, .1, 0], [0, 0, 0], [1, 1, .74], h); K.add(cyl(1.2, .93, .3), F, [0, .39, .02], [0, 0, 0], [1, 1, .76], h); K.ball([0, .53, .02], 1.2, F, [1, .2, .76], h);
  K.add(cyl(.935, .925, .07), au, [0, .02, 0], [0, 0, 0], [1, 1, .75], h); K.ball([0, -.04, .5], .74, P, [1.05, .1, .62], h);
  { const b = at(K, [0, .3, .78], [-.16, 0, 0], h); K.add(cyl(.2, .2, .05), au, [0, 0, 0], [PI / 2, 0, 0], [1, 1, 1], b); star(K, [0, 0, .03], .13, gloss("#e8621a"), b); }
  nose(K, "#dc8a66", -.06, .17); K.eyes(.14, .26, undefined, [.074, .1, .07][mood]); K.brows([.35, .47, .31][mood], .27, .19, H[1], .07, [.04, .3, -.1][mood]); cheeks(K, "#e47f5e", .55, -.12, .14);
  for (const d of [1, -1]) for (let i = 0; i < 5; i++) K.tube([[d * .02, -.2 - i * .035, .28], [d * .24, -.25 - i * .045, .33], [d * .46, -.33 - i * .045, .27], [d * .6, -.26 - i * .03, .2]], .085, H[i % 2], K.g, 1); // a big grey moustache
  if (mood === 1) { K.ball([0, -.6, .2], .2, K.dark, [1, .95, .35]); K.ball([0, -.69, .25], .11, gloss("#d6455f"), [1, .5, .35]); } else if (mood === 2) K.tube([[-.16, -.57, .22], [0, -.55, .23], [.16, -.57, .22]], .03, K.dark, K.g, 1); else grin(K, -.47, .2, .16).position.z = .2;
  bow(K, [0, -1.02, .24], .95, gloss("#1f8f8a")); return K;
}
const BUILD = { driver: () => driver(0), driver1: () => driver(1), driver2: () => driver(2) };
export const DRIVER_IDS = Object.keys(BUILD);
export const busDriver = (id) => BUILD[id]().g;
