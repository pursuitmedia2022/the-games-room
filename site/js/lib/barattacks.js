// Chess, Night Bar: twelve more ways to take a piece, two for each attacker (Kevin 2026-12-30: "a series of pieces attack art design so there is some variety for
// each piece", then "more artistic and abstract", then the detailed pieces, then a film of three of them: "Looks great"). A few enormous shapes on black, the real
// pieces in between, and one hit. Played by lib/barclash.js, which hands over the kit (k); art: tools/chess/bar/attacks.py; music: tools/sounds/chessjazz.py.
import { h } from "./util.js";

const px = (n) => `${n}px`, rad = Math.PI / 180, SRC = "/brand/chess/bar/", mix = (a, b, u) => a + (b - a) * u, clamp = (v) => Math.min(1, Math.max(0, v));
const steps = (from, to, every, f) => { const n = Math.round((to - from) / every), a = []; for (let i = 0; i <= n; i++) { const t = from + (to - from) * i / n; a.push([t, f(t)]); } return a; };
/** The pictures each one needs: -? = the attacker's colour, -! = the other one's. */
export const PARTS = {
  P2: ["a/bottle", "a/spray1", "a/spray2", "a/spray3"], P3: ["a/rug-?", "a/puff-c"], R2: ["a/tower-?", "a/moon"], R3: ["a/rim-?", "a/glass", "a/cube", "a/puff-c"], N2: ["a/horse-?", "a/crescent", "a/puff-c"], N3: ["a/stroke-?", "a/nose-?", "a/puff-!"],
  B2: ["a/flame", "a/pool-!"], B3: ["a/vee", "a/olive"], Q2: ["a/queen-?", "a/mist", "a/spray1", "a/spray2", "a/puff-!"], Q3: ["a/record-?", "a/puff-!"], K2: ["a/hoop-c", "a/hoop-?", "a/puff-!"], K3: ["a/drapel-?", "a/draper-?"],
};
export const TIMES = { P2: 3500, P3: 3500, R2: 3600, R3: 3600, N2: 3500, N3: 3400, B2: 3900, B3: 3500, Q2: 3600, Q3: 3900, K2: 3500, K3: 4000 };

// what the twelve share, on top of the kit
function more(k) {
  const { V, mv, put, point, hang } = k;
  const part = (n, w, tall, ax = .5, ay = .5, css) => { const e = point(hang(`a/${n}`, w, tall, ax, ay)); if (css) Object.assign(e.firstChild.style, css); return e; };
  const puff = (n, x, y, t, size, dx = 0, dy = 0, into) => mv(put(part(`puff-${n}`, size, size), into), [[0, { x, y, s: .1, o: 0, r: (t % 7) * 20 }], [t - 1, {}], [t, { o: 1 }, "cubic-bezier(.1,.8,.3,1)"], [t + 420, { s: 1, x: x + dx * .7, y: y + dy * .7 }, "ease-in"], [t + 1100, { s: 1.2, o: 0, x: x + dx, y: y + dy }]]);
  // a jet of spray that starts at t and hangs in the air
  const jet = (x, y, r, t, layers, size = 1) => layers.forEach(([n, d, s = 1]) => mv(put(part(`spray${n}`, 1000 * size, 460 * size, 0, .5)), [[0, { x, y, r, s: .06, o: 0 }], [t + d - 1, {}], [t + d, { o: 1 }, "cubic-bezier(.12,.7,.3,1)"], [t + d + 620, { s }, "linear"], [Math.max(t + d + 700, k.ms - 500), { s: s * 1.14 }], [k.ms, { s: s * 1.2, o: .2 }]]));
  // the other piece in two, cut on the slant; each half held by its own middle
  const halves = (tall) => { const w = k.wide(V, tall), c = k.cut[2], line = (u) => (c + (u - .5) * w * .36 / tall) * 100, l = line(k.turned ? 1 : 0), r = line(k.turned ? 0 : 1);
    return [c / 2, (1 + c) / 2].map((mid, i) => ({ y: -tall * (1 - mid), e: point(h("div", { class: "cl-half", style: { width: px(w), height: px(tall), left: px(-w / 2), top: px(-tall * mid), clipPath: i ? `polygon(0 ${line(0)}%, 100% ${line(1)}%, 100% 100%, 0 100%)` : `polygon(0 0, 100% 0, 100% ${line(1)}%, 0 ${line(0)}%)` } }, h("img", { src: `${SRC}${V}.webp`, alt: "", style: { width: "100%", height: "100%", left: 0, top: 0, ...(l === r ? {} : k.turned ? { transform: "scaleX(-1)" } : {}) } }))) })); };
  // the other piece as a wall of little tiles; x and y from the middle of its foot, u and v from 0 to 1
  const tiles = (tall, nx, ny) => { const w = k.wide(V, tall), a = w / nx, b = tall / ny, all = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = k.turned ? nx - 1 - i : i; all.push({ i, j, u: (i + .5) / nx, v: (j + .5) / ny, x: (i + .5) * a - w / 2, y: (j + .5) * b - tall, e: point(h("i", { style: { width: px(a + .6), height: px(b + .6), left: px(-a / 2), top: px(-b / 2), background: `url(${SRC}${V}.webp) ${px(-q * a)} ${px(-j * b)} / ${px(w)} ${px(tall)} no-repeat`, ...(k.turned ? { transform: "scaleX(-1)" } : {}) } })) }); } return all; };
  // a flash along a line
  const slash = (x, y, r, t) => mv(put(point(h("i", { class: "cl-stroke" }))), [[0, { x, y, r, sx: 0 }], [t - 40, {}, "ease-out"], [t + 60, { sx: 1.2 }], [t + 130, {}], [t + 330, { sy: .1, o: 0 }]]);
  const light = (x, y, w, tall, cls = "") => put(point(h("i", { class: `cl-glow ${cls}`, style: { width: px(w), height: px(tall), left: px(-w / 2), top: px(-tall / 2) } })));
  return { part, puff, jet, halves, tiles, slash, light };
}

