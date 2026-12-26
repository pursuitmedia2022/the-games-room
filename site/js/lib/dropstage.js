// MINE'S BIGGER, the stage of "Drop It" (Kevin 2026-12-26: "tap to drop", "go up forever if they can", "I love this"). Everybody has a tower on the marble floor of the
// Pharaoh's palace. The dice says what the next stone is like, it swings over your tower, and you let go. The throne room, the great gate and the pyramids go by as the towers
// climb, then the clouds and the stars. The sums are in lib/droprules.js; the game itself (phones, films, scores) is games/table/mines-bigger.js.
// All of it is drawn on one canvas, in units of 1600 x 900 in the middle of the screen; the picture and the footer carry on to the edges of any other shape.
// Pictures: tools/pyramid/drop.py. Look round the canvas: css/pyramid.css.
import { h, sleep, clock } from "./util.js";
import { soundSet } from "./fx.js";
import { playerChipCanvas } from "./chips.js";
import { HALF, BH, AMP, FLOOR, TIP, DICE, swingSpeed, swingAt, topX, landing, bonus, creep, balance, aimTime } from "./droprules.js";

const W = 1600, H = 900, BASE = 676, HANG = 128, FOOT = 146, WAIT = 7; // the floor, how high a stone hangs, the footer, and the longest a stone waits for you
const SRC = "/brand/pyramid/drop/", TV = document.documentElement.classList.contains("tv");
const CLOUDS = 4, NAMES = ["palace", "stones", "foot", "tag", "you", "planet", "moon", ...[0, 1, 2, 3, 4].map((i) => "isle" + i), ...[0, 1, 2, 3].map((i) => "cloud" + i), ...[1, 2, 3, 4, 5, 6].map((i) => "d" + i)];
const PIC = {}, { min, max, abs, sin, PI, floor, round: near } = Math;
const clamp = (v, a, b) => max(a, min(b, v)), ease = (t) => t * t * (3 - 2 * t), rnd = Math.random, one = (a) => a[floor(rnd() * a.length)];
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * PI * rnd());

export const dropSfx = soundSet({ roll: [["dice", 0, .6]], hang: [["hover", 0, .8]], fall: [["fall", 0, .35]], land: [["lc-pow", 0, .5]], landfar: [["lc-pow", 0, .17]], perfect: [["perfect", 0, .6]], perfectfar: [["perfect", 0, .22]], crash: [["m-wreck", 0, .55]], crashfar: [["m-wreck", 0, .3]],
  miss: [["ooh", 0, .55]], missfar: [["ooh", 0, .18]], over: [["applause", 0, .7]], lost: "awww" });

/** Fetches the paintings, so the palace is there when the lobby closes. */
export function palaceReady() {
  const get = (n) => { const src = n === "pharaoh" ? "/brand/pyramid/pharaoh.webp" : `${SRC}${n}.webp`; if (!PIC[n]) { PIC[n] = new Image(); PIC[n].src = src; } return PIC[n].decode().catch(() => {}); };
  return Promise.race([Promise.all([...NAMES, "pharaoh"].map(get).concat(document.fonts?.load("30px Nile"))), sleep(9000)]);
}

/** What each height is called. The sky goes on for ever; past the last of these it only counts. */
const ZONES = [[0, "The throne room"], [13, "The great gate"], [24, "The floating pyramids"], [40, "The sun god’s road"], [56, "The gods upstairs"], [74, "Among the stars"], [100, "Further than anybody should go"], [140, "Where the gods go on holiday"], [190, "Past the last map"], ...Array.from({ length: 40 }, (_, i) => [250 + i * 50, `${250 + i * 50} stones up`])];
const SKY = [[-8, 206, 208, 240], [6, 150, 190, 240], [22, 72, 138, 222], [38, 32, 92, 190], [50, 20, 68, 160], [76, 16, 52, 134], [100, 14, 38, 106]];
{ const far = [[44, 18, 86], [16, 40, 88], [10, 62, 78], [70, 20, 74], [24, 20, 70], [84, 34, 52], [14, 34, 96]]; for (let i = 0; i < 70; i++) SKY.push([150 + i * 45, ...far[i % far.length]]); }
export const skyAt = (a) => { let i = 0; while (i < SKY.length - 2 && a > SKY[i + 1][0]) i++; const p = SKY[i], q = SKY[i + 1], k = clamp((a - p[0]) / (q[0] - p[0]), 0, 1); return `rgb(${[1, 2, 3].map((j) => near(p[j] + (q[j] - p[j]) * k))})`; };
const seeded = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const STARS = (() => { const r = seeded(9); return Array.from({ length: 150 }, () => [r(), r() * 1300, .7 + r() * 1.9, r() * 6]); })();
// what floats past on the way up: [picture, height in stones, across, size, how near, drift]
const SCENE = (() => {
  const r = seeded(5), L = [], isle = (k, a, x, w, p) => L.push(["isle" + k, a, x, w, p, 0]), puff = (a) => L.push(["cloud" + floor(r() * CLOUDS), a, r() * 2400 - 400, 380 + r() * 420, .42 + r() * .38, 4 + r() * 7]);
  isle(1, 58, 1290, 470, .6); isle(3, 67, 420, 330, .62); isle(4, 80, 1130, 620, .55); isle(2, 95, 330, 540, .6); isle(1, 109, 1240, 420, .5); L.push(["moon", 122, 420, 420, .5, 0]); isle(4, 137, 1130, 640, .55);
  for (let a = 50; a < 120; a += 5.5) puff(a + r() * 4);
  for (let a = 156, i = 0; a < 3000; a += 17, i++) { isle([3, 0, 2, 1, 4][i % 5], a, i % 2 ? 1200 + r() * 150 : 280 + r() * 160, 400 + r() * 220, .5 + r() * .12); puff(a + 9); if (i % 4 === 2) L.push([i % 8 === 2 ? "planet" : "moon", a + 8, i % 2 ? 380 : 1180, 380, .42, 0]); }
  return L.sort((a, b) => a[4] - b[4]);
})();

