// The pictures behind Final Reel's hotel scenes (Kevin 2026-12-30: "I would like all the cut scenes and intros to have this similar contained unfolding style",
// "Winning scenes also"): cut out gold leaf pieces on the game's own green that fan out, stack up and swing into place, like the jewel questions (reelmural.js).
// Each picture is a list of pieces on a 1280 x 720 stage. The pieces come from tools/final-reel/hotel/packpieces.py, the fans, clouds, towers and palms from
// the jewel pictures. Only transforms and fades move; a fan is drawn on a canvas while it opens and then left alone. Look: css/reel-hotel.css (.hp-).
import { h } from "./util.js";

const NY = "/brand/final-reel/ny/", OLD = new Set(["cfan", "gfan", "sfan", "lfan", "crane", "ccloud", "scloud", "ta", "tb", "tc", "plane", "palm", "leaf", "star"]);
const src = (n) => (/^big/.test(n) ? NY + n : OLD.has(n) ? `${NY}mural/${n}` : `${NY}pop/${n}`) + ".webp";
/* p: a piece, standing at x with its foot at y (c: its middle at y), h tall. how it comes in: rise, grow (out of the middle), drop, swing (from `from` degrees), slide; t: when.
   f: a fan round x, y, r wide each way; half: only the upper half. two(): the same again on the other side. */
const p = (n, x, y, hh, how = "rise", t = .5, o = {}) => ({ p: n, x, y, h: hh, how, t, ...o }), f = (n, x, y, r, t = .1, o = {}) => ({ f: n, x, y, r, t, ...o });
const two = (i) => [i, { ...i, x: 1280 - i.x, flip: !i.flip, turn: -(i.turn || 0), from: -(i.from || 0), t: i.t + .06 }];
const G = 588; // the ground
const span = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, n > 1 ? i / (n - 1) * 2 - 1 : 0)); // n things from -1 to 1

