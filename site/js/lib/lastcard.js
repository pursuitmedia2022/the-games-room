// LAST CARD! (Classic hub, Kevin 2026-12-12): our own shedding card game. Match the colour or the number, play action
// cards, call LAST CARD! when you're down to one. Comic-print cards in four inks: BOOM (flame), ZAP (bolt),
// SPLASH (drop), SLIME. Concepts in project files games-room/kapow/. Shared by the TV (games/last-card.js) and the
// phones (phone/lastcard.js): the deck, the rules, the card art, the comic bursts and their sounds.
import { shuffle } from "./util.js";
import { audioOut, soundOn } from "./fx.js";

export const COLOURS = ["boom", "zap", "splash", "slime"];
export const COL = { boom: ["#ff4a2e", "#ffb199", "BOOM"], zap: ["#ffd21f", "#fff1a6", "ZAP"], splash: ["#1fa8ff", "#a9e1ff", "SPLASH"], slime: ["#6fd12a", "#cdf5a6", "SLIME"] };
export const ACTION = { block: "BLOCK", boomerang: "BOOMERANG", plus2: "DOUBLE TROUBLE", switch: "SWITCHEROO", wild: "WILDCARD", plus4: "KABOOM +4" };
export const SOUND = { block: "THWACK!", boomerang: "WHOOSH!", plus2: "BIFF!", switch: "SWAP!", wild: "ZING!", plus4: "KABOOM!" };

/** The 112-card deck: per ink one 0, two of 1–9, two BLOCK, BOOMERANG and DOUBLE TROUBLE, one SWITCHEROO;
 *  plus four WILDCARDs and four KABOOM +4s. A card is { c, v, k } (k = unique key). */
export function newDeck() {
  const d = [];
  let k = 0;
  for (const c of COLOURS) {
    d.push({ c, v: 0 });
    for (let n = 1; n <= 9; n++) d.push({ c, v: n }, { c, v: n });
    for (const v of ["block", "boomerang", "plus2"]) d.push({ c, v }, { c, v });
    d.push({ c, v: "switch" });
  }
  for (let i = 0; i < 4; i++) d.push({ c: "wild", v: "wild" }, { c: "wild", v: "plus4" });
  return shuffle(d.map((x) => ({ ...x, k: k++ })));
}
export const isWild = (card) => card.c === "wild";
export const isNumber = (card) => typeof card.v === "number";
/** Can this card go on top? colour = the colour in play (a wild's chosen colour). */
export const canPlay = (card, top, colour) => isWild(card) || card.c === colour || (!isWild(top) && card.v === top.v);
/** End-of-hand points for a card left in a hand. */
export const points = (card) => (isNumber(card) ? card.v : isWild(card) ? 50 : 20);
export const cardName = (card) => (isWild(card) ? ACTION[card.v] : isNumber(card) ? `${COL[card.c][2]} ${card.v}` : `${COL[card.c][2]} ${ACTION[card.v]}`);
/** Sort a hand: by ink, numbers first, wilds last. */
export const sortHand = (hand) => hand.slice().sort((a, b) => (COLOURS.indexOf(a.c) + 9 * isWild(a)) - (COLOURS.indexOf(b.c) + 9 * isWild(b)) || (isNumber(b) - isNumber(a)) || String(a.v).localeCompare(String(b.v)));

/* ---------------- Art ---------------- */
const ICON = {
  boom: `<path d="M2 -44 C10 -24 30 -22 30 4 C30 26 14 40 -2 40 C-20 40 -32 26 -30 6 C-28 -10 -16 -14 -14 -28 C-6 -20 -6 -12 -2 -8 C0 -22 -6 -34 2 -44Z" fill="#ff4a2e" stroke="#111" stroke-width="6" stroke-linejoin="round"/><path d="M0 4 C8 10 12 18 8 28 C4 36 -10 36 -12 26 C-14 18 -6 14 0 4Z" fill="#ffd21f" stroke="#111" stroke-width="4" stroke-linejoin="round"/>`,
  zap: `<path d="M12 -46 L-26 6 L-2 6 L-14 46 L28 -10 L4 -10 Z" fill="#ffd21f" stroke="#111" stroke-width="6" stroke-linejoin="round"/>`,
  splash: `<path d="M0 -46 C14 -22 30 -6 30 12 C30 30 16 42 0 42 C-16 42 -30 30 -30 12 C-30 -6 -14 -22 0 -46Z" fill="#1fa8ff" stroke="#111" stroke-width="6" stroke-linejoin="round"/><path d="M-14 10 C-14 22 -6 28 2 30" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
  slime: `<path d="M-36 14 C-40 -14 -16 -34 4 -32 C28 -30 40 -12 36 12 L34 30 C34 38 26 38 26 30 L24 22 L18 36 C16 44 6 44 8 34 L8 26 C2 30 -6 30 -10 26 L-14 40 C-16 48 -28 46 -24 36 L-22 24 C-30 26 -36 22 -36 14Z" fill="#6fd12a" stroke="#111" stroke-width="6" stroke-linejoin="round"/><circle cx="-10" cy="-8" r="6" fill="#111"/><circle cx="12" cy="-8" r="6" fill="#111"/>`,
};
export const icon = (k, sz) => `<svg width="${sz}" height="${sz}" viewBox="-52 -52 104 104" aria-hidden="true">${ICON[k]}</svg>`;

// A fixed jagged burst for each point count (seeded, so a card always looks the same).
const pts = (n, ro, ri, seed) => { let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; const p = [];
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 - Math.PI / 2; const rr = (i % 2 ? ri : ro) * (0.91 + r() * 0.18); p.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`); }
  return p.join(" "); };