/** The ten stones with their blue inlay in this player's colour: 0 plain marble, 1 to 8 carved, 9 the golden floor. */
export function stonesFor(color, i = PIC.stones) {
  const c = document.createElement("canvas"); if (!i?.width) return c; c.width = i.width; c.height = i.height;
  const q = c.getContext("2d", { willReadFrequently: true }); q.drawImage(i, 0, 0);
  const hex = /^#/.test(color) ? color : getComputedStyle(document.documentElement).getPropertyValue(color).trim() || "#1f6fe5", t = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255), D = q.getImageData(0, 0, c.width, c.height), d = D.data;
  for (let k = 0; k < d.length; k += 4) {
    const r = d[k] / 255, g = d[k + 1] / 255, b = d[k + 2] / 255, hi = max(r, g, b), lo = min(r, g, b), m = clamp((b - max(r, g) - .04) / .14, 0, 1) * clamp((hi - lo) / max(hi, .01) * 2 - .5, 0, 1);
    if (m) { const f = (.25 * r + .35 * g + .4 * b) / .34; for (let j = 0; j < 3; j++) d[k + j] = d[k + j] * (1 - m) + 255 * m * clamp(t[j] * clamp(f, 0, 1.25) + clamp(f - 1.25, 0, 1) * .35, 0, 1); }
  }
  q.putImageData(D, 0, 0); return c;
}

/**
 * seats: [{ p, id, name, kind: "local" | "phone" | "cpu", skill }]. says(what, name) gives a line for the Pharaoh, or "".
 * on: { roll(round, die), swing(id, ms), landed(i, what), out(i) }. record: the tallest tower ever. party: nobody plays on the TV.
 * Returns { ready, run(), drop(i, late), stop(), towers }. run() resolves with the ranking, tallest first, once every person's tower is down.
 */
