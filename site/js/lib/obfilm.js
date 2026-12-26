// Odd One Overboard's intro film, "The cheapest balloon tour" (Kevin 2026-12-25 picked the premise and said "Lets make the video funny...").
// Bargain Barry sells nine-dollar balloon trips, the fuel runs out, he leaves with the only parachute, and the highest balloon gets its nine dollars back.
// It stars the chips of whoever is playing. lib/film.js plays it. The voices, the effects and the shanty are one soundtrack (tools/sounds/overboardfilm.py).
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/odd-one-out/film.mjs).
import { castOf } from "./film.js";
import { splash, foam, wake } from "./overboard.js";

const W = 1600, H = 900, S = 20.9; // S: when the shanty starts. Everything after it lands on the word being sung.
const TICKET = 5.1, FUEL = 12.9, STOP = 17.5, HOP = S - 0.45;
const FACE = '"Josefin Sans"', BODY = '"Open Sans"';
const DIR = "/brand/overboard/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.replace("film/", "")] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });
const FILES = [...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `b${i}`), "shark", "fin", "crate", "sign", "sea", "cloud-a", "cloud-b", "cloud-c", ...["barry", "barrybald", "barrycap", "chute"].map((n) => `film/${n}`)];

export const TOUR_FILM = {
  label: "The cheapest balloon tour intro film", song: "cheapesttour", length: S + 25.4, video: DIR + "film/intro.mp4", busy: S + 17.9,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...FILES.map(pic), Promise.all([`700 60px ${FACE}`, `700 40px ${BODY}`, `800 40px ${BODY}`].map((f) => document.fonts?.load(f))).catch(() => null)])
    .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; })),
  make: async (ctx, players) => director(ctx, await castOf(players), Math.floor(Math.random() * Math.min(8, players.length))),
};

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const { sin, cos, abs, PI, exp } = Math;