export const ART = {
  pigeon: [f("sfan", 640, 300, 250), ...two(p("ta", 250, G, 300, "stack", .5)), ...two(p("tb", 352, G, 210, "stack", .7)), ...two(p("tc", 150, G, 170, "stack", .8)),
    p("wingl", 640, 246, 350, "swing", .75, { c: 1, from: -62, at: "44.5% 34%", pose: 1 }), p("wingr", 640, 246, 350, "swing", .75, { c: 1, from: 62, at: "55.5% 34%", pose: 1 }), p("pigeon", 640, 246, 350, "grow", .55, { c: 1 })],
  shower: [f("lfan", 640, 320, 300), ...two(p("palm", 440, G, 300, "swing", .6, { from: 70, at: "100% 100%", dx: -1 })), ...two(p("lamp", 226, G, 330, "rise", .8)), p("tub", 640, G + 4, 520, "drop", .5)],
  shark: [f("cfan", 640, 236, 230, .1, { half: 1 }), ...two(p("weed", 300, G, 330, "rise", .8)), ...two(p("weed", 200, G, 220, "rise", .95, { flip: 1 })), p("shark", 640, G + 4, 336, "launch", .9), ...two(p("waves", 392, 272, 136, "slide", .45, { from: -1 })), ...two(p("bubbles", 452, 500, 150, "float", 1.2))],
  moon: [p("moon", 640, 262, 430, "grow", .1, { c: 1 }), p("plane", 640, 170, 96, "fly", .7, { c: 1 }), ...two(p("ta", 268, G, 330, "stack", .5)), ...two(p("tb", 366, G, 230, "stack", .7)), ...two(p("ccloud", 392, G, 128, "slide", .8, { from: 1 }))],
  stairs: [f("gfan", 640, 400, 280, .1, { half: 1 }), ...two(p("lamp", 214, G, 400, "rise", .7)), p("steps", 640, G, 250, "stack", .5)],
  dog: [f("cfan", 640, 330, 310), ...two(p("tc", 236, G, 220, "stack", .6)), ...two(p("tb", 356, G, 250, "stack", .7)), p("poodle", 666, G, 545, "stack", .45, { n: 6 }), p("plane", 330, 176, 88, "slide", 1, { c: 1, from: -1, idle: "bob" }), p("plane", 980, 116, 72, "slide", 1.15, { c: 1, from: 1, flip: 1, idle: "bob" }), ...two(p("ccloud", 410, G, 116, "slide", .8, { from: 1 }))],
  door: [f("sfan", 640, 380, 260, .1, { half: 1 }), ...two(p("ice", 300, G - 24, 400, "rise", .4)), ...two(p("ice", 168, G - 24, 240, "rise", .55)), p("door", 640, G - 8, 300, "drop", .6, { idle: "sway" }), ...two(p("waves", 330, G + 4, 104, "slide", .8, { from: -1 }))],
  twins: [...two(p("arch", 330, G, 330, "rise", .75)), ...two(p("arch", 448, G, 440, "rise", .5)), p("arch", 640, G, 560, "rise", .2)],
  saucer: [...two(p("tb", 280, G, 260, "stack", .5)), ...two(p("ta", 380, G, 310, "stack", .6)), ...two(p("tc", 180, G, 170, "stack", .7)), p("planet", 240, 150, 120, "grow", .9, { c: 1 }), p("planet", 1052, 116, 84, "grow", 1, { c: 1, flip: 1 }), { beam: 1, t: 1.1 }, p("saucer", 640, 168, 256, "drop", .25, { c: 1, idle: "bob" }), ...two(p("scloud", 420, G, 96, "slide", .8, { from: 1 }))],
  clock: [f("lfan", 640, 324, 300), ...two(p("tb", 262, G, 260, "stack", .6)), ...two(p("tc", 366, G, 180, "stack", .7)), p("clock", 640, 324, 470, "grow", .35, { c: 1 }), p("hand", 640, 324, 160, "wind", .8, { at: "50% 92%", foot: .08, turn: -52, spin: 720 }), p("hand", 640, 324, 212, "wind", .8, { at: "50% 92%", foot: .08, turn: 122, spin: 2160 })],
  heist: [f("sfan", 640, 420, 360, .1, { half: 1 }), ...two(p("lamp", 226, G, 420, "rise", .6)), p("stand", 640, G, 190, "stack", .4, { n: 3 }), p("big1", 640, 338, 178, "drop", .85, { c: 1 }), { rope: 1 }, ...[[-26, 300], [24, 262], [-14, 430], [17, 400]].map(([a, y], i) => ({ laser: a, y, t: 1.2 + i * .12 }))],
  rain: [...two(p("storm", 330, 214, 176, "slide", .2, { from: -1 })), p("storm", 640, 156, 150, "drop", .3), { rain: 1 }, ...two(p("lamp", 270, G, 470, "rise", .5)), p("brolly", 640, 372, 262, "open", .7)],
  boiler: [f("cfan", 640, 330, 300), ...two(p("bolt", 400, 246, 270, "grow", .8, { c: 1, turn: 18, idle: "flash" })), ...two(p("bolt", 268, 366, 200, "grow", .95, { c: 1, turn: 34, idle: "flash" })), p("boiler", 640, G + 4, 545, "drop", .4, { idle: "rumble" })],
  duel: [f("dusk", 640, G - 60, 400, .1, { half: 1 }), ...two(p("rock", 226, G, 400, "stack", .5, { n: 5 })), ...two(p("cactus", 396, G, 200, "rise", .9)), p("weedball", 640, G, 92, "roll", 1.2)],
  pearl: [f("cfan", 640, 330, 310), ...two(p("palm", 330, G, 300, "swing", .7, { from: 70, at: "100% 100%", dx: -1 })), p("stairs", 640, G, 480, "stack", .4, { n: 6 }), p("string", 1000, 214, 120, "slide", 1, { from: 1, flip: 1 }), p("pearl", 724, 262, 178, "rollin", .9, { c: 1 })],
  in1: [...span(8, (i, a) => ({ p: "key", x: 640, y: 536, h: 500, how: "swing", t: .45 + Math.abs(a) * .25, turn: a * 74, from: -a * 74, at: "50% 100%", w: 1 })), p("hotel", 640, G, 570, "stack", .15, { n: 7 }), ...two(p("scloud", 330, G, 110, "slide", .8, { from: 1 }))],
  in2: [f("sfan", 640, 316, 300), ...two(p("bend", 372, 452, 300, "swing", .8, { from: 60, at: "100% 100%", flip: 1 })), p("die", 640, 300, 312, "tumble", .35, { c: 1 }), ...two(p("ccloud", 400, G, 118, "slide", .7, { from: 1 }))],
  in3: [f("gfan", 640, 520, 290, .1, { half: 1 }), ...span(6, (i, a) => ({ p: "big" + [2, 1, 0, 3, 4, 5][i], x: 640 + a * 470, y: 150 + a * a * 270, h: 150, how: "grow", t: .5 + i * .1, c: 1, idle: "bob" })), ...two(p("palm", 470, G, 200, "swing", .8, { from: 70, at: "100% 100%", dx: -1 }))],
  in4: [p("dial", 640, 440, 326, "grow", .1), p("pointer", 640, 432, 238, "wind", .6, { at: "50% 88%", foot: .12, turn: 44, spin: 150 }), ...span(3, (i) => p("arrow", 1000 + i * 92, G - 4, 250 - i * 46, "rise", .7 + i * .12)), ...span(3, (i) => p("arrow", 280 - i * 92, G - 4, 250 - i * 46, "drop", .7 + i * .12, { upside: 1 })), ...two(p("scloud", 470, G, 96, "slide", .8, { from: 1 }))],
  green: [f("cfan", 640, 330, 310), ...two(p("ta", 262, G, 400, "stack", .5)), ...two(p("tb", 372, G, 280, "stack", .65)), ...two(p("tc", 158, G, 210, "stack", .75)), p("moon", 640, 330, 290, "grow", .3, { c: 1 }), ...two(p("scloud", 392, G, 128, "slide", .8, { from: 1 }))],
  // after an answer (shown to Kevin 2026-12-30, picks pending): three for right, three for wrong
  ok1: [...span(11, (i, a) => ({ p: i % 2 ? "feather2" : "feather1", x: 640, y: 560, h: 470 - Math.abs(a) * 30, how: "swing", t: .15 + Math.abs(a) * .4, turn: a * 78, from: -a * 78, at: "50% 100%", w: 1 })), p("steps", 640, G, 150, "stack", .4)],
  ok2: [f("gfan", 640, 350, 300), ...two(p("crane", 372, G, 470, "swing", .45, { from: -60, at: "100% 100%" })), ...two(p("ccloud", 400, G, 120, "slide", .7, { from: 1 }))],
  ok3: [p("dial", 640, 440, 326, "grow", .1), p("pointer", 640, 432, 238, "wind", .5, { at: "50% 88%", foot: .12, turn: 62, spin: 200 }), ...two(p("arrow", 250, G - 4, 280, "rise", .6)), ...two(p("arrow", 340, G - 4, 200, "rise", .75)), ...two(p("scloud", 470, G, 96, "slide", .8, { from: 1 }))],
  no1: [...two(p("storm", 330, 214, 176, "slide", .2, { from: -1 })), p("storm", 640, 156, 150, "drop", .3), { rain: 1 }, ...two(p("lamp", 270, G, 470, "rise", .5)), p("brolly", 640, 372, 262, "open", .7)],
  no2: [p("dial", 640, 440, 326, "grow", .1), p("pointer", 640, 432, 238, "wind", .5, { at: "50% 88%", foot: .12, turn: -68, spin: -200 }), ...two(p("arrow", 250, 318, 280, "drop", .6, { upside: 1 })), ...two(p("arrow", 340, 388, 200, "drop", .75, { upside: 1 })), ...two(p("storm", 452, G, 110, "slide", .8, { from: 1 }))],
  no3: [f("lfan", 640, 420, 330, .1, { half: 1 }), ...two(p("lamp", 300, G, 430, "rise", .4, { idle: "flash" })), ...two(p("bolt", 452, 250, 250, "grow", .8, { c: 1, turn: 22, idle: "flash" })), p("stand", 640, G, 150, "stack", .4, { n: 3 })],
  ok4: [f("sfan", 640, 330, 290), ...two(p("bend", 392, 470, 270, "swing", .7, { from: 60, at: "100% 100%", flip: 1 })), p("die", 640, 236, 230, "tumble", .35, { c: 1 }), ...two(p("ccloud", 400, G, 118, "slide", .7, { from: 1 }))],
  ok5: [...span(8, (i, a) => ({ p: "key", x: 640, y: 560, h: 470, how: "swing", t: .25 + Math.abs(a) * .3, turn: a * 78, from: -a * 78, at: "50% 100%", w: 1 })), ...two(p("scloud", 380, G, 110, "slide", .7, { from: 1 }))],
  ok6: [p("moon", 640, 300, 430, "grow", .1, { c: 1 }), p("plane", 640, 150, 90, "fly", .7, { c: 1 }), ...two(p("ccloud", 400, G, 128, "slide", .6, { from: 1 }))],
  ok7: [f("cfan", 640, 420, 320, .1, { half: 1 }), p("stand", 640, G, 190, "stack", .35, { n: 3 }), p("pearl", 640, 330, 180, "drop", .8, { c: 1 }), ...two(p("string", 330, 250, 100, "slide", .9, { from: -1 })), ...two(p("palm", 300, G, 250, "swing", .6, { from: 70, at: "100% 100%", dx: -1 }))],
  ok8: [f("gfan", 640, 400, 280, .1, { half: 1 }), ...two(p("lamp", 214, G, 400, "rise", .6)), p("steps", 640, G, 250, "stack", .4)],
  ok9: [f("cfan", 640, 330, 310), ...two(p("ta", 300, G, 400, "stack", .4)), ...two(p("tb", 410, G, 280, "stack", .55)), ...two(p("tc", 196, G, 210, "stack", .65)), ...two(p("scloud", 392, G, 120, "slide", .8, { from: 1 }))],
  ok10: [p("planet", 250, 170, 130, "grow", .7, { c: 1 }), p("planet", 1040, 130, 90, "grow", .8, { c: 1, flip: 1 }), { beam: 1, t: .9 }, p("saucer", 640, 168, 256, "drop", .2, { c: 1, idle: "bob" }), ...two(p("scloud", 420, G, 100, "slide", .6, { from: 1 }))],
  ok11: [...two(p("arch", 448, G, 400, "rise", .45)), p("arch", 640, G, 540, "rise", .2), ...two(p("palm", 250, G, 260, "swing", .7, { from: 70, at: "100% 100%", dx: -1 }))],
  ok12: [f("lfan", 640, 324, 300), p("clock", 640, 324, 470, "grow", .3, { c: 1 }), p("hand", 640, 324, 160, "wind", .7, { at: "50% 92%", foot: .08, turn: 0, spin: 360 }), p("hand", 640, 324, 212, "wind", .7, { at: "50% 92%", foot: .08, turn: 0, spin: 1440 })],
  no4: [f("cfan", 640, 236, 230, .1, { half: 1 }), ...two(p("weed", 300, G, 330, "rise", .7)), p("shark", 640, G + 4, 336, "launch", .8), ...two(p("waves", 392, 272, 136, "slide", .4, { from: -1 })), ...two(p("bubbles", 452, 500, 150, "float", 1.1))],
  no5: [...two(p("ice", 330, G - 24, 420, "rise", .3)), ...two(p("ice", 190, G - 24, 260, "rise", .45)), p("ice", 640, G - 24, 300, "rise", .2), ...two(p("waves", 330, G + 4, 104, "slide", .7, { from: -1 }))],
  no6: [f("dusk", 640, G - 60, 400, .1, { half: 1 }), ...two(p("rock", 226, G, 400, "stack", .4, { n: 5 })), ...two(p("cactus", 396, G, 200, "rise", .8)), p("weedball", 640, G, 92, "roll", 1)],
  no7: [f("cfan", 640, 330, 310), p("poodle", 666, G, 545, "stack", .35, { n: 6 }), p("plane", 330, 176, 88, "slide", .9, { c: 1, from: -1, idle: "bob" }), ...two(p("ccloud", 410, G, 116, "slide", .7, { from: 1 }))],
  no8: [f("cfan", 640, 330, 300), ...two(p("bolt", 400, 246, 270, "grow", .7, { c: 1, turn: 18, idle: "flash" })), p("boiler", 640, G + 4, 545, "drop", .35, { idle: "rumble" })],
  no9: [f("lfan", 640, 320, 300), ...two(p("palm", 440, G, 300, "swing", .6, { from: 70, at: "100% 100%", dx: -1 })), p("tub", 640, G + 4, 520, "drop", .4)],
  no10: [f("sfan", 640, 300, 250), p("wingl", 640, 246, 350, "swing", .65, { c: 1, from: -62, at: "44.5% 34%" }), p("wingr", 640, 246, 350, "swing", .65, { c: 1, from: 62, at: "55.5% 34%" }), p("pigeon", 640, 246, 350, "grow", .45, { c: 1 })],
  no11: [f("lfan", 640, 324, 300), p("clock", 640, 324, 470, "grow", .3, { c: 1 }), p("hand", 640, 324, 160, "wind", .7, { at: "50% 92%", foot: .08, turn: -52, spin: 1080 }), p("hand", 640, 324, 212, "wind", .7, { at: "50% 92%", foot: .08, turn: 122, spin: 2880 })],
  no12: [f("cfan", 640, 330, 310), ...two(p("palm", 330, G, 300, "swing", .6, { from: 70, at: "100% 100%", dx: -1 })), p("stairs", 640, G, 480, "stack", .3, { n: 6 }), p("pearl", 724, 262, 178, "rollin", .8, { c: 1 })],
  win: [...span(13, (i, a) => ({ p: i % 2 ? "feather2" : "feather1", x: 640, y: 560, h: 500 - Math.abs(a) * 24, how: "swing", t: .25 + Math.abs(a) * .5, turn: a * 80, from: -a * 80, at: "50% 100%", w: 1, gem: i % 6 })), p("steps", 640, G, 190, "stack", .5)],
};

