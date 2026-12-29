// Chess, Night Bar: the little poster that comes to life when a piece is taken. Every attacker has its own (Kevin 2026-12-29 on the pictures of Smashed and
// Garnish: "I like this direction. Lets do it"): the pawn's enormous shadow, the rook's martini, the knight's charge, the bishop's slice, the queen's cocktail
// shaker, the king's drop. Two more for each are in lib/barattacks.js, and no piece does the same one twice in a row. Any piece can be on the wrong end of it. Everything is Web Animations as long as the scene and started together, so a scene can be
// stepped (tools/chess/bar/film.cjs). 1600 x 900 units, the attacker comes from the left. Rooms and props: tools/chess/bar/scenes.py.
import { h } from "./util.js";
import { play as sound } from "./fx.js";
import { musicDuck } from "./music.js";
import { preload } from "./samples.js";
import { ATTACKS, PARTS, TIMES } from "./barattacks.js";

const SRC = "/brand/chess/bar/", NAME = { P: "Pawn", R: "Rook", N: "Knight", B: "Bishop", Q: "Queen", K: "King" };
// The pictures: width for a height of 1, the middle of the foot across the picture, and the width of the foot (printed by tools/chess/bar/paint.py).
export const SIZE = {
  wP: [.737, .497, .733], wR: [.703, .498, .7], wN: [.662, .464, .615], wB: [.534, .498, .532], wQ: [.505, .498, .503], wK: [.432, .498, .43],
  bP: [.727, .497, .723], bR: [.697, .498, .693], bN: [.669, .467, .624], bB: [.544, .498, .542], bQ: [.526, .498, .523], bK: [.448, .498, .446],
};
// Where the bishop's cut goes through each piece: the middle and the width of the cut and how far down it is, as parts of the height (scenes.py)
const CUT = {wP: [0.408, 0.382, 0.5], wR: [0.368, 0.464, 0.5], wN: [0.249, 0.413, 0.44], wB: [0.284, 0.271, 0.44], wQ: [0.239, 0.272, 0.44], wK: [0.216, 0.261, 0.44], bP: [0.403, 0.383, 0.5], bR: [0.364, 0.461, 0.5], bN: [0.247, 0.421, 0.44], bB: [0.275, 0.286, 0.44], bQ: [0.256, 0.266, 0.44], bK: [0.225, 0.271, 0.44]}, SLOPE = .36, ANGLE = Math.atan(SLOPE) * 180 / Math.PI;
const TALL = { P: 300, R: 330, N: 375, B: 410, Q: 450, K: 490 }, pic = (n) => `${SRC}${n}.webp`, got = new Map(), px = (n) => `${n}px`;
/** Fetches pictures ahead of time. */
export const fetchPics = (names) => Promise.all(names.map((n) => { if (!got.has(n)) { const i = new Image(); i.src = pic(n); got.set(n, i); } return got.get(n).decode().catch(() => {}); }));
/** Knight takes Pawn: by and vic are board letters, capitals for White. */
export const clashName = (by, vic) => `${NAME[by.toUpperCase()]} takes ${NAME[vic.toUpperCase()]}`;
const key = (p) => (p === p.toUpperCase() ? "w" : "b") + p.toUpperCase();
// The rooms and props of each scene; -? is the side that attacks
const NEEDS = { P: ["dark-?", "lamp", "shadow"], R: ["glass-?", "front-?"], N: ["smash-?", "full", "empty", "splash", "olive"], B: ["slice-?", "lemon"], Q: ["fan-?", "cup", "lid"], K: ["shaft-?", "full", "mat-!"], ...PARTS };
const needs = (id, by, vic) => NEEDS[id].map((n) => (n.includes("/") ? n : "s/" + n).replace("?", key(by)[0]).replace("!", key(vic)[0]));
// A piece cut into flat planes, as parts of its picture.
const PLANES = ["0 0, 50% 0, 50% 34%, 0 26%", "50% 0, 100% 0, 100% 22%, 50% 34%", "0 26%, 50% 34%, 30% 62%, 0 56%", "50% 34%, 100% 22%, 100% 58%, 62% 66%", "50% 34%, 62% 66%, 44% 82%, 30% 62%", "0 56%, 30% 62%, 44% 82%, 0 100%", "44% 82%, 62% 66%, 100% 58%, 100% 80%", "0 100%, 44% 82%, 100% 80%, 100% 100%"]
  .map((shape) => { const p = shape.split(",").map((q) => q.trim().split(" ").map((v) => parseFloat(v) / 100)); return { shape, x: p.reduce((s, q) => s + q[0], 0) / p.length, y: p.reduce((s, q) => s + q[1], 0) / p.length }; });

