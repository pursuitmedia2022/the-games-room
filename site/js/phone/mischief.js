// Mischief in Colour on the phone (games/mischief.js), the screens Kevin picked 2027-01-03 ("Much better!"): the window with everybody on it at the top, and under it your dice, or your two
// creatures on their glass medallions. Sideways the window is on the left. The TV sends { t: "mc", step, kind, me, at, seats: [{ n, i, c }], turn, ... }; we answer { t: "mcr", id, v }.
// Everything is drawn on one canvas, 390 units wide, and the buttons lie over it unseen.
import { h } from "../lib/util.js";
import { feel } from "./kit.js";
import { felt } from "./table.js";
import { AVATAR_BY_ID, rimOf } from "../data/avatars.js";
import { BOARDS } from "../data/mischief.js";
import { newGame, spotOf, homeCount } from "../lib/mischiefrules.js";

const DIR = "/brand/mischief/", TAU = Math.PI * 2, W = 390, BW = 824, FACE = '"Elsie Swash Caps", serif', COL = ["#e0262f", "#1f6fe5", "#18a04a", "#f6b80f", "#8a3fe0", "#f26b12", "#ec3c96", "#0fb5b0"];
const MD = { garden: [198, 157, 108, 199, 294], peacock: [183, 183, 100, 182, 312], lamp: [196, 151, 106, 198, 292], seasons: [195, 152, 103, 195, 295] }, TOP = { garden: 254, peacock: 272, lamp: 250, seasons: 251 }, PC = { garden: ["#0d4a22", "#052410"], peacock: ["#0d3a86", "#051a45"], lamp: ["#532056", "#260b2b"], seasons: ["#7a3212", "#3a1405"] };
const DECO = { garden: [["poppy", 6, 472, 130, .3], ["lily", 386, 482, 124, -.4]], peacock: [["feather", 20, 470, 60, -.35], ["feather", 370, 470, 60, .35]], lamp: [["leaves", 12, 486, 118, .4], ["leaves", 380, 486, 118, -.4]], seasons: [["blossom", 12, 490, 118, -.3], ["maple", 368, 474, 82, .3]] };
const C = {}; const load = (src) => C[src] || (C[src] = new Promise((r) => { const i = new Image(); i.onload = () => r((C[src] = i)); i.onerror = () => { delete C[src]; r(null); }; i.src = src; })), got = (src) => (C[src] instanceof Image ? C[src] : null);
const rim = (c) => Math.min(8, rimOf(c)), chip = (s) => `/img/chips/${(AVATAR_BY_ID[s.i] || AVATAR_BY_ID.fedora).pic}-${rim(s.c)}.webp`;
let stop = () => {};