export function dropStage(ui, seats, { says = () => "", on = {}, record = 0, party = false, hint = "" }) {
  const cv = h("canvas", { class: "mb-cv", "aria-hidden": "true" }), g = cv.getContext("2d"), status = h("p", { class: "mb-sr", "aria-live": "polite" }), solo = seats.findIndex((s) => s.kind === "local");
  const tapper = solo < 0 ? null : h("button", { type: "button", class: "mb-tap", "aria-label": "Drop the stone" });
  const stage = h("div", { class: "mb", id: "mb" }, cv, status, tapper); ui.body.replaceChildren(stage);

  /* ---------- the screen ---------- */
  let k = 1, ox = 0, oy = 0, x0 = 0, x1 = W, y0 = 0, y1 = H, cap = TV ? 1280 : 1920, footPic = null;
  const size = () => {
    if (!stage.isConnected) { if (made) window.removeEventListener("resize", size); return; }
    const left = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - left, hh = innerHeight, d = min(2, devicePixelRatio || 1, cap / w);
    stage.style.left = left + "px"; stage.style.width = w + "px"; cv.width = near(w * d); cv.height = near(hh * d);
    k = min(cv.width / W, cv.height / H); ox = (cv.width - W * k) / 2; oy = (cv.height - H * k) / 2; x0 = -ox / k; x1 = W - x0; y0 = -oy / k; y1 = H - y0; footPic = null;
  };
  let made = false; size(); made = true; window.addEventListener("resize", size);

  /* ---------- the builders ---------- */
  const n = seats.length, gap = min(250, 1271 / max(1, n - 1));
  const P = seats.map((s, i) => ({ s, i, name: s.name, x: W / 2 + (i - (n - 1) / 2) * gap, b: [], hop: 1, from: BASE, fx: 0, st: "wait", lean: 0, show: 0, best: 0, bestAt: 0, streak: 0, safe: 0, k: 0, you: s.kind === "local", human: s.kind !== "cpu", stones: null, chip: null }));
  const byHeart = new Map(), ready = Promise.all(P.map(async (p) => {
    const c = p.s.p.color; if (!byHeart.has(c)) byHeart.set(c, stonesFor(c)); p.stones = byHeart.get(c); // one sheet a colour
    p.chip = await playerChipCanvas(c, p.s.p.icon, 288, 300, [-22, -33, 144, 150]).catch(() => null);
  }));
  const top = (p) => BASE - p.b.length * BH, alive = (p) => p.st !== "out", people = P.filter((p) => p.human), near1 = (p) => p.you || party;

  let T = 0, phase = "idle", pt = 0, round = 0, die = 3, swingT = 0, speed = 2, alone = 0, zone = 0, zoneT = -9, parts = [], dust = [], texts = [], ph = { s: "", t: -99, next: 0 }, rank = null, done = null, stopped = false;
  const cam = { x: 800, y: BASE - 214, z: 1 };
  const speak = (what, p, must) => { if (T < ph.next && !must) return; const s = says(what, p ? p.name : ""); if (s) { ph = { s, t: T, next: T + 11 }; status.textContent = s; } };
  const kind = (p) => { const c = p.b.length; if ((c + 1) % FLOOR === 0) return 9; if (!c) return 0; let q; do q = one([0, 1, 2, 3, 4, 5, 6, 7, 8, 1, 4, 6, 8]); while (q === p.b[c - 1].k); return q; };

  function next() {
    round++; phase = "roll"; pt = 0; die = 1 + floor(rnd() * 6); const up = people.filter(alive); alone = party && people.length > 1 && up.length === 1 ? alone + 1 : 0; speed = swingSpeed(die, round, alone, party);
    for (const p of P) if (alive(p)) { p.st = "wait"; p.k = kind(p); } dropSfx("roll"); on.roll?.(round, die);
  }
  function startSwing() {
    phase = "swing"; pt = 0; swingT = -(PI / 2 + 1.2) / speed; dropSfx("hang");
    for (const p of P) if (alive(p)) { p.st = "swing"; p.auto = null; if (!p.human || p.s.away?.()) p.auto = aimTime(die, speed, topX(p.b) + gauss() * (p.s.skill || 24) * (.5 + speed / 5.2), .3 + rnd() * 1.1); }
    on.swing?.(round);
  }
  /** Let go of builder i's stone. late = how long ago they did, in ms: a phone's tap takes a moment to get here. */
  function drop(i, late = 0) { const p = P[i]; if (!p || p.st !== "swing" || swingT < -.35) return false; p.st = "drop"; p.dx = swingAt(die, speed, swingT - late / 1000); p.dy = 0; p.vy = 0; p.hop = 0; p.from = top(p); p.fx = topX(p.b); if (near1(p)) dropSfx("fall"); return true; }
  const float = (p, s, c, big) => texts.push({ x: p.x + topX(p.b), y: top(p) - 118 - 40 * texts.filter((t) => t.p === p && t.t < 1).length, p, s, c, t: 0, big });
  const puff = (x, y, m) => { for (let i = 0; i < m; i++) dust.push({ x: x + (rnd() - .5) * HALF * 2, y, vx: (rnd() - .5) * 130, vy: -rnd() * 60, r: 5 + rnd() * 12, t: 0 }); };
  const rubble = (p, q, x, y, dir, i = 0) => parts.push({ p, k: q.k, w: q.w, x: p.x + x, y, a: 0, vx: dir * (60 + rnd() * 130 + i * 10), vy: -40 - rnd() * 120, va: dir * (1 + rnd() * 4), t: 0 });
  function lay(p, x, w, late = 0) {
    const q = { x, k: late ? kind(p) : p.k, w, t: T + late }; p.b.push(q); if (p.b.length > p.best) { p.best = p.b.length; p.bestAt = T + late; }
    if (q.k === 9) { p.safe = p.b.length; float(p, "Golden floor!", "#ffe27a", 1); if (rnd() < .5) speak("floor", p); }
  }
  function land(p) {
    const w = DICE[die].w, r = landing(p.b, p.dx); p.st = "done"; p.off = r.missed;
    if (r.missed) { rubble(p, { k: p.k, w }, p.dx, top(p) - BH / 2, Math.sign(r.off)); float(p, "Missed!", "#ff8a5c"); dropSfx(near1(p) ? "miss" : "missfar"); speak("miss", p, p.you); p.streak = 0; on.landed?.(p.i, { what: "miss", n: p.b.length }); return; }
    lay(p, r.perfect ? topX(p.b) : p.dx, w); puff(p.x + p.dx, top(p) + BH, 9); dropSfx(near1(p) ? "land" : "landfar"); let add = 0;
    if (r.perfect) {
      p.streak++; add = bonus(p.streak); float(p, ["", "Perfect! +1", "Perfect again! +2", "On fire! +2"][min(3, p.streak)], p.streak > 2 ? "#ffb13b" : "#ffe27a", 1);
      for (let i = 0; i < add; i++) lay(p, creep(topX(p.b)), min(w, 1), .12 + i * .13); dropSfx(near1(p) ? "perfect" : "perfectfar"); if (p.streak > 2 && rnd() < .5) speak("hot", p);
    } else p.streak = 0;
    const s = balance(p.b, p.safe); p.lean = s.lean; if (s.cut >= 0) p.fallAt = { t: T + .55, cut: s.cut, dir: Math.sign(s.lean) || 1 };
    on.landed?.(p.i, { what: s.cut >= 0 ? "tip" : r.perfect ? "perfect" : abs(p.lean) > .5 ? "lean" : "ok", add, n: p.b.length });
  }
  function collapse(p) {
    const { cut, dir } = p.fallAt, m = p.b.length - cut - 1; p.fallAt = null; p.from = top(p); p.fx = topX(p.b); for (let j = cut + 1; j < p.b.length; j++) if (j > p.b.length - 26) rubble(p, p.b[j], p.b[j].x, BASE - j * BH - BH / 2, dir, min(20, j - cut));
    p.b.length = cut + 1; p.lean = 0; p.hop = 0; p.long = 1; float(p, `−${m}`, "#ff8a5c", 1); puff(p.x, top(p), 22); dropSfx(near1(p) ? "crash" : "crashfar"); p.streak = 0; p.outAt = T + 1.1; speak("fall", p, p.you); on.out?.(p.i, p.best);
  }
  function finish() { phase = "end"; pt = 0; rank = [...P].sort((a, b) => b.best - a.best || a.bestAt - b.bestAt); ph.t = -99; dropSfx(rank[0].human ? "over" : "lost"); done?.(rank.map((p) => ({ i: p.i, best: p.best }))); }

  function step(dt) {
    T += dt; pt += dt; if (phase === "idle") return;
    if (phase === "roll" && pt > .85) startSwing();
    else if (phase === "swing") { swingT += dt; for (const p of P) if (p.st === "swing" && ((p.auto !== null && swingT >= p.auto) || pt > WAIT)) drop(p.i); if (P.every((p) => (p.st === "done" || !alive(p)) && !p.fallAt && !p.outAt)) { phase = "rest"; pt = 0; } }
    else if (phase === "rest" && pt > .5) people.some(alive) ? next() : finish();
    for (const p of P) {
      if (p.st === "drop") { p.vy += 2600 * dt; p.dy += p.vy * dt; if (p.dy >= HANG) land(p); }
      if (p.fallAt && T > p.fallAt.t) collapse(p);
      if (p.outAt && T > p.outAt) { p.outAt = 0; p.st = "out"; }
      if (p.hop < 1) { p.hop = min(1, p.hop + dt / (p.long ? .7 : .5)); if (p.hop === 1) p.long = 0; }
      p.show += (clamp(p.lean / TIP, -1, 1) - p.show) * min(1, dt * 7);
    }
    for (const q of parts) { q.t += dt; q.vy += 1500 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; if (q.y > BASE + 34 && q.vy > 0) { q.y = BASE + 34; q.vy *= -.35; q.vx *= .5; q.va *= .4; if (abs(q.vy) > 60) puff(q.x, q.y + 14, 3); else q.vy = 0; } }
    parts = parts.filter((q) => q.t < 3); for (const d of dust) { d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.r += 22 * dt; } dust = dust.filter((d) => d.t < .7); for (const t of texts) t.t += dt; texts = texts.filter((t) => t.t < 1.5);
    if (!rank) { const hi = max(...P.filter(alive).map((p) => p.b.length), 0); let z = 0; ZONES.forEach((q, i) => { if (hi >= q[0]) z = i; }); if (z > zone) { zone = z; zoneT = T; speak("zone" + z, null, true); } }
    camera(dt);
  }
  /** Follows everybody still building. On your own it stays with you when they are too far apart. */
  function camera(dt) {
    if (rank) { const w = rank[0], z = 1.12, up = top(w) + 70, low = BASE - 214 / z, end = min(low, up); cam.y = pt < 1.5 ? up + (low - up) * ease(clamp((pt - .3) / 1.2, 0, 1)) : low + (end - low) * ease(clamp((pt - 1.5) / 4.2, 0, 1)); cam.x = 800 + (min(1385, w.x + 190) - 800) * ease(clamp(pt / 1.4, 0, 1)); cam.z += (z - cam.z) * min(1, dt * 5); return; }
    const L = P.filter((p) => alive(p) && (p.human || !party)), Q = L.length ? L : P, hi = min(...Q.map(top)) - 225, lo = max(...Q.map(top)) + 40, z = clamp(600 / (lo - hi), .64, 1), me = P[solo]; let y = (hi + lo) / 2 + 65 / z;
    if (me && alive(me)) y = clamp(y, top(me) + 40 - 240 / z, top(me) - 225 + 375 / z); y = min(y, BASE - 214 / z);
    const q = min(1, dt * 2.6); cam.y += (y - cam.y) * q; cam.z += (z - cam.z) * q;
  }

  /* ---------- drawing ---------- */
  const text = (s, x, y, z, c, al = "center", sh = 6) => { g.font = `${z}px Nile, "Open Sans", sans-serif`; g.textAlign = al; g.textBaseline = "middle"; if (sh) { g.lineJoin = "round"; g.strokeStyle = "rgba(48,20,4,.85)"; g.lineWidth = sh; g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y); };
  /** Text that shrinks to fit a width, with its capitals exactly in the middle of y. */
  const snug = (s, x, y, z, c, w) => { g.font = `${z}px Nile, "Open Sans", sans-serif`; const f = z * min(1, w / g.measureText(s).width); g.font = `${f}px Nile, "Open Sans", sans-serif`; g.textBaseline = "middle"; const m = g.measureText("H"); text(s, x, y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2, f, c, "center", 0); };
  const wrap = (s, z, w) => { g.font = `${z}px Nile`; const out = [""]; for (const q of s.split(" ")) { const t = (out[out.length - 1] + " " + q).trim(); if (g.measureText(t).width > w && out[out.length - 1]) out.push(q); else out[out.length - 1] = t; } return out; };
  const block = (p, q, x, y, a = 0, sy = 1, w = 1) => { const i = p.stones; if (!i?.width) return; const sw = i.width / 2, sh = i.height / 5, plain = !a && sy === 1; const put = (dx, dy) => g.drawImage(i, (q % 2) * sw + .5, floor(q / 2) * sh + .5, sw - 1, sh - 1, dx, dy, HALF * 2 * w, BH + .6); if (plain) return put(x - HALF * w, y - BH / 2); g.save(); g.translate(x, y); g.rotate(a); g.scale(1, sy); put(-HALF * w, -BH / 2); g.restore(); };
  /** A chip standing at x, y. d = how wide the chip itself is. */
  const chip = (p, x, y, d, a = 0, sy = 1) => { const i = p.chip; if (!i) return; const u = d / 100; g.save(); g.translate(x, y); g.rotate(a); g.scale(1 / Math.sqrt(sy), sy); g.drawImage(i, -72 * u, -131 * u, 144 * u, 150 * u); g.restore(); };
  const SX = (x) => W / 2 + (x - cam.x) * cam.z, SY = (y) => H / 2 + (y - cam.y) * cam.z;

  function sky() {
    const alt = (y) => (BASE - (cam.y + (y - H / 2) / cam.z)) / BH, mid = alt(H / 2), q = g.createLinearGradient(0, y0, 0, y1); for (let i = 0; i <= 6; i++) q.addColorStop(i / 6, skyAt(alt(y0 + i * (y1 - y0) / 6))); g.fillStyle = q; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    const st = clamp((mid - 60) / 18, 0, 1); if (st) { g.fillStyle = "#fff"; for (const [x, y, r, f] of STARS) { g.globalAlpha = st * (.55 + .45 * sin(T * 2 + f)); g.beginPath(); g.arc(x0 + x * (x1 - x0), (((y + mid * 5) % 1300) + 1300) % 1300 - 200, r, 0, 7); g.fill(); } g.globalAlpha = 1; }
    // the palace always reaches both sides of the screen, whatever the camera does (Kevin: "it needs to never show behind it")
    const i = PIC.palace, z = 1 + (cam.z - 1) * .28, w = max(1800 * z, x1 - x0), s = w / 1800, m = w / (i.width || 1), y = SY(BASE - 34) - 1922 * s, e = y + i.height * m;
    if (i.width && y < y1) { const x = clamp(SX(800) - w / 2 + (cam.x - 800) * .55, x1 - w, x0); const from = max(0, (y0 - y) / m), to = min(i.height, (y1 - y) / m); if (to > from) g.drawImage(i, 0, from, i.width, to - from, x, y + from * m, w, (to - from) * m); if (e < y1 + 1) g.drawImage(i, 0, i.height - 2, i.width, 1, x, e - 1.5, w, y1 - e + 3); }
    for (const [name, a, x, sz, p, v] of SCENE) {
      const Y = H / 2 - (a - mid) * BH * cam.z * p, c = PIC[name]; if (Y < y0 - 500 || Y > y1 + 500 || !c.width) continue; const cw = sz * (.6 + .4 * cam.z), ch = cw * c.height / c.width; if (Y < y0 - ch || Y > y1 + ch) continue;
      const span = max(2600, x1 - x0 + 1000), X = (((x + v * T + 500) % span) + span) % span - 500 + min(0, x0); g.globalAlpha = name[0] === "c" ? 1 - clamp((a - 50) / 26, 0, .45) : 1; g.drawImage(c, X - cw / 2, Y - ch / 2 + sin(T * .9 + x) * 7, cw, ch); g.globalAlpha = 1;
    }
  }
  function draw() {
    g.setTransform(k, 0, 0, k, ox, oy); if (!TV) g.imageSmoothingQuality = "high"; sky();
    g.save(); g.translate(W / 2, H / 2); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y); const a0 = cam.y + (y0 - H / 2) / cam.z - 60, a1 = cam.y + (y1 - H / 2) / cam.z + 60;
    if (record > 4 && !rank) { const y = BASE - record * BH; if (y > a0 && y < a1) { g.strokeStyle = "rgba(255,214,110,.85)"; g.lineWidth = 3; g.setLineDash([16, 12]); g.beginPath(); g.moveTo(-900, y); g.lineTo(2500, y); g.stroke(); g.setLineDash([]); text("Tallest ever", W / 2, y - 20, 26, "#ffe27a"); } }
    for (const p of P) {
      const s = p.lean, an = Math.sign(s) * s * s * .02 + sin(T * 2.6 + p.x) * s * s * .02, py = BASE - max(0, p.safe - 1) * BH, low = max(0, floor((BASE - a1) / BH)), up = min(p.b.length, Math.ceil((BASE - a0) / BH)), held = min(p.safe, up);
      if (p.b.length && a1 > BASE) { g.fillStyle = "rgba(30,14,4,.34)"; g.beginPath(); g.ellipse(p.x + 34, BASE + 4, HALF + 26, 9, 0, 0, 7); g.fill(); }
      const halo = (q, j) => { if (q.t > T) return; g.fillStyle = "rgba(24,10,4,.13)"; for (const e of [14, 7]) g.fillRect(p.x + q.x - HALF * q.w - e, BASE - (j + 1) * BH, (HALF * q.w + e) * 2, BH); }; // a soft shadow, so the tower stands off the palace
      const laid = (q, j) => { if (q.t > T) return; const age = T - q.t, sq = age < .22 ? 1 - .16 * sin(age / .22 * PI) : 1, fall = j && age < .1 ? (1 - age / .1) * -26 : 0; block(p, q.k, p.x + q.x, BASE - j * BH - BH / 2 + (1 - sq) * BH / 2 + fall, 0, sq, q.w); };
      for (let j = low; j < held; j++) halo(p.b[j], j); for (let j = low; j < held; j++) laid(p.b[j], j);
      g.save(); g.translate(p.x, py); g.rotate(an); g.translate(-p.x, -py); for (let j = max(low, p.safe); j < up; j++) halo(p.b[j], j); for (let j = max(low, p.safe); j < up; j++) laid(p.b[j], j);
      const win = rank && p === rank[0], e = p.hop, to = top(p), y = p.from + (to - p.from) * e - (e < 1 ? sin(PI * e) * (p.long ? 70 : 96) : 0), x = p.fx + (topX(p.b) - p.fx) * e, idle = 1 + sin(T * 3 + p.x) * .012 + (win ? abs(sin(T * 7)) * .05 : 0);
      if (p.st === "swing" || p.st === "drop") hanging(p);
      if (p.streak > 2 && alive(p) && !rank) { const q = g.createRadialGradient(p.x + x, y - 42, 10, p.x + x, y - 42, 78 + sin(T * 9) * 6); q.addColorStop(0, "rgba(255,190,60,.85)"); q.addColorStop(1, "rgba(255,150,30,0)"); g.fillStyle = q; g.beginPath(); g.arc(p.x + x, y - 42, 88, 0, 7); g.fill(); }
      if (!alive(p) && !rank) g.globalAlpha = .6; if (y > a0 - 60 && y < a1 + 200) chip(p, p.x + x, y - (win ? abs(sin(T * 5)) * 16 : 0), 66, p.long && e < 1 ? e * 6.28 * Math.sign(p.fx || 1) : 0, idle); g.globalAlpha = 1; g.restore();
    }
    for (const q of parts) { g.globalAlpha = clamp(3 - q.t, 0, 1); block(q.p, q.k, q.x, q.y, q.a, 1, q.w); } g.globalAlpha = 1;
    for (const d of dust) { g.fillStyle = `rgba(238,206,150,${.55 * (1 - d.t / .7)})`; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill(); }
    for (const t of texts) { g.globalAlpha = clamp((1.5 - t.t) * 2, 0, 1); text(t.s, t.x, t.y - 34 * min(1, t.t * 2.2), (t.big ? 32 : 28) / Math.sqrt(cam.z), t.c); } g.globalAlpha = 1; g.restore();
    hud();
  }
  function hanging(p) { // on its rope, or on its way down
    const w = DICE[die].w, sw = p.st === "swing", x = sw ? swingAt(die, speed, swingT) : p.dx, y = top(p) - BH / 2 - HANG + (sw ? -((1 - clamp(pt / .45, 0, 1)) ** 2) * 420 : p.dy), X = p.x + x, hx = sw ? X : p.x + p.dx * .6, hy = sw ? y - 58 : top(p) - HANG - 90 - p.dy * 1.4;
    g.strokeStyle = "#a8803f"; g.lineCap = "round"; g.lineWidth = 4; g.beginPath(); g.moveTo(p.x + x * .1, top(p) - 760); g.lineTo(hx, hy); g.stroke();
    if (sw) { g.lineWidth = 3; g.beginPath(); g.moveTo(X - 42 * w, y - 14); g.lineTo(X, y - 58); g.lineTo(X + 42 * w, y - 14); g.stroke(); } g.fillStyle = "#ffc247"; g.strokeStyle = "#7c4a0a"; g.lineWidth = 2; g.beginPath(); g.arc(hx, hy, 8, 0, 7); g.fill(); g.stroke(); block(p, p.k, X, y, sw ? -x * .0011 : 0, 1, w);
  }

  /* ---------- names, the footer and the scores ---------- */
  function hud() {
    let q = g.createLinearGradient(0, y0, 0, y0 + 92); q.addColorStop(0, "rgba(12,24,72,.6)"); q.addColorStop(1, "rgba(12,24,72,0)"); g.fillStyle = q; g.fillRect(x0, y0, x1 - x0, 92); if (rank) return board();
    q = g.createLinearGradient(0, y1 - 250, 0, y1); q.addColorStop(0, "rgba(12,24,72,0)"); q.addColorStop(1, "rgba(12,24,72,.7)"); g.fillStyle = q; g.fillRect(x0, y1 - 250, x1 - x0, 250);
    for (let a = max(5, floor((BASE - cam.y) / BH / 5) * 5 - 40); a < (BASE - cam.y) / BH + 40; a += 5) { const y = SY(BASE - a * BH); if (y < 100 || y > 650) continue; const big = a % 10 === 0; g.globalAlpha = big ? .95 : .6; g.fillStyle = "#fff"; g.fillRect(x0, y - 1.5, big ? 30 : 16, 3); if (big) text(a, x0 + 40, y + 1, 23, "#fff", "left", 5); } g.globalAlpha = 1; // how high is this?
    const zt = T - zoneT; if (zt < 2.8) { g.globalAlpha = clamp(min(zt * 4, (2.8 - zt) * 2.5), 0, 1); text(ZONES[zone][1], W / 2, 122, 52, "#ffe9b8", "center", 10); g.globalAlpha = 1; }
    footer(); tags(); const t = T - ph.t, up = t < 4.6 ? ease(clamp(min(t * 3.2, (4.6 - t) * 3.2), 0, 1)) : 0, PY = y1 - 58;
    if (up > 0) { // the Pharaoh climbs up over the footer when there is something to say
      const i = PIC.pharaoh, s = 104 / 330, sy = 1 + (t < 2 ? sin(T * 17) * .02 : 0); g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - 23 - y0); g.clip(); g.translate(x0 + 132, y1 - 14 + (1 - up) * 150); g.rotate(sin(T * 2.4) * .03); g.scale(s, s * sy); if (i.width) g.drawImage(i, -210, -420, 420, 420); g.restore();
      const L = wrap(ph.s, 26, 400); g.globalAlpha = up; L.forEach((l, j) => snug(l, x0 + 428, PY + (j - (L.length - 1) / 2) * 31, 26, "#ffe6a6", 430)); g.globalAlpha = 1;
    } else { const b = P.reduce((a, p) => (p.best > a.best ? p : a)); snug(b.best > 1 ? `Tallest so far: ${b.you && b.name === "You" ? "you" : b.name}, ${b.best}` : "Who can build the tallest?", x0 + 322, PY, 28, "#fff3d6", 530); }
    const r = phase === "roll" ? pt : phase === "idle" ? 0 : 9, b = r < .75 ? abs(sin(r * 12)) * 90 * (.8 - r) : 0, f = r < .7 ? 1 + ((floor(r * 16) * 5 + round) % 6) : die, d = PIC["d" + f];
    g.save(); g.translate(W / 2 - (r < .7 ? (.7 - r) * 120 : 0), y1 - 54 - (phase === "idle" ? 0 : b)); g.rotate(r < .7 && phase !== "idle" ? (.7 - r) * -9 : 0); if (d.width) g.drawImage(d, -37, -37, 74, 74); g.restore(); const me = P[solo], RX = x1 - 322;
    if (phase === "idle") return snug(hint, RX, PY, 28, "#fff3d6", 530); if (r < .75) return;
    snug(DICE[die].name, RX, PY - 17, 31, "#ffe27a", 530); const left = people.filter((p) => p.st === "swing").length;
    snug(!me ? (phase === "swing" && left ? (left === 1 && people.filter(alive).length > 1 ? `Waiting for ${people.find((p) => p.st === "swing").name}` : "Tap your phone to drop") : alone ? "Last one standing. How high can you go?" : `Stone ${round}`) : !alive(me) ? "Yours tipped over" : me.st === "swing" ? "Tap to drop!" : me.st === "drop" ? "Falling" : me.off ? "Missed, try again" : abs(me.lean) > .5 ? "Yours is leaning" : me.streak ? "Perfect" : "Nicely down", RX, PY + 19, 25, "#fff", 530);
  }
  const plaque = (i, x, y, w, hh) => { const c = i.height * .608, e = c * hh / i.height; if (!i.width) return; g.drawImage(i, 0, 0, c, i.height, x - w / 2, y - hh / 2, e, hh); g.drawImage(i, c, 0, i.width - 2 * c, i.height, x - w / 2 + e - .5, y - hh / 2, w - 2 * e + 1, hh); g.drawImage(i, i.width - c, 0, c, i.height, x + w / 2 - e, y - hh / 2, e, hh); };
  /** One piece of palace stonework each: the name, and in its foot the balance. The gem sits in the middle while the tower is straight. */
  function tags() {
    const z = max(.8, cam.z), hh = 60 * z, w = min(gap * cam.z * .985, 214 * z);
    for (const p of P) {
      const x = SX(p.x), y = 708, ty = SY(top(p)), out = !alive(p); g.globalAlpha = out ? .6 : 1; plaque(p.you ? PIC.you : PIC.tag, x, y, w, hh); snug(`${p.name} ${out ? p.best : p.b.length}`, x, y - 4.1 * z, 25 * z, p.you ? "#ffe7a6" : "#1c2c66", w - 58 * z);
      if (phase !== "idle" && !out) { const a = abs(p.show), c = a > .72 ? "#ff4a2e" : a > .45 ? "#ffb52e" : "#5fe07a", big = a > .72 ? 1 + .18 * sin(T * 14) : 1, X = x + p.show * w * .34, Y = y + hh * .385; for (const [r, f] of [[7.6, "#fff3cf"], [6.6, "#8a5510"], [5.4, c]]) { g.fillStyle = f; g.beginPath(); g.arc(X, Y, r * z * big, 0, 7); g.fill(); } g.fillStyle = "rgba(255,255,255,.75)"; g.beginPath(); g.arc(X - 1.6 * z, Y - 1.8 * z, 1.7 * z, 0, 7); g.fill(); }
      if (!out && phase !== "idle" && (ty < 60 || ty > 690)) { const d = ty < 60 ? -1 : 1, yy = ty < 60 ? 88 : 662; g.fillStyle = "#fff"; g.beginPath(); g.moveTo(x - 11, yy - d * 7); g.lineTo(x + 11, yy - d * 7); g.lineTo(x, yy + d * 9); g.fill(); } g.globalAlpha = 1;
    }
  }
  /** The palace wall along the bottom, built once for the width of the screen: the lotus frieze repeats and the columns stand at the ends. */
  function footer() {
    const i = PIC.foot; if (!i.width) return;
    if (!footPic) {
      const u = i.width / 2022, c = footPic = document.createElement("canvas"), q = c.getContext("2d"), full = (x1 - x0) * i.height / FOOT, A = 185 * u, S = 85 * u, m0 = 693 * u, m1 = 1329 * u, side = (full - (m1 - m0)) / 2, room = side - A - (m0 - A - 5 * S), many = max(1, near(room / S)), pw = room / many;
      c.width = near(full); c.height = i.height; const put = (sx, sw, dx, dw = sw) => q.drawImage(i, sx, 0, sw, i.height, dx, 0, dw + 1, i.height);
      for (const flip of [0, 1]) { q.save(); if (flip) { q.translate(full, 0); q.scale(-1, 1); } put(0, A, 0); for (let j = 0; j < many; j++) put(A + (j % 5) * S, S, A + j * pw, pw); put(A + 5 * S, m0 - A - 5 * S, A + many * pw); q.restore(); } put(m0, m1 - m0, side);
    }
    g.drawImage(footPic, x0, y1 - FOOT, x1 - x0, FOOT);
  }
  function board() { // who got the highest tower
    const o = clamp((pt - 2.2) * 1.6, 0, 1), X = x1 - 520; if (!o) return; g.globalAlpha = o; const q = g.createLinearGradient(X - 260, 0, X + 60, 0); q.addColorStop(0, "rgba(14,26,84,0)"); q.addColorStop(1, "rgba(14,26,84,.86)"); g.fillStyle = q; g.fillRect(X - 260, y0, 800, y1 - y0);
    text("Tallest towers", X + 20, 138, 50, "#ffe27a", "left", 8); rank.forEach((p, i) => { const y = 218 + i * 66; if (p.you) { g.fillStyle = "rgba(255,200,90,.25)"; g.beginPath(); g.rect(X + 4, y - 31, 470, 62); g.fill(); } text(i + 1, X + 34, y + 2, 28, "#ffd9a0", "center", 0); chip(p, X + 90, y + 24, 29); g.font = "32px Nile"; text(p.name, X + 142, y + 2, 32 * min(1, 230 / g.measureText(p.name).width), "#fff", "left", 0); text(p.best, X + 456, y + 2, 38, i ? "#fff" : "#ffe27a", "right", 0); });
    const b = max(...people.map((p) => p.best)); text(b > record && record ? "The tallest tower ever!" : record ? `Tallest ever: ${record}` : `${rank[0].name === "You" ? "You" : rank[0].name} built the tallest`, X + 20, 780, 29, "#ffe9b8", "left", 0); g.globalAlpha = 1;
  }

  /* ---------- the clock, and your finger ---------- */
  let last = performance.now(), frames = 0, spent = 0;
  const frame = () => {
    if (stopped || !stage.isConnected) return; requestAnimationFrame(frame); const now = performance.now(), gone = now - last; last = now; if (clock.paused) return;
    let dt = min(.25, gone / 1000); while (dt > 1e-4) { const d = min(1 / 60, dt); step(d); dt -= d; } draw();
    if (gone < 400) { frames++; spent += gone; } if (frames === 90) { if (spent / 90 > 36 && cap > 800) { cap = near(max(800, min(cap, cv.width) * .8)); size(); } frames = spent = 0; } // a slow screen gets fewer dots, not fewer frames
  };
  let pressed = 0; const tap = () => { pressed = performance.now(); if (!clock.paused) drop(solo); };
  if (tapper) {
    tapper.addEventListener("pointerdown", tap); tapper.addEventListener("click", () => { if (performance.now() - pressed > 700) tap(); });
    const key = (e) => { if (!stage.isConnected) { window.removeEventListener("keydown", key); return; } if (e.repeat || ![" ", "Enter"].includes(e.key) || (e.target !== tapper && e.target !== document.body)) return; e.preventDefault(); tap(); };
    window.addEventListener("keydown", key); tapper.focus({ preventScroll: true });
  }
  requestAnimationFrame(frame);
  return {
    ready, drop,
    run: () => new Promise((ok) => { done = ok; zoneT = T; speak("start", null, true); next(); window.addEventListener("gamesroom:leave", () => { stopped = true; ok(null); }, { once: true }); }),
    stop() { stopped = true; },
    get towers() { return P.map((p) => ({ n: p.b.length, best: p.best, st: p.st, x: topX(p.b), lean: p.lean })); }, get phase() { return phase; }, get swing() { return { die, speed, t: swingT }; },
  };
}