/** What a scene is made with. Everything added is a point that moves, with its picture hung on it. */
function kit(by, vic, ms) {
  const A = key(by), V = key(vic), cam = h("div", { class: "cl-cam" }), todo = [], cues = [];
  // keys: [time, { x, y, r (degrees), s, sx, sy, o (opacity) }, easing to the next]; what a key leaves out stays as it was
  const mv = (el, keys, ease = "ease-in-out") => { let now = { x: 0, y: 0, r: 0, s: 1, sx: 1, sy: 1, o: 1 }; const all = keys.slice().sort((a, b) => a[0] - b[0]).map(([t, k, e]) => { now = { ...now, ...k }; return { t, e: e || ease, ...now }; });
    if (all[0].t > 0) all.unshift({ ...all[0], t: 0 }); if (all[all.length - 1].t < ms) all.push({ ...all[all.length - 1], t: ms });
    todo.push([el, all.map((k) => ({ offset: Math.min(1, k.t / ms), easing: k.e, opacity: k.o, transform: `translate(${k.x}px, ${k.y}px) rotate(${k.r}deg) scale(${k.s * k.sx}, ${k.s * k.sy})` }))]); return el; };
  const put = (el, into = cam) => { into.append(el); return el; };
  const point = (...kids) => h("div", { class: "cl-it" }, ...kids);
  // a picture hung on a point: ax, ay = which part of it is on the point
  const hang = (n, w, tall, ax, ay, more = {}) => h("img", { src: pic(n), alt: "", style: { width: px(w), height: px(tall), left: px(-ax * w), top: px(-ay * tall), ...more } });
  const prop = (n, w, tall, ax = .5, ay = 1) => point(hang(`s/${n}`, w, tall, ax, ay));
  const wide = (k, tall) => SIZE[k][0] * tall, foot = (k, tall) => SIZE[k][2] * tall;
  const flip = (k) => (k === V && V[1] === "N" ? { transform: "scaleX(-1)" } : {}), mid = (k) => (k === V && V[1] === "N" ? 1 - SIZE[k][1] : SIZE[k][1]); // the horse that is taken looks at the one who does it
  const man = (k, tall) => point(h("i", { class: "cl-shade", style: { width: px(foot(k, tall) * 1.25), height: px(foot(k, tall) * .16), left: px(-foot(k, tall) * .625), top: px(-foot(k, tall) * .09) } }), hang(k, wide(k, tall), tall, mid(k), 1, flip(k)));
  const loose = (k, tall) => point(hang(k, wide(k, tall), tall, .5, .5, flip(k))); // held by its middle
  const planes = (k, tall) => PLANES.map((p) => { const w = wide(k, tall), e = point(hang(k, w, tall, p.x, p.y, { clipPath: `polygon(${p.shape})` })); return { e, x: (p.x - .5) * w, y: (p.y - .5) * tall, u: p.x - .5, v: p.y - .5 }; });
  const room = (n) => put(h("i", { class: "cl-room", style: { backgroundImage: `url(${pic(`s/${n}-${A[0]}`)})` } }));
  const at = (t, from, to) => [[0, { ...from, o: 0 }], [t - 1, {}], [t, { ...to, o: 1 }]]; // not there until t
  const burst = (x, y, t, n, cls, reach, fall, half, into) => { for (let k = 0; k < n; k++) { const q = (k + .5) / n * Math.PI * (half ? 1 : 2) + (k * 7 % 5) * .09, r = reach * (.5 + (k * 13 % 10) / 18), z = 12 + (k * 11 % 5) * 7, e = put(point(h("i", { class: `cl-bit ${cls} s${k % 3}`, style: { width: px(z), height: px(z), left: px(-z / 2), top: px(-z / 2) } })), into);
    mv(e, [...at(t, { x, y }, {}), ...[.25, .5, .75, 1].map((u) => [t + 850 * u, { x: x + Math.cos(q) * r * (1 - (1 - u) ** 2), y: y - Math.sin(q) * r * (1 - (1 - u) ** 2) + fall * u * u, r: u * 400, o: u === 1 ? 0 : 1 }])], "linear"); } };
  const rays = (x, y, t) => mv(put(point(h("i", { class: "cl-rays" }))), [[0, { x, y, o: 0, s: .2, r: -14 }], [t - 20, {}, "ease-out"], [t + 110, { o: 1, s: 1, r: 0 }], [t + 300, { o: .8, s: 1.1, r: 4 }], [t + 500, { o: 0, s: 1.3, r: 9 }]]);
  // the camera leans in and jumps at each knock [time, how hard]
  const shake = (knocks, zoom = 1.06) => { const keys = [[0, { s: 1 }]]; let z = 1; knocks.forEach(([t, k], i) => { z = 1 + (zoom - 1) * (i + 1) / knocks.length; keys.push([t, { x: 0, y: 0, s: 1 + (zoom - 1) * i / knocks.length }], [t + 45, { x: -k, y: k * .6, s: z }], [t + 110, { x: k * .8, y: -k * .5 }], [t + 190, { x: -k * .5, y: k * .3 }], [t + 290, { x: k * .25, y: 0 }], [t + 380, { x: 0, y: 0 }]); }); keys.push([ms, { s: z + .015 }]); mv(cam, keys, "ease-out"); };
  const tremble = (x, y, from, to) => Array.from({ length: Math.round((to - from) / 55) }, (_, k, n = (to - from) / 55) => [from + k * 55, { x: x + (k % 2 ? 5 : -5) * (k / n), r: (k % 2 ? 1.6 : -1.6) * (k / n), y }]);
  return { ms, cut: CUT[V], turned: V[1] === "N", tall: TALL[V[1]], A, V, cam, todo, cues, mv, put, point, hang, prop, wide, foot, man, loose, planes, room, at, burst, rays, shake, tremble, bits: V[0] === "w" ? "red" : "teal", say: (...c) => cues.push(...c) };
}

