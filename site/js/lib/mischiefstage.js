// Mischief in Colour on the TV (Kevin 2027-01-03): a leadlight window over the whole screen that stands still, and the artwork that pours out of it when things happen.
// Two canvases: the window (drawn once) and everything that moves. The painted bits: lib/mischiefart.js. Seats, creatures and dice are made into small pictures once, so that
// a frame is cheap. Nothing is moving: a few frames a second are enough. Everything is in 1600 x 900; creatures are in the paintings' 1280 x 720.
import { h, clock } from "./util.js";
import { AVATAR_BY_ID, rimOf } from "../data/avatars.js";
import { iconFor } from "./players.js";
import { resting } from "./cool.js";
import { BOARDS } from "../data/mischief.js";
import { seatSpots, spotOf, homeCount } from "./mischiefrules.js";
import { picture, dropPictures, finish } from "./mischieffilm.js";
import { setCanvas, setBoard, setSeats, clearArt, dropBits, hush, loadBits, NEED, tick, wait, tween, lay, busy, put, bit, sfx, hop, die, word, CATCH, HOME, WIN, U, O, T, Z, now, unveil, cl, ease, backo, MD, AN, COL, FACE } from "./mischiefart.js";

const DIR = "/brand/mischief/", TAU = Math.PI * 2, R = Math.random, HS = { garden: "wave", peacock: "wings", lamp: "moth", seasons: "gust" };
const isTv = () => document.documentElement.classList.contains("tv");
export const colourOf = (p) => Math.min(8, rimOf(p.color));
const chipSrc = (p) => `/img/chips/${(AVATAR_BY_ID[p.icon || iconFor(p)] || AVATAR_BY_ID.fedora).pic}-${colourOf(p)}.webp`;
const canvasOf = (w, hh, f) => { const c = Object.assign(document.createElement("canvas"), { width: Math.ceil(w), height: Math.ceil(hh) }); f(c.getContext("2d"), c); return c; };

/** Everything a window needs, before it opens. */
export async function windowReady(kind, people) {
  const all = [picture(`${DIR}${kind}${isTv() ? "-s" : ""}.webp`), loadBits([...NEED[kind], "m" + kind]), document.fonts.load(`40px ${FACE}`), ...people.flatMap((p) => [picture(chipSrc(p)), picture(`${DIR}pieces/${BOARDS[kind].pc}-${colourOf(p)}.webp`)])];
  return Promise.race([Promise.allSettled(all), new Promise((r) => setTimeout(r, 15_000))]);
}

