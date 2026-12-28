// CAPITALISM's banker (Kevin 2026-12-07): "The Smug One", a black poker chip with a top hat and a gold handlebar.
// He opens the game (two cards and The Greedwich Agreement), roasts players inside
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
// the 3D Banker (Kevin 2026-12-26), giving a little bob now and then
const bankerAt = (tips = [], bobs = []) => `<div class="bk-rot"><div class="bk-bob" style="${anim(...[...tips, ...bobs].map((t) => A("bkBob", 1.5, t, { ease: "ease-in-out" })))}"><img src="${tyBig("banker")}" alt=""></div></div>`;
const sig = (at) => `<div class="bk-sig" style="${anim(A("bkWipe", .7, at, { ease: "linear" }))}">The Bank</div>`;

/* ---------- a roast inside the board's centre square ---------- */
export function roastEl(line, { chip = "", sub = "" } = {}) {
  const d = h("div", { class: "bk-roast" });
  d.innerHTML = `<div class="bk-rbk" style="${anim(A("bkSpring", .7, .1, { ease: "ease-out" }))}"><img src="${tyBig("banker")}" alt=""></div>
    <div class="bk-rtx"><div class="bk-line">${words(line, .4, .045)}</div>${chip || sub ? `<div class="bk-row" style="${anim(A("bkUp", .4, 1.5))}">${chip ? `<span class="bk-chip">${chip}</span>` : ""}<span>${esc(sub)}</span></div>` : ""}${sig(1.9)}</div>`;
  return d;
}

/* stage helper: a 1600x900 (or 900x1500 on a portrait phone) box scaled to fit the overlay */
function overlay(cls) {
  const hd = document.querySelector("header.topbar"), top = hd && hd.offsetParent !== null ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
  const el = h("div", { class: "bk-ov " + cls }); el.style.setProperty("--top", top + "px");
  const tall = window.innerWidth < window.innerHeight;
  // portrait phones: the stage is as tall as the screen's shape, so the banker can rise from the very bottom edge (Kevin)
  const SW = tall ? 900 : 1600, SH = tall ? Math.max(1300, Math.round(900 * (window.innerHeight - top) / window.innerWidth)) : 900;
  const stage = h("div", { class: "bk-stage" + (tall ? " tall" : "") });
  const place = () => { const W = window.innerWidth, H = window.innerHeight - top, s = Math.min(W / SW, H / SH); stage.style.transform = `translate(${(W - SW * s) / 2}px, ${(H - SH * s) / 2}px) scale(${s})`; return s; };
  stage.style.width = SW + "px"; stage.style.height = SH + "px"; stage.style.setProperty("--sh", SH + "px");
  el.append(stage); return { el, stage, place, tall, top };
}

/* ---------- the game intro (Kevin): the banker explains the scene and the point, then everyone signs The Greedwich Agreement.
   Tap (or press OK) to skip. Resolves when it's over. The falling money and the flying sign that opened it are gone (Kevin
   2026-12-28: "the intro money falling thing... needs to go"). ---------- */
