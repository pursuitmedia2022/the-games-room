// Hosts for the Most Likely To theme ideas (concepts, 2026-12-26), made with the same parts as the player characters: chips with hats, hair and props.
// maybe = Madame Maybe (fortune teller), scoop = Scoop (newspaper editor), monty = Monty Applause (awards host).
import * as THREE from "three";
import { PI, rng, mt, GOLD, HAIR, kit, plait, star, rbox, glow, cheeks, lashes, at, bow } from "./kit.js";
import { cyl, tor, dome, gloss, two, smile, grin, nose, clump } from "./cast.js";
const T = THREE;
const lips = (K, col, y, w = .18) => { const l = gloss(col); K.tube([[-w, y, .2], [-w * .4, y + .07, .23], [0, y + .04, .235], [w * .4, y + .07, .23], [w, y, .2]], .045, l, K.g, 2); K.tube([[-w, y, .2], [0, y - .12, .23], [w, y, .2]], .055, l, K.g, 2); };
const BUILD = {
  maybe() { const K = kit("#d99a6c", "#7a2fc0", "#241018"), H = [HAIR(0x3a1f38), HAIR(0x2a1428)], au = GOLD(), V = [mt("#17a59b", { roughness: .6, sheen: 1 }), mt("#0f8a86", { roughness: .6, sheen: 1 })];
    for (const d of [1, -1]) for (let i = 0; i < 6; i++) K.tube(Array.from({ length: 14 }, (_, k) => { const f = k / 13; return [d * (.72 + .36 * Math.sin(Math.min(1, f * 1.8) * PI / 2) + Math.sin(f * 9 + i) * .07 - i * .05), .62 - f * (1.5 + (i % 3) * .14), .12 - i * .06]; }), .14, H[i % 2], K.g, 1);
    const h = at(K, [0, .72, 0], [.06, 0, -.05]); K.ball([0, .3, -.02], .86, V[1], [1.08, .72, .74], h);
    for (let i = 0; i < 6; i++) { const u = i / 5; for (const d of [1, -1]) K.tube([[d * .98, -.1 + u * .2, .1], [d * .62, .04 + u * .34, .56 - u * .1], [0, .02 + u * .74, .72 - u * .28], [-d * .3, .3 + u * .6, .5 - u * .3]], .13, V[(i + (d > 0)) % 2], h, 2); }
    K.add(cyl(.2, .2, .1), au, [0, .28, .8], [PI / 2, 0, 0], [1, 1, 1], h); K.ball([0, .28, .85], .155, gloss("#e0262f"), [1, 1, .6], h);
    for (let i = 0; i < 5; i++) K.tube([[0, .42, .74], [(i - 2) * .1, .8, .6], [(i - 2) * .26, 1.22 - Math.abs(i - 2) * .1, .4]], .075, gloss(["#ec3c96", "#f6b80f", "#8a3fe0", "#f6b80f", "#ec3c96"][i]), h, 2);
    for (let i = 0; i < 9; i++) { const u = i / 4 - 1; K.add(cyl(.075, .075, .03, false), au, [u * .74, .6 - .12 * u * u - .04, .3 + .12 * (1 - u * u)], [PI / 2, 0, 0]); }
    for (const d of [1, -1]) { K.add(tor(.24, .035), au, [d * 1.02, -.36, .24]); K.ball([d * 1.02, -.62, .24], .07, gloss("#17a59b")); }
    nose(K, "#c67f55", -.06, .1); K.eyes(.13, .27); lashes(K, .27, .13, 4); for (const d of [1, -1]) K.ball([d * .27, .2, .165], .17, mt("#17a59b"), [1.1, .62, .12]);
    K.brows(.4, .27, .16, H[1], .04, .2); cheeks(K, "#e8705c", .5, -.12, .13); lips(K, "#c41f4e", -.38, .19); K.ball([.32, -.3, .18], .026, K.dark, [1, 1, .5]); return K; },
  scoop(mood = 0) { const K = kit("#eab38a", "#c8252f", "#21130e"), H = [HAIR(0x6b6470), HAIR(0x575060)], F = mt("#8d6a45", { roughness: .85, sheen: .6 });
    for (const d of [1, -1]) for (let i = 0; i < 4; i++) K.ball([d * (.97 + .03 * (i % 2)), .42 - i * .17, .04], .15, H[i % 2]);
    const h = at(K, [0, .74, 0], [.08, 0, -.13]); K.add(cyl(1.28, 1.28, .07), F, [0, 0, 0], [0, 0, 0], [1, 1, .74], h); K.add(tor(1.27, .05), F, [0, 0, 0], [PI / 2, 0, 0], [1, .74, 1], h);
    K.add(cyl(.72, .86, .74), F, [0, .38, 0], [0, 0, 0], [1, 1, .8], h); K.ball([0, .74, 0], .72, F, [1, .24, .8], h); K.ball([0, .92, .1], .3, mt("#765637", { roughness: .9 }), [1.2, .2, 1], h); K.add(cyl(.845, .875, .2), mt("#2a1a16", { roughness: .6 }), [0, .14, 0], [0, 0, 0], [1, 1, .81], h);
    const c = document.createElement("canvas"); c.width = 512; c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#fffbe9"; x.fillRect(0, 0, 512, 256); x.fillStyle = "#b3141f"; x.font = "900 150px Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("PRESS", 256, 138); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const p = at(K, [.34, .36, .72], [-.06, .3, -.12], h); K.add(rbox(.66, .34, .025, .01), mt("#fffbe9"), [0, 0, 0], [0, 0, 0], [1, 1, 1], p); K.add(new T.PlaneGeometry(.62, .31), mt("#fff", { map: t }), [0, 0, .016], [0, 0, 0], [1, 1, 1], p);
    { const g = at(K, [1.0, .42, .3], [0, 0, -.62]); K.add(cyl(.065, .065, .8), gloss("#f6b80f"), [0, 0, 0], [0, 0, 0], [1, 1, 1], g); K.add(cyl(.065, .005, .17), mt("#f0d2a4"), [0, -.48, 0], [0, 0, 0], [1, 1, 1], g); K.add(cyl(.068, .068, .1), gloss("#ff8fa8"), [0, .44, 0], [0, 0, 0], [1, 1, 1], g); }
    // his face: 0 talking, 1 sobbing, 2 gobsmacked, 3 overjoyed
    nose(K, "#df8a68", -.08, .15); K.eyes(.13, .25, undefined, [.075, .066, .098, .082][mood]); K.brows([.32, .33, .47, .43][mood], .26, .2, H[1], .075, [-.12, .34, .12, .1][mood]); cheeks(K, "#e8836a", .54, -.1, mood === 3 ? .15 : .12);
    for (const d of [1, -1]) for (let i = 0; i < 4; i++) K.tube([[d * .02, -.2 - i * .03, .28], [d * .22, -.24 - i * .04, .32], [d * .44, -.33 - i * .04, .24]], .085, H[i % 2], K.g, 1);
    if (mood === 1) { const g = grin(K, -.42, .25, .17); g.rotation.z = PI; g.position.set(0, -.68, .2); }
    else if (mood === 2) K.ball([0, -.53, .2], .17, K.dark, [.85, 1.15, .35]);
    else grin(K, -.42, mood ? .34 : .2, mood ? .3 : .2).position.z = .2;
    return K; },
  scoop1() { return BUILD.scoop(1); }, scoop2() { return BUILD.scoop(2); }, scoop3() { return BUILD.scoop(3); },
  gary(sneeze = 0) { const K = kit("#f0c3a0", "#2f6f8f", "#2a1a14"), H = [HAIR(0xc2622a), HAIR(0xa94f1f)], F = mt("#55606b", { roughness: .9, sheen: .6 }), F2 = mt("#46505a", { roughness: .9 }); // the printer's lad with the cold: flat cap, red nose
    for (const d of [1, -1]) { K.ball([d * 1.04, -.02, .02], .23, mt("#f0c3a0"), [.62, 1, .5]); for (let i = 0; i < 3; i++) K.ball([d * (.9 - i * .02), .5 - i * .14, .08], .14, H[i % 2]); }
    const h = at(K, [0, .74, 0], [.1, 0, .1]); K.ball([0, .12, -.05], .98, F, [1.06, .44, .82], h); K.ball([0, -.02, .5], .72, F2, [1.02, .12, .6], h); K.ball([0, .54, -.05], .1, F2, [1, .6, 1], h);
    nose(K, "#e2402f", -.06, .2); cheeks(K, "#ea7a66", .54, -.12, .13);
    if (sneeze) { for (const d of [1, -1]) { K.tube([[d * .1, .1, .2], [d * .25, .17, .22], [d * .4, .1, .2]], .032, K.dark, K.g, 1); } K.brows(.42, .26, .17, H[1], .06, .4); K.ball([0, -.5, .2], .25, K.dark, [1, .92, .35]); K.ball([0, -.6, .25], .14, gloss("#d6455f"), [1, .5, .35]); }
    else { K.eyes(.14, .24); K.brows(.35, .26, .17, H[1], .06, -.02); K.tube([[-.2, -.42, .2], [0, -.41, .22], [.2, -.44, .2]], .034, K.dark, K.g, 1); }
    return K; },
  garyachoo() { return BUILD.gary(1); },
  monty() { const K = kit("#c98a5e", "#1b2a63", "#1d100c"), H = [HAIR(0xf3c14a), HAIR(0xe3a62c)], au = GOLD();
    for (let i = 0; i < 13; i++) { const u = i / 6 - 1; K.tube([[u * .8 - .1, .62 - .2 * u * u, .2], [u * .82 - .06, 1.06 - .22 * u * u, .32], [u * .7 + .2, 1.44 - .22 * u * u, .12], [u * .56 + .5, 1.42 - .2 * Math.abs(u), -.08]], .2, H[i % 2], K.g, 2); }
    K.ball([0, .72, -.12], .78, H[1], [1.08, .6, .5]); for (const d of [1, -1]) K.tube([[d * .9, .62, .1], [d * 1.0, .36, .1], [d * .98, .12, .1]], .1, H[1], K.g, 1);
    bow(K, [0, -1.02, .26], 1.05, gloss("#c8102e")); 
    { const g = at(K, [1.06, -.46, .42], [.1, 0, -.42]); K.add(cyl(.075, .055, .72), mt("#17151d", { roughness: .3, clearcoat: 1 }), [0, -.2, 0], [0, 0, 0], [1, 1, 1], g); K.add(cyl(.12, .1, .09), au, [0, .18, 0], [0, 0, 0], [1, 1, 1], g); K.ball([0, .32, 0], .19, mt("#c9ced8", { metalness: 1, roughness: .38 }), [1, 1.08, 1], g); K.add(tor(.19, .02), au, [0, .32, 0], [PI / 2, 0, 0], [1, 1, 1], g); }
    { K.add(tor(.2, .03), au, [.26, .13, .24]); K.tube([[.46, .1, .24], [.66, -.1, .22], [.76, -.4, .2], [.86, -.6, .1]], .016, au); }
    nose(K, "#b06f48", -.06, .11); K.eyes(.13, .26); K.brows(.4, .27, .18, H[0], .05, .12); cheeks(K, "#d8694f", .54, -.12, .12); grin(K, -.24, .36, .34); return K; },
};
export const LIKELY_IDS = Object.keys(BUILD);
export const likely = (id) => { const g = new T.Group(); g.add(BUILD[id]().g); return g; };