/** seats: [{ p, name }]. G: lib/mischiefrules.js newGame. */
export async function mischiefStage(ui, seats, G) {
  const kind = G.kind, B = BOARDS[kind], n = seats.length, SPOT = seatSpots(n), tv = isTv(), img = await picture(`${DIR}${kind}${tv ? "-s" : ""}.webp`);
  const chips = await Promise.all(seats.map((s) => picture(chipSrc(s.p)).catch(() => null))), pics = await Promise.all(seats.map((s) => picture(`${DIR}pieces/${B.pc}-${colourOf(s.p)}.webp`))), ink = seats.map((s) => COL[colourOf(s.p) - 1]);
  clearArt(); hush(false); setBoard(kind);
  const back = h("canvas", { class: "mc-back" }), fx = h("canvas", { class: "mc-fx", "aria-hidden": "true" }), keys = h("div", { class: "mc-keys" }), news = h("p", { class: "mc-news", "aria-live": "polite" }), stage = h("div", { class: "mc", id: "mc" }, back, fx, keys, news);
  ui.body.replaceChildren(stage); const x = fx.getContext("2d");
  let V = { s: 1, x: 0, y: 0, k: 1 }, alive = true, seatPics = [], discs = [], flyers = [], shade = null, dirty = true;
  const A = { turn: -1, tt: 0, s0: now(), dice: null, pick: null, roll: null, msg: "", mt: 0, mp: -1, clock: null, focus: -1, over: false };
  const men = seats.flatMap((_, p) => [0, 1].map((c) => ({ p, c, d: G.at[p][c], x: 0, y: 0, s: 1, rot: 0, on: 0, hide: 0, ph: R() * 9 }))), man = (p, c) => men[p * 2 + c];

  /* ---------- where things are ---------- */
  const waitAt = (o) => [(SPOT[o.p][0] + (SPOT[o.p][0] < 800 ? 94 : -94) * (o.c ? 1 : -1)) / 1.25, (SPOT[o.p][1] - 82) / 1.25];
  const nest = (o) => { const a = (o.p * 2 + o.c) * TAU / (n * 2) - Math.PI / 2; return [B.c[0] + Math.cos(a) * B.c[2] * .62, B.c[1] + Math.sin(a) * B.c[2] * .62]; };
  const pos = (o) => { if (o.d <= 0) return waitAt(o); if (o.d >= G.home) return nest(o); const q = spotOf(G, o.p, o.d); return o.d > G.N && men.some((m) => m.p !== o.p && m.d === o.d && G.lane[m.p] === G.lane[o.p]) ? [q[0] + (o.p % 2 ? 13 : -13), q[1] - 6] : q; };
  setSeats(waitAt); men.forEach((o) => { [o.x, o.y] = pos(o); });

  /* ---------- the window, drawn once: it goes on past its own edges, mirrored, so that there is glass right to the sides of any screen ---------- */
  function paintBack() {
    const c = back.getContext("2d"), W = back.width, H = back.height, w = 1600 * V.s, hh = 900 * V.s; c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingQuality = "high";
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const X = V.x + i * w, Y = V.y + j * hh; if (X >= W || Y >= H || X + w <= 0 || Y + hh <= 0) continue; c.save(); c.translate(X + w / 2, Y + hh / 2); c.scale(i % 2 ? -1 : 1, j % 2 ? -1 : 1); c.drawImage(img, -w / 2 - .5, -hh / 2 - .5, w + 1, hh + 1); c.restore(); }
    // above and below, on a screen that isn't wide, the glass is in the dark: a second path there would look like part of the race
    for (const f of [-1, 1]) if (V.y > 2) { const e = f < 0 ? V.y : H - V.y, g = c.createLinearGradient(0, e, 0, e + f * Math.min(60, V.y)); g.addColorStop(0, "rgba(14,8,18,.35)"); g.addColorStop(1, "rgba(14,8,18,.9)"); c.fillStyle = g; f < 0 ? c.fillRect(0, 0, W, e) : c.fillRect(0, e, W, H - e); }
    if (V.bar) { const g = c.createLinearGradient(0, 0, 0, V.bar * 1.5); g.addColorStop(0, "rgba(14,8,18,.85)"); g.addColorStop(.55, "rgba(14,8,18,.5)"); g.addColorStop(1, "rgba(14,8,18,0)"); c.fillStyle = g; c.fillRect(0, 0, W, V.bar * 1.5); }
    c.setTransform(V.s, 0, 0, V.s, V.x, V.y);
    for (let l = 0; l < B.lanes.length; l++) { // whose way in is whose
      const who = seats.map((_, p) => p).filter((p) => G.lane[p] === l); if (!who.length) continue;
      for (const [X, Y] of B.lanes[l]) who.forEach((p, i) => { const a = TAU / who.length, b = who.length > 1 ? -Math.PI / 2 + i * a + .1 : 0, e = who.length > 1 ? b + a - .2 : TAU; for (const [lw, col] of [[9, "rgba(25,14,9,.9)"], [5.5, ink[p]]]) { c.beginPath(); c.arc(X * 1.25, Y * 1.25, 19.5, b, e); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); } });
    }
  }
  /* ---------- seats, creatures and the discs under them, each baked once ---------- */
  function bake() {
    const q = Math.max(.5, Math.min(2, V.s * 1.12)), m = MD[kind], g0 = bit("m" + kind);
    seatPics = seats.map((s, p) => canvasOf(330 * q, 330 * q, (g) => { // the middle of the picture is the seat's own spot
      g.scale(q, q); g.translate(165, 165); g.imageSmoothingQuality = "high";
      const f = 204 / g0.h, cy = (m[1] - g0.h / 2) * f, r = m[2] * f; g.drawImage(g0.c, g0.p, g0.p, g0.w, g0.h, -m[0] * f, -102, g0.w * f, 204);
      g.beginPath(); g.arc(0, cy, r - 5, 0, TAU); g.lineWidth = 8; g.strokeStyle = "#1d120b"; g.stroke(); g.lineWidth = 5.5; g.strokeStyle = ink[p]; g.stroke();
      const im = chips[p]; if (im) { const hh = 126, w = im.width / im.height * hh; g.save(); g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 8 * q; g.shadowOffsetY = 4 * q; g.drawImage(im, -w / 2, cy - hh * .52, w, hh); g.restore(); }
      g.textAlign = "center"; g.textBaseline = "middle"; let t = 33; g.font = `${t}px ${FACE}`; const tw = g.measureText(s.name).width; if (tw > 132) { t = Math.max(17, t * 132 / tw); g.font = `${t}px ${FACE}`; } let label = s.name; while (label.length > 3 && g.measureText(label).width > 140) label = label.slice(0, -2).trimEnd() + "…"; g.shadowColor = "rgba(0,0,0,.7)"; g.shadowBlur = 3 * q; g.shadowOffsetY = 2 * q; g.fillStyle = "#fff3cf"; g.fillText(label, (m[3] - m[0]) * f, (m[4] - g0.h / 2) * f);
    }));
    shade = canvasOf(160, 160, (g) => { g.scale(.5, .5); g.translate(160, 160); const sh = g.createRadialGradient(0, 0, 70, 0, 0, 160); sh.addColorStop(0, "rgba(10,6,14,.8)"); sh.addColorStop(.55, "rgba(10,6,14,.5)"); sh.addColorStop(1, "rgba(10,6,14,0)"); g.fillStyle = sh; g.fillRect(-160, -160, 320, 320); });
    discs = ink.map((col) => canvasOf(100 * q, 100 * q, (g) => { g.scale(q, q); g.translate(50, 50); const rr = 34; g.beginPath(); g.arc(0, 0, rr, 0, TAU); g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 6 * q; g.shadowOffsetY = 3 * q; const d = g.createRadialGradient(-rr * .3, -rr * .4, 2, 0, 0, rr); d.addColorStop(0, "#fffdf2"); d.addColorStop(1, "#f0e2bd"); g.fillStyle = d; g.fill(); g.shadowColor = "transparent"; g.lineWidth = 7; g.strokeStyle = "#1d120b"; g.stroke(); g.lineWidth = 4; g.strokeStyle = col; g.stroke(); }));
    flyers = pics.map((im) => { const w = B.w * 1.3, hh = w * im.height / im.width, c = canvasOf((w + 30) * q, (hh + 30) * q, (g) => { g.scale(q, q); g.imageSmoothingQuality = "high"; g.shadowColor = "rgba(0,0,0,.75)"; g.shadowBlur = 7 * q; g.shadowOffsetY = 4 * q; g.drawImage(im, 15, 15, w, hh); }); return { c, w: (w + 30) / 1.3, h: (hh + 30) / 1.3 }; });
  }
  /* ---------- fitting the screen ---------- */
  function fit() {
    if (!alive) return; const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, hh = innerHeight, bar = document.querySelector(".topbar")?.getBoundingClientRect(), top = bar && bar.width > innerWidth / 2 && bar.bottom < hh * .3 ? bar.bottom : 0;
    const d = Math.min(tv ? 1 : Math.min(2, devicePixelRatio || 1), (tv ? 1280 : 1920) / w), u = Math.min(w / 1600, hh / 900), slack = (hh - 900 * u) / 2; // the window goes right up under the header
    stage.style.left = x0 + "px"; stage.style.width = w + "px"; stage.style.height = hh + "px"; stage.style.setProperty("--k", u);
    V = { s: u * d, x: (w - 1600 * u) / 2 * d, y: slack * d, k: u, left: (w - 1600 * u) / 2, top: slack, bar: top * d };
    for (const c of [back, fx]) { c.width = Math.round(w * d); c.height = Math.round(hh * d); } paintBack(); bake(); keys.style.transform = `translate(${V.left}px, ${V.top}px) scale(${u})`; news.style.top = V.top + 900 * u * .93 + "px"; dirty = true;
  }

  /* ---------- a frame ---------- */
  function halo(X, Y, t) { const e = backo(cl(t / .5));
    if (kind === "garden") for (let j = 0; j < 6; j++) put("sprig", X + Math.cos(j * TAU / 6) * 66, Y + Math.sin(j * TAU / 6) * 66, 128 * e, j * TAU / 6 - AN.sprig[2]);
    if (kind === "peacock") for (let j = 0; j < 11; j++) put("feather", X, Y + 30, 214 * backo(cl((t - Math.abs(j - 5) * .04) / .5)), (j - 5) * .27);
    if (kind === "lamp") for (let j = 0; j < 9; j++) { const a = j * TAU / 9; put("bloom", X + Math.cos(a) * 116 * e, Y + Math.sin(a) * 116 * e, 82 * e, a - Math.PI / 2); }
    if (kind === "seasons") put("sun", X, Y, 330 * e, t * .15); }
  function seat(p, t, under = false) {
    const s0 = A.s0 + p * .08; if (t <= s0) return; const on = p === A.turn && !A.over, [X, Y] = SPOT[p], e = (on ? 1 + .1 * backo(cl((t - A.tt) / .4)) : 1) * Math.max(0, backo(cl((t - s0) / .5)));
    if (under) { // the dark or the light behind it goes under everybody's medallions
      if (on) { const g = x.createRadialGradient(X, Y, 60, X, Y, 190); g.addColorStop(0, "rgba(255,240,176,.93)"); g.addColorStop(1, "rgba(255,215,106,0)"); x.fillStyle = g; x.fillRect(X - 190, Y - 190, 380, 380); halo(X, Y - 24, t - A.tt); } else x.drawImage(shade, X - 160, Y - 160, 320, 320);
      return;
    }
    x.drawImage(seatPics[p], X - 165 * e, Y - 165 * e, 330 * e, 330 * e);
    if (on && A.clock != null) { x.beginPath(); x.arc(X, Y - 24 * e, 92, -Math.PI / 2, -Math.PI / 2 + TAU * A.clock); x.lineCap = "round"; x.lineWidth = 11; x.strokeStyle = "#1d120b"; x.stroke(); x.lineWidth = 6; x.strokeStyle = A.clock < .3 ? "#ff6a4a" : "#ffe9a6"; x.stroke(); }
  }
  function pieces(f, t) {
    for (const o of men.filter(f).sort((a, c) => a.y - c.y)) {
      if (o.hide) continue; const en = Math.max(0, backo(cl((t - A.s0 - .5 - o.p * .08) / .45))); if (!en) continue; const home = o.d >= G.home, big = o.d <= 0 ? .74 : home ? (o.on ? 1 : .66) : o.d > G.N ? .72 : 1, air = o.s > 1.02 || o.on === 2, X = o.x * 1.25, Y = o.y * 1.25;
      if (!air && en >= .99) { const r = (o.d <= 0 ? 28 : home ? 24 : o.d > G.N ? 25 : 34) / 34 * 50; x.drawImage(discs[o.p], X - r, Y - r, 2 * r, 2 * r); }
      const q = flyers[o.p], z = en * big * o.s; x.save(); x.translate(X, Y); x.rotate(o.rot); if (air) kind === "peacock" ? x.transform(1, 0, .16 * Math.sin(t * 38), 1, 0, 0) : x.scale(.78 + .22 * Math.sin(t * 34 + o.ph), 1); x.drawImage(q.c, -q.w * z / 2, -q.h * z / 2, q.w * z, q.h * z); x.restore();
    }
  }
  const ring = (X, Y, r, lw, col) => { x.beginPath(); x.arc(X, Y, r, 0, TAU); x.lineWidth = lw + 5; x.strokeStyle = "rgba(29,18,11,.85)"; x.stroke(); x.lineWidth = lw; x.strokeStyle = col; x.stroke(); };
  const badge = (X, Y, k, r) => { x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = "#f0c25a"; x.fill(); x.lineWidth = r * .18; x.strokeStyle = "#1d120b"; x.stroke(); x.fillStyle = "#1d120b"; x.font = `${r * 1.5}px ${FACE}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(k, X, Y + r * .06); x.textBaseline = "alphabetic"; };
  function choices(t) { // both creatures have a number; gold dots show the way and a ring shows where each would land
    const P = A.pick; if (!P) return; const u = .5 + .5 * Math.sin(t * 6);
    P.list.forEach((m, i) => {
      const o = man(P.p, m.c), hot = A.focus === i || A.focus < 0, a = m.from || G.start; x.globalAlpha = hot ? 1 : .55;
      for (let d = a + 1; d < m.to; d++) { const q = spotOf(G, P.p, d); x.beginPath(); x.arc(q[0] * 1.25, q[1] * 1.25, 10, 0, TAU); x.fillStyle = "#ffe48c"; x.fill(); x.lineWidth = 3; x.strokeStyle = "#1d120b"; x.stroke(); }
      const q = spotOf(G, P.p, m.to), X = q[0] * 1.25, Y = q[1] * 1.25, r = (m.home ? B.c[2] * 1.05 : 40) + 5 * u; ring(X, Y, r, 7, A.focus === i ? "#ffffff" : "#ffe48c"); ring(o.x * 1.25, o.y * 1.25, (m.from ? 42 : 36) + 3 * u, 5, A.focus === i ? "#ffffff" : "#ffe48c"); x.globalAlpha = 1;
      if (P.list.length > 1) { badge(X + (m.home ? r * .7 : 31), Y - (m.home ? r * .7 : 31), i + 1, 18); badge(o.x * 1.25 + 31, o.y * 1.25 - 31, i + 1, 21); }
      const s = m.hit ? `Catch ${seats[m.hit[0]].name}!` : m.home ? "Home!" : ""; if (s) word(s, Math.max(430, Math.min(1170, X)), Y > 760 ? Y - 58 : Y + 78, 34, 8, 330);
    });
  }
  const C = [B.c[0] * 1.25, B.c[1] * 1.25];
  function scene(dt) {
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, fx.width, fx.height); x.setTransform(V.s, 0, 0, V.s, V.x, V.y); setCanvas(x); const t = now();
    lay(U, dt); pieces((o) => !o.on && o.d > 0, t); choices(t); pieces((o) => o.on === 1, t); lay(O, dt);
    for (let p = 0; p < n; p++) if (p !== A.turn) seat(p, t, true); if (A.turn >= 0) seat(A.turn, t, true);
    for (let p = 0; p < n; p++) if (p !== A.turn) seat(p, t); if (A.turn >= 0) seat(A.turn, t);
    pieces((o) => o.d <= 0 && !o.on, t); if (A.pick) for (const [i, m] of A.pick.list.entries()) if (!m.from && A.pick.list.length > 1) { const o = man(A.pick.p, m.c); badge(o.x * 1.25 + 26, o.y * 1.25 + 24, i + 1, 19); }
    lay(T, dt); pieces((o) => o.on === 2, t);
    if (A.roll) { const u = Math.sin(t * 3); die(C[0] - 62, C[1] - 26 + u * 5, 5, -.14, 96, { lit: true }); die(C[0] + 62, C[1] - 20 - u * 5, 6, .12, 96, { lit: true }); word(A.roll, C[0], C[1] + 92, 54, 11, 380); }
    if (A.dice) for (const [i, d] of A.dice.entries()) die(d.x, d.y, d.spin ? 1 + ((t * 16 + i * 3) % 6 | 0) : d.n, d.a, d.s, { dim: d.used, lit: d.lit });
    if (A.pick?.say) { die(C[0], C[1] - 30, A.pick.v, -.06 + .03 * Math.sin(t * 3), 92, { lit: true }); word(A.pick.say, C[0], C[1] + 62, 42, 10, A.pick.wide); }
    if (A.msg) { const u = backo(cl((t - A.mt) / .6)); x.save(); x.translate(800, 440); x.scale(u, u); word(A.msg, 0, 40, 150, 26, 1240); x.restore(); const im = chips[A.mp]; if (im) { x.save(); x.translate(800, 225); x.scale(u, u); const hh = 270, w = hh * im.width / im.height; x.drawImage(im, -w / 2, -hh / 2 - 20, w, hh); x.restore(); } }
    lay(Z, dt);
  }
  let last = performance.now(), held = 0;
  const step = () => {
    if (!alive) return; if (!stage.isConnected) return api.stop(); requestAnimationFrame(step); const t = performance.now(), gone = t - last, moving = busy() || A.dice?.some((d) => d.spin) || t - held < 900;
    if (!dirty && gone < (moving ? (tv ? 30 : 12) : resting() ? 400 : tv ? 125 : 62)) return; last = t; if (clock.paused && !dirty) return; dirty = false; const dt = Math.min(.12, gone / 1000); tick(dt); scene(dt);
  };
  const touch = () => { held = performance.now(); dirty = true; };

  /* ---------- what the game asks for ---------- */
  const fly = (o, X, Y, d, arc = 26) => { const x0 = o.x, y0 = o.y; return tween(d, (t) => { const e = ease(t); o.x = x0 + (X - x0) * e; o.y = y0 + (Y - y0) * e - Math.sin(t * Math.PI) * arc; o.s = 1 + .3 * Math.sin(t * Math.PI); }).then(() => { o.s = 1; }); };
  const shelf = (p, i) => { const s = SPOT[p][0] < 800 ? 1 : -1; return [SPOT[p][0] + s * 134, SPOT[p][1] - 26 + i * 60, i ? .1 : -.12]; };
  let offs = []; const clear = () => { offs.forEach((f) => f()); offs = []; keys.replaceChildren(); A.roll = null; A.pick = null; A.focus = -1; dirty = true; };
  const key = (label, X, Y, w, hh, fn, i) => { const b = h("button", { type: "button", class: "mc-key", "aria-label": label, style: { left: X - w / 2 + "px", top: Y - hh / 2 + "px", width: w + "px", height: hh + "px" }, onclick: fn, onfocus: () => { A.focus = i; dirty = true; }, onpointerenter: () => { A.focus = i; dirty = true; } }); keys.append(b); return b; };
  const api = {
    stage, men, A, get V() { return V; },
    get alive() { return alive; },
    turn(p) { A.turn = p; A.tt = now(); touch(); },
    clock(f) { A.clock = f; dirty = dirty || f == null; },
    news(s) { news.textContent = s || ""; },
    /** Somebody at the TV rolls: two dice and the words in the middle of the window. fn null: they have gone. */
    rollButton(fn) { clear(); if (!fn) return; A.roll = "Tap to roll"; if (tv) A.roll = "Press OK to roll"; const b = key("Roll the dice", C[0], C[1], 420, 260, fn, 0); const any = (e) => { if (e.target.closest("button, a")) return; fn(); }; stage.addEventListener("click", any); offs.push(() => stage.removeEventListener("click", any)); b.focus({ preventScroll: true }); touch(); },
    async roll(p, vals) {
      clear(); A.dice = vals.map((v, i) => ({ n: v, x: C[0] + (i ? 62 : -62), y: C[1], a: 0, s: 108, spin: true })); sfx("dice", .7, 1.3);
      await tween(.85, (t) => A.dice?.forEach((d, i) => { d.a = (i ? 1 : -1) * (1 - t) * 7; d.y = C[1] - Math.abs(Math.sin(t * 9 + i)) * 70 * (1 - t); })); if (!alive || !A.dice) return; A.dice.forEach((d, i) => { d.spin = false; d.a = i ? .12 : -.1; }); await wait(.5); if (!alive || !A.dice) return;
      const from = A.dice.map((d) => [d.x, d.y, d.a]); await tween(.45, (t) => A.dice?.forEach((d, i) => { const e = ease(t), q = shelf(p, i); d.x = from[i][0] + (q[0] - from[i][0]) * e; d.y = from[i][1] + (q[1] - from[i][1]) * e - Math.sin(t * Math.PI) * 40; d.a = from[i][2] + (q[2] - from[i][2]) * e; d.s = 108 - 50 * e; }));
    },
    light(j) { A.dice?.forEach((d, i) => { d.lit = i === j; }); touch(); }, used(j) { const d = A.dice?.[j]; if (d) { d.used = true; d.lit = false; } dirty = true; }, clearDice() { A.dice = null; dirty = true; },
    /** Shows what the two creatures could do with a die. fn(i): somebody at the TV chooses. */
    choose(p, list, v, say, fn) {
      clear(); A.pick = { p, list, v, say, wide: Math.max(330, B.c[2] * 2.6) }; touch(); if (!fn) return;
      const at = list.map((m) => { const o = man(p, m.c); return [o.x * 1.25, o.y * 1.25]; }), land = list.map((m) => spotOf(G, p, m.to).map((q) => q * 1.25)), bs = list.map((m, i) => key(`${i + 1}. ${m.home ? "Go home" : m.hit ? "Catch " + seats[m.hit[0]].name : m.from ? "Move " + v : "Come out"}`, ...at[i], 104, 104, () => fn(i), i)); bs[0].focus({ preventScroll: true });
      // a tap anywhere near a creature, or near where it would land, is that creature: on a phone they are small
      const tap = (e) => { if (e.target.closest("button, a")) return; const r = stage.getBoundingClientRect(), X = (e.clientX - r.left - V.left) / V.k, Y = (e.clientY - r.top - V.top) / V.k; let best = -1, far = Math.max(110, 64 / V.k); [...at, ...land].forEach((q, i) => { const d = Math.hypot(q[0] - X, q[1] - Y); if (d < far) { far = d; best = i % list.length; } }); if (best >= 0) fn(best); };
      const num = (e) => { const i = +e.key - 1; if (i >= 0 && i < list.length) fn(i); }; stage.addEventListener("click", tap); window.addEventListener("keydown", num); offs.push(() => { stage.removeEventListener("click", tap); window.removeEventListener("keydown", num); });
    },
    done: clear,
    /** Plays a move that the rules have already made: the hops, a catch, getting home. */
    async move(p, m) {
      clear(); const o = man(p, m.c), a = m.from || G.start; if (!m.from) { sfx("bloom", .35, 1.5); if (G.start) { const q = spotOf(G, p, G.start); o.d = G.start; await fly(o, ...q, .5, 60); } }
      for (let d = a + 1; d <= m.to && alive; d++) { o.d = d; const end = d === m.to; if (d >= G.home) break; const q = pos(o); await fly(o, ...q, .24, 16); if (!alive) return; hop(kind, q[0] * 1.25, q[1] * 1.25, end && !m.hit); }
      if (!alive) return; if (m.hit) { const e = man(...m.hit); await CATCH[kind](e, e.x * 1.25, e.y * 1.25); if (!alive) return; e.d = 0; [e.x, e.y] = pos(e); e.on = 0; e.hide = 0; e.rot = 0; e.s = 1; hop(kind, e.x * 1.25, e.y * 1.25, 0); await wait(.45); }
      if (m.home) { o.d = G.home; await fly(o, B.c[0], B.c[1], .5, 40); if (!alive) return; o.on = 2; if (homeCount(G, p) < 2) { HOME[kind](); sfx(HS[kind], .9); sfx("harp", .6); } await tween(2.6, (t) => { o.s = 1 + 1.7 * Math.sin(t * Math.PI); o.rot = Math.sin(t * TAU) * .14; }); if (!alive) return; await wait(.3); o.on = 0; o.s = 1; o.rot = 0; await fly(o, ...nest(o), .4, 10); }
      await wait(.3);
    },
    /** The whole window takes a bow. */
    async win(p, text) { A.over = true; A.turn = -1; A.dice = null; clear(); WIN[kind](); sfx(HS[kind], .9); sfx("harp", .9); await wait(1.3); if (!alive) return; A.msg = text; A.mt = now(); A.mp = p; await wait(3.6); },
    /** The winner's own window in the gallery, opening out of the board. */
    async finish(p, text) { const shot = canvasOf(fx.width, fx.height, (g) => { g.drawImage(back, 0, 0); g.drawImage(fx, 0, 0); }); const whole = canvasOf(innerWidth * fx.width / stage.clientWidth, fx.height, (g, c) => { g.fillStyle = "#1b151f"; g.fillRect(0, 0, c.width, c.height); g.drawImage(shot, c.width - shot.width, 0); }); stop(); await finish({ kind, who: { chip: chips[p], piece: pics[p], text }, others: chips.filter((c, i) => c && i !== p), from: whole, tv }); },
    stop: () => stop(),
  };
  /** The first look: the window opens out of the green table like a flower. */
  const open = () => { const c = canvasOf(fx.width, fx.height, (g, q) => { const f = g.createRadialGradient(q.width / 2, q.height / 2, 0, q.width / 2, q.height / 2, q.width * .6); f.addColorStop(0, "#1f6a45"); f.addColorStop(1, "#0b3321"); g.fillStyle = f; g.fillRect(0, 0, q.width, q.height); }), s = V.s; sfx("bloom", .9); A.s0 = now() + .9; void unveil(c, -V.x / s, -V.y / s, fx.width / s, fx.height / s); };
  function stop() { if (!alive) return; alive = false; window.removeEventListener("resize", fit); window.removeEventListener("gamesroom:leave", bye); clear(); clearArt(); }
  function bye() { stop(); dropBits(); dropPictures(); }
  fit(); window.addEventListener("resize", fit); window.addEventListener("gamesroom:leave", bye, { once: true }); open(); requestAnimationFrame(step); return api;
}
