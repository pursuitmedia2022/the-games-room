// Double Bill's moving logo (Kevin 2026-12-26: "double bill needs to be more dynamic also"). Drawn on a canvas from its own parts: ten letters, a
// bush of leaves that sways, popcorn, and Gerald. Units: 1024 x 576, the size of the still logo, with PAD of room all round for whatever flies out. Parts: tools/double-bill/logoletters.py + logopack.py.
import { clamp, lerp, easeOut, easeIn, ease, spring, noise } from "./dbkit.js";
const P = "/brand/double-bill/", L = P + "logo/", PICS = {}; let loading = null;
const LETTERS = [[131, 154, 346, 427], [309, 152, 454, 342], [426, 113, 576, 312], [526, 92, 684, 294], [636, 69, 762, 278], [730, 39, 898, 261], [294, 300, 498, 548], [459, 275, 573, 492], [518, 262, 661, 494], [624, 248, 798, 485]]; // left, top, right, bottom of D O U B L E B I L L
const get = (n, src) => new Promise((ok) => { const i = new Image(); i.onload = () => { PICS[n] = i; ok(true); }; i.onerror = () => ok(false); i.src = src; });
export const logoReady = () => (loading ||= Promise.all([...LETTERS.map((_, k) => get(k, `${L}${k}.webp`)), get("bush", `${L}bush.webp`), ...Array.from({ length: 10 }, (_, k) => get(`leaf${k}`, `${L}leaf${k}.webp`)),
  get("kernel", P + "kernel.webp"), get("gerald", P + "gerald.webp"), get("open", P + "geraldopen.webp"), get("stuffed", P + "scenes/stuffed.webp"), get("burp", P + "scenes/burpface.webp")]).then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; }));