export function mischief(m, ctx) {
  stop(); felt(true); document.body.dataset.felt = "lk-mischief";
  const k = m.kind, B = BOARDS[k], G = newGame(k, m.seats.length); G.at = m.at; const me = m.me, my = m.seats[me], piece = (p) => `${DIR}pieces/${B.pc}-${rim(m.seats[p].c)}.webp`, board = `${DIR}${k}-s.webp`, bit = (n) => `${DIR}bits/${n}.webp`, col = (p) => COL[rim(m.seats[p].c) - 1];
  const cv = h("canvas", { "aria-hidden": "true" }), el = h("div", { class: "mcf", "data-step": m.step }, cv), x = cv.getContext("2d"); let sent = false, L = null, t0 = performance.now(), raf = 0, last = 0, spin = false;
  const list = m.list || [], live = m.step === "roll" || m.step === "pick";
  const send = (v) => { if (sent) return; sent = true; feel.thunk(); spin = m.step === "roll"; ctx.send({ t: "mcr", id: m.id, v }); if (m.step === "pick") picked = v; draw(); }; let picked = -1;

  /* ---------- little painters ---------- */
  const sp = (src, X, Y, w, r = 0) => { const i = got(src); if (!i) return; const hh = w * i.height / i.width; x.save(); x.translate(X, Y); x.rotate(r); x.shadowColor = "rgba(0,0,0,.65)"; x.shadowBlur = 8; x.shadowOffsetY = 3; x.drawImage(i, -w / 2, -hh / 2, w, hh); x.restore(); };
  const face = (p, X, Y, hh) => { const i = got(chip(m.seats[p])); if (i) sp(chip(m.seats[p]), X, Y, hh * i.width / i.height); };
  const tx = (s, X, Y, f, max = 346) => { x.save(); x.font = `${f}px ${FACE}`; const w = x.measureText(s).width; if (w > max) { f *= max / w; x.font = `${f}px ${FACE}`; } x.textAlign = "center"; x.textBaseline = "middle"; x.shadowColor = "rgba(0,0,0,.8)"; x.shadowBlur = 8; x.shadowOffsetY = 3; const g = x.createLinearGradient(0, Y - f * .5, 0, Y + f * .4); g.addColorStop(0, "#fffbe8"); g.addColorStop(1, "#ffdf94"); x.fillStyle = g; x.fillText(s, X, Y); x.restore(); };
  const PIP = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const die = (X, Y, n, a, s, lit = false) => { x.save(); x.translate(X, Y); x.rotate(a); x.beginPath(); x.roundRect(-s / 2, -s / 2, s, s, s * .24); x.shadowColor = lit ? "#ffe28a" : "rgba(0,0,0,.7)"; x.shadowBlur = lit ? 34 : 12; x.shadowOffsetY = lit ? 0 : 5; x.fillStyle = "#fdf3d6"; x.fill(); if (lit) x.fill(); x.shadowColor = "transparent"; x.lineWidth = s * .05; x.strokeStyle = "#20130a"; x.stroke(); x.beginPath(); x.roundRect(-s * .41, -s * .41, s * .82, s * .82, s * .17); x.strokeStyle = "#c9953c"; x.lineWidth = s * .036; x.stroke(); x.fillStyle = "#20130a"; for (const p of PIP[n]) { x.beginPath(); x.arc((p % 3 - 1) * s * .23, ((p / 3 | 0) - 1) * s * .23, s * .085, 0, TAU); x.fill(); } x.restore(); };
  const badge = (X, Y, t, r) => { x.save(); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.shadowColor = "rgba(0,0,0,.65)"; x.shadowBlur = 6; x.fillStyle = "#f0c25a"; x.fill(); x.shadowColor = "transparent"; x.lineWidth = r * .18; x.strokeStyle = "#1d120b"; x.stroke(); x.fillStyle = "#1d120b"; x.font = `${r * 1.5}px ${FACE}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, X, Y + r * .06); x.restore(); };
  /** A curved glass nameplate with the words on the same curve. */
  function plate(label, cx, top, s) {
    const R = 312 * s, r = 240 * s, cy = top + R, hh = .45, A = -Math.PI / 2, path = () => { x.beginPath(); x.arc(cx, cy, R, A - hh, A + hh); x.arc(cx, cy, r, A + hh, A - hh, true); x.closePath(); }; x.save(); x.lineJoin = "round"; path(); x.lineWidth = 11 * s; x.strokeStyle = "#140c07"; x.stroke(); const g = x.createRadialGradient(cx, cy, r, cx, cy, R); g.addColorStop(0, PC[k][1]); g.addColorStop(1, PC[k][0]); x.fillStyle = g; x.fill(); x.lineWidth = 5.5 * s; x.strokeStyle = "#e0a63a"; x.stroke(); x.lineWidth = 1.6 * s; x.strokeStyle = "#ffe9a8"; x.stroke();
    let f = 41 * s; const mid = (R + r) / 2, room = mid * 2 * hh - 34 * s; x.font = `${f}px ${FACE}`; for (let i = 0; i < 60 && x.measureText(label).width > room; i++) { f *= .97; x.font = `${f}px ${FACE}`; } const M = x.measureText("Mh"), b = mid - M.actualBoundingBoxAscent / 2, w = x.measureText(label).width; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillStyle = "#fff3cf";
    const ch = [...label]; ch.forEach((c, i) => { const l = x.measureText(ch.slice(0, i).join("")).width, q = x.measureText(ch.slice(0, i + 1).join("")).width; x.save(); x.translate(cx, cy); x.rotate(((l + q) / 2 - w / 2) / mid); x.fillText(c, 0, -b); x.restore(); }); x.restore();
  }
  function med(X, Y, z, p, inside, label, { glow = false } = {}) {
    const q = got(bit("m" + k)), d = MD[k]; if (!q) return; const s = z / q.height; x.save(); x.shadowColor = glow ? "#ffe28a" : "rgba(0,0,0,.7)"; x.shadowBlur = glow ? 30 : 14; x.drawImage(q, X - d[0] * s, Y - d[1] * s, q.width * s, q.height * s); x.restore();
    x.beginPath(); x.arc(X, Y, d[2] * s - 3, 0, TAU); x.lineWidth = 14 * s; x.strokeStyle = "#1d120b"; x.stroke(); x.lineWidth = 10 * s; x.strokeStyle = col(p); x.stroke(); inside(X, Y); if (label) plate(label, X + (d[3] - d[0]) * s, Y + (TOP[k] - d[1]) * s, s);
  }
  const creature = (p, hh) => (X, Y) => { const i = got(piece(p)); if (i) sp(piece(p), X, Y, hh * i.width / i.height); };

  /* ---------- the window: 390 units across, 340 down ---------- */
  function window_(dim) {
    const s = W / BW, at = (q) => [(q[0] - 228) * s, q[1] * s], im = got(board); if (im) x.drawImage(im, 228 * im.width / 1280, 0, BW * im.width / 1280, im.height, 0, 0, W, 720 * s);
    for (let l = 0; l < B.lanes.length; l++) { const who = m.seats.map((_, p) => p).filter((p) => G.lane[p] === l); if (who.length) for (const q of B.lanes[l]) { const [X, Y] = at(q); who.forEach((p, i) => { const a = TAU / who.length, b = -Math.PI / 2 + i * a; for (const [w, c] of [[3.6, "rgba(25,14,9,.9)"], [2.2, col(p)]]) { x.beginPath(); x.arc(X, Y, 8.4, b, b + a); x.lineWidth = w; x.strokeStyle = c; x.stroke(); } }); } }
    if (dim) { x.fillStyle = `rgba(10,6,16,${dim})`; x.fillRect(0, -400, W, 1200); }
    const put = (p, q, mine) => { const [X, Y] = at(q), r = mine ? 19 : 14; x.save(); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.shadowColor = mine ? "#fff2a8" : "rgba(0,0,0,.6)"; x.shadowBlur = mine ? 22 : 5; x.fillStyle = "#fff8e2"; x.fill(); if (mine) x.fill(); x.shadowColor = "transparent"; x.lineWidth = 4; x.strokeStyle = "#1d120b"; x.stroke(); x.lineWidth = 2.6; x.strokeStyle = col(p); x.stroke(); x.restore(); sp(piece(p), X, Y, mine ? 42 : 32); };
    const all = m.seats.flatMap((_, p) => [0, 1].map((c) => ({ p, d: G.at[p][c] }))); let nest = 0; const homes = all.filter((o) => o.d >= G.home).length;
    for (const o of all) if (o.d >= G.home) { const a = nest++ * TAU / homes - Math.PI / 2; put(o.p, [B.c[0] + Math.cos(a) * B.c[2] * (homes > 1 ? .6 : 0), B.c[1] + Math.sin(a) * B.c[2] * (homes > 1 ? .6 : 0)]); }
    for (const o of all.filter((q) => q.d > 0 && q.d < G.home).sort((a, b) => (a.p === me) - (b.p === me))) put(o.p, spotOf(G, o.p, o.d), o.p === me);
    if (m.step === "pick") list.forEach((q, i) => { // gold dots show the way, a ring where it would land
      const from = G.at[me][q.c], a = from || G.start; for (let d = a + 1; d < q.to; d++) { const [X, Y] = at(spotOf(G, me, d)); x.beginPath(); x.arc(X, Y, 4.5, 0, TAU); x.fillStyle = "#ffe48c"; x.fill(); x.lineWidth = 1.6; x.strokeStyle = "#1d120b"; x.stroke(); }
      const [X, Y] = at(spotOf(G, me, q.to)), r = q.home ? B.c[2] * s : 19; x.save(); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.lineWidth = 7; x.strokeStyle = "#1d120b"; x.stroke(); x.lineWidth = 4.4; x.strokeStyle = "#fff"; x.shadowColor = "#ffd34d"; x.shadowBlur = 20; x.stroke(); x.stroke(); x.restore(); badge(X + r * .75, Y - r * .75, i + 1, 9.5); if (from) { const [u, v] = at(spotOf(G, me, from)); badge(u + 16, v - 16, i + 1, 10); }
    });
  }
  /* ---------- under it, or beside it: 390 by 504 ---------- */
  const counts = (Y) => { const n = m.seats.length, top = n > 5 ? Math.ceil(n / 2) : n; tx(`${B.many} home so far`, 195, Y, 20); m.seats.forEach((_, i) => { const r = i < top ? 0 : 1, c = r ? n - top : top, X = 195 + ((r ? i - top : i) - (c - 1) / 2) * Math.min(86, 350 / c), y = Y + 44 + r * 78; face(i, X, y, 48); const hm = homeCount(G, i); for (let j = 0; j < 2; j++) { x.beginPath(); x.arc(X - 8 + j * 16, y + 34, 5.5, 0, TAU); x.fillStyle = j < hm ? "#ffd85e" : "#1d120b"; x.fill(); x.lineWidth = 1.8; x.strokeStyle = "#e0b050"; x.stroke(); } }); };
  const name = (p) => m.seats[p]?.n || "";
  const PAGES = {
    roll(t) { tx(`Your turn, ${my.n}!`, 195, 92, 38); const s = spin ? t * 14 : 0, w = spin ? 0 : Math.sin(t * 3); die(124, 218 + w * 5, spin ? 1 + (t * 14 | 0) % 6 : 5, -.16 + s, 118); die(266, 224 - w * 5, spin ? 1 + (t * 14 + 3 | 0) % 6 : 6, .14 - s, 118); tx(sent ? "Watch the TV" : "Tap to roll", 195, 344, 40); },
    rolled() { tx(m.dice[0] === m.dice[1] ? `Two ${["ones", "twos", "threes", "fours", "fives", "sixes"][m.dice[0] - 1]}!` : `${m.dice[0]} and ${m.dice[1]}`, 195, 92, 38); die(124, 218, m.dice[0], -.1, 118); die(266, 224, m.dice[1], .1, 118); tx("Watch the TV", 195, 344, 30); },
    pick() { if (m.next) { die(160, 88, m.v, -.08, 64, true); die(232, 92, m.next, .08, 46); } else die(195, 90, m.v, -.06, 64, true); tx(`Who takes the ${m.v}?`, 195, 152, 33); list.forEach((q, i) => { const X = i ? 287 : 104; med(X, 262, 176, me, creature(me, 70), q.hit ? `Catch ${q.hit}!` : q.home ? "Go home!" : q.out ? "Come out" : `Move ${m.v}`, { glow: picked < 0 ? q.hit || q.home : picked === i }); badge(X + 50, 218, i + 1, 17); }); tx(sent ? "Watch the TV" : m.next ? `Then you choose who takes the ${m.next}.` : "Tap one of them.", 195, 391, 20); },
    got() { tx(`Got you, ${name(m.who)}!`, 195, 100, 44); tx(`That ${B.one} goes back to the start.`, 195, 146, 21); med(195, 274, 190, m.who, (X, Y) => face(m.who, X, Y, 96), "Oh no!"); },
    hit() { tx(`${name(m.who)} caught you!`, 195, 100, 42); tx(`Your ${B.one} is back at the start.`, 195, 146, 21); med(195, 274, 190, me, (X, Y) => face(me, X, Y, 96), "Get even!"); },
    won() { tx("You win!", 195, 92, 52); tx("Your window is on the TV", 195, 142, 25); med(195, 274, 196, me, (X, Y) => face(me, X, Y, 100), my.n); },
    over() { tx(`${name(m.who)} wins!`, 195, 92, 42); const n = homeCount(G, me); tx(`You got ${n === 1 ? "one" : n ? "two" : "none"} home`, 195, 142, 25); med(195, 274, 190, m.who, (X, Y) => face(m.who, X, Y, 96), name(m.who)); },
    wait() {
      if (m.start || m.turn < 0) { tx("These two are yours", 195, 92, 36); med(104, 212, 170, me, creature(me, 68), "This one"); med(287, 212, 170, me, creature(me, 68), "And this"); tx("Get them round the window and into the middle.", 195, 352, 20); return; }
      med(195, 126, 150, m.turn, (X, Y) => face(m.turn, X, Y, 78), name(m.turn)); tx(m.turn === me ? "Off it goes!" : "is choosing a move", 195, 236, 25); counts(286);
    },
  };
  const deco = () => { for (const [n, X, Y, w, r] of DECO[k]) sp(bit(n), X, Y, w, r); };

  /* ---------- on this phone ---------- */
  const keys = m.step === "roll" ? [h("button", { type: "button", class: "mcf-key", "aria-label": "Roll the dice", onclick: () => send(0) })] : m.step === "pick" ? list.map((q, i) => h("button", { type: "button", class: "mcf-key", "aria-label": `${i + 1}. ${q.hit ? "Catch " + q.hit : q.home ? "Go home" : q.out ? "Come out" : "Move " + m.v}`, onclick: () => send(i) })) : []; el.append(...keys);
  function size() {
    const w = el.clientWidth, hh = el.clientHeight; if (!w || !hh) return; const d = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(hh * d); const side = w > hh * 1.05;
    if (side) { const bs = Math.min(hh / 340, w * .54 / W), bw = W * bs, rw = w - bw, s = Math.min(rw / 380, hh / 440); L = { d, w, hh, side, bs, by: (hh - 340 * bs) / 2, bw, s, ox: bw + (rw - W * s) / 2, oy: (hh - 440 * s) / 2 - 30 * s }; }
    else { const bs = w / W, rest = hh - 318 * bs, s = Math.min(bs * 1.12, rest / 440); L = { d, w, hh, side, bs, by: 0, bw: w, s, ox: (w - W * s) / 2, oy: 318 * bs + (rest - 440 * s) * .42 - 22 * s }; }
    const box = (b, X, Y, ww, h2) => Object.assign(b.style, { left: L.ox + X * s_() + "px", top: L.oy + Y * s_() + "px", width: ww * s_() + "px", height: h2 * s_() + "px" }), s_ = () => L.s; if (m.step === "roll") box(keys[0], 30, 60, 330, 320); else keys.forEach((b, i) => box(b, i ? 197 : 8, 168, 185, 206)); draw();
  }
  function draw() {
    if (!L) return; const t = (performance.now() - t0) / 1000, { d, w, hh, side, bs } = L; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, hh); x.imageSmoothingQuality = "high";
    const im = got(board); if (im) { const z = Math.max(w / (im.width * .26), hh / im.height); x.drawImage(im, 0, 0, w / z, hh / z, 0, 0, w, hh); } const g = side ? x.createLinearGradient(L.bw * .8, 0, w, 0) : x.createLinearGradient(0, 340 * bs, 0, hh); g.addColorStop(0, "rgba(14,8,18,.92)"); g.addColorStop(1, "rgba(14,8,18,.7)"); x.fillStyle = g; x.fillRect(0, 0, w, hh);
    const edge = (c) => { if (side) { const b = L.bw; x.moveTo(b - 14, -6); x.bezierCurveTo(b - 14, hh * .28, b + 10, hh * .3, b + 10, hh / 2); x.bezierCurveTo(b + 10, hh * .7, b - 14, hh * .72, b - 14, hh + 6); if (c) { x.lineTo(-6, hh + 6); x.lineTo(-6, -6); x.closePath(); } } else { const y = 306 * bs, q = 340 * bs; x.moveTo(-5, y); x.bezierCurveTo(w * .23, y, w * .28, q, w / 2, q); x.bezierCurveTo(w * .72, q, w * .77, y, w + 5, y); if (c) { x.lineTo(w + 5, -6); x.lineTo(-5, -6); x.closePath(); } } };
    x.save(); x.beginPath(); edge(true); x.clip(); if (side && im) { const s = bs * W / BW, X = -228 * s, hi = 720 * s; x.save(); x.translate(0, L.by); for (const [j, f] of [[-1, -1], [0, 1], [1, -1]]) { x.save(); x.translate(X, j * hi + (f < 0 ? hi : 0)); x.scale(1, f); x.drawImage(im, 0, 0, 1280 * s, hi); if (f < 0) { x.fillStyle = "rgba(14,8,18,.72)"; x.fillRect(0, 0, 1280 * s, hi); } x.restore(); } x.restore(); } x.translate(0, L.by); x.scale(bs, bs); window_({ got: .35, hit: .5 }[m.step] || 0);
    if (m.step === "got" || m.step === "hit") { const p = m.step === "got" ? m.who : me, a = k === "garden" ? "poppy" : k === "peacock" ? "feather" : k === "lamp" ? "bloom" : "flower", b = k === "garden" ? "sprig" : k === "peacock" ? "feather" : k === "lamp" ? "leaves" : "maple"; for (let j = 0; j < 8; j++) sp(bit(b), 195 + Math.cos(j * TAU / 8 + .3) * 118, 168 + Math.sin(j * TAU / 8 + .3) * 108, b === "feather" ? 52 : 92, j * TAU / 8 + (b === "feather" ? 1.87 : 1.3)); if (a !== "feather") sp(bit(a), 195, 166, 220); sp(piece(p), 195, 164, 100, .25); } x.restore();
    x.beginPath(); edge(false); for (const [lw, c] of [[11, "#1d120b"], [7, "#c08a30"], [2.5, "#ffe9a6"]]) { x.lineWidth = lw; x.strokeStyle = c; x.stroke(); }
    x.save(); x.translate(L.ox, L.oy); x.scale(L.s, L.s); if (!side) deco(); (PAGES[m.step] || PAGES.wait)(t); if (m.ms && !sent) { const u = Math.max(0, 1 - t * 1000 / m.ms); x.lineCap = "round"; for (const [lw, c, a] of [[9, "#1d120b", 1], [5, u < .3 ? "#ff6a4a" : "#ffe28a", u]]) if (a > 0) { x.beginPath(); x.moveTo(105, 424); x.lineTo(105 + 180 * a, 424); x.lineWidth = lw; x.strokeStyle = c; x.stroke(); } } x.restore();
  }
  const loop = (n) => { if (!el.isConnected) return stop(); raf = requestAnimationFrame(loop); if (n - last < (spin ? 30 : 66)) return; last = n; draw(); };
  const eye = new ResizeObserver(size); stop = () => { cancelAnimationFrame(raf); eye.disconnect(); stop = () => {}; };
  ctx.screen(el); eye.observe(el); size(); if (live) raf = requestAnimationFrame(loop); ({ roll: feel.buzz, pick: feel.buzz, got: feel.good, won: feel.good, hit: feel.bad, rolled: feel.tap })[m.step]?.();
  const need = [board, bit("m" + k), ...m.seats.flatMap((s, p) => [chip(s), piece(p)]), ...DECO[k].map((q) => bit(q[0])), ...(m.step === "got" || m.step === "hit" ? ["poppy", "sprig", "feather", "bloom", "leaves", "flower", "maple"].map(bit) : [])];
  void Promise.all([...new Set(need)].map(load).concat(document.fonts.load(`30px ${FACE}`))).then(() => el.isConnected && draw());
}
