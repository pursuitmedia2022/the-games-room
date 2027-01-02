// The two little films of Mischief in Colour (Kevin 2027-01-03, "We also need to design some cut scenes an introduction and finish"): the intro, a gallery at closing time where the
// creatures slip out of a window and the four windows pour out in turn until the name writes itself; and the finish, where the winner gets a window of their own in the same gallery.
// Both are drawn here with the game's own painted bits (lib/mischiefart.js). The intro is played by lib/film.js; TVs get its mp4. TO CHANGE IT: edit, then run tools/mischief/film.mjs and
// tools/films/stills.py again, and tools/mischief/filmsong.py for the sound. The finish is always live, because it has the winner in it.
import { h } from "./util.js";
import { setCanvas, setBoard, clearArt, hush, loadBits, NEED, tick, lay, after, tween, sfx, ting, put, grow, spray, glint, glow, unveil, build, bloomStem, HOME, U, O, T, Z, now, rr, any, cl, ease, backo, FACE } from "./mischiefart.js";
import { logoReady, logoPaper, logoDraw } from "./mischieflogo.js";
import { navBar } from "./remote.js";

const DIR = "/brand/mischief/", PI = Math.PI, TAU = PI * 2, HR = [388, 62, 824, 464], got = {}; // HR: where the window hangs in the gallery
const PC = { garden: "bee", peacock: "bird", lamp: "moth", seasons: "butterfly" };
export const picture = (src) => (got[src] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete got[src]; no(new Error("no picture " + src)); }; i.src = src; }));
/** Let go of the pictures (lib/tidy.js empties them when a game is left). */
export const dropPictures = () => { for (const k in got) delete got[k]; };
const pics = async (o) => Object.fromEntries(await Promise.all(Object.entries(o).map(async ([k, n]) => [k, await picture(n)])));
const letters = () => document.fonts.load(`40px ${FACE}`);

let x = null, F = null, I = {};
const mid = (z) => [800, 294 + (450 - 294) * (z - 1) / (1600 / HR[2] - 1)], scr = (X, Y) => { const m = mid(F.z); return [m[0] + (X - 800) * F.z, m[1] + (Y - 294) * F.z]; };
const wrect = () => [...scr(HR[0], HR[1]), HR[2] * F.z, HR[3] * F.z], inwin = (u, v) => scr(HR[0] + u * HR[2], HR[1] + v * HR[3]);
const tiny = (c) => { const q = Object.assign(document.createElement("canvas"), { width: 32, height: 9 }); q.getContext("2d").drawImage(c, 0, 0, 32, 9); return q; }; // for the shine on the floor
const start = (o) => { clearArt(); F = { t: 0, z: 1, dim: 0, black: 0, win: null, ...o }; };
const show = (c) => { F.win = () => x.drawImage(c, 0, 0, 1600, 900); F.ref = tiny(c); };
function hall() {
  const m = mid(F.z); x.save(); x.translate(...m); x.scale(F.z, F.z); x.translate(-800, -294); x.fillStyle = "#120b14"; x.fillRect(...HR);
  if (F.win) { x.save(); x.translate(HR[0], HR[1]); x.scale(HR[2] / 1600, HR[3] / 900); F.win(); x.restore(); } x.drawImage(I.hall, 0, 0, 1600, 900);
  if (F.win && F.ref) { x.save(); x.globalCompositeOperation = "screen"; x.globalAlpha = .26; x.translate(388, 824); x.scale(1, -1); x.drawImage(F.ref, 0, 0, 824, 130); x.restore(); }
  if (F.dim > 0) { const g = x.createRadialGradient(800, 300, 300, 800, 300, 1000); g.addColorStop(0, `rgba(8,4,20,${F.dim > .6 ? F.dim * .25 + (F.dim - .6) * 1.3 : F.dim * .25})`); g.addColorStop(1, `rgba(8,4,20,${F.dim})`); x.fillStyle = g; x.fillRect(0, 0, 1600, 900); } x.restore();
}
function frame(dt) { F.t += dt; x.save(); x.beginPath(); x.rect(0, 0, 1600, 900); x.clip(); hall(); lay(U, dt); lay(O, dt); F.over?.(dt); lay(T, dt); if (F.black > 0) { x.fillStyle = `rgba(12,7,13,${F.black})`; x.fillRect(0, 0, 1600, 900); } x.restore(); lay(Z, dt); }
/** A creature in the air. */
function crit(im, bird, p, X, Y, w, rot = 0) { const hh = w * im.height / im.width, t = now(); x.save(); x.translate(X, Y); x.rotate(rot); if (bird) x.transform(1, 0, .16 * Math.sin(t * 38), 1, 0, 0); else x.scale(.78 + .22 * Math.sin(t * 34 + p), 1); x.shadowColor = "rgba(0,0,0,.8)"; x.shadowBlur = 9; x.shadowOffsetY = 10; x.drawImage(im, -w / 2, -hh / 2, w, hh); x.restore(); }

