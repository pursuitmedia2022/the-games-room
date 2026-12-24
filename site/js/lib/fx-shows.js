// The game show moments: 10 for a right answer and 12 for a wrong one. Each has its own sound, lights and
// on-screen gag. fx.js picks one at random (never the same one twice in a row) and passes in its toolkit K.
// Every effect gets o = { word, sub, big, sound, target, calm } and must clean up after itself.

import { CONCEPTS as REAL } from "./fx-wrong-real.js";

const PARTY = ["#d4b07a", "#f0d9a8", "#4fb39a", "#c8475b", "#9b7be0", "#4f9fd8", "#e07fb3", "#e08a4a"];
const GOLDS = ["#f0d9a8", "#d4b07a", "#e8c66a", "#fff1c9", "#b88a3e"];
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* ---------- extra visual pieces ---------- */
function ink(word, cls) { return `<div class="gs-word${cls ? " " + cls : ""}">${K_esc(word)}</div>`; }
let K_esc = (s) => s;
function textBulbs(word, w, h) {
  // Draw the word small, then sample it on a grid: every lit cell becomes a bulb.
  const cols = Math.max(24, Math.min(60, Math.round(w / 26))), c = document.createElement("canvas"), x = c.getContext("2d");
  c.width = cols; c.height = 11;
  x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle";
  let size = 11; x.font = `900 ${size}px "Open Sans", Arial, sans-serif`;
  while (x.measureText(word).width > cols - 2 && size > 5) { size--; x.font = `900 ${size}px "Open Sans", Arial, sans-serif`; }
  x.fillText(word, cols / 2, 5.8);
  const d = x.getImageData(0, 0, cols, 11).data, cell = Math.min(w * 0.86 / cols, h * 0.36 / 11), ox = w / 2 - (cols * cell) / 2, oy = h * 0.42 - (11 * cell) / 2, out = [];
  for (let j = 0; j < 11; j++) for (let i = 0; i < cols; i++) out.push({ x: ox + (i + 0.5) * cell, y: oy + (j + 0.5) * cell, r: cell * 0.36, on: d[(j * cols + i) * 4 + 3] > 110, i });
  return { cells: out, cols };
}

