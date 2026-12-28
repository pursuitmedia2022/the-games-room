// Bums on Seats (Kevin 2026-12-28: "the host needs to be the same chip style as our players... but a host"): three host ideas and the studio audience,
// made with the same parts as the player characters. No bodies, no hands, dot eyes. glb.html draws them, render.py films them.
import * as THREE from "three";
import { PI, mt, GOLD, HAIR, kit, cheeks, lashes, at, bow, star, rbox } from "./kit.js";
import { cyl, tor, gloss, grin, lens, nose, clump, smile } from "./cast.js";
const T = THREE, dome = (r) => new T.SphereGeometry(r, 64, 32, 0, 2 * PI, 0, PI * .5);
const chrome = () => mt("#d9dde6", { metalness: 1, roughness: .3 });
const mic = (K, p, r, s = 1) => { const g = at(K, p, r); g.scale.setScalar(s); K.add(cyl(.09, .06, 1.1), GOLD(), [0, -.62, 0], [0, 0, 0], [1, 1, 1], g); K.ball([0, .1, 0], .24, chrome(), [1, 1.1, 1], g); for (let i = 0; i < 6; i++) K.add(tor(.243, .012), mt("#6b7080", { metalness: 1, roughness: .3 }), [0, .1, 0], [0, i * PI / 6, 0], [1, 1.1, 1], g); K.add(tor(.15, .04), GOLD(), [0, -.12, 0], [PI / 2, 0, 0], [1, 1, 1], g); return g; };
const lips = (K, c) => { const l = gloss(c); grin(K, -.22, .27, .26, { lip: c }); return l; };
const BUILD = {
  // Gloria Applause: a silver beehive with its own postcode
  gloria() { const K = kit("#f3c3a4", "#12b3ae", "#33101c"), H = HAIR(0xdfe4ee), H2 = HAIR(0xb9c1d0), au = GOLD();
    K.ball([0, 1.2, -.08], .8, H2, [1.02, 1.32, .72]); // swept-up strands that twist to a curl on top
    for (let i = 0; i < 22; i++) { const a = i / 22 * PI * 2, P = [[.8, .74], [.95, .95], [.93, 1.25], [.74, 1.68], [.42, 2.02], [.1, 2.16]]; K.tube(P.map(([r, y], j) => [Math.sin(a + j * .2) * r, y, Math.cos(a + j * .2) * r * .68 - .06]), .15, i % 2 ? H : H2, K.g, 2); }
    K.add(tor(.2, .11), H, [.06, 2.2, 0], [PI / 2 + .5, .2, 0]); K.ball([.06, 2.26, .02], .13, H2);
    for (let i = 0; i < 5; i++) K.tube([[-.88, .42 + i * .07, .2], [-.5, .68 + i * .075, .54], [0, .66 + i * .085, .68], [.5, .48 + i * .1, .55], [.94, .24 + i * .12, .2]], .095, i % 2 ? H2 : H, K.g, 1);
    for (const d of [1, -1]) for (let i = 0; i < 5; i++) K.tube([[d * .3, .86 - i * .05, .34 - i * .02], [d * .72, .72 - i * .08, .3 - i * .03], [d * 1.0, .4 - i * .1, .14], [d * 1.06, .12 - i * .07, .02]], .1, i % 2 ? H2 : H, K.g, 1);
    star(K, [.48, 1.2, .78], .3, au, K.g, -.1, .2); for (const [x, y, r] of [[.05, 1.62, .1], [-.32, 1.4, .08], [-.5, 1.72, .07]]) star(K, [x, y, y > 1.6 ? .66 : .74], r, au);
    K.eyes(.15, .27, K.dark, .08); lashes(K, .27, .16, 4); for (const d of [1, -1]) K.ball([d * .27, .25, .155], .18, mt("#7fd8e0", { roughness: .4 }), [1.05, .55, .1]); K.brows(.46, .27, .17, H2, .034, .2); nose(K, "#e8a688", -.04, .08); cheeks(K, "#ff7f8f", .54, -.12, .13); lips(K, "#e0103c");
    for (const d of [1, -1]) { K.ball([d * 1.04, -.24, .14], .13, gloss("#fff8ee")); K.ball([d * 1.06, -.46, .14], .09, gloss("#fff8ee")); } mic(K, [1.2, -.36, .45], [0, 0, -.3], .85); return K; },
  // Dickie Velour: the hair and the tie are both insured
  dickie() { const K = kit("#dd9c6c", "#f0731c", "#24130c"), H = HAIR(0x5b3218), H2 = HAIR(0x46250f), au = GOLD();
    for (let l = 0; l < 3; l++) for (const d of [1, -1]) for (let i = 0; i < 6; i++) K.tube([[d * (.02 + i * .02), .98 - i * .04 + l * .07, .3 - l * .2], [d * (.5 + i * .03), 1.16 - i * .06 + l * .05, .26 - l * .2], [d * (1.0 + i * .02), .82 - i * .08, .16 - l * .16], [d * 1.12, .34 - i * .06, .06 - l * .1], [d * (1.26 - i * .03), .02 - i * .06, .02 - l * .08]], .12, (i + l) % 2 ? H : H2, K.g, 2);
    K.add(dome(1.0), H2, [0, .52, -.12], [0, 0, 0], [.92, .62, .5]); for (let i = 0; i < 7; i++) K.tube([[-.34 + i * .11, 1.0, .1], [-.3 + i * .1, 1.24 - Math.abs(i - 3) * .02, .22], [-.1 + i * .11, .98, .34], [.12 + i * .1, .74 + i * .02, .28]], .11, i % 2 ? H : H2, K.g, 2);
    for (const d of [1, -1]) clump(K, 46, 5 + d, (q) => { const u = q(); K.ball([d * (.93 - u * .26 + (q() - .5) * .16), .12 - u * .68, .15 + q() * .06], .085, u > .5 ? H : H2); });
    nose(K, "#c9824f", -.04, .13); K.eyes(.15, .29, K.dark, .075); lens(K, au, { dx: .3, y: .15, r: .25, t: .032, sq: 1, f: mt("#ff9a2e", { transparent: true, opacity: .42, roughness: .05, clearcoat: 1, depthWrite: false }) }); K.brows(.5, .3, .19, H2, .055, .14);
    for (const d of [1, -1]) for (let i = 0; i < 4; i++) K.tube([[d * .02, -.17 - i * .025, .26], [d * .2, -.19 - i * .03, .3], [d * .42, -.27 - i * .04, .25]], .07, i % 2 ? H : H2, K.g, 1); grin(K, -.36, .3, .28).position.z = .19;
    const b = at(K, [0, -1.06, .28]); bow(K, [0, 0, 0], 1.35, mt("#7a2fb8", { roughness: .85, sheen: 1 }), b); for (const d of [1, -1]) for (const [x, y] of [[.28, .08], [.42, -.1], [.46, .16]]) K.ball([d * x, y, .16], .035, au, [1, 1, .5], b); K.ball([0, 0, .16], .1, au, [1, 1, .5], b); return K; },
  // Buzz Kilowatt: plugged in at breakfast
  buzz() { const K = kit("#f4c39e", "#7ec81e", "#1b1426", "#1d2230"), H = HAIR(0x1d6df0), H2 = HAIR(0x3f92ff), k = mt("#1b1c24", { roughness: .45 }); H.roughness = H2.roughness = .45;
    clump(K, 62, 9, (q, i) => { const a = PI * (.04 + .92 * ((i * .618) % 1)), z = .28 - q() * .5, L = .5 + .35 * Math.sin(a) + q() * .2, o = K.add(new T.ConeGeometry(.17, L, 14), i % 2 ? H : H2, [Math.cos(a) * (.86 + L * .3), Math.sin(a) * (.78 + L * .36) + .06, z], [0, 0, a - PI / 2]); o.rotation.x = z * .4; }); clump(K, 7, 4, (q, i) => K.add(new T.ConeGeometry(.15, .5, 14), i % 2 ? H : H2, [-.6 + i * .2, .68 + .09 * Math.sin(i * 2), .24], [.25, 0, PI + (i - 3) * .12]));
    K.eyes(.13, .27, K.dark, .09); K.brows(.42, .27, .16, H, .045, .3); nose(K, "#e6a27c", -.08, .09); cheeks(K, "#ff8a78", .56, -.14, .13); grin(K, -.24, .32, .4);
    for (const d of [1, -1]) { K.add(cyl(.24, .24, .2), k, [d * 1.05, .02, .06], [0, 0, PI / 2]); K.add(cyl(.15, .15, .22), mt("#a6f02a", { emissive: "#a6f02a", emissiveIntensity: .6 }), [d * 1.07, .02, .06], [0, 0, PI / 2]); } K.tube([[1.06, -.12, .16], [.98, -.44, .36], [.58, -.56, .44]], .035, k); K.ball([.54, -.56, .45], .1, k, [1.4, 1, 1]);
    bow(K, [0, -1.06, .28], 1.05, gloss("#ff2f8f")); return K; },
};
// The audience: plain purple chips, simple enough to read at 45 pixels
const sit = (skin, f) => () => { const K = kit(skin, "#7b34d8"); K.eyes(.14, .25, K.dark, .095); f(K); return K; };
const AUD = {
  curls: sit("#f6d2b8", (K) => { const H = HAIR(0xf2efe8); clump(K, 34, 3, (q, i) => { const a = PI * (-.06 + 1.12 * (i % 17) / 16), r = i > 16 ? .78 : .98; K.ball([Math.cos(a) * r, Math.sin(a) * r + .02, .14], .2, H); }); lens(K, mt("#3a2416"), { r: .21, dx: .26, t: .035 }); smile(K, -.34, .26, .1); cheeks(K, "#ef8a90", .55, -.12); }),
  flat: sit("#7a4a2c", (K) => { K.add(rbox(1.5, .62, .55, .14), HAIR(0x1b1412), [0, .92, 0]); K.brows(.42, .26, .15, HAIR(0x1b1412), .045); grin(K, -.22, .3, .26); }),
  bob: sit("#f6cdb0", (K) => { const H = HAIR(0xc8431c); K.add(dome(1.08), H, [0, .28, -.12], [0, 0, 0], [1, .82, .55]); for (let i = 0; i < 9; i++) K.tube([[-.72 + i * .18, .98 - Math.abs(i - 4) * .05, .28], [-.74 + i * .185, .8, .34], [-.72 + i * .18, .62, .24]], .12, H); for (const d of [1, -1]) K.tube([[d * .95, .5, .08], [d * 1.06, 0, .1], [d * .96, -.5, .14]], .2, H); smile(K, -.34, .26, .11); cheeks(K, "#f08a70", .52, -.1); }),
  turban: sit("#c98a58", (K) => { const O = mt("#f07a12", { roughness: .85, sheen: .6 }), O2 = mt("#d9640a", { roughness: .85 }), H = HAIR(0x1d1512); for (let i = 0; i < 6; i++) for (const d of [1, -1]) K.tube([[d * .98, .22 + i * .12, .08], [d * .52, .62 + i * .13, .28 - i * .03], [-d * .2, .86 + i * .1, .24 - i * .04], [-d * .7, 1.0 + i * .04, .02]], .16, i % 2 ? O : O2, K.g, 2); clump(K, 60, 6, (q) => { const a = PI * (1.06 + .88 * q()), r = .7 + q() * .3; K.ball([Math.cos(a) * r, Math.sin(a) * r, .17], .13, H); }); smile(K, -.32, .2, .08, 0, gloss("#e06a6a")); }),
  cap: sit("#f2c4a4", (K) => { const C = mt("#8a6a44", { roughness: .95 }), W = HAIR(0xeeeae2); K.add(dome(1.06), C, [0, .38, 0], [.05, 0, .06], [1.08, .62, .78]); K.ball([0, .45, .5], .7, C, [1.1, .14, .6]); for (const d of [1, -1]) K.tube([[d * .02, -.2, .26], [d * .24, -.24, .3], [d * .5, -.38, .22]], .13, W, K.g, 1); smile(K, -.46, .14, .05); }),
  scarf: sit("#dba27a", (K) => { const S = mt("#17a3a0", { roughness: .8, sheen: .8 }); K.add(tor(.96, .2), S, [0, 0, .08]); K.add(tor(.8, .14), S, [0, .02, .16]); K.tube([[-.7, -.7, .24], [0, -.92, .34], [.72, -.62, .24]], .17, S); smile(K, -.3, .26, .11); cheeks(K, "#d9706a", .45, -.12, .1); }),
  messy: sit("#f7d0ac", (K) => { const H = HAIR(0xf2bd3a), H2 = HAIR(0xdca022); clump(K, 40, 8, (q, i) => { const a = PI * (.08 + .84 * q()); K.tube([[Math.cos(a) * .7, Math.sin(a) * .75, .22 - q() * .3], [Math.cos(a) * 1.05, Math.sin(a) * 1.05, .2], [Math.cos(a) * 1.15 + .25, Math.sin(a) * 1.2 - .05, .12]], .13, i % 2 ? H : H2, K.g, 1); }); grin(K, -.22, .3, .3); }),
  afro: sit("#8a5434", (K) => { const H = HAIR(0x2a1a14); K.add(tor(1.0, .2), H, [0, .1, -.02]); clump(K, 90, 5, (q) => { const a = PI * (-.16 + 1.32 * q()), r = .9 + q() * .34; K.ball([Math.cos(a) * r, Math.sin(a) * r + .1, .1 - q() * .2], .2, H); }); grin(K, -.2, .32, .34); for (const d of [1, -1]) K.add(tor(.15, .04), GOLD(), [d * .98, -.42, .24]); }),
};
export const BUMS_IDS = [...Object.keys(BUILD), ...Object.keys(AUD).map((a) => "aud-" + a)];
export const bums = (id) => (id.startsWith("aud-") ? AUD[id.slice(4)] : BUILD[id])().g;
