// MINE'S BIGGER, the stage of "Drop It" (Kevin 2026-12-26: "tap to drop", "go up forever if they can", "I love this"; 2026-12-28: real weight, stones of every height, metres, two dice
// rolled by the Pharaoh, "This looks good"). Everybody has a tower on the marble floor of the Pharaoh's palace. The red dice says what the next stone is and the blue one how fast it
// swings; you let go, and from there its weight does the rest. If anything already built falls down, your game is over. The throne room, the great gate and the pyramids go by as the
// towers climb, then the clouds, then only stars. The physics is lib/weight.js, the stones and speeds lib/droprules.js; the game itself (phones, films, scores) games/table/mines-bigger.js.
// All of it is drawn on one canvas, in units of 1600 x 900 in the middle of the screen; the picture and the footer carry on to the edges of any other shape.
// Pictures: tools/pyramid/drop.py and shapes.py. Look round the canvas: css/pyramid.css.
import { h, sleep, clock } from "./util.js";
import { soundSet } from "./fx.js";
import { playerChipCanvas } from "./chips.js";
import { HALF, M, DEAD, SHAPES, SWING, metres, swingSpeed, swingAt, aimTime } from "./droprules.js";
import { Weight, stone, weightOn, rest, EDGE } from "./weight.js";
import { paced } from "./pace.js";
const BH = 35.5, KINDS = Object.values(SHAPES).flat(); // BH = how much of the scenery goes by, KINDS = every stone there is
const MARKS = [[20, "The Sphinx"], [62, "The Step Pyramid"], [105, "The Red Pyramid"], [147, "The Great Pyramid"]];

const W = 1600, H = 900, BASE = 676, HANG = 128, FOOT = 146, WAIT = 8, ROLL = 1.05; // the floor, how high a stone hangs, the footer, and the longest a stone waits for you
const SRC = "/brand/pyramid/drop/", TV = document.documentElement.classList.contains("tv");
const CLOUDS = 4, NAMES = ["palace", ...KINDS.map((s) => "s-" + s[2]), "foot", "tag", "you", ...[0, 1, 2, 3].map((i) => "cloud" + i), ...[1, 2, 3, 4, 5, 6].map((i) => "d" + i)];
const PIC = {}, { min, max, abs, sin, PI, floor, round: near } = Math;
const clamp = (v, a, b) => max(a, min(b, v)), ease = (t) => t * t * (3 - 2 * t), rnd = Math.random, one = (a) => a[floor(rnd() * a.length)];
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * PI * rnd());

export const dropSfx = soundSet({ roll: [["dice", 0, .6]], hang: [["hover", 0, .8]], fall: [["fall", 0, .35]], land: [["lc-pow", 0, .5]], landfar: [["lc-pow", 0, .17]], perfect: [["perfect", 0, .6]], perfectfar: [["perfect", 0, .22]], crash: [["m-wreck", 0, .55]], crashfar: [["m-wreck", 0, .3]],
  miss: [["ooh", 0, .55]], missfar: [["ooh", 0, .18]], over: [["applause", 0, .7]], lost: "awww", creak: [["slide", 0, .3]] });

/** Fetches the paintings, so the palace is there when the lobby closes. */
export function palaceReady() {
  const get = (n) => { const src = n === "pharaoh" ? "/brand/pyramid/pharaoh.webp" : `${SRC}${n}.webp`; if (!PIC[n]) { PIC[n] = new Image(); PIC[n].src = src; } return PIC[n].decode().catch(() => {}); };
  // the blue dice are the red ones with their red and blue swapped over
  const blueDice = async () => { for (let n = 1; n < 7; n++) { await get("d" + n); const i = PIC["d" + n], c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const q = c.getContext("2d"); q.drawImage(i, 0, 0); const D = q.getImageData(0, 0, c.width, c.height), d = D.data; for (let k = 0; k < d.length; k += 4) { const a = d[k]; d[k] = d[k + 2]; d[k + 2] = a; } q.putImageData(D, 0, 0); PIC["b" + n] = c; } };
  return Promise.race([Promise.all([blueDice(), ...[...NAMES, "pharaoh"].map(get), document.fonts?.load("30px Nile")]), sleep(9000)]);
}