/* ======================= RIGHT ======================= */
export const RIGHT = [
  /* 1. The marquee: chasing bulbs, sweeping spotlights, confetti cannons, bells and applause. */
  { id: "marquee", word: "Correct!", run(K, o) {
    if (o.sound) K.play("right");
    K.add("gs-flash gold", "", 700);
    if (!o.calm) {
      K.add("gs-beam l", "", 1900); K.add("gs-beam r", "", 1900);
      K.canvas(2.3, (x, t, s) => { if (!s.b) { s.b = K.bulbs(s); s.p = K.confetti(s, o.big ? 260 : 160, GOLDS.concat(PARTY)); }
        K.drawBulbs(x, s, t, "gold", Math.max(0, Math.min(1, t / 0.1, (2.3 - t) / 0.4))); K.drawConfetti(x, s, t, 2.3); });
    }
    K.banner("good", o.word, o.sub, 1700);
  } },

  /* 2. Jackpot: three slot reels spin and land on 7 7 7, then coins pour down. */
  { id: "jackpot", word: "Jackpot!", run(K, o) {
    const sym = ["7", "★", "◆", "♣", "♥", "★", "◆", "7"];
    if (o.sound) K.play("jackpot");
    const reel = (k) => `<span class="gs-reel"><span class="gs-strip" style="animation-delay:${k * 0.16}s;--land:${(sym.length - 1) * -1}em">${sym.map((s) => `<i>${s}</i>`).join("")}</span></span>`;
    K.add("gs-flash gold", "", 700);
    K.add("gs-banner good gs-slot", `<div class="gs-slots">${reel(0)}${reel(1)}${reel(2)}</div>${o.word ? ink(o.word) : ""}${o.sub ? `<div class="gs-sub">${K_esc(o.sub)}</div>` : ""}`, 2400);
    if (!o.calm) K.canvas(2.6, (x, t, s) => {
      if (!s.c) s.c = Array.from({ length: o.big ? 120 : 80 }, () => ({ x: Math.random() * s.w, d: 0.9 + Math.random() * 0.9, v: rnd(500, 900), r: rnd(9, 15), ph: Math.random() * 6 }));
      x.globalAlpha = Math.min(1, (2.6 - t) / 0.4);
      for (const c of s.c) { const tt = t - c.d; if (tt < 0) continue; const y = -20 + c.v * tt + 300 * tt * tt, sx = Math.abs(Math.cos(tt * 8 + c.ph));
        x.save(); x.translate(c.x, y); x.scale(Math.max(0.15, sx), 1); x.fillStyle = "#e8c66a"; x.beginPath(); x.arc(0, 0, c.r, 0, 6.283); x.fill();
        x.strokeStyle = "#9c7220"; x.lineWidth = 2; x.stroke(); x.fillStyle = "#fff1c9"; x.beginPath(); x.arc(-c.r * 0.3, -c.r * 0.3, c.r * 0.3, 0, 6.283); x.fill(); x.restore(); }
    });
  } },

  /* 3. Cash register: KA-CHING, the drawer thumps open and a fountain of gold coins bursts up. */
  { id: "register", word: "Ka-ching!", run(K, o) {
    if (o.sound) K.play("register");
    K.add("gs-flash gold", "", 600);
    K.banner("good gs-cash", o.word, o.sub, 1800);
    if (!o.calm) K.canvas(2.4, (x, t, s) => {
      if (!s.c) s.c = Array.from({ length: o.big ? 140 : 90 }, () => ({ vx: rnd(-1, 1) * s.w * 0.35, vy: -rnd(0.9, 1.5) * s.h, r: rnd(8, 14), ph: Math.random() * 6, d: Math.random() * 0.4 }));
      x.globalAlpha = Math.min(1, (2.4 - t) / 0.4);
      for (const c of s.c) { const tt = t - c.d - 0.25; if (tt < 0) continue; const px = s.w / 2 + c.vx * tt, py = s.h + 20 + c.vy * tt + s.h * 1.4 * tt * tt;
        x.save(); x.translate(px, py); x.scale(Math.max(0.15, Math.abs(Math.cos(tt * 9 + c.ph))), 1); x.fillStyle = "#e8c66a"; x.beginPath(); x.arc(0, 0, c.r, 0, 6.283); x.fill();
        x.strokeStyle = "#9c7220"; x.lineWidth = 2; x.stroke(); x.restore(); }
    });
  } },

  /* 4. Fireworks: rockets whistle up and burst into colour. */
  { id: "fireworks", word: "Brilliant!", run(K, o) {
    const n = o.big ? 7 : 5;
    const R = Array.from({ length: n }, (_, i) => ({ x: rnd(0.15, 0.85), y: rnd(0.15, 0.42), d: i * 0.28 + Math.random() * 0.15, c: pick(PARTY), c2: pick(PARTY) }));
    if (o.sound) K.play("fireworks");
    K.banner("good", o.word, o.sub, 2000);
    if (!o.calm) K.canvas(3.0, (x, t, s) => {
      if (!s.r) s.r = R.map((r) => ({ ...r, p: Array.from({ length: 70 }, (_, k) => ({ a: (k / 70) * 6.283 + Math.random() * 0.1, v: rnd(0.6, 1) * Math.min(s.w, s.h) * 0.28 })) }));
      x.globalCompositeOperation = "lighter";
      for (const r of s.r) {
        const tt = t - r.d; if (tt < 0) continue;
        const X = r.x * s.w, Y = r.y * s.h;
        if (tt < 0.55) { const f = tt / 0.55, ry = s.h - (s.h - Y) * (1 - Math.pow(1 - f, 2)); x.globalAlpha = 1; x.fillStyle = "#fff4d6"; x.beginPath(); x.arc(X, ry, 3, 0, 6.283); x.fill(); continue; }
        const bt = tt - 0.55, al = Math.max(0, 1 - bt / 1.6);
        if (bt < 0.12) { x.globalAlpha = 1 - bt / 0.12; const g = x.createRadialGradient(X, Y, 0, X, Y, 140); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(X - 140, Y - 140, 280, 280); }
        for (let k = 0; k < r.p.length; k++) { const p = r.p[k], e = 1 - Math.exp(-3 * bt), px = X + Math.cos(p.a) * p.v * e, py = Y + Math.sin(p.a) * p.v * e + 90 * bt * bt;
          x.globalAlpha = al * (0.6 + 0.4 * Math.sin(bt * 30 + k)); x.fillStyle = k % 3 ? r.c : r.c2; x.beginPath(); x.arc(px, py, 2.6, 0, 6.283); x.fill(); }
      }
    });
  } },

  /* 5. The bulb board: a giant scoreboard of light bulbs spells YES!, column by column, ding by ding. */
  { id: "bulbboard", word: "YES!", run(K, o) {
    const W = innerWidth, H = innerHeight, tb = textBulbs(o.word.length <= 7 ? o.word : "YES!", W, H);
    if (o.sound) K.play("bulbs");
    K.add("gs-board-bg", "", 2200);
    if (o.sub) K.add("gs-banner good gs-low", `<div class="gs-sub">${K_esc(o.sub)}</div>`, 2200);
    K.canvas(2.2, (x, t, s) => {
      if (!s.b) s.b = K.bulbs(s);
      const fade = Math.max(0, Math.min(1, (2.2 - t) / 0.35)), sweepCol = t / 0.75 * tb.cols, blink = !(t > 0.95 && t < 1.5 && Math.floor(t * 8) % 2 === 1);
      K.drawBulbs(x, s, t, "gold", fade);
      for (const b of tb.cells) {
        const lit = b.on && b.i <= sweepCol && blink;
        x.globalAlpha = fade;
        if (lit) { const g = x.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 3); g.addColorStop(0, "rgba(255,226,150,.85)"); g.addColorStop(1, "rgba(255,200,90,0)"); x.fillStyle = g; x.fillRect(b.x - b.r * 3, b.y - b.r * 3, b.r * 6, b.r * 6); }
        x.fillStyle = lit ? "#fff4d6" : "rgba(212,176,122,.13)"; x.beginPath(); x.arc(b.x, b.y, b.r, 0, 6.283); x.fill();
      }
    });
  } },

  /* 6. Balloon drop: a party horn, then balloons float up from the bottom of the screen. */
  { id: "balloons", word: "Spot on!", run(K, o) {
    if (o.sound) K.play("horn");
    K.banner("good", o.word, o.sub, 1900);
    if (!o.calm) K.canvas(3.0, (x, t, s) => {
      if (!s.b) s.b = Array.from({ length: o.big ? 40 : 28 }, () => ({ x: Math.random() * s.w, v: rnd(0.35, 0.6) * s.h, r: rnd(26, 44), c: pick(PARTY), ph: Math.random() * 6, d: Math.random() * 0.6 }));
      x.globalAlpha = Math.min(1, (3 - t) / 0.4);
      for (const b of s.b) { const tt = t - b.d; if (tt < 0) continue; const y = s.h + b.r * 2 - b.v * tt * 1.4, X = b.x + Math.sin(tt * 2 + b.ph) * 26;
        x.strokeStyle = "rgba(244,241,234,.5)"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X, y + b.r * 1.2); x.quadraticCurveTo(X + 10, y + b.r * 2, X - 4, y + b.r * 2.8); x.stroke();
        x.fillStyle = b.c; x.beginPath(); x.ellipse(X, y, b.r * 0.85, b.r, 0, 0, 6.283); x.fill();
        x.fillStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.ellipse(X - b.r * 0.3, y - b.r * 0.35, b.r * 0.18, b.r * 0.28, -0.5, 0, 6.283); x.fill(); }
    });
  } },

  /* 7. Streamers: a harp glissando and curly ribbons tumble down from the top. */
  { id: "streamers", word: "Nailed it!", run(K, o) {
    if (o.sound) K.play("harp");
    K.add("gs-flash gold", "", 700);
    K.banner("good", o.word, o.sub, 1800);
    if (!o.calm) K.canvas(2.8, (x, t, s) => {
      if (!s.r) { s.r = Array.from({ length: o.big ? 34 : 24 }, () => ({ x: Math.random() * s.w, v: rnd(0.45, 0.75) * s.h, c: pick(PARTY), w: rnd(6, 10), amp: rnd(12, 26), fr: rnd(5, 9), ph: Math.random() * 6, d: Math.random() * 0.4 })); s.g = K.confetti(s, 60, GOLDS); }
      x.globalAlpha = Math.min(1, (2.8 - t) / 0.4); x.lineCap = "round";
      for (const r of s.r) { const tt = t - r.d; if (tt < 0) continue; const head = -60 + r.v * tt * 1.3; x.strokeStyle = r.c; x.lineWidth = r.w; x.beginPath();
        for (let k = 0; k <= 14; k++) { const yy = head - k * 12, xx = r.x + Math.sin(yy / 30 + tt * r.fr + r.ph) * r.amp; k ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); }
      s.p = s.g; K.drawConfetti(x, s, t, 2.8);
    });
  } },

  /* 8. Neon: the sign buzzes, flickers and snaps on. */
  { id: "neon", word: "Genius!", run(K, o) {
    if (o.sound) K.play("neon");
    K.banner("good gs-neon", o.word, o.sub, 2000);
  } },

  /* 9. Superstar: a sunburst spins behind the banner, stars sparkle and a choir sings. */
  { id: "superstar", word: "Superstar!", run(K, o) {
    if (o.sound) K.play("choir");
    if (!o.calm) K.add("gs-sunburst", "", 2000);
    K.banner("good", o.word, o.sub, 1900);
    if (!o.calm) K.canvas(2.1, (x, t, s) => {
      if (!s.st) s.st = Array.from({ length: 40 }, () => ({ x: Math.random() * s.w, y: Math.random() * s.h, d: Math.random() * 1.2, r: rnd(8, 22) }));
      x.fillStyle = "#fff1c9";
      for (const st of s.st) { const tt = t - st.d; if (tt < 0 || tt > 0.7) continue; const k = Math.sin((tt / 0.7) * Math.PI), r = st.r * k;
        x.globalAlpha = k; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.25 : r; x.lineTo(st.x + Math.cos(a) * rr, st.y + Math.sin(a) * rr); } x.closePath(); x.fill(); }
    });
  } },

  /* 10. The applause sign: a studio APPLAUSE light glows, the crowd erupts and camera flashes pop. */
  { id: "applause", word: "Correct!", run(K, o) {
    if (o.sound) K.play("applause");
    K.add("gs-applause", "<span>Applause</span>", 2500);
    K.banner("good gs-low", o.word, o.sub, 2100);
    if (!o.calm) K.canvas(2.3, (x, t, s) => {
      if (!s.f) s.f = Array.from({ length: 14 }, () => ({ x: Math.random() * s.w, y: rnd(0.45, 0.95) * s.h, d: 0.25 + Math.random() * 1.7 }));
      x.globalCompositeOperation = "lighter";
      for (const f of s.f) { const tt = t - f.d; if (tt < 0 || tt > 0.2) continue; const a = 1 - tt / 0.2, g = x.createRadialGradient(f.x, f.y, 0, f.x, f.y, 220);
        g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.15, `rgba(255,255,240,${a * 0.6})`); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(f.x - 220, f.y - 220, 440, 440); }
    });
  } },
];