const TAU = Math.PI * 2, LOOP = { popcorn: 6, bridge: 8, gerald: 8 };
/** Room round the logo, left and right, top and bottom. */
export const PAD = [120, 96];
export const logoLoop = (name) => LOOP[name];
export function drawLogo(X, name, t) {
  const T = ((t % LOOP[name]) + LOOP[name]) % LOOP[name], W = 1024, H = 576, whole = (n, off = 0) => Math.sin((T * n / LOOP[name] + off) * TAU); // comes round n whole times in the loop, so the end meets the start
  const kernel = (x, y, s, turn, a = 1) => { if (a <= 0 || s <= 0) return; const k = PICS.kernel, h = s * k.height / k.width; X.save(); X.globalAlpha *= clamp(a); X.translate(x, y); X.rotate(turn); X.drawImage(k, -s / 2, -h / 2, s, h); X.restore(); };
  /** Popcorn thrown from x, y at time a. */
  const burst = (x, y, a, n, v, { seed = 0, up = -Math.PI / 2, spread = 2.2, life = 1.3, size = 1 } = {}) => { const u = T - a; if (u < 0 || u > life) return; for (let i = 0; i < n; i++) { const d = up + (noise(seed + i) - .5) * spread, s = v * (.55 + noise(seed + i + 31) * .7); kernel(x + Math.cos(d) * s * u, y + Math.sin(d) * s * u + 620 * u * u / 2, (26 + noise(seed + i + 7) * 30) * size * clamp(u * 9), u * (noise(seed + i + 3) - .5) * 16, (life - u) * 4); } };
  const bush = (shove = 0) => {
    X.save(); X.translate(W / 2, H / 2); X.scale(.97, .97); X.save(); X.scale(.93, .93); X.drawImage(PICS.bush, -W / 2, -H / 2); X.restore();
    for (let k = 0; k < 10; k++) { X.save(); X.rotate(whole(2, k * .13) * .022 + whole(3, k * .31) * .01 + shove * Math.sin(k * 2.4) * .06); const s = 1 + whole(2, k * .21) * .012 + shove * .035; X.scale(s, s); X.drawImage(PICS[`leaf${k}`], -W / 2, -H / 2); X.restore(); }
    X.restore();
    const g = X.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 420); g.addColorStop(0, "rgba(4,24,12,.55)"); g.addColorStop(1, "rgba(4,24,12,0)"); X.save(); X.globalCompositeOperation = "source-atop"; X.fillStyle = g; X.fillRect(-PAD[0], -PAD[1], W + PAD[0] * 2, H + PAD[1] * 2); X.restore();
  };
  /** One letter, moved by x, y, turned and stretched about its foot (or about px, py of its box). */
  const letter = (k, { x = 0, y = 0, turn = 0, sx = 1, sy = 1, px = .5, py = .92, a = 1 } = {}) => { if (a <= 0) return; const [l, t0, r, b] = LETTERS[k], cx = lerp(l, r, px), cy = lerp(t0, b, py); X.save(); X.globalAlpha *= a; X.translate(cx + x, cy + y); X.rotate(turn); X.scale(sx, sy); X.drawImage(PICS[k], l - cx, t0 - cy); X.restore(); };
  /** The odd loose bit of popcorn that hangs about the words. */
  const loose = () => [[505, 78, 62, .1], [440, 122, 34, .6], [913, 153, 72, .3], [131, 248, 36, .8], [117, 324, 52, .45], [297, 378, 44, .05], [868, 342, 88, .7], [790, 295, 32, .2]].forEach(([x, y, s, o], i) => kernel(x + whole(1, o) * 7, y + whole(2, o) * 9, s, whole(1, o + .2) * .4 + i));
  const gleam = (at) => { const p = (T - at) / .9; if (p < 0 || p > 1) return; X.save(); X.globalCompositeOperation = "source-atop"; const x = lerp(-200, W + 200, p), g = X.createLinearGradient(x - 90, 0, x + 90, 60); g.addColorStop(0, "rgba(255,255,230,0)"); g.addColorStop(.5, "rgba(255,255,230,.34)"); g.addColorStop(1, "rgba(255,255,230,0)"); X.fillStyle = g; X.fillRect(-PAD[0], -PAD[1], W + PAD[0] * 2, H + PAD[1] * 2); X.restore(); };

  if (name === "popcorn") { // the letters go off one after the other like popcorn in a pan
    const at = (k) => .5 + [0, 3, 1, 5, 2, 7, 4, 8, 6, 9][k] * .3, pop = (k) => T - at(k), rumble = clamp(T / .5) * clamp((3.7 - T) * 2);
    bush(LETTERS.reduce((a, _, k) => a + (pop(k) > 0 ? Math.exp(-pop(k) * 5) * .5 : 0), 0));
    LETTERS.forEach(([l, y, r], k) => burst((l + r) / 2, y + 90, at(k), 9, 560, { seed: k * 40 }));
    loose();
    LETTERS.forEach((_, k) => { const u = pop(k); if (u < 0 || u > 1.15) return letter(k, { x: Math.sin(T * 61 + k) * 1.6 * rumble * (u < 0), turn: Math.sin(T * 47 + k * 2) * .012 * rumble * (u < 0) }); const f = clamp(u / .62), land = u > .62 ? Math.exp(-(u - .62) * 9) * Math.cos((u - .62) * 26) : 0, side = k % 2 ? 1 : -1; letter(k, { y: -4 * f * (1 - f) * 92, turn: Math.sin(f * Math.PI) * .22 * side, sy: 1 + (u < .1 ? -.2 * Math.sin(u / .1 * Math.PI) : u < .62 ? .1 * Math.sin(f * Math.PI) : -.16 * land), sx: 1 + (u > .62 ? .1 * land : 0) }); });
    for (let k = 0; k < 10; k += 2) burst((LETTERS[k][0] + LETTERS[k][2]) / 2, LETTERS[k][1] + 40, at(k), 3, 480, { seed: 500 + k * 20, size: 1.5 });
  } else if (name === "bridge") { // BILL hangs from DOUBLE like one of the bridges, and one of its ropes goes
    const SNAP = 1.7, HAUL = 5.1, HOME = 6.3, [bx, by] = [345, 318], down = T < SNAP ? 0 : T < HAUL ? 1 : 0;
    let tilt = Math.sin(T * 24) * .006 * clamp((T - 1) * 2) * (T < SNAP);
    if (down) { const u = T - SNAP; tilt = .44 * (1 - Math.exp(-u * 1.7) * Math.cos(u * 4.6)); } else if (T >= HAUL && T < HOME) { const p = (T - HAUL) / (HOME - HAUL), n = p * 4, s = Math.floor(n); tilt = .44 * (1 - (s + ease((n - s) * 1.7)) / 4); } else if (T >= HOME) tilt = Math.sin((T - HOME) * 22) * .025 * Math.exp(-(T - HOME) * 5);
    const jolt = T > SNAP ? Math.exp(-(T - SNAP) * 4) : 0, thud = T > HOME ? Math.exp(-(T - HOME) * 6) : 0; bush(jolt * .9 + thud * .4); loose();
    const spin = (x, y) => { const c = Math.cos(tilt), s = Math.sin(tilt); return [bx + (x - bx) * c - (y - by) * s, by + (x - bx) * s + (y - by) * c]; };
    const rope = (pts, w = 11) => { X.lineCap = "round"; X.lineJoin = "round"; for (const [c, k] of [["#2b1608", w + 5], ["#b98a4c", w], ["#e6c088", w * .35]]) { X.strokeStyle = c; X.lineWidth = k; X.beginPath(); X.moveTo(...pts[0]); if (pts.length === 3) X.quadraticCurveTo(...pts[1], ...pts[2]); else X.lineTo(...pts[1]); X.stroke(); } X.strokeStyle = "rgba(70,38,12,.55)"; X.lineWidth = 2; for (let i = 1; i < 14; i++) { const p = i / 14, [a, b, c] = pts.length === 3 ? pts : [pts[0], [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2], pts[1]], x = (1 - p) ** 2 * a[0] + 2 * p * (1 - p) * b[0] + p * p * c[0], y = (1 - p) ** 2 * a[1] + 2 * p * (1 - p) * b[1] + p * p * c[1]; X.beginPath(); X.moveTo(x - w * .4, y + w * .3); X.lineTo(x + w * .4, y - w * .3); X.stroke(); } };
    const top = [842, 170], end = spin(728, 262), far = Math.hypot(end[0] - top[0], end[1] - top[1]);
    rope([[330, 250], spin(362, 330)]); // the rope that holds
    if (T < SNAP) { rope([top, end]); if (T > 1) { X.strokeStyle = "#f3d9a4"; X.lineWidth = 2; const [mx, my] = [(top[0] + end[0]) / 2, (top[1] + end[1]) / 2]; for (let i = 0; i < 5; i++) { X.beginPath(); X.moveTo(mx, my); X.lineTo(mx + Math.cos(i * 1.3 + T * 9) * 16 * (T - 1), my + Math.sin(i * 1.3 + T * 9) * 16 * (T - 1)); X.stroke(); } } }
    else if (T < HAUL) { const u = T - SNAP, wig = Math.sin(u * 9) * 40 * Math.exp(-u * 1.6); rope([top, [top[0] + 10 + wig, top[1] + 34], [top[0] + wig * .6, top[1] + 74]]); rope([end, [end[0] + 24 - wig, end[1] + 12], [end[0] + 20 - wig, end[1] + 58]]); }
    else { const slack = clamp((HOME - T) * 1.5) * 6; rope([top, [(top[0] + end[0]) / 2 + Math.sin(T * 30) * slack, (top[1] + end[1]) / 2], end]); void far; }
    LETTERS.forEach((_, k) => k < 6 && letter(k, { y: Math.sin(T * 40 + k) * 5 * jolt - thud * 5, turn: Math.sin(k * 3) * .05 * jolt }));
    X.save(); X.translate(bx, by); X.rotate(tilt); X.translate(-bx, -by); LETTERS.forEach((_, k) => { if (k < 6) return; const u = down ? T - SNAP - (k - 6) * .05 : -1; letter(k, u > 0 ? { turn: Math.sin(u * 9 + k) * .09 * Math.exp(-u * 1.5), py: .1 } : {}); }); X.restore();
    burst(790, 215, SNAP, 9, 380, { seed: 9, spread: 5 }); burst(...spin(760, 420), SNAP + .62, 14, 420, { seed: 77, spread: 2.6 }); burst(...spin(700, 430), HOME, 8, 330, { seed: 140 });
    X.save(); if (jolt > .02 && T < SNAP + .3) { X.translate(785, 215); X.strokeStyle = "#fff3c4"; X.lineWidth = 6; X.lineCap = "round"; for (let i = 0; i < 9; i++) { X.rotate(TAU / 9); const r = 20 + (T - SNAP) * 330; X.beginPath(); X.moveTo(0, r); X.lineTo(0, r + 24 * (1 - (T - SNAP) / .3)); X.stroke(); } } X.restore();
  } else { // Gerald helps himself to the last L
    const UP = 1.1, OPEN = 2.0, BITE = 2.5, GULP = 4.6, BURP = 5.1, DOWN = 6.5, [gx, gy] = [872, 404], bite = T > BITE ? Math.exp(-(T - BITE) * 6) : 0;
    const rise = T < DOWN ? spring((T - UP) / .4) : 1 - easeIn((T - DOWN) / .4), lunge = T > OPEN && T < BITE + .5 ? (T < BITE ? ease((T - OPEN) / (BITE - OPEN)) : 1 - ease((T - BITE) / .5)) : 0, burping = T > BURP && T < BURP + .8;
    bush(clamp(rise) * .25 * (T < UP + .8) + bite * .8 + burping * .7); loose();
    const eaten = T > BITE - .03 && T < BURP + .08, back = T >= BURP + .08 ? clamp((T - BURP - .08) / .55) : 1;
    const words = () => LETTERS.forEach((_, k) => { const near = k > 6 || k === 5 || k === 4; if (k === 9) { if (eaten) return; if (T < BITE) letter(9, { x: Math.sin(T * 50) * 3 * clamp((T - UP - .3) * 2), turn: lunge * .1, y: -lunge * 8 }); return; } letter(k, { x: -bite * (near ? 16 : 6) + Math.sin(T * 70 + k) * 3 * burping, y: Math.sin(T * 60 + k) * 6 * bite, turn: -bite * .05 * near - burping * .03 * near }); });
    const him = () => { const chew = T > BITE && T < GULP ? T - BITE : 0, gulping = T >= GULP && T < BURP ? Math.sin((T - GULP) / (BURP - GULP) * Math.PI) : 0, face = burping ? "burp" : T > BITE && T < BURP ? "stuffed" : T > OPEN && T <= BITE ? "open" : "gerald", s = lerp(1, 1.3, lunge), h = 520 * s, w = h * .625;
      X.save(); X.translate(gx - lunge * 118 + Math.sin(T * 80) * 3 * burping, lerp(gy + 420, gy, rise) - lunge * 24); X.rotate(-lunge * .1 + Math.sin(chew * 13) * .04 + (T < OPEN ? Math.sin(T * 5) * .03 : 0)); X.scale(1 + (chew ? Math.sin(chew * 26) * .035 : 0) - gulping * .1, 1 - (chew ? Math.sin(chew * 26) * .045 : 0) + gulping * .1); X.globalAlpha = clamp(rise * 5); X.drawImage(PICS[face], -w / 2, -h * .6, w, h); X.restore(); };
    // he peeps out between the leaves and the words, and comes out in front of them to bite
    const out = lunge > .02 || (T > BITE && T < DOWN - .3); if (rise > .001 && T > UP && !out) him();
    if (T > UP) { X.save(); X.globalAlpha = clamp(Math.max((OPEN - T) * 6, (T - DOWN + .3) * 5)) * clamp((T - UP) * 8) * clamp((7.4 - T) * 2); X.translate(W / 2 + 34, H / 2 + 34); X.rotate(whole(3, .3) * .02 + .03); X.drawImage(PICS.leaf1, -W / 2, -H / 2); X.restore(); }
    words(); if (out) him();
    if (T >= BURP + .08 && back <= 1) { const p = back, wob = p >= 1 ? Math.exp(-(T - BURP - .63) * 6) * Math.cos((T - BURP - .63) * 24) : 0, [l, y, r, b] = LETTERS[9], cx = (l + r) / 2, cy = (y + b) / 2; letter(9, { px: .5, py: p < 1 ? .5 : .92, x: p < 1 ? lerp(gx - cx, 0, easeOut(p)) : 0, y: p < 1 ? lerp(gy + 60 - cy, 0, p) - 4 * p * (1 - p) * 90 : 0, turn: (1 - p) * -7, sx: p < 1 ? lerp(.3, 1, easeOut(p)) : 1 + .1 * wob, sy: p < 1 ? lerp(.3, 1, easeOut(p)) : 1 - .15 * wob }); }
    burst(760, 400, BITE, 16, 520, { seed: 3, spread: 5 }); for (let j = 0; j < 5; j++) burst(gx, gy + 40, BITE + .35 + j * .32, 3, 260, { seed: 60 + j * 9, spread: 3, size: .7 }); for (let j = 0; j < 3; j++) burst(gx - 10, gy + 60, BURP + .05 + j * .18, 9, 640, { seed: 200 + j * 20, up: -2.3, spread: 2.6, size: 1.2 });
    const u = T - BURP; if (u > 0 && u < 1) for (let i = 0; i < 3; i++) { const p = (u - i * .14) / .7; if (p > 0 && p < 1) { X.strokeStyle = `rgba(222,238,130,${.8 * (1 - p)})`; X.lineWidth = 12 * (1 - p) + 2; X.beginPath(); X.ellipse(gx + 4, gy + 62, 24 + p * 230, 18 + p * 160, 0, 0, TAU); X.stroke(); } }
  }
  if (name !== "gerald") gleam(LOOP[name] - 1.1);
}