const SCENES = {
  P(k) { // The Shadow: a very small pawn, a lamp, and what it looks like on the wall
    const { A, V, mv, put, man, room, prop, at } = k, vt = TALL[V[1]] * .76, half = k.foot(V, vt) / 2, x = 1105, y = 778, on = 760, over = 1660; room("dark");
    const light = put(h("i", { class: "cl-room", style: { backgroundImage: `url(${pic("s/lamp")})` } })); mv(light, [[0, { o: 0 }], [on, { o: 0 }], [on + 30, { o: .9 }], [on + 80, { o: .25 }], [on + 130, { o: 1 }]], "linear");
    mv(put(prop("shadow", 226, 524)), [[0, { x: 800, y: 692, o: 0, sx: .5, sy: .12 }], [on + 60, {}], [on + 130, { o: 1 }, "cubic-bezier(.3,0,.2,1)"], [1420, { x: 890, sx: 1.12, sy: 1 }], [2150, {}, "ease-out"], [2300, { y: 640, r: -2 }, "ease-in"], [2450, { y: 692, r: 0 }, "ease-out"], [2600, { y: 640, r: 2 }, "ease-in"], [2750, { y: 692, r: 0 }]]);
    const lamp = put(h("div", { class: "cl-lamp" }, h("i"), h("i"), h("i"))); lamp.setAttribute("aria-hidden", "true");
    // the victim looks up, shakes, and goes over like a tree
    const it = k.point(k.hang(V, k.wide(V, vt), vt, .5 + half / k.wide(V, vt), 1, V[1] === "N" ? { transform: "scaleX(-1)" } : {}));
    mv(put(it), [[0, { x: x + half, y }], ...k.tremble(x + half, y, 1000, over), [over, { x: x + half, r: -5 }, "cubic-bezier(.6,0,1,.6)"], [over + 330, { r: 90 }, "ease-out"], [over + 430, { r: 80 }, "ease-in"], [over + 530, { r: 90 }, "ease-out"], [over + 590, { r: 87 }, "ease-in"], [over + 650, { r: 90 }]]);
    mv(put(man(A, 215)), [[0, { x: -120, y: 800 }, "ease-out"], [170, { x: 30, y: 725, r: 8 }, "ease-in"], [340, { x: 170, y: 800, r: 0 }, "ease-out"], [510, { x: 290, y: 725, r: 8 }, "ease-in"], [680, { x: 400, y: 800, r: 0 }], [2150, {}, "ease-out"], [2300, { y: 745, r: -5 }, "ease-in"], [2450, { y: 800, r: 0 }, "ease-out"], [2600, { y: 745, r: 5 }, "ease-in"], [2750, { y: 800, r: 0 }]]);
    k.burst(x + half + vt * .5, y, over + 330, 12, k.bits, 210, 160, true); k.shake([[over + 330, 13]], 1.04);
    k.say(["jz-p", 0]); return over;
  },
  R(k) { // Garnish: one shove, and head first into the martini
    const { A, V, mv, put, room, at } = k, t = 860, land = 1760, at_ = 430, vt = TALL[V[1]], x = 655, y = 716, hit = x - k.foot(A, at_) / 2 - k.foot(V, vt) / 2 + 16, s = Math.min(.92, 335 / vt, 280 / k.wide(V, vt)); room("glass");
    mv(put(k.man(A, at_)), [[0, { x: -230, y: 700, r: 0 }], [330, { x: 40, r: 4 }], [520, { x: 20, r: -8 }, "cubic-bezier(.6,0,1,.7)"], [t, { x: hit, y: 706, r: 9 }, "ease-out"], [t + 160, { x: hit - 10, r: 13 }], [t + 560, { x: 392, y: 703, r: 0 }], [land + 500, {}], [land + 750, { r: 7 }], [land + 950, { r: 0 }]]);
    const stand = put(k.man(V, vt)); mv(stand, [[0, { x, y }], ...k.tremble(x, y, 380, t), [t, { x, r: 0 }], [t + 1, { o: 0 }]], "linear");
    const x1 = 1078, y1 = 262, y0 = y - vt / 2, arc = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [t + (land - t) * u, { x: x + (x1 - x) * u, y: y0 + (y1 - y0) * u - 4 * (y0 / 2 + 50) * u * (1 - u), r: 552 * u, s: 1 + (s - 1) * u, o: 1 }]; });
    const fly = put(k.loose(V, vt)); mv(fly, [[0, { x, y: y0, o: 0 }], [t - 1, {}], ...arc, [land + 90, { y: y1 + 78, r: 566 }, "ease-in-out"], [land + 330, { y: y1 - 34, r: 544 }, "ease-in-out"], [land + 560, { y: y1 + 16, r: 558 }, "ease-in-out"], [land + 780, { y: y1 - 6, r: 550 }, "ease-in-out"], [land + 960, { y: y1, r: 553 }]], "linear");
    put(h("img", { class: "cl-near", src: pic(`s/front-${A[0]}`), alt: "" })); k.burst(1085, 262, land, 20, "wet", 330, 330, true); k.rays(x - 60, y - vt * .5, t); k.burst(x - 40, y - vt * .5, t, 12, k.bits, 300, 260); k.shake([[t, 18], [land, 9]]);
    k.say(["jz-r", 0]); return t;
  },
  N(k) { // Smashed: a charge down the light, and the other piece comes apart like the painting it is
    const { A, V, mv, put, room, prop, at } = k, t = 880, vt = TALL[V[1]] * .98, x = 850, y = 772, gx = 1160, gy = 806, g = 330, tip = t + 170; room("smash");
    const deg = (r, d) => [gx + Math.sin(r * Math.PI / 180) * d, gy - Math.cos(r * Math.PI / 180) * d], [mx, my] = deg(27, g * .93), sway = [[tip, {}, "ease-in"], [tip + 230, { r: 27 }, "ease-out"], [tip + 380, { r: 21 }], [tip + 560, { r: 25 }], [k.ms, { r: 28 }]];
    mv(put(prop("full", g * .955, g)), [[0, { x: gx, y: gy }], ...sway]); const full = k.cam.lastChild; const empty = put(prop("empty", g * .925, g)); mv(empty, [[0, { x: gx, y: gy }], ...sway]);
    mv(full.firstChild, [[0, {}], [tip + 150, {}], [tip + 210, { o: 0 }]], "linear"); mv(empty.firstChild, [[0, { o: 0 }], [tip + 130, {}], [tip + 180, { o: 1 }]], "linear");
    mv(put(prop("splash", 340, 309, .06, .97)), [[0, { x: mx - 26, y: my + 40, o: 0, s: .1, r: 14 }], [tip + 140, {}], [tip + 150, { o: 1 }, "cubic-bezier(.1,.8,.3,1)"], [tip + 420, { s: 1, r: 4 }, "linear"], [k.ms - 380, { s: 1.08, r: 1, x: mx - 18, y: my + 48 }, "ease-in"], [k.ms, { o: 0, y: my + 190, s: 1.1 }]]);
    mv(put(prop("olive", 84, 77, .5, .5)), [[0, { x: gx + 40, y: gy - g * .84, r: -20 }], ...[0, .25, .5, .75, 1].map((u) => [tip + 120 + 1500 * u, { x: gx + 40 + 330 * u, y: gy - g * .84 - 760 * u * (1 - u) + 40 * u, r: -20 + 420 * u }])], "linear");
    const stand = put(k.man(V, vt)); mv(stand, [[0, { x, y }], ...k.tremble(x, y, 250, t), [t, { x, r: 0 }], [t + 1, { o: 0 }]], "linear");
    k.rays(x - 30, y - vt * .5, t);
    k.planes(V, vt).forEach((p, i) => { const X = x + p.x, Y = y - vt / 2 + p.y, dx = 95 + p.u * 330 - p.v * 170, dy = p.v * 90 - 60 - (i % 3) * 16, r = (i % 2 ? 1 : -.6) * (16 + i * 4) + 10, last = p.v > .3 ? 0 : 26; mv(put(p.e), [...at(t, { x: X, y: Y }, {}).slice(0, 2), [t, { o: 1 }, "cubic-bezier(.1,.8,.3,1)"], [t + 330, { x: X + dx, y: Y + dy, r, s: 1.06 }, "linear"], [k.ms - 420, { x: X + dx * 1.18, y: Y + dy + last, r: r * 1.35 }, "ease-in"], [k.ms, { y: Y + dy + 330, r: r * 2 }]]); });
    k.burst(x, y - vt * .5, t, 18, k.bits, 420, 260);
    mv(put(k.point(k.hang(A, k.wide(A, 500), 500, .46, 1))), [[0, { x: -330, y: 330, r: 26 }, "ease-out"], [190, { x: -140, y: 330, r: 4 }, "ease-in"], [400, { x: 60, y: 560, r: 26 }, "ease-out"], [620, { x: 260, y: 480, r: 2 }, "cubic-bezier(.5,0,1,.8)"], [t, { x: 520, y: 680, r: 25 }, "cubic-bezier(.1,.8,.3,1)"], [t + 260, { x: 560, y: 700, r: 17 }, "linear"], [k.ms, { x: 585, y: 710, r: 13 }]]);
    k.shake([[t, 24], [tip + 230, 7]], 1.07); k.say(["jz-n", 0]); return t;
  },
  B(k) { // Sliced: one clean stroke, a pause, and a slice of lemon where the middle was
    const { A, V, mv, put, room, prop, at } = k, t = 900, part = 1370, vt = TALL[V[1]], w = k.wide(V, vt), x = 800, y = 766, L = x - w / 2, T = y - vt, turned = V[1] === "N", c = CUT[V], cx = L + (turned ? w - c[0] * vt : c[0] * vt), cw = c[1] * vt, line = (u) => (c[2] * vt + (u - .5) * w * SLOPE) / vt * 100, cy = T + c[2] * vt + (cx - x) * SLOPE; room("slice");
    const whole = put(k.point(k.hang(V, w, vt, .5, 1, turned ? { transform: "scaleX(-1)" } : {}))); mv(whole, [[0, { x, y }], ...k.tremble(x, y, 420, t - 40), [t - 40, { x, r: 0 }], [part - 60, {}], [part - 30, { r: 1 }], [part, { r: 0 }], [part + 1, { o: 0 }]], "linear");
    const half = (top) => { const f = turned ? { transform: "scaleX(-1)" } : {}, a = turned ? line(1) : line(0), b = turned ? line(0) : line(1), box = h("div", { class: "cl-half", style: { width: px(w), height: px(vt), left: px(-w / 2), top: px(top ? -vt * .3 : -vt), clipPath: top ? `polygon(0 0, 100% 0, 100% ${line(1)}%, 0 ${line(0)}%)` : `polygon(0 ${line(0)}%, 100% ${line(1)}%, 100% 100%, 0 100%)` } }, h("img", { src: pic(V), alt: "", style: { width: "100%", height: "100%", left: 0, top: 0, ...f } })); return k.point(box); };
    mv(put(half(false)), [...at(part, { x, y }, {}), [part + 420, {}], [part + 560, { r: -3 }], [part + 700, { r: 1.5 }], [part + 840, { r: 0 }]]);
    mv(put(prop("lemon", 100, 100, .5, .5)), [...at(part, { x: cx, y: cy, r: ANGLE, sx: cw / 104, sy: cw / 104 * .46 }, {}), [part + 420, {}], [part + 520, { y: cy - 8 }], [part + 640, { y: cy }]]);
    const go = Math.max(cw, 120), ty = T + vt * .3, fx = Math.min(1120, x + go * 1.5 + 90), fy = 772 - Math.min(w, vt * c[2]) * .42; // the top half slides off down the cut and lands on its side
    mv(put(half(true)), [...at(part, { x, y: ty }, {}).slice(0, 2), [part, { o: 1 }, "cubic-bezier(.5,0,.9,.6)"], [part + 330, { x: x + go * .8, y: ty + go * .8 * SLOPE, r: 6 }, "cubic-bezier(.4,.2,.9,.6)"], [part + 620, { x: fx, y: fy, r: 96 }, "ease-out"], [part + 740, { x: fx + 14, y: fy - 34, r: 104 }, "ease-in"], [part + 860, { x: fx + 24, y: fy, r: 112 }]]);
    // the stroke, and the bishop with two ghosts behind it
    mv(put(k.point(h("i", { class: "cl-stroke" }))), [[0, { x: cx, y: cy, r: ANGLE, sx: 0, o: 1 }], [t - 30, {}, "ease-out"], [t + 90, { sx: 1 }], [t + 200, {}], [t + 420, { sy: .1, o: 0 }]]);
    const run = (d) => [[0, { x: -190, y: 700, r: 4 }, "cubic-bezier(.2,.6,.3,1)"], [520, { x: 300, y: 742, r: 2 }], [t - 90, { x: 262, r: -15 }, "cubic-bezier(.7,0,.6,1)"], [t + 90, { x: 1330, y: 768, r: 24 }, "ease-out"], [t + 260, { x: 1372, r: 12 }], [t + 520, { r: 0 }], [part + 900, {}], [part + 1080, { r: -9 }], [part + 1330, { r: 0 }]].map(([a, b, e], i) => [i > 1 ? a + d : a, b, e]);
    [70, 35].forEach((d, i) => { const e = k.point(k.hang(A, k.wide(A, 430), 430, SIZE[A][1], 1)), g = put(k.point(e)); mv(e, run(d)); mv(g, [[0, { o: 0 }], [t - 70, {}], [t - 40, { o: .3 + i * .2 }], [t + 130, {}], [t + 200, { o: 0 }]], "linear"); });
    mv(put(k.man(A, 430)), run(0)); k.shake([[t + 40, 8], [part + 620, 10]], 1.05); k.burst(fx, 772, part + 620, 8, k.bits, 170, 120, true);
    k.say(["jz-b", 0], ["swipe", t - 60, 1], ["snap", t, .6]); return t;
  },
  Q(k) { // Shaken, not stirred
    const { A, V, mv, put, room, prop, at } = k, t = 660, vt = TALL[V[1]] * .92, qt = 450, x = 640, y = 782, X = 980, Y = 800, cupH = 372, cupW = 278, lidH = 179, hit = x - k.foot(A, qt) / 2 - k.foot(V, vt) / 2 + 14, inn = 1120, shut = 1290, stop = 2180, pop = 2330; room("fan");
    const s = Math.min(.62, 210 / vt, 200 / k.wide(V, vt)), top = Y - cupH, y0 = y - vt / 2;
    const stand = put(k.man(V, vt)); mv(stand, [[0, { x, y }], ...k.tremble(x, y, 240, t), [t, { x, r: 0 }], [t + 1, { o: 0 }]], "linear");
    const arc = Array.from({ length: 11 }, (_, i) => { const u = i / 10; return [t + (inn - t) * u, { x: x + (X - x) * u, y: y0 + (top - 30 - y0) * u - 4 * 190 * u * (1 - u), r: 380 * u, s: 1 + (s - 1) * u, o: 1 }]; });
    mv(put(k.loose(V, vt)), [[0, { x, y: y0, o: 0 }], [t - 1, {}], ...arc, [inn + 110, { y: Y - 120 }], [inn + 111, { o: 0 }]], "linear");
    // what is left comes out of the top
    k.planes(V, vt * .62).forEach((p, i) => { const q = (i + .5) / 8, dx = (q - .5) * 760, up = 210 + (i * 5 % 4) * 45, end = 770 - (i % 3) * 8; mv(put(p.e), [[0, { x: X, y: top + 30, o: 0, s: .4 }], [pop - 1, {}], ...[0, .2, .4, .6, .8, 1].map((u) => [pop + 760 * u, { x: X + dx * u, y: top + 30 + (end - top - 30) * u * u - up * 3 * u * (1 - u) * .9, r: (i % 2 ? 1 : -1) * 260 * u, s: .4 + .6 * Math.min(1, u * 3), o: 1 }]), [pop + 840, { y: end - 16 }], [pop + 920, { y: end }]], "linear"); });
    k.burst(X, top + 10, pop, 20, "wet", 420, 480, true);
    const rock = []; for (let i = 0; i < 8; i++) rock.push([shut + 130 + i * 90, { x: X + (i % 2 ? 46 : -46), y: Y - 120 - (i % 3) * 26, r: i % 2 ? 17 : -17 }]);
    const cup = k.point(k.hang("s/cup", cupW, cupH, .5, 1)), lid = k.point(k.hang("s/lid", cupW, lidH, .5, 1)), both = put(k.point(h("i", { class: "cl-shade", style: { width: "230px", height: "26px", left: "-115px", top: "-15px" } }), lid, cup));
    mv(both, [[0, { x: X, y: Y }], [shut, {}], ...rock, [stop - 60, { x: X, y: Y - 70, r: 0 }, "ease-in"], [stop, { y: Y }, "ease-out"], [stop + 60, { sy: .94, sx: 1.04 }], [stop + 140, { sy: 1, sx: 1 }], [pop - 30, { sy: .95, sx: 1.03 }], [pop + 60, { sy: 1, sx: 1 }]]);
    mv(lid, [[0, { x: 330, y: -4, r: 0 }], [inn - 210, {}, "ease-out"], [inn + 10, { x: 170, y: -cupH - 190, r: 20 }, "ease-in"], [shut, { x: 0, y: -cupH + 4, r: 0 }], [pop, {}, "ease-out"], [pop + 260, { x: 160, y: -cupH - 330, r: 150 }, "ease-in"], [pop + 640, { x: 420, y: -8, r: 360 }, "ease-out"], [pop + 740, { y: -34, r: 352 }, "ease-in"], [pop + 840, { y: -4, r: 360 }]]);
    const beat = Array.from({ length: 5 }, (_, i) => [shut + 130 + i * 180, { r: i % 2 ? 7 : -7, x: 330 }]); k.rays(x - 40, y - vt * .5, t);
    mv(put(k.man(A, qt)), [[0, { x: -200, y: 790, r: 3 }], [420, { x: 200, r: -12 }, "cubic-bezier(.6,0,1,.7)"], [t, { x: hit, r: 17 }, "ease-out"], [t + 180, { r: 11 }], [t + 480, { x: 330, r: 0 }], [shut, {}], ...beat, [stop, { r: 0 }], [pop + 500, {}], [pop + 680, { r: 8 }], [pop + 880, { r: 0 }]]);
    k.shake([[t, 14], [stop, 11], [pop, 9]], 1.05); k.say(["jz-q", 0]); return t;
  },
  K(k) { // The Coaster: straight down, all the way
    const { A, V, mv, put, room, prop, at } = k, t = 1050, vt = TALL[V[1]], x = 800, y = 782; room("shaft");
    const jump = (gx, d) => [[0, { x: gx, y: 806 }], [t, {}, "ease-out"], [t + 190, { y: 716, r: 11 * d }, "ease-in"], [t + 380, { y: 806, r: 0 }, "ease-out"], [t + 460, { y: 788, r: -5 * d }, "ease-in"], [t + 540, { y: 806, r: 0 }], [t + 1110, {}, "ease-out"], [t + 1190, { y: 778, r: 4 * d }, "ease-in"], [t + 1270, { y: 806, r: 0 }]];
    mv(put(prop("full", 267, 280)), jump(300, -1)); mv(put(prop("full", 267, 280)), jump(1300, 1));
    mv(put(k.point(h("i", { class: "cl-gloom" }))), [[0, { x, y: y + 4, s: .1, o: 0 }], [250, { o: .2 }], [t, { s: 1, o: .85 }], [t + 200, { o: .5 }]], "ease-in");
    mv(put(k.man(V, vt)), [[0, { x, y }], ...k.tremble(x, y, 420, t - 55), [t - 55, { x, r: 0 }], [t, { sx: 1.7, sy: .05 }], [t + 1, { o: 0 }]], "linear");
    mv(put(prop(`mat-${V[0]}`, 430, 149, .5, .52)), [...at(t, { x, y: y + 4, sx: .8, sy: .6 }, {}), [t + 110, { sx: 1.12, sy: 1.1 }], [t + 230, { sx: 1, sy: 1 }], [t + 1110, {}], [t + 1160, { sy: .88 }], [t + 1240, { sy: 1 }]]);
    k.rays(x, y - 60, t); k.burst(x, y - 30, t, 24, k.bits, 520, 330, true); k.burst(x, y - 30, t, 10, "wet", 620, 260, true);
    mv(put(k.point(k.hang(A, k.wide(A, 520), 520, .498, 1))), [[0, { x, y: -60 }], [t - 330, {}, "cubic-bezier(.6,0,1,.7)"], [t, { y: y - 8 }, "ease-out"], [t + 70, { sy: .84, sx: 1.12 }], [t + 200, { sy: 1.05, sx: .97 }], [t + 300, { sy: 1, sx: 1 }], [t + 600, {}, "ease-out"], [t + 860, { y: y - 165, r: -6 }, "ease-in"], [t + 1110, { y: y - 8, r: 0 }, "ease-out"], [t + 1170, { sy: .93, sx: 1.05 }], [t + 1260, { sy: 1, sx: 1 }]]);
    k.shake([[t, 28], [t + 1110, 9]], 1.07); k.say(["jz-k", 0]); return t;
  },
};
Object.assign(SCENES, ATTACKS);
const LONG = { P: 3200, R: 3100, N: 3000, B: 3200, Q: 3600, K: 3000, ...TIMES };
/** Every piece's own attacks: the first six, and two more each (lib/barattacks.js). */
export const WAYS = Object.fromEntries([..."PRNBQK"].map((p) => [p, [p, `${p}2`, `${p}3`]]));
const last = {};
const pick = (p) => { const from = WAYS[p].filter((id) => id !== last[p]); return (last[p] = from[Math.floor(Math.random() * from.length)]); }; // never the same one twice in a row

