// Final Reel: the board game from The Collection, with general knowledge categories.
// Pick your piece, roll the dice and move round the reel (either way). Land on a big icon space and answer right
// to win that category's piece. Any right answer means you roll again. Fill your reel, then land on a big icon
// space for the final question. 1 to 8 players; a computer player joins when one person plays alone.
// With phones in the room, each player rolls, picks a way and answers on their own phone.
import { CATS, catIcon, COLORS, VILLAINS, TOKENS, TOKEN_DEFS, TOKEN_BY_ID } from "../data/reel.js";
import { QUESTIONS } from "../data/questions.js";
import { BRAND } from "../brand.js";
import { party } from "../lib/party.js";
import { getBoard, submitScore, boardTable } from "../lib/scores.js";
import { recordScore } from "../lib/util.js";

const MAX_PLAYERS = 8;
const LS_KEY = "gamesroom:reel:game", LS_SEEN = "gamesroom:reel:seen", LS_SETUP = "gamesroom:reel:setup";
const NSP = 42, STEP = 360 / NSP;

/* Every question, tagged with its category. */
const ALL = [];
for (const c of CATS) for (const s of c.subjects) (QUESTIONS[s] || []).forEach((q, i) =>
  ALL.push({ id: `${s}:${i}`, c: c.id, d: q.d || 2, q: q.q, a: [q.a, ...q.w], why: q.why }));

/* The board: 42 spaces round a film reel. Each sixth starts with a big piece space; one roll-again space each. */
const SPACES = (() => {
  const a = [];
  for (let k = 0; k < 6; k++) {
    a.push({ t: "piece", c: k });
    a.push({ t: "cat", c: (k + 1) % 6 }, { t: "cat", c: (k + 2) % 6 });
    a.push({ t: "roll" });
    a.push({ t: "cat", c: (k + 3) % 6 }, { t: "cat", c: (k + 4) % 6 }, { t: "cat", c: (k + 5) % 6 });
  }
  return a;
})();

const ICON = {
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
  spin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/></svg>',
  die: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
};

/* ---------- small helpers ---------- */
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const lsGet = (k) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } };
const lsSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
const catById = (id) => CATS.find((c) => c.id === id) || CATS[0];
const tokenAt = (p) => (TOKEN_BY_ID[p.tok] ? p.tok : TOKENS[p.color % TOKENS.length].id);
const tokenSvg = (id) => (TOKEN_BY_ID[id] || TOKENS[0]).s;
const polar = (r, a) => { const t = (a - 90) * Math.PI / 180; return { x: 500 + r * Math.cos(t), y: 500 + r * Math.sin(t) }; };
const icon = (id, fg, bg) => `<svg viewBox="-30 -30 60 60" aria-hidden="true">${catIcon(id, fg, bg)}</svg>`;
function arc(cx, cy, R, r, a0, a1) {
  const pt = (rad, a) => { const t = (a - 90) * Math.PI / 180; return (cx + rad * Math.cos(t)).toFixed(2) + " " + (cy + rad * Math.sin(t)).toFixed(2); };
  const big = a1 - a0 > 180 ? 1 : 0;
  return `M${pt(R, a0)} A${R} ${R} 0 ${big} 1 ${pt(R, a1)} L${pt(r, a1)} A${r} ${r} 0 ${big} 0 ${pt(r, a0)} Z`;
}
function ringSvg(pieces) {
  let s = '<svg viewBox="0 0 100 100" aria-hidden="true">';
  CATS.forEach((c, i) => { s += `<path d="${arc(50, 50, 48, 22, i * 60 + 2, (i + 1) * 60 - 2)}" fill="${pieces && pieces[c.id] ? c.color : "#2a2a2e"}"/>`; });
  return s + '<circle cx="50" cy="50" r="18" fill="#141416"/></svg>';
}
let BOARD_SVG = null;
function boardSvg() {
  if (BOARD_SVG) return BOARD_SVG;
  let s = '<svg class="fr-bsvg" viewBox="0 0 1000 1000" aria-hidden="true"><defs>' +
    '<radialGradient id="frHub" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#1f1f23"/><stop offset="1" stop-color="#09090a"/></radialGradient></defs>';
  s += '<circle cx="500" cy="500" r="498" fill="#0b0b0c" stroke="rgba(212,176,122,.35)" stroke-width="2"/>';
  for (let i = 0; i < NSP; i++) {
    const sp = SPACES[i], a = i * STEP, a0 = a - STEP / 2 + 0.5, a1 = a + STEP / 2 - 0.5;
    let R = 482, r = 388, fill, extra = "";
    if (sp.t === "piece") { R = 494; r = 372; fill = CATS[sp.c].color; } else if (sp.t === "roll") fill = "#1c1c20"; else fill = CATS[sp.c].color;
    s += `<path id="fr-sp-${i}" class="sp${sp.t === "roll" ? " roll" : ""}" data-a="go-sp" data-i="${i}" d="${arc(500, 500, R, r, a0, a1)}" fill="${fill}"` +
      (sp.t === "cat" ? ' fill-opacity=".78"' : "") + (sp.t === "roll" ? ' stroke="rgba(212,176,122,.55)" stroke-width="2"' : "") + "/>";
    const p = polar((R + r) / 2, a);
    if (sp.t === "piece") extra = `<g transform="scale(.75)">${catIcon(CATS[sp.c].id, "rgba(10,10,12,.82)", fill)}</g>`;
    else if (sp.t === "roll") extra = '<rect x="-17" y="-17" width="34" height="34" rx="7" fill="#f4f1ea"/><circle cx="-8" cy="-8" r="3.6" fill="#111"/><circle cx="0" cy="0" r="3.6" fill="#111"/><circle cx="8" cy="8" r="3.6" fill="#111"/>';
    if (extra) s += `<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})${sp.t === "roll" ? ` rotate(${a.toFixed(1)})` : ""}" pointer-events="none">${extra}</g>`;
  }
  // film-strip band with sprocket holes
  s += '<circle cx="500" cy="500" r="352" fill="#151518"/>';
  for (let h = 0; h < 60; h++) { const hp = polar(338, h * 6); s += `<rect x="-7" y="-5" width="14" height="10" rx="2" fill="#070708" transform="translate(${hp.x.toFixed(1)} ${hp.y.toFixed(1)}) rotate(${h * 6})"/>`; }
  s += '<circle cx="500" cy="500" r="318" fill="url(#frHub)" stroke="rgba(212,176,122,.4)" stroke-width="2"/>';
  // six reel holes, in the category colours (they fill in as the current player wins pieces)
  CATS.forEach((c, k) => { const cp = polar(250, k * 60 + 30); s += `<g class="hole" data-c="${c.id}" transform="translate(${cp.x.toFixed(1)} ${cp.y.toFixed(1)})"><circle r="34" fill="#070708" stroke="${c.color}" stroke-opacity=".55" stroke-width="3"/></g>`; });
  BOARD_SVG = s + "</svg>";
  return BOARD_SVG;
}
const PIPS = { 1: [[50, 50]], 2: [[27, 27], [73, 73]], 3: [[25, 25], [50, 50], [75, 75]], 4: [[27, 27], [73, 27], [27, 73], [73, 73]], 5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]], 6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]] };
const FACE_ROT = { 1: [0, 0], 6: [0, 180], 2: [0, -90], 5: [0, 90], 3: [-90, 0], 4: [90, 0] };
function dieHtml(v) {
  let h = "";
  for (const f of [1, 6, 2, 5, 3, 4]) h += `<div class="f f${f}">${PIPS[f].map((p) => `<i style="left:${p[0]}%;top:${p[1]}%"></i>`).join("")}</div>`;
  const r = FACE_ROT[v || 1];
  return `<div class="fr-dicebox" id="fr-dicebox"><div class="fr-die" id="fr-die" style="transform:rotateX(${r[0] - 18}deg) rotateY(${r[1] + 24}deg)">${h}</div><div class="fr-dshadow"></div></div>`;
}

