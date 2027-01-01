// The right and wrong answer scenes (Kevin 2026-12-29: "more contained not full screen and more visually interesting, dynamic and fun", "games room/vegas/casino themed", "bit more
// dancing, card based, vegas signs, money"; he picked all sixteen). The game stays in view behind, only dimmed, while one casino prop comes in from above, below or the side with
// whoever got it right or wrong; they say something and sign it. Under five seconds each. fx.js deals them out, lib/answeracts.js draws them, data/answerlines.js has what they say.
// To see one: tests/answers.mjs <url> <shots>.
import { RIGHT as ACT_R, WRONG as ACT_W, SOUNDS, NAT, beat, damp, back, seg, TAU, rnd, out, lerp } from "./answeracts.js";
import { ACTS, OWN } from "../data/answerlines.js";
import { AVATARS, AVATAR_BY_ID } from "../data/avatars.js";
import { iconFor } from "./players.js";
import { shuffle } from "./util.js";

const list = (acts, good) => Object.entries(acts).map(([id, a]) => ({ id, good, sound: SOUNDS[id], ...a }));
export const RIGHT = list(ACT_R, true), WRONG = list(ACT_W, false);
const FONT = '"Alfa Slab One", Georgia, serif', GR = 800; // the floor

/* ---------- pictures ---------- */
const PROPS = {}, picture = (src) => new Promise((done, fail) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => done(i)); i.onerror = fail; i.src = src; });
const prop = (n) => (PROPS[n] ||= picture(`/brand/answers/${n}.webp`).then((i) => ({ i, width: NAT[n][0], height: NAT[n][1] })).catch(() => { delete PROPS[n]; return null; }));
/** Fetch a scene's props, and drop the ones neither it nor the other one waiting needs (a TV hasn't much memory). */
export async function ready(m, keep = []) {
  const want = new Set([...m.use, ...keep.flatMap((x) => x.use)]);
  for (const n of Object.keys(PROPS)) if (!want.has(n)) delete PROPS[n];
  document.fonts?.load(`400 50px ${FONT}`).catch(() => {});
  const got = await Promise.all(m.use.map(prop));
  return got.every(Boolean) ? Object.fromEntries(m.use.map((n, i) => [n, got[i]])) : null;
}
/** The characters are Uphill Battle's: turned heads, and a shocked face (Bony Tony's jaw is always shut, he has one face). */
const head = (pic, f) => `/brand/slope/scenes/chips/${pic}${f === "shock" ? (pic === "tony" ? "-0" : "-shock-0") : f < 0 ? "-l" + -f : "-" + f}.webp`;
const FACES = [0, 7, 14, -7, -14, "shock"], picOf = (p) => (AVATAR_BY_ID[p.icon] || AVATAR_BY_ID[iconFor(p)] || AVATARS[0]).pic;
const BOX = Object.fromEntries(AVATARS.map((a) => [a.pic, a.box]));
/** Bring these players' pictures down ahead of time (they stay in the browser's own store). */
export const warm = (players) => { for (const pic of new Set(players.map(picOf))) for (const f of FACES) { const i = new Image(); i.src = head(pic, f); } };
/** A smaller copy, for those who aren't the star: a big picture drawn small is slow and uses a lot of memory. */
const small = (i, w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(i, 0, 0, w, h); return c; };

/* ---------- who is in it and what they say ---------- */
let starred = []; const told = new Set(); // everybody gets a turn at being the star, and no line comes twice until they have all been said
function starOf(players) {
  const all = shuffle(players.slice()), at = (p) => starred.lastIndexOf(picOf(p));
  all.sort((a, b) => at(a) - at(b)); starred.push(picOf(all[0])); if (starred.length > 40) starred = starred.slice(-20);
  return all[0];
}
function lineFor(m, pic) {
  const mine = Math.random() < .5, pool = mine ? OWN[pic][m.good ? "right" : "wrong"] : ACTS[m.id], key = mine ? pic + m.good : m.id;
  if (pool.every((_, i) => told.has(key + i))) pool.forEach((_, i) => told.delete(key + i));
  const i = shuffle(pool.map((_, j) => j)).find((j) => !told.has(key + j)); told.add(key + i); return pool[i];
}