const FOOT = { cfan: .988, gfan: .993, sfan: .988, lfan: .989, dusk: .995 }; // how far down the picture the middle of the fan is
const pics = {}, get = (n) => (pics[n] ||= new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src(n); }));
const names = (id) => [...new Set(ART[id].flatMap((i) => [i.p || i.f, i.gem != null ? "big" + i.gem : 0]).filter(Boolean))];
/** Fetch the pieces of these pictures, one after another. */
export async function warmPop(ids) { for (const n of new Set(ids.flatMap(names))) await get(n); }

function openFan(i, im) {
  const R = i.r * 1.5, tall = i.half ? 1.02 : Math.min(2, 1 + (G + 2 - i.y) / i.r), c = h("canvas", { class: "hp-fan", width: R * 2, height: R * tall, style: { left: i.x - i.r + "px", top: i.y - i.r + "px", width: i.r * 2 + "px", height: i.r * tall + "px" } });
  const g = c.getContext("2d"), n = 14, s = R / Math.max(im.naturalWidth / 2, im.naturalHeight * FOOT[i.f]), order = [...Array(n).keys()].sort((a, b) => Math.abs(b - 6.5) - Math.abs(a - 6.5));
  const draw = (t) => {
    const u = Math.max(0, Math.min(1, (t - i.t) / .8)), e = 1 - (1 - u) ** 3; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); if (!u) return;
    for (const flip of i.half ? [1] : [1, -1]) {
      g.setTransform(s * (.3 + .7 * e), 0, 0, s * (.3 + .7 * e) * flip, R, R); const put = () => g.drawImage(im, -im.naturalWidth / 2, -im.naturalHeight * FOOT[i.f]);
      if (u === 1) put(); else for (const k of order) { const a = -Math.PI + Math.PI * k / n, b = a + Math.PI / n; g.save(); g.rotate((-Math.PI / 2 - (a + b) / 2) * (1 - e)); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 3000, a - (k ? .008 : .07), b + (k < n - 1 ? .008 : .07)); g.closePath(); g.clip(); put(); g.restore(); }
    }
  };
  return { c, draw };
}
function piece(i, im) {
  const H = i.h, W = H * im.naturalWidth / im.naturalHeight, x = i.x - W / 2 + (i.dx ? (i.flip ? -1 : 1) * i.dx * W * .5 : 0), y = i.c ? i.y - H / 2 : i.y - H * (1 - (i.foot || 0)); let inner;
  if (i.how === "stack") { // floor by floor, from the ground up
    const n = i.n || 4; inner = h("div", { class: "hp-in" }, span(n, (k) => h("i", { class: "hp-floor", style: { top: k / n * 100 + "%", height: 100 / n + .3 + "%", backgroundImage: `url(${src(i.p)})`, backgroundSize: `100% ${n * 100 / (1 + n * .003)}%`, backgroundPosition: `0 ${n > 1 ? k / (n - 1) * 100 : 0}%`, "--t": `${i.t + (n - 1 - k) * .13}s` } })));
  } else inner = h("img", { class: "hp-in", src: src(i.p), alt: "", draggable: "false" });
  if (i.flip || i.upside) inner.style.transform = `scale(${i.flip ? -1 : 1}, ${i.upside ? -1 : 1})`;
  const kids = [inner]; if (i.gem != null) kids.push(h("img", { class: "hp-gem", src: src("big" + i.gem), alt: "" }));
  const at = i.at && i.flip ? i.at.replace(/^(\d+)%/, (_, v) => 100 - v + "%") : i.at;
  return h("div", { class: `hp-p hp-${i.how}`, style: { left: x + "px", top: y + "px", width: W + "px", height: H + "px", "--t": i.t + "s", "--turn": (i.turn || 0) + "deg", "--from": (i.from || 0) + (i.how === "slide" ? "" : "deg"), "--spin": (i.spin || 0) + "deg", "--mx": 640 - i.x + "px", "--my": 330 - (i.c ? i.y : i.y - H / 2) + "px", transformOrigin: at || "" } }, i.idle ? h("div", { class: "hp-idle hp-i-" + i.idle }, kids) : kids);
}
const STARS = [[150, 96, 30], [1130, 88, 34], [92, 300, 24], [1190, 296, 26], [470, 60, 20], [826, 52, 22], [96, 470, 20], [1182, 476, 22]];