/** What each height is called, in metres. The sky goes on for ever; past the last of these it only counts. */
const ZONES = [[0, "The throne room"], [16, "The great gate"], [30, "Over the pyramids"], [60, "Into the clouds"], [74, "The gods upstairs"], [88, "Above the clouds"], [106, "Among the stars"], [180, "Where the gods go on holiday"], [240, "Past the last map"], ...Array.from({ length: 40 }, (_, i) => [300 + i * 50, `${300 + i * 50} metres up`])];
const SKY = [[-8, 206, 208, 240], [6, 150, 190, 240], [22, 72, 138, 222], [38, 32, 92, 190], [50, 20, 68, 160], [76, 16, 52, 134], [100, 14, 38, 106]];
{ const far = [[44, 18, 86], [16, 40, 88], [10, 62, 78], [70, 20, 74], [24, 20, 70], [84, 34, 52], [14, 34, 96]]; for (let i = 0; i < 70; i++) SKY.push([150 + i * 45, ...far[i % far.length]]); }
export const skyAt = (a) => { let i = 0; while (i < SKY.length - 2 && a > SKY[i + 1][0]) i++; const p = SKY[i], q = SKY[i + 1], k = clamp((a - p[0]) / (q[0] - p[0]), 0, 1); return `rgb(${[1, 2, 3].map((j) => near(p[j] + (q[j] - p[j]) * k))})`; };
const seeded = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const STARS = (() => { const r = seeded(9); return Array.from({ length: 260 }, () => [r(), r() * 1300, .7 + r() * 1.9, r() * 6]); })();
// the clouds on the way up, and above them nothing but stars (Kevin: "just have it go into the clouds and then the stars"): [picture, height, across, size, how near, drift]
const SCENE = (() => {
  const r = seeded(5), L = []; for (let a = 56; a < 72; a += 1.25) L.push(["cloud" + floor(r() * CLOUDS), a + r(), r() * 2400 - 400, 300 + r() * 280, .86 + r() * .14, 4 + r() * 7]);
  return L.sort((a, b) => a[4] - b[4]);
})();