const BURSTS = {};
const burstPolys = (n) => (BURSTS[n] ||= [pts(n, 106, 70, n * 7), pts(n, 98, 64, n * 11), pts(n - 2, 80, 54, n * 13)]);
/** A comic starburst: black edge, coloured rim, light middle with halftone dots. */
export function burst(w, fill = "#ffd21f", rim = "#ff4a2e", n = 14) {
  const [a, b, c] = burstPolys(n);
  return `<svg width="${w}" height="${w}" viewBox="-110 -110 220 220" aria-hidden="true"><defs><pattern id="lc-hd" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.6" fill="rgba(0,0,0,.18)"/></pattern></defs><polygon points="${a}" fill="#111"/><polygon points="${b}" fill="${rim}"/><polygon points="${c}" fill="${fill}"/><polygon points="${c}" fill="url(#lc-hd)"/></svg>`;
}
const extrude = (c, d) => Array.from({ length: d }, (_, i) => `${i + 1}px ${i + 1}px 0 ${c}`).join(",");
/** Comic lettering (Bangers): white with a black outline and a hard 3D shadow. */
export const word = (t, sz, col = "#fff", rot = -6) => `<div class="lc-kw" style="font-size:${sz}px;color:${col};-webkit-text-stroke:${Math.max(3, sz / 16)}px #111;transform:rotate(${rot}deg) skewX(-6deg);text-shadow:${extrude("#111", Math.max(2, Math.round(sz / 14)))}">${t}</div>`;
/** Radiating speed lines, centred. */
export function speed(w, h, c = "rgba(255,255,255,.45)", n = 44) {
  let s = `<svg class="lc-speed" width="${w}" height="${h}" viewBox="${-w / 2} ${-h / 2} ${w} ${h}" aria-hidden="true">`;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + (i % 3) * 0.03, r1 = Math.min(w, h) * (0.28 + (i % 5) * 0.025), r2 = Math.max(w, h), da = 0.012 + (i % 4) * 0.006;
    s += `<polygon points="${Math.cos(a) * r1},${Math.sin(a) * r1} ${Math.cos(a - da) * r2},${Math.sin(a - da) * r2} ${Math.cos(a + da) * r2},${Math.sin(a + da) * r2}" fill="${c}"/>`; }
  return s + "</svg>";
}
export const logoWord = (sz) => `<span class="lc-kw lc-logo" style="font-size:${sz}px;-webkit-text-stroke:${Math.max(3, sz / 9)}px #111;text-shadow:${extrude("#0c4f8a", Math.round(sz / 10))}"><span style="color:#1fa8ff">LAST</span> <span style="color:#ffd21f">CARD!</span></span>`;