/* ---------- the paintbox ---------- */
const blobs = {};
/** A soft round spot of colour, made once and stamped from then on. */
const blob = (c, mid) => (blobs[c + mid] ||= (() => { const v = document.createElement("canvas"); v.width = v.height = 128; const x = v.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, `rgba(${c},1)`); g.addColorStop(.5, `rgba(${c},${mid})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return v; })());
function paintbox(X, cast) {
  const k = { X, ...cast }, kept = {};
  /** Draw fn around a point: turn in radians, sx and sy to stretch, a to see through. */
  k.at = (x, y, fn, { turn = 0, sx = 1, sy = 1, a = 1 } = {}) => { if (a <= 0) return; X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); if (a < 1) X.globalAlpha *= a; fn(); X.restore(); };
  /** drawImage in the prop's own full-size pixels: (n, x, y), (n, x, y, w, h) or (n, from x, y, w, h, to x, y, w, h). */
  k.img = (n, ...a) => { const s = typeof n === "string" ? k.P[n] : n, i = s.i || s; if (a.length === 2) return X.drawImage(i, a[0], a[1], s.width, s.height); if (a.length === 8 && s.i) { const r = i.width / s.width; for (let j = 0; j < 4; j++) a[j] *= r; } X.drawImage(i, ...a); };
  k.p = (n, x, y, w, { ax = .5, ay = .5, ...o } = {}) => { const s = k.P[n], hh = w * s.height / s.width; k.at(x, y, () => X.drawImage(s.i, -w * ax, -hh * ay, w, hh), o); };
  k.face = (f) => k.star[f];
  /** A chip d across, its middle at x, y. f: turned 0, 7 or 14 degrees either way. w: somebody other than the star. */
  k.ch = (x, y, d, { f = 0, shock = false, w = "", pic, ...o } = {}) => { const i = pic || (w && w !== k.who ? k.rest[w][shock ? "shock" : 0] || k.rest[w][0] : k.star[shock ? "shock" : f]), s = d / 336; k.at(x, y, () => X.drawImage(i, -360 * s, -540 * s, 720 * s, 823 * s), o); };
  /** How big a character's chip can be for hat and all to fit in w x h. */
  k.fit = (c, w, hh, max) => Math.min(max, w / BOX[c][2] * 100, hh / BOX[c][3] * 100);
  k.memo = (key, make) => (kept[key] ||= make());
  k.shade = (x, y, w, a = .4) => { if (w > 0) k.at(x, y, () => X.drawImage(blob("0,0,0", .5), -w / 2, -w / 10, w, w / 5), { a }); };
  k.glow = (x, y, r, c, a) => { if (a <= 0 || r <= 0) return; X.save(); X.globalCompositeOperation = "lighter"; X.globalAlpha *= Math.min(1, a); X.drawImage(blob(c, .35), x - r, y - r, 2 * r, 2 * r); X.restore(); };
  k.puff = (x, y, r, a, c = "225,220,215") => { if (a > 0 && r > 0) k.at(x, y, () => X.drawImage(blob(c, .55), -r, -r, 2 * r, 2 * r), { a }); };
  /** Bits thrown out of a point: draw(i, x, y, turn, alpha, a number of its own). */
  k.bits = (n, x, y, t, draw, { pow = 900, up = 900, g = 2200, seed = 1, life = 9, spread = 1 } = {}) => { if (t < 0) return; for (let i = 0; i < n; i++) { const s = seed * 91 + i * 7, vx = (rnd(s) - .5) * 2 * pow * spread, vy = -up * (.45 + .65 * rnd(s + 1)), l = life * (.6 + .4 * rnd(s + 5)); if (t > l) continue; draw(i, x + vx * t * .9, y + vy * t + g * t * t / 2, rnd(s + 2) * 6 + t * (rnd(s + 3) - .5) * 16, Math.min(1, (l - t) * 4), rnd(s + 4)); } };
  k.coin = (x, y, r, turn) => k.at(x, y, () => { X.scale(Math.max(.15, Math.abs(Math.cos(turn))), 1); X.fillStyle = "#9a6412"; X.beginPath(); X.arc(3, 3, r, 0, TAU); X.fill(); X.fillStyle = "#ffce4a"; X.beginPath(); X.arc(0, 0, r, 0, TAU); X.fill(); X.strokeStyle = "#fff0b0"; X.lineWidth = r * .14; X.beginPath(); X.arc(0, 0, r * .72, 0, TAU); X.stroke(); });
  k.star4 = (x, y, r, a) => { if (a > 0) k.at(x, y, () => { X.fillStyle = "#fffbe0"; for (const [rx, ry] of [[r, r * .1], [r * .1, r]]) { X.beginPath(); X.ellipse(0, 0, rx, ry, 0, 0, TAU); X.fill(); } }, { a }); };
  k.clip = (path, fn, rule) => { X.save(); X.beginPath(); path(X); X.clip(rule || "nonzero"); fn(); X.restore(); };
  return k;
}

/* ---------- the others in the group ---------- */
/** Where they stand: either side of the scene in two rows, or in one row underneath on an upright screen. */
function places(m, n, tall) {
  if (tall) return Array.from({ length: n }, (_, i) => ({ x: 960 + (i - (n - 1) / 2) * 142, y: GR + 165, d: 122 }));
  const out = [], per = [0, 0];
  for (let i = 0; i < n; i++) { const s = m.left ? 0 : i % 2; per[s]++; }
  for (const s of [0, 1]) { const c = per[s], front = c > 3 ? Math.ceil(c / 2) : c; for (let j = 0; j < c; j++) { const back = j >= front, col = back ? j - front + .5 : j; out.push({ x: 960 + (s ? 1 : -1) * (m.side + col * 142), y: GR - (back ? 95 : 0), d: back ? 118 : 132, back }); } }
  return out.sort((a, b) => !!b.back - !!a.back);
}
function crowd(k, m, at, t) {
  at.forEach(({ x, y, d }, i) => {
    const u = seg(.35 + i * .07, .7 + i * .07, t); if (u <= 0) return; const b = beat(t, i * .5), pop = (1 - back(u)) * 420, w = k.crew[i], o = t - (m.hit || 0), base = y - d * .42;
    k.shade(x, y + 6, d * 1.3 * u, .5);
    if (m.good) k.ch(x, base + pop + b.dy * .8, d, { w, turn: b.turn, sy: b.sy });
    else k.ch(x, base + pop - Math.abs(damp(t, m.hit, 11, 3)) * 46, d, { w, shock: o > 0 && o < 2.3, turn: o > 2.3 ? (i % 2 ? .1 : -.1) : Math.sin(t * 3 + i) * .04, sy: o > 2.3 ? .95 : 1 });
  });
}

/* ---------- the words ---------- */
function layout(X, text, size, wide) { // rows of words, as few as fit
  X.font = `400 ${size}px ${FONT}`; const sp = X.measureText(" ").width, all = text.split(" ").map((w) => ({ w, n: X.measureText(w).width })), len = (r) => r.reduce((a, q) => a + q.n + sp, -sp), n = Math.max(1, Math.ceil(len(all) / wide)), rows = [[]];
  for (const q of all) { const r = rows[rows.length - 1]; if (r.length && (len(r) + sp + q.n > wide || (rows.length < n && len(r) > len(all) / n - q.n / 2))) rows.push([q]); else r.push(q); }
  return { rows, sp, len, size, count: all.length };
}
const inked = (X, text, x, y, good, size) => { X.strokeStyle = good ? "#12325c" : "#5a1020"; X.lineWidth = size * .26; X.strokeText(text, x, y + size * .08); X.fillStyle = "#fff6e0"; X.fillText(text, x, y); };

/**
 * Everything one showing needs: resolves to { T, paint(t) } once the pictures are here, or null if they don't come. cv: the canvas, already on the page.
 * o: won / lost players, sub (a short line before the star speaks: who got it, a streak), line (to choose what is said).
 */
export async function stage(m, cv, o, P) {
  const group = (m.good ? o.won : o.lost)?.length ? (m.good ? o.won : o.lost) : [{}], lead = starOf(group), who = picOf(lead), others = group.filter((p) => p !== lead).map(picOf);
  const playing = new Set([...(o.won || []), ...(o.lost || [])].map(picOf)), spare = shuffle(AVATARS.map((a) => a.pic).filter((c) => c !== who)).sort((a, b) => playing.has(a) - playing.has(b)); // empty places go to characters nobody is playing as
  const mates = others.slice(0, m.seats || 0), crew = others.slice(m.seats || 0); while (mates.length < (m.seats || 0)) mates.push(spare.shift()); const extras = spare.slice(0, m.extras || 0), side = [...new Set([...mates, ...crew, ...extras])].filter((c) => c !== who);
  const star = {}, rest = {}, tasks = [...FACES.map((f) => picture(head(who, f)).then((i) => { star[f] = i; })), ...side.flatMap((c) => (crew.includes(c) && !m.good ? [0, "shock"] : [0]).map((f) => picture(head(c, f)).then((i) => { (rest[c] ||= {})[f] = small(i, 360, 412); }))),
    picture(`/brand/signatures/${who}.svg`).then((i) => { const hh = m.nosig ? 420 : 170; return { i: small(i, Math.round(hh * i.width / i.height), hh), width: i.width, height: i.height }; })];
  let sign; try { sign = (await Promise.race([Promise.all(tasks), new Promise((_, no) => setTimeout(() => no(new Error("late")), 2500))])).pop(); } catch (e) { console.warn("answer scene", m.id, e.message); return null; }

  const X = cv.getContext("2d"), k = paintbox(X, { P, who, star, rest, mates, crew, extras, sign }), line = o.line || lineFor(m, who), T = m.T + Math.max(0, line.split(" ").length - 6) * .08;
  // the stage is 1920 x 1080; on a narrower screen its sides are cut off as far as the scene allows, and the words go underneath
  let R, ox, oy, words, sub, at, ty, big, sy, room, wasW = 0, wasH = 0;
  const fit = () => {
    if (cv.width === wasW && cv.height === wasH) return; wasW = cv.width; wasH = cv.height;
    const tall = cv.width < cv.height * 1.1; at = places(m, crew.length, tall); const need = Math.max(m.wide, 960, ...at.map((q) => 2 * (Math.abs(q.x - 960) + 115)));
    big = tall ? 68 : 50; R = Math.min(cv.width / (tall ? need : Math.max(need, 1240)), cv.height / 1080); room = Math.min(1560, cv.width / R - 70);
    words = layout(X, line, big, room); ty = GR + (tall ? (crew.length ? 255 : 105) : 85) - (tall ? 0 : (words.rows.length - 1) * 14);
    const end = ty + (words.rows.length - 1) * big * 1.12 + 105; ox = cv.width / 2 - 960 * R; oy = tall ? (cv.height - (end + 120) * R) / 2 : (cv.height - 1080 * R) / 2; sy = end - 93;
    sub = o.sub ? layout(X, o.sub, big * .84, room) : null; if (sub && sub.rows.length > 2) sub = layout(X, o.sub, big * .6, room);
  };
  return { T, paint(t) {
    fit(); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, cv.width, cv.height); X.setTransform(R, 0, 0, R, ox, oy);
    const gone = seg(T - .3, T, t), a = 1 - gone * gone * (3 - 2 * gone), z = .75 + .25 * a; X.globalAlpha = a;
    X.save(); X.translate(960, 560); X.scale(z, z); X.translate(-960, -560); if (crew.length) crowd(k, m, at, t); m.draw(k, t); X.restore(); // everything leaves the way it came: a quick shrink
    X.textBaseline = "alphabetic"; X.lineJoin = "round"; X.textAlign = "center";
    if (sub) { const s0 = sub.rows.length, v = seg(.3, .5, t) * (1 - seg(m.qt - .3, m.qt - .1, t)), size = sub.size; if (v > 0) { X.font = `400 ${size}px ${FONT}`; X.globalAlpha = a * v; sub.rows.forEach((r, i) => inked(X, r.map((q) => q.w).join(" "), 960, ty + (i - (s0 - 1) / 2) * size * 1.15 + (1 - v) * 14, m.good, size)); } }
    X.font = `400 ${big}px ${FONT}`; let j = 0;
    words.rows.forEach((r, i) => { let x = 960 - words.len(r) / 2; for (const q of r) { const v = t - m.qt - j++ * .07; if (v > 0) { const b = back(seg(0, .22, v)); X.globalAlpha = Math.min(1, v * 8) * a; k.at(x + q.n / 2, ty + i * big * 1.12 + (1 - b) * 26, () => inked(X, q.w, 0, 0, m.good, big), { sx: b, sy: b }); } x += q.n + words.sp; } });
    const s1 = m.qt + words.count * .07, sv = m.nosig ? 0 : seg(s1, s1 + .45, t); if (sv > 0) { const hh = big * 1.68, w = hh * sign.width / sign.height; X.globalAlpha = a; k.clip((c) => c.rect(960 - w / 2, sy, w * sv * (2 - sv), hh + 20), () => X.drawImage(sign.i, 960 - w / 2, sy + 5, w, hh)); }
    X.globalAlpha = 1;
  }, drop() { cv.width = cv.height = 0; for (const c of Object.values(rest)) for (const i of Object.values(c)) i.width = 0; sign.i.width = 0; } };
}

/** The quick one, for when the game carries on underneath: somebody jumps up at the foot of the screen in a fountain of coins. */
export async function hop(cv, p) {
  const who = picOf(p), [plain, sideways] = await Promise.all([picture(head(who, 0)), picture(head(who, 14))]), X = cv.getContext("2d"), k = paintbox(X, { who, star: { 0: plain, 14: sideways }, rest: {} }), T = 1.7;
  return { T, paint(t) {
    const R = cv.height / 420; X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, cv.width, cv.height); X.setTransform(R, 0, 0, R, cv.width / 2, 0);
    const u = seg(0, 1.35, t), y = 520 - 330 * Math.sin(u * Math.PI) ** .7; k.bits(22, 0, 420, t - .1, (i, x, yy, q) => k.coin(x, yy, 15 + rnd(i) * 7, q), { pow: 420, up: 1000, g: 2100, life: 3, seed: 5 });
    k.ch(0, y, 190, { f: u > .3 && u < .7 ? 14 : 0, turn: (1 - out(seg(0, .55, t))) * -TAU + lerp(0, .3, u) });
  }, drop() { cv.width = cv.height = 0; } };
}