/** A sheet of stones with its blue inlay in this player's colour. The films (lib/dropfilm.js) paint theirs with it too. */
export function stonesFor(color, i) {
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
 * on: { roll(round, stone, swing), swing(round), landed(i, { what, n }), out(i, best) }. record: the tallest tower ever, in metres. party: nobody plays on the TV.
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
  const P = seats.map((s, i) => ({ s, i, name: s.name, x: W / 2 + (i - (n - 1) / 2) * gap, W: null, m: 0, hop: 1, from: BASE, fx: 0, st: "wait", lean: 0, show: 0, best: 0, bestAt: 0, streak: 0, safeM: 0, k: 0, you: s.kind === "local", human: s.kind !== "cpu", art: null, chip: null }));
  const byHeart = new Map(), ready = Promise.all(P.map(async (p) => {
    const c = p.s.p.color; if (!byHeart.has(c)) byHeart.set(c, Object.fromEntries(KINDS.map((s) => [s[2], stonesFor(c, PIC["s-" + s[2]])]))); p.art = byHeart.get(c); // one sheet a colour
    p.chip = await playerChipCanvas(c, p.s.p.icon, 288, 300, [-22, -33, 144, 150]).catch(() => null);
  }));
  // p.W = this tower's own little world: the floor and every stone, with real weight. Everything is measured from the tower's own middle.
  const loose = (p) => p.W.bodies.slice(1).filter((q) => !q.lost && !q.fall), topmost = (p) => { const L = loose(p); return L[L.length - 1] || p.W.bodies[0]; };
  const top = (p) => { const q = topmost(p); return q.y - q.hh * Math.cos(q.a); }, topX = (p) => { const q = topmost(p); return q.x + q.hh * sin(q.a); };
  const alive = (p) => p.st !== "out", people = P.filter((p) => p.human), near1 = (p) => p.you || party;
  const floorOf = (p, x, y, w) => { p.W = new Weight(); p.W.bodies.push(stone(x, y + 20, w, 40, true)); }; P.forEach((p) => floorOf(p, 0, BASE, 420));

  let T = 0, phase = "idle", pt = 0, round = 0, die = 3, blue = 3, sp = SHAPES[3][0], swingT = 0, speed = 2, alone = 0, zone = 0, zoneT = -9, dust = [], texts = [], ph = { s: "", t: -99, next: 0 }, rank = null, done = null, stopped = false;
  const cam = { x: 800, y: BASE - 214, z: 1 };
  const speak = (what, p, must) => { if (T < ph.next && !must) return; const s = says(what, p ? p.name : ""); if (s) { ph = { s, t: T, next: T + 11 }; status.textContent = s; } };
  const kind = (S) => floor(rnd() * S[3]); // which of its patterns
  function next() {
    round++; phase = "roll"; pt = 0; die = 1 + floor(rnd() * 6); sp = one(SHAPES[die]); blue = 1 + floor(rnd() * 6); const up = people.filter(alive); alone = party && people.length > 1 && up.length === 1 ? alone + 1 : 0; speed = swingSpeed(blue, round, alone);
    for (const p of P) if (alive(p)) { p.st = "wait"; p.k = kind(sp); p.sc = clamp(topX(p), -70, 70); } dropSfx("roll"); on.roll?.(round, sp, SWING[blue][0]);
  }
  function startSwing() {
    phase = "swing"; pt = 0; swingT = -(PI / 2 + 1.2) / speed; dropSfx("hang");
    for (const p of P) if (alive(p)) { p.st = "swing"; p.auto = null; if (!p.human || p.s.away?.()) p.auto = aimTime(speed, topX(p) - p.sc - p.lean * 26 + gauss() * (p.s.skill || 20) * (.5 + speed / 5.2), .3 + rnd() * 1.1); }
    on.swing?.(round);
  }
  /** Let go of builder i's stone. */
  function drop(i, late = 0) {
    const p = P[i]; if (!p || p.st !== "swing" || swingT < -.35) return false; const x = p.sc + swingAt(speed, swingT - late / 1000); p.st = "drop"; p.hop = 0; p.long = 0; p.from = top(p); p.fx = topX(p); p.to = topmost(p); p.hung = x; p.tl = 0; p.quiet = 0; p.off = false;
    const q = p.now = Object.assign(stone(x, top(p) - HANG - sp[4] * M / 2, HALF * 2 * sp[1], sp[4] * M), { k: p.k, m: sp[4], w: sp[1], s: sp, fall: 1, t: T }); p.goal = top(p); p.W.bodies.push(q); p.W.wake = 1; if (near1(p)) dropSfx("fall"); return true;
  }
  const float = (p, s, c, big) => texts.push({ x: p.x + topX(p), y: top(p) - 118 - 40 * texts.filter((t) => t.p === p && t.t < 1).length, p, s, c, t: 0, big });
  const puff = (x, y, m) => { for (let i = 0; i < m; i++) dust.push({ x: x + (rnd() - .5) * HALF * 2, y, vx: (rnd() - .5) * 130, vy: -rnd() * 60, r: 5 + rnd() * 12, t: 0 }); };
  const count = (p) => { p.m = loose(p).reduce((a, q) => a + q.m, 0); if (p.m > p.best) { p.best = p.m; p.bestAt = T; } let load = 0; for (let i = p.W.bodies.length - 1; i >= 0; i--) { const q = p.W.bodies[i]; q.above = load; if (!q.lost) load += (q.m || 0) * (q.w || 0); } };
  const lost = (p, q) => { q.lost = T; count(p); };
  /** The stone has touched down: from here on its weight does the rest. */
  function touched(p) {
    const q = p.now, L = loose(p); q.t = T; p.tl = T; for (const b of L) b.y0 = b.y; count(p); puff(p.x + q.x, q.y + q.hh, 9); dropSfx(near1(p) ? "land" : "landfar"); p.perfect = L.length > 1 ? abs(q.off) < DEAD : false;
    if (p.perfect) { p.streak++; float(p, p.streak > 1 ? "Perfect! +2 m" : "Perfect! +1 m", p.streak > 2 ? "#ffb13b" : "#ffe27a", 1); dropSfx(near1(p) ? "perfect" : "perfectfar"); p.more = min(2, p.streak); if (p.streak > 2 && rnd() < .5) speak("hot", p); } else p.streak = 0;
  }
  function judge(p) { // everything has stopped moving
    p.st = "done"; p.now = null; const q = topmost(p); on.landed?.(p.i, { what: p.off ? "miss" : p.perfect ? "perfect" : "ok", n: p.m, lean: abs(p.lean) > .5 ? Math.sign(p.lean) : 0 });
  }
  function weigh(p, dt) {
    const B = p.W.bodies;
    if (B.length > 1 && (p.W.wake || p.now || B.some((q) => q.lost))) p.W.step(dt);
    const L = loose(p); let fast = 0; for (const q of L) fast = max(fast, Math.hypot(q.vx, q.vy), abs(q.va) * 40);
    if (p.now && !p.tl) { if (!p.now.fall) touched(p); else if (p.now.y - p.now.hh > p.goal + 26) { p.now.fall = 0; slip(p, p.now); } }
    if (p.more && T > p.tl + .28 && fast < 40) { p.more--; const S = SHAPES[1][1], q = Object.assign(stone(topX(p), top(p) - M / 2 - 12, HALF * 2 * S[1], M), { k: kind(S), extra: 1, m: 1, w: S[1], s: S, t: T }); q.y0 = q.y + 14; p.W.bodies.push(q); p.tl = T; count(p); dropSfx(near1(p) ? "land" : "landfar"); }
    // has anything come off?
    let gone = 0; for (const q of L) if (q.y0 && (q.y - q.y0 > 24 || abs(q.a) > .62)) { if (q === p.now) slip(p, q); else if (q.extra && !p.down && q === L[L.length - 1] && L.length > 2) { lost(p, q); float(p, "Slipped off!", "#ff8a5c"); } else { lost(p, q); gone += q.m; p.down = (p.down || 0) + 1; } }
    if (gone) { p.gone = (p.gone || 0) + gone; p.goneAt = T; p.streak = 0; p.more = 0; if (p.down === 1) dropSfx(near1(p) ? "crash" : "crashfar"); }
    if (p.gone && T > p.goneAt + .3) { float(p, `−${metres(p.gone)}`, "#ff8a5c", 1); p.gone = 0; }
    if (p.down && !p.outAt && alive(p)) { p.outAt = T + 1.5; p.now = null; p.st = "done"; speak("fall", p, p.you); on.out?.(p.i, p.best); }
    const lq = topmost(p); if (lq !== p.to) { if (p.hop >= 1) { p.from = p.cy ?? top(p); p.fx = p.cx ?? topX(p); p.hop = 0; p.long = p.down ? 1 : 0; } p.to = lq; }
    // how the weight sits: the furthest that anything's load is from the middle of what holds it
    const now = [B[0], ...loose(p)], w = weightOn(now), lean = w.lean; p.lean = lean; p.fast = fast; if (!p.down && (fast < 4 || abs(lean) > EDGE)) rest(now);
    if (abs(lean) > .7 && T > (p.creak || 0) && fast > 3 && near1(p)) { p.creak = T + 1.6; dropSfx("creak"); }
    if (p.now && p.tl && !p.more) { p.quiet = fast < 5 ? p.quiet + dt : 0; if (p.quiet > .22 || T > p.tl + 3.2) judge(p); }
    if (!p.now && fast < 2) p.W.wake = 0; else p.W.wake = 1;
    for (const q of p.W.bodies) if (q.lost) { if (q.y + q.hh > BASE + 40 && q.vy > 0) { q.y = BASE + 40 - q.hh; q.vy *= -.3; q.vx *= .5; q.va *= .5; if (abs(q.vy) > 60) puff(p.x + q.x, q.y + 14, 3); } if (T > q.lost + 1.3) q.ghost = 1; } p.W.bodies = p.W.bodies.filter((q) => !q.lost || T < q.lost + 3.2);
  }
  function slip(p, q) { lost(p, q); p.off = true; p.streak = 0; p.more = 0; p.perfect = false; if (!loose(p).some((b) => abs(b.a) > .3)) { float(p, p.tl ? "Slipped off!" : "Missed!", "#ff8a5c"); dropSfx(near1(p) ? "miss" : "missfar"); speak("miss", p, p.you); } if (!p.tl) { p.tl = T; } }
  function finish() { phase = "end"; pt = 0; rank = [...P].sort((a, b) => b.best - a.best || a.bestAt - b.bestAt); ph.t = -99; dropSfx(rank[0].human ? "over" : "lost"); done?.(rank.map((p) => ({ i: p.i, best: p.best }))); }

  function step(dt) {
    T += dt; pt += dt; if (phase === "idle") return;
    if (phase === "roll" && pt > ROLL + .55) startSwing();
    else if (phase === "swing") { swingT += dt; for (const p of P) if (p.st === "swing" && ((p.auto !== null && swingT >= p.auto) || pt > WAIT)) drop(p.i); if (P.every((p) => (p.st === "done" || !alive(p)) && !p.outAt)) { phase = "rest"; pt = 0; } }
    else if (phase === "rest" && pt > .35) people.some(alive) ? next() : finish();
    for (const p of P) {
      weigh(p, dt); if (p.outAt && T > p.outAt) { p.outAt = 0; p.st = "out"; }
      if (p.hop < 1) { p.hop = min(1, p.hop + dt / (p.long ? .7 : .5)); if (p.hop === 1) p.long = 0; }
      p.show += (clamp(p.lean, -1, 1) - p.show) * min(1, dt * 7);
    }
    for (const d of dust) { d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.r += 22 * dt; } dust = dust.filter((d) => d.t < .7); for (const t of texts) t.t += dt; texts = texts.filter((t) => t.t < 1.5);
    if (!rank) { const hi = max(...P.filter(alive).map((p) => p.m), 0); let z = 0; ZONES.forEach((q, i) => { if (hi >= q[0]) z = i; }); if (z > zone) { zone = z; zoneT = T; speak("zone" + z, null, true); } }
    camera(dt);
  }
  /** Follows everybody still building. On your own it stays with you when they are too far apart. */
  function camera(dt) {
    if (rank) { const w = rank[0], z = 1.12, up = top(w) + 70, low = BASE - 214 / z, end = min(low, up); cam.y = pt < 1.5 ? up + (low - up) * ease(clamp((pt - .3) / 1.2, 0, 1)) : low + (end - low) * ease(clamp((pt - 1.5) / 4.2, 0, 1)); cam.x = 800 + (min(1385, w.x + 190) - 800) * ease(clamp(pt / 1.4, 0, 1)); cam.z += (z - cam.z) * min(1, dt * 5); return; }
    const L = P.filter((p) => alive(p) && (p.human || !party)), Q = L.length ? L : P, hi = min(...Q.map(top)) - 190 - sp[4] * M, lo = max(...Q.map(top)) + 40, z = clamp(600 / (lo - hi), .64, 1), me = P[solo]; let y = (hi + lo) / 2 + 65 / z;
    if (me && alive(me)) y = clamp(y, top(me) + 40 - 240 / z, top(me) - 190 - sp[4] * M + 375 / z); y = min(y, BASE - 214 / z);
    const q = min(1, dt * 2.6); cam.y += (y - cam.y) * q; cam.z += (z - cam.z) * q;
  }

  /* ---------- drawing ---------- */
  const text = (s, x, y, z, c, al = "center", sh = 6) => { g.font = `${z}px Nile, "Open Sans", sans-serif`; g.textAlign = al; g.textBaseline = "middle"; if (sh) { g.lineJoin = "round"; g.strokeStyle = "rgba(48,20,4,.85)"; g.lineWidth = sh; g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y); };
  /** Text that shrinks to fit a width, with its capitals exactly in the middle of y. */
  const snug = (s, x, y, z, c, w) => { g.font = `${z}px Nile, "Open Sans", sans-serif`; const f = z * min(1, w / g.measureText(s).width); g.font = `${f}px Nile, "Open Sans", sans-serif`; g.textBaseline = "middle"; const m = g.measureText("H"); text(s, x, y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2, f, c, "center", 0); };
  const wrap = (s, z, w) => { g.font = `${z}px Nile`; const out = [""]; for (const q of s.split(" ")) { const t = (out[out.length - 1] + " " + q).trim(); if (g.measureText(t).width > w && out[out.length - 1]) out.push(q); else out[out.length - 1] = t; } return out; };
  const slab = (p, q, x, y, a = 0, sy = 1) => { // one sheet for every sort of stone, with its patterns side by side
    const i = p.art[q.s[2]], n = q.s[3]; if (!i?.width) return; const sw = i.width / n, w = HALF * 2 * q.w, hh = q.m * M; g.save(); g.translate(x, y); g.rotate(a); g.scale(1, sy); g.drawImage(i, q.k * sw + 1, 0, sw - 2, i.height, -w / 2, -hh / 2, w, hh + .6); g.restore(); };
  /** A chip standing at x, y. d = how wide the chip itself is. */
  const chip = (p, x, y, d, a = 0, sy = 1) => { const i = p.chip; if (!i) return; const u = d / 100; g.save(); g.translate(x, y); g.rotate(a); g.scale(1 / Math.sqrt(sy), sy); g.drawImage(i, -72 * u, -131 * u, 144 * u, 150 * u); g.restore(); };
  const SX = (x) => W / 2 + (x - cam.x) * cam.z, SY = (y) => H / 2 + (y - cam.y) * cam.z;

  function sky() {
    const alt = (y) => (BASE - (cam.y + (y - H / 2) / cam.z)) / BH, mid = alt(H / 2), q = g.createLinearGradient(0, y0, 0, y1); for (let i = 0; i <= 6; i++) q.addColorStop(i / 6, skyAt(alt(y0 + i * (y1 - y0) / 6))); g.fillStyle = q; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    const st = clamp((mid - 70) / 14, 0, 1); if (st) { g.fillStyle = "#fff"; for (const [x, y, r, f] of STARS) { g.globalAlpha = st * (.55 + .45 * sin(T * 2 + f)); g.beginPath(); g.arc(x0 + x * (x1 - x0), (((y + mid * 5) % 1300) + 1300) % 1300 - 200, r, 0, 7); g.fill(); } g.globalAlpha = 1; }
    // the palace always reaches both sides of the screen, whatever the camera does (Kevin: "it needs to never show behind it")
    const i = PIC.palace, z = 1 + (cam.z - 1) * .28, w = max(1800 * z, x1 - x0), s = w / 1800, m = w / (i.width || 1), y = SY(BASE - 34) - 1922 * s, e = y + i.height * m;
    if (i.width && y < y1) { const x = clamp(SX(800) - w / 2 + (cam.x - 800) * .55, x1 - w, x0); const from = max(0, (y0 - y) / m), to = min(i.height, (y1 - y) / m); if (to > from) g.drawImage(i, 0, from, i.width, to - from, x, y + from * m, w, (to - from) * m); if (e < y1 + 1) g.drawImage(i, 0, i.height - 2, i.width, 1, x, e - 1.5, w, y1 - e + 3); }
    for (const [name, a, x, sz, p, v] of SCENE) {
      if (mid < 34) continue; const Y = H / 2 - (a - mid) * BH * cam.z * p, c = PIC[name]; /* no clouds in front of the palace (Kevin: "they look silly") */ if (Y < y0 - 500 || Y > y1 + 500 || !c.width) continue; const cw = sz * (.6 + .4 * cam.z), ch = cw * c.height / c.width; if (Y < y0 - ch || Y > y1 + ch) continue;
      const span = max(2600, x1 - x0 + 1000), X = (((x + v * T + 500) % span) + span) % span - 500 + min(0, x0); g.globalAlpha = .9 * clamp((mid - 34) / 5, 0, 1); g.drawImage(c, X - cw / 2, Y - ch / 2 + sin(T * .9 + x) * 7, cw, ch); g.globalAlpha = 1;
    }
  }
  function draw() {
    g.setTransform(k, 0, 0, k, ox, oy); if (!TV) g.imageSmoothingQuality = "high"; sky();
    g.save(); g.translate(W / 2, H / 2); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y); const a0 = cam.y + (y0 - H / 2) / cam.z - 60, a1 = cam.y + (y1 - H / 2) / cam.z + 60;
    if (record > 4 && !rank) { const y = BASE - record * M; if (y > a0 && y < a1) { g.strokeStyle = "rgba(255,214,110,.85)"; g.lineWidth = 3; g.setLineDash([16, 12]); g.beginPath(); g.moveTo(-900, y); g.lineTo(2500, y); g.stroke(); g.setLineDash([]); text(`Tallest ever, ${metres(record)}`, W / 2, y - 20, 26, "#ffe27a"); } }
    if (!rank) for (const [a, name] of MARKS) { const y = BASE - a * M; if (y < a0 || SY(y) > 660) continue; g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 2; g.setLineDash([5, 11]); g.lineCap = "round"; g.beginPath(); g.moveTo(-900, y); g.lineTo(2500, y); g.stroke(); g.setLineDash([]); text(`${name}, ${a} m`, W / 2, y - 16, 19, "#fff"); }
    for (const p of P) {
      if (a1 > BASE) { g.fillStyle = "rgba(30,14,4,.34)"; g.beginPath(); g.ellipse(p.x + 34, BASE + 4, HALF + 26, 9, 0, 0, 7); g.fill(); }
      const L = p.W.bodies.slice(1).filter((q) => q.lost || (q.y > a0 - 200 && q.y < a1 + 200));
      const halo = (q, x, y, a) => { g.save(); g.translate(p.x + x, y); g.rotate(a); g.fillStyle = "rgba(24,10,4,.1)"; for (const e of [9, 4]) g.fillRect(-HALF * q.w - e, -q.m * M / 2, (HALF * q.w + e) * 2, q.m * M); g.restore(); };
      for (const q of L) if (!q.lost && !q.fall) halo(q, q.x, q.y, q.a);
      for (const q of L) { const age = T - q.t, sq = !q.fall && !q.lost && age < .2 ? 1 - .12 * sin(age / .2 * PI) : 1; if (q.lost) g.globalAlpha = clamp((q.lost + 3.2 - T) * 2, 0, 1); slab(p, q, p.x + q.x, q.y + (1 - sq) * q.hh, q.a, sq); g.globalAlpha = 1; }
      const win = rank && p === rank[0], e = p.hop, to = top(p), y = p.from + (to - p.from) * e - (e < 1 ? sin(PI * e) * (p.long ? 70 : 96) : 0), x = p.fx + (topX(p) - p.fx) * e, idle = 1 + sin(T * 3 + p.x) * .012 + (win ? abs(sin(T * 7)) * .05 : 0); p.cx = x; p.cy = y;
      if (p.st === "swing" || p.st === "drop") hanging(p);
      if (p.streak > 2 && alive(p) && !rank) { const q = g.createRadialGradient(p.x + x, y - 42, 10, p.x + x, y - 42, 78 + sin(T * 9) * 6); q.addColorStop(0, "rgba(255,190,60,.85)"); q.addColorStop(1, "rgba(255,150,30,0)"); g.fillStyle = q; g.beginPath(); g.arc(p.x + x, y - 42, 88, 0, 7); g.fill(); }
      if (!alive(p) && !rank) g.globalAlpha = .6; if (y > a0 - 60 && y < a1 + 200) chip(p, p.x + x, y - (win ? abs(sin(T * 5)) * 16 : 0), 66, p.long && e < 1 ? e * 6.28 * Math.sign(p.fx || 1) : topmost(p).a * 1.4, idle); g.globalAlpha = 1;
    }
    for (const d of dust) { g.fillStyle = `rgba(238,206,150,${.55 * (1 - d.t / .7)})`; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill(); }
    for (const t of texts) { g.globalAlpha = clamp((1.5 - t.t) * 2, 0, 1); text(t.s, t.x, t.y - 34 * min(1, t.t * 2.2), (t.big ? 32 : 28) / Math.sqrt(cam.z), t.c); } g.globalAlpha = 1; g.restore();
    hud();
  }
  function hanging(p) { // on its rope; let go, the rope swings away
    const w = sp[1], sw = p.st === "swing", t0 = sw ? top(p) : p.goal, hh = sp[4] * M, x = sw ? p.sc + swingAt(speed, swingT) : p.hung, y = t0 - HANG - hh / 2 - (sw ? ((1 - clamp(pt / .45, 0, 1)) ** 2) * 420 : 0), X = p.x + x, up = sw ? 0 : (T - p.now?.t || 0) * 500, hx = X, hy = y - hh / 2 - 40 - up; if (up > 700) return;
    g.strokeStyle = "#a8803f"; g.lineCap = "round"; g.lineWidth = 4; g.beginPath(); g.moveTo(p.x + x * .1, t0 - 800); g.lineTo(hx, hy); g.stroke();
    if (sw) { g.lineWidth = 3; g.beginPath(); g.moveTo(X - 42 * w, y - hh / 2 + 4); g.lineTo(X, hy); g.lineTo(X + 42 * w, y - hh / 2 + 4); g.stroke(); } g.fillStyle = "#ffc247"; g.strokeStyle = "#7c4a0a"; g.lineWidth = 2; g.beginPath(); g.arc(hx, hy, 8, 0, 7); g.fill(); g.stroke(); if (sw) slab(p, { k: p.k, m: sp[4], w, s: sp }, X, y, -(x - p.sc) * .0011);
  }

  /* ---------- names, the footer and the scores ---------- */
  function hud() {
    let q = g.createLinearGradient(0, y0, 0, y0 + 92); q.addColorStop(0, "rgba(12,24,72,.6)"); q.addColorStop(1, "rgba(12,24,72,0)"); g.fillStyle = q; g.fillRect(x0, y0, x1 - x0, 92); if (rank) return board();
    q = g.createLinearGradient(0, y1 - 250, 0, y1); q.addColorStop(0, "rgba(12,24,72,0)"); q.addColorStop(1, "rgba(12,24,72,.7)"); g.fillStyle = q; g.fillRect(x0, y1 - 250, x1 - x0, 250);
    for (let a = max(5, floor((BASE - cam.y) / M / 5) * 5 - 40); a < (BASE - cam.y) / M + 40; a += 5) { const y = SY(BASE - a * M); if (y < 100 || y > 650) continue; const big = a % 10 === 0; g.globalAlpha = big ? .95 : .6; g.fillStyle = "#fff"; g.fillRect(x0, y - 1.5, big ? 30 : 16, 3); if (big) text(a + " m", x0 + 40, y + 1, 23, "#fff", "left", 5); } g.globalAlpha = 1; // how high is this?
    const zt = T - zoneT; if (zt < 2.8) { g.globalAlpha = clamp(min(zt * 4, (2.8 - zt) * 2.5), 0, 1); text(ZONES[zone][1], W / 2, 122, 52, "#ffe9b8", "center", 10); g.globalAlpha = 1; }
    footer(); tags(); const t = T - ph.t, talk = t < 4.6 ? ease(clamp(min(t * 3.2, (4.6 - t) * 3.2), 0, 1)) : 0, rt = phase === "roll" ? pt : phase === "swing" ? pt + ROLL + .55 : 9, roll = ease(clamp(min(rt * 5, (ROLL + 1 - rt) * 3), 0, 1)), up = max(talk, roll), nod = rt < .3 ? -.3 * ease(rt / .3) : rt < .42 ? -.3 + .62 * (rt - .3) / .12 : .32 * max(0, 1 - (rt - .42) / .35), PX = x0 + 132, PY = y1 - 58;
    if (up > 0) { // the Pharaoh climbs up over the footer when there is something to say
      const i = PIC.pharaoh, s = 104 / 330, sy = 1 + (t < 2 ? sin(T * 17) * .02 : 0); g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - 23 - y0); g.clip(); g.translate(x0 + 132, y1 - 14 + (1 - up) * 150); g.rotate(sin(T * 2.4) * .03 + (roll ? nod : 0)); g.scale(s, s * sy); if (i.width) g.drawImage(i, -210, -420, 420, 420); g.restore();
      if (talk > .02) { const L = wrap(ph.s, 26, 400); g.globalAlpha = talk; L.forEach((l, j) => snug(l, x0 + 428, PY + (j - (L.length - 1) / 2) * 31, 26, "#ffe6a6", 430)); g.globalAlpha = 1; }
    } if (talk < .02) { const b = P.reduce((a, p) => (p.best > a.best ? p : a)); snug(b.best > 1 ? `Tallest so far: ${b.you && b.name === "You" ? "you" : b.name}, ${metres(b.best)}` : "Who can build the tallest?", x0 + 428, PY, 28, "#fff3d6", 420); }
    // the Pharaoh rolls: both dice ride up on the headdress, and a flick of the head throws them into the middle. Red is the stone, blue is how fast it swings
    if (phase === "idle") return snug(hint, x1 - 322, PY, 28, "#fff3d6", 530);
    [[die, "d", 41, 0], [blue, "b", -41, .09]].forEach(([n, set, dx, lag], j) => {
      const t0 = .36 + lag, u = clamp((rt - t0) / (ROLL - .38), 0, 1), sx = PX + (j ? -20 : 22) + (rt < t0 ? sin(nod) * 118 : 38), sy = y1 - 14 - 148 + (1 - up) * 150, ex = W / 2 + dx, ey = y1 - 54, x = sx + (ex - sx) * u, late = max(0, rt - t0 - ROLL + .38), y = sy + (ey - sy) * u - sin(u * PI) * 190 - (late < .3 ? sin(late / .3 * PI) * 16 : 0);
      const d = PIC[set + (u < 1 && rt >= t0 ? 1 + (floor(rt * 15 + j * 2) * 5 + round) % 6 : rt < t0 ? 1 + (round + j * 3) % 6 : n)]; if (!d?.width || (rt < .12 && phase === "roll")) return; g.save(); g.translate(x, y); g.rotate(rt < t0 ? nod + (j ? -.12 : .1) : (1 - u) * (j ? -11 : -9)); const z = rt < t0 ? 44 : 44 + 24 * u; g.drawImage(d, -z / 2, -z / 2, z, z); g.restore();
    });
    const me = P[solo], RX = x1 - 322; if (rt < ROLL + .1) return;
    snug(`${sp[0]}, ${metres(sp[4])}`, RX, PY - 17, 31, "#ffe27a", 530); const left = people.filter((p) => p.st === "swing").length;
    snug(!me ? (phase === "swing" && left ? (left === 1 && people.filter(alive).length > 1 ? `Waiting for ${people.find((p) => p.st === "swing").name}` : "Tap your phone to drop") : alone ? "Last one standing. Keep going!" : `Stone ${round}`) : !alive(me) ? "Yours tipped over" : me.st === "swing" ? `${SWING[blue][0]}. Tap to drop!` : me.st === "drop" ? "Falling" : me.off ? "It came off" : abs(me.lean) > .8 ? "It’s going to go!" : abs(me.lean) > .5 ? "Yours is leaning" : me.streak ? "Perfect" : "Nicely down", RX, PY + 19, 25, "#fff", 530);
  }
  const plaque = (i, x, y, w, hh) => { const c = i.height * .608, e = c * hh / i.height; if (!i.width) return; g.drawImage(i, 0, 0, c, i.height, x - w / 2, y - hh / 2, e, hh); g.drawImage(i, c, 0, i.width - 2 * c, i.height, x - w / 2 + e - .5, y - hh / 2, w - 2 * e + 1, hh); g.drawImage(i, i.width - c, 0, c, i.height, x + w / 2 - e, y - hh / 2, e, hh); };
  /** One piece of palace stonework each: the name, and in its foot the balance. The gem sits in the middle while the tower is straight. */
  function tags() {
    const z = max(.8, cam.z), hh = 60 * z, w = min(gap * cam.z * .985, 214 * z);
    for (const p of P) {
      const x = SX(p.x), y = 708, ty = SY(top(p)), out = !alive(p); g.globalAlpha = out ? .6 : 1; plaque(p.you ? PIC.you : PIC.tag, x, y, w, hh); snug(`${p.name} ${metres(out ? p.best : p.m)}`, x, y - 4.1 * z, 25 * z, p.you ? "#ffe7a6" : "#1c2c66", w - 74 * z);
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
    text("Tallest towers", X + 20, 138, 50, "#ffe27a", "left", 8); rank.forEach((p, i) => { const y = 218 + i * 66; if (p.you) { g.fillStyle = "rgba(255,200,90,.25)"; g.beginPath(); g.rect(X + 4, y - 31, 470, 62); g.fill(); } text(i + 1, X + 34, y + 2, 28, "#ffd9a0", "center", 0); chip(p, X + 90, y + 24, 29); g.font = "32px Nile"; text(p.name, X + 142, y + 2, 32 * min(1, 180 / g.measureText(p.name).width), "#fff", "left", 0); text(metres(p.best), X + 456, y + 2, 34, i ? "#fff" : "#ffe27a", "right", 0); });
    const b = max(...people.map((p) => p.best)); text(b > record && record ? "The tallest tower ever!" : record ? `Tallest ever: ${metres(record)}` : `${rank[0].name === "You" ? "You" : rank[0].name} built the tallest`, X + 20, 780, 29, "#ffe9b8", "left", 0); g.globalAlpha = 1;
  }

  /* ---------- the clock, and your finger ---------- */
  let last = performance.now(), frames = 0, spent = 0;
  const frame = () => {
    if (stopped || !stage.isConnected) return; requestAnimationFrame(frame); const now = performance.now(), gone = now - last; last = now; if (clock.paused) return;
    let dt = min(.25, gone / 1000); while (dt > 1e-4) { const d = min(1 / 60, dt); step(d); dt -= d; } draw();
    if (gone < 400) { frames++; spent += gone; } if (frames === 90) { if (spent / 90 > (paced() ? 48 : 36) && cap > 800) { cap = near(max(800, min(cap, cv.width) * .8)); size(); } frames = spent = 0; } // a slow screen gets fewer dots, not fewer frames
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
    get towers() { // for the phones and the tests: x = the middle of the top, c = the middle of the swing
       return P.map((p) => ({ n: p.m, k: p.k, best: p.best, st: p.st, x: topX(p), c: p.sc, base: p.W.bodies[0].x, lean: p.lean, tilt: loose(p).map((q) => +(q.a * 57.3).toFixed(1)), fast: p.fast })); }, get phase() { return phase; }, get swing() { return { speed, t: swingT }; },
  };
}