/** Builds one scene. Returns { el, ms, run() } where run() starts it and answers with the animations; cues lists its sounds as [id, ms, volume, length]. */
export function buildClash(by, vic, id = by.toUpperCase()) {
  const ms = LONG[id], k = kit(by, vic, ms), t = SCENES[id](k);
  const say = h("div", { class: "cl-say" }, h("span", {}, clashName(by, vic))); k.mv(say, [[0, { x: -60, o: 0 }], [t + 170, {}, "ease-out"], [t + 470, { x: 0, o: 1 }]]);
  const stage = h("div", { class: "cl-stage" }, k.cam), el = h("div", { class: "cl", "aria-label": clashName(by, vic) }, stage, say);
  k.todo.push([el, [{ opacity: 0 }, { opacity: 1, offset: .05 }, { opacity: 1, offset: .94 }, { opacity: 0 }]]);
  // the whole screen, header and footer too (Kevin 2026-12-30: "full screen not in boxes"). A wide screen loses some of the ceiling, a squarer one some of
  // the sides; never more of them than the pieces can spare, so an upright screen gets the scene across its middle, fading into the dark.
  const fit = () => { const W = innerWidth, H = innerHeight, z = Math.min(Math.max(W / 1600, H / 900) * 1.02, W / 1200), y = H >= 900 * z ? (H - 900 * z) / 2 : Math.max(H - 900 * z, H / 2 - (id.length > 1 ? 425 : 520) * z); stage.style.transform = `translate(${W / 2 - 800 * z}px, ${y}px) scale(${z})`; stage.classList.toggle("fade", H > 901 * z); };
  return { el, ms, cues: k.cues, fit, run: () => k.todo.map(([e, f]) => e.animate(f, { duration: ms, fill: "both" })) };
}

