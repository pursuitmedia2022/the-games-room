// Close Call's winner's film, "Name in Lights" (Kevin's pick 2026-12-26: "Just make the effect a bit better"; "music and fun... Doesnt need much of a premise"):
// the winner lights the fuses, the others are the fireworks, and the last and biggest one writes the winner's name across the tent.
// It is the whole theme song, "Light the Fuse" (tools/sounds/lightsfilm.py), so every scene lands on the words. It is drawn with the intro film's own tent and
// cannons (director's win, lib/ccfilm.js); the fireworks and the name are made here.
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/close-call/film.mjs ... win).
import { castOf } from "./film.js";
import { STAR_FILM, director } from "./ccfilm.js";

const W = 1600, H = 900, LEN = 24.7, SHOT = 11.9, SHOW = 12.35, HUSH = 17.35, BOOM = 19.6, WALTZ = 1.303; // WALTZ = one, two, three
const FACE = "Rye", GOLD = "#ffd97a";
/** best = the players who won. It is their name. */
export const lightsFilm = (best) => ({ label: "The winner's film", song: "nameinlights", length: LEN, video: "/brand/close-call/film/win.mp4", busy: BOOM + .9, load: STAR_FILM.load,
  make: async (ctx, players) => director(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), 0, (kit) => lights(kit, best.length || 1, !best.length)) });

const { sin, cos, abs, PI, floor, min, max, exp, hypot } = Math, TAU = PI * 2;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, easeOut = (t) => 1 - (1 - clamp(t)) ** 3, easeIn = (t) => clamp(t) ** 3;
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; };
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const INKS = ["255,70,84", "80,160,255", "80,255,130", "255,205,70", "190,110,255", "255,140,50", "255,100,190", "80,240,225"]; // the colours of the eight cannons