/** Picture `id`. ready: it can be shown (false: a piece is missing); go(): the fans open; draw(t): or put them at t seconds yourself. */
export function pop(id) {
  const el = h("div", { class: "hp hp-of-" + id, "aria-hidden": "true" }), fans = [];
  const ready = Promise.all(names(id).map(get)).then((all) => {
    if (!all.every(Boolean)) return false;
    const by = Object.fromEntries(names(id).map((n, k) => [n, all[k]]));
    el.append(h("i", { class: "hp-light" }), ...ART[id].map((i) => {
      if (i.f) { const q = openFan(i, by[i.f]); fans.push(q); return q.c; } if (i.p) return piece(i, by[i.p]);
      if (i.beam) return h("i", { class: "hp-beam", style: { "--t": i.t + "s" } }); if (i.rope) return h("i", { class: "hp-rope" });
      if (i.laser) return h("i", { class: "hp-laser", style: { top: i.y + "px", transform: `rotate(${i.laser}deg)`, "--t": i.t + "s" } });
      return h("div", { class: "hp-rain" }, span(26, (k) => h("i", { style: { left: `${(k * 61.8) % 100}%`, "--t": `${(k * .37) % .9}s` } })));
    }), ...STARS.map(([x, y, s], k) => h("i", { class: "hp-star", style: { left: x - s + "px", top: y - s + "px", width: s * 2 + "px", height: s * 2 + "px", "--t": 1.2 + k * .37 % 2 + "s" } })));
    return true;
  });
  const draw = (t) => fans.forEach((q) => q.draw(t)), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return { el, ready, draw, go() { if (still) return draw(9); const t0 = performance.now(), tick = () => { const t = (performance.now() - t0) / 1000; draw(t); if (t < 1.4) requestAnimationFrame(tick); }; tick(); } };
}
