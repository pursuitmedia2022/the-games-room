// CAPITALISM's banker (Kevin 2026-12-07): "The Smug One", a black poker chip with a top hat and a gold handlebar.
// He opens the game (lib/capopening.js), roasts players inside
// the board's centre square, and introduces each street the first time anyone lands on it (lib/capstage.js). His theme (jingle 2,
// smug lounge + ka-ching) plays whenever he appears. Lines live in data/caplines.js (627, Kevin approved).
import { h } from "./util.js";
import { audioOut, soundOn } from "./fx.js";
import { LINES, PROP } from "../data/caplines.js";
import { tyBig } from "../data/capcast.js";

/* ---------- his theme ---------- */
let JP = null;
export function bankerPreload() {
  const x = audioOut(); if (!x || JP) return;
  JP = fetch("/audio/capitalism-banker.mp3").then((r) => r.arrayBuffer()).then((b) => x.a.decodeAudioData(b)).catch(() => null);
}
export function bankerJingle(vol = .7) {
  if (!soundOn()) return; const x = audioOut(); if (!x) return;
  bankerPreload();
  JP && JP.then((buf) => { if (!buf) return; const s = x.a.createBufferSource(), g = x.a.createGain(); g.gain.value = vol; s.buffer = buf; s.connect(g); g.connect(x.out); s.start(); });
}

/* ---------- his lines: a shuffled deck per moment, so nothing repeats till the deck runs out ---------- */
const decks = {};
const esc = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
export const hasLines = (key) => !!(LINES[key] || PROP[key]);
export function bankLine(key, ctx = {}) {
  const all = LINES[key] ? LINES[key].lines : PROP[key]; if (!all || !all.length) return "";
  let d = decks[key];
  if (!d || !d.length) { d = decks[key] = all.map((_, i) => i); for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } }
  // skip lines that need a token we don't have
  for (let k = 0; k < d.length; k++) {
    const line = all[d[k]], need = [...line.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
    if (need.every((t) => ctx[t] != null && ctx[t] !== "")) { d.splice(k, 1); return line.replace(/\{(\w+)\}/g, (m, t) => esc(ctx[t])); }
  }
  return "";
}

const words = (text, at, step = .05) => text.split(" ").map((w, i) => `<span class="bw" style="animation-delay:${(at + i * step).toFixed(2)}s">${w}</span>`).join(" ");
const A = (name, dur, at, { fill = "both", ease = "cubic-bezier(.2,.8,.2,1)" } = {}) => `${name} ${dur}s ${ease} ${at}s 1 normal ${fill}`;
const anim = (...a) => `animation:${a.join(",")};`;
const sig = (at) => `<div class="bk-sig" style="${anim(A("bkWipe", .7, at, { ease: "linear" }))}">The Bank</div>`;

/* ---------- a roast inside the board's centre square ---------- */
export function roastEl(line, { chip = "", sub = "" } = {}) {
  const d = h("div", { class: "bk-roast" });
  d.innerHTML = `<div class="bk-rbk" style="${anim(A("bkSpring", .7, .1, { ease: "ease-out" }))}"><img src="${tyBig("banker")}" alt=""></div>
    <div class="bk-rtx"><div class="bk-line">${words(line, .4, .045)}</div>${chip || sub ? `<div class="bk-row" style="${anim(A("bkUp", .4, 1.5))}">${chip ? `<span class="bk-chip">${chip}</span>` : ""}<span>${esc(sub)}</span></div>` : ""}${sig(1.9)}</div>`;
  return d;
}