export const ATTACKS = {
  P2(k) { // The Cork: guess what is in the neck of the bottle
    const { A, V, mv, put, at } = k, m = more(k), pop = 950, t = 1170, vt = k.tall * 1.12, x = 1130, y = 790, top = m.halves(vt)[0], cy = y + top.y / 2 - vt * .24, ang = Math.atan2(cy - 676, x - 500), r = ang / rad;
    m.jet(500, 676, r, pop, [[1, 0], [2, 60], [3, 120, .95], [1, 330, 1.1], [2, 480, 1.05], [1, 760, .95], [2, 900, .9]], 1.12);
    mv(put(k.man(V, vt)), [[0, { x, y }], ...k.tremble(x, y, 420, t), [t, { x, r: 0 }], [t + 90, {}], [t + 91, { o: 0 }]], "linear");
    const [a, b] = m.halves(vt), go = "cubic-bezier(.1,.75,.3,1)";
    mv(put(b.e), [...at(t + 90, { x, y: y + b.y }, {}).slice(0, 2), [t + 90, { o: 1 }, go], [t + 900, { x: x - 60, y: y + b.y - 35, r: 17 }, "linear"], [k.ms, { x: x - 85, y: y + b.y - 15, r: 25 }]]);
    mv(put(a.e), [...at(t + 90, { x, y: y + a.y }, {}).slice(0, 2), [t + 90, { o: 1 }, go], [t + 900, { x: x - 270, y: Math.max(150, y + a.y - 150), r: -46 }, "linear"], [k.ms, { x: x - 330, y: Math.max(140, y + a.y - 165), r: -62 }]]);
    const dx = Math.cos(ang), dy = Math.sin(ang), fly = [[0, { x: 440, y: 676 - 60 * dy, r: 42, s: .56 }], [pop, {}, "linear"], [t, { x: x - 60 * dx, y: cy - 60 * dy, s: .62 }], [t + 90, {}, go], [t + 900, { x: 1345, y: 215, r: 62, s: 1 }, "linear"], [k.ms, { x: 1378, y: 198, r: 72, s: 1.05 }]];
    [60, 30].forEach((d, i) => { const e = k.loose(A, 330), g = put(k.point(e)); mv(e, fly.map(([q, f, z], n) => [n > 0 && n < 3 ? q + d : q, f, z])); mv(g, [[0, { o: 0 }], [pop + 20, {}], [pop + 50, { o: .2 + i * .15 }], [t, {}], [t + 60, { o: 0 }]], "linear"); });
    mv(put(k.loose(A, 330)), fly);
    const shiver = Array.from({ length: 10 }, (_, i) => [450 + i * 50, { x: (i % 2 ? 1 : -1) * (1 + i), y: 902 + (i % 3) * i * .5 }]);
    mv(put(m.part("bottle", 552, 355, 0, 1)), [[0, { x: -470, y: 1180 }, "cubic-bezier(.2,1.3,.4,1)"], [430, { x: 0, y: 902 }], ...shiver, [pop, { x: 0, y: 902 }, "ease-out"], [pop + 60, { x: -52, y: 930 }, "ease-out"], [pop + 420, { x: 0, y: 902 }]]);
    m.slash(x, cy, r, t); k.rays(x - 20, cy, t); k.burst(x, cy, t, 18, k.bits, 460, 240); k.shake([[pop, 9], [t, 24]], 1.06); k.say(["jz-p2", 0]); return t;
  },
  P3(k) { // Pulling the Rug: a very small pawn has the end of it
    const { A, V, mv, put } = k, m = more(k), yank = 860, x = 1090, hit = 1300, N = 26, w = 1760 / N, base = 640, vt = k.tall * .95, land = 2780;
    // where the rug is: a bump runs along it, and it stays in the air as one long wave
    const bump = (q) => (Math.abs(q) < 1 ? (1 + Math.cos(q * Math.PI)) / 2 : 0);
    const Y = (X, T) => { const run = clamp((T - yank) / 900), z = X - 120 - 2.25 * Math.max(0, T - yank), after = clamp((T - hit + 100) / 800), e = after * after * (3 - 2 * after), up = clamp((T - 500) / 220) * (T < yank ? 1 : Math.max(0, 1 - (T - yank) / 160)); return base - bump(z / 330) * 250 * (run > 0 && run < 1 ? Math.min(1, run * 8) : 0) - e * (95 * Math.sin((X - 470 - (T - hit) * .05) / 1500 * 2 * Math.PI) * -1 + 10) - up * 70 * Math.max(0, 1 - X / 420); };
    for (let i = 0; i < N; i++) { const X = -80 + i * w, e = put(h("i", { class: "cl-strip", style: { width: px(w + 1), height: "330px", backgroundImage: `url(${SRC}a/rug-${A[0]}.webp)`, backgroundPosition: `${-(i * w) % 1200}px 0` } }));
      k.todo.push([e, steps(0, k.ms, 50, (T) => { const a = Y(X, T), b = Y(X + w, T); return `translate(${X}px, ${a.toFixed(1)}px) skewY(${(Math.atan((b - a) / w) / rad).toFixed(2)}deg)`; }).map(([T, transform]) => ({ offset: Math.min(1, T / k.ms), transform }))]); }
    const X0 = 165, tilt = (T) => Math.atan((Y(X0 + 50, T) - Y(X0 - 50, T)) / 100) / rad;
    mv(put(k.man(A, 235)), steps(0, k.ms, 50, (T) => ({ x: X0 + (T < 380 ? -330 * (1 - T / 380) : 0) - (T > yank - 60 && T < yank + 300 ? 45 * Math.sin((T - yank + 60) / 360 * Math.PI) : 0), y: Y(X0, T) + 10 - (T < 380 ? 60 * Math.abs(Math.sin(T / 380 * Math.PI * 2)) : 0), r: tilt(T) - (T > yank - 60 && T < yank + 300 ? 16 : 0) })), "linear");
    const y0 = base - vt / 2, up = Math.max(vt * .42, 215), head = 45;
    mv(put(k.man(V, vt)), [[0, { x, y: base + 8 }], ...steps(yank + 150, hit, 40, (T) => ({ x, y: Y(x, T) + 8, r: Math.atan((Y(x + 60, T) - Y(x - 60, T)) / 120) / rad * .5 })), [hit + 1, { o: 0 }]], "linear");
    mv(put(k.loose(V, vt)), [[0, { x, y: Y(x, hit) - vt / 2, o: 0, r: 0 }], [hit, {}], [hit + 1, { o: 1 }, "cubic-bezier(.1,.7,.4,1)"], [hit + 560, { x: x + 60, y: up, r: 205 }, "linear"], [land - 330, { x: x + 95, y: up + 14, r: 246 }, "cubic-bezier(.6,0,1,.7)"], [land, { x: x + 110, y: Y(x + 110, land) - vt / 2 + head, r: 540 - 14 }, "ease-out"], [land + 130, { y: Y(x + 110, land) - vt / 2 + 14, r: 540 + 9 }, "ease-in"], [land + 260, { y: Y(x + 110, land) - vt / 2 + head, r: 540 + 3 }]]);
    m.puff("c", x, base - 60, hit - 20, 520, 0, -60); m.puff("c", x + 110, base - 60, land, 420); k.burst(x + 110, base - 70, land, 10, k.bits, 260, 160, true);
    k.shake([[hit, 14], [land, 12]], 1.05); k.say(["jz-p3", 0]); return hit;
  },
  R2(k) { // Going Up: the rook was a skyscraper all along
    const { A, V, mv, put } = k, m = more(k), go = 420, t = 1330, vt = k.tall * .56, off = 170, deep = 660;
    mv(put(m.part("moon", 880, 880)), [[0, { x: 1130, y: -520 }], [go, {}, "cubic-bezier(.55,0,.25,1)"], [t, { x: 1105, y: 90 }, "linear"], [k.ms, { y: 112 }]]);
    for (let i = 0; i < 9; i++) { const e = put(k.point(h("i", { class: "cl-streak" }))), X = [90, 240, 420, 560, 1190, 1310, 1420, 1500, 700][i], s = go + 60 + (i * 5 % 9) * 70; mv(e, [[0, { x: X, y: -400, o: 0 }], [s, { o: .55 }, "linear"], [s + 300, { y: 1000 }], [s + 301, { o: 0 }]]); }
    const X = 992, Y = 158, edge = 1112, ey = Y + off + 46, lift = "cubic-bezier(.55,0,.25,1)", fall = t + 900;
    mv(put(k.point(k.hang(V, k.wide(V, vt), vt, .5, 1, k.turned ? { transform: "scaleX(-1)" } : {}))), [[0, { x: X, y: Y + deep, r: 9 }], [go, {}, lift], [t, { y: Y + off }, "ease-out"], [t + 170, { x: X + 50, y: Y + off - 105, r: 2 }, "ease-in"], [t + 340, { x: edge, y: ey, r: 14 }], [t + 460, { r: -4 }], [t + 600, { r: 20 }], [t + 740, { r: 6 }], [fall, { r: 32, x: edge + 8 }, "cubic-bezier(.5,0,.9,.6)"], [fall + 420, { x: edge + 150, y: ey + 170, r: 130, s: .86 }, "linear"], [fall + 900, { x: edge + 240, y: 1040, r: 330, s: .5 }]]);
    mv(put(m.part(`tower-${A[0]}`, 1606, 896, 0, 0)), [[0, { x: -3, y: deep }], [go, {}, lift], [t, { y: off }, "ease-out"], [t + 80, { y: off - 16 }], [t + 220, { y: off + 5 }], [t + 330, { y: off }], [k.ms, { y: off - 8 }]]);
    k.burst(X + 20, Y + off, t, 12, "wet", 300, 260, true); k.burst(edge + 215, 800, fall + 760, 12, k.bits, 240, 200, true); k.shake([[t, 16], [fall + 780, 9]], 1.05); k.say(["jz-r2", 0]); return t;
  },
  R3(k) { // On the Rocks: straight down into the glass, whose rim is the rook
    const { A, V, mv, put } = k, m = more(k), x = 800, y = 452, wet = 1020, t = 1420, vt = Math.min(390, k.tall * .9);
    const come = { s: 2.4, o: 0 }, seat = [[430, { s: 1, o: 1 }]];
    mv(put(m.part(`rim-${A[0]}`, 1412, 1412)), [[0, { x, y, r: -150, ...come }, "cubic-bezier(.1,.7,.3,1)"], [560, { s: 1, o: 1, r: -14 }], [t, { r: -4 }, "cubic-bezier(.1,.8,.3,1)"], [t + 200, { r: 12 }], [2240, { r: 15 }, "cubic-bezier(.1,.8,.3,1)"], [2440, { r: 2 }], [k.ms, { r: -2 }]]);
    mv(put(m.part("glass", 1606, 896, 507 / 1014, 300 / 566)), [[0, { x, y, ...come }, "cubic-bezier(.1,.7,.3,1)"], ...seat]);
    [[0, .95], [150, .8], [330, .62]].forEach(([d, s]) => mv(put(k.point(h("i", { class: "cl-ring" }))), [[0, { x, y, s: .1, o: 0 }], [wet + d - 1, {}], [wet + d, { o: .9 }, "ease-out"], [wet + d + 700, { s, o: 0 }]]));
    m.puff("c", x, y, wet, 900); k.burst(x, y, wet, 14, "wet", 520, 60);
    const it = k.loose(V, vt); mv(it, [[0, { s: 3.4, o: 0, r: -160 }], [620, {}], [680, { o: 1 }, "cubic-bezier(.5,0,.9,.7)"], [wet, { s: .82, r: 40 }, "ease-out"], [wet + 180, { s: 1.06, r: 30 }], [t, { s: 1, r: 14 }], [t + 1, {}]]);
    const ice = m.part("cube", 700, 678, .5, .5); mv(ice, [[0, { s: 1.9, r: -40, o: 0 }], [t - 170, {}, "cubic-bezier(.6,0,1,.8)"], [t, { s: 1, r: 0, o: 1 }], [t + 80, { s: 1.05 }], [t + 200, { s: 1 }]]);
    mv(put(k.point(it, ice)), [[0, { x, y }], [t, {}, "ease-out"], [t + 420, { x: x - 58, y: y + 24, r: -13 }, "ease-in-out"], [2240, { x: x + 62, y: y - 16, r: 11 }, "ease-out"], [2560, { x: x + 26, y: y + 6, r: 3 }, "ease-in-out"], [k.ms, { x: x - 6, y: y - 4, r: -4 }]]);
    m.puff("c", x, y, t, 760); m.puff("c", x + 330, y - 80, 2240, 260, 60, -20); k.shake([[wet, 9], [t, 20], [2240, 10]], 1.05); k.say(["jz-r3", 0]); return t;
  },
  N2(k) { // Kicked to the Moon
    const { A, V, mv, put } = k, m = more(k), t = 960, land = 1800, vt = k.tall * .94, x = 930, y = 780, lx = 1378, ly = 372;
    mv(put(m.part("crescent", 890, 890)), [[0, { x: 1075, y: 430, r: 5, o: 0, s: .94 }], [380, { o: 1, s: 1, r: 0 }], [land, {}, "ease-out"], [land + 90, { x: 1099, r: 5 }], [land + 330, { x: 1068, r: -2.5 }], [land + 600, { x: 1079, r: 1 }], [land + 900, { x: 1075, r: 0 }]]);
    mv(put(k.man(V, vt)), [[0, { x, y }], ...k.tremble(x, y, 420, t), [t, { x, r: 0 }], [t + 1, { o: 0 }]], "linear");
    const y0 = y - vt / 2, s1 = Math.min(.62, 210 / vt), path = steps(t, land, 50, (T) => { const u = (T - t) / (land - t), v = 1 - (1 - u) ** 1.35; return { x: mix(x, lx, v), y: mix(y0, ly, v) - 4 * 300 * v * (1 - v), r: 640 * v, s: mix(1, s1, v), o: 1 }; });
    mv(put(k.loose(V, vt)), [[0, { x, y: y0, o: 0 }], [t - 1, {}], ...path, [land + 90, { x: lx + 26, r: 652 }], [land + 330, { x: lx - 6, r: 632 }], [land + 600, { x: lx + 4, r: 644 }], [land + 900, { x: lx, r: 640 }]], "linear");
    m.puff("c", lx, ly, land, 420, -60, 0); k.burst(lx - 20, ly, land, 10, "wet", 260, 140);
    mv(put(m.part(`horse-${A[0]}`, 1048, 899, .2, 1)), [[0, { x: -720, y: 1100, r: -20 }, "cubic-bezier(.2,.7,.3,1)"], [470, { x: -40, y: 1020, r: -8 }, "ease-in-out"], [t - 150, { x: -170, y: 1080, r: -14 }, "cubic-bezier(.7,0,1,.8)"], [t, { x: 268, y: 912, r: 5 }, "cubic-bezier(.1,.8,.3,1)"], [t + 220, { x: 300, r: 13 }, "ease-in-out"], [t + 760, { x: 212, r: 0 }], [k.ms, { x: 206, r: -2 }]]);
    k.rays(x - 40, y - vt * .62, t); k.burst(x - 30, y - vt * .6, t, 14, k.bits, 400, 260); k.shake([[t, 22], [land, 10]], 1.05); k.say(["jz-n2", 0]); return t;
  },
  N3(k) { // Painted Out: one stroke of the brush, and the brush is a horse
    const { A, V, mv, put } = k, m = more(k), from = 640, to = 1240, t = 930, vt = Math.min(560, k.tall * 1.24), x = 800, y = 788, gone = 2050, W = 1111, H = 899, ease = "cubic-bezier(.45,0,.2,1)";
    const run = (T) => [[0, { x: T(-760) }], [from, {}, ease], [to, { x: T(0) }]];
    mv(put(k.man(V, vt)), [[0, { x, y }], ...k.tremble(x, y, 330, t), [t, { x, r: 0 }, "ease-out"], [t + 110, { x: x + 26, r: 5 }], [t + 420, { x, r: 0 }], [gone, {}, "ease-in"], [gone + 420, { y: y + 26, o: 0 }]], "ease-in-out");
    [[-.86, 0], [-.7, 60], [-.18, 40], [-.05, 0]].forEach(([v, d]) => m.puff(V[0], x + d - 30, y + v * vt, gone + 60 + d, 380, 110, -30));
    const wipe = h("div", { class: "cl-wipe", style: { width: px(W), height: px(H) } }), inner = h("img", { src: `${SRC}a/stroke-${A[0]}.webp`, alt: "", style: { width: px(W), height: px(H) } }); wipe.append(inner); put(wipe);
    mv(wipe, run((d) => d - (d ? 860 : 0))); mv(inner, run((d) => (d ? 860 - d : 0)));
    [[330, .3, 1500, 150], [470, 0, 1400, 210], [610, .2, 1650, 120], [965, .4, 1480, 175]].forEach(([X, , T, len]) => mv(put(k.point(h("i", { class: `cl-drip ${A[0] === "w" ? "red" : "teal"}`, style: { height: px(len) } }))), [[0, { x: X, y: 632, sy: .05, o: 0 }], [T, { o: 1 }, "ease-in"], [T + 1500, { sy: 1 }]]));
    mv(put(m.part(`nose-${A[0]}`, 498, H, 0, 0)), [[0, { x: W - 1.5 - 1620, y: 0 }], [from, {}, ease], [to, { x: W - 1.5 }], [to + 1, {}]]);
    k.burst(x, 420, t, 22, A[0] === "w" ? "red" : "teal", 520, 300); k.burst(1500, 360, to - 40, 8, A[0] === "w" ? "red" : "teal", 260, 260); k.shake([[t, 13]], 1.04); k.say(["jz-n3", 0]); return t;
  },
  B2(k) { // The Candle
    const { A, V, mv, put } = k, m = more(k), t = 900, a = 540, x = 410, y = 792, X = 1130, vt = k.tall * 1.1, melt = 1350, end = 3150, tip = y - a;
    const glow = m.light(x, tip - 60, 1150, 1000, "fire"); mv(glow, [[0, { x, y: tip - 90, o: 0, s: .3 }], [t, {}, "ease-out"], [t + 130, { o: 1, s: 1.12 }], ...Array.from({ length: 14 }, (_, i) => [t + 300 + i * 180, { s: i % 2 ? 1.06 : .97, o: i % 3 ? .92 : .8 }])]);
    mv(put(m.part(`pool-${V[0]}`, 860, 143, .5, .52)), [[0, { x: X, y: y + 2, s: .1, o: 0 }], [melt + 80, {}], [melt + 180, { o: 1, s: .28 }], [end, { s: 1 }], [k.ms, { s: 1.04 }]], "ease-out");
    const lean = mv(put(k.man(V, vt)), [[0, { x: X, y }], ...k.tremble(X, y, t + 60, melt), [melt, { x: X, r: 0 }, "ease-in"], [mix(melt, end, .5), { sy: .66, sx: 1.07, r: 3 }, "linear"], [end, { sy: .26, sx: 1.3, r: -2 }, "ease-out"], [k.ms, { sy: .23, sx: 1.34 }]]); void lean;
    const w = k.foot(V, vt); [[-.3, .55, 0], [.26, .62, 160], [-.05, .42, 330], [.4, .3, 520], [-.42, .28, 640]].forEach(([u, v, d], i) => mv(put(k.point(h("i", { class: `cl-drip ${k.bits}`, style: { height: px(70 + i * 9) } }))), [[0, { x: X + u * w, y: y - vt * v, sy: .1, o: 0 }], [melt + d, { o: 1 }, "ease-in"], [melt + d + 520, { sy: 1, y: y - vt * v * .8 }], [melt + d + 1050, { y: y - 58 }], [melt + d + 1180, { y: y - 20, sy: .3, o: 0 }]]));
    const flame = m.part("flame", 176, 307, .42, .9), bishop = k.man(A, a), both = k.point(flame, bishop); flame.style.zIndex = 0;
    mv(flame, [[0, { y: -a + 62, s: 0, o: 0 }], [t - 10, {}], [t, { o: 1 }, "cubic-bezier(.2,1.6,.4,1)"], [t + 170, { s: 1.15 }], ...Array.from({ length: 26 }, (_, i) => [t + 260 + i * 100, { s: 1, sx: [1, .9, 1.06, .95][i % 4], sy: [1, 1.09, .95, 1.05, .98][i % 5], r: [0, 5, -3, 7, 2, -5, 4][i % 7] }])]);
    mv(put(both), [[0, { x: -190, y }, "ease-out"], [150, { x: -40, y: y - 80, r: 5 }, "ease-in"], [300, { x: 130, y, r: 0 }, "ease-out"], [450, { x: 290, y: y - 70, r: 5 }, "ease-in"], [600, { x, y, r: 0 }], [t - 60, { r: -7 }], [t + 40, { r: 0 }], [melt - 60, {}], [melt + 280, { r: 9 }], [end, { r: 10 }], [end + 260, { r: 0 }]]);
    k.burst(x + 10, tip - 40, t, 14, "wet", 300, 160); k.shake([[t, 7]], 1.03); k.say(["jz-b2", 0]); return t;
  },
  B3(k) { // On a Stick: the bishop is the end of it
    const { A, V, mv, put, point } = k, m = more(k), t = 950, r = -23.3, at = -190, gx = 740, gy = 372, vt = Math.min(430, k.tall * .92), X = gx + at * Math.cos(r * rad), Yc = gy + at * Math.sin(r * rad), cx = 800;
    mv(put(m.part("vee", 1606, 904, .5, 0)), [[0, { x: cx, y: 46, o: 0 }], [300, { o: 1, y: 0 }], [t, {}], [t + 60, { y: 8 }], [t + 240, { y: 0 }]]);
    mv(put(k.man(V, vt)), [[0, { x: X, y: Yc + vt / 2 }], ...k.tremble(X, Yc + vt / 2, 400, t), [t, { x: X, r: 0 }], [t + 1, { o: 0 }]], "linear");
    const stick = point(h("i", { class: "cl-stick" })), him = k.loose(V, vt), olive = m.part("olive", 250, 259), bishop = k.loose(A, 400);
    mv(him, [[0, { x: at, r: -r, o: 0 }], [t - 1, {}], [t, { o: 1 }, "ease-out"], [t + 120, { r: -r - 24, x: at - 26 }], [t + 420, { r: -r + 6 }], [t + 800, { r: -r - 8 }], [t + 1200, { r: -r }]]);
    mv(olive, [[0, { x: 110, r: 60 }], [t, { x: 160 }, "ease-out"], [t + 130, { x: 92, r: 0 }], [t + 420, { x: 108, r: 24 }]]); mv(bishop, [[0, { x: 410, r: 66 }], [t, {}, "ease-out"], [t + 140, { x: 372, r: 76 }], [t + 420, { x: 384, r: 66 }]]);
    const d = (n) => ({ x: gx + n * Math.cos(r * rad), y: gy + n * Math.sin(r * rad) });
    mv(put(point(stick, him, olive, bishop)), [[0, { ...d(1500), r }], [300, {}, "ease-out"], [660, { ...d(760) }, "ease-in-out"], [t - 150, { ...d(860) }, "cubic-bezier(.7,0,1,.8)"], [t, { ...d(0) }, "cubic-bezier(.1,.8,.3,1)"], [t + 150, { ...d(-75) }, "ease-in-out"], [t + 480, { ...d(0), r: r + 5 }], [t + 950, { r: r - 4 }], [t + 1450, { r: r + 2 }], [k.ms, { r }]]);
    m.slash(X, Yc, r, t); k.rays(X, Yc, t); k.burst(X, Yc, t, 16, k.bits, 400, 300); k.burst(800, 840, t + 120, 12, "wet", 380, 260, true); k.shake([[t, 20]], 1.05); k.say(["jz-b3", 0]); return t;
  },
  Q2(k) { // Perfume: one press, and there is nothing left of them but the scent
    const { A, V, mv, put } = k, m = more(k), t = 900, again = 1420, x = 1120, y = 770, vt = k.tall * 1.05, ax = 390 / 1600, ay = 199 / 900, NX = 7, NY = 9;
    mv(put(m.part("mist", 1606, 903, ax, ay)), [[0, { x: 390, y: 205, s: .04, o: 0 }], [t - 1, {}], [t, { o: 1 }, "cubic-bezier(.1,.8,.3,1)"], [t + 300, { s: 1 }], [again - 20, { o: .62 }], [again + 60, { o: 1, s: 1.03 }], [k.ms, { o: .5, s: 1.08 }]]);
    mv(put(k.man(V, vt)), [[0, { x, y }], [t + 90, {}, "ease-out"], [t + 220, { x: x + 34, r: 7 }], [t + 380, { x: x + 10, r: 0 }], [t + 381, { o: 0 }]]);
    m.tiles(vt, NX, NY).forEach((p) => { const T = t + 420 + (1 - p.u) * 900 + ((p.i * 7 + p.j * 5) % 9) * 45, dx = 230 + ((p.i * 3 + p.j * 11) % 8) * 40, dy = -90 + ((p.i * 5 + p.j * 7) % 9) * 30; mv(put(p.e), [[0, { x: x + 10 + p.x, y: y + p.y, o: 0 }], [t + 379, {}], [t + 380, { o: 1 }], [T, {}, "ease-in"], [T + 760, { x: x + 10 + p.x + dx, y: y + p.y + dy, r: 200 + dy, s: .3 }], [T + 860, { o: 0 }]]); });
    [[.75, 520], [.5, 820], [.3, 1120]].forEach(([v, d], i) => m.puff(V[0], x + 60 - i * 40, y - vt * v, t + d, 520, 260, -40));
    m.jet(390, 205, 13, t, [[1, 0, 1.1], [2, 70, 1.05]], 1.15); m.jet(390, 205, 15, again, [[2, 0, 1.15], [1, 90, 1.1]], 1.15);
    const squeeze = (T) => [[T - 130, {}, "ease-in"], [T, { sy: .95, sx: 1.03 }, "ease-out"], [T + 170, { sy: 1.015, sx: 1 }], [T + 300, { sy: 1 }]];
    mv(put(m.part(`queen-${A[0]}`, 496, 900, 0, 1)), [[0, { x: -520, y: 902 }, "cubic-bezier(.2,1.2,.4,1)"], [470, { x: 0 }], ...squeeze(t), ...squeeze(again)]);
    k.shake([[t, 6], [again, 5]], 1.03); k.say(["jz-q2", 0]); return t;
  },
  Q3(k) { // Spun Off: everybody can dance until the queen turns the speed up
    const { A, V, mv, put, point } = k, m = more(k), t = 2020, x = 660, y = 535, R = 880, flat = .8, go = 300, turns = 3 * 2 * Math.PI, spin = (T) => (T < go ? 0 : T < t ? turns * ((T - go) / (t - go)) ** 2.6 : turns + (1 - Math.exp(-(T - t) / 900)) * 17), end = .62;
    const disc = m.part(`record-${A[0]}`, R * 2, R * 2); k.todo.push([disc.firstChild, steps(0, k.ms, 40, (T) => `rotate(${(-spin(T) / rad).toFixed(1)}deg)`).map(([T, transform]) => ({ offset: Math.min(1, T / k.ms), transform }))]);
    mv(put(point(disc, h("i", { class: "cl-vinyl", style: { width: px(R * 1.96), height: px(R * 1.96), left: px(-R * .98), top: px(-R * .98) } }))), [[0, { x, y, sy: flat, s: 1.08 }], [1200, { s: 1 }]]);
    const tall = k.tall * .8, orbit = (T) => { const a = end + turns - spin(Math.min(T, t)), fast = clamp((T - 900) / (t - 900)); return { a, back: Math.sin(a) < 0, k: { x: x + Math.cos(a) * R * .46, y: y + Math.sin(a) * R * .46 * flat + 20, r: Math.cos(a) * fast * 30, s: mix(.86, 1.12, (Math.sin(a) + 1) / 2) } }; };
    const ride = (back) => { const e = put(k.man(V, tall)); mv(e, steps(0, k.ms, 30, (T) => { const o = orbit(T); return { ...o.k, o: T < t && o.back === back ? 1 : 0 }; }), "linear"); return e; };
    ride(true); mv(put(k.man(A, 430)), [[0, { x, y: y + 30 }], ...Array.from({ length: 6 }, (_, i) => [900 + i * 180, { r: i % 2 ? 2.4 : -2.4 }]), [t, { r: 0 }], [t + 90, { sy: .93, sx: 1.05 }], [t + 220, { sy: 1.04, sx: .97 }], [t + 340, { sy: 1, sx: 1 }]]); ride(false);
    const o = orbit(t).k, y0 = o.y - tall / 2, s0 = o.s; [0, 70, 150, 250].forEach((d, i) => m.puff(V[0], mix(o.x, 1335, i * .2), mix(y0, 330, i * .2), t + d, 420 - i * 30, 60, 60));
    mv(put(k.loose(V, tall)), [[0, { x: o.x, y: y0, o: 0, s: s0, r: o.r }], [t - 1, {}], [t, { o: 1 }, "cubic-bezier(.1,.7,.3,1)"], [t + 1050, { x: 1345, y: 335, r: 395, s: Math.min(1.5, 470 / tall) }, "linear"], [k.ms, { x: 1372, y: 318, r: 408 }]]);
    k.rays(o.x, y0, t); k.shake([[t, 16]], 1.04); k.say(["jz-q3", 0]); return t;
  },
  K2(k) { // Bottoms Up: two glasses meet, and somebody is standing in between
    const { A, V, mv, put } = k, m = more(k), t = 900, again = 1240, drop = 1560, x = 800, y = 566, R = 452, gap = 282, vt = Math.min(350, k.tall * .78), foot = y + vt / 2 + 10, top = y - Math.sqrt(R * R - gap * gap) + 6;
    mv(put(k.man(V, vt)), [[0, { x, y: foot }], ...k.tremble(x, foot, 330, t), [t, { x, r: 0 }, "ease-out"], [t + 60, { sx: .8, sy: 1.1 }], [t + 200, { sx: 1, sy: 1 }], ...k.tremble(x, foot, t + 210, drop), [drop, { x, r: 0 }], [drop + 1, { o: 0 }]], "linear");
    m.tiles(vt, 6, 8).forEach((p) => { const T = drop + (1 - p.v) * 620 + ((p.i * 5 + p.j * 3) % 5) * 40, side = (p.u - .5) * 190 + ((p.i * 7 + p.j) % 5 - 2) * 16; mv(put(p.e), [[0, { x: x + p.x, y: foot + p.y, o: 0 }], [drop - 1, {}], [drop, { o: 1 }], [T, {}, "cubic-bezier(.5,0,1,.7)"], [T + 520, { x: x + p.x + side, y: 960 + p.j * 8, r: (p.i % 2 ? 1 : -1) * 260 }]]); });
    const swing = (sgn, n) => mv(put(m.part(`hoop-${n}`, R * 2, R * 2)), [[0, { x: x + sgn * 1250, y: y - 130, r: sgn * -26 }], [240, {}, "cubic-bezier(.6,0,1,.8)"], [t, { x: x + sgn * gap, y, r: 0 }, "ease-out"], [t + 170, { x: x + sgn * (gap + 95), r: sgn * 7 }, "ease-in"], [again, { x: x + sgn * gap, r: 0 }, "ease-out"], [again + 110, { x: x + sgn * (gap + 16) }], [again + 230, { x: x + sgn * gap }], [drop, {}], [drop + 60, { y: y + 14 }], [drop + 220, { y }]]);
    swing(-1, "c"); swing(1, A[0]);
    mv(put(k.point(k.hang(A, k.wide(A, 205), 205, .498, 1))), [[0, { x, y: -30 }], [drop - 260, {}, "cubic-bezier(.6,0,1,.7)"], [drop, { y: top + 10 }, "ease-out"], [drop + 60, { sy: .84, sx: 1.1 }], [drop + 190, { sy: 1.04, sx: .97 }], [drop + 300, { sy: 1, sx: 1 }], [2500, {}], [2650, { r: -9 }], [2850, { r: 7 }], [3050, { r: 0 }]]);
    [t, again].forEach((T, i) => { k.burst(x, top + 40, T, 9 - i * 2, "wet", 330, 300); m.puff(V[0], x, foot - 60, drop + 160 + i * 260, 420, 0, 120); }); k.rays(x, top + 20, drop); k.shake([[t, 13], [again, 8], [drop, 18]], 1.05); k.say(["jz-k2", 0]); return drop;
  },
  K3(k) { // Final Curtain
    const { A, V, mv, put } = k, m = more(k), shut = 1420, t = 2000, close = 3020, vt = k.tall * .84, f = k.foot(V, vt) / 2, x = 500, y = 768, over = t + 130, back = { x: 806, y: 545 };
    const beam = put(h("i", { class: "cl-beam" })); mv(beam, [[0, { o: 0 }], [220, { o: 1 }], [700, {}], [1300, { o: 0 }]]);
    mv(m.light(0, 0, 1500, 300, "cool"), [[0, { x: 560, y: 748, o: 0 }], [220, { o: 1 }], [t + 100, {}], [t + 600, { x: 700 }], [k.ms, { s: .74 }]]);
    mv(m.light(0, 0, 1040, 1040), [[0, { x: back.x, y: 300, o: 0, s: .5 }], [950, {}, "ease-out"], [shut + 60, { o: .9, s: 1 }], [t - 20, {}], [t + 60, { o: 1, s: 1.2 }], [t + 500, { o: .9, s: 1 }], [close, {}], [close + 340, { o: 0 }]]);
    mv(put(k.man(A, 475)), [[0, { x: back.x, y: back.y, o: 0 }], [950, {}], [1150, { o: 1 }], [1660, {}, "ease-out"], [1840, { y: back.y - 42 }, "ease-in"], [t, { y: back.y }, "ease-out"], [t + 60, { sy: .88, sx: 1.08 }], [t + 200, { sy: 1.03, sx: .98 }], [t + 320, { sy: 1, sx: 1 }], [close + 340, {}], [close + 341, { o: 0 }]]);
    // the folds: upright strips that swing in from the outside, the inner ones last to settle
    const N = 8, w = 836, tall = 754; for (const sgn of [-1, 1]) for (let i = 0; i < N; i++) { const a = w / N, inner = sgn < 0 ? i / (N - 1) : 1 - i / (N - 1), left = (sgn < 0 ? 728 - w : 882) + i * a, e = put(h("i", { class: "cl-strip", style: { width: px(a + 14), height: px(tall), backgroundImage: `url(${SRC}a/drape${sgn < 0 ? "l" : "r"}-${A[0]}.webp)`, backgroundRepeat: "no-repeat", backgroundSize: `${w}px ${tall}px`, backgroundPosition: `${-i * a}px 0` } }));
      const at = (T) => { const u = clamp((T - 330) / (shut - 330)), c = 1 - (1 - u) ** 2.6, z = clamp((T - close) / 340), s = z * z * (3 - 2 * z), wave = (1 - c) * 46 + (T > shut ? 20 * Math.exp(-(T - shut) / 320) : 0) + (T > close ? 14 * Math.sin(clamp((T - close) / 620) * Math.PI) : 0) + 3; const q = Math.sin(inner * 7 - T / 150) * wave * (.35 + .65 * inner); return `translate(${(left + sgn * (1 - c) * 1030 - sgn * s * 118 + q * .35).toFixed(1)}px, ${(-24 + Math.cos(inner * 7 - T / 150) * wave * .16).toFixed(1)}px) skewX(${(q * -.055 + sgn * (1 - c) * 4).toFixed(2)}deg)`; };
      k.todo.push([e, steps(0, k.ms, 50, at).map(([T, transform]) => ({ offset: Math.min(1, T / k.ms), transform }))]); }
    // the other piece, alone out front, goes over on its side
    const it = k.point(k.hang(V, k.wide(V, vt), vt, .5 + f / k.wide(V, vt), 1, k.turned ? { transform: "scaleX(-1)" } : {})); mv(m.light(0, 0, 300, 60, "dark"), [[0, { x, y: y - 2, o: 0 }], [200, { o: 1 }], [over, {}, "ease-in"], [over + 330, { x: x + f + vt / 2, sx: 1.7 }]]);
    mv(put(it), [[0, { x: x + f, y, o: 0 }], [200, { o: 1 }], ...k.tremble(x + f, y, shut + 40, t), [over, { x: x + f, r: -5 }, "cubic-bezier(.6,0,1,.6)"], [over + 340, { r: 90 }, "ease-out"], [over + 440, { r: 81 }, "ease-in"], [over + 540, { r: 90 }, "ease-out"], [over + 600, { r: 87 }, "ease-in"], [over + 660, { r: 90 }]]);
    k.burst(x + f + vt * .6, y - 10, over + 340, 11, k.bits, 230, 150, true); k.shake([[shut, 7], [t, 20], [close + 330, 6]], 1.05); k.say(["jz-k3", 0]); return t;
  },
};
