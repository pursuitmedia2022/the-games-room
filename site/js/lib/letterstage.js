// TAKE ME TO YOUR LETTER, the main screen: the farm at night, the saucer that flies in and tips on its side to be the wheel, the message on its screen, and everybody's letterbox.
// Kevin 2026-12-28: the lights "constantly moving for flicking around... like an alien ship", "an alien ship flying in and then turning on its side to reveal the wheel", letterboxes
// "odd... all different", and no bottom of a post in sight. Everything sits on a page of 1600 x 900 in the middle; one canvas over the whole screen has the flying, the beams and the
// beam-up scenes (lib/letterscenes.js). The rules are in lib/letterrules.js, the game in games/table/take-me-to-your-letter.js, the looks in css/letter.css.
import { h, sleep, clock } from "./util.js";
import { play, soundSet } from "./fx.js";
import { playerChipCanvas } from "./chips.js";
import { ABC, CONS, VOWELS, POWERS, WEDGES, isLetter, isPower, money, rows } from "./letterrules.js";
import { getPics, pic, ship, empty, put, tipping, beam, chip, words, nextScene, cl, u, io, out, inn, lerp, back, rnd } from "./letterscenes.js";
import { ALIEN } from "../data/letterphrases.js";
import { paced } from "./pace.js";

const W = 1600, H = 900, WX = 400, WY = 342, WR = 258, STEP = Math.PI * 2 / WEDGES, { min, max, sin, cos, abs, floor, PI, random } = Math, TV = document.documentElement.classList.contains("tv");
/** The eight letterboxes: picture, how wide, where the head sits (across, down), the plate, and how much of the picture is post. */
const BOX = [["n1", 146, 0, 14, 4], ["n7", 136, 0, 6, 0], ["n3", 132, -22, 14, -6], ["n6", 146, 0, 12, 0], ["n5", 138, 0, 2, 0], ["n2", 136, 0, 18, 0], ["n4", 146, 0, 18, 0], ["n8", 164, 0, 18, 0]];
const ASPECT = { n1: 296 / 300, n2: 329 / 300, n3: 397 / 300, n4: 293 / 300, n5: 386 / 300, n6: 322 / 300, n7: 369 / 300, n8: 273 / 300 };
const COL = ["#2fa845", "#1788c2", "#7a3fd0", "#ec861a"];
export const letterSfx = soundSet({ tick: [["tick", 0, .9]], tock: [["tick", 0, 1.7], ["click", 0, .8]], arrive: "ly-arrive", beam: "ly-beam", moo: "ly-moo", spin: [["swipe", 0, 1]], tile: "tile", none: [["wrong", 0, .8]], found: [["ripple", 0, .7]], alarm: [["siren", 0, 1]], cash: "register", zap: [["m-kaboom", 0, .45]], freeze: "glass", swap: [["lc-swap", 0, .9]], crop: "harp", mind: [["lc-wild", 0, .8]], cow: "ly-moo", solved: "applause", win: "jackpot", wrong: "buzzer", chips: [["coins", 0, .8]], buzz: "bell", land: [["boing", 0, .6]], turn: [["dealt", 0, 1]] });
/** A canvas that takes every order and paints nothing. */
const NOTHING = new Proxy(() => {}, { get: () => NOTHING, set: () => true, apply: () => NOTHING });
/** The pictures, so the farm is there when the lobby closes. */
export const farmReady = () => { for (const n of ["rim", "hub", "pointer", "holo", "flag", "rail", "fence-post", ...BOX.map((b) => b[0])]) new Image().src = `/brand/letter/${n}.webp`; return Promise.race([Promise.all([getPics(), document.fonts?.load("30px Bungee"), document.fonts?.load("30px 'Permanent Marker'")]), sleep(9000)]); };