const ART = {
  block: `<svg viewBox="-60 -60 120 120" width="100%" height="100%"><g stroke="#111" stroke-width="5" stroke-linejoin="round">${[[-48, -34], [-12, -34], [24, -34], [-30, -6], [6, -6], [42, -6], [-48, 22], [-12, 22], [24, 22]].map(([x, y]) => `<rect x="${x}" y="${y}" width="34" height="26" rx="3" fill="#e8743b"/>`).join("")}</g><path d="M-52 -50 L52 50" stroke="#111" stroke-width="14" stroke-linecap="round"/><path d="M-52 -50 L52 50" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>`,
  boomerang: `<svg viewBox="-60 -60 120 120" width="100%" height="100%"><path d="M-44 30 C-40 -20 -10 -46 40 -44 C46 -44 48 -36 42 -32 C6 -26 -16 -8 -24 34 C-26 44 -44 42 -44 30Z" fill="#d79a4a" stroke="#111" stroke-width="5" stroke-linejoin="round"/><path d="M-34 24 C-30 -10 -8 -32 30 -36" fill="none" stroke="#8a5a22" stroke-width="3" stroke-dasharray="6 6"/><path d="M14 10 A34 34 0 1 1 46 -10" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="2 9" stroke-linecap="round"/></svg>`,
  switch: `<svg viewBox="-60 -60 120 120" width="100%" height="100%"><g stroke="#111" stroke-width="4" stroke-linejoin="round"><rect x="-46" y="-38" width="36" height="50" rx="5" fill="#fbf6e8" transform="rotate(-14 -28 -13)"/><rect x="10" y="-12" width="36" height="50" rx="5" fill="#fbf6e8" transform="rotate(14 28 13)"/></g><path d="M-14 -44 C10 -52 30 -40 34 -22" fill="none" stroke="#111" stroke-width="7"/><path d="M26 -28 L36 -16 L42 -32Z" fill="#111"/><path d="M14 44 C-10 52 -30 40 -34 22" fill="none" stroke="#111" stroke-width="7"/><path d="M-26 28 L-36 16 L-42 32Z" fill="#111"/></svg>`,
};
const QUAD = `<svg viewBox="-60 -60 120 120" width="100%" height="100%"><g stroke="#111" stroke-width="5" stroke-linejoin="round"><path d="M0 0 L0 -56 A56 56 0 0 1 56 0Z" fill="#ff4a2e"/><path d="M0 0 L56 0 A56 56 0 0 1 0 56Z" fill="#1fa8ff"/><path d="M0 0 L0 56 A56 56 0 0 1 -56 0Z" fill="#6fd12a"/><path d="M0 0 L-56 0 A56 56 0 0 1 0 -56Z" fill="#ffd21f"/></g></svg>`;
const LAB = { block: "BLOCK", boomerang: "BOOMERANG", plus2: "DOUBLE TROUBLE", switch: "SWITCHEROO", wild: "WILDCARD", plus4: "KABOOM" };