/* ---------- the intro ---------- */
const CAST = [["garden", .5, .42], ["peacock", .2, .3], ["lamp", .8, .35], ["seasons", .3, .75], ["garden", .7, .7], ["peacock", .5, .15], ["lamp", .12, .6], ["seasons", .88, .62]], AWAY = 7;
const INTRO = () => ({ hall: DIR + "art/hall.webp", ...Object.fromEntries(Object.keys(PC).map((k) => [k, `${DIR}${k}-s.webp`])), ...Object.fromEntries(CAST.map(([k], p) => ["c" + p, `${DIR}pieces/${PC[k]}-${p + 1}.webp`])) });
const loadIntro = () => Promise.all([pics(INTRO()), loadBits(Object.values(NEED).flat()), logoReady(), letters()]).then(() => true, () => false);
/** One creature slips out of the glass and starts circling. */
function slip(p) {
  const [k, u, v] = CAST[p], o = { t: 0, ang: p * TAU / 8, draw(dt) {
    this.t += dt; const t = this.t, [a, b] = inwin(u, v), pop = backo(cl(t / .35)), e = ease(cl((t - .55) / 1.1)), out = p && F.t > AWAY ? (F.t - AWAY) ** 2 * 900 : 0, an = this.ang + t * (1.5 + p % 3 * .25), r = 300 + p * 22 + out, X = 800 + Math.cos(an) * r * 1.25, Y = 410 + Math.sin(an) * r * .62;
    if (this.land) return this.land(dt, X, Y); crit(I["c" + p], k === "peacock", p, a + (X - a) * e, b + (Y - b) * e - Math.sin(e * PI) * 60, (74 + 70 * e) * pop, (1 - e) * Math.sin(t * 26) * .35 * cl(t * 3) + e * .2 * Math.sin(t * 3 + p)); return out < 1900;
  } }; T.push(o); glint(...inwin(u, v)); ting(p); return o;
}
function introFrom(P) {
  start({}); show(I.garden); tween(2.8, (t) => { F.z = 1 + .24 * ease(t); }); tween(2.2, (t) => { F.dim = .6 * ease(t); });
  let bee; after(1.1, () => { bee = slip(0); }); for (let p = 1; p < 8; p++) after(1.85 + (p - 1) * .13, () => slip(p));
  const burst = (from, to) => { unveil(I[from], ...wrect(), { L: O, k: to, box: 1, d: .9 }); show(I[to]); glow(800, 420, 700); };
  after(3.01, () => { setBoard("garden"); burst("garden", "peacock"); sfx("wave", .8); sfx("bloom", .9, 1, .1); for (let j = 0; j < 10; j++) { const a = j * TAU / 10 + .2, r = wrect(); bloomStem(800 + Math.cos(a) * r[2] * .5, r[1] + r[3] / 2 + Math.sin(a) * r[3] * .5, a, rr(330, 480), j % 2 ? 1 : -1, { h: 1.2, s: rr(200, 270), fl: ["poppy", "iris", "lily"][j % 3] }); } HOME.garden(); tween(4, (t) => { F.z = 1.24 + .12 * t; }); });
  after(4.46, () => { setBoard("peacock"); burst("peacock", "lamp"); sfx("wings", .95); for (let j = 0; j < 17; j++) { const q = j - 8; spray("feather", 800, 430, 720, -PI / 2 + q * .37, { d: Math.abs(q) * .025, i: .7, h: .8, o: .8, ex: "fold" }); }
    T.push({ t: 0, n: 0, draw(dt) { this.t += dt; const u = this.t / 2.1, px = -620 + 2840 * u; put("bird", px, 330 - Math.sin(u * PI) * 80, 980, .08 * Math.sin(this.t * 3), -1, 1 + .08 * Math.sin(this.t * 10)); if (this.t > this.n) { this.n = this.t + .05; grow("feather", px, rr(200, 650), rr(110, 180), { L: O, vy: 80, spin: rr(-1, 1), r: rr(0, 6), i: .3, g: 300, ex: "fall" }); } return u < 1; } }); });
  after(5.81, () => { setBoard("lamp"); burst("lamp", "seasons"); sfx("moth", .9); HOME.lamp(); });
  after(7.31, () => { setBoard("seasons"); sfx("gust", 1); for (let j = 0; j < 80; j++) grow(any(["flower", "poppy", "maple", "flake"]), rr(-700, 300), rr(-60, 900), rr(60, 140), { L: T, vx: rr(900, 1500), vy: rr(-90, 90), spin: rr(-4, 4), r: rr(0, 6), i: .2, d: rr(0, .6), ex: "fall" }); for (const it of O) if (it.ex === "fall" && it.vx !== undefined) it.vx += 500; });
  after(7.66, () => {
    sfx("bloom", .9); tween(.8, (t) => { F.dim = .6 + .36 * t; }); let lg = -.4; F.over = (dt) => { lg += dt; if (lg < 0) return; x.save(); x.translate(800, 455); x.scale(1.2, 1.2); x.translate(-440, -300); logoDraw(x, P, lg < 2.7 ? lg : Math.min(8, lg + 1.15)); x.restore(); };
    let bt = 0, a, b; bee.land = (dt, X, Y) => { bt += dt; const u = cl(bt / 2.3); a ??= X; b ??= Y; if (u >= 1) return 0; crit(I.c0, false, 0, a + (1760 - a) * ease(u), b + (150 - b) * ease(u) - Math.sin(u * PI) * 120, 144 - 20 * u, .1 * Math.sin(bt * 6)); return 1; };
    for (const [X, q, k, d] of [[70, -1.35, .5, .2], [1585, -1.72, -.5, .25]]) bloomStem(X, 980, q, rr(270, 310), k, { d, h: 30, s: rr(190, 220), i: 1.1, curl: .5, w: 16 });
  });
  after(8.26, () => sfx("harp", .7)); after(10.61, () => sfx("harp", .4, 1.19));
}
/** The picture is made of things that move on from frame to frame, so a jump ahead is taken in small steps, and a jump back (film.js tries a busy moment first) starts it again. */
function intro(c, P) {
  let last = 0; x = c; setCanvas(c); introFrom(P);
  return (at) => { x = c; setCanvas(c); if (at < last - .01) { last = 0; introFrom(P); } let left = Math.max(0, at - last); last = Math.max(last, at); for (; left > .06; left -= 1 / 30) { c.setTransform(0, 0, 0, 0, 0, 0); tick(1 / 30); frame(1 / 30); } const k = c.canvas.width / 1600; c.setTransform(k, 0, 0, k, 0, 0); c.imageSmoothingQuality = "high"; tick(left); frame(left); };
}
const make = async (c) => { I = await pics(INTRO()); await Promise.all([loadBits(Object.values(NEED).flat()), letters()]); hush(true); const L = await logoReady(); return intro(c, logoPaper(L)); };
export const GALLERY_FILM = { look: "mischief", label: "Mischief in Colour intro film", song: "mischieffilm", length: 13.7, video: DIR + "film/intro.mp4", busy: 3.9, load: loadIntro, make, stop: () => { clearArt(); hush(false); F = null; } };