/** won = how many of the stars won. nameless: no names in it, for the slow TVs' copy. */
export function lights(K, won, nameless = false) {
  const { X, q, stars, soft, camera, shake, flash, tent, shade, chip, cannon, mouth, bang, dust, spark, fuse, streak, word, confetti } = K;
  won = min(won, stars.length - 1); const champs = [...stars.keys()].slice(0, won), rest = [...stars.keys()].slice(won), n = rest.length, SMALL = [1, 1, .8, .66, .56, .5, .45, .4][won];
  const names = champs.map((i) => stars[i].name || "You"), TOP = nameless ? "WE HAVE" : won === 1 ? names[0] : won === 2 ? names.join(" & ") : "THE", LOW = nameless ? "A WINNER!" : won === 1 ? (names[0] === "You" ? "WIN!" : "WINS!") : won === 2 ? "WIN!" : "WINNERS!";
  const glow = INKS.map(soft), white = soft("255,250,225"), gold = soft("255,196,80"), ink = (i) => (stars[i].n ?? i) % 8;
  const heroes = (x, y, d, { turn = 0, roll = 0, sy = 1, hop = null } = {}) => { const e = d * SMALL; X.save(); X.translate(x, y); if (turn) X.rotate(turn); champs.forEach((i, k) => { const u = (k - (won - 1) / 2) * e * 1.14, up = hop ? hop(k) : 0; shade(u, d * .55, e * 1.05, .3); chip(i, u, (d - e) / 2 - up, e, { turn: roll, sy }); }); X.restore(); };

  /* ---------- the cannons ---------- */
  const GAP = min(214, 1500 / n), KY = 840, SIZE = 1.02, XK = (k) => 800 + (k - (n - 1) / 2) * GAP - 20;
  const row = (T, fn) => rest.forEach((i, k) => { const o = fn(k); cannon(i, XK(k), KY, SIZE, { who: i, ...o }); if (o.fu !== undefined) fuse(XK(k), KY, SIZE * .9, o.fu, T); });
  const dusk = (a) => { if (a > 0) { X.fillStyle = `rgba(30,8,44,${a})`; X.fillRect(-W, -H, W * 3, H * 3); } };

  /* ---------- fireworks ---------- */
  const add = (fn) => { X.save(); X.globalCompositeOperation = "lighter"; fn(); X.restore(); };
  const dot = (img, x, y, r, a = 1) => { X.globalAlpha = clamp(a); X.drawImage(img, x - r, y - r, r * 2, r * 2); };
  /** Which way each spark goes, for five kinds: a ball, a ring round a ball, a star, a weeping willow and a heart. */
  function way(kind, i, m) {
    const a = i / m * TAU, r = noise(i + 7);
    if (kind === 1) return i % 3 ? [cos(a), sin(a) * .3 + cos(a) * .22, 1.12] : [cos(a * 3), sin(a * 3), .3 + r * .32];
    if (kind === 2) { const s = (a / TAU * 5) % 1, k = floor(a / TAU * 5), p = (j) => [cos(-PI / 2 + j * TAU / 10) * (j % 2 ? .44 : 1), sin(-PI / 2 + j * TAU / 10) * (j % 2 ? .44 : 1)], j = k * 2 + (s < .5 ? 0 : 1), f = s * 2 % 1, [x1, y1] = p(j), [x2, y2] = p(j + 1); return [lerp(x1, x2, f), lerp(y1, y2, f), 1.05]; }
    if (kind === 4) return [sin(a) ** 3, -(13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 16, 1];
    const z = 1 - 2 * ((i + .5) / m), R = Math.sqrt(1 - z * z), b = i * 2.39996; return [cos(b) * R, kind === 3 ? sin(b) * R * .8 - .3 : z, .82 + r * .3];
  }
  /** One firework, t seconds after it goes off. c = its colour, k = how big. */
  function firework(x, y, t, c, k = 1, kind = 0, seed = 0) {
    const long = kind === 3 ? 2.7 : 1.9; if (t < 0 || t > long) return; const m = kind === 3 ? 74 : 110, R = 300 * k, far = (v) => (1 - exp(-v * 3.4)), sag = (v) => (kind === 3 ? 105 : 46) * k * v * v, life = 1 - t / long, rgb = INKS[c];
    if (t < .5) { dot(white, x, y, 210 * k * (.6 + t * 2), 1 - t / .3); dot(glow[c], x, y, 620 * k, .8 * (1 - t / .5)); } dot(glow[c], x, y + 60, 560 * k, .3 * life);
    X.lineCap = "round"; for (let i = 0; i < m; i++) {
      const [dx, dy, v] = way(kind, i, m), at = (u) => [x + dx * v * R * far(u), y + dy * v * R * far(u) + sag(u)], tail = kind === 3 ? .5 : .2, on = clamp(life * 1.7) * (t > long * .5 ? .35 + .65 * abs(sin(t * 23 + i * 2.4)) : 1); if (on < .04) continue;
      const [x1, y1] = at(t), [x2, y2] = at(max(0, t - tail * .5)), [x3, y3] = at(max(0, t - tail)); X.globalAlpha = on; X.strokeStyle = `rgba(${rgb},.4)`; X.lineWidth = 7 * k; X.beginPath(); X.moveTo(x3, y3); X.lineTo(x2, y2); X.lineTo(x1, y1); X.stroke(); X.strokeStyle = `rgba(255,248,226,${.95 * clamp(1.25 - t / long)})`; X.lineWidth = 2.6 * k; X.beginPath(); X.moveTo(x2, y2); X.lineTo(x1, y1); X.stroke();
      if (i % 2 || t < .5) dot(i % 5 ? glow[c] : white, x1, y1, (11 + 6 * noise(i + seed)) * k, on);
      if (t > .75 && noise(i + floor(t * 16) * 3 + seed) > .9) dot(white, x1 + (noise(i + floor(t * 16)) - .5) * 50, y1 + (noise(i + 3 + floor(t * 16)) - .5) * 50, 17 * k, life * 1.6); // it crackles as it dies
    } X.globalAlpha = 1;
  }
  /** Smoke left hanging, lit by the last one. */
  const haze = (x, y, t, c) => { if (t < .15 || t > 3.4) return; for (let i = 0; i < 6; i++) { const r = 90 + noise(i) * 60 + t * 40; dot(glow[c], x + (noise(i + 2) - .5) * 280 + t * 16, y + (noise(i + 5) - .5) * 220 - t * 12, r, .13 * (1 - t / 3.4)); } X.globalAlpha = 1; };
  /** A rocket's tail of sparks, from x0, y0 to x, y. */
  const plume = (T, x0, y0, x, y, c, k = 1) => { for (let i = 0; i < 40; i++) { const v = i / 40, px = lerp(x, x0, v), py = lerp(y, y0, v); dot(i % 3 ? gold : glow[c], px + (noise(i + floor(T * 30)) - .5) * 34 * v * k, py + noise(i + 4 + floor(T * 30)) * 20 * v, (17 - 12 * v) * k, (1 - v) * .9); } dot(white, x, y, 34 * k, 1); X.globalAlpha = 1; };

  /* ---------- the name, made of light ---------- */
  const NAME = (() => {
    const w = 1600, h = 520, [mask, g] = sheet(w, h), [face, f] = sheet(w, h), lines = [[TOP, 168, 210, 1330], [LOW, 384, 172, 1000]];
    const write = (c, how) => lines.forEach(([t, y, size, wide]) => { c.save(); c.font = `${size}px ${FACE}`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; const k = min(1, wide / c.measureText(t).width); c.translate(w / 2, y); c.scale(k, k); how(c, t, size); c.restore(); });
    write(g, (c, t) => { c.fillStyle = "#fff"; c.fillText(t, 0, 0); }); const px = g.getImageData(0, 0, w, h).data, solid = (x, y) => x > 0 && y > 0 && x < w && y < h && px[(floor(y) * w + floor(x)) * 4 + 3] > 120;
    let area = 0; for (let i = 3; i < px.length; i += 64) if (px[i] > 120) area += 16; const step = Math.sqrt(max(2000, area) / 1050), dots = []; for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) { const i = dots.length, a = x + (noise(i) - .5) * step * .5, b = y + (noise(i + 9) - .5) * step * .5; if (solid(a, b)) dots.push([a, b, !solid(a, b + step * 1.7)]); }
    write(f, (c, t, size) => { c.strokeStyle = "#7a1420"; c.lineWidth = size * .15; c.strokeText(t, 0, size * .035); c.strokeStyle = "#ffb338"; c.lineWidth = size * .075; c.strokeText(t, 0, 0); const p = c.createLinearGradient(0, -size * .42, 0, size * .4); p.addColorStop(0, "#fffdf0"); p.addColorStop(.45, "#ffe89a"); p.addColorStop(.55, "#ffcb4a"); p.addColorStop(1, "#ff9a2a"); c.fillStyle = p; c.fillText(t, 0, 0); });
    const blur = (d, rgb) => { const [a, ag] = sheet(w / d, h / d); ag.drawImage(mask, 0, 0, w / d, h / d); ag.globalCompositeOperation = "source-in"; ag.fillStyle = rgb; ag.fillRect(0, 0, w, h); const [b, bg] = sheet(w / d, h / d); for (let i = 0; i < 9; i++) { bg.globalAlpha = 1 / (i + 1); bg.drawImage(a, [0, -1, 1, 0, 0, -1, 1, 1, -1][i], [0, 0, 0, -1, 1, -1, -1, 1, 1][i]); } return b; };
    const [shine, s] = sheet(w, h); return { w, h, dots, face, mask, near: blur(10, "#ffb03a"), wide: blur(40, "#ff6a2a"), shine, s };
  })();
  const NY = 40; // how far down the name starts
  /** t = seconds since the big bang. The sparks fly out, come back as letters, catch light from left to right, and rain gold. */
  function name(T, t) {
    const lit = ease((t - .95) / .75), sweep = lerp(60, 1560, lit), beat = .5 + .5 * cos((T - BOOM) / WALTZ * TAU * 3) ** 4 * .6;
    add(() => { if (lit > 0) { X.save(); X.beginPath(); X.rect(-200, -200, sweep + 200, 1300); X.clip(); X.imageSmoothingEnabled = true; X.globalAlpha = .75 * beat + .15; X.drawImage(NAME.wide, 0, NY, 1600, NAME.h); X.drawImage(NAME.wide, -60, NY - 30, 1720, NAME.h + 60); X.globalAlpha = .7 * beat + .2; X.drawImage(NAME.near, 0, NY, 1600, NAME.h); X.restore(); } });
    if (lit > 0) { X.save(); X.beginPath(); X.rect(0, 0, sweep, H); X.clip(); X.globalAlpha = 1; X.drawImage(NAME.face, 0, NY); X.restore();
      const g = NAME.s, at = ((t - 1.7) / 1.5 % 1) * 2200 - 300; if (t > 1.7) { g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, NAME.w, NAME.h); const p = g.createLinearGradient(at, 0, at + 260, 90); p.addColorStop(0, "rgba(255,255,255,0)"); p.addColorStop(.5, "rgba(255,255,255,.95)"); p.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = p; g.fillRect(0, 0, NAME.w, NAME.h); g.globalCompositeOperation = "destination-in"; g.drawImage(NAME.mask, 0, 0); X.drawImage(NAME.shine, 0, NY); } }
    add(() => {
      NAME.dots.forEach(([dx, dy, edge], i) => {
        const x1 = dx, y1 = dy + NY, a = noise(i) * TAU, v = 260 + noise(i + 3) * 620, out = 1 - exp(-t * 3.2), ox = 800 + cos(a) * v * out * 1.15, oy = 300 + sin(a) * v * out * .75 + 120 * t * t, go = ease((t - .38 - noise(i + 5) * .3) / .42), bend = sin(go * PI) * 90 * (noise(i + 8) - .5), pos = (u) => [lerp(ox, x1, u) + bend, lerp(oy, y1, u) - bend], [x, y] = pos(go), c = i % 8;
        if (go < 1) { const [px, py] = go > 0 ? pos(max(0, go - .14)) : [800 + cos(a) * v * (1 - exp(-max(0, t - .07) * 3.2)) * 1.15, 300 + sin(a) * v * (1 - exp(-max(0, t - .07) * 3.2)) * .75 + 120 * t * t]; X.globalAlpha = .85; X.strokeStyle = `rgba(${INKS[c]},.8)`; X.lineWidth = 4; X.beginPath(); X.moveTo(px, py); X.lineTo(x, y); X.stroke(); dot(i % 3 ? glow[c] : white, x, y, 13); return; }
        const on = dx < sweep, tw = max(0, sin(T * (4 + noise(i) * 6) + i * 1.7)) ** 5; if (!on) { dot(glow[c], x1, y1, 13, .9); dot(white, x1, y1, 6 + 5 * tw, 1); } else if (tw > .25 && i % 4 === 0) dot(white, x1, y1, 8 + tw * 15, tw);
        if (on && edge && i % 2 === 0) for (let j = 0; j < 2; j++) { const u = ((T * .75 + noise(i + j * 50)) % 1), born = t - u / .75; if (born < .95 + .75 * dx / 1600) continue; const fy = y1 + 30 * u + 330 * u * u, fx = x1 + sin(i + u * 5) * 12; X.globalAlpha = (1 - u) * .8; X.strokeStyle = u < .4 ? "rgba(255,236,170,.9)" : "rgba(255,150,50,.85)"; X.lineWidth = 3.2 * (1 - u * .5); X.beginPath(); X.moveTo(fx, fy - 10 - 34 * u); X.lineTo(fx, fy); X.stroke(); if (noise(i + floor(T * 20)) > .7) dot(white, fx, fy, 8 * (1 - u), 1 - u); } // the golden rain
      });
      if (lit > 0 && lit < 1) for (const y of [NY + 168, NY + 384]) { dot(white, sweep, y, 120, .9); dot(gold, sweep, y, 260, .7); for (let i = 0; i < 46; i++) { const u = (noise(i + y) + T * 3) % 1, a = PI + (noise(i + floor(T * 20)) - .5) * 2.6, v = 60 + noise(i + 6) * 240, sx = sweep + cos(a) * v * u, sy = y + (noise(i + 2) - .5) * 130 + sin(a) * v * u + 160 * u * u; X.globalAlpha = 1 - u; X.strokeStyle = i % 2 ? "#fff4c8" : "#ffb03a"; X.lineWidth = 4 * (1 - u); X.beginPath(); X.moveTo(sx - cos(a) * 26, sy - sin(a) * 26); X.lineTo(sx, sy); X.stroke(); } }
      X.globalAlpha = 1;
    });
  }

  /* ---------- 0: "Light the fuse! Light the fuse!" ---------- */
  const PASS = (k) => 2.25 + 1.75 * (XK(k) + 150) / 1700; // when the winner rolls by each cannon
  const burn = (T, k) => clamp((T - PASS(k)) / (SHOT - PASS(k)));
  function lightIt(T) {
    camera(800, 470, 1.05 - min(T, 2.2) * .02); tent(); const run = (T - 2.2) / 1.9; if (run < 0) { const e = 200; heroes(800, 470, e, { hop: (k) => abs(sin(T * 7.2 + k)) * 26, roll: sin(T * 3.6) * .1 }); if (T > .4) add(() => spark(800 + e * .62 * (won > 1 ? 1.5 : 1), 400 - abs(sin(T * 7.2)) * 26, T, .9)); }
    row(T, (k) => ({ up: lerp(-1.1, 0, spring((T - .05 - k * .05) / .3)), wob: sin(T * 5 + k) * .07, fu: burn(T, k), sq: T > PASS(k) ? .015 * abs(sin(T * 26 + k)) : 0 }));
    if (run >= 0) { const x = lerp(-150, 1760, run), y = 770 - abs(sin(T * 7.2)) * 40; add(() => plume(T, x - 330, y + 30, x - 90, y, 3, 1.4)); heroes(x, y, 190, { roll: won === 1 ? T * 8 : sin(T * 9) * .2 }); }
    word("Light the fuse!", 800, 130, 108, T, .46, { fill: GOLD, to: 2.15 }); word("Light the fuse!", 800, 130, 108, T, 2.3, { fill: GOLD });
  }
  /* ---------- 4.2: "Hold your hat" ---------- */
  function holdHat(T) { const u = T - 4.2, z = 2.1; camera(lerp(XK((n - 1) / 2) - 200, XK((n - 1) / 2) + 200, ease(u / 1.8)), 640, z); tent(); row(T, (k) => ({ up: .1 + abs(sin(T * 9 + k)) * .1, wob: sin(T * 17 + k * 2) * .14, sq: .025 * abs(sin(T * 26 + k)), fu: burn(T, k) })); }
  /* ---------- 6: "and mind your shoes": the lights go down ---------- */
  const DARK = (T) => .62 * ease((T - 7.3) / 1.2);
  function standBack(T) {
    const u = T - 6, p = ease((T - 7.4) / .5); camera(800, 480, 1.02); tent(); dusk(DARK(T)); heroes(800, lerp(500, 540, p), 200, { hop: (k) => (T < 7.4 ? abs(sin(T * 7.2 + k)) * 22 : 0), roll: sin(T * 5) * .08, sy: 1 - p * .12 }); row(T, (k) => ({ up: -1.25 * ease((u - .1 - k * .1) / .2), fu: burn(T, k) })); word("Stand back!", 800, 150, 112, T, 7.5, { fill: GOLD });
  }
  /* ---------- 9.2: "A little bit left, a little bit high" ---------- */
  function aim(T) {
    const l = spring((T - 9.55) / .4), h = spring((T - 10.95) / .35); camera(800, 480, 1.02); tent(); dusk(DARK(T)); heroes(800, 540, 200, { roll: T > 10.95 ? .12 : -.14 * l, sy: .92 });
    row(T, (k) => ({ up: lerp(-1.25, 0, ease((T - 9.2) / .25)), turn: T > 10.95 ? lerp(-.24, 0, h) : T > 9.55 ? -.24 * l : 0, wob: sin(T * 12 + k) * .05, fu: burn(T, k), sq: T > 11.4 ? .06 * abs(sin(T * 34 + k)) : 0 })); word("A little bit left", 800, 150, 92, T, 9.44, { to: 10.7 }); word("A little bit high", 800, 150, 92, T, 10.8);
  }
  function fire(T) {
    const t = T - SHOT; shake(t, 24); camera(800, 480, 1.02); tent(); dusk(.62); heroes(800, 540, 200, { sy: .85 }); rest.forEach((i, k) => { const v = t - k * .02, [mx, my] = mouth(XK(k), KY, SIZE, 0); if (v > 0) { const py = my - v * 3000; add(() => plume(T, mx, my, mx, py, ink(i), 2)); chip(i, mx, py, 90, { turn: v * 9 }); } cannon(i, XK(k), KY, SIZE, { sq: .16 * sin(clamp(v / .35) * PI) }); }); rest.forEach((i, k) => bang(...mouth(XK(k), KY, SIZE, 0), t - k * .02, 1, k * 5, 9)); flash(t);
  }
  /* ---------- 12.3: "Wave to your mother, as you go by": the fireworks ---------- */
  const SPOTS = [[330, 270], [1270, 250], [800, 215], [520, 390], [1100, 390], [230, 440], [1380, 430], [800, 380]], M = max(n, 7), EVERY = min(WALTZ / 2, 4.55 / M);
  const FIRES = Array.from({ length: M }, (_, k) => ({ t: SHOW + .2 + k * EVERY, x: SPOTS[k % 8][0], y: SPOTS[k % 8][1], who: k < n ? rest[k] : null, c: k < n ? ink(rest[k]) : (k * 3) % 8, kind: [0, 1, 3, 2, 0, 4, 1][k % 7] }));
  const WATCH = 732; // where the winner stands to look up
  function sky(T, fires, zoom) {
    camera(800, 450, zoom); tent(); dusk(.66); fires.forEach((f) => add(() => { const t = T - f.t; if (t > 0 && t < 1.4) { dot(glow[f.c], f.x, 860, 900, .34 * (1 - t / 1.4)); dot(glow[f.c], 800, 560, 1100, .16 * (1 - t / 1.4)); } haze(f.x, f.y, t, f.c); X.globalAlpha = 1; }));
    fires.forEach((f, k) => { const t = T - f.t; if (t < 0 && t > -.42) { const u = 1 + t / .42, x = lerp(lerp(800, f.x, .8), f.x, u), y = lerp(960, f.y, easeOut(u)); add(() => plume(T, lerp(800, f.x, .8), min(960, y + 260), x, y, f.c, 1.5)); if (f.who !== null) chip(f.who, x, y, 96, { turn: u * 9 }); } else if (t >= 0 && t < 3) { add(() => firework(f.x, f.y, t, f.c, 1.02, f.kind, k * 13)); if (f.who !== null) { const y = f.y + 40 * t + 90 * max(0, t - .5) ** 2 * 1.6; chip(f.who, f.x, y, 132 * spring(t / .22), { turn: sin(t * 5 + k) * .3 }); } } });
  }
  function show(T) {
    const last = FIRES.filter((f) => T >= f.t).pop(); X.save(); if (last) shake(T - last.t, 7); sky(T, FIRES, 1.02); heroes(800, WATCH, 210, { hop: (k) => abs(sin(T * 7.2 + k)) * 24, roll: sin(T * 2.4) * .12 }); X.restore(); word("Ooooh!", 340, 640, 84, T, SHOW + .35, { to: 14.6, turn: -.06 }); word("Aaaah!", 1260, 640, 84, T, SHOW + 1.7, { to: 16.6, turn: .06, fill: GOLD });
  }
  /* ---------- 17.4: hush. One little spark goes up ---------- */
  const climb = (T) => { const u = clamp((T - HUSH - .3) / 1.85); return [800 + sin(u * 11) * 46 * (1 - u), lerp(600, 300, ease(u)), u]; };
  function hush(T) {
    const t = T - HUSH, [x, y, u] = climb(T); X.save(); sky(T, FIRES, lerp(1.02, 1.1, ease(t / 2.2))); dusk(.2 * ease(t / .6)); add(() => { dot(gold, x, y, 170 + 130 * u, .5 + .1 * sin(T * 40)); plume(T, x - 20 * cos(u * 11), y + 150, x, y, 3, 1.1); }); spark(x, y, T, .7 + .5 * u); heroes(800, WATCH, 210, { roll: -.1 * sin(u * 11) * (1 - u), sy: 1 - .06 * ease(t) }); X.restore(); word("And now...", 800, 180, 92, T, HUSH + .25, { to: 18.6 });
  }
  /* ---------- 19.6: "Boom!" ---------- */
  const LATE = [0, 1, 2, 3, 4, 5].map((k) => ({ t: BOOM + 1.75 + k * WALTZ / 2, x: [170, 1430, 300, 1300, 150, 1450][k], y: [560, 540, 330, 340, 380, 520][k], who: null, c: [0, 1, 2, 6, 7, 4][k], kind: [0, 1, 0, 3, 1, 0][k] }));
  function boom(T) {
    const t = T - BOOM, inner = min(560, 710 - won * SMALL * 114); X.save(); shake(t, 34); camera(800, 450, 1 + .06 * (1 - ease(t / .5))); tent(); dusk(.7); add(() => { dot(gold, 800, 320, 1300, .6 * exp(-t * 2.2) + .16); if (t < .7) for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + noise(i) * .1, r0 = 1500 * easeOut(t / .5) * .5, r1 = 1500 * easeOut(t / .4); X.globalAlpha = 1 - t / .7; X.strokeStyle = `rgba(${INKS[i % 8]},.9)`; X.lineWidth = 12; X.lineCap = "round"; X.beginPath(); X.moveTo(800 + cos(a) * r0, 300 + sin(a) * r0); X.lineTo(800 + cos(a) * r1, 300 + sin(a) * r1); X.stroke(); } LATE.forEach((f, k) => { firework(f.x, f.y, T - f.t, f.c, .72, f.kind, k * 31); if (T > f.t) dot(glow[f.c], f.x, 850, 620, .3 * (1 - (T - f.t) / 1.4)); }); X.globalAlpha = 1; });
    name(T, t); heroes(800, WATCH + 18, 200, { hop: (k) => abs(sin(T * 7.2 + k)) * (t > .9 ? 34 : 0), roll: sin(T * 3.6) * .1, sy: t < .5 ? .86 : 1 });
    rest.forEach((i, k) => { const left = k < n / 2, j = left ? k : n - 1 - k, m = left ? Math.ceil(n / 2) : floor(n / 2), x = left ? lerp(120, inner, m > 1 ? j / (m - 1) : .5) : lerp(1480, 1600 - inner, m > 1 ? j / (m - 1) : .5), land = .9 + k * .09, v = t - land; if (v < -.35) return; const y = v < 0 ? lerp(-80, 780, (v + .35) / .35) : 780 - abs(sin(v * 7.2 + k * .6)) * 26 * clamp(v * 2); if (v < 0) streak(x, y - 300, x, y, 90, .5); shade(x, 850, 130, .3); chip(i, x, y, 128, { turn: v < 0 ? v * 14 : sin(v * 3.6 + k) * .14, sy: v >= 0 && v < .14 ? .78 : 1 }); dust(x, 846, v, .7); }); X.restore();
    flash(t, .28); confetti(t - 1.9);
  }

  const SCENES = [[0, lightIt], [4.2, holdHat], [6, standBack], [9.2, aim], [SHOT, fire], [SHOW, show], [HUSH, hush], [BOOM, boom]];
  return (T) => {
    X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; X.fillStyle = "#4a0d14"; X.fillRect(0, 0, W, H); X.save(); SCENES.findLast(([a]) => T >= a - 1e-6)?.[1](max(0, T)); X.restore();
    const out = clamp((T - LEN + .45) / .45); if (out) { X.fillStyle = `rgba(74,13,20,${out})`; X.fillRect(0, 0, W, H); }
  };
}