/** The card face (or back) as HTML, w px wide. paint: the colour a played wild was turned into (a ring of that ink). */
export function cardHTML(card, w, { back = false, paint = null } = {}) {
  const h = w * 1.4, sh = Math.max(2, Math.round(w / 26));
  if (back || !card) return `<div class="lc-card back" style="width:${w}px;height:${h}px"><div class="pn"><div class="ht" style="background-size:${w / 18}px ${w / 18}px"></div>
    <div class="mid">${burst(w * 0.95, "#ffd21f", "#ff4a2e", 11)}</div><div class="mid"><span class="lc-kw" style="font-size:${w * 0.2}px;-webkit-text-stroke:${Math.max(1.5, w * 0.025)}px #111;transform:rotate(-16deg);line-height:.85;text-align:center;text-shadow:${extrude("#0c4f8a", Math.max(1, Math.round(w / 45)))}"><span style="color:#1fa8ff">LAST</span><br><span style="color:#ffd21f">CARD!</span></span></div></div></div>`;
  const wild = isWild(card), [base, light] = wild ? ["#17121f", "#3a2f4a"] : COL[card.c];
  const bg = wild ? "background:#17121f" : `background:radial-gradient(circle at 50% 45%,${light} 0%,${base} 62%)`;
  const lab = LAB[card.v];
  const big = card.v === "plus2" ? "+2" : card.v === "plus4" ? "+4" : isNumber(card) ? String(card.v) : "";
  let mid;
  if (isNumber(card)) mid = `<div class="mid">${burst(w * 0.92, light, "#fff", 12)}</div><div class="big" style="top:${h * 0.2}px;font-size:${w * 0.62}px;-webkit-text-stroke:${w * 0.045}px #111;text-shadow:${extrude("#111", sh)}">${big}</div>`;
  else if (big) mid = `<div class="art" style="left:10%;right:10%;top:12%;height:52%">${wild ? QUAD : burst(w * 0.8, light, "#fff", 12)}</div><div class="big" style="top:${h * 0.17}px;font-size:${w * 0.5}px;-webkit-text-stroke:${w * 0.045}px #111;text-shadow:${extrude("#111", sh)}">${big}</div>`;
  else if (wild) mid = `<div class="art" style="left:12%;right:12%;top:16%;height:52%">${QUAD}</div>`;
  else mid = `<div class="art" style="left:10%;right:10%;top:13%;height:58%">${ART[card.v]}</div>`;
  const ring = paint ? `box-shadow:0 0 0 ${Math.max(3, w / 22)}px ${COL[paint][0]},0 8px 16px rgba(0,0,0,.55);` : "";
  return `<div class="lc-card" style="width:${w}px;height:${h}px;${ring}"><div class="pn" style="${bg}"><div class="ht" style="background-size:${w / 16}px ${w / 16}px"></div>${mid}
    ${wild ? "" : `<div class="ic" style="left:4%;top:3%">${icon(card.c, w * 0.2)}</div><div class="ic" style="right:4%;bottom:${lab ? 19 : 3}%;transform:rotate(180deg)">${icon(card.c, w * 0.2)}</div>`}
    ${big && !wild ? `<div class="cn" style="right:6%;top:3%;font-size:${w * 0.17}px;-webkit-text-stroke:${w * 0.025}px #111">${big}</div>` : ""}
    ${lab ? `<div class="lab" style="height:17%;background:${wild ? "#ffd21f" : "#fbf6e8"};border-top:${Math.max(1.5, w / 60)}px solid #111;font-size:${w * (lab.length > 10 ? 0.1 : 0.13)}px">${lab}</div>` : ""}
  </div></div>`;
}

/* ---------------- Comic sounds (synthesised, so nothing to download) ---------------- */
function noiseHit(a, out, { dur = 0.3, from = 3000, to = 200, q = 1, vol = 0.6, type = "lowpass", delay = 0 }) {
  const t = a.currentTime + delay;
  const len = Math.ceil(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, to), t + dur);
  const g = a.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(f).connect(g).connect(out); src.start(t); src.stop(t + dur + 0.02);
}
function tone(a, out, { f = 440, to = null, dur = 0.2, type = "square", vol = 0.2, delay = 0 }) {
  const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
}
// Kevin 2026-12-13 picked these hit + jingle sounds, and 3 slide-and-tap for a card going down (lccard.py) (made in code: tools/last-card/sound/lcsfx2.py, A brass / B cartoon / C funky)
const FILE = { card: "card", deal: "whoosh-b", pow: "pow-a", plus2: "biff-c", plus4: "kaboom-c", block: "block-a", boomerang: "boomerang-b",
  wild: "zing-c", switch: "swap-b", last: "lastcard-b", busted: "busted-b", win: "win-b" };
const EXT = typeof Audio !== "undefined" && new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? "ogg" : "m4a";
const RAW = {}, BUF = {};
const raw = (f) => (RAW[f] ||= fetch(`/audio/lc/${f}.${EXT}`).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null));
/** Download the game's sounds ahead of time (call when the game starts). */
export function sfxLoad() { Object.values(FILE).forEach(raw); }
function playFile(kind, a, out) {
  const f = FILE[kind], key = f + a.sampleRate;
  (BUF[key] ||= raw(f).then((d) => d && a.decodeAudioData(d.slice(0))).catch(() => null)).then((buf) => {
    if (!buf || !soundOn()) return;
    const s = a.createBufferSource(), g = a.createGain(); g.gain.value = 0.8; s.buffer = buf; s.connect(g); g.connect(out); s.start();
  });
}
export function sfx(kind) {
  if (!soundOn()) return;
  const o = audioOut(); if (!o) return;
  const { a, out } = o;
  if (FILE[kind]) { playFile(kind, a, out); return; }
  const thump = (d = 0, v = 0.9) => tone(a, out, { f: 150, to: 40, dur: 0.25, type: "sine", vol: v, delay: d });
  switch (kind) {
    case "card": noiseHit(a, out, { dur: 0.08, from: 5000, to: 1500, type: "bandpass", q: 0.8, vol: 0.35 }); break;
    case "draw": noiseHit(a, out, { dur: 0.12, from: 1800, to: 4200, type: "bandpass", q: 1, vol: 0.25 }); break;
    case "block": case "plus2": thump(); noiseHit(a, out, { dur: 0.18, from: 2500, to: 300, vol: 0.5 }); tone(a, out, { f: 300, to: 120, dur: 0.15, vol: 0.12 }); break;
    case "boomerang": noiseHit(a, out, { dur: 0.55, from: 400, to: 3500, type: "bandpass", q: 2, vol: 0.5 }); noiseHit(a, out, { dur: 0.4, from: 3500, to: 500, type: "bandpass", q: 2, vol: 0.35, delay: 0.5 }); break;
    case "wild": case "switch": [660, 990, 1320].forEach((f, i) => tone(a, out, { f, to: f * 1.5, dur: 0.18, type: "triangle", vol: 0.14, delay: i * 0.06 })); break;
    case "plus4": thump(0, 1); noiseHit(a, out, { dur: 1.2, from: 1200, to: 60, vol: 0.9 }); thump(0.12, 0.7); break;
    case "last": [523, 659, 784, 1047].forEach((f, i) => tone(a, out, { f, dur: i === 3 ? 0.4 : 0.12, type: "square", vol: 0.1, delay: i * 0.1 })); break;
    case "busted": [392, 330, 262, 196].forEach((f, i) => tone(a, out, { f, dur: 0.18, type: "sawtooth", vol: 0.09, delay: i * 0.12 })); thump(0.5); break;
    case "win": thump(); noiseHit(a, out, { dur: 0.6, from: 3000, to: 200, vol: 0.6 }); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(a, out, { f, dur: 0.25, type: "triangle", vol: 0.15, delay: 0.15 + i * 0.09 })); break;
  }
}