/* ---------- the finish ---------- */
const PP = [[292, 705], [447, 742], [625, 744], [800, 741], [975, 744], [1146, 742], [1312, 705]], PLACES = [[], [3], [2, 4], [2, 3, 4], [1, 2, 4, 5], [1, 2, 3, 4, 5], [0, 1, 2, 4, 5, 6], [0, 1, 2, 3, 4, 5, 6]];
const WINNER = () => ({ hall: DIR + "art/hall.webp", winner: DIR + "art/winner.webp" });
export const loadFinish = () => Promise.all([pics(WINNER()), loadBits(["poppy", "bloom", "maple", "flower", "lily", "feather"])]).then(() => true, () => false);
function ribbon(s, u) {
  x.save(); let f = 78; x.font = `${f}px ${FACE}`; let w = x.measureText(s).width; if (w > 520) { f *= 520 / w; w = 520; x.font = `${f}px ${FACE}`; } x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#ffe9a8"; x.shadowColor = "#1a0810"; x.shadowBlur = 5; x.shadowOffsetY = 3; let X = 800 - w / 2;
  [...s].forEach((c, i) => { const cw = x.measureText(c).width, m = X + cw / 2; X += cw; const e = backo(cl(u * (s.length * .5 + 1) - i * .5)); if (e <= 0) return; const d = (m - 800) / 300; x.save(); x.translate(m, 553 + d * d * 34); x.rotate(d * .2); x.scale(e, e); x.fillText(c, 0, 0); x.restore(); }); x.restore();
}
/** The winner's own window. kind: the board. who: { chip, piece (pictures), text }. others: everybody else's chips. from: { c: a picture of the whole screen as it is now }. Resolves when it is over or skipped. */
export async function finish({ kind, who, others, from, tv }) {
  if (!await loadFinish()) return; I = { ...I, ...await pics(WINNER()) };
  const canvas = h("canvas"), skip = h("button", { type: "button", class: "btn film-skip" }, "Skip"), el = h("div", { class: "film mischief mc-finish", role: "dialog", "aria-label": "The winner’s window" }, canvas, skip); let done = false, V, end; const over = new Promise((r) => { end = () => { if (!done) { done = true; r(); } }; });
  const size = () => { const k = Math.min(tv ? 1 : Math.min(2, devicePixelRatio || 1), (tv ? 1280 : 1920) / innerWidth); canvas.width = innerWidth * k; canvas.height = innerHeight * k; const s = Math.min(canvas.width / 1600, canvas.height / 900); V = { s, x: (canvas.width - 1600 * s) / 2, y: (canvas.height - 900 * s) / 2 }; };
  const key = (e) => { if (["Enter", " ", "Escape", "GoBack", "BrowserBack"].includes(e.key)) { e.preventDefault(); e.stopPropagation(); end(); } }, off = navBar([{ id: "skip", label: "Skip" }], end);
  size(); document.body.append(el); skip.addEventListener("click", end); window.addEventListener("keydown", key, true); window.addEventListener("resize", size); window.addEventListener("gamesroom:leave", end); skip.focus({ preventScroll: true });
  start({ z: 1600 / HR[2] }); setBoard(kind); x = canvas.getContext("2d"); setCanvas(x);
  const w = I.winner, list = others.slice(0, 7), at = PLACES[list.length].map((i) => PP[i]), face = (im, X, Y, hh, r) => { const W = hh * im.width / im.height; x.save(); x.translate(X, Y); x.rotate(r); x.shadowColor = "rgba(58,32,10,.67)"; x.shadowBlur = 12; x.shadowOffsetY = 6; x.drawImage(im, -W / 2, -hh / 2, W, hh); x.restore(); };
  let t0 = Infinity, t1 = Infinity, tip = Infinity; F.ref = tiny(w);
  F.win = () => { x.drawImage(w, 0, 0, 1600, 900); const t = F.t - t0; if (t > 0) { const e = backo(cl(t / .55)), g = x.createRadialGradient(800, 315, 20, 800, 315, 158); g.addColorStop(0, "#fffbe6"); g.addColorStop(1, "rgba(255,215,106,0)"); x.fillStyle = g; x.beginPath(); x.arc(800, 315, 158, 0, TAU); x.fill(); face(who.chip, 800, 312 - (1 - cl(t / .3)) * 220 + Math.sin(t * 3) * 3, 262 * Math.max(.01, e), .05 * Math.sin(t * 2.2)); ribbon(who.text, cl((t - .35) / .5)); }
    list.forEach((im, i) => { const u = F.t - t1 - i * .16; if (u <= 0) return; let r = 0; const v = F.t - tip; if (i === list.length - 1 && v > 0) r = v < 1.9 ? PI * backo(cl(v / .5)) : PI * (1 - backo(cl((v - 1.9) / .45))); face(im, ...at[i], 96 * Math.max(.01, backo(cl(u / .4))), r); }); };
  sfx("bloom", .9); if (from) { const s = V.s; unveil(from, -V.x / s, -V.y / s, canvas.width / s, canvas.height / s); } else void build(w, 0, 0, 1600, 900);
  after(1.15, () => { t0 = F.t; t1 = F.t + 1.15; sfx("harp", .9); }); list.forEach((_, i) => after(2.3 + i * .16, () => ting(i, .5))); const a = 2.65 + list.length * .16;
  after(a, () => { const z0 = F.z; tween(2.1, (t) => { F.z = z0 + (1.2 - z0) * ease(t); }); });
  after(a + 1, () => { sfx("wings", .5); for (const s of [-1, 1]) T.push({ t: -.2 * (s + 1), draw(dt) { this.t += dt; const t = this.t; if (t < 0) return 1; const u = ease(cl(t / 2.2)), b = t * 3, q = scr(800 + s * 405, 82), r = (1 - u) * 260; crit(who.piece, kind === "peacock", s, 800 * (1 - u) + q[0] * u + Math.cos(b) * r * s, 430 * (1 - u) + q[1] * u + Math.sin(b) * r * .6, 96 * backo(cl(t / .4)) + 20 * Math.sin(u * PI), .16 * Math.sin(t * 3) * (1 - u)); return 1; } }); });
  after(a + 1.9, () => { for (let j = 0; j < (tv ? 40 : 70); j++) grow(any(["poppy", "bloom", "maple", "flower", "lily", "feather"]), rr(-40, 1640), -90, rr(40, 92), { L: T, vx: rr(-30, 30), vy: rr(120, 230), spin: rr(-2, 2), r: rr(0, 6), d: rr(0, 3.2), i: .2, g: 60, ex: "fall" }); sfx("harp", .45, 1.19); });
  if (list.length) { after(a + 2.8, () => { tip = F.t; ting(0, .5); }); after(a + 4.7, () => ting(7, .5)); } after(a + 6.9, end);
  let last = performance.now(); const step = (n) => { if (done) return; requestAnimationFrame(step); n = performance.now(); const gone = n - last; if (gone < (tv ? 30 : 12)) return; last = n; const dt = Math.min(.12, gone / 1000); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = "#0c070d"; x.fillRect(0, 0, canvas.width, canvas.height); x.setTransform(V.s, 0, 0, V.s, V.x, V.y); x.imageSmoothingQuality = "high"; tick(dt); frame(dt); }; requestAnimationFrame(step);
  await over; off(); window.removeEventListener("keydown", key, true); window.removeEventListener("resize", size); window.removeEventListener("gamesroom:leave", end); clearArt(); F = null; el.classList.add("out"); setTimeout(() => { el.remove(); canvas.width = canvas.height = 1; }, 450);
}