/* ---------- sound: little Web Audio effects, no files ---------- */
let AC = null;
const actx = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); return AC; } catch { return null; } };
let soundOn = () => true;
function tone(freqs, dur, type, vol) {
  if (!soundOn()) return;
  const ac = actx(); if (!ac) return;
  const t0 = ac.currentTime;
  freqs.forEach((f, i) => {
    const o = ac.createOscillator(), g = ac.createGain(), st = t0 + i * dur * 0.8;
    o.type = type || "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, st); g.gain.exponentialRampToValueAtTime(vol || 0.12, st + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, st + dur);
    o.connect(g); g.connect(ac.destination); o.start(st); o.stop(st + dur + 0.05);
  });
}
const sndRight = () => tone([523, 659, 784], 0.16, "triangle", 0.14);
const sndWrong = () => tone([220, 165], 0.22, "sawtooth", 0.06);
const sndTick = () => tone([1200], 0.03, "square", 0.025);
const sndWin = () => tone([523, 659, 784, 1046, 784, 1046], 0.18, "triangle", 0.14);
let NOISE = null;
function noiseHit(ac, t, dur, type, f0, f1, peak) {
  if (!NOISE) { const n = ac.sampleRate * 2; NOISE = ac.createBuffer(1, n, ac.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(); s.buffer = NOISE; s.loop = true;
  const f = ac.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(ac.destination); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
function sndBoom() {
  if (!soundOn()) return; const ac = actx(); if (!ac) return; const t = ac.currentTime + 0.01;
  noiseHit(ac, t, 1.3, "lowpass", 1800, 90, 0.45);
  const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(32, t + 0.9);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 1);
}
function sndFanfare() {
  if (!soundOn()) return; const ac = actx(); if (!ac) return;
  tone([392, 392, 523, 659], 0.16, "sawtooth", 0.08);
  setTimeout(() => tone([523, 659, 784, 1046], 0.35, "triangle", 0.12), 650);
  const t = ac.currentTime + 0.05;
  for (let i = 0; i < 260; i++) { const at = Math.pow(Math.random(), 1.35) * 3; noiseHit(ac, t + at, 0.04 + Math.random() * 0.03, "bandpass", 900 + Math.random() * 2200, 0, 0.03 + Math.random() * 0.04); }
}

/* ---------- celebrations ---------- */
const GOLDS = ["#f0d9a8", "#d4b07a", "#e8c66a", "#fff1c9", "#b88a3e"];
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function canvasFx(T, draw) {
  if (reduced()) return;
  const dpr = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight, cv = document.createElement("canvas");
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;z-index:200;pointer-events:none`;
  document.body.append(cv);
  const x = cv.getContext("2d"); x.scale(dpr, dpr);
  let t0 = 0; const st = { w, h };
  const step = (now) => {
    if (!t0) t0 = now;
    const t = (now - t0) / 1000;
    x.clearRect(0, 0, w, h);
    if (t > T) { cv.remove(); return; }
    x.save(); draw(x, t, st); x.restore();
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function cheerWord(txt, ms, sub, badge) {
  const w = document.createElement("div");
  w.className = "fr-cheer" + (badge ? " congrats" : "");
  w.setAttribute("aria-live", "polite");
  w.innerHTML = (badge || "") + (txt ? `<b>${esc(txt)}</b>` : "") + (sub ? `<span>${esc(sub)}</span>` : "");
  document.body.append(w);
  setTimeout(() => w.classList.add("out"), ms - 300);
  setTimeout(() => w.remove(), ms);
}
let cheerN = Math.floor(Math.random() * 2);
function cheer() {
  cheerN = (cheerN + 1) % 2;
  if (cheerN === 0) {
    // gold confetti burst from the middle
    canvasFx(1.6, (x, t, s) => {
      if (!s.p) {
        s.p = []; const m = Math.min(s.w, s.h);
        for (let i = 0; i < 140; i++) { const a = Math.random() * Math.PI * 2, v = (0.35 + Math.random() * 0.75) * m * 1.3; s.p.push({ vx: Math.cos(a) * v, vy: Math.sin(a) * v - m * 0.5, r: Math.random() * 6, vr: (Math.random() - 0.5) * 14, c: GOLDS[i % 5], w: 7 + Math.random() * 8, h: 4 + Math.random() * 5 }); }
      }
      x.globalAlpha = Math.min(1, (1.6 - t) / 0.4);
      s.p.forEach((p, k) => {
        const dr = Math.exp(-2.2 * t), px = s.w / 2 + p.vx * (1 - dr) / 2.2, py = s.h / 2 + p.vy * (1 - dr) / 2.2 + 260 * t * t;
        x.save(); x.translate(px, py); x.rotate(p.r + p.vr * t); x.scale(1, Math.cos(t * 9 + k)); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore();
      });
    });
  } else {
    // marquee lights chase round the screen edge, with gold glitter falling
    canvasFx(1.6, (x, t, s) => {
      if (!s.b) {
        s.b = []; const gap = 40, m = gap / 2; let i = 0;
        for (let X = m; X < s.w - m; X += gap) s.b.push([X, m, i++]);
        for (let Y = m; Y < s.h - m; Y += gap) s.b.push([s.w - m, Y, i++]);
        for (let X = s.w - m; X > m; X -= gap) s.b.push([X, s.h - m, i++]);
        for (let Y = s.h - m; Y > m; Y -= gap) s.b.push([m, Y, i++]);
        s.g = Array.from({ length: 70 }, (_, k) => ({ x: Math.random() * s.w, y: -Math.random() * s.h * 0.5, v: s.h * (0.4 + Math.random() * 0.5), c: GOLDS[k % 5], r: 1.5 + Math.random() * 2.5, ph: Math.random() * 6 }));
      }
      const fade = Math.max(0, Math.min(1, t / 0.12, (1.6 - t) / 0.35)), chase = Math.floor(t * 14), all = (t > 0.9 && t < 1.05) || (t > 1.15 && t < 1.3);
      x.globalAlpha = fade; x.globalCompositeOperation = "lighter";
      for (const b of s.b) {
        const on = all || (b[2] + chase) % 3 === 0;
        if (on) { const g = x.createRadialGradient(b[0], b[1], 0, b[0], b[1], 24); g.addColorStop(0, "rgba(255,226,150,.9)"); g.addColorStop(1, "rgba(255,200,90,0)"); x.fillStyle = g; x.fillRect(b[0] - 24, b[1] - 24, 48, 48); }
        x.fillStyle = on ? "#fff4d6" : "rgba(212,176,122,.35)"; x.beginPath(); x.arc(b[0], b[1], 6, 0, 6.283); x.fill();
      }
      for (const p of s.g) { x.globalAlpha = fade * (0.5 + 0.5 * Math.sin(t * 18 + p.ph)); x.fillStyle = p.c; x.beginPath(); x.arc(p.x + Math.sin(t * 2 + p.ph) * 20, p.y + p.v * t, p.r, 0, 6.283); x.fill(); }
    });
  }
  cheerWord("Correct", 1500);
}
/* Wrong answer: a short action-movie fireball and a little camera shake. */
function boom(shakeEl) {
  sndBoom();
  if (shakeEl && shakeEl.animate && !reduced()) shakeEl.animate([{ transform: "translate(0,0)" }, { transform: "translate(-9px,6px)" }, { transform: "translate(8px,-5px)" }, { transform: "translate(-5px,-4px)" }, { transform: "translate(3px,3px)" }, { transform: "translate(0,0)" }], { duration: 420, easing: "ease-out" });
  const sprite = (stops) => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach((s) => g.addColorStop(s[0], s[1])); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; };
  const spr = sprite([[0, "rgba(255,250,220,1)"], [0.25, "rgba(255,200,80,.95)"], [0.55, "rgba(255,110,20,.55)"], [1, "rgba(200,30,0,0)"]]);
  const smk = sprite([[0, "rgba(40,34,32,.75)"], [0.6, "rgba(30,26,25,.35)"], [1, "rgba(20,18,18,0)"]]);
  canvasFx(1.45, (x, t, s) => {
    const H = { x: s.w / 2, y: s.h / 2 }, U = Math.min(s.w, s.h) * 0.9 / 1000, T = 1.45;
    if (!s.f) {
      s.f = Array.from({ length: 56 }, () => ({ a: Math.random() * 6.283, v: 60 + Math.random() * 260, r0: 90 + Math.random() * 90, d: Math.random() * 0.14 }));
      s.k = Array.from({ length: 18 }, () => ({ a: Math.random() * 6.283, v: 60 + Math.random() * 160, r0: 90 + Math.random() * 90 }));
    }
    for (const p of s.k) {
      const e = 1 - Math.pow(1 - Math.min(1, t / T), 2), al = Math.min(1, t / 0.35) * (1 - Math.max(0, (t - 0.75) / (T - 0.75))), rr = (p.r0 + 180 * e) * U;
      x.globalAlpha = Math.max(0, al) * 0.9;
      x.drawImage(smk, H.x + Math.cos(p.a) * p.v * e * U - rr, H.y + (Math.sin(p.a) * p.v * e - 120 * t) * U - rr, rr * 2, rr * 2);
    }
    x.globalCompositeOperation = "lighter";
    for (const p of s.f) {
      const tt = Math.max(0, t - p.d), f = Math.min(1, tt / 0.9), e = 1 - Math.pow(1 - f, 3), al = tt <= 0 ? 0 : Math.min(1, tt / 0.06) * Math.pow(1 - f, 1.6), rr = p.r0 * (0.5 + 1.1 * e) * U;
      x.globalAlpha = al;
      x.drawImage(spr, H.x + Math.cos(p.a) * p.v * e * U - rr, H.y + (Math.sin(p.a) * p.v * e - 70 * tt) * U - rr, rr * 2, rr * 2);
    }
    if (t < 0.95) { const cf = t / 0.95, rr = (200 + 260 * Math.sqrt(cf)) * U; x.globalAlpha = 0.9 * (1 - cf); x.drawImage(spr, H.x - rr, H.y - rr - 40 * t * U, rr * 2, rr * 2); }
    if (t < 0.28) { const rr = (140 + 380 * (t / 0.28)) * U; x.globalAlpha = 1 - t / 0.28; x.drawImage(spr, H.x - rr, H.y - rr, rr * 2, rr * 2); }
  });
}
/* Theatre curtains close, something happens behind them, then they open. */
function curtain(during) {
  if (reduced()) { during(); return; }
  let el = document.getElementById("fr-curtain");
  if (!el) {
    el = document.createElement("div"); el.id = "fr-curtain"; el.className = "fr-curtain"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<div class="stage"></div><div class="panel left"><div class="velvet"></div><div class="edge"></div></div><div class="panel right"><div class="velvet"></div><div class="edge"></div></div>';
    document.body.append(el);
  }
  el.className = "fr-curtain on";
  void el.offsetWidth;
  el.classList.add("closing");
  setTimeout(() => {
    Promise.resolve(during()).then(() => {
      el.classList.remove("closing"); el.classList.add("closed"); void el.offsetWidth;
      el.classList.remove("closed"); el.classList.add("opening");
      setTimeout(() => { el.className = "fr-curtain"; }, 1100);
    });
  }, 1000);
}
function congrats(cat, name) {
  curtain(() => {
    sndFanfare();
    cheerWord("", 2600, `${name} piece won`, `<i class="fr-cbadge" style="background:${cat.color}">${icon(cat.id, "rgba(10,10,12,.85)", cat.color)}</i>`);
    return new Promise((r) => setTimeout(r, 2200));
  });
}

/* ---------- the game ---------- */
export default function play(root, game) {
  let G = lsGet(LS_KEY);                                  // the game in progress (saved, so it can be resumed)
  if (G && (!G.players || G.winner != null)) G = null;
  const UI = { screen: "setup", setup: null, timer: null, bstate: "roll", q: null, edit: -1, cpuTok: 0, alive: true, pending: null };
  soundOn = () => (G ? G.opts.sound : !UI.setup || UI.setup.opts.sound);

  const el = document.createElement("div");
  el.className = "fr"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", game.name);
  el.innerHTML = TOKEN_DEFS + '<div id="fr-body"></div>';
  const body = el.querySelector("#fr-body");
  root.replaceChildren(el);
  document.documentElement.classList.add("fr-open");
  const $ = (sel) => el.querySelector(sel);

  /* Seen questions are remembered across games so they don't come round again too soon. */
  const seenMap = () => lsGet(LS_SEEN) || {};
  const markSeen = (id) => { const s = seenMap(); s[id] = Date.now(); lsSet(LS_SEEN, s); };
  const saveGame = () => lsSet(LS_KEY, G && G.winner == null ? G : null);
  const needed = () => (G && G.opts.len === "quick" ? 3 : CATS.length);
  const countPieces = (p) => Object.values(p.pieces).filter(Boolean).length;
  const isCpu = (p) => !!(p && p.cpu);
  const cpuNow = () => !!(G && G.winner == null && isCpu(G.players[G.turn]));
  const remoteNow = () => !!(G && G.winner == null && G.players[G.turn].remote);

  /* ---------- phones ---------- */
  const phonesOn = () => !!party.room;
  const online = () => party.online();
  function phoneCancel() { if (UI.pending) { UI.pending(); UI.pending = null; } }
  function phoneAsk(p, prompt, onValue) {
    phoneCancel();
    if (!phonesOn() || !p.remote) return;
    const room = party.room, id = Math.random().toString(36).slice(2, 9);
    const on = (e) => {
      const { pid, msg } = e.detail;
      if (pid !== p.id || !msg || msg.t !== "answer" || msg.id !== id) return;
      phoneCancel();
      room.to(p.id, { t: "wait", text: "Eyes on the TV." });
      onValue(msg.value);
    };
    room.addEventListener("from", on);
    UI.pending = () => room.removeEventListener("from", on);
    room.to(p.id, { t: "ask", id, ...prompt });
  }
  function phonesWait(text, except) {
    if (!phonesOn() || !G) return;
    for (const p of G.players) if (p.remote && p !== except) party.room.to(p.id, { t: "wait", text });
  }

  /* ---------- question picking ---------- */
  function pickQuestion(catId) {
    const cp = G.players[G.turn], seen = seenMap(), diff = cp && cp.kid ? "easy" : G.opts.diff, used = G.used;
    const ok = (q, useDiff, useSeen) => {
      if (q.c !== catId || used[q.id]) return false;
      if (useDiff && diff === "easy" && q.d > 1) return false;
      if (useDiff && diff === "hard" && q.d < 2) return false;
      if (useDiff && diff === "medium" && q.d > 2) return false;
      if (useSeen && seen[q.id]) return false;
      return true;
    };
    for (const [d, s] of [[true, true], [false, true], [true, false], [false, false]]) {
      const pool = ALL.filter((q) => ok(q, d, s));
      if (pool.length) return pool[Math.floor(Math.random() * pool.length)];
    }
    for (const q of ALL) if (q.c === catId) delete G.used[q.id]; // every question used this game: start the category again
    return ALL.find((q) => q.c === catId) || null;
  }

  /* ---------- rendering ---------- */
  function shell(crumb, inner) {
    const showMenu = G && (UI.screen === "board" || UI.screen === "question");
    return `<div class="fr-wash"></div><div class="fr-in"><div class="fr-bar"><a class="fr-brand" href="#/" aria-label="${esc(BRAND.name)}, all games">${esc(BRAND.light)} <b>${esc(BRAND.bold)}</b></a><div class="fr-crumb">${esc(crumb)}</div><div class="fr-sp"></div>` +
      (showMenu ? `<button type="button" class="fr-x" data-a="menu" aria-label="Players and options" title="Players and options" data-f>${ICON.menu}</button>` : "") +
      `<button type="button" class="fr-x" data-a="close" aria-label="All games" title="All games" data-f>${ICON.x}</button></div>${inner}<div class="fr-toast" id="fr-toast"></div></div>`;
  }
  function paint(html) { body.innerHTML = html; el.scrollTop = 0; }
  function focusFirst(sel) {
    const t = el.querySelector(sel) || el.querySelector("[data-f]");
    if (t) try { t.focus({ preventScroll: true }); } catch { t.focus(); }
  }
  let toastT = 0;
  function toast(html) {
    const t = $("#fr-toast"); if (!t) return;
    t.innerHTML = html; t.className = "fr-toast on";
    clearTimeout(toastT); toastT = setTimeout(() => { t.className = "fr-toast"; }, 1800);
  }
  const avatar = (p) => `<div class="fr-av fr-tokav" style="background:${COLORS[p.color % COLORS.length].c}">${tokenSvg(tokenAt(p))}</div>`;
  function seg(key, opts, cur) {
    return '<div class="fr-seg" role="group">' + opts.map(([v, label]) =>
      `<button type="button" data-f data-a="opt" data-k="${key}" data-v="${v}" class="${String(cur) === String(v) ? "on" : ""}">${esc(label)}</button>`).join("") + "</div>";
  }

  /* Setup: players and options */
  function defaultSetup() {
    const s = lsGet(LS_SETUP);
    const opts = (s && s.opts) || { len: "classic", timer: 20, diff: "medium", sound: true };
    if (party.active) {
      // Phones in the room are the players; they keep the pieces they picked last time.
      const prev = (s && s.players) || [];
      return { phones: true, opts, players: online().map((o, i) => {
        const old = prev.find((p) => p.pid === o.pid);
        return { name: o.name, pid: o.pid, color: o.slot % COLORS.length, tok: old ? old.tok : TOKENS[(o.slot * 3) % TOKENS.length].id, kid: old ? !!old.kid : false };
      }) };
    }
    if (s && s.players && s.players.length && !s.phones) return s;
    return { players: [{ name: "Player 1", color: 0, tok: "vader" }, { name: "Player 2", color: 1, tok: "t800" }], opts };
  }
  function renderSetup() {
    UI.screen = "setup";
    const S = UI.setup;
    if (UI.edit == null || UI.edit >= S.players.length) UI.edit = -1;
    let h = '<div class="fr-row fr-setrow"><div class="fr-col">';
    h += `<h2 class="fr-h1 fr-lgh"><img class="fr-setlogo" src="${esc(game.logo)}" alt="${esc(game.name)}"></h2>`;
    h += '<p class="fr-lead">Pick your piece, roll the dice and move round the reel. Land on a big icon space and answer right to win that category\'s piece. Any right answer means you roll again. Fill your reel, then land on a big icon space for the final question.</p>';
    h += `<div class="fr-setup"><div class="fr-plist${S.players.length > 4 ? " two" : ""}">`;
    S.players.forEach((p, i) => {
      const kid = !!p.kid;
      if (UI.edit === i) {
        h += `<div class="fr-prow editing" data-row="${i}">` +
          `<button type="button" class="fr-picon" data-f data-a="tok" data-i="${i}" title="Change piece" aria-label="Change piece">${tokenSvg(tokenAt(p))}<span class="chg" aria-hidden="true">${ICON.pen}</span></button>` +
          `<div class="pn ped"><input class="fr-name" data-f data-i="${i}" maxlength="14" value="${esc(p.name)}" aria-label="Player ${i + 1} name" autocomplete="off" spellcheck="false"${S.phones ? " readonly" : ""}>` +
          `<div class="fr-seg fr-kid" role="group"><button type="button" data-f data-a="kid" data-i="${i}" data-v="0" class="${kid ? "" : "on"}">Adult</button><button type="button" data-f data-a="kid" data-i="${i}" data-v="1" class="${kid ? "on" : ""}">Child</button></div></div>` +
          `<div class="acts">${S.players.length > 1 && !S.phones ? `<button type="button" class="fr-ib rm" data-f data-a="rm" data-i="${i}" aria-label="Remove player" title="Remove player">${ICON.x}</button>` : ""}` +
          `<button type="button" class="fr-ib ok" data-f data-a="pdone" data-i="${i}" aria-label="Done" title="Done">${ICON.ok}</button></div></div>`;
      } else {
        h += `<div class="fr-prow" role="button" tabindex="0" data-f data-a="pedit" data-i="${i}" data-row="${i}" aria-label="Edit ${esc(p.name)}">` +
          `<span class="fr-picon">${tokenSvg(tokenAt(p))}</span>` +
          `<div class="pn"><b>${esc(p.name)}</b><span class="tag${kid ? " kid" : ""}">${kid ? "Child" : "Adult"}</span></div><span class="ed">Edit</span></div>`;
      }
    });
    if (S.players.length < MAX_PLAYERS && !S.phones) h += `<div class="fr-prow add" role="button" tabindex="0" data-f data-a="add"><span class="fr-picon plus">+</span><div class="pn"><b>Add player</b><span class="pc">${S.players.length} of ${MAX_PLAYERS}</span></div></div>`;
    h += "</div>";
    if (S.phones) h += '<p class="fr-sub fr-cpuhint">Everyone plays on their phone: roll, pick a way and answer on your turn.</p>';
    else if (S.players.length === 1) h += '<p class="fr-sub fr-cpuhint">Playing on your own? A movie villain will join as a computer player.</p>';
    else if (party.room) h += `<p class="fr-sub fr-cpuhint">Want to play on phones? Join room ${esc(party.room.code)} at ${esc(location.host)}/play and they'll show up here.</p>`;
    h += '<p class="fr-sub fr-cpuhint">Children get the easier questions.</p></div></div>';
    h += '<div class="fr-panel"><div class="fr-eyebrow" style="margin-bottom:8px">Game options</div>';
    h += `<div class="fr-opt"><span>Game length</span>${seg("len", [["quick", "Quick · 3"], ["classic", "Full reel · 6"]], S.opts.len)}</div>`;
    h += `<div class="fr-opt"><span>Answer timer</span>${seg("timer", [[0, "Off"], [20, "20s"], [30, "30s"]], S.opts.timer)}</div>`;
    h += `<div class="fr-opt"><span>Difficulty</span>${seg("diff", [["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]], S.opts.diff)}</div>`;
    h += `<div class="fr-opt"><span>Sound</span>${seg("sound", [[1, "On"], [0, "Off"]], S.opts.sound ? 1 : 0)}</div>`;
    h += '<div style="margin-top:22px">';
    const resumable = G && G.winner == null;
    if (resumable) h += `<button type="button" class="fr-btn" data-f data-a="resume">${ICON.play}Resume game</button>`;
    h += `<button type="button" class="fr-btn${resumable ? " ghost" : ""}" data-f data-a="start">${ICON.play}${resumable ? "New game" : "Start game"}</button></div>`;
    h += '<div class="fr-hs"><div class="fr-eyebrow" style="margin-bottom:4px">High scores</div><div id="fr-hs"></div></div>';
    h += "</div></div>";
    paint(shell(game.name, h));
    getBoard(game.id).then((b) => { const box = $("#fr-hs"); if (box) box.replaceChildren(boardTable(b, { limit: 5 })); });
    if (phonesOn()) for (const o of online()) party.room.to(o.pid, { t: "wait", text: "Final Reel is about to start!" });
  }
  function setupEdit(i, sel) { UI.edit = i; renderSetup(); focusFirst(sel || (i >= 0 ? '.fr-prow.editing [data-a="pdone"]' : '[data-a="start"]')); }

  function renderPicker(i) {
    const S = UI.setup, taken = {};
    S.players.forEach((p, j) => { if (j !== i) taken[tokenAt(p)] = p.name; });
    let h = `<div class="fr-eyebrow">Choose your piece</div><h2 class="fr-h1" style="font-size:2.2rem">${esc(S.players[i].name)}</h2><div class="fr-picks">`;
    for (const t of TOKENS) {
      const who = taken[t.id];
      h += `<button type="button" class="fr-pick${tokenAt(S.players[i]) === t.id ? " on" : ""}" data-f data-a="pickTok" data-i="${i}" data-t="${t.id}"${who ? " disabled" : ""}>` +
        `<span class="ti">${t.s}</span><span class="tn">${esc(t.n)}</span>${t.f ? `<span class="tf">${esc(t.f)}</span>` : ""}${who ? `<span class="tw">${esc(who)}</span>` : ""}</button>`;
    }
    h += '</div><div style="margin-top:22px"><button type="button" class="fr-btn ghost" data-f data-a="pickBack">Back</button></div>';
    UI.screen = "picker";
    paint(shell(game.name, h));
    focusFirst(".fr-pick.on");
  }

  /* Board */
  function scoreboard() {
    let h = `<div class="fr-score"><div class="fr-eyebrow" style="margin-bottom:10px">Round ${G.round}</div>`;
    G.players.forEach((p, i) => {
      const n = countPieces(p);
      h += `<div class="fr-srow${i === G.turn ? " turn" : ""}">${avatar(p)}<div style="min-width:0"><div class="nm">${esc(p.name)}</div><div class="pts">` +
        (i === G.turn ? "Your turn · " : "") + (n >= needed() ? "Final question" : `${n} of ${needed()}`) + `</div></div><div class="fr-ring">${ringSvg(p.pieces)}</div></div>`;
    });
    return h + "</div>";
  }
  const missingNames = (p) => CATS.filter((c) => !p.pieces[c.id]).map((c) => c.short);
  function placeTokens(animIdx, animPos) {
    const groups = {};
    G.players.forEach((p, i) => { const pos = i === animIdx ? animPos : p.pos; (groups[pos] = groups[pos] || []).push(i); });
    G.players.forEach((p, i) => {
      const t = $("#fr-bt-" + i); if (!t) return;
      const ps = i === animIdx ? animPos : p.pos, g = groups[ps], n = g.length, k = g.indexOf(i);
      const c = polar(435, ps * STEP);
      let ox = 0, oy = 0;
      if (n > 1) { const a = (k / n) * Math.PI * 2; ox = Math.cos(a) * 26; oy = Math.sin(a) * 26; }
      t.style.left = (c.x + ox) / 10 + "%"; t.style.top = (c.y + oy) / 10 + "%";
      t.className = "fr-btok" + (i === G.turn ? " me" : "") + (n > 1 ? " sm" : "");
    });
  }
  function fillHoles() {
    const p = G.players[G.turn];
    el.querySelectorAll(".fr-bsvg .hole").forEach((g) => {
      const c = catById(g.dataset.c), won = !!p.pieces[c.id], has = g.querySelector(".won");
      if (won && !has) g.insertAdjacentHTML("beforeend", `<g class="won" pointer-events="none"><circle r="34" fill="${c.color}"/><g transform="scale(.82)">${catIcon(c.id, "rgba(10,10,12,.85)", c.color)}</g></g>`);
      if (!won && has) has.remove();
    });
  }
  const spaceLabel = (i) => { const sp = SPACES[i]; return sp.t === "roll" ? "Roll again" : CATS[sp.c].name + (sp.t === "piece" ? " piece" : ""); };
  function renderBoard() {
    UI.screen = "board";
    UI.bstate = UI.bstate === "choose" && G.roll ? "choose" : "roll";
    const p = G.players[G.turn], full = countPieces(p) >= needed(), col = COLORS[p.color % COLORS.length].c;
    const toks = G.players.map((q, i) => `<div class="fr-btok" id="fr-bt-${i}" title="${esc(q.name)}">${tokenSvg(tokenAt(q))}</div>`).join("");
    let h = `<div class="fr-board">${scoreboard()}<div class="fr-stage">`;
    h += `<div class="fr-bwrap"><div class="fr-bsq">${boardSvg()}<div class="fr-btoks" id="fr-btoks">${toks}</div>`;
    h += `<div class="fr-bhub"><div class="fr-eyebrow" style="color:${col}">${esc(p.name)}'s turn</div>${dieHtml(G.lastDie || 5)}<div class="fr-hubmsg" id="fr-hubmsg">` +
      (full ? "Reel full! Land on any big icon space for the final question" : (needed() < CATS.length ? `Need any ${needed() - countPieces(p)} of: ` : "Need: ") + esc(missingNames(p).join(" · "))) + "</div></div>";
    h += '</div></div><div class="fr-ctrl" id="fr-ctrl"></div></div></div>';
    paint(shell(game.name, h));
    placeTokens(-1, 0);
    fillHoles();
    renderCtrl();
  }
  function dirIcon(d) { return `<svg class="fr-arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d > 0 ? '<path d="M5 12h14M13 6l6 6-6 6"/>' : '<path d="M19 12H5M11 6l-6 6 6 6"/>'}</svg>`; }
  function dirButton(i, d) {
    const sp = SPACES[i], col = sp.t === "roll" ? "#f4f1ea" : CATS[sp.c].color;
    const ic = sp.t === "piece" ? `<span class="ic">${icon(CATS[sp.c].id, "#111", col)}</span>` : "";
    const lb = `<span class="lb">${esc(spaceLabel(i))}</span>`;
    return `<button type="button" class="fr-btn ghost fr-dir fill" style="background:${col}" data-f data-a="go" data-i="${i}">` + (d < 0 ? dirIcon(-1) + ic + lb : ic + lb + dirIcon(1)) + "</button>";
  }
  function hl(i) { const e = $("#fr-sp-" + i); if (e) e.classList.add("hl"); }
  function clearHl() { el.querySelectorAll(".fr-bsvg .hl").forEach((e) => e.classList.remove("hl")); }
  function renderCtrl() {
    const c = $("#fr-ctrl"); if (!c) return;
    const p = G.players[G.turn];
    clearHl();
    phoneCancel();
    if (UI.bstate === "choose") {
      const v = G.roll, cw = (p.pos + v) % NSP, ccw = (p.pos - v + NSP) % NSP;
      hl(cw); hl(ccw);
      c.innerHTML = `<div class="fr-rolled" hidden>You rolled <b>${v}</b>. Which way?</div>` + dirButton(ccw, -1) + dirButton(cw, 1);
      focusFirst(".fr-dir");
      if (cpuNow()) { c.innerHTML = `<div class="fr-rolled">${esc(p.name)} rolled <b>${v}</b> and is choosing a way…</div>`; cpuLater(cpuChoose, 1300); }
      else if (p.remote) {
        phonesWait(`${p.name} is choosing a way…`, p);
        phoneAsk(p, { kind: "buttons", q: `You rolled ${v}. Which way?`, buttons: [{ id: "ccw", label: "← " + spaceLabel(ccw) }, { id: "cw", label: spaceLabel(cw) + " →" }] },
          (val) => go(val === "cw" ? cw : ccw));
      }
    } else if (UI.bstate === "roll") {
      if (cpuNow()) { c.innerHTML = `<div class="fr-rolled">${esc(p.name)} is rolling…</div>`; cpuLater(roll, 1200); return; }
      c.innerHTML = `<button type="button" class="fr-btn" data-f data-a="roll" id="fr-roll">${ICON.die}Roll the dice</button>` +
        (p.remote ? `<div class="fr-phone">${esc(p.name)} can roll on their phone.</div>` : "");
      focusFirst("#fr-roll");
      if (p.remote) {
        phonesWait(`${p.name}'s turn`, p);
        phoneAsk(p, { kind: "buttons", q: "Your turn!", buttons: [{ id: "roll", label: "Roll the dice" }] }, () => roll());
      } else phonesWait(`${p.name}'s turn`);
    } else c.innerHTML = '<div class="fr-rolled">&nbsp;</div>';
  }
  function roll() {
    if (UI.bstate !== "roll" || UI.screen !== "board") return;
    UI.bstate = "rolling";
    renderCtrl();
    const v = 1 + Math.floor(Math.random() * 6), r = FACE_ROT[v];
    const die = $("#fr-die"), box = $("#fr-dicebox");
    UI.dieSpin = (UI.dieSpin || 0) + 3;
    if (box) { box.className = "fr-dicebox"; void box.offsetWidth; box.className = "fr-dicebox go"; }
    if (die) die.style.transform = `rotateX(${r[0] - 18 + 360 * UI.dieSpin}deg) rotateY(${r[1] + 24 + 360 * (UI.dieSpin - 1)}deg)`;
    let n = 0;
    const tk = setInterval(() => { if (++n > 9) clearInterval(tk); else sndTick(); }, 110);
    later(() => {
      clearInterval(tk);
      tone([660], 0.08, "triangle", 0.1);
      G.roll = v; G.lastDie = v;
      UI.bstate = "choose";
      saveGame();
      renderCtrl();
    }, 1350);
  }
  function go(dest) {
    if (UI.bstate !== "choose") return;
    const p = G.players[G.turn], v = G.roll, cw = (p.pos + v) % NSP, dir = dest === cw ? 1 : -1;
    if (dest !== cw && dest !== (p.pos - v + NSP) % NSP) return;
    UI.bstate = "moving"; renderCtrl();
    let pos = p.pos, steps = 0;
    const t = setInterval(() => {
      if (!UI.alive) { clearInterval(t); return; }
      pos = (pos + dir + NSP) % NSP; steps++;
      placeTokens(G.turn, pos); tone([420 + steps * 40], 0.05, "sine", 0.05);
      if (steps >= v) { clearInterval(t); p.pos = pos; G.roll = 0; saveGame(); later(() => land(pos), 380); }
    }, 230);
  }
  function land(i) {
    const sp = SPACES[i], p = G.players[G.turn], msg = $("#fr-hubmsg");
    if (sp.t === "roll") {
      tone([523, 784], 0.12, "triangle", 0.1);
      if (msg) msg.innerHTML = "<b>Roll again!</b>";
      toast(ICON.die + " Roll again!");
      UI.bstate = "roll"; renderCtrl(); return;
    }
    const full = countPieces(p) >= needed();
    G.landing = { piece: sp.t === "piece", fin: sp.t === "piece" && full };
    const cat = CATS[sp.c];
    toast(`<i class="fr-dot" style="background:${cat.color}"></i>${esc(cat.name)}${G.landing.fin ? " · Final question!" : sp.t === "piece" && !p.pieces[cat.id] ? " · Piece question" : ""}`);
    later(() => { UI.bstate = "roll"; ask(cat.id); }, 900);
  }

  /* Question */
  function ask(catId) {
    const p = G.players[G.turn], L = G.landing || {}, fin = !!L.fin;
    const q = pickQuestion(catId);
    if (!q) { toast("No questions left in that category"); renderBoard(); return; }
    const answers = shuffle(q.a);
    UI.q = { q, cat: catId, answers, correct: answers.indexOf(q.a[0]), picked: -1, done: false, fin, piece: !!L.piece && !fin && !p.pieces[catId] };
    renderQuestion();
  }
  function renderQuestion() {
    UI.screen = "question";
    const Q = UI.q, q = Q.q, cat = catById(Q.cat), p = G.players[G.turn];
    const art = `<div class="big" style="width:46%;height:auto;position:static">${icon(cat.id, cat.color, "#121214")}</div>`;
    const media = `<div class="fr-media"><div class="fr-art" style="background:radial-gradient(circle at 50% 40%,${hexA(cat.color, 0.16)},#121214 70%)">${art}</div></div>`;
    let h = `<div class="fr-q${Q.done ? " fr-done" : ""}">${media}<div class="fr-col">`;
    h += `<span class="fr-chip solid" style="background:${cat.color}"><span class="ic">${icon(cat.id, "#111", cat.color)}</span>${esc(cat.name)}${Q.fin ? " · Final question" : Q.piece ? " · For the piece" : ""}</span>`;
    h += `<div class="fr-qt">${esc(q.q)}</div><div class="fr-answers">`;
    Q.answers.forEach((a, i) => { h += `<button type="button" class="fr-ans" data-f data-a="ans" data-i="${i}"><span class="k">${"ABCD"[i]}</span><span>${esc(a)}</span><span class="r"></span></button>`; });
    h += '</div><div id="fr-after"></div>';
    if (G.opts.timer) h += '<div class="fr-timer" id="fr-timer"><i></i></div>';
    h += `<div class="fr-foot"><div class="fr-who">${avatar(p)}${esc(p.name)}${isCpu(p) && !Q.done ? " is thinking…" : " answering"}</div><span id="fr-left"></span></div></div></div>`;
    h += `<div class="fr-qwho"><span class="fr-picon">${tokenSvg(tokenAt(p))}</span><div><div class="fr-eyebrow">${isCpu(p) && !Q.done ? "Thinking…" : p.remote ? "Answer on your phone" : "Answering"}</div><b>${esc(p.name)}</b></div></div>`;
    paint(shell(game.name, h));
    phoneCancel();
    if (isCpu(p) && !Q.done) { $(".fr-q").classList.add("fr-cpu"); cpuLater(cpuAnswer, 2200 + Math.random() * 1800); return; }
    focusFirst(".fr-ans");
    startTimer();
    if (p.remote) {
      phonesWait(`${p.name} is answering…`, p);
      phoneAsk(p, { kind: "choice", q: q.q, options: Q.answers, ...(G.opts.timer ? { ms: G.opts.timer * 1000 } : {}) },
        (val) => answer(Q.answers.indexOf(val)));
    } else phonesWait(`${p.name} is answering…`);
  }
  function startTimer() {
    stopTimer();
    if (!G.opts.timer) return;
    const total = G.opts.timer * 1000, t0 = Date.now();
    let last = -1;
    UI.timer = setInterval(() => {
      const left = Math.max(0, total - (Date.now() - t0));
      const bar = $("#fr-timer i"), lbl = $("#fr-left");
      if (bar) bar.style.width = (left / total) * 100 + "%";
      const secs = Math.ceil(left / 1000);
      if (secs !== last) { last = secs; if (lbl) lbl.textContent = secs + " seconds left"; if (secs <= 5 && secs > 0) { sndTick(); const tm = $("#fr-timer"); if (tm) tm.className = "fr-timer low"; } }
      if (left <= 0) { stopTimer(); answer(-1); }
    }, 100);
  }
  function stopTimer() { if (UI.timer) { clearInterval(UI.timer); UI.timer = null; } }

  function answer(i) {
    const Q = UI.q;
    if (!Q || Q.done || UI.screen !== "question") return;
    stopTimer(); phoneCancel();
    Q.done = true; Q.picked = i;
    const right = i === Q.correct, p = G.players[G.turn], cat = catById(Q.cat);
    G.used[Q.q.id] = 1; markSeen(Q.q.id);
    el.querySelectorAll(".fr-ans").forEach((b, k) => {
      const r = b.querySelector(".r");
      if (k === Q.correct) { b.className = "fr-ans ok"; r.textContent = "✓ Correct"; }
      else if (k === i) { b.className = "fr-ans bad"; r.textContent = "✗"; }
      else b.className = "fr-ans dim";
    });
    $(".fr-q")?.classList.add("fr-done");
    const tm = $("#fr-timer"); if (tm) tm.style.visibility = "hidden";
    const lbl = $("#fr-left"); if (lbl) lbl.textContent = "";
    let title, sub = "", nxt;
    if (right) {
      sndRight();
      p.score = (p.score || 0) + 10;
      if (Q.fin) { G.winner = G.turn; p.score += 200; title = `Correct! ${p.name} wins the game!`; nxt = "win"; }
      else if (Q.piece) {
        p.pieces[Q.cat] = 1; p.score += 50;
        title = `Correct! ${p.name} wins the ${cat.name} piece.`;
        sub = countPieces(p) >= needed() ? "That's the reel full. Land on any big icon space for the final question. Roll again." : "Roll again.";
        nxt = "again";
      } else { title = "Correct!"; sub = "Roll again."; nxt = "again"; }
    } else {
      sndWrong();
      title = i < 0 ? "Time's up." : "Not quite.";
      sub = `The answer was ${Q.answers[Q.correct]}.`;
      nxt = "pass";
    }
    Q.next = nxt;
    const fact = Q.q.why ? `<div class="fact">${esc(Q.q.why)}</div>` : "";
    const nextLabel = nxt === "win" ? "See the results" : nxt === "again" ? "Roll again" : "Next player: " + G.players[(G.turn + 1) % G.players.length].name;
    const after = $("#fr-after");
    if (after) after.innerHTML = `<div class="fr-result"><b style="color:${right ? "#7fe0c6" : "#f19aa8"}">${esc(title)}</b>${sub ? `<span class="sub">${esc(sub)}</span>` : ""}${fact}</div>` +
      `<div class="fr-acts"><button type="button" class="fr-btn" data-f data-a="next" id="fr-next">${ICON.play}${esc(nextLabel)}</button></div>`;
    // the celebrations
    if (right && Q.piece) setTimeout(() => congrats(cat, cat.name), 250);
    else if (right && nxt !== "win") cheer();
    else if (!right) boom($(".fr-in"));
    if (nxt === "win") sndWin();
    saveGame();
    if (isCpu(p) && nxt !== "win") cpuLater(() => { if (UI.q === Q) next(); }, Q.piece && right ? 5200 : 3200);
    else if (p.remote) phoneAsk(p, { kind: "buttons", q: right ? "Correct!" : "Not quite.", buttons: [{ id: "next", label: nextLabel }] }, () => { if (UI.q === Q) next(); });
    setTimeout(() => {
      focusFirst("#fr-next");
      const nb = $("#fr-next");
      if (nb && nb.getBoundingClientRect().bottom > innerHeight) nb.scrollIntoView({ block: "end", behavior: "smooth" });
    }, 30);
  }
  function next() {
    const Q = UI.q;
    phoneCancel();
    if (!Q) return renderBoard();
    if (Q.next === "win") { renderWin(); return; }
    if (Q.next === "pass") {
      G.turn = (G.turn + 1) % G.players.length;
      if (G.turn === 0) G.round++;
    }
    UI.q = null;
    saveGame();
    renderBoard();
  }

  /* Winner */
  function renderWin() {
    UI.screen = "win";
    lsSet(LS_KEY, null);
    const w = G.players[G.winner];
    const order = G.players.slice().sort((a, b) => (a === w ? -1 : b === w ? 1 : countPieces(b) - countPieces(a) || (b.score || 0) - (a.score || 0)));
    let h = `<div class="fr-win"><div class="fr-eyebrow">And the winner is</div><div class="fr-ring">${ringSvg(w.pieces)}</div><div class="who" style="color:${COLORS[w.color % COLORS.length].c}">${esc(w.name)}</div>`;
    h += '<div class="fr-rank">';
    for (const p of order) {
      h += `<div class="fr-srow${p === w ? " turn" : ""}">${avatar(p)}<div style="min-width:0"><div class="nm">${esc(p.name)}</div><div class="pts">` +
        (p === w ? "Winner" : `${countPieces(p)} of ${needed()} pieces`) + ` · ${p.score || 0} points</div></div><div class="fr-ring">${ringSvg(p.pieces)}</div></div>`;
    }
    h += '<div class="fr-hs"><div class="fr-eyebrow" style="margin-bottom:4px">High scores · everyone who plays</div><div id="fr-hs"><p class="explain">Saving scores…</p></div></div>';
    h += `</div><div class="fr-acts"><button type="button" class="fr-btn" data-f data-a="again" id="fr-again">${ICON.spin}Play again</button>` +
      '<button type="button" class="fr-btn ghost" data-f data-a="setup">Change players</button><button type="button" class="fr-btn ghost" data-f data-a="close">All games</button></div></div>';
    paint(shell(game.name, h));
    focusFirst("#fr-again");
    // Scores go on the online board (computer players don't count).
    const humans = G.players.filter((p) => !p.cpu);
    const mode = humans.length > 1 || humans.some((p) => p.remote) ? "party" : "solo";
    const top = humans.reduce((m, p) => Math.max(m, p.score || 0), 0);
    recordScore(game.id, top);
    (async () => {
      let last = null;
      for (const p of humans) if ((p.score || 0) > 0) last = await submitScore(game.id, p.name, p.score, mode);
      for (const p of humans) if (p.remote && phonesOn()) party.room.to(p.id, { t: "done", game: game.name, score: p.score || 0, place: order.indexOf(p) + 1, of: order.length });
      const b = last || (await getBoard(game.id));
      const box = $("#fr-hs");
      if (box) box.replaceChildren(boardTable(b, { limit: 5, highlight: { name: w.cpu ? humans[0].name : w.name, score: w.cpu ? humans[0].score : w.score } }));
    })();
  }

  /* ---------- computer player ---------- */
  function cpuLater(fn, ms) {
    const g = G, tok = ++UI.cpuTok;
    later(() => { if (G !== g || UI.cpuTok !== tok || !cpuNow() || (UI.screen !== "board" && UI.screen !== "question")) return; fn(); }, ms);
  }
  function cpuChoose() {
    const p = G.players[G.turn], v = G.roll, opts = [(p.pos + v) % NSP, (p.pos - v + NSP) % NSP], full = countPieces(p) >= needed();
    let best = opts[0], bs = -1;
    for (const o of opts) {
      const sp = SPACES[o]; let s = Math.random() * 10;
      if (sp.t === "piece") s += full ? 100 : !p.pieces[CATS[sp.c].id] ? 80 : 25; else if (sp.t === "roll") s += 50; else s += 30;
      if (s > bs) { bs = s; best = o; }
    }
    go(best);
  }
  function cpuAnswer() {
    const Q = UI.q; if (!Q || Q.done) return;
    const d = Q.q.d || 2;
    let hit = d <= 1 ? 0.78 : d === 2 ? 0.62 : 0.45;
    if (Q.fin) hit -= 0.08;
    let pick = Q.correct;
    if (Math.random() > hit) { const w = Q.answers.map((_, i) => i).filter((i) => i !== Q.correct); pick = w[Math.floor(Math.random() * w.length)]; }
    answer(pick);
  }
  function cpuPlayer(players) {
    const used = new Set(players.map((p) => p.tok)), free = TOKENS.filter((t) => !used.has(t.id));
    let col = 0; while (col === players[0].color % COLORS.length) col++;
    return { id: "cpu", name: VILLAINS[Math.floor(Math.random() * VILLAINS.length)], color: col, tok: (free[Math.floor(Math.random() * free.length)] || TOKENS[0]).id, pieces: {}, pos: 21, cpu: true, score: 0 };
  }

  function startGame() {
    const S = UI.setup;
    lsSet(LS_SETUP, S);
    const live = new Set(online().map((o) => o.pid));
    const players = S.players.map((sp, i) => ({
      id: sp.pid || "local" + i, name: (sp.name || "").trim() || `Player ${i + 1}`, color: sp.color, tok: tokenAt(sp), kid: !!sp.kid,
      remote: !!(sp.pid && live.has(sp.pid)), pieces: {}, score: 0, pos: ((i % 6) * 7 + 3 * Math.floor(i / 6)) % NSP,
    }));
    if (players.length === 1) players.push(cpuPlayer(players));
    G = { players, opts: { len: S.opts.len, timer: +S.opts.timer, diff: S.opts.diff, sound: !!S.opts.sound }, turn: 0, round: 1, used: {}, roll: 0, lastDie: 5, winner: null };
    UI.bstate = "roll"; UI.q = null;
    saveGame();
    renderBoard();
  }
  function resume() {
    // Phones may have come and gone since the game was saved: anyone not connected now plays with the remote.
    const live = new Set(online().map((o) => o.pid));
    for (const p of G.players) p.remote = !p.cpu && live.has(p.id);
    if (UI.q && !UI.q.done) renderQuestion();
    else if (UI.q && UI.q.done) { const Q = UI.q; Q.done = false; renderQuestion(); answer(Q.picked); }
    else renderBoard();
  }

  /* ---------- input ---------- */
  const timeouts = new Set();
  function later(fn, ms) { const t = setTimeout(() => { timeouts.delete(t); if (UI.alive) fn(); }, ms); timeouts.add(t); return t; }

  function onClick(e) {
    const t = e.target.closest ? e.target.closest("[data-a]") : null;
    if (!t || !el.contains(t)) return;
    const a = t.getAttribute("data-a"), i = +t.getAttribute("data-i"), S = UI.setup;
    if (a === "close") { location.hash = "#/"; }
    else if (a === "menu") { stopTimer(); phoneCancel(); UI.edit = -1; renderSetup(); focusFirst('[data-a="resume"]'); }
    else if (a === "add") {
      if (S.players.length >= MAX_PLAYERS) return;
      const usedC = new Set(S.players.map((p) => p.color)); let c = 0; while (usedC.has(c) && c < COLORS.length - 1) c++;
      const usedT = new Set(S.players.map(tokenAt)); const tok = (TOKENS.find((x) => !usedT.has(x.id)) || TOKENS[0]).id;
      S.players.push({ name: `Player ${S.players.length + 1}`, color: c, tok, kid: false });
      lsSet(LS_SETUP, S); setupEdit(S.players.length - 1, ".fr-prow.editing .fr-name");
    }
    else if (a === "rm") { S.players.splice(i, 1); lsSet(LS_SETUP, S); UI.edit = -1; renderSetup(); focusFirst(`[data-row="${Math.min(i, S.players.length - 1)}"]`); }
    else if (a === "pedit") setupEdit(i);
    else if (a === "pdone") { UI.edit = -1; renderSetup(); focusFirst(`[data-row="${i}"]`); }
    else if (a === "kid") { S.players[i].kid = t.getAttribute("data-v") === "1"; lsSet(LS_SETUP, S); setupEdit(i, `[data-a="kid"][data-i="${i}"][data-v="${t.getAttribute("data-v")}"]`); }
    else if (a === "opt") {
      const key = t.getAttribute("data-k"), v = t.getAttribute("data-v");
      S.opts[key] = key === "timer" ? +v : key === "sound" ? v === "1" : v;
      lsSet(LS_SETUP, S); renderSetup(); focusFirst(`[data-a="opt"][data-k="${key}"][data-v="${v}"]`);
    }
    else if (a === "start") startGame();
    else if (a === "resume") resume();
    else if (a === "roll") { if (!cpuNow()) roll(); }
    else if (a === "go" || a === "go-sp") { if (!cpuNow()) go(i); }
    else if (a === "tok") renderPicker(i);
    else if (a === "pickTok") { S.players[i].tok = t.getAttribute("data-t"); lsSet(LS_SETUP, S); setupEdit(i, `[data-a="tok"][data-i="${i}"]`); }
    else if (a === "pickBack") setupEdit(UI.edit, '[data-a="tok"]');
    else if (a === "ans") { if (!cpuNow()) answer(i); }
    else if (a === "next") next();
    else if (a === "again") {
      UI.setup = { ...UI.setup, players: G.players.filter((p) => !p.cpu).map((p) => ({ name: p.name, color: p.color, tok: p.tok, kid: !!p.kid, pid: p.remote ? p.id : undefined })),
        opts: { ...G.opts } };
      startGame();
    }
    else if (a === "setup") { G = null; UI.edit = -1; UI.setup = defaultSetup(); renderSetup(); focusFirst('[data-a="start"]'); }
  }
  function visibleFocusables() {
    let r = el;
    if (UI.screen === "setup" && UI.edit >= 0) r = el.querySelector(".fr-prow.editing") || el;
    return [...r.querySelectorAll("[data-f]")].filter((x) => { const b = x.getBoundingClientRect(); return b.width > 0 && b.height > 0 && !x.disabled; });
  }
  function moveFocus(dir) {
    const items = visibleFocusables(), cur = document.activeElement;
    if (!items.length) return;
    if (!items.includes(cur)) { items[0].focus(); return; }
    const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    let best = null, bd = 1e9;
    for (const it of items) {
      if (it === cur) continue;
      const r = it.getBoundingClientRect(), dx = r.left + r.width / 2 - ax, dy = r.top + r.height / 2 - ay;
      let main, side;
      if (dir === "ArrowRight") { if (r.left < a.right - 4 && dx <= 4) continue; main = dx; side = dy; }
      else if (dir === "ArrowLeft") { if (r.right > a.left + 4 && dx >= -4) continue; main = -dx; side = dy; }
      else if (dir === "ArrowDown") { if (r.top < a.bottom - 4 && dy <= 4) continue; main = dy; side = dx; }
      else { if (r.bottom > a.top + 4 && dy >= -4) continue; main = -dy; side = dx; }
      if (main <= 0) continue;
      const d = main + Math.abs(side) * 2.2;
      if (d < bd) { bd = d; best = it; }
    }
    if (best) { best.focus(); const rb = best.getBoundingClientRect(); if (rb.top < 0 || rb.bottom > innerHeight) best.scrollIntoView({ block: "center" }); }
  }
  function onKey(e) {
    if (!UI.alive || !document.body.contains(el)) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, typing = t && t.tagName === "INPUT" && !t.readOnly;
    if (e.key.startsWith("Arrow")) {
      if (typing && (e.key === "ArrowLeft" || e.key === "ArrowRight")) return;
      e.preventDefault(); moveFocus(e.key); return;
    }
    if ((e.key === "Enter" || e.key === " ") && t && t.getAttribute && t.getAttribute("role") === "button") { e.preventDefault(); t.click(); return; }
    if (e.key === "Enter" && typing) { e.preventDefault(); t.blur(); UI.edit = -1; renderSetup(); focusFirst(`[data-row="${t.getAttribute("data-i")}"]`); return; }
    if (UI.screen === "question" && UI.q && !UI.q.done && !typing && !cpuNow()) {
      const k = e.key.toLowerCase(), n = "1234".indexOf(k) >= 0 ? +k - 1 : "abcd".indexOf(k);
      if (n >= 0 && n < UI.q.answers.length) { e.preventDefault(); answer(n); }
    }
  }
  el.addEventListener("click", onClick);
  window.addEventListener("keydown", onKey, true);
  el.addEventListener("input", (e) => {
    const t = e.target;
    if (t && t.classList.contains("fr-name") && !t.readOnly) { UI.setup.players[+t.getAttribute("data-i")].name = t.value; lsSet(LS_SETUP, UI.setup); }
  });
  // Phones joining or leaving while players are being picked.
  const onRoster = () => { if (UI.screen === "setup" && UI.edit < 0) { UI.setup = defaultSetup(); renderSetup(); focusFirst('[data-a="start"]'); } };
  const watchRoom = () => { if (party.room && !party.room._frWatch) { party.room._frWatch = true; party.room.addEventListener("roster", (e) => UI.alive && onRoster(e)); } };
  watchRoom();
  window.addEventListener("party:change", watchRoom);

  window.addEventListener("gamesroom:leave", () => {
    UI.alive = false;
    stopTimer(); phoneCancel();
    window.removeEventListener("keydown", onKey, true);
    timeouts.forEach(clearTimeout);
    if (party.room) party.room._frWatch = false;
    window.removeEventListener("party:change", watchRoom);
    document.documentElement.classList.remove("fr-open");
  }, { once: true });

  /* ---------- open ---------- */
  UI.setup = defaultSetup();
  renderSetup();
  focusFirst(G ? '[data-a="resume"]' : '[data-a="start"]');
}
