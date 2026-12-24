/* A box of props for question drawings (qpics7.js on). Every prop is drawn round 0,0 at about ±50 and placed with
   (x, y, scale, colour, rotation). Colours are single letters (R red, B blue...) and follow the casino look being drawn:
   call pen(o, ln, C) first, which qpics7.js does for every drawing. */
import { star as starD, T, leaf } from "./qpics-kit.js";
import { kit as makeKit } from "./qpics6.js";

export let o, ln, C, k, W, K, R, B, G, Y, O, Z, A, S, P, U, E, D;
export const pen = (o2, ln2, C2) => {
  o = o2; ln = ln2; C = C2; k = makeKit(o, ln, C);
  W = C.white; K = C.dark; R = C.red; B = C.blue; G = C.green; Y = C.yellow; O = C.orange; Z = C.brown;
  A = C.grey; S = C.sky; P = C.pink; U = C.purple; E = C.cream; D = C.gold;
};
export const n = (c, f) => Array.from({ length: c }, (_, i) => f(i)).join("");
const via = (name) => (...a) => k[name](...a);
export const [c, e, r, p, line, dash, dot, q, g, tw, sc, sea, hill, sun, moon, cloud, mtn, tree, pine, palm, house, city, castle, temple, globe,
  ship, boat, liner, plane, car, f1, train, bike, moto, rocket, man, run, bird, fish, dog, horse, cat, book, open, paper, scroll, crown, glass,
  bottle, bowl, plate, flask, lens, clock, cal, pin, medal, cup, soccer, bball, tball, footy, cball, golf, racq, bat, stumps, goal, hoop, glove,
  shirt, belt, note, mic, vinyl, gtr, agtr, keys, drums, synth, disco, tv, clap, heart, flame, drop, bolt, say, frame, sword, shield, helm, hat,
  specs, phone, chess, skate, boot, dancer, wch, lab, fr, fp] = ["c", "e", "r", "p", "l", "dash", "dot", "q", "g", "tw", "sc", "sea", "hill",
  "sun", "moon", "cloud", "mtn", "tree", "pine", "palm", "house", "city", "castle", "temple", "globe", "ship", "boat", "liner", "plane", "car",
  "f1", "train", "bike", "moto", "rocket", "man", "run", "bird", "fish", "dog", "horse", "cat", "book", "open", "paper", "scroll", "crown",
  "glass", "bottle", "bowl", "plate", "flask", "lens", "clock", "cal", "pin", "medal", "cup", "soccer", "bball", "tball", "footy", "cball",
  "golf", "racq", "bat", "stumps", "goal", "hoop", "glove", "shirt", "belt", "note", "mic", "vinyl", "gtr", "agtr", "keys", "drums", "synth",
  "disco", "tv", "clap", "heart", "flame", "drop", "bolt", "say", "frame", "sword", "shield", "helm", "hat", "specs", "phone", "chess",
  "skate", "boot", "dancer", "wch", "lab", "fr", "fp"].map(via);
export const st = (x, y, s = 20, f) => k.star(x, y, s, f ?? D);
/* A dead-straight upright or level line has no width or no height, so the foil looks lose it: draw it as a thin bar. */
export const l = (d, w = 4, f) => {
  const m = typeof d === "string" && d.match(/^M(-?[\d.]+) (-?[\d.]+) L(-?[\d.]+) (-?[\d.]+)$/);
  if (!m) return line(d, w, f);
  const [x1, y1, x2, y2] = m.slice(1).map(Number);
  if (x1 !== x2 && y1 !== y2) return line(d, w, f);
  return `<rect x="${Math.min(x1, x2) - w / 2}" y="${Math.min(y1, y2) - w / 2}" width="${Math.abs(x2 - x1) + w}" height="${Math.abs(y2 - y1) + w}" rx="${w / 2}" ${o(f ?? K, 1)}/>`;
};
/* words: light text straight on the background, or tx(..., K) on something pale */
export const tx = (x, y, s, txt, f) => T(x, y, s, f ?? W, txt);
export const lf = (x, y, rot = 0, s = 1) => leaf(o, C, x, y, rot, s);
/* a prop: body(colour) drawn at ±50 */
const prop = (body, def) => (x = 0, y = 0, s = 1, f, rot = 0) => g(x, y, s, rot, body(f ?? C[def]));

