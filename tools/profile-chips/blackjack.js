// Blackjack's dealer ideas (2026-12-26), one for each theme shown to Kevin, made with the same parts as the player characters.
import { PI, mt, GOLD, HAIR, kit, cheeks, at, bow, lathe, lashes } from "./kit.js";
import { cyl, tor, dome, gloss, two, grin, smile, nose, lens, clump, ext } from "./cast.js";
const BUILD = {
  // Nonna: grey bun, headscarf, a wooden spoon with sauce on it. Nobody leaves hungry
  nonna() { const K = kit("#f2c3a0", "#c8372d", "#33150e"), H = [HAIR(0xd9d5d0), HAIR(0xc4bfba)], S = two(mt("#2f7d4f", { roughness: .8, sheen: .6 })), au = GOLD(), W = mt("#b9824a", { roughness: .7 });
    K.ball([0, 1.5, -.1], .42, H[0]); for (let i = 0; i < 6; i++) K.add(tor(.3 - i * .045, .07), H[i % 2], [0, 1.5 + i * .02, .08 + i * .055]);
    for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1; K.tube([[u * .16, 1.22, .06], [u * .62, 1.02 - u * u * .16, .24], [u * .98, .42 - Math.abs(u) * .2, .18]], .14, H[i % 2], K.g, 0); }
    { const h = at(K, [0, .82, 0], [-.12, 0, 0]); K.add(tor(.98, .13), S, [0, 0, 0], [PI / 2, 0, 0], [1, .52, 1.1], h); clump(K, 16, 4, (q, i) => { const a = PI * (.08 + .84 * i / 15); K.ball([Math.cos(a) * .98, .0, Math.sin(a) * .51 + .11], .035, mt("#fff3d8"), [1, 1, .5], h); }); }
    K.eyes(.1, .27); lens(K, au, { r: .21, t: .028, dx: .28, y: .09 }); K.brows(.4, .28, .15, H[1], .045, .2); nose(K, "#e59c78", -.1, .13); cheeks(K, "#ee7560", .53, -.18, .16); grin(K, -.32, .3, .28, { lip: "#b8323a" });
    for (const d of [1, -1]) { K.ball([d * 1.02, -.16, .1], .07, au); K.add(tor(.11, .025), au, [d * 1.03, -.32, .1]); }
    { const g = at(K, [1.02, -.58, .34], [0, 0, -.32]); K.tube([[0, -.62, 0], [0, .5, 0]], .06, W, g); K.ball([0, .78, 0], .27, W, [.85, 1.15, .35], g); K.ball([0, .8, .06], .21, gloss("#c42a16"), [.85, 1.1, .3], g); K.tube([[.06, .6, .1], [.08, .42, .1], [.08, .34, .1]], .05, gloss("#c42a16"), g); }
    return K; },
  // the lifeguard: orange tan, zinc on the nose, mirror shades, whistle. Has never once been in the sea
  guard() { const K = kit("#d9783a", "#e8262f", "#3a1408"), H = [HAIR(0xfbe08a), HAIR(0xf0c65a)], au = GOLD(), R = mt("#e8262f", { roughness: .6, sheen: .5 });
    clump(K, 70, 9, (q, i) => { const a = PI * (.02 + .96 * q()), r = .96 + q() * .12; K.tube([[Math.cos(a) * r * .85, Math.sin(a) * r * .85, .05], [Math.cos(a) * r + .1, Math.sin(a) * r * 1.12 + .12, .12], [Math.cos(a) * r * 1.05 + .3, Math.sin(a) * r * 1.2 + .16, .1]], .15, H[i % 2], K.g, 1); });
    { const h = at(K, [0, .56, 0], [.05, 0, 0]); K.add(tor(.97, .1), two(R), [0, .02, 0], [PI / 2, 0, 0], [1, .74, 1.6], h); K.add(dome(.72, 1), two(R), [0, -.02, .74], [.18, 0, 0], [1.15, .1, .85], h); K.add(cyl(.17, .17, .04), gloss("#fff"), [0, .06, .74], [PI / 2, 0, 0], [1, 1, 1], h); for (const r of [0, PI / 2]) K.add(cyl(.035, .035, .24), gloss("#e8262f"), [0, .06, .77], [0, 0, r], [1, 1, 1], h); }
    { const m = mt("#2aa9e8", { roughness: .04, metalness: .85, clearcoat: 1 }); for (const d of [1, -1]) { K.ball([d * .28, .16, .23], .24, m, [1.1, .82, .35]); K.add(tor(.24, .03), gloss("#fff"), [d * .28, .16, .24], [0, 0, 0], [1.1, .82, 1]); K.tube([[d * .16, .24, .33], [d * .27, .28, .32]], .024, mt("#fff", { emissive: 0xffffff, emissiveIntensity: .7 })); K.tube([[d * .54, .18, .24], [d * .8, .2, .2], [d * 1, .2, .04]], .035, gloss("#fff")); } K.tube([[-.07, .2, .27], [0, .23, .29], [.07, .2, .27]], .03, gloss("#fff")); }
    nose(K, "#ffffff", -.08, .13); for (const d of [1, -1]) K.ball([d * .46, -.12, .16], .12, mt("#fffdf6"), [1.4, .32, .3]); grin(K, -.3, .36, .3, { tilt: .06 });
    { const pts = []; for (let i = 0; i <= 20; i++) { const a = PI * (1.06 + .88 * i / 20); pts.push([Math.cos(a) * 1.0, Math.sin(a) * 1.0, .2]); } K.tube(pts, .03, gloss("#ffe14a")); const w = at(K, [.05, -1.1, .26], [0, 0, .1]); K.add(cyl(.15, .15, .16), au, [0, 0, 0], [PI / 2, 0, 0], [1, 1, 1], w); K.add(cyl(.05, .06, .24), au, [.17, .09, 0], [0, 0, PI / 2], [1, 1, 1], w); }
    return K; },
  // Black Jack: the jester from the big box. Black and gold, three bells, and he knows something you do not
  jack() { const K = kit("#f6e3cf", "#17151d", "#1d0a12", "#e8b445"), B = mt("#1b1922", { roughness: .7, sheen: .8 }), G = mt("#e0a52c", { roughness: .5, sheen: .8 }), au = GOLD();
    const horn = (p, m, r) => { K.tube(p, r, m, K.g, 1); const e = p[p.length - 1]; K.ball([e[0], e[1] - .08, e[2]], .15, au); K.tube([[e[0] - .1, e[1] - .12, e[2] + .11], [e[0] + .1, e[1] - .12, e[2] + .11]], .018, K.dark); };
    K.ball([-.34, .72, -.04], .66, B, [1.05, .86, .62]); K.ball([.34, .72, -.04], .66, G, [1.05, .86, .62]);
    horn([[-.3, .8, 0], [-.72, 1.55, .02], [-1.3, 1.62, .06], [-1.56, 1.08, .1]], B, .46); horn([[.3, .8, 0], [.72, 1.55, .02], [1.3, 1.62, .06], [1.56, 1.08, .1]], G, .46); horn([[0, .95, .05], [.02, 1.6, .05], [.16, 2.0, .12], [.44, 2.06, .2]], mt("#b3202e", { roughness: .6, sheen: .8 }), .38);
    K.add(tor(.94, .1), au, [0, .5, .0], [PI / 2 - .1, 0, 0], [1, .5, 1]);
    K.eyes(.12, .27, undefined, .085); K.brows(.35, .27, .19, mt("#1b1922"), .055, -.34); nose(K, "#d92b36", -.07, .14); for (const d of [1, -1]) K.ball([d * .56, -.13, .165], .14, gloss("#e2474f"), [1, 1, .12]);
    grin(K, -.26, .46, .34, { lip: "#a81a28" });
    for (let i = 0; i < 9; i++) { const a = PI * (1.1 + .8 * i / 8); K.add(tor(.15, .07), i % 2 ? G : B, [Math.cos(a) * 1.04, Math.sin(a) * 1.02, .14], [0, 0, a], [1.2, .9, 1.4]); }
    return K; },
  // the professor: hair that has seen lightning, goggles, one eyebrow missing since Tuesday
  doc() { const K = kit("#f1c5a4", "#5a2fa8", "#22102e", "#b9f23c"), H = [HAIR(0xf6f6f4), HAIR(0xd9dde2)], L = mt("#6b3d20", { roughness: .7 }), au = mt("#c97a3a", { metalness: 1, roughness: .28 });
    clump(K, 90, 17, (q, i) => { const s = i % 2 ? 1 : -1, a = .02 + q() * 1.15, l = .42 + q() * .5, x = s * Math.cos(a), y = Math.sin(a); K.tube([[x * .85, y * .85, -.02], [x * (1 + l * .5), y * (1 + l * .55) + .05, .05 + q() * .1], [x * (1 + l) + s * .06, y * (1 + l) + (q() - .3) * .24, .06]], .13, H[i % 3 ? 0 : 1], K.g, 1); });
    { const g = at(K, [0, .62, .16], [-.12, 0, .05]); K.add(tor(.95, .07), L, [0, 0, -.14], [PI / 2, 0, 0], [1, .55, 1.3], g); for (const d of [1, -1]) { K.add(cyl(.27, .3, .2), au, [d * .32, .02, .2], [PI / 2, 0, 0], [1, 1, 1], g); K.ball([d * .32, .02, .29], .22, gloss("#a6f03a", { roughness: .05, emissive: 0x7bd01a, emissiveIntensity: .35 }), [1, 1, .3], g); K.tube([[d * .32 - .1, .08, .355], [d * .32 - .01, .14, .35]], .022, mt("#fff", { emissive: 0xffffff, emissiveIntensity: .7 }), g); } }
    for (const d of [1, -1]) { const r = d > 0 ? .1 : .07; K.ball([d * .27, .08, .18], .17, gloss("#fffdf6"), [1, 1, .3]); K.ball([d * .27, .08, .225], r, K.dark, [1, 1, .4]); K.ball([d * .27 + .03, .115, .26], r * .27, mt("#fff", { emissive: 0xffffff, emissiveIntensity: .6 })); }
    nose(K, "#e08f70", -.1, .14); cheeks(K, "#ea8066", .54, -.2, .13); grin(K, -.32, .36, .32, { tilt: -.08 }); clump(K, 40, 8, (q) => K.ball([-.62 + (q() - .5) * .34, -.36 + (q() - .5) * .3, .162], .02 + q() * .03, mt("#33272c"), [1, 1, .2]));
    bow(K, [0, -1.0, .24], .9, gloss("#a6e02c")); return K; },
  // DJ Black Jack: black and gold, big gold headphones, a lit-up visor and a chain with 21 on it
  dj() { const K = kit("#c98a5e", "#15131c", "#1c0c0a", "#f0b93c"), au = GOLD(), B = mt("#16141d", { roughness: .6, sheen: .6 }), P = mt("#ff2fa0", { emissive: 0xff1f90, emissiveIntensity: 1.1 }), C = mt("#2fe0ff", { emissive: 0x18c8ff, emissiveIntensity: 1.1 }), H = HAIR(0x1b1214);
    clump(K, 60, 23, (q) => { const a = PI * (.12 + .76 * q()), r = .92 + q() * .34; K.ball([Math.cos(a) * r * .8, Math.sin(a) * r, -.02 + q() * .16], .17 + q() * .05, H); });
    { const pts = []; for (let i = 0; i <= 30; i++) { const a = PI * i / 30; pts.push([Math.cos(a) * 1.13, .06 + Math.sin(a) * 1.32, .02]); } K.tube(pts, .1, au); }
    for (const d of [1, -1]) { K.add(cyl(.38, .38, .3), B, [d * 1.08, .04, .06], [0, 0, PI / 2]); K.add(cyl(.33, .3, .12), au, [d * 1.27, .04, .06], [0, 0, PI / 2]); K.add(tor(.3, .04), d > 0 ? P : C, [d * 1.24, .04, .06], [0, PI / 2, 0]); K.ball([d * 1.06, .04, .3], .2, au, [.8, 1.2, .6]); }
    ext(K, [[-.66, .34], [0, .42, .66, .34], [.62, .02], [.3, -.04, .0, .06], [-.3, -.04, -.62, .02], [-.66, .34]], .07, gloss("#0c0b12", { roughness: .06 }), [0, 0, .24], [0, 0, 0], K.g, [1, 1, 1], .03);
    for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1, h = [.05, .11, .16, .1, .06, .12, .17, .1, .05][i]; K.add(cyl(.024, .024, h * 2), i % 2 ? C : P, [u * .5, .19, .365]); }
    nose(K, "#b5734c", -.1, .12); grin(K, -.26, .34, .28, { tilt: .08 });
    { const pts = []; for (let i = 0; i < 19; i++) { const a = PI * (1.1 + .8 * i / 18); K.ball([Math.cos(a) * 1.02, Math.sin(a) * 1.02, .2], .075, au); } const m = at(K, [0, -1.16, .3]); K.add(cyl(.27, .27, .08), au, [0, 0, 0], [PI / 2, 0, 0], [1, 1, 1], m); K.tube([[-.15, .07, .06], [-.09, .13, .06], [-.03, .07, .06], [-.15, -.11, .06], [-.02, -.11, .06]], .026, K.dark, m); K.tube([[.06, .08, .06], [.12, .13, .06], [.12, -.11, .06]], .026, K.dark, m); }
    return K; },
};
export const DEALER_IDS = Object.keys(BUILD).map((k) => "bj-" + k);
export const bjDealer = (id) => BUILD[id.slice(3)]().g;