/** win: the winner's film (lib/obwin.js) is given the sky, the balloons and the sharks below, and returns its own draw(T). */
export function director(X, stars, winner, win = null) {
  const q = X.canvas.width / W;
  stars.forEach((s) => { s.n = +s.color.slice(3) - 1; });
  const rest = [...stars.keys()].filter((i) => i !== winner); // everybody but the winner
  const line = [...rest.slice(0, 3), winner, ...rest.slice(3)]; // left to right
  const reader = rest[0], low = rest[1]; // who reads the ticket, and who ends up in the water
  const put = (img, ...a) => X.drawImage(img, ...a);

  /* ---------- pictures made once ---------- */
  const tape = (g, x, y, k = 1) => { for (const a of [0.42, -1.01]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = "rgba(60,40,30,.25)"; g.fillRect(-48 * k, -11 * k, 98 * k, 27 * k); g.fillStyle = "#d9dde1"; g.fillRect(-49 * k, -14 * k, 98 * k, 27 * k); g.fillStyle = "rgba(255,255,255,.45)"; g.fillRect(-49 * k, -14 * k, 98 * k, 8 * k); g.restore(); } };
  const old = (() => { // Barry's own balloon: faded, and mostly tape
    const [c, g] = sheet(520, 900); g.drawImage(PICS.b3, 0, 0); g.globalCompositeOperation = "color"; g.fillStyle = "#8b8375"; g.fillRect(0, 0, 520, 590); g.globalCompositeOperation = "destination-in"; g.drawImage(PICS.b3, 0, 0);
    g.globalCompositeOperation = "source-atop"; tape(g, 190, 150, 1.1); tape(g, 345, 260, 1.2); tape(g, 150, 330); tape(g, 270, 420, 0.9); return c;
  })();
  const finPic = (() => { const f = PICS.fin, [c, g] = sheet(f.width, f.height), m = g.createLinearGradient(0, 0, 0, f.height); g.drawImage(f, 0, 0); m.addColorStop(0.72, "#000"); m.addColorStop(0.92, "transparent"); g.globalCompositeOperation = "destination-in"; g.fillStyle = m; g.fillRect(0, 0, f.width, f.height); return c; })();
  const boxes = {}; // the crates, by what is written on them
  const box = (text) => (boxes[text] ||= (() => { const [c, g] = sheet(560, 448); g.drawImage(PICS.crate, 0, 0, 560, 448); let z = 66; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#3a2210"; do g.font = `800 ${z}px ${BODY}`; while (g.measureText(text).width > 370 && (z -= 2) > 30); g.fillText(text, 280, 310); return c; })());
  const ticket = (() => {
    const [c, g] = sheet(1680, 1160); g.scale(2, 2); const p = g.createLinearGradient(0, 0, 840, 580); p.addColorStop(0, "#fff6df"); p.addColorStop(1, "#f5e2b8"); g.fillStyle = p; g.beginPath(); g.roundRect(0, 0, 840, 580, 10); g.fill(); g.textBaseline = "alphabetic";
    const t = (s, x, y, font, fill, gap = "0px") => { g.font = font; g.fillStyle = fill; g.letterSpacing = gap; g.fillText(s, x, y); };
    t("SUNSET BALLOON TOUR", 56, 118, `700 55px ${FACE}`, "#8f1d1d", "1px"); t("ONE WAY   ·   $9   ·   NO REFUNDS", 58, 172, `700 31px ${FACE}`, "#5a3a22", "2px");
    g.strokeStyle = "#b99a6a"; g.lineWidth = 3; g.setLineDash([12, 9]); g.beginPath(); g.moveTo(56, 206); g.lineTo(784, 206); g.stroke();
    t("The small print", 58, 250, `700 24px ${BODY}`, "#7a5a3a"); ["Fuel: extra.", "Landing: extra.", "Sharks: free."].forEach((s, i) => t(s, 58, 312 + i * 62, `700 38px ${BODY}`, "#3a2210"));
    g.fillStyle = "#ffe07a"; g.fillRect(48, 454, 700, 58); t("Highest balloon gets their $9 back.", 58, 498, `700 38px ${BODY}`, "#3a2210"); return c;
  })();

  /* ---------- the props ---------- */
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < 0.45) { const k = much * (1 - t / 0.45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  /** Sky, clouds and sea. sea = where the water starts, by = how far the clouds have slid. */
  function world(sea, clouds, by = 0, T = 0) {
    const g = X.createLinearGradient(0, 0, 0, Math.max(60, sea)); g.addColorStop(0, "#1d62bd"); g.addColorStop(0.4, "#4f97de"); g.addColorStop(0.7, "#a4cdf0"); g.addColorStop(0.96, "#ffe0c0"); g.addColorStop(1, "#ffd3a6"); X.fillStyle = g; X.fillRect(-300, -300, W + 600, sea + 330);
    if (sea < H + 300) { X.save(); X.translate(248, sea); X.scale(1.65, 1); const r = X.createRadialGradient(0, 0, 10, 0, 0, 460); r.addColorStop(0.03, "rgba(255,250,225,.98)"); r.addColorStop(0.16, "rgba(255,232,180,.75)"); r.addColorStop(0.5, "rgba(255,206,160,.32)"); r.addColorStop(1, "rgba(255,206,160,0)"); X.fillStyle = r; X.fillRect(-460, -460, 920, 460); X.restore(); }
    for (const [k, x, y, w, near = 1] of clouds) { const i = PICS["cloud-" + k]; put(i, x + by * near, y, w, w * i.height / i.width); }
    if (sea < H + 20) put(PICS.sea, -60 + sin(T * 0.8) * 9, sea - 6 + sin(T * 1.3) * 1.5, W + 120, Math.max(345, H + 130 - sea));
  }
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => put(stars[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5), o);
  /** Barry, the same way ("barry" or "barrybald"). */
  const barry = (x, y, d, o, n = "barry") => at(x, y, () => { const k = d * 0.93 / 470; put(PICS[n], -600 * k, -850 * k, 1200 * k, 1372 * k); }, o);
  /** A balloon with somebody in the basket. x, y = the middle of its bottom edge, h = how tall. who: a player, "barry" or null. look = how far the head tips. */
  function balloon(n, x, y, h, who, { turn = 0, look = 0, taped = false, hop = 0, dx = 0 } = {}) {
    const w = h * 0.57778, d = h * 0.225; at(x, y - h * 0.45, () => {
      X.translate(0, h * 0.45); put(n === "old" ? old : PICS["b" + n], -w / 2, -h, w, h); if (taped) at(-w * 0.08, -h * 0.74, () => tape(X, 0, 0, h / 560));
      if (who === null) return; X.save(); X.beginPath(); X.rect(-h, -h * 2, h * 2, h * 2 - h * 0.121); X.clip();
      if (who === "barry") barry(dx, -h * 0.2 - hop, d * 1.05, { turn: look }); else chip(who, dx, -h * 0.2155 - hop, d, { turn: look }); X.restore();
    }, { turn });
  }
  const fly = (i, x, y, h, o) => balloon(stars[i].n, x, y, h, i, o);
  const crate = (text, x, y, w, turn = 0) => at(x, y, () => put(box(text), -w / 2, -w * 0.5, w, w * 0.8), { turn });
  /** A fin cutting through the water; dir 1 = heading right. */
  function fin(x, y, s, dir, T, seed = 1) { wake(X, x - dir * 20 * s, y, dir * 210 * s, seed, T); at(x, y + sin(T * 3 + seed) * 3, () => put(finPic, -46 * s, -72 * s, 92 * s, 92 * s * finPic.height / finPic.width), { sx: dir }); foam(X, x, y, 52 * s, s * 0.8, seed, 0.8); }
  /** Barry under his parachute. x, y = the middle of the chip. open: 0 to 1. */
  function chute(x, y, d, open, turn = 0, holed = false) {
    at(x, y, () => { if (open > 0) { const w = d * 2.75, hh = w * 1.111; at(0, 0, () => { put(PICS.chute, -w / 2, -hh * 1.02, w, hh); if (holed) { X.fillStyle = "#2f7dd0"; X.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, r = w * (0.085 + noise(i) * 0.04); X.lineTo(w * 0.03 + cos(a) * r * 1.15, -hh * 0.83 + sin(a) * r * 0.8); } X.fill(); } }, { sx: lerp(0.15, 1, open), sy: lerp(0.6, 1, clamp(open)) }); } barry(0, 0, d); }, { turn });
  }
  /** The shark, jumping. x, y = where it breaks the water, up = how much of it is out, 0 to 1. */
  function shark(x, y, w, up, turn = 0, { cap = false, bite = null } = {}) {
    const hh = w * PICS.shark.height / PICS.shark.width; X.save(); X.beginPath(); X.rect(-400, -600, W + 800, y + 600); X.clip();
    at(x, y + hh * (1 - up), () => { put(PICS.shark, -w / 2, -hh, w, hh); if (cap) at(-w * 0.19, -hh * 1.03, () => { const c = w * 0.61; put(PICS.barrycap, -c / 2, -c * 0.52, c, c * 1.1433); }, { turn: -0.28 }); if (bite) crate(bite, w * 0.27, -hh * 0.79, w * 0.3, 0.3); }, { turn }); X.restore();
  }
  const letters = (g, size, gap = 0.03) => { g.font = `700 ${size}px ${FACE}`; g.letterSpacing = `${size * gap}px`; g.textAlign = "center"; g.textBaseline = "middle"; };
  /** What somebody says, with a soft dark edge. */
  function say(text, x, y, size, T, from, to = 1e9, turn = 0) {
    const t = T - from; if (t < 0 || T > to) return; const k = lerp(0.7, 1, spring(t / 0.22));
    X.save(); X.globalAlpha = clamp(t / 0.06) * clamp((to - T) / 0.1); X.translate(x, y); X.rotate(turn); X.scale(k, k); letters(X, size, 0.02); X.lineJoin = "round";
    text.split("\n").forEach((s, i, l) => { const v = (i - (l.length - 1) / 2) * size * 1.14; X.strokeStyle = "rgba(4,38,63,.35)"; X.lineWidth = size * 0.34; X.strokeText(s, 0, v + 2); X.strokeStyle = "rgba(4,38,63,.85)"; X.lineWidth = size * 0.17; X.strokeText(s, 0, v + 1); X.fillStyle = "#fff"; X.fillText(s, 0, v); }); X.restore();
  }
  /** A wooden sign, w wide, its middle at x, y. rows: [words, size, colour]. */
  function sign(x, y, w, rows, turn = 0, ropes = 0) {
    at(x, y, () => { const hh = w * 474 / 1100; if (ropes) { X.fillStyle = "#e2c892"; for (const d of [-1, 1]) X.fillRect(d * w * 0.4 - 4, -hh * 0.42 - ropes, 8, ropes); } put(PICS.sign, -w / 2, -hh / 2, w, hh);
      const all = rows.reduce((a, r) => a + r[1] * 1.12, 0); let v = -all / 2; for (const [s, z, fill = "#fff6e0"] of rows) { letters(X, z); X.shadowColor = "rgba(40,16,4,.8)"; X.shadowBlur = 5 * q; X.shadowOffsetY = 3 * q; X.fillStyle = fill; X.fillText(s, 0, v + z * 0.62); v += z * 1.12; } X.shadowColor = "transparent"; }, { turn });
  }
  const speed = (n, a) => { X.strokeStyle = `rgba(255,255,255,${a})`; X.lineWidth = 5; X.lineCap = "round"; for (let i = 0; i < 26; i++) { const x = noise(i) * W, y = ((noise(i + 3) * 1500 + n * (900 + noise(i + 6) * 700)) % 1500 + 1500) % 1500 - 300, l = 90 + noise(i + 9) * 160; X.beginPath(); X.moveTo(x, y); X.lineTo(x, y + l); X.stroke(); } };

  /* ---------- the story ---------- */
  function jetty(T) { // 0 to 5.1
    camera(800, lerp(470, 450, ease(T / 5)), lerp(1.07, 1, ease(T / 4.6))); world(600, [["a", -160, 90, 640], ["c", 700, 330, 560]], T * 8, T); fin(lerp(1480, 1180, T / 5), 680, 0.7, -1, T, 4);
    [[0, 330, 568, 330], [2, 1255, 572, 330], [6, 1490, 560, 300], [4, 110, 556, 300]].forEach(([n, x, y, h], k) => { const pop = T > 2.55 + k * 0.33 ? exp(-(T - 2.55 - k * 0.33) * 5) * sin((T - 2.55 - k * 0.33) * 30) * 0.06 : 0; balloon(n, x, y + 120 + sin(T * 1.6 + k) * 6, h, null, { turn: sin(T * 1.2 + k) * 0.025 + pop, taped: T > 2.55 + k * 0.33 }); });
    const g = X.createLinearGradient(0, 742, 0, 912); g.addColorStop(0, "#c88f52"); g.addColorStop(0.2, "#9a6433"); g.addColorStop(0.215, "#7a4a22"); g.addColorStop(1, "#5d3617"); X.fillStyle = g; X.fillRect(-100, 742, 1800, 260); X.fillStyle = "rgba(70,38,14,.75)"; for (let x = -98; x < 1700; x += 118) X.fillRect(x, 742, 4, 260);
    line.forEach((i, k) => { const x = k < 4 ? 98 + k * 138 : 1088 + (k - 4) * 138, wait = 0.5 + k * 0.17, u = clamp((T - wait) / 0.6), cheer = T > 3.7 ? abs(sin((T - 3.7) * 7.5 + k * 0.9)) * 38 : 0; if (T < wait) return; X.fillStyle = "rgba(40,18,4,.35)"; X.beginPath(); X.ellipse(x, 752, 54, 8, 0, 0, 7); X.fill(); chip(i, lerp(x + (k < 4 ? -700 : 700), x, easeOut(u)), 694 - abs(sin(u * PI * 2)) * 46 - cheer, 112, { turn: u < 1 ? (1 - u) * (k < 4 ? -5 : 5) : sin(T * 4 + k) * 0.05 }); });
    const talk = T > 0.4 && T < 5 ? abs(sin(T * 9)) : 0; X.fillStyle = "rgba(40,18,4,.35)"; X.beginPath(); X.ellipse(800, 756, 110, 13, 0, 0, 7); X.fill(); barry(800, 628 - talk * 20, 215, { turn: sin(T * 4.5) * 0.07, sy: 1 + talk * 0.03 });
    const d = T - 0.15, y = lerp(-240, 185, spring(d / 0.45)), z = 70 * lerp(0.3, 1, spring((T - 3.75) / 0.28)); if (d > 0) sign(800, y, 500, [["BARGAIN BARRY’S", 38], ["BALLOON TOURS", 38], ...(T > 3.75 ? [["ONLY $9", z, "#ffd76a"]] : [])], sin(d * 5) * 0.05 * exp(-d * 1.3) - 0.015, 400);
  }
  /** Where the glass has got to: over a line of the ticket, in the ticket's own numbers. */
  const LOOKS = [[TICKET, 470, 150], [TICKET + 0.42, 168, 300], [TICKET + 2.4, 200, 361], [TICKET + 4.35, 182, 423], [TICKET + 6.0, 650, 255]];
  function smallPrint(T) { // 5.1 to 12.9
    const t = T - TICKET, greedy = T - (TICKET + 6.15), scare = T - (TICKET + 5.4); X.save(); const g = X.createRadialGradient(640, 360, 0, 640, 360, 1130); g.addColorStop(0, "#8fc4ea"); g.addColorStop(1, "#3b7fc4"); X.fillStyle = g; X.fillRect(0, 0, W, H); put(PICS["cloud-a"], -200 - t * 26, 520, 900, 900 * PICS["cloud-a"].height / PICS["cloud-a"].width); put(PICS["cloud-b"], 1100 - t * 40, 60, 700, 700 * PICS["cloud-b"].height / PICS["cloud-b"].width); X.restore();
    let k = LOOKS.findLastIndex((l) => T >= l[0]); const [, ax, ay] = LOOKS[Math.max(0, k - 1)], [f0, bx, by] = LOOKS[k], u = ease((T - f0) / (k === 4 ? 0.5 : 0.38)), fx = lerp(ax, bx, u), fy = lerp(ay, by, u);
    if (scare > 0 && scare < 0.6) shake(scare * 0.75, 12); const TX = 325, TY = lerp(1000, 105, easeOut(t / 0.4)), a = -0.035;
    const paper = () => { X.save(); X.translate(TX, TY); X.rotate(a); put(ticket, 0, 0, 840, 580); X.restore(); };
    X.fillStyle = "rgba(8,30,70,.28)"; X.save(); X.translate(TX + 14, TY + 26); X.rotate(a); X.beginPath(); X.roundRect(0, 0, 840, 580, 12); X.fill(); X.restore(); paper();
    const gx = TX + fx * cos(a) - fy * sin(a), gy = TY + fx * sin(a) + fy * cos(a), R = 176, Z = 1.42; // the glass
    const hx = gx + R * 0.7, hy = gy + R * 0.7; at(hx, hy, () => { const m = X.createLinearGradient(0, -19, 0, 19); m.addColorStop(0, "#8a5128"); m.addColorStop(1, "#4c2812"); X.fillStyle = m; X.beginPath(); X.roundRect(0, -19, 210, 38, 19); X.fill(); }, { turn: PI / 4 });
    X.save(); X.beginPath(); X.arc(gx, gy, R, 0, 7); X.clip(); X.fillStyle = "#9fcdec"; X.fillRect(gx - R, gy - R, R * 2, R * 2); X.translate(gx, gy); X.scale(Z, Z); X.translate(-gx, -gy); paper(); X.restore();
    X.strokeStyle = "#8a611c"; X.lineWidth = 20; X.beginPath(); X.arc(gx, gy, R + 6, 0, 7); X.stroke(); X.strokeStyle = "#d9a94a"; X.lineWidth = 11; X.beginPath(); X.arc(gx, gy, R + 5, 0, 7); X.stroke(); X.fillStyle = "rgba(255,255,255,.22)"; X.beginPath(); X.ellipse(gx - 52, gy - 68, 60, 28, -0.7, 0, 7); X.fill();
    const wide = greedy > 0 ? 1 : 0; // the reader, beside the ticket
    chip(reader, 1390 + (scare > 0 && scare < 0.7 ? sin(T * 70) * 7 : 0), lerp(1200, 700, spring((t - 0.05) / 0.4)) - (scare > 0 && !wide ? 26 : 0) - (wide ? abs(sin(T * 8)) * 26 : 0), 270, { turn: -0.1 + sin(T * 2.4) * 0.03, sy: scare > 0 && scare < 0.15 ? 1.12 : 1 });
    if (greedy > 0.12) { const others = line.filter((i) => i !== reader); others.forEach((i, j) => { const v = spring((greedy - 0.15 - j * 0.05) / 0.3); chip(i, 110 + j * 168, lerp(1090, 806, v) - abs(sin(T * 8 + j)) * 22, 150, { turn: 0.1 + sin(T * 5 + j) * 0.06 }); }); say("Nine dollars back?!", 800, 66, 66, T, TICKET + 6.6); }
  }
  const NINE = [[92, 420], [228, 560], [362, 410], [498, 540]]; // where the first four fly in the fuel scene; the rest mirror them
  const spot = (k) => (k < 4 ? NINE[k] : [1600 - NINE[7 - k][0], NINE[7 - k][1] + 20]);
  function noFuel(T) { // 12.9 to 17.5
    const t = T - FUEL, stare = ease((T - 16.55) / 0.35), z = lerp(1, 1.13, ease((T - 16.5) / 0.9)); camera(800, lerp(450, 500, ease((T - 16.5) / 0.9)), z); world(660, [["a", -140, 330, 700], ["b", 1200, 330, 460], ["c", 520, 60, 520]], T * 5, T);
    line.forEach((i, k) => { const [x, y] = spot(k), s = k < 4 ? 1 : -1; fly(i, x + s * stare * 26, y + sin(T * 1.7 + k) * 9 - 60, 262, { turn: sin(T * 1.3 + k) * 0.03, look: s * (0.05 + stare * 0.3) }); });
    const gasp = t > 0.75 ? sin((t - 0.75) * 22) * 0.02 * exp(-(t - 0.75) * 2) : 0, talk = T > 14.8 && T < 16.6 ? abs(sin(T * 10)) * 6 : 0; balloon("old", 800, 730 + sin(T * 1.6) * 7 + clamp(t - 0.7) * 14, 600, "barry", { turn: gasp, look: T > 16.7 ? sin((T - 16.7) * 9) * 0.1 : T > 13.9 ? -0.05 : 0, hop: talk });
    { const g = spring(t / 0.35), e = lerp(1.05, -1.13, clamp((t - 0.3) / 0.45) ** 0.6) + (t > 0.75 ? sin(t * 40) * 0.05 * exp(-(t - 0.75) * 3) : 0); at(1060, lerp(1050, 780, g), () => { // the fuel gauge
      X.fillStyle = "rgba(4,30,60,.35)"; X.beginPath(); X.roundRect(-128, -98, 256, 150, [128, 128, 16, 16]); X.fill(); X.fillStyle = "#b9862c"; X.beginPath(); X.roundRect(-130, -106, 260, 150, [130, 130, 16, 16]); X.fill(); X.fillStyle = "#fffaf0"; X.beginPath(); X.roundRect(-117, -94, 234, 126, [117, 117, 8, 8]); X.fill();
      X.textAlign = "center"; X.textBaseline = "middle"; X.letterSpacing = "0px"; X.font = `800 34px ${BODY}`; X.fillStyle = t > 0.75 && sin(t * 14) > 0 ? "#ff2a3f" : "#b01c2e"; X.fillText("E", -86, 10); X.fillStyle = "#222"; X.fillText("F", 88, 10); X.font = `800 20px ${BODY}`; X.fillText("FUEL", 0, -56); X.save(); X.translate(0, 16); X.rotate(e); X.fillStyle = "#d3263a"; X.beginPath(); X.roundRect(-4, -84, 8, 90, 4); X.fill(); X.restore(); X.fillStyle = "#333"; X.beginPath(); X.arc(0, 16, 12, 0, 7); X.fill(); }, { turn: 0.05 }); }
    say("Ah.", 530, 790, 66, T, 13.93, 14.75); say("Who paid for fuel?", 530, 790, 58, T, 14.82, 17.0);
  }
  function myStop(T) { // 17.5 to the shanty
    const t = T - STOP, out = T - HOP; world(720, [["a", -160, 420, 700], ["b", 1160, 440, 460], ["c", 620, 80, 600]], -t * 6, T); line.forEach((i, k) => { const [x, y] = spot(k); if (k === 3 || k === 4) return; const s = k < 4 ? 1 : -1; fly(i, x - s * (k === 2 || k === 5 ? 60 : 30), y + 60 + sin(T * 1.7 + k) * 9, 275, { turn: sin(T * 1.3 + k) * 0.03, look: s * 0.32 }); });
    const up = ease((T - 18.95) / 0.35), x = 800; balloon("old", x, 850 - clamp(out) * 60, 840, out > 0 ? null : "barry", { turn: 0.015 * sin(T * 2) + (out > 0 ? sin(out * 14) * 0.05 * exp(-out * 2) : 0), look: sin(T * 9) * 0.07, hop: abs(sin(T * 9)) * 9 + up * 26, dx: 0 });
    if (out > 0) barry(x + out * 330, 640 - out * 560 + out * out * 1700, 196, { turn: out * 1.4 });
    say("This is my stop!", 800, 72, 66, T, 17.95, 19.25); say("Lovely flying with you!", 800, 72, 66, T, 19.32);
  }
  /* ---------- the shanty: s = seconds into it ---------- */
  function goingDown(s, T) { // "The balloon's going down"
    world(760, [["a", -160, 420 - s * 60, 700], ["b", 1160, 440 - s * 60, 460], ["c", 620, 120 - s * 60, 600]], 0, T); balloon("old", 1300 + s * 60, 420 - s * 260, 400, null, { turn: 0.12 });
    line.forEach((i, k) => { const x = k < 4 ? 95 + k * 150 : 1055 + (k - 4) * 150; fly(i, x, lerp(330 + (k % 3) * 60, 640 + (k % 3) * 55, easeIn(s / 1.5) * 0.4 + clamp(s / 1.4) * 0.6), 265, { turn: sin(s * 17 + k) * 0.07, look: sin(s * 25 + k) * 0.12 }); });
    chute(800, 470 + s * 40, 170, spring(s / 0.28), sin(s * 3) * 0.1); say("Toodle-oo!", 800, 690, 62, T, S + 0.42);
  }
  function wantTea(s, T) { // "and the sharks want tea!"
    const t = s - 1.22; camera(800, 560, 1.06 + t * 0.05); world(430, [["a", -160, 120, 560], ["b", 1220, 60, 400]], 0, T); line.forEach((i, k) => fly(i, 120 + k * 195, 330 + (k % 3) * 34 + t * 52, 270, { turn: sin(T * 6 + k) * 0.05, look: sin(T * 13 + k) * 0.1 }));
    [[640, 590, 1.15, 1], [1360, 640, 1.4, -1], [250, 700, 2.1, 1], [1130, 750, 2.3, -1]].forEach(([x, y, f, d], k) => fin(x + d * t * 105, y, f * spring((t + 0.12 - k * 0.09) / 0.3), d, T, k * 7 + 1));
    X.save(); X.beginPath(); X.rect(-100, -100, 1900, 945); X.clip(); sign(760, lerp(1080, 775, spring((s - 1.72) / 0.32)) + sin(T * 5) * 5, 430, [["TEA TIME", 62]], sin(T * 4) * 0.05 - 0.04); X.restore(); foam(X, 760, 846, 235, 1.4, 7, 0.9);
  }
  const JUNK = ["Peru", "Tofu", "March", "Pluto", "Socks", "Piano", "Teapot", "Cheese"];
  function chuck(s, T) { // "Chuck it over the side!"  Everything goes, a crate to each word
    const t = s - 2.62; camera(800, 450, 1.02); world(640, [["a", -160, 200 + t * 60, 640], ["b", 1180, 140 + t * 60, 430], ["c", 560, 330 + t * 60, 560]], 0, T); const when = [2.62, 2.96, 3.28, 3.52, 2.78, 3.12, 3.4, 3.74];
    line.forEach((i, k) => { const x = 110 + k * 197, v = s - when[k], y = 500 + (k % 2) * 70 - (v > 0 ? easeOut(v / 0.9) * 130 : 0), d = k % 2 ? 1 : -1; fly(i, x, y, 285, { turn: v > 0 && v < 0.6 ? sin(v * 16) * 0.1 : sin(T * 3 + k) * 0.03, look: v > -0.12 && v < 0.25 ? d * 0.4 : 0, hop: v > -0.1 && v < 0.2 ? 8 : 0 }); if (v > 0) { const cy = 470 + (k % 2) * 70 - v * 420 + v * v * 1050, wy = 745 + (k % 3) * 40, hit = 1.0 + (k % 2) * -0.04; if (cy < wy) crate(JUNK[k], x + d * v * 78, cy, 150, d * v * 5); else splash(X, x + d * v * 70, wy, v - hit * 0.86, 0.5, k * 5 + 1); } });
  }
  const FOUR = ["Rope", "Map", "Compass", "Barry’s bag"];
  function oneForTheSea(s, T) { // "There's three that belong, and there's one for the sea"
    const t = s - 4.5, go = s - 6.5; world(940, [["a", -200, 430, 800, 0.6], ["b", 1150, 90, 560], ["c", 640, 560, 700, 0.8]], -t * 24, T);
    const boot = go > -0.12 && go < 0.22; fly(winner, 340, 850 + sin(T * 2) * 6, 800, { turn: sin(T * 1.5) * 0.02 + (boot ? 0.03 : 0), look: go > -0.35 && go < 0.3 ? 0.3 : s > 5.82 ? 0.18 : sin(T * 7) * 0.07, hop: boot ? 26 : abs(sin(T * 5.4)) * 6 });
    FOUR.forEach((n, k) => { const pop = [4.66, 4.98, 5.4, 6.0][k], v = s - pop; if (v < 0) return; const x = [790, 1080, 1370, 1080][k], y = k < 3 ? 250 : 560, z = lerp(0.3, 1, spring(v / 0.26));
      if (k === 3 && go > 0) return crate(n, x + go * 260, y - go * 420 + go * go * 2100, 330, go * 5); crate(n, x + (k === 3 ? sin(T * 44) * 5 : 0), y + sin(T * 2.2 + k) * 5, 250 * z * (k === 3 ? 1.25 : 1), k === 3 ? sin(T * 30) * 0.03 : (k - 1) * 0.04);
      if (k < 3) { const m = spring((v - 0.12) / 0.2); if (v > 0.12) at(x + 92, y - 74, () => { X.fillStyle = "#fff"; X.beginPath(); X.arc(0, 0, 35, 0, 7); X.fill(); X.fillStyle = "#1f9d4d"; X.beginPath(); X.arc(0, 0, 29, 0, 7); X.fill(); X.strokeStyle = "#fff"; X.lineWidth = 8; X.lineCap = X.lineJoin = "round"; X.beginPath(); X.moveTo(-13, 1); X.lineTo(-3, 12); X.lineTo(15, -11); X.stroke(); }, { sx: m, sy: m }); } });
  }
  function direct(s, T) { // "Chuck it over the side!"  Barry is still floating about underneath
    const t = s - 7.15, hit = s - 8.36, sunk = s - 8.98; shake(hit, 14); shake(sunk, 18); camera(800, 450, 1); world(650, [["a", -160, 250, 700], ["b", 1180, 120, 520], ["c", 480, 60, 520]], -t * 10, T);
    const bx = 730 + t * 40, by = hit < 0 ? 440 + t * 10 : 452 + hit * 240 + hit * hit * 620, WATER = 790;
    if (hit < 0) { const u = clamp((s - 7.72) / 0.64); chute(bx, by, 165, 1, sin(t * 3) * 0.09); if (u > 0) crate("Barry’s bag", bx + 10, lerp(-190, by - 370, u * u), 250, u * 2.6); if (s < 8.2) say("What a lovely evening!", 800, 800, 58, T, S + 7.3, S + 8.2); }
    else { if (sunk < 0) { chute(bx, by, 165, 1 - clamp(hit / 0.5) * 0.55, sin(hit * 24) * 0.2, true); crate("Barry’s bag", bx + 20, by - 150, 230, 2.6 + hit * 2); } if (hit < 0.6) say("Oh.", bx + 260, 360, 84, T, S + 8.42, S + 9); }
    if (sunk > 0) { splash(X, bx, WATER, sunk, 1.35, 3); foam(X, bx, WATER + 4, 190 + sunk * 150, 1.5, 5, 0.9); fin(bx - 560 + sunk * 260, 740, 1.2, 1, T, 9); fin(bx + 560 - sunk * 260, 725, 1.1, -1, T, 14); }
  }
  function heaveHo(s, T) { // "Heave, ho, up we go"
    const beats = [9.54, 10.14, 10.76, 11.28], up = beats.reduce((a, b) => a + easeOut((s - b) / 0.42), 0), last = s - beats.findLast((b) => s >= b); // four big pulls
    world(560 + up * 260, [["a", -180, 300 + up * 190, 700], ["b", 1160, 180 + up * 170, 520], ["c", 480, 10 + up * 200, 640], ["a", 900, -520 + up * 230, 760], ["c", -160, -640 + up * 240, 720]], 0, T); if (last < 0.35) speed(up, 0.3 * (1 - last / 0.35));
    line.forEach((i, k) => { const first = i === winner, race = first ? up * 58 : (noise(k + 2) - 0.6) * up * 40, pull = last < 0.4 ? sin(last / 0.4 * PI) : 0; fly(i, 110 + k * 197, 730 - race + (k % 2) * 60 - pull * 46 + sin(T * 2 + k) * 5, 300, { turn: sin(T * 5 + k) * 0.04, look: sin(T * 10 + k) * 0.1, hop: pull * 13 }); const v = s - beats[k % 4] - 0.05; if (v > 0 && v < 1) crate(JUNK[(k + 3) % 8], 110 + k * 197 + v * 70, 680 + (k % 2) * 60 + v * 200 + v * v * 1200, 108, v * 6); });
    say("Heave!", 330, 110, 92, T, S + 9.54, S + 10.1, -0.05); say("Ho!", 1270, 110, 92, T, S + 10.14, S + 10.72, 0.05); say("My nine dollars!", 706, 110, 70, T, S + 10.8);
  }
  function tooLow(s, T) { // "Don't you drop too low, low, low"
    const t = s - 11.85, drop = [12.98, 13.28, 13.58].reduce((a, b) => a + easeOut((s - b) / 0.22), 0), y = 520 + clamp(t / 1.1) * 30 + drop * 68; camera(800, 470, 1.05 + drop * 0.05); world(500, [["a", -160, 160, 640], ["b", 1160, 60, 480], ["c", 560, 260, 560]], 0, T);
    fin(lerp(150, 520, t / 2.2), 640, 1.3, 1, T, 3); fin(lerp(1480, 1090, t / 2.2), 655, 1.4, -1, T, 8);
    fly(low, 800, y, 520, { turn: sin(T * 7) * 0.05, look: sin(T * 15) * 0.12 }); foam(X, 800, 762, 110 + drop * 20, 1, 12, clamp(drop / 3)); fin(lerp(120, 560, t / 2.1), 800, 2.2, 1, T, 21); fin(lerp(1560, 1090, t / 2.1), 815, 2, -1, T, 31);
    [["low", 12.98, 1130, 330, 70], ["low", 13.28, 1200, 440, 88], ["LOW!", 13.58, 1260, 565, 112]].forEach(([w, f, x, yy, z]) => say(w, x, yy, z, T, S + f, 1e9, 0.05));
  }
  function swim(s, T) { // "Pick it wrong and you'll swim along"
    const t = s - 14.12, dip = s - 14.66; shake(dip, 16); if (s < 15.2) { camera(800, 500, 1.2); world(470, [["a", -160, 130, 640], ["b", 1160, 40, 480]], 0, T); X.save(); X.beginPath(); X.rect(-300, -400, 2300, 1165); X.clip(); fly(low, 800, 755 + clamp((dip + 0.18) / 0.3) * 210, 560, { turn: clamp((dip + 0.18) / 0.4) * 0.5, look: -0.3 }); X.restore(); splash(X, 850, 765, dip, 1.4, 11); foam(X, 850, 768, 230, 1.5, 4, clamp(dip * 4)); return; }
    const v = s - 15.2, pan = v * 520; world(420, [["a", -100 - pan * 0.2, 90, 600], ["b", 1160 - pan * 0.2, 40, 480], ["c", 560 - pan * 0.2, 190, 560]], 0, T); [0, 1, 2].forEach((i) => fin(lerp(-160, 520, v / 1.2) - i * 210, 640 + (i % 2) * 90, 1.7 + (i % 2) * 0.5, 1, T, i * 9 + 2));
    const x = lerp(520, 1170, v / 1.2), yy = 640 - abs(sin(T * 13)) * 22; wake(X, x - 60, 720, 420, 6, T); X.save(); X.beginPath(); X.rect(-100, -200, 1900, 912); X.clip(); chip(low, x, yy, 230, { turn: 0.16 + sin(T * 13) * 0.12 }); X.restore(); for (let i = 0; i < 4; i++) splash(X, x - 90, 716, ((v * 2.4 + i / 4) % 1) * 0.8 + 0.02, 0.45, i + Math.floor(v * 2.4 + i / 4) * 4); foam(X, x, 716, 140, 1.4, 9, 0.9); say("Nope nope nope nope!", 800, 180, 72, T, S + 15.25);
  }
  function overboard(s, T) { // "Throw the odd one overboard!"  And up comes the shark, in Barry's cap
    const t = s - 16.42, jump = s - 17.55; shake(jump - 0.05, 18); camera(800, 450, 1.03); world(560, [["a", -160, 120, 640], ["b", 1180, 60, 430], ["c", 560, 250, 560]], 0, T); const who = line.filter((i) => i !== low), when = [16.42, 17.08, 17.36, 17.74, 16.7, 17.2, 17.9];
    who.forEach((i, k) => { const x = 110 + k * 230, v = s - when[k], yy = 440 + (k % 2) * 70, d = k < 3 ? 1 : -1; fly(i, x, yy - (v > 0 ? easeOut(v / 0.8) * 60 : 0), 270, { turn: v > 0 && v < 0.6 ? sin(v * 16) * 0.1 : sin(T * 3 + k) * 0.03, look: v > -0.1 && v < 0.3 ? d * 0.4 : jump > 0.2 ? (x < 800 ? 0.3 : -0.3) : 0 }); if (v > 0 && !(k === 2)) { const cy = yy - 30 - v * 380 + v * v * 1150; if (cy < 730 + (k % 3) * 40) crate(JUNK[k], x + d * v * 90, cy, 145, d * v * 5); else splash(X, x + d * v * 80, 730 + (k % 3) * 40, v - 0.88, 0.5, k * 5 + 2); } });
    if (jump > 0) { const u = clamp(jump / 0.42), out = u < 1 ? easeOut(u) : 1 - easeIn((jump - 0.75) / 0.5) * 1.1; if (out > 0) shark(800, 838, 560, out, lerp(-0.12, 0.1, clamp(jump / 1.1)), { cap: true, bite: jump > 0.16 ? "Tofu" : null }); if (jump < 0.16) crate("Tofu", 800 + 150, 480 - (0.16 - jump) * 900, 168, 0.3); for (const z of [3, 13]) foam(X, 800, 838, 250 - z * 6, 1.8, z, clamp(jump * 5)); splash(X, 780, 835, jump, 1.5, 5); splash(X, 800, 838, jump - 1.15, 1.3, 25); }
    else fin(560 + t * 150, 800, 1.9, 1, T, 6);
  }
  function noRefunds(s, T) { // the last line again, and Barry, who has lost his hat
    const t = s - 18.72, drops = [[18.74, 330, 1], [19.24, 1270, 0.9], [19.66, 470, 1.1], [20.06, 1130, 1]], line2 = 805; camera(800, 450, 1 + ease((s - 20.95) / 0.5) * 0.12); world(400, [["a", -140, 60, 620], ["b", 1160, 30, 480], ["c", 520, 170, 560]], t * 10, T);
    line.filter((i) => i !== low).forEach((i, k) => fly(i, 110 + k * 230, 250 + (k % 2) * 46 - t * 14, 215, { turn: sin(T * 3 + k) * 0.04, look: (k < 3.5 ? 1 : -1) * 0.25 }));
    [[-1, 560, 1.2, 4], [1, 620, 1.5, 9]].forEach(([d, y, f, z]) => fin(800 + d * -600 * cos(t * 0.9), y, f, d * (sin(t * 0.9) > 0 ? 1 : -1), T, z));
    X.save(); X.beginPath(); X.rect(-200, -200, 2000, line2 + 200 + sin(T * 3) * 5); X.clip(); const shout = s > 21.1 && s < 22.3 ? abs(sin(T * 13)) * 16 : 0; barry(800, 692 + sin(T * 3) * 12 - shout - 48 * ease((s - 20.95) / 0.3), 330, { turn: sin(T * 2.2) * 0.12 + drops.reduce((a, [f]) => a + (s > f + 0.05 ? exp(-(s - f) * 7) * sin((s - f) * 40) * 0.1 : 0), 0) }, "barrybald"); X.restore(); foam(X, 800, line2 + 2, 230, 1.7, 3, 1);
    drops.forEach(([f, x, z], k) => { const v = s - f; if (v < 0) crate(["Teapot", "Peru", "Socks", "Piano"][k], x, 730 + v * 1700, 200 * z, v * 4 + k); else { splash(X, x, 760, v, 1.05, k * 7 + 1); foam(X, x, 764, 120, 1.2, k + 2, clamp(1.6 - v)); if (v > 0.4) { X.save(); X.beginPath(); X.rect(-200, -200, 2000, 962); X.clip(); crate(["Teapot", "Peru", "Socks", "Piano"][k], x, 758 + sin(T * 3 + k) * 5 + (1 - spring((v - 0.4) / 0.4)) * 130, 185 * z, (k % 2 ? 0.2 : -0.2) + sin(T * 2 + k) * 0.05); X.restore(); } } });
    say("No refunds!", 800, 395, 116, T, S + 21.1);
  }
  function title(s, T) { // 22.5 to the end
    const t = s - 22.5; world(600, [["a", -160, 110, 640], ["b", 1180, 70, 430], ["c", 560, 330, 560]], t * 10, T);
    line.forEach((i, k) => { if (i === winner) return; const j = rest.indexOf(i), l = j < 4, px = l ? 95 + j * 112 : 1190 + (j - 4) * 140, py = [470, 350, 500, 640][l ? j : j - 4] + (l ? 0 : 20); if (i === low) return; fly(i, px, py + sin(T * 1.8 + k) * 9 + (1 - easeOut(t / 0.6)) * 260, 235, { turn: sin(T * 2 + k) * 0.03, look: (l ? 1 : -1) * 0.18 }); });
    fly(winner, 800, 755 + (1 - easeOut(t / 0.6)) * 300 + sin(T * 2) * 8, 420, { turn: sin(T * 2.4) * 0.03, look: sin(T * 6) * 0.1, hop: abs(sin(T * 7)) * 10 });
    const d = t - 0.12, y = lerp(-300, 205, spring(d / 0.42)); if (d > 0) sign(800, y, 660, [["ODD ONE", 82], ["OUT", 104, "#ffd76a"]], sin(d * 6) * 0.05 * exp(-d * 1.6), 500);
    const sw = 1260 + t * 50; fin(sw - 330, 815, 1.7, 1, T, 5); wake(X, sw - 40, 800, 260, 6, T); X.save(); X.beginPath(); X.rect(-100, -200, 1900, 995); X.clip(); chip(low, sw, 750 - abs(sin(T * 11)) * 14, 130, { turn: 0.14 + sin(T * 11) * 0.1 }); X.restore(); foam(X, sw, 797, 85, 1.1, 9, 0.9);
    const bx = 420 - t * 25; X.save(); X.beginPath(); X.rect(-100, -200, 1900, 1010); X.clip(); barry(bx, 758 + sin(T * 3) * 6, 140, { turn: -0.12 + sin(T * 2.4) * 0.08 }, "barrybald"); X.restore(); foam(X, bx, 812, 95, 1.1, 2, 0.9); const u = clamp((t - 1.45) / 0.35), dn = clamp((t - 2.3) / 0.4); if (t > 1.45 && dn < 1) { shark(190, 850, 300, easeOut(u) * 0.95 - easeIn(dn), 0.06, { cap: true }); splash(X, 190, 850, t - 1.45, 0.9, 8); foam(X, 190, 852, 140, 1.3, 6, 0.9); }
  }
  if (win) return win({ X, q, stars, PICS, put, camera, shake, at, world, fly, crate, fin, shark, letters, speed });
  const SCENES = [[0, jetty], [TICKET, smallPrint], [FUEL, noFuel], [STOP, myStop], [S, goingDown], [S + 1.22, wantTea], [S + 2.55, chuck], [S + 4.5, oneForTheSea], [S + 7.15, direct], [S + 9.48, heaveHo], [S + 11.85, tooLow], [S + 14.12, swim], [S + 16.38, overboard], [S + 18.72, noRefunds], [S + 22.5, title]];
  return (T) => {
    const [from, scene] = SCENES.findLast(([a]) => T >= a) || SCENES[0];
    X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#4f97de"; X.fillRect(0, 0, W, H); X.save();
    if (from >= S) scene(T - S, T); else scene(T);
    X.restore(); const out = clamp((T - TOUR_FILM.length + 0.5) / 0.45); if (out) { X.fillStyle = `rgba(11,53,88,${out})`; X.fillRect(0, 0, W, H); }
  };
}
