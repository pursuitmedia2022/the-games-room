// The auctioneer in The Last Million (Kevin 2026-12-29: "i want the chips to look like my players chips"), made with the same parts as the player characters:
// a bowler hat, a monocle on a chain, a big curled moustache. auct = as always, auct-shock, auct-flat, auct-sly = his other faces.
import { PI, mt, GOLD, HAIR, kit, cheeks, at, bow, lathe, MOOD } from "./kit.js";
import { cyl, tor, gloss, two, nose, grin } from "./cast.js";
export const AUCT_IDS = ["auct", "auct-shock", "auct-flat", "auct-sly"];
export function auctioneer(id) {
  MOOD.now = id.split("-")[1] || null;
  const K = kit("#f4b998", "#b01f45", "#2a1210"), W = [HAIR(0xfbf8f2), HAIR(0xe6dfd4)], F = two(mt("#23222b", { roughness: .7, sheen: .9 })), au = GOLD();
  for (const d of [1, -1]) { K.ball([d * 1.03, -.04, .02], .2, mt("#f4b998"), [.62, 1, .5]); for (let i = 0; i < 4; i++) K.ball([d * (.97 - i * .005), .46 - i * .12, .07], .14, W[i % 2]); }
  { const h = at(K, [0, .72, 0], [.04, 0, -.1]); // the bowler: a round crown and a brim that curls up at the sides
    K.add(lathe(Array.from({ length: 25 }, (_, i) => { const a = PI / 2 * (1 - i / 24); return [.82 * Math.cos(a) ** .8, .05 + .87 * Math.sin(a) ** .85]; }), 96), F, [0, 0, 0], [0, 0, 0], [1, 1, .84], h);
    K.add(lathe([[.8, .04], [1.0, -.02], [1.2, .02], [1.29, .12], [1.27, .17], [1.17, .09], [.98, .05], [.8, .1]], 96), F, [0, 0, 0], [0, 0, 0], [1, 1, .74], h);
    K.add(cyl(.832, .836, .2, true), two(mt("#b01f45", { roughness: .45, sheen: .6 })), [0, .17, 0], [0, 0, 0], [1, 1, .845], h); }
  K.eyes(.13, .27, undefined, .08); K.brows(.4, .28, .2, W[1], .085, -.24); nose(K, "#ea8d72", -.09, .17); cheeks(K, "#ee7560", .56, -.14, .15);
  { const g = at(K, [.28, .13, .29]); K.add(tor(.235, .036), au, [0, 0, 0], [0, 0, 0], [1, 1, 1], g); K.tube([[-.13, .1, .05], [-.04, .16, .05]], .02, mt("#fff", { emissive: 0xffffff, emissiveIntensity: .7 }), g);
    for (let i = 0; i < 11; i++) { const u = i / 10; K.ball([.28 + .23 + .42 * u, .1 - .75 * u + .42 * u * u * u, .29 - .08 * u], .028, au); } }
  if (MOOD.now === "shock") { K.ball([0, -.6, .2], .17, K.dark, [1, 1.1, .35]); K.ball([0, -.69, .25], .1, gloss("#d6455f"), [1, .5, .35]); } else if (!MOOD.now) grin(K, -.45, .17, .15).position.z = .2;
  for (const d of [1, -1]) for (let i = 0; i < 5; i++) K.tube([[d * .02, -.22 - i * .03, .3], [d * .26, -.27 - i * .045, .36], [d * .5, -.36 - i * .035, .3], [d * .72, -.3 - i * .015, .24], [d * .8, -.13 - i * .004, .22], [d * .7, -.06 + i * .006, .22]], .1, W[i % 2], K.g, 1); // the moustache, curled at the ends
  bow(K, [0, -1.0, .26], .95, gloss("#1c8f6a")); MOOD.now = null; return K.g;
}