const CLAUSES = [["The object", "is to own everything. Sharing is for communists."], ["Rent", "is charged on every street, every lap, forever. Mercy is not available in your area."], ["The winner", "is the richest player when the laps run out. Everyone else becomes the help."], ["Bribery", "is strictly forbidden, unless it's City Hall, in which case it's just good business."], ["The Bank always wins.", "This clause has been pre-approved by a judge I own."]];
export function bankerIntro({ signers = [], onBanker = () => {} } = {}) {
  const { el, stage, place } = overlay("bk-intro");
  const T = { banker: .3, c1: .7, c1o: 6.3, c2: 6.8, c2o: 12.1, con: 12.3, stamp: 20.8, drop: 24.2, end: 25 };
  const n = signers.length || 1, gap = Math.min(1.0, 2.4 / Math.max(1, n - 1));
  const sigAt = (i) => T.con + 5.4 + i * gap;
  const card = (at, out, kick, head, sub, dots) => `<div class="bk-card" style="${anim(A("bkFade", .01, at), A("bkUpOut", .45, out, { fill: "forwards" }))}">
    <div class="bk-kick" style="${anim(A("bkUp", .5, at))}">${kick}<span class="bk-dots">${[1, 2, 3].map((i) => `<i class="${i === dots ? "on" : ""}"></i>`).join("")}</span></div>
    <h1>${words(head, at + .25, .06)}</h1><p style="${anim(A("bkUp", .5, at + 1.6))}">${sub}</p>${sig(at + 2.1)}</div>`;
  el.innerHTML = `<div class="bk-dim" style="${anim(A("bkFade", .5, 0), A("bkFadeOut", .7, T.end - .1, { fill: "forwards" }))}"></div>
    <div class="bk-skip">${document.documentElement.classList.contains("tv") ? "Press OK to skip" : "Tap to skip"}</div>`;
  el.append(stage);
  stage.innerHTML = `<div class="bk-bigbk" style="${anim(A("bkFade", .01, T.banker), A("bkSpring", .8, T.banker, { ease: "ease-out" }), A("bkFadeOut", .4, T.c2o + .05, { fill: "forwards" }))}">${bankerAt([1.1, 7.1], [2.3, 8.3])}</div>
    ${card(T.c1, T.c1o, "WELCOME TO GREEDWICH", "A charming little city where the rents are high, the morals are low and the council is very reasonably priced.", "I'm the Bank. I own everything you can't afford.", 1)}
    ${card(T.c2, T.c2o, "THE POINT", "Buy streets. Gentrify them. Bleed your friends dry with rent. Richest tycoon wins.", "Everyone else becomes the help.", 2)}
    <div class="bk-con" style="${anim(A("bkFade", .01, T.con), A("bkDrop", .7, T.drop, { fill: "forwards", ease: "cubic-bezier(.5,0,.8,.3)" }))}"><div class="bk-shk" style="${anim(A("bkShake", .45, T.stamp + .15, { ease: "linear" }))}">
      <div class="bk-paper"><div class="bk-sheet" style="${anim(A("bkSpring", .8, T.con, { ease: "ease-out" }))}"><div class="bk-in${n > 4 ? " many" : ""}">
        <div class="bk-head" role="heading" aria-level="2">THE GREEDWICH AGREEMENT</div><div class="bk-between">between THE BANK ("God") and the undersigned ("Assets")</div>
        <ol>${CLAUSES.map(([b, t], i) => `<li style="${anim(A("bkUp", .4, T.con + 1.0 + i * .75))}"><b>${b}</b> ${t}</li>`).join("")}</ol>
        <div class="bk-fine" style="${anim(A("bkFade", .5, T.con + 4.9))}">By playing you waive your soul, your friendships, your moral compass and any right to whinge about it in the group chat.</div>
        <div class="bk-sigs${n > 4 ? " many" : ""}" style="${anim(A("bkFade", .5, T.con + 5.2))}">${signers.map((s, i) => `<div class="bk-sl"><em style="${anim(A("bkFadeOut", .2, sigAt(i) - .2, { fill: "forwards" }))}">sign here</em><i style="${s.name.length > 8 ? `font-size:${Math.round((n > 4 ? 40 : 52) * 8 / s.name.length)}px;` : ""}${anim(A("bkWipe", .7, sigAt(i), { ease: "linear" }))}">${esc(s.name)}</i><div class="c">${s.chip}</div><span>${esc(s.name)}</span></div>`).join("")}</div>
        <div class="bk-stamp" style="${anim(A("bkSlam", .35, T.stamp, { ease: "ease-in" }))}">NO REFUNDS</div>
      </div></div></div>
      <div class="bk-conbk" style="${anim(A("bkFade", .01, T.con), A("bkSpring", .7, T.con + .6, { ease: "ease-out" }))}"><div style="width:100%;height:100%;transform:rotate(10deg)">${bankerAt([T.stamp + .6])}</div></div>
    </div>`;
  // whatever the fonts, the names or the number of players do, everything on the contract stays on the paper (Kevin 2026-12-28, on his TV)
  const fitPaper = () => { const sheet = stage.querySelector(".bk-sheet"), inn = stage.querySelector(".bk-in"); if (!inn) return; const cs = getComputedStyle(sheet), room = sheet.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom); inn.style.transform = `scale(${Math.min(1, room / inn.offsetHeight)})`; };
  place(); document.body.append(el); document.body.classList.add("bk-on"); fitPaper(); document.fonts?.ready.then(fitPaper);
  let done = false, resolveIt;
  const cue = setTimeout(onBanker, T.banker * 1000);
  function finish() {
    if (done) return; done = true; clearTimeout(over); clearTimeout(cue);
    window.removeEventListener("resize", onR); window.removeEventListener("keydown", onKey, true);
    el.classList.add("bye"); setTimeout(() => { el.remove(); document.body.classList.remove("bk-on"); }, 450); resolveIt();
  }
  const onR = () => { place(); fitPaper(); };
  const onKey = (e) => { if (e.key === "Enter" || e.key === " " || e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finish(); } };
  window.addEventListener("resize", onR); window.addEventListener("keydown", onKey, true);
  el.addEventListener("click", finish);
  const over = setTimeout(finish, (T.end + .6) * 1000);
  return { done: new Promise((r) => { resolveIt = r; }), stop: finish };
}