/** Plays the scene over the dimmed board; a click or a key moves on. */
export async function clash(by, vic, id = pick(by.toUpperCase())) {
  const pics = needs(id, by, vic);
  // the band (jz-…) comes from tools/sounds/chessjazz.py, hit by hit on this scene's own times: move a moment here and it has to move there too
  await Promise.race([Promise.all([fetchPics([...pics, key(by), key(vic)]), preload([`jz-${id.toLowerCase()}`])]), new Promise((r) => setTimeout(r, 2500))]);
  const s = buildClash(by, vic, id); document.body.append(s.el); s.fit(); s.run();
  musicDuck("silent"); // one band at a time
  const stops = s.cues.map(([id, t, vol = 1, len]) => { const stop = sound(id, { delay: t / 1000, vol }); if (len) setTimeout(stop, t + len); return stop; });
  await new Promise((done) => {
    const off = () => { clearTimeout(timer); removeEventListener("pointerdown", skip, true); removeEventListener("keydown", skip, true); removeEventListener("gamesroom:leave", cut); removeEventListener("resize", s.fit); s.el.remove(); pics.forEach((n) => got.delete(n)); musicDuck(false); done(); };
    const cut = () => { stops.forEach((f) => f?.()); off(); }, skip = (e) => { e.preventDefault(); e.stopPropagation(); cut(); }, timer = setTimeout(off, s.ms);
    addEventListener("pointerdown", skip, true); addEventListener("keydown", skip, true); addEventListener("gamesroom:leave", cut); addEventListener("resize", s.fit);
  });
}