const REAL_SOUND = { waxseal: "wax", houselights: "lights", filmburn: "film" };

/* ======================= WRONG ======================= */
export const WRONG = [
  /* 1. The buzzer: red X slams in, bulbs flash red, crowd groans. */
  { id: "buzzer", word: "Wrong!", run(K, o) {
    if (o.sound) K.play("buzzer", { delay: o.lead });
    K.add("gs-flash red", "", 1000);
    if (!o.calm) { K.canvas(1.0, (x, t, s) => { if (!s.b) s.b = K.bulbs(s); K.drawBulbs(x, s, t, "red", 1); }); K.shake(o.target, 12); }
    K.add("gs-banner bad", `<svg class="gs-x" viewBox="0 0 100 100"><path d="M22 22 78 78M78 22 22 78"/></svg>${o.word ? ink(o.word) : ""}${o.sub ? `<div class="gs-sub">${K_esc(o.sub)}</div>` : ""}`, 1500);
  } },

  /* 2. Sad trombone: wah, wah, wah, waaah. The colour drains out and the word droops. */
  { id: "trombone", word: "Oops!", run(K, o) {
    if (o.sound) K.play("wrong", { delay: o.lead });
    if (!o.calm) K.anim(o.target, [{ filter: "none" }, { filter: "grayscale(.9) brightness(.7)", offset: 0.15 }, { filter: "grayscale(.9) brightness(.7)", offset: 0.85 }, { filter: "none" }], 2400);
    K.banner("bad gs-droop gs-blue", o.word, o.sub, 2300);
  } },

  /* 3. Foghorn: a huge low honk and grey fog rolls across the screen. */
  { id: "foghorn", word: "Nope!", run(K, o) {
    if (o.sound) K.play("foghorn", { delay: o.lead });
    if (!o.calm) { K.shake(o.target, 6); K.canvas(2.4, (x, t, s) => {
      if (!s.f) s.f = Array.from({ length: 22 }, (_, i) => ({ left: i % 2 === 0, y: Math.random() * s.h, r: rnd(160, 320), v: rnd(0.35, 0.6) * s.w }));
      for (const f of s.f) { const p = Math.min(1, t / 1.0), X = f.left ? -f.r + f.v * p : s.w + f.r - f.v * p, al = 0.5 * Math.min(1, t / 0.3) * Math.min(1, (2.4 - t) / 0.6);
        const g = x.createRadialGradient(X, f.y, 0, X, f.y, f.r); g.addColorStop(0, `rgba(150,150,155,${al})`); g.addColorStop(1, "rgba(150,150,155,0)"); x.fillStyle = g; x.fillRect(X - f.r, f.y - f.r, f.r * 2, f.r * 2); }
    }); }
    K.banner("bad gs-grey gs-honk", o.word, o.sub, 2000);
  } },

  /* 4. Glass crack: the screen cracks from the middle and shards fall. */
  { id: "glass", word: "Shattered!", run(K, o) {
    if (o.sound) K.play("glass", { delay: o.lead });
    K.add("gs-flash white", "", 300);
    if (!o.calm) { K.shake(o.target, 8); K.canvas(2.2, (x, t, s) => {
      if (!s.l) { const cx = s.w / 2 + rnd(-80, 80), cy = s.h * 0.45; s.l = []; s.cx = cx; s.cy = cy;
        for (let i = 0; i < 16; i++) { let a = (i / 16) * 6.283 + rnd(-0.15, 0.15), X = cx, Y = cy; const pts = [[X, Y]]; const L = rnd(0.35, 0.8) * Math.max(s.w, s.h);
          for (let d = 0; d < L; d += rnd(30, 70)) { a += rnd(-0.35, 0.35); X += Math.cos(a) * 50; Y += Math.sin(a) * 50; pts.push([X, Y]); } s.l.push(pts); }
        s.rings = [60, 130, 230].map((r) => ({ r, k: Math.random() })); s.sh = Array.from({ length: 26 }, () => ({ x: cx + rnd(-200, 200), y: cy + rnd(-120, 120), vx: rnd(-80, 80), r: rnd(6, 18), rot: Math.random() * 6, vr: rnd(-6, 6), d: rnd(0.1, 0.5) })); }
      const al = Math.min(1, (2.2 - t) / 0.5), grow = Math.min(1, t / 0.18);
      x.globalAlpha = al; x.strokeStyle = "rgba(235,245,255,.85)"; x.lineWidth = 2; x.shadowColor = "rgba(180,220,255,.9)"; x.shadowBlur = 6;
      for (const pts of s.l) { x.beginPath(); const n = Math.max(2, Math.ceil(pts.length * grow)); for (let i = 0; i < n; i++) i ? x.lineTo(pts[i][0], pts[i][1]) : x.moveTo(pts[i][0], pts[i][1]); x.stroke(); }
      for (const r of s.rings) { x.beginPath(); for (let i = 0; i <= 16; i++) { const a = (i / 16) * 6.283, rr = r.r * (0.85 + 0.3 * Math.sin(i * 3 + r.k * 9)) * grow; i ? x.lineTo(s.cx + Math.cos(a) * rr, s.cy + Math.sin(a) * rr) : x.moveTo(s.cx + Math.cos(a) * rr, s.cy + Math.sin(a) * rr); } x.stroke(); }
      x.shadowBlur = 0; x.fillStyle = "rgba(220,235,255,.55)";
      for (const p of s.sh) { const tt = t - p.d; if (tt < 0) continue; x.save(); x.translate(p.x + p.vx * tt, p.y + 600 * tt * tt); x.rotate(p.rot + p.vr * tt); x.beginPath(); x.moveTo(0, -p.r); x.lineTo(p.r * 0.7, p.r * 0.5); x.lineTo(-p.r * 0.6, p.r * 0.3); x.closePath(); x.fill(); x.restore(); }
    }); }
    K.banner("bad gs-ice", o.word, o.sub, 1900);
  } },

  /* 5. Trapdoor: a clunk, a slide-whistle fall, and the whole screen drops away and bounces back. */
  { id: "trapdoor", word: "Down you go!", run(K, o) {
    if (o.sound) K.play("trapdoor", { delay: o.lead });
    if (!o.calm) K.anim(o.target, [{ transform: "none" }, { transform: "perspective(900px) rotateX(-8deg) translateY(4px)", offset: 0.08 }, { transform: "perspective(900px) rotateX(30deg) translateY(85vh)", offset: 0.45, easing: "ease-in" },
      { transform: "translateY(-30vh)", offset: 0.46 }, { transform: "translateY(0)", offset: 0.7, easing: "ease-out" }, { transform: "translateY(-14px)", offset: 0.8 }, { transform: "none" }], 1900);
    K.banner("bad gs-fall", o.word, o.sub, 2000);
  } },

  /* 6. Lights out: the power fails, bulbs pop off one by one and one spotlight is left on the answer. */
  { id: "lightsout", word: "Lights out!", run(K, o) {
    if (o.sound) K.play("power", { delay: o.lead });
    if (!o.calm) K.canvas(1.0, (x, t, s) => { if (!s.b) s.b = K.bulbs(s); const left = 1 - t / 0.8; x.globalAlpha = 1;
      for (const b of s.b) { const on = (b[2] * 0.618) % 1 < left; x.fillStyle = on ? "#fff4d6" : "rgba(80,70,60,.5)"; x.beginPath(); x.arc(b[0], b[1], 7, 0, 6.283); x.fill(); } });
    K.add("gs-dark", "", 2300);
    K.banner("bad gs-spot", o.word, o.sub, 2200);
  } },

  /* 7. Klaxon: whooping alarm and spinning red police-style lights. */
  { id: "klaxon", word: "Wrong answer!", run(K, o) {
    if (o.sound) K.play("klaxon", { delay: o.lead });
    K.add("gs-flash red", "", 1000);
    if (!o.calm) { K.add("gs-siren l", "", 1700); K.add("gs-siren r", "", 1700); }
    K.banner("bad gs-alarm", o.word, o.sub, 1700);
  } },

  /* 8. Splat: a squelch, a boo, and tomatoes splatter across the screen and slide down. */
  { id: "splat", word: "Splat!", run(K, o) {
    if (o.sound) K.play("splat", { delay: o.lead });
    if (!o.calm) { K.shake(o.target, 7);
      const blob = (i) => { const col = pick(["#c8202f", "#d83a2a", "#b51a28"]), n = 11, r = rnd(60, 120), pts = Array.from({ length: n }, (_, k) => { const a = (k / n) * 6.283, rr = r * rnd(0.7, 1.25); return `${(150 + Math.cos(a) * rr).toFixed(0)},${(150 + Math.sin(a) * rr).toFixed(0)}`; }).join(" ");
        const drops = Array.from({ length: 7 }, () => { const a = Math.random() * 6.283, d = r * rnd(1.25, 1.6); return `<circle cx="${(150 + Math.cos(a) * d).toFixed(0)}" cy="${(150 + Math.sin(a) * d).toFixed(0)}" r="${rnd(6, 16).toFixed(0)}"/>`; }).join("");
        return `<svg class="gs-splat" style="left:${rnd(5, 70)}vw;top:${rnd(5, 55)}vh;animation-delay:${i * 0.18}s,${i * 0.18 + 0.5}s" viewBox="0 0 300 300"><g fill="${col}"><polygon points="${pts}" stroke-linejoin="round" stroke-width="30" stroke="${col}"/>${drops}</g><ellipse cx="125" cy="125" rx="26" ry="16" fill="rgba(255,255,255,.25)"/></svg>`; };
      K.add("gs-splats", blob(0) + blob(1) + blob(2), 2400); }
    K.banner("bad", o.word, o.sub, 1900);
  } },

  /* 9. Boing: a cartoon spring sound and the whole screen wobbles like jelly. */
  { id: "boing", word: "Not quite!", run(K, o) {
    if (o.sound) K.play("boing", { delay: o.lead });
    if (!o.calm) K.anim(o.target, [{ transform: "none" }, { transform: "scale(1.06,.9)" }, { transform: "scale(.94,1.08)" }, { transform: "scale(1.04,.95)" }, { transform: "scale(.97,1.03)" }, { transform: "scale(1.01,.99)" }, { transform: "none" }], 1000);
    K.banner("bad gs-boing", o.word, o.sub, 1800);
  } },

  /* 10-12. The realistic ones (fx-wrong-real.js): a wax seal stamped with a gold X, the house lights going down
     to a red light through stage haze, and the film burning through in the projector. */
  ...["waxseal", "houselights", "filmburn"].map((id) => ({ id, word: "", run(K, o) {
    const C = REAL[id], el = o.target, prev = el ? [el.style.transform, el.style.filter] : null;
    if (o.sound) K.play(REAL_SOUND[id], { delay: o.lead });
    K.canvas(C.T, (x, t, s) => { if (!s.init) { s.init = 1; s.sub = o.sub; s.target = el; s.T = C.T; } C.frame.call(C, x, t, s); });
    if (el) setTimeout(() => { el.style.transform = prev[0]; el.style.filter = prev[1]; }, C.T * 1000 + 80);
  } })),
];

export function setEscape(fn) { K_esc = fn; }