/* ---- animals ---- */
export const whale = prop((f) => p("M-60 6 Q-58 -34 -10 -34 Q34 -32 44 2 Q58 0 60 -18 L76 -30 L70 -8 L84 4 L62 8 Q50 34 0 34 Q-50 34 -60 6 Z", f) + p("M-56 14 Q-20 26 14 18 Q-4 34 -20 33 Q-48 30 -56 14 Z", W, 3) + dot(-38, -4) + l("M-20 -36 Q-20 -56 -34 -58 M-20 -36 Q-18 -56 -4 -58", 4, S), "blue");
export const shark = prop((f) => p("M-64 4 Q-30 -26 10 -20 L22 -44 L34 -16 Q50 -10 62 0 L80 -20 L76 24 L58 8 Q10 26 -30 18 Z", f) + p("M-60 6 Q-30 14 0 16 Q-20 22 -34 18 Z", W, 2) + dot(-42, -4) + l("M-22 -8 l-2 12 M-14 -8 l-2 12", 3), "grey");
export const octo = prop((f) => p("M-30 0 Q-36 -50 0 -52 Q36 -50 30 0 Q34 10 46 8 M-30 0", f) + n(5, (i) => l(`M${-24 + i * 12} 0 Q${-44 + i * 22} 24 ${-38 + i * 19} 46`, 9, f)) + c(-11, -22, 8, W, 3) + c(11, -22, 8, W, 3) + dot(-10, -21) + dot(12, -21), "pink");
export const turtle = prop((f) => p("M-44 10 Q-40 -34 0 -36 Q40 -34 44 10 Z", f) + e(56, -4, 14, 11, f) + r(-36, 10, 18, 16, f) + r(16, 10, 18, 16, f) + l("M-20 8 L-10 -14 L12 -14 L22 8 M-10 -14 L-18 -28 M12 -14 L20 -28", 3) + dot(60, -7, 3), "green");
export const eleph = prop((f) => p("M-54 40 L-54 -10 Q-50 -40 -10 -38 L20 -38 Q52 -36 52 -6 L54 34 L44 36 L38 6 L26 4 L24 40 L8 40 L6 14 L-26 14 L-28 40 Z", f) + p("M6 -30 Q-14 -10 8 6 Q28 0 26 -26 Z", f) + dot(36, -18, 3) + p("M40 0 L58 8 L42 8 Z", W, 2), "grey");
export const bear = prop((f) => c(-28, -30, 13, f) + c(28, -30, 13, f) + c(0, 0, 40, f) + e(0, 14, 18, 14, E, 0, 3) + dot(-14, -8) + dot(14, -8) + e(0, 7, 7, 5, K, 0, 2), "brown");
export const panda = prop(() => c(-28, -30, 13, K) + c(28, -30, 13, K) + c(0, 0, 40, W) + e(-15, -6, 10, 12, K, 20, 2) + e(15, -6, 10, 12, K, -20, 2) + dot(-14, -8, 3, "#fff") + dot(14, -8, 3, "#fff") + e(0, 12, 6, 4, K, 0, 2), "white");
export const pig = prop((f) => p("M-30 -24 L-34 -48 L-12 -34 Z M30 -24 L34 -48 L12 -34 Z", f) + c(0, 0, 38, f) + e(0, 10, 16, 11, P) + dot(-6, 10, 3) + dot(6, 10, 3) + dot(-15, -10) + dot(15, -10), "pink");
export const cow = prop((f) => p("M-24 -28 Q-44 -34 -42 -52 M24 -28 Q44 -34 42 -52", f, 7) + e(-38, -14, 14, 7, f) + e(38, -14, 14, 7, f) + p("M-26 -28 L26 -28 L20 24 L-20 24 Z", f) + p("M-26 -28 L-4 -28 L-10 -4 L-25 -8 Z", K, 2) + e(0, 26, 25, 15, P) + dot(-9, 26, 3) + dot(9, 26, 3) + dot(-13, -8) + dot(13, -8), "white");
export const sheep = prop((f) => n(8, (i) => c(Math.cos(i * .785) * 32, Math.sin(i * .785) * 20 - 6, 16, f)) + c(0, -6, 28, f, 0) + r(-22, 20, 9, 24, K) + r(14, 20, 9, 24, K) + e(38, -10, 13, 17, K) + dot(42, -14, 3, "#fff"), "white");
export const rabbit = prop((f) => e(-13, -38, 9, 26, f, -8) + e(13, -38, 9, 26, f, 8) + c(0, 4, 32, f) + dot(-11, 0) + dot(11, 0) + e(0, 12, 5, 4, P, 0, 2) + l("M0 16 L0 22 M-8 14 L-28 10 M8 14 L28 10", 3), "white");
export const mouse = prop((f) => c(-24, -24, 18, f) + c(24, -24, 18, f) + p("M-28 -6 Q0 -34 28 -6 Q20 34 0 38 Q-20 34 -28 -6 Z", f) + dot(-10, 2) + dot(10, 2) + c(0, 36, 5, P, 3), "grey");
export const lion = prop((f) => n(12, (i) => g(0, 0, 1, i * 30, e(0, -40, 11, 16, O))) + c(0, 0, 36, f) + dot(-13, -6) + dot(13, -6) + p("M-7 6 L7 6 L0 14 Z", K, 2) + l("M0 14 Q-8 24 -14 16 M0 14 Q8 24 14 16", 3), "yellow");
export const tiger = prop((f) => c(-28, -30, 12, f) + c(28, -30, 12, f) + c(0, 0, 40, f) + e(0, 15, 18, 13, W, 0, 3) + dot(-15, -6) + dot(15, -6) + p("M-6 6 L6 6 L0 13 Z", P, 2) + l("M0 -38 L0 -22 M-10 -36 L-6 -24 M10 -36 L6 -24 M-38 -2 L-26 2 M-36 12 L-25 12 M38 -2 L26 2 M36 12 L25 12", 5), "orange");
export const monkey = prop((f) => c(-36, -4, 13, f) + c(36, -4, 13, f) + c(0, -4, 36, f) + p("M-24 -8 Q-20 -26 0 -14 Q20 -26 24 -8 Q28 26 0 28 Q-28 26 -24 -8 Z", E, 3) + dot(-10, -6) + dot(10, -6) + l("M-12 12 Q0 22 12 12", 4), "brown");
export const peng = prop(() => e(0, 0, 30, 44, K) + e(0, 8, 20, 32, W, 0, 2) + dot(-9, -26, 4, "#fff") + dot(9, -26, 4, "#fff") + p("M-7 -20 L7 -20 L0 -10 Z", O, 3) + e(-12, 44, 11, 5, O) + e(12, 44, 11, 5, O), "dark");
export const duck = prop((f) => p("M-46 6 Q-44 34 0 34 Q44 34 40 4 L34 -14 Q38 -44 14 -44 Q-10 -42 -4 -10 Q-26 0 -46 6 Z", f) + p("M36 -34 L58 -26 L36 -18 Z", O) + dot(20, -30) + l("M-24 12 Q-4 24 14 10", 3), "yellow");
export const owl = prop((f) => p("M-30 -40 L-18 -32 L18 -32 L30 -40 L32 10 Q30 46 0 46 Q-30 46 -32 10 Z", f) + c(-13, -12, 13, W) + c(13, -12, 13, W) + dot(-12, -12, 6) + dot(12, -12, 6) + p("M-5 0 L5 0 L0 10 Z", O, 3) + l("M-12 20 l6 6 l6 -6 l6 6 l6 -6", 3), "brown");
export const eagle = prop((f) => p("M0 -10 Q-34 -44 -70 -30 Q-52 0 -14 14 L-10 38 L10 38 L14 14 Q52 0 70 -30 Q34 -44 0 -10 Z", f) + c(0, -14, 13, W) + p("M-5 -12 L5 -12 L0 0 Z", Y, 3), "brown");
export const crab = prop((f) => l("M-30 10 L-52 26 M-26 18 L-40 38 M30 10 L52 26 M26 18 L40 38 M-32 -4 L-48 -20 M32 -4 L48 -20", 6, f) + c(-52, -28, 12, f) + c(52, -28, 12, f) + e(0, 4, 36, 22, f) + dot(-10, -4) + dot(10, -4), "red");
export const frog = prop((f) => c(-18, -26, 13, f) + c(18, -26, 13, f) + e(0, 6, 40, 30, f) + dot(-18, -27, 5) + dot(18, -27, 5) + l("M-22 8 Q0 24 22 8", 4) + e(-34, 32, 16, 7, f) + e(34, 32, 16, 7, f), "green");
export const snake = prop((f) => l("M-54 30 Q-34 4 -14 26 T26 22 Q50 6 30 -14 Q14 -26 30 -40", 15, K) + l("M-54 30 Q-34 4 -14 26 T26 22 Q50 6 30 -14 Q14 -26 30 -40", 9, f) + e(36, -44, 14, 10, f) + dot(40, -47, 3) + l("M50 -44 L62 -46", 3, R), "green");
export const spider = prop((f) => l("M-16 -4 L-44 -26 L-56 -6 M-18 6 L-50 4 L-58 26 M16 -4 L44 -26 L56 -6 M18 6 L50 4 L58 26", 4, f === K ? A : f) + c(0, 8, 22, f) + c(0, -18, 12, f) + dot(-4, -20, 2.5, "#fff") + dot(4, -20, 2.5, "#fff"), "dark");
export const bee = prop((f) => e(-8, -24, 13, 20, W, -20) + e(14, -24, 13, 20, W, 20) + e(0, 6, 36, 22, f) + l("M-12 -14 L-12 26 M4 -16 L4 28", 7) + dot(26, 0) + l("M30 -12 L40 -24", 3), "yellow");
export const bfly = prop((f) => p("M0 -4 Q-50 -56 -52 -10 Q-48 8 0 4 Q-40 14 -30 40 Q-10 44 0 10 Q10 44 30 40 Q40 14 0 4 Q48 8 52 -10 Q50 -56 0 -4 Z", f) + c(-32, -14, 7, Y, 3) + c(32, -14, 7, Y, 3) + e(0, 6, 5, 24, K, 0, 2) + l("M0 -18 L-10 -36 M0 -18 L10 -36", 3), "purple");
export const bug = prop((f) => l("M-24 -8 L-42 -18 M-26 8 L-46 8 M-22 22 L-38 34 M24 -8 L42 -18 M26 8 L46 8 M22 22 L38 34", 4) + c(0, -26, 14, K) + e(0, 8, 28, 30, f) + l("M0 -20 L0 38", 4) + dot(-12, 0, 5) + dot(12, 0, 5) + dot(-11, 20, 5) + dot(11, 20, 5), "red");
export const snail = prop((f) => p("M-52 32 Q-10 22 30 28 L38 -10 Q50 -14 50 0 L48 32 Z", E) + c(-6, 4, 28, f) + l("M-6 4 q8 -4 8 6 q-4 12 -18 4 q-10 -14 4 -24 q18 -6 24 10", 4) + l("M40 -10 L36 -28 M48 -8 L52 -26", 3), "orange");
export const roo = prop((f) => p("M-60 40 Q-30 44 -16 26 Q-30 0 -6 -12 Q10 -20 14 -40 L10 -58 L22 -50 L34 -44 L44 -32 L28 -26 Q26 -6 18 4 L34 14 L28 20 L14 14 Q14 28 6 32 L22 40 L-10 42 Z", f) + dot(28, -39, 3), "orange");
export const koala = prop((f) => c(-32, -20, 18, f) + c(32, -20, 18, f) + c(-32, -20, 9, P, 2) + c(32, -20, 9, P, 2) + c(0, 0, 34, f) + e(0, 4, 9, 13, K, 0, 2) + dot(-15, -6) + dot(15, -6) + l("M-8 22 Q0 28 8 22", 3), "grey");
export const croc = prop((f) => p("M-70 10 L-60 -2 L-10 -6 Q0 -18 12 -8 L40 -8 L72 18 L30 20 L26 30 L16 30 L14 20 L-10 20 L-14 30 L-24 30 L-26 18 Z", f) + l("M-64 8 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6", 3, W) + dot(0, -8, 3), "green");
export const dino = prop((f) => p("M-66 10 Q-40 20 -30 -4 Q-20 -24 6 -20 Q20 -20 20 -44 Q24 -62 48 -56 L62 -46 L58 -38 L38 -36 Q36 0 18 14 L18 40 L6 40 L4 20 L-12 20 L-14 40 L-26 40 L-28 18 Q-50 26 -66 10 Z", f) + dot(44, -50, 3) + l("M26 -8 L38 0", 5), "green");
export const camel = prop((f) => p("M-46 40 L-44 0 Q-40 -44 -22 -10 Q-8 -44 8 -6 Q26 -4 28 -40 L50 -44 L56 -34 L40 -28 Q40 10 18 14 L20 40 L10 40 L6 14 L-30 14 L-34 40 Z", f) + dot(42, -38, 3), "gold");
export const giraf = prop((f) => p("M-34 50 L-32 6 Q-28 -4 0 -4 L18 -56 L40 -54 L40 -44 L28 -42 L16 10 L16 50 L8 50 L4 20 L-20 20 L-26 50 Z", f) + l("M20 -56 L18 -66 M28 -56 L28 -66", 4) + dot(28, -49, 3) + n(4, (i) => c([-22, -6, 10, 16][i], [6, 10, -8, -28][i], 4, Z, 2)), "yellow");
export const bat2 = prop((f) => p("M0 -14 L-8 -26 L-12 -10 Q-40 -30 -66 -6 Q-50 -4 -46 12 Q-32 2 -22 14 Q-10 8 0 26 Q10 8 22 14 Q32 2 46 12 Q50 -4 66 -6 Q40 -30 12 -10 L8 -26 Z", f) + dot(-5, -6, 3, "#fff") + dot(5, -6, 3, "#fff"), "purple");
export const squid = prop((f) => p("M0 -58 L26 -24 L16 -22 L16 10 L-16 10 L-16 -22 L-26 -24 Z", f) + n(5, (i) => l(`M${-12 + i * 6} 10 Q${-26 + i * 13} 30 ${-16 + i * 8} 54`, 5, f)) + dot(-7, 0) + dot(7, 0), "pink");
/* ---- food ---- */
export const apple = prop((f) => p("M0 -22 Q-40 -40 -40 4 Q-34 42 -10 40 Q0 36 10 40 Q34 42 40 4 Q40 -40 0 -22 Z", f) + l("M0 -22 Q0 -38 8 -46", 5, Z) + lf(4, -34, -20, 1), "red");
export const orng = prop((f) => c(0, 0, 38, f) + n(3, (i) => dot(-14 + i * 14, 8 - i * 8, 2)) + lf(0, -36, -30, 1.1), "orange");
export const banana = prop((f) => p("M-44 -28 Q-34 34 34 30 L42 22 Q-6 20 -30 -34 L-32 -44 L-42 -42 Z", f), "yellow");
export const grapes = prop((f) => n(9, (i) => c([-26, 0, 26, -26, 0, 26, -13, 13, 0][i], [-16, -18, -16, 6, 6, 6, 24, 24, 42][i], 14, f)) + l("M0 -30 L4 -50", 5, Z) + lf(4, -40, -10, 1.2), "purple");
export const berry = prop((f) => p("M0 44 Q-40 14 -34 -14 Q0 -30 34 -14 Q40 14 0 44 Z", f) + p("M-26 -20 L0 -34 L26 -20 L10 -10 L0 -18 L-10 -10 Z", G, 3) + n(5, (i) => dot([-16, 0, 16, -8, 8][i], [0, 6, 0, 20, 20][i], 2.5, "#fff")), "red");
export const carrot = prop((f) => p("M-20 -24 Q0 -34 20 -24 Q14 20 0 54 Q-14 20 -20 -24 Z", f) + l("M0 -28 L-14 -54 M0 -28 L0 -58 M0 -28 L14 -54", 6, G) + l("M-14 -4 L0 -2 M12 12 L2 14", 3), "orange");
export const chilli = prop((f) => p("M20 -30 Q36 10 -40 40 Q-4 14 -4 -26 Q8 -38 20 -30 Z", f) + l("M8 -32 Q10 -48 22 -52", 7, G), "red");
export const mush = prop((f) => p("M-14 4 L-10 44 L10 44 L14 4 Z", E) + p("M-46 8 Q-40 -40 0 -40 Q40 -40 46 8 Z", f) + c(-18, -12, 6, W, 2) + c(10, -22, 7, W, 2) + c(24, -4, 5, W, 2), "red");
export const egg = prop((f) => p("M0 -44 Q32 -20 32 10 Q30 42 0 42 Q-30 42 -32 10 Q-32 -20 0 -44 Z", f), "cream");
export const bread = prop((f) => p("M-44 -8 Q-56 -34 -24 -36 L24 -36 Q56 -34 44 -8 L44 36 L-44 36 Z", f) + p("M-34 -8 Q-42 -26 -20 -27 L20 -27 Q42 -26 34 -8 L34 27 L-34 27 Z", E, 2), "brown");
export const cheese = prop((f) => p("M-50 -4 L30 -36 Q50 -24 50 -4 Z", f) + r(-50, -4, 100, 36, f, 2) + c(-24, 14, 7, O, 3) + c(8, 20, 5, O, 3) + c(28, 10, 8, O, 3), "yellow");
export const pizza = prop(() => p("M-42 -32 Q0 -50 42 -32 L0 50 Z", Y) + p("M-46 -30 Q0 -54 46 -30 L42 -20 Q0 -40 -42 -20 Z", Z) + c(-12, -10, 8, R, 3) + c(14, -8, 8, R, 3) + c(0, 16, 8, R, 3), "yellow");
export const burger = prop(() => p("M-46 -8 Q-44 -42 0 -42 Q44 -42 46 -8 Z", O) + r(-50, -8, 100, 10, G) + r(-46, 2, 92, 14, Z) + p("M-46 16 L46 16 Q46 36 30 36 L-30 36 Q-46 36 -46 16 Z", O) + n(4, (i) => dot(-24 + i * 16, -26 + (i % 2) * 6, 2.5, "#fff")), "orange");
export const icec = prop((f) => p("M-24 0 L0 56 L24 0 Z", Z) + c(-14, -10, 20, f) + c(14, -10, 20, W) + c(0, -32, 20, f), "pink");
export const cake = prop((f) => r(-46, 0, 92, 38, f, 6) + p("M-46 10 L-46 -4 Q-46 -10 -40 -10 L40 -10 Q46 -10 46 -4 L46 10 Q34 22 23 10 Q12 22 0 10 Q-12 22 -23 10 Q-34 22 -46 10 Z", W, 3) + n(3, (i) => r(-27 + i * 24, -32, 6, 22, S, 2, 3) + c(-24 + i * 24, -38, 5, Y, 2)), "pink");
export const mug = prop((f) => r(-34, -26, 60, 60, f, 8) + l("M26 -14 Q52 -14 48 6 Q44 22 26 20", 8, f) + l("M-20 -36 q8 -10 0 -20 M0 -36 q8 -10 0 -20", 4, W), "white");
export const pot = prop((f) => r(-44, -16, 88, 54, f, 8) + r(-50, -26, 100, 12, f, 6) + c(0, -34, 7, f) + l("M-44 0 L-60 0 M44 0 L60 0", 8), "grey");
export const pan = prop((f) => e(-14, 0, 42, 30, f) + e(-14, 0, 32, 21, K, 0, 2) + r(26, -6, 50, 12, Z), "grey");
export const cutl = prop(() => l("M-20 -44 L-20 44 M-32 -44 L-32 -20 Q-20 -8 -8 -20 L-8 -44", 6, W) + p("M16 -46 Q34 -30 30 6 L22 6 L22 44 L14 44 Z", W, 3), "white");
export const candy = prop((f) => p("M-24 0 L-52 -18 L-48 0 L-52 18 Z M24 0 L52 -18 L48 0 L52 18 Z", f) + c(0, 0, 26, f) + l("M-14 -20 Q4 0 -14 20 M4 -25 Q22 0 4 25", 5, W), "red");
export const lolly = prop((f) => l("M0 0 L0 56", 6, W) + c(0, -16, 30, f) + l("M0 -16 q8 -6 8 6 q-6 12 -20 2 q-8 -18 10 -24 q24 0 20 22", 4, W), "red");
export const wheat = prop((f) => l("M0 54 L0 -30", 4, f) + n(4, (i) => e(-10, -30 + i * 16, 6, 11, f, -35, 3) + e(10, -30 + i * 16, 6, 11, f, 35, 3)) + e(0, -46, 6, 12, f, 0, 3), "gold");
export const corn = prop((f) => e(0, -8, 20, 44, f) + l("M-12 -36 L-12 20 M0 -48 L0 30 M12 -36 L12 20 M-19 -20 L19 -20 M-20 -4 L20 -4 M-18 12 L18 12", 2) + p("M-6 48 Q-40 30 -28 -10 Q-10 10 0 44 Q10 10 28 -10 Q40 30 6 48 Z", G), "yellow");
/* ---- nature ---- */
export const flower = prop((f) => l("M0 0 L0 54", 6, G) + lf(0, 36, -30, 1.1) + n(6, (i) => g(0, -10, 1, i * 60, e(0, -20, 10, 15, f))) + c(0, -10, 10, Y), "pink");
export const rose = prop((f) => l("M0 0 L0 56", 5, G) + lf(0, 34, -30, 1) + lf(0, 44, 210, 1) + p("M-24 -20 Q-26 10 0 12 Q26 10 24 -20 L12 -30 L0 -20 L-12 -30 Z", f) + l("M-12 -28 Q0 -8 12 -28 M-22 -14 Q-6 -6 0 10", 3), "red");
export const cactus = prop((f) => p("M-12 50 L-12 10 L-34 10 L-34 -20 L-22 -20 L-22 -4 L-12 -4 L-12 -44 Q0 -58 12 -44 L12 4 L22 4 L22 -12 L34 -12 L34 18 L12 18 L12 50 Z", f) + l("M-3 -30 L-3 -20 M4 -6 L4 4 M-3 22 L-3 32", 3, W), "green");
export const volc = prop((f) => p("M-60 44 L-18 -24 L18 -24 L60 44 Z", f) + p("M-18 -24 L18 -24 L26 -8 L14 2 L8 -8 L0 12 L-8 -8 L-26 -8 Z", R, 3) + l("M0 -32 L0 -56 M-12 -32 L-26 -52 M12 -32 L26 -52", 6, O), "brown");
export const isle = prop(() => p("M-60 20 Q0 -20 60 20 Q0 34 -60 20 Z", Y) + palm(4, 6, .8) + l("M-70 32 q14 -8 28 0 t28 0 t28 0 t28 0 t28 0", 4, S), "yellow");
export const planet = prop((f) => c(0, 0, 32, f) + l("M-26 -12 Q0 -4 27 -14 M-31 4 Q0 14 31 4", 4) + l("M-30 10 Q-66 28 -52 30 Q0 26 54 -18 Q62 -30 32 -14", 6, D), "orange");
export const ball = prop((f) => c(0, 0, 36, f) + e(-12, -10, 7, 5, A, 0, 2) + e(12, 6, 9, 7, A, 0, 2) + e(-8, 18, 5, 4, A, 0, 2), "white");
export const comet = prop((f) => p("M14 14 L-60 -40 L-10 -8 L-50 -54 L24 0 Z", Y) + c(20, 14, 20, f), "sky");
export const rain = prop((f) => cloud(0, -14, 26, f) + l("M-26 14 L-32 34 M-6 14 L-12 34 M14 14 L8 34 M34 14 L28 34", 5, S), "white");
export const snow = prop((f) => n(6, (i) => g(0, 0, 1, i * 60, l("M0 0 L0 -44 M-10 -36 L0 -26 L10 -36", 5, f))), "sky");
export const twist = prop((f) => l("M-46 -40 L46 -40 M-36 -26 L40 -26 M-24 -12 L30 -12 M-14 2 L22 2 M-6 16 L14 16 M0 30 L8 30 M4 44 L6 44", 7, f), "grey");
export const wave = prop((f) => p("M-60 40 Q-50 -40 10 -40 Q44 -36 40 -8 Q26 -26 10 -14 Q-6 8 30 24 L60 40 Z", f) + l("M10 -40 Q44 -36 40 -8", 6, W), "blue");
export const rock = prop((f) => p("M-46 30 L-36 -16 L-8 -36 L28 -26 L46 6 L42 30 Z", f) + l("M-8 -36 L-2 -6 L-36 -16 M-2 -6 L42 8", 3), "grey");
export const gem = prop((f) => p("M-26 -30 L26 -30 L46 -8 L0 42 L-46 -8 Z", f) + l("M-46 -8 L46 -8 M-26 -30 L-14 -8 L0 42 L14 -8 L26 -30 M-14 -8 L0 -30 L14 -8", 3), "sky");
export const fossil = prop((f) => c(0, 0, 40, f) + l("M0 0 q8 -4 8 6 q-6 14 -20 4 q-10 -18 8 -28 q26 -6 30 18 q-2 30 -32 28", 5), "cream");
/* ---- body and medicine ---- */
export const skull = prop((f) => p("M-34 -6 Q-34 -44 0 -44 Q34 -44 34 -6 Q34 12 20 18 L18 38 L-18 38 L-20 18 Q-34 12 -34 -6 Z", f) + c(-13, -6, 9, K, 2) + c(13, -6, 9, K, 2) + p("M-4 10 L4 10 L0 2 Z", K, 2) + l("M-8 26 L-8 38 M0 26 L0 38 M8 26 L8 38", 3), "white");
export const bone = prop((f) => p("M-34 -8 Q-44 -26 -54 -12 Q-64 -2 -52 4 Q-58 18 -44 18 Q-36 18 -34 8 L34 8 Q36 18 44 18 Q58 18 52 4 Q64 -2 54 -12 Q44 -26 34 -8 Z", f), "white");
export const brain = prop((f) => p("M-40 6 Q-52 -10 -36 -22 Q-32 -42 -10 -36 Q4 -46 18 -36 Q38 -38 40 -18 Q54 -6 40 10 Q38 28 18 24 L10 40 L-2 38 L-4 26 Q-32 32 -40 6 Z", f) + l("M-26 -12 q10 -10 18 0 q8 10 18 0 M4 -34 q-6 12 6 16 M-26 8 q12 -8 18 4 M20 6 q-2 -12 16 -10", 4), "pink");
export const tooth = prop((f) => p("M-28 -34 Q0 -22 28 -34 Q42 -10 26 12 Q22 44 12 42 Q6 36 0 14 Q-6 36 -12 42 Q-22 44 -26 12 Q-42 -10 -28 -34 Z", f), "white");
export const eye = prop((f) => p("M-54 0 Q0 -50 54 0 Q0 50 -54 0 Z", W) + c(0, 0, 21, f) + dot(0, 0, 10) + dot(5, -6, 4, "#fff"), "blue");
export const ear = prop((f) => p("M-18 40 Q-34 -44 6 -46 Q40 -40 28 -4 Q20 10 12 20 Q8 46 -10 46 Q-16 46 -18 40 Z", f) + l("M-6 -4 Q-4 -30 10 -28 Q20 -20 10 -4 Q-2 4 2 18", 5), "cream");
export const foot = prop((f) => p("M-20 -40 Q10 -46 14 -10 Q18 20 2 44 Q-18 50 -20 26 Q-16 0 -26 -20 Z", f) + c(-24, -46, 9, f, 3) + c(-8, -52, 7, f, 3) + c(6, -50, 6, f, 3) + c(16, -44, 5, f, 3) + c(22, -34, 5, f, 3), "cream");
export const lips = prop((f) => p("M-50 0 Q-20 -30 0 -16 Q20 -30 50 0 Q20 34 0 32 Q-20 34 -50 0 Z", f) + p("M-38 0 Q0 -8 38 0 Q0 14 -38 0 Z", W, 3), "red");
export const pill = prop((f) => g(0, 0, 1, -30, r(-46, -18, 92, 36, W, 18) + p("M0 -18 L28 -18 Q46 -18 46 0 Q46 18 28 18 L0 18 Z", f)), "red");
export const syr = prop((f) => g(0, 0, 1, 45, r(-14, -34, 28, 60, W) + r(-14, -4, 28, 30, f) + l("M0 26 L0 58 M0 -34 L0 -54 M-14 -54 L14 -54", 5, A)), "green");
export const steth = prop(() => l("M-28 -46 L-28 -20 Q-28 6 -6 6 Q16 6 16 -20 L16 -46 M-6 6 L-6 24 Q-6 44 14 44 Q36 44 36 22", 7, A) + c(36, 12, 12, R), "red");
export const plast = prop((f) => g(0, 0, 1, -30, r(-52, -17, 104, 34, f, 17) + r(-18, -17, 36, 34, E, 2, 3) + n(4, (i) => dot(-6 + (i % 2) * 12, -6 + (i >> 1) * 12, 2.5))), "orange");
export const therm = prop((f) => r(-9, -54, 18, 80, W, 9) + c(0, 34, 19, f) + r(-3, -20, 6, 50, f, 3, 0) + l("M14 -40 L24 -40 M14 -22 L24 -22 M14 -4 L24 -4", 4, W), "red");
export const dna = prop(() => l("M-22 -56 Q30 -28 0 0 T22 56", 7, R) + l("M22 -56 Q-30 -28 0 0 T-22 56", 7, S) + l("M-14 -44 L14 -44 M-12 -24 L12 -24 M-12 24 L12 24 M-14 44 L14 44", 4, W), "red");
export const lungs = prop((f) => l("M0 -52 L0 -20 M0 -20 L-16 -8 M0 -20 L16 -8", 8, E) + p("M-10 -10 Q-34 -40 -46 10 Q-52 44 -34 42 Q-10 36 -10 -10 Z M10 -10 Q34 -40 46 10 Q52 44 34 42 Q10 36 10 -10 Z", f), "pink");
export const cell = prop((f) => e(0, 0, 54, 42, f) + c(8, 2, 16, U) + dot(8, 2, 5) + e(-28, -12, 10, 6, O, 20, 3) + e(-20, 20, 10, 6, O, -20, 3) + dot(34, -18, 4) + dot(36, 18, 4), "green");
export const germ = prop((f) => n(8, (i) => g(0, 0, 1, i * 45, l("M0 -28 L0 -44", 5, f) + c(0, -46, 5, f, 3))) + c(0, 0, 30, f) + c(-8, -6, 6, W, 2) + c(10, 8, 5, W, 2), "green");
/* ---- tools and objects ---- */
export const cam = prop((f) => r(-46, -24, 92, 58, f, 8) + r(-20, -38, 34, 16, f, 4) + c(0, 6, 22, W) + c(0, 6, 13, S) + c(34, -12, 5, R, 2), "dark");
export const movcam = prop((f) => c(-22, -34, 20, f) + c(18, -34, 20, f) + dot(-22, -34, 6) + dot(18, -34, 6) + r(-40, -16, 70, 46, K) + p("M30 0 L54 -14 L54 28 L30 14 Z", A), "grey");
export const reel = prop((f) => c(0, 0, 42, f) + n(5, (i) => c(Math.sin(i * 1.2566) * 24, -Math.cos(i * 1.2566) * 24, 10, K, 3)) + c(0, 0, 6, K, 2), "grey");
export const mask = prop((f) => p("M-36 -36 Q0 -24 36 -36 Q42 20 0 44 Q-42 20 -36 -36 Z", f) + e(-15, -8, 8, 6, K, 0, 2) + e(15, -8, 8, 6, K, 0, 2) + p("M-16 14 Q0 32 16 14 Z", K, 2), "white");
export const sad = prop((f) => p("M-36 -36 Q0 -24 36 -36 Q42 20 0 44 Q-42 20 -36 -36 Z", f) + e(-15, -8, 8, 6, K, 0, 2) + e(15, -8, 8, 6, K, 0, 2) + l("M-14 24 Q0 10 14 24", 5) + drop(-16, 10, .4), "sky");
export const popc = prop((f) => n(5, (i) => c(-26 + i * 13, -30 + (i % 2) * 6 - 4, 12, Y, 3)) + p("M-36 -22 L36 -22 L26 44 L-26 44 Z", W) + p("M-36 -22 L-20 -22 L-14 44 L-26 44 Z M-4 -22 L10 -22 L8 44 L-3 44 Z M24 -22 L36 -22 L26 44 L18 44 Z", f, 2), "red");
export const tick = prop((f) => g(0, 0, 1, -12, p("M-50 -24 L50 -24 L50 -8 Q38 0 50 8 L50 24 L-50 24 L-50 8 Q-38 0 -50 -8 Z", f) + st(0, 0, 14, R)), "gold");
export const candle = prop((f) => r(-12, -14, 24, 56, f, 3) + l("M0 -14 L0 -24", 4) + p("M0 -52 Q14 -34 0 -24 Q-14 -34 0 -52 Z", Y) + e(0, 44, 28, 7, D), "white");
export const gift = prop((f) => r(-38, -14, 76, 54, f) + r(-44, -28, 88, 18, f) + r(-8, -28, 16, 68, Y, 0, 3) + p("M0 -28 Q-30 -56 -30 -34 Q-24 -28 0 -28 Q24 -28 30 -34 Q30 -56 0 -28 Z", Y), "red");
export const brolly = prop((f) => l("M0 -44 L0 36 Q0 50 -14 46", 6) + p("M-52 0 Q-48 -46 0 -46 Q48 -46 52 0 Q38 -12 26 0 Q14 -12 0 0 Q-14 -12 -26 0 Q-38 -12 -52 0 Z", f), "red");
export const hammer = prop((f) => g(0, 0, 1, 30, r(-6, -20, 12, 74, Z) + p("M-32 -42 L20 -42 Q38 -38 40 -26 L20 -20 L-32 -20 Z", f)), "grey");
export const axe = prop((f) => g(0, 0, 1, 20, r(-5, -50, 10, 104, Z) + p("M5 -46 Q40 -56 44 -20 Q30 -30 5 -20 Z", f)), "grey");
export const saw = prop((f) => p("M-50 -10 L30 -20 L30 14 L-50 0 Z", f) + r(28, -26, 26, 46, Z, 8) + l("M-44 4 l8 6 l8 -4 l8 8 l8 -4 l8 6 l8 -4 l8 6 l8 -4", 3), "white");
export const spade = prop((f) => r(-4, -52, 8, 60, Z, 2) + l("M-14 -52 L14 -52", 7) + p("M-22 4 L22 4 L20 36 Q0 56 -20 36 Z", f), "grey");
export const gear = prop((f) => n(8, (i) => g(0, 0, 1, i * 45, r(-9, -46, 18, 20, f, 2))) + c(0, 0, 33, f) + c(0, 0, 13, K), "grey");
export const magnet = prop((f) => p("M-38 40 L-38 -4 Q-36 -42 0 -42 Q36 -42 38 -4 L38 40 L16 40 L16 -2 Q14 -20 0 -20 Q-14 -20 -16 -2 L-16 40 Z", f) + r(-38, 24, 22, 16, W, 0) + r(16, 24, 22, 16, W, 0), "red");
export const batt = prop((f) => r(-24, -36, 48, 78, f, 6) + r(-10, -46, 20, 10, A, 2) + tx(0, 12, 34, "+", W), "green");
export const bulb = prop((f) => p("M-14 22 Q-36 0 -30 -20 Q-20 -46 0 -46 Q20 -46 30 -20 Q36 0 14 22 Z", f) + r(-14, 22, 28, 20, A) + l("M-8 18 L-10 -8 L0 0 L10 -8 L8 18", 3), "yellow");
export const scope = prop((f) => g(0, -14, 1, -30, r(-46, -14, 60, 28, f) + r(14, -10, 34, 20, A) + r(-54, -18, 10, 36, D)) + l("M0 0 L-24 48 M0 0 L24 48 M0 0 L0 48", 6), "red");
export const micro = prop((f) => r(-34, 36, 68, 12, f) + l("M20 36 Q46 0 10 -20", 11, f) + g(0, -14, 1, 20, r(-10, -34, 20, 46, W) + r(-7, 12, 14, 12, A)) + r(-26, 14, 40, 7, K), "blue");
export const key = prop((f) => c(-30, 0, 20, f) + c(-30, 0, 8, K, 3) + p("M-10 -6 L50 -6 L50 18 L40 18 L40 6 L30 6 L30 14 L20 14 L20 6 L-10 6 Z", f), "gold");
export const lock = prop((f) => l("M-20 -8 L-20 -24 Q-18 -46 0 -46 Q18 -46 20 -24 L20 -8", 9, A) + r(-32, -10, 64, 50, f, 6) + c(0, 10, 7, K, 2) + r(-3, 12, 6, 16, K, 1, 0), "gold");
export const coin = prop((f) => c(0, 0, 32, f) + c(0, 0, 23, f, 3) + tx(0, 12, 34, "$", K), "gold");
export const cash = prop((f) => r(-50, -26, 100, 52, f) + c(0, 0, 16, W, 3) + tx(0, 9, 24, "$", K) + dot(-36, 0, 5) + dot(36, 0, 5), "green");
export const die = prop((f) => r(-32, -32, 64, 64, f, 12) + n(5, (i) => dot([-15, 15, 0, -15, 15][i], [-15, -15, 0, 15, 15][i], 6)), "white");
export const card = prop((f) => r(-28, -40, 56, 80, W, 7) + heart(0, 4, .5, f), "red");
export const box = prop((f) => p("M-40 -16 L0 -34 L40 -16 L40 26 L0 46 L-40 26 Z", f) + l("M-40 -16 L0 4 L40 -16 M0 4 L0 46", 5), "brown");
export const chest = prop((f) => p("M-46 -8 Q-46 -40 0 -40 Q46 -40 46 -8 Z", f) + r(-46, -8, 92, 44, f) + l("M-46 -8 L46 -8", 6, D) + r(-9, -16, 18, 20, D), "brown");
export const bag = prop((f) => l("M-16 -26 Q-16 -46 0 -46 Q16 -46 16 -26", 7) + r(-44, -26, 88, 62, f, 8) + l("M-44 -4 L44 -4", 4) + r(-7, -10, 14, 12, D, 2, 3), "brown");
export const sack = prop((f) => p("M-14 -30 L-22 -46 L22 -46 L14 -30 Q48 0 38 38 L-38 38 Q-48 0 -14 -30 Z", f) + l("M-16 -30 L16 -30", 6, R), "brown");
export const bucket = prop((f) => l("M-34 -20 Q0 -66 34 -20", 5) + p("M-38 -22 L38 -22 L28 40 L-28 40 Z", f) + e(0, -22, 38, 9, W), "blue");
export const barrel = prop((f) => p("M-28 -42 L28 -42 Q42 0 28 42 L-28 42 Q-42 0 -28 -42 Z", f) + l("M-33 -22 L33 -22 M-33 22 L33 22", 7, A), "brown");
export const chair = prop((f) => p("M-26 -48 L-16 -48 L-14 4 L30 4 L30 44 L20 44 L20 16 L-14 16 L-16 44 L-26 44 Z", f), "brown");
export const throne = prop((f) => p("M-28 -40 L-14 -54 L0 -40 L14 -54 L28 -40 L28 10 L38 10 L38 44 L-38 44 L-38 10 L-28 10 Z", D) + r(-18, -28, 36, 40, f) + r(-28, 12, 56, 12, f), "red");
export const bed = prop((f) => l("M-54 -30 L-54 40 M54 0 L54 40", 8, Z) + r(-54, 4, 108, 24, f) + r(-48, -12, 32, 18, W, 6), "blue");
export const lamp = prop((f) => p("M-18 -46 L18 -46 L34 -8 L-34 -8 Z", f) + l("M0 -8 L0 38", 7, Z) + e(0, 42, 24, 7, Z), "yellow");
export const door = prop((f) => r(-30, -50, 60, 100, f, 3) + r(-20, -40, 40, 34, f, 2, 3) + r(-20, 4, 40, 36, f, 2, 3) + c(20, 0, 4, D, 2), "brown");
export const windo = prop((f) => r(-38, -46, 76, 92, Z, 3) + r(-30, -38, 60, 76, f, 0) + l("M0 -38 L0 38 M-30 0 L30 0", 6), "sky");
export const bath = prop((f) => p("M-56 -4 L56 -4 Q54 34 34 34 L-34 34 Q-54 34 -56 -4 Z", f) + l("M-34 34 L-38 46 M34 34 L38 46", 6) + n(4, (i) => c(-30 + i * 20, -12 - (i % 2) * 8, 11, S, 3)), "white");
export const mirror = prop((f) => e(0, -14, 28, 34, f) + e(0, -14, 20, 26, S, 0, 3) + r(-5, 20, 10, 34, f), "gold");
export const broom = prop((f) => g(0, 0, 1, 30, r(-4, -56, 8, 70, Z, 2) + p("M-10 14 L10 14 L22 52 L-22 52 Z", f) + l("M-8 30 L-12 50 M0 28 L0 50 M8 30 L12 50", 3)), "yellow");
export const sciss = prop((f) => l("M-20 24 L24 -46 M20 24 L-24 -46", 8, W) + c(-22, 34, 12, "none", 7) + c(22, 34, 12, "none", 7) + c(0, -8, 4, f, 2), "red");
export const pencil = prop((f) => g(0, 0, 1, 45, r(-9, -44, 18, 70, f, 1) + p("M-9 26 L9 26 L0 50 Z", E) + r(-9, -52, 18, 12, P, 3) + dot(0, 46, 3)), "yellow");
export const quill = prop((f) => p("M-34 44 Q-20 -30 44 -52 Q40 0 -18 22 Z", f) + l("M-40 52 L30 -36", 4), "white");
export const brush = prop((f) => g(0, 0, 1, 40, r(-6, -56, 12, 56, Z, 3) + r(-9, 0, 18, 14, A, 2) + p("M-10 14 L10 14 Q10 34 0 50 Q-10 34 -10 14 Z", f)), "red");
export const pal = prop(() => p("M-50 0 Q-46 -40 4 -40 Q54 -36 50 2 Q44 14 26 8 Q12 10 18 26 Q16 42 -8 40 Q-48 36 -50 0 Z", Z) + [[-28, -12, R], [-6, -24, Y], [22, -20, B], [-28, 14, G]].map(([x, y, f]) => c(x, y, 8, f, 2)).join(""), "brown");
export const comp = prop((f) => c(0, 0, 44, f) + c(0, 0, 34, W, 3) + p("M0 -28 L9 0 L-9 0 Z", R, 3) + p("M0 28 L9 0 L-9 0 Z", A, 3), "gold");
export const map = prop((f) => p("M-52 -30 L-18 -40 L18 -28 L52 -38 L52 30 L18 40 L-18 28 L-52 38 Z", f) + l("M-18 -40 L-18 28 M18 -28 L18 40", 3) + dash("M-40 16 Q-10 -20 10 10 T40 -10", 4, R), "cream");
export const flag = prop((f) => l("M-34 -50 L-34 54", 7, Z) + p("M-34 -48 Q-8 -60 12 -46 T50 -48 L50 -4 Q30 8 12 -4 T-34 -4 Z", f), "red");
export const ring2 = prop((f) => c(0, 14, 28, "none", 12) + c(0, 14, 28, "none", 0) + l("M-28 14 A28 28 0 1 0 28 14 A28 28 0 1 0 -28 14", 7, D) + p("M-14 -34 L14 -34 L22 -22 L0 -4 L-22 -22 Z", f, 3), "sky");
export const tie = prop((f) => p("M-12 -48 L12 -48 L7 -32 L18 28 L0 50 L-18 28 L-7 -32 Z", f) + l("M-12 -8 L10 -16 M-14 12 L14 2", 4, W), "red");
export const dress = prop((f) => p("M-16 -48 L-8 -34 L8 -34 L16 -48 L20 -10 L44 46 L-44 46 L-20 -10 Z", f) + l("M-20 -10 L20 -10", 5, D), "pink");
export const suit = prop((f) => p("M-22 -44 L-48 -30 L-44 46 L44 46 L48 -30 L22 -44 L0 0 Z", f) + p("M-22 -44 L0 0 L22 -44 L10 -48 L-10 -48 Z", W, 3) + p("M-10 -38 L0 -32 L10 -38 L10 -22 L0 -28 L-10 -22 Z", R, 3), "dark");
export const shoe = prop((f) => p("M-48 -20 L-16 -20 L8 2 Q46 6 50 22 L50 32 L-48 32 Z", f) + l("M-48 28 L50 28", 5, W) + l("M-8 -6 L-16 2 M2 0 L-6 8", 4, W), "red");
export const heel = prop((f) => p("M-46 -34 Q-20 -34 0 0 Q30 18 52 20 L52 32 L10 32 Q-16 16 -30 -2 L-34 34 L-42 34 Z", f), "red");
export const wig = prop((f) => p("M-40 34 Q-54 -46 0 -46 Q54 -46 40 34 L22 34 Q30 -16 0 -16 Q-30 -16 -22 34 Z", f), "yellow");
export const tache = prop((f) => p("M0 -6 Q-18 -22 -34 -4 Q-44 8 -58 0 Q-46 26 -20 18 Q-4 14 0 4 Q4 14 20 18 Q46 26 58 0 Q44 8 34 -4 Q18 -22 0 -6 Z", f), "dark");
export const bell = prop((f) => p("M-40 26 Q-28 14 -28 -10 Q-26 -40 0 -40 Q26 -40 28 -10 Q28 14 40 26 Z", f) + c(0, 34, 8, f) + c(0, -44, 5, f, 3), "gold");
export const whist = prop((f) => p("M-50 -22 L10 -22 L10 -10 Q42 -8 40 16 Q34 40 10 40 Q-14 38 -16 10 L-16 0 L-50 0 Z", f) + c(12, 14, 8, K, 2), "gold");
export const news = prop((f) => r(-44, -46, 88, 92, f, 2) + tx(0, -26, 17, "NEWS", K) + l("M-36 -18 L36 -18", 3) + r(-36, -8, 34, 28, A, 1, 3) + l("M8 -6 L36 -6 M8 6 L36 6 M8 18 L36 18 M-36 30 L36 30", 3), "white");
export const mail = prop((f) => r(-46, -30, 92, 60, f, 3) + l("M-46 -28 L0 8 L46 -28", 5), "white");
export const stamp = prop((f) => r(-34, -40, 68, 80, W, 2) + r(-26, -32, 52, 64, f, 0, 3), "red");
export const lapt = prop((f) => r(-40, -38, 80, 54, K, 5) + r(-33, -31, 66, 40, f, 2, 3) + p("M-40 16 L40 16 L54 34 L-54 34 Z", A), "sky");
export const chip = prop((f) => l(n(4, (i) => `M${-21 + i * 14} -44 L${-21 + i * 14} 44 M-44 ${-21 + i * 14} L44 ${-21 + i * 14} `), 4, D) + r(-32, -32, 64, 64, f, 4) + r(-16, -16, 32, 32, A, 2, 3), "dark");
export const pad = prop((f) => p("M-32 -22 L32 -22 Q52 -20 56 20 Q50 40 30 14 L-30 14 Q-50 40 -56 20 Q-52 -20 -32 -22 Z", f) + l("M-28 -12 L-28 6 M-37 -3 L-19 -3", 6, W) + c(22, -8, 5, R, 2) + c(34, 0, 5, Y, 2), "dark");
export const robot = prop((f) => l("M0 -36 L0 -50", 4) + c(0, -52, 5, R, 2) + r(-28, -36, 56, 40, f, 6) + r(-20, 6, 40, 38, f, 4) + c(-12, -18, 7, Y, 3) + c(12, -18, 7, Y, 3) + l("M-12 -4 L12 -4 M-20 14 L-40 28 M20 14 L40 28", 5), "grey");
export const alien = prop((f) => p("M0 46 Q-40 4 -36 -20 Q-28 -46 0 -46 Q28 -46 36 -20 Q40 4 0 46 Z", f) + e(-15, -8, 8, 14, K, -28, 2) + e(15, -8, 8, 14, K, 28, 2) + l("M-7 24 L7 24", 3), "green");
export const ufo = prop((f) => p("M-22 -6 Q-20 -38 0 -38 Q20 -38 22 -6 Z", S) + e(0, 2, 56, 16, f) + n(4, (i) => c(-33 + i * 22, 4, 4, Y, 2)) + p("M-18 18 L18 18 L34 54 L-34 54 Z", Y, 0), "grey");
export const ghost = prop((f) => p("M-34 44 L-34 -8 Q-32 -46 0 -46 Q32 -46 34 -8 L34 44 L22 32 L11 44 L0 32 L-11 44 L-22 32 Z", f) + e(-12, -10, 6, 9, K, 0, 1) + e(12, -10, 6, 9, K, 0, 1) + e(0, 12, 6, 8, K, 0, 1), "white");
export const sat = prop((f) => r(-14, -20, 28, 40, f) + r(-62, -14, 42, 28, B) + r(20, -14, 42, 28, B) + l("M-41 -14 L-41 14 M41 -14 L41 14 M0 20 L0 34", 4) + p("M-14 34 Q0 50 14 34 Z", W), "gold");
export const heli = prop((f) => l("M-50 -40 L50 -40 M0 -40 L0 -26", 5) + p("M-30 0 Q-28 -28 4 -26 Q20 -24 24 -8 L66 -14 L66 -2 L22 10 Q10 20 -10 20 Q-30 18 -30 0 Z", f) + p("M-28 -4 Q-24 -22 -6 -20 L-6 -2 Z", S, 3) + l("M-30 32 L24 32 M-14 20 L-14 32 M8 20 L8 32", 4), "red");
export const hotair = prop((f) => p("M-12 28 Q-44 0 -38 -22 Q-28 -54 0 -54 Q28 -54 38 -22 Q44 0 12 28 Z", f) + p("M-6 28 Q-20 -10 0 -54 Q20 -10 6 28 Z", Y, 3) + l("M-10 28 L-8 40 M10 28 L8 40", 3) + r(-11, 40, 22, 16, Z), "red");
export const blimp = prop((f) => e(0, -8, 60, 24, f) + p("M44 -20 L66 -32 L62 -8 L66 14 L44 4 Z", f) + r(-18, 16, 36, 12, K), "grey");
export const sub = prop((f) => r(-12, -32, 26, 24, f) + l("M4 -32 L4 -48 L18 -48", 5) + p("M-60 4 Q-56 -14 -30 -14 L36 -14 Q58 -12 60 6 Q56 26 34 26 L-34 26 Q-56 24 -60 4 Z", f) + n(3, (i) => c(-28 + i * 24, 6, 7, S, 3)), "yellow");
export const truck = prop((f) => r(-58, -36, 74, 56, f) + p("M16 -18 L38 -18 L56 2 L56 20 L16 20 Z", W) + p("M24 -12 L36 -12 L46 2 L24 2 Z", S, 3) + c(-36, 22, 12, K) + c(34, 22, 12, K), "red");
export const bus = prop((f) => r(-58, -38, 116, 60, f, 8) + n(4, (i) => r(-50 + i * 26, -28, 20, 20, S, 2, 3)) + c(-32, 24, 12, K) + c(32, 24, 12, K), "red");
export const tram = prop((f) => l("M0 -40 L0 -56 M-20 -56 L20 -56", 4) + r(-56, -40, 112, 66, f, 6) + r(-56, -12, 112, 8, W, 0, 0) + n(4, (i) => r(-48 + i * 25, -32, 18, 18, S, 2, 3)) + c(-28, 30, 9, K) + c(28, 30, 9, K), "green");
export const tractor = prop((f) => r(-6, -46, 36, 30, S) + p("M-52 -16 L34 -16 L34 14 L-52 14 Z", f) + c(20, 18, 26, K) + c(20, 18, 10, Y, 3) + c(-38, 28, 15, K), "red");
export const tank = prop((f) => l("M10 -22 L66 -30", 8, f) + p("M-26 -12 L-18 -36 L18 -36 L26 -12 Z", f) + p("M-58 -12 L56 -12 L48 28 L-48 28 Z", f) + n(4, (i) => c(-34 + i * 22, 14, 10, K, 3)), "green");
export const cannon = prop((f) => g(0, 0, 1, -18, p("M-34 -18 L52 -12 L52 12 L-34 18 Q-48 0 -34 -18 Z", f)) + c(-10, 22, 22, Z) + c(-10, 22, 6, K, 2), "dark");
export const bomb = prop((f) => c(0, 10, 32, f) + r(-9, -32, 18, 14, f) + l("M0 -32 Q6 -52 24 -46", 4, Z) + st(28, -46, 11, Y), "dark");
export const anchor = prop((f) => c(0, -38, 9, "none", 7) + l("M0 -28 L0 44 M-20 -16 L20 -16 M-40 14 Q-34 44 0 44 Q34 44 40 14", 9, f), "grey");
export const lhouse = prop((f) => p("M-16 -26 L16 -26 L26 50 L-26 50 Z", W) + p("M-19 -4 L19 -4 L21 14 L-21 14 Z M-24 32 L24 32 L26 50 L-26 50 Z", f, 3) + r(-13, -44, 26, 18, Y) + p("M-18 -44 L0 -60 L18 -44 Z", f) + l("M20 -36 L54 -46 M20 -32 L54 -24 M-20 -36 L-54 -46 M-20 -32 L-54 -24", 4, Y), "red");
export const bridge = prop((f) => l("M-70 20 L70 20", 9, f) + l("M-36 -40 L-36 44 M36 -40 L36 44", 9, f) + l("M-70 6 Q-50 -10 -36 -38 Q0 40 36 -38 Q50 -10 70 6", 4, f), "red");
export const arch = prop((f) => l("M-66 28 L66 28", 9, f) + l("M-60 26 Q0 -70 60 26", 8, f) + l("M-36 28 L-36 -2 M-18 28 L-18 -16 M0 28 L0 -20 M18 28 L18 -16 M36 28 L36 -2", 4, f), "grey");
export const mill = prop((f) => p("M-18 -14 L18 -14 L28 50 L-28 50 Z", f) + p("M-20 -14 L0 -34 L20 -14 Z", R) + n(4, (i) => g(0, -16, 1, 45 + i * 90, r(-5, -46, 14, 40, W, 0, 3))) + c(0, -16, 5, K, 2), "cream");
export const pyr = prop((f) => p("M-60 40 L0 -40 L60 40 Z", f) + p("M0 -40 L60 40 L18 40 Z", O, 3) + l("M-30 0 L8 0 M-45 20 L12 20", 3), "yellow");
export const tower = prop((f) => p("M-6 -56 L6 -56 L10 -10 Q16 30 36 50 L16 50 Q0 20 -16 50 L-36 50 Q-16 30 -10 -10 Z", f) + l("M-13 0 L13 0 M-22 26 L22 26", 5), "brown");
export const church = prop((f) => p("M-16 -20 L0 -52 L16 -20 L16 46 L-16 46 Z", f) + p("M16 6 L50 6 L50 46 L16 46 Z M-50 6 L-16 6 L-16 46 L-50 46 Z", f) + l("M0 -52 L0 -68 M-7 -61 L7 -61", 4, D) + c(0, -4, 8, S, 3) + p("M-8 46 L-8 28 Q0 16 8 28 L8 46 Z", K, 2), "cream");
export const mosque = prop((f) => p("M-30 0 Q-32 -34 0 -48 Q32 -34 30 0 Z", D) + r(-38, 0, 76, 44, f) + r(-56, -34, 12, 78, f) + r(44, -34, 12, 78, f) + p("M-10 44 L-10 20 Q0 6 10 20 L10 44 Z", K, 2), "white");
export const pagoda = prop((f) => n(3, (i) => r(-16 - i * 6, -34 + i * 28, 32 + i * 12, 18, E) + p(`M${-32 - i * 8} ${-32 + i * 28} L${-14 - i * 4} ${-46 + i * 28} L${14 + i * 4} ${-46 + i * 28} L${32 + i * 8} ${-32 + i * 28} Z`, f)) + l("M0 -46 L0 -60", 4), "red");
export const tent = prop((f) => p("M-52 40 L0 -40 L52 40 Z", f) + p("M-16 40 L0 -10 L16 40 Z", K, 3), "orange");
export const circus = prop((f) => p("M-54 -4 Q-20 -14 0 -46 Q20 -14 54 -4 L46 44 L-46 44 Z", W) + p("M-54 -4 Q-20 -14 0 -46 L-14 44 L-46 44 L-34 -10 Z M54 -4 Q20 -14 0 -46 L14 44 L30 44 L34 -10 Z", f, 3) + p("M0 -46 L0 -62 L16 -54 Z", Y, 3), "red");
export const iglu = prop((f) => p("M-50 36 Q-48 -34 0 -34 Q48 -34 50 36 Z", f) + p("M-14 36 L-14 14 Q0 -2 14 14 L14 36 Z", K) + l("M-44 8 L-16 8 M16 8 L44 8 M-30 -14 L30 -14 M0 -34 L0 -14", 3), "white");
export const ladder = prop((f) => l("M-18 -54 L-18 54 M18 -54 L18 54 M-18 -36 L18 -36 M-18 -12 L18 -12 M-18 12 L18 12 M-18 36 L18 36", 7, f), "brown");
export const web = prop((f) => n(8, (i) => g(0, 0, 1, i * 45, l("M0 0 L0 -52 M0 -44 Q14 -34 31 -31 M0 -26 Q8 -20 18 -18", 3, f))), "white");
export const wand = prop(() => g(0, 0, 1, 40, r(-5, -34, 10, 84, K, 3) + r(-5, -34, 10, 14, W, 3)) + tw([30, -42, 14], [48, -20, 9], [6, -52, 8]), "dark");
export const scale = prop((f) => l("M0 -44 L0 40 M-24 42 L24 42 M-44 -34 L44 -34", 6, f) + l("M-44 -34 L-60 6 M-44 -34 L-28 6 M44 -34 L28 6 M44 -34 L60 6", 3, f) + p("M-62 6 L-26 6 Q-44 28 -62 6 Z M26 6 L62 6 Q44 28 26 6 Z", f), "gold");
export const gavel = prop((f) => g(0, -6, 1, -35, r(-28, -40, 56, 26, f) + r(-5, -14, 10, 62, f)) + r(-46, 36, 60, 12, f), "brown");
export const cuffs = prop((f) => l("M-50 4 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0 M10 4 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0 M-10 0 L10 0", 7, f), "grey");
export const badge = prop((f) => st(0, 0, 46, f) + c(0, 2, 14, f, 3), "gold");
export const hglass = prop((f) => p("M-26 -44 L26 -44 Q24 -12 4 0 Q24 12 26 44 L-26 44 Q-24 12 -4 0 Q-24 -12 -26 -44 Z", S) + p("M-20 40 Q0 10 20 40 Z M-14 -20 L14 -20 L0 -2 Z", f, 2) + l("M-34 -46 L34 -46 M-34 46 L34 46", 8, Z), "yellow");
export const wheel = prop((f) => c(0, 0, 44, K) + c(0, 0, 28, f) + n(5, (i) => g(0, 0, 1, i * 72, l("M0 0 L0 -26", 5))) + c(0, 0, 7, K, 2), "grey");
export const swheel = prop((f) => c(0, 0, 40, "none", 14) + l("M-38 0 A38 38 0 1 0 38 0 A38 38 0 1 0 -38 0", 7, f) + l("M-36 0 L36 0 M0 0 L0 36", 8, f) + c(0, 0, 11, f), "grey");
export const helmet = prop((f) => p("M-40 24 Q-46 -40 4 -42 Q46 -38 46 4 L46 24 L18 34 L-20 34 Z", f) + p("M4 -16 L44 -14 L46 10 L8 10 Z", S), "red");
/* ---- sport and play ---- */
export const surf = prop((f) => p("M0 -60 Q22 -30 18 30 Q12 56 0 58 Q-12 56 -18 30 Q-22 -30 0 -60 Z", f) + l("M0 -56 L0 54", 3) + l("M-18 6 L18 6", 5, W), "yellow");
export const ski = prop((f) => l("M-30 50 L10 -46 Q14 -56 22 -56 M-6 54 L34 -42 Q38 -52 46 -52", 8, f) + l("M-46 46 L-22 -30 M36 48 L58 -26", 4, A), "red");
export const iskate = prop((f) => p("M-26 -50 L8 -50 L10 -6 Q40 -2 42 20 L42 26 L-26 26 Z", f) + l("M-34 42 L44 42 Q52 42 52 34 M-14 26 L-14 42 M28 26 L28 42", 5, A), "white");
export const hstick = prop((f) => l("M26 -54 L-10 34 Q-16 44 -44 40", 10, f) + e(22, 42, 16, 7, K), "brown");
export const bbat = prop((f) => g(0, 0, 1, 35, p("M-4 54 L-4 10 Q-12 -20 -10 -46 Q0 -58 10 -46 Q12 -20 4 10 L4 54 Z", f) + c(0, 55, 6, f, 3)) + c(-34, -26, 14, W, 3) + l("M-42 -34 Q-34 -26 -42 -18 M-26 -34 Q-34 -26 -26 -18", 2, R), "brown");
export const grid = prop((f) => g(0, 0, 1, -25, p("M-54 0 Q0 -46 54 0 Q0 46 -54 0 Z", f) + l("M-20 0 L20 0 M-12 -7 L-12 7 M-4 -7 L-4 7 M4 -7 L4 7 M12 -7 L12 7", 4, W)), "brown");
export const rugby = prop((f) => g(0, 0, 1, -25, e(0, 0, 50, 30, f) + l("M-26 -25 Q-14 0 -26 25 M26 -25 Q14 0 26 25", 4)), "white");
export const posts = prop((f) => l("M-30 -54 L-30 54 M30 -54 L30 54 M-30 6 L30 6", 7, f), "white");
export const dart = prop((f) => c(0, 0, 44, K) + c(0, 0, 34, E, 3) + c(0, 0, 24, G, 3) + c(0, 0, 14, E, 3) + c(0, 0, 6, f, 2) + g(0, 0, 1, 40, l("M0 0 L0 -50", 4, A) + p("M0 -40 L10 -60 L0 -54 L-10 -60 Z", f, 3)), "red");
export const pins = prop((f) => n(3, (i) => g(-28 + i * 28, i === 1 ? -6 : 0, .8, 0, p("M-6 -44 Q0 -56 6 -44 Q8 -30 5 -20 Q20 10 10 44 L-10 44 Q-20 10 -5 -20 Q-8 -30 -6 -44 Z", W) + l("M-6 -24 L6 -24", 5, f))) + c(0, 36, 16, K), "red");
export const pool = prop((f) => c(0, 0, 36, f) + c(0, -4, 18, W, 0) + tx(0, 6, 28, "8", K), "dark");
export const shutt = prop((f) => p("M-32 -44 L32 -44 L12 14 L-12 14 Z", W) + l("M-12 -44 L-5 14 M12 -44 L5 14 M-24 -20 L24 -20", 3) + p("M-13 14 L13 14 Q12 38 0 38 Q-12 38 -13 14 Z", f), "red");
export const pong = prop((f) => g(0, 0, 1, 30, c(0, -12, 32, f) + r(-6, 18, 12, 32, Z)) + c(40, -30, 9, W), "red");
export const kite = prop((f) => p("M0 -54 L32 -14 L0 38 L-32 -14 Z", f) + l("M0 -54 L0 38 M-32 -14 L32 -14", 3) + l("M0 38 q-16 10 0 20 q16 8 0 20", 4, Y), "red");
export const yoyo = prop((f) => l("M0 -56 L0 0", 3, W) + c(0, 18, 32, f) + c(0, 18, 14, W), "red");
export const swim = prop((f) => c(-6, -8, 16, E) + p("M-22 -10 Q-18 -30 -4 -28 Q12 -26 10 -8 Z", f) + l("M8 10 L36 -24 L54 -4", 10, E) + l("M-60 18 q15 -12 30 0 t30 0 t30 0 t30 0 M-46 34 q15 -12 30 0 t30 0 t30 0", 6, S), "red");
export const diver = prop((f) => g(0, 0, 1, 150, l("M0 -20 L0 20 M-4 20 L-4 52 M4 20 L4 52 M0 -14 L-6 -56 M0 -14 L6 -56", 9, f) + c(0, -34, 11, E)) + l("M-40 54 q14 -10 28 0 t28 0 t28 0", 5, S), "red");
export const pod = prop((f) => r(-54, 6, 36, 40, f) + r(-18, -16, 36, 62, f) + r(18, 18, 36, 28, f) + tx(0, 14, 24, "1", K) + tx(-36, 34, 20, "2", K) + tx(36, 40, 18, "3", K), "white");
export const chkf = prop(() => l("M-40 -50 L-40 56", 6, Z) + r(-38, -48, 80, 54, W, 0) + n(10, (i) => r(-38 + ((i * 2) % 5) * 16 + (Math.floor(i * 2 / 5) % 2 ? 0 : 0), -48 + Math.floor(i * 2 / 5) * 13.5, 16, 13.5, K, 0, 0)), "white");
export const dumb = prop((f) => l("M-30 0 L30 0", 9, A) + r(-48, -26, 18, 52, f) + r(30, -26, 18, 52, f) + r(-60, -16, 12, 32, f) + r(48, -16, 12, 32, f), "dark");
export const bow = prop((f) => l("M-10 -52 Q40 0 -10 52", 8, f) + l("M-10 -52 L-10 52", 2, W) + l("M-44 0 L48 0", 5, Z) + p("M44 -9 L62 0 L44 9 Z", A, 3), "brown");
export const puzz = prop((f) => p("M-34 -30 L-10 -30 Q-16 -48 0 -48 Q16 -48 10 -30 L34 -30 L34 -6 Q52 -12 52 4 Q52 20 34 14 L34 38 L-34 38 Z", f), "blue");
/* ---- music ---- */
export const sax = prop((f) => l("M-26 -48 Q-6 -52 -6 -34 L-6 20 Q-4 44 16 42 Q34 38 32 10 L30 -4", 15, K) + l("M-26 -48 Q-6 -52 -6 -34 L-6 20 Q-4 44 16 42 Q34 38 32 10 L30 -4", 9, f) + p("M20 -4 L48 -14 L40 8 L24 12 Z", f) + n(4, (i) => dot(-6, -20 + i * 13, 4)), "gold");
export const trum = prop((f) => l("M-56 -4 L30 -4 M-26 -4 Q-40 26 -10 26 L10 26 Q30 20 18 -4", 7, f) + p("M26 -10 L54 -32 L54 24 L26 2 Z", f) + l("M-14 -4 L-14 -24 M0 -4 L0 -24 M14 -4 L14 -24", 6, f), "gold");
export const viol = prop((f) => g(0, 0, 1, 25, r(-4, -56, 8, 46, K, 2) + p("M0 -18 Q26 -18 22 0 Q14 10 24 20 Q30 50 0 52 Q-30 50 -24 20 Q-14 10 -22 0 Q-26 -18 0 -18 Z", f) + l("M-10 8 q-4 8 0 16 M10 8 q4 8 0 16", 3) + r(-9, 30, 18, 5, K, 1, 2)) + l("M50 -50 L56 46", 4, Z), "brown");
export const harp = prop((f) => l("M-30 48 L-30 -40 Q-10 -62 6 -36 Q20 -20 40 -34 M40 -34 L-10 48 L-30 48", 9, f) + n(5, (i) => l(`M${-20 + i * 10} ${-38 + i * 5} L${-20 + i * 10} ${46 - i * 15}`, 2, W)), "gold");
export const acc = prop((f) => r(-56, -34, 26, 68, f) + r(30, -34, 26, 68, f) + n(6, (i) => r(-30 + i * 10, -28, 10, 56, i % 2 ? K : W, 1, 2)) + n(4, (i) => dot(43, -22 + i * 15, 4, "#fff")), "red");
export const flute = prop((f) => g(0, 0, 1, -25, r(-62, -8, 124, 16, f, 8) + n(6, (i) => dot(-24 + i * 13, 0, 4)) + e(-46, 0, 7, 4, K, 0, 2)), "grey");
export const drum = prop((f) => r(-42, -16, 84, 52, f, 4) + e(0, -16, 42, 13, W) + l("M-40 -4 L-28 34 L-14 -2 L0 36 L14 -2 L28 34 L40 -4", 3, W) + l("M-46 -52 L-8 -20 M46 -52 L8 -20", 6, Z), "red");
export const phones = prop((f) => l("M-38 8 Q-40 -44 0 -44 Q40 -44 38 8", 9) + r(-50, 4, 22, 38, f, 8) + r(28, 4, 22, 38, f, 8), "red");
export const radio = prop((f) => l("M20 -30 L40 -58", 4) + r(-52, -30, 104, 66, f, 8) + c(-24, 4, 20, A) + r(6, -16, 38, 14, W, 2, 3) + c(14, 18, 7, K, 2) + c(36, 18, 7, K, 2), "red");
export const tape = prop((f) => r(-50, -32, 100, 64, f, 6) + r(-40, -24, 80, 32, W, 3, 3) + c(-20, -6, 10, K) + c(20, -6, 10, K) + dot(-20, -6, 3, "#fff") + dot(20, -6, 3, "#fff") + p("M-24 32 L-18 18 L18 18 L24 32 Z", A, 3), "dark");
export const cd = prop((f) => c(0, 0, 42, f) + c(0, 0, 14, W, 3) + c(0, 0, 6, K, 2) + l("M16 -34 L8 -14 M26 -28 L12 -10", 3, W), "sky");
export const amp = prop((f) => r(-42, -40, 84, 84, K, 5) + r(-34, -18, 68, 54, A, 2, 3) + c(0, 9, 22, K, 3) + n(5, (i) => dot(-28 + i * 14, -29, 4, f)), "gold");
export const stave = prop(() => n(5, (i) => l(`M-60 ${-24 + i * 12} L60 ${-24.5 + i * 12}`, 3, W)) + note(-34, 14, .7) + note(4, 2, .7) + note(40, -8, .7), "white");
/* crowds and signs */
export const crowd = (y = 60, cols) => n(5, (i) => man(-80 + i * 40, y, .8, (cols || [R, B, G, U, O])[i]));
export const sign = (x, y, s, txt, f, tc) => g(x, y, s, 0, r(-56, -24, 112, 48, f ?? G, 6) + tx(0, 10, Math.min(28, 150 / Math.max(3, String(txt).length)), txt, tc ?? W));
export const year = (x, y, s, txt) => sign(x, y, s, txt, C.cream, C.dark);
export const people = (a = R, b = B) => man(-36, 30, 1.2, a) + man(36, 30, 1.2, b);