export function letterStage(ui, seats, { party = false, light = false, at: step = () => {} } = {}) {
  // light: this TV has given up in this game before, so nothing is painted on the big canvas (no saucer flying in, no beams, no scenes) and the lights hold still
  const cv = h("canvas", { class: "ly-cv", "aria-hidden": "true", hidden: light }), g = light ? NOTHING : cv.getContext("2d"), page = h("div", { class: "ly-page" }), sr = h("p", { class: "ly-sr", "aria-live": "polite" });
  const stage = h("div", { class: "ly", id: "ly" }, h("div", { class: "ly-bg" }), page, cv, sr); ui.body.replaceChildren(stage);

  /* ---------- the wheel ---------- */
  const disc = h("canvas", { class: "ly-disc", width: 800, height: 800 }), lit = h("canvas", { class: "ly-lit", width: 600, height: 600 }), lg = lit.getContext("2d"), ptr = h("img", { class: "ly-ptr", src: "/brand/letter/pointer.webp", alt: "" });
  const wheel = h("div", { class: "ly-wheel", "aria-hidden": "true" }, disc, h("img", { class: "ly-rim", src: "/brand/letter/rim.webp", alt: "" }), lit, h("img", { class: "ly-hub", src: "/brand/letter/hub.webp", alt: "" }), ptr);
  /* ---------- the message ---------- */
  const head = h("div", { class: "ly-head" }), msg = h("div", { class: "ly-msg" }), nth = h("b"), sign = h("div", { class: "ly-round" }, h("i", { class: "ly-ray" }), h("i", { class: "ly-ray" }), h("i", { class: "ly-lens" }), nth), holo = h("div", { class: "ly-holo" }, sign, head, msg), tray = h("div", { class: "ly-tray" }), big = h("div", { class: "ly-big" }), line = h("p", { class: "ly-line" }), acts = h("div", { class: "ly-acts" });
  const alien = h("div", { class: "ly-alien" }, h("img", { src: "/brand/letter/alien.webp", alt: "" }), line), stakes = h("div", { class: "ly-stakes" }), foot = h("div", { class: "ly-foot" }, h("i", { class: "ly-fence posts" }), h("i", { class: "ly-fence" }), h("i", { class: "ly-fence low" }));
  page.append(wheel, holo, tray, alien, acts, foot, big, stakes);

  /* ---------- the letterboxes ---------- */
  const n = seats.length, gap = min(236, 189 * 7 / max(1, n - 1)), chips = [];
  const S = seats.map((s, i) => {
    const [im, w, dx, dy, px] = BOX[i], hh = w * ASPECT[im], x = 800 + (i - (n - 1) / 2) * gap, src = `/brand/letter/${im}.webp`, img = (c, st) => h("img", { class: c, src, alt: "", style: { width: w + "px", ...st } });
    const face = h("div", { class: "ly-face", style: { left: dx + "px", top: `${dy - 20}px` } }), cash = h("b", { class: "ly-cash" }, "$0"), plus = h("div", { class: "ly-plus" }), name = h("b", { class: "ly-name" }, s.name);
    const L = s.name.length; name.style.fontSize = L > 8 ? max(11, 21 - (L - 8) * 1.35) + "px" : "";
    const up = h("div", { class: "ly-up" }, img("ly-post", { top: "24px" }), img("ly-post", { top: 0 }), img("ly-boxpic", { top: 0 }), face, h("div", { class: "ly-plate", style: { left: px + "px", top: hh - 101 + "px" } }, name, cash), h("img", { class: "ly-flag", src: "/brand/letter/flag.webp", alt: "", style: { left: w / 2 - 8 + "px" } }), h("img", { class: "ly-cowed", src: "/brand/letter/i4.webp", alt: "" }), h("img", { class: "ly-iced", src: "/brand/letter/i5.webp", alt: "" }), plus);
    const el = h("div", { class: "ly-seat", style: { left: x + "px", top: 888 - hh + "px" } }, up); foot.append(el);
    playerChipCanvas(s.p.color, s.p.icon, 360, 375, [-22, -33, 144, 150]).then((c) => { chips[i] = c; const d = document.createElement("canvas"); d.width = 180; d.height = 188; d.getContext("2d").drawImage(c, 0, 0, 180, 188); face.append(d); }).catch(() => {});
    return { el, face, cash, plus, x: x + dx, y: 888 - hh + dy - 20, top: 888 - hh, shown: 0, name: s.name };
  });

  /* ---------- the screen ---------- */
  let k = 1, ox = 0, oy = 0, d = 1, drop = 0, alive = true; // drop: how much further down the letterboxes stand on a screen taller than 16:9
  const size = () => {
    if (!alive) return; const l = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - l, hh = innerHeight; stage.style.left = l + "px"; stage.style.width = w + "px";
    k = min(w / W, hh / H); ox = (w - W * k) / 2; oy = (hh - H * k) * .45; drop = (hh - oy - H * k) / k + 20; /* 20: "Move the footer down a tiny bit... to make some extra room" (Kevin 2026-12-28) */ page.style.transform = `translate(${ox}px, ${oy}px) scale(${k})`; stage.style.setProperty("--drop", `${drop}px`); stage.style.setProperty("--side", `${ox / k + 20}px`);
    d = min(1.5, devicePixelRatio || 1, (TV ? 1280 : 1920) / w); if (light) cv.width = cv.height = 1; else { cv.width = Math.round(w * d); cv.height = Math.round(hh * d); } stage.classList.toggle("small", k < .62);
  };
  size(); window.addEventListener("resize", size);

  /* ---------- one clock for everything that moves ---------- */
  let T = 0, lastT = performance.now(), ang = 0, mode = 0, spinning = null, live = false, lastTick = 0, dirty = true; const flights = new Set();
  /** Something drawn on the big canvas for len seconds: draw(t). Resolves when it is over. */
  const fly = (len, draw, front) => new Promise((done) => { const f = { t: 0, len, draw, done, front }; flights.add(f); });
  const glow = document.createElement("canvas"); glow.width = glow.height = 64; { const q = glow.getContext("2d"), r = q.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "#fff"); r.addColorStop(.16, "rgba(255,255,255,.753)"); r.addColorStop(.4, "rgba(255,255,255,.22)"); r.addColorStop(1, "rgba(255,255,255,0)"); q.fillStyle = r; q.fillRect(0, 0, 64, 64); }
  const tinted = {}; const glowOf = (c) => (tinted[c] ||= (() => { const e = document.createElement("canvas"); e.width = e.height = 64; const q = e.getContext("2d"); q.drawImage(glow, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = c; q.fillRect(0, 0, 64, 64); q.globalCompositeOperation = "lighter"; q.globalAlpha = .75; q.drawImage(glow, 20, 20, 24, 24); return e; })());
  /** The 32 lights round the rim. mode 0 round and round, 1 fast, 2 the alarm, 3 a win, 4 holding their breath: only the ones by the clicker, beating. */
  function lights() {
    lg.clearRect(0, 0, 600, 600); lg.globalCompositeOperation = "lighter"; const R = 300 / 1.15 * .93;
    for (let i = 0; i < 32; i++) {
      const a = i * PI / 16; let v, c;
      if (mode === 2) { v = (floor(T * 7) + i) % 2 ? 1 : .06; c = i % 2 ? "#ff3524" : "#57ff6a"; } else if (mode === 3) { v = rnd(i + floor(T * 12) * 37) > .45 ? 1 : .1; c = ["#57ff6a", "#35d8ff", "#ff4fd8", "#ffd84a"][i % 4]; }
      else if (mode === 4) { const n = min(i, 32 - i); v = n < 6 ? (1 - n / 7) * (.55 + .45 * sin(T * 13)) + .1 : .07; c = "#ffd84a"; }
      else { const p = (((i / 32 * 3 - T * (mode === 1 ? 1.5 : .55)) % 1) + 1) % 1; v = .14 + .86 * (1 - p) ** 1.25; if (rnd(i + floor(T * 11) * 41) > .95) v = 1; c = mode === 1 && (i + floor(T * 6)) % 4 === 0 ? "#ff4fd8" : sin(i / 32 * PI * 4 + T * 2.2) > 0 ? "#35d8ff" : "#57ff6a"; }
      const z = 27 + 60 * v; lg.globalAlpha = .12 + .88 * v; lg.drawImage(glowOf(c), 300 + sin(a) * R - z / 2, 300 - cos(a) * R - z / 2, z, z);
    } lg.globalAlpha = 1; lg.globalCompositeOperation = "source-over";
  }
  // The clicker: every peg pushes it over until it slips off and springs back. Fast, it rattles; slow, you can watch it bend and wait for it (Kevin 2026-12-28: "make the clicker be more dramatic as it slows and does the last minute click or sit on the wedge").
  const HOLD = .34; let bend = 0, bv = 0; // HOLD: how far past the top a peg gets, in wedges, before the clicker slips off it
  function clicker(dt, was) {
    const ph = ((ang / STEP + .5) % 1 + 1) % 1, speed = abs(ang - was) / STEP / (dt || 1), w = floor(ang / STEP + .5 - HOLD), push = ph < HOLD ? Math.atan(ph * STEP * .83 / .12) : 0;
    if (w > lastTick && spinning) letterSfx(speed > 7 ? "tick" : "tock"); if (w !== lastTick) lastTick = w;
    if (speed > 11) { bend = .34 + random() * .22; bv = 0; return; }
    for (let i = 0; i < 4; i++) { bv += (-1100 * bend - 13 * bv) * dt / 4; bend += bv * dt / 4; if (bend < push) { bend = push; bv = 0; } }
  }
  let odd = 0;
  function frame() {
    if (!alive) return; if (!stage.isConnected) return stop(); requestAnimationFrame(frame);
    const now = performance.now(), dt = min(.1, (now - lastT) / 1000); lastT = now; if (clock.paused) return; T += dt;
    if (live) {
      const was = ang; if (spinning) { spinning.t += dt; const q = cl(spinning.t / spinning.len); ang = spinning.way ? spinning.way(spinning.t) : spinning.from + (spinning.to - spinning.from) * (1 - (1 - q) ** 3.2); if (q >= 1) { ang = spinning.to; const f = spinning.done; spinning = null; f(); } }
      clicker(dt, was);
      disc.style.transform = `rotate(${ang}rad)`; ptr.style.transform = `rotate(${-bend}rad)`; if (!TV || !(odd++ % (light ? 60 : paced() ? 1 : 2))) lights();
    }
    if (flights.size || dirty) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(k * d, 0, 0, k * d, ox * d, oy * d); dirty = flights.size > 0;
      for (const f of [...flights]) { f.t += dt; f.draw(min(f.t, f.len)); if (f.t >= f.len) { flights.delete(f); f.done(); } }
    }
  }
  requestAnimationFrame(frame);
  /** The field behind a scene, over the whole of any screen. */
  function field(z, x, y) { const w = cv.width / d / k, hh = cv.height / d / k, q = max(w / W, hh / H) * z, i = pic("field"); g.drawImage(i, 800 - 800 * q + x, 450 - 490 * q + y + 40 * (q - 1), W * q, H * q); }

  /* ---------- the wheel's face ---------- */
  let wedges = [];
  function paintWheel() {
    const q = disc.getContext("2d"), P = 320; q.setTransform(1.25, 0, 0, 1.25, 0, 0); q.clearRect(0, 0, 640, 640); q.translate(P, P); const best = max(...wedges.filter((v) => v > 0));
    wedges.forEach((v, i) => {
      const pw = isPower(v), bad = v === "abducted", top = v === best, a = (i - .5) * STEP - PI / 2, c = bad ? "#0c1216" : top ? "#f4b91c" : pw ? "#c21fae" : COL[i % 4];
      q.fillStyle = c; q.beginPath(); q.moveTo(0, 0); q.arc(0, 0, 316, a, a + STEP); q.fill(); const r = q.createRadialGradient(0, 0, 50, 0, 0, 316); r.addColorStop(0, "rgba(0,0,0,.5)"); r.addColorStop(.72, "rgba(0,0,0,0)"); r.addColorStop(1, "rgba(0,0,0,.32)"); q.fillStyle = r; q.fill();
      q.save(); q.rotate(i * STEP);
      if (pw) { const m = pic(POWERS[v].pic), z = 82 / max(m.width, m.height); q.shadowColor = "rgba(0,0,0,.7)"; q.shadowBlur = 6; q.drawImage(m, -m.width * z / 2, -228 - m.height * z / 2, m.width * z, m.height * z); }
      else { const t = bad ? "ABDUCTED" : String(v); q.translate(0, bad ? -200 : -206); q.rotate(-PI / 2); q.textAlign = "center"; q.textBaseline = "middle"; q.font = `800 ${bad ? 31 : t.length > 3 ? 47 : 54}px "Open Sans", sans-serif`; q.shadowColor = "rgba(0,0,0,.65)"; q.shadowBlur = 4; q.shadowOffsetY = 2; q.fillStyle = bad ? "#8dff5e" : top ? "#3a2200" : "#fff"; q.fillText(t, 0, 0); }
      q.restore();
    });
    for (let i = 0; i < WEDGES; i++) { q.save(); q.rotate((i - .5) * STEP); q.fillStyle = "#dfe8ec"; q.fillRect(-1.8, -318, 3.6, 318); q.fillStyle = "#f4fbff"; q.beginPath(); q.arc(0, -302, 7, 0, 7); q.fill(); q.fillStyle = "#6d7d86"; q.beginPath(); q.arc(1, -300, 3.6, 0, 7); q.fill(); q.restore(); }
  }

  /* ---------- the saucer comes and goes ---------- */
  const PATH = [[0, 1500, 70, 7, 0], [.6, 1180, 120, 16, .25], [1, 620, 90, 30, -.35], [1.4, 300, 190, 62, .3], [1.95, 1080, 300, 150, -.42], [2.6, 860, 250, 270, .1], [3.1, 800, 262, 300, 0], [3.5, 800, 268, 300, 0]];
  const along = (t, m) => { let i = 0; const N = PATH.length - 1, p = (j) => PATH[cl(j, 0, N)]; while (i < N - 1 && t > PATH[i + 1][0]) i++; const q = u(t, p(i)[0], p(i + 1)[0]), a = p(i - 1)[m], b = p(i)[m], c = p(i + 1)[m], e = p(i + 2)[m]; return .5 * (2 * b + (c - a) * q + (2 * a - 5 * b + 4 * c - e) * q * q + (3 * b - a - 3 * c + e) * q ** 3); };
  // The alien has one body: he is in the saucer or in the field, never both (Kevin 2026-12-28: "remove the one from the field until the alien has landed... have him beam down", and bigger)
  let AX = 742, AY = 584; const AW = 128, spot = () => { [AX, AY] = stage.classList.contains("small") ? [704, 606] : [742, 584]; }, stand = (g, x, y, s, r = 0) => put(g, pic("alien"), AW, x, y, s, r);
  /** In it flies (the long way round the first time), the alien beams down into the field, and it tips on its side. */
  async function arrive(first) {
    spot(); letterSfx("arrive"); const skip = light ? 3.6 : first ? 0 : 1.4, t0 = 4.5, len = 5.8 - skip, OUT = 3.2, DOWN = 4.15; setTimeout(() => letterSfx("arrive"), (t0 - .9 - skip) * 1000); setTimeout(() => alive && letterSfx("beam"), (OUT - .15 - skip) * 1000); let shown = false, landed = false;
    await fly(len, (s) => {
      const t = s + skip, mv = io(u(t, t0 + .1, t0 + 1)), tk = u(t, t0, t0 + .95), hang = sin(t * 3.1) * 7 * u(t, 2.7, 3.2) * (1 - mv), x = lerp(along(min(t, 3.5), 1), WX, mv), y = lerp(along(min(t, 3.5), 2) + hang, WY, mv), r = lerp(max(5, along(min(t, 3.5), 3)), WR, mv);
      const a = u(t, OUT - .25, OUT) * (1 - u(t, DOWN + .1, t0)), q = u(t, OUT, DOWN), B = [x, y + r * .05, r * .3, AX, AY + 62, 150]; if (t < t0) beam(g, ...B, t, a);
      if (q > .12 && !landed) stand(g, lerp(x, AX, q), lerp(y + 40, AY, io(q)), lerp(.35, 1, q), sin(t * 9) * .2 * (1 - q)); if (a > 0) beam(g, ...B, t, a, "90,255,120", true); if (q >= 1 && !landed) { landed = true; alien.classList.add("down"); letterSfx("land"); }
      if (q > 0 && q < .2) stand(g, x, y - r * .3 + q * r * 1.6, r / 300 * 1.3); // out of his seat and through the floor
      if (tk <= 0) (q > 0 ? empty : ship)(g, x, y, r, along(min(t, 3.5), 4), t); else if (tk < 1 || !shown) tipping(g, x, y, r, back(tk) > 1 ? 1 - (back(tk) - 1) * 1.6 : back(tk));
      if (tk >= 1 && !shown) { shown = true; live = true; ang = 0; mode = 1; wheel.classList.add("on"); spinning = { from: -PI * 6, to: 0, t: 0, len: 2.6, done: () => { mode = 0; } }; }
    });
  }
  /** And away: it tips back and shoots off, wheel and all. */
  async function leave() { if (!live) return; spot(); wheel.classList.remove("on"); live = false; letterSfx("arrive"); letterSfx("beam"); alien.classList.remove("down");
    await fly(2, (t) => { const a = inn(u(t, 1.2, 2)), x = lerp(WX, 1500, a), y = lerp(WY, -160, a), r = lerp(WR, 60, a), q = u(t, .45, 1.05), l = u(t, .3, .5) * (1 - u(t, 1, 1.15)), B = [x, y + r * .05, r * .3, AX, AY + 62, 120]; beam(g, ...B, t, l); if (q < 1) stand(g, lerp(AX, x, inn(q)), lerp(AY, y + 20, inn(q)), lerp(1, .3, inn(q)), q * 1.5); if (t < .45) tipping(g, x, y, r, 1 - t / .45); else (q < 1 ? empty : ship)(g, x, y, r, -.5 * a, t); }); }

  /* ---------- the message ---------- */
  let cells = [], text = "", shown = new Set(), tried = new Set(), typed = null;
  function paintMessage(t, hd) {
    text = t; head.textContent = hd; const R = rows(t), w = 46, gapX = 5, sp = 22, hh = R.length > 3 ? 43 : 56, step = hh + (R.length > 3 ? 6 : 8), top = 142 - R.length * step / 2; cells = []; msg.replaceChildren();
    R.forEach((r, j) => { let x = 380 - r.reduce((s, c) => s + (c.c === " " ? sp : isLetter(c.c) ? w + gapX : 18), -gapX) / 2; for (const c of r) { if (c.c === " ") { x += sp; continue; } const dot = !isLetter(c.c), e = h("div", { class: dot ? "ly-dot" : "ly-t", style: { left: x + "px", top: top + j * step + "px", width: (dot ? 13 : w) + "px", height: hh + "px", "--i": cells.length } }, dot ? "’" : ""); msg.append(e); if (!dot) cells.push({ e, c: c.c, i: c.i }); x += dot ? 18 : w + gapX; } });
  }
  const paintCells = () => { let b = 0; for (const c of cells) { const on = shown.has(c.c), i = on ? -1 : b++, ch = on ? c.c : typed ? typed[i] || "" : ""; if (c.e.textContent !== ch) c.e.textContent = ch; c.e.classList.toggle("y", on); c.e.classList.toggle("mine", !on && !!typed); c.e.classList.toggle("at", !on && !!typed && i === typed.length); } };
  /** Puts this letter up, one tile at a time. */
  async function reveal(c, fast) { const hit = cells.filter((x) => x.c === c); shown.add(c); for (const x of hit) { if (!alive) return; x.e.textContent = c; x.e.classList.add("y", "new"); letterSfx("tile"); setTimeout(() => x.e.classList.remove("new"), 900); await sleep(fast ? 90 : 330); } }
  const keys = ABC.map((c) => h("button", { type: "button", class: "ly-k" + (VOWELS.includes(c) ? " v" : ""), "data-c": c, tabindex: "-1" }, c)); tray.append(...keys);
  const paintTray = () => keys.forEach((b) => { const c = b.dataset.c; b.classList.toggle("off", tried.has(c)); });

  /* ---------- words and money ---------- */
  let bigT = 0;
  function shout(t, sub = "", ms = 1900, c = "") { clearTimeout(bigT); big.className = "ly-big"; void big.offsetWidth; big.replaceChildren(h("b", {}, t), sub ? h("span", {}, sub) : ""); big.className = "ly-big on " + c; sr.textContent = `${t} ${sub}`; bigT = setTimeout(() => big.classList.remove("on"), ms); }
  const decks = {};
  function quip(key, v = {}) { if (!decks[key]?.length) decks[key] = [...ALIEN[key]].sort(() => random() - .5); say(decks[key].pop().replace(/\{(\w)\}/g, (_, x) => (x === "n" && v.n === "You" ? "You" : v[x] ?? "")).replace(/^You is\b/, "You are").replace(/\bYou (speaks|gets|has)\b/, (_, x) => "You " + { speaks: "speak", gets: "get", has: "have" }[x])); }
  function say(t) { line.textContent = t ? `“${t}”` : ""; alien.classList.remove("pop"); void alien.offsetWidth; alien.classList.toggle("pop", !!t); }
  function setMoney(i, to, note = true) {
    const s = S[i], from = s.shown; if (to === from) return; s.shown = to; const t0 = performance.now(), ms = 700, run = () => { if (!alive) return; const q = cl((performance.now() - t0) / ms); s.cash.textContent = money(lerp(from, to, out(q))); if (q < 1 && s.shown === to) requestAnimationFrame(run); }; run();
    if (note) { s.plus.textContent = (to > from ? "+" : "−") + money(abs(to - from)); s.plus.className = "ly-plus"; void s.plus.offsetWidth; s.plus.className = "ly-plus go" + (to < from ? " bad" : ""); }
  }
  /** Notes flying from one place to another. */
  const cashFly = (x0, y0, x1, y1, m = 9) => fly(1.1, (t) => { for (let i = 0; i < m; i++) { const q = io(u(t, i * .05, .62 + i * .05)); if (q <= 0 || q >= 1) continue; const x = lerp(x0, x1, q) + sin(i * 2.4) * 40 * sin(q * PI), y = lerp(y0, y1, q) - 90 * sin(q * PI); g.save(); g.translate(x, y); g.rotate(i * 1.7 + t * 5); g.fillStyle = "#d9ffcf"; g.fillRect(-28, -15, 56, 30); g.fillStyle = "#3a9a44"; g.fillRect(-25, -12, 50, 24); g.fillStyle = "#d9ffcf"; g.font = "800 19px 'Open Sans', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", 0, 1); g.restore(); } });
  const at = (i) => [S[i].x, S[i].y + 30 + drop];

  /* ---------- the powers and the beam ---------- */
  const lift = (i) => S[i].el.classList.add("gone"), dropIn = (i) => { S[i].el.classList.remove("gone"); S[i].el.classList.remove("back"); void S[i].el.offsetWidth; S[i].el.classList.add("back"); letterSfx("land"); };
  /** Up they go, off to a scene in the field, and home again with a bump. With a cow, she goes instead. */
  async function abduct(i, cow, scene = nextScene(cow)) {
    step("abducted"); mode = 2; letterSfx("alarm"); shout(cow ? "Super Cow!" : "Abducted!", cow ? `She’s going instead of ${S[i].name === "You" ? "you" : S[i].name}` : "", 1700, "alien");
    if (!cow) { letterSfx("beam"); const [x, y] = at(i); setTimeout(() => lift(i), 60); await fly(1.45, (t) => { const q = inn(u(t, .35, 1.35)), a = u(t, 0, .2) * (1 - u(t, 1.3, 1.45)); beam(g, WX, WY, 24, x, y + 40, 78, t, a); chip(g, chips[i], 66, lerp(x, WX, q) + sin(t * 40) * 2, lerp(y, WY, q), lerp(1.05, .15, q), q * 5); }); } else await sleep(1500);
    if (!alive) return; await play1(scene, i); if (!alive) return; mode = 0; if (!cow) dropIn(i); await sleep(500);
  }
  /** One of the scenes, over the whole screen. */
  async function play1(sc, i) {
    const stops = [], later = (s, f) => stops.push(setTimeout(f, s * 1000)); if (!light) stage.classList.add("scene"); sr.textContent = sc.say[1];
    for (const [s, id] of sc.cues) later(s, () => stops.push(play(id))); if (sc.say[0]) later(sc.voice, () => stops.push(play(sc.say[0]))); if (sc.say[2]) later(sc.voice2, () => stops.push(play(sc.say[2])));
    let jolt = 0; const [z, x, y] = sc.view; await fly(sc.len, (t) => { const j = jolt; field(z + t * .006, x + sin(t * 70) * j, y + cos(t * 63) * j); g.save(); jolt = sc.draw(g, t, chips[i], sc.say) || 0; g.restore(); const e = 1 - u(t, 0, .18) + u(t, sc.len - .18, sc.len); if (e > 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = e; g.fillStyle = "#c9ffd2"; g.fillRect(0, 0, cv.width, cv.height); g.restore(); } });
    stage.classList.remove("scene"); dirty = true;
  }
  async function zap(list) {
    letterSfx("zap"); const spots = list.map((c) => { const b = keys[ABC.indexOf(c)]; return [798 + 27 + (ABC.indexOf(c) % 13) * 55, 406 + 24 + floor(ABC.indexOf(c) / 13) * 55, b]; });
    await fly(1.2, (t) => spots.forEach(([x, y, b], j) => { const s = u(t, j * .16, j * .16 + .3), e = u(t, j * .16 + .2, j * .16 + .7); g.save(); g.globalCompositeOperation = "lighter"; if (s > 0 && s < 1) for (const [w, a] of [[12, .35], [4, 1]]) { g.strokeStyle = `rgba(255,90,60,${a})`; g.lineWidth = w; g.beginPath(); g.moveTo(WX, WY); g.lineTo(x, y); g.stroke(); } if (e > 0 && e < 1) { b.classList.add("off", "burnt"); const r = 20 + 60 * out(e), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,255,220,${1 - e})`); q.addColorStop(.4, `rgba(255,140,40,${.8 * (1 - e)})`); q.addColorStop(1, "rgba(255,60,20,0)"); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } g.restore(); }));
  }
  /** A ray from the saucer to somebody's letterbox. */
  const ray = (i, c = "90,255,120", len = 1.1) => { const [x, y] = at(i); return fly(len, (t) => beam(g, WX, WY, 24, x, y + 50, 84, t, u(t, 0, .2) * (1 - u(t, len - .25, len)), c)); };

  /* ---------- the player on this screen ---------- */
  let asking = null;
  /** What the player on this screen does: { spin, vowel, solve } moves, a letter, a person, or the whole message. Resolves with the answer, or null when it is taken back. */
  function ask(q) {
    asking?.(null); return new Promise((done) => {
      const end = (v) => { if (asking !== end) return; asking = null; window.removeEventListener("keydown", key, true); acts.replaceChildren(); stage.classList.remove("pick", "solving"); wheel.classList.remove("grab"); wheel.onpointerdown = null; keys.forEach((b) => { b.classList.remove("can"); b.onclick = null; b.tabIndex = -1; }); if (typed) { typed = null; paintCells(); } S.forEach((s) => { s.el.classList.remove("can"); s.el.onclick = null; }); done(v); };
      asking = end; const btn = (label, v, c = "", el = h("button", { type: "button", class: "ly-btn " + c, onclick: () => end(v) }, label)) => el, first = (e) => setTimeout(() => e?.focus({ preventScroll: true }), 30); let key = () => {};
      if (q.kind === "act") {
        const b = [q.can.spin && btn("Spin", { a: "spin", p: .5 }, "go"), q.can.vowel && btn("Buy a vowel, $250", { a: "vowel" }), q.can.solve && btn("Solve it", { a: "solve" })].filter(Boolean); acts.replaceChildren(...b); first(b[0]);
        if (q.can.spin) { wheel.classList.add("grab"); wheel.onpointerdown = (e) => { const x = e.clientX, y = e.clientY, t = performance.now(); wheel.setPointerCapture?.(e.pointerId); wheel.onpointerup = (f) => { wheel.onpointerup = null; const v = Math.hypot(f.clientX - x, f.clientY - y) / max(16, performance.now() - t); end({ a: "spin", p: cl(v / 2.4) }); }; }; }
      } else if (q.kind === "letter") {
        stage.classList.add("pick"); const ok = keys.filter((b) => (q.vowel ? VOWELS : CONS).includes(b.dataset.c) && !tried.has(b.dataset.c)); ok.forEach((b) => { b.classList.add("can"); b.tabIndex = 0; b.onclick = () => end(b.dataset.c); }); first(ok[0]);
        key = (e) => { const c = e.key.toUpperCase(); if (ok.some((b) => b.dataset.c === c)) { e.preventDefault(); end(c); } };
      } else if (q.kind === "who") {
        acts.replaceChildren(...q.list.map((i) => btn(S[i].name, i)), ...(q.keep ? [btn(q.keep, -1)] : [])); first(acts.firstChild); q.list.forEach((i) => { S[i].el.classList.add("can"); S[i].el.onclick = () => end(i); });
      } else if (q.kind === "solve") {
        stage.classList.add("pick", "solving"); typed = ""; const N = cells.filter((c) => !shown.has(c.c)).length, full = () => typed.length >= N, fin = () => full() && end(typed);
        const go = h("button", { type: "button", class: "ly-btn go wait", onclick: fin }, "That’s it!"), paint = () => { paintCells(); go.classList.toggle("wait", !full()); }, put = (c) => { if (!full()) { typed += c; letterSfx("tile"); paint(); } }, del = () => { typed = typed.slice(0, -1); paint(); };
        acts.replaceChildren(go, h("button", { type: "button", class: "ly-btn", onclick: del }, "Rub out")); keys.forEach((b) => { b.classList.add("can"); b.tabIndex = 0; b.onclick = () => { put(b.dataset.c); if (full()) first(go); }; }); first(keys[0]); paint();
        key = (e) => { if (/^[a-z]$/i.test(e.key)) { e.preventDefault(); put(e.key.toUpperCase()); } else if (e.key === "Backspace") { e.preventDefault(); e.stopPropagation(); del(); } else if (e.key === "Enter" && full()) { e.preventDefault(); fin(); } };
      }
      window.addEventListener("keydown", key, true);
    });
  }

  const stop = () => { alive = false; asking?.(null); for (const f of flights) f.done(); flights.clear(); window.removeEventListener("resize", size); };
  return {
    ready: Promise.race([document.fonts?.ready, sleep(1200)]) /* never wait on the fonts alone: on Kevin's Sony TV they never say they are ready, which left an empty field (2026-12-28) */, stop, ask, take: () => asking?.(null), say, quip, shout, setMoney, at, cashFly, ray, zap, abduct, scene: play1, dropIn, fly, get alive() { return alive; }, get angle() { return ang; }, get text() { return text; },
    hear: letterSfx, lights: (m) => { mode = m; },
    /** A new round: the old saucer leaves, a new one arrives with other wedges, and a message comes up. */
    async round(w, t, hd, r, rounds) {
      stage.classList.remove("ready"); tray.classList.remove("on"); holo.classList.remove("on"); acts.replaceChildren(); say(""); await leave(); if (!alive) return; wedges = w; paintWheel(); shown = new Set(); tried = new Set(); typed = null; paintTray(); paintMessage(t, hd); nth.textContent = `Round ${r} of ${rounds}`;
      stage.classList.add("ready"); foot.classList.add("on"); if (r === 1) await sleep(300); step("saucer " + r); await arrive(r === 1); if (!alive) return; step("round " + r); holo.classList.add("on"); letterSfx("turn"); await sleep(650); tray.classList.add("on"); await sleep(350);
    },
    turn(i) { S.forEach((s, j) => s.el.classList.toggle("on", j === i)); if (i >= 0) letterSfx("turn"); },
    cow(i, on) { S[i].el.classList.toggle("cowed", !!on); }, ice(i, on) { S[i].el.classList.toggle("icy", !!on); }, mind(i, on) { S[i].el.classList.toggle("minded", !!on); },
    /** Round it goes and stops on wedge i. p, 0 to 1, is how hard it was flicked. */
    spin(i, p = .5) {
      mode = 1; letterSfx("spin"); wheel.classList.remove("tense"); const from = ang, main = 4.3 + p * 1.3, best = max(...wedges.filter((v) => v > 0)), hot = (v) => v === "abducted" || v === best, next = wedges[(i + WEDGES - 1) % WEDGES];
      // how it ends. over: the last peg leans on the clicker, waits, and clicks through. back: it climbs the next peg, can't make it, and rolls back. rest: it just runs out of puff.
      const end = hot(wedges[i]) ? "over" : hot(next) ? "back" : ["over", "back", "rest"][floor(random() * 3)], [stop, wait, move, sits] = { over: [HOLD - .015, .6, .5, .5 + random() * .16], back: [1 + HOLD - .05, .35, .6, .7 + random() * .16], rest: [.45 + random() * .35, .3, 0, 0] }[end];
      let a = from + (3 + Math.round(p * 3)) * PI * 2; const edge = (-i - .5) * STEP; a += ((edge + stop * STEP - a) % (PI * 2) + PI * 2) % (PI * 2); const to = move ? a + (sits - stop) * STEP : a;
      const way = (t) => { if (t < main) { const v = from + (a - from) * (1 - (1 - t / main) ** 3.5); if (a - v < 1.6 * STEP && mode === 1) { mode = 4; wheel.classList.add("tense"); } return v; } if (t < main + wait) return a + (end === "rest" ? 0 : sin(t * 38) * .006 * STEP); const q = move ? cl((t - main - wait) / move) : 1; return lerp(a, to, end === "over" ? out(q) : io(q)); };
      return new Promise((done) => { spinning = { from, to, t: 0, len: main + wait + move, way, done: () => { mode = 0; setTimeout(() => wheel.classList.remove("tense"), 350); done(); } }; });
    },
    wedge(i, v) { wedges[i] = v; paintWheel(); },
    tryLetter(c) { tried.add(c); paintTray(); }, reveal, stakes(t) { stakes.textContent = t; stakes.classList.toggle("on", !!t); },
    /** The whole message goes up at once, and the saucer celebrates. */
    async solved(good) { for (const c of cells) if (!shown.has(c.c)) { c.e.textContent = c.c; c.e.classList.add("y", "new"); if (alive) await sleep(45); } shown = new Set([...text].filter(isLetter)); holo.classList.toggle("won", good); if (good) { mode = 3; letterSfx("solved"); letterSfx("win"); } await sleep(good ? 2600 : 1800); holo.classList.remove("won"); mode = 0; },
    guess(t) { typed = t; paintCells(); }, clear() { typed = null; paintCells(); },
  };
}
