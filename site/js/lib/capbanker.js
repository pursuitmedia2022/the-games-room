// CAPITALISM's banker (Kevin 2026-12-07): "The Smug One", a black poker chip with a top hat and a gold handlebar.
// He opens the game (money rain, "Welcome to Greedwich", two cards and The Greedwich Agreement), roasts players inside
// the board's centre square, and introduces each street the first time anyone lands on it. His theme (jingle 2,
// smug lounge + ka-ching) plays whenever he appears. Lines live in data/caplines.js (627, Kevin approved).
import { h } from "./util.js";
import { audioOut, soundOn } from "./fx.js";
import { LINES, PROP } from "../data/caplines.js";

export const BANKER = `<svg viewBox="-14 -40 128 146" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="48" fill="#111114"/><circle cx="50" cy="50" r="43.5" fill="none" stroke="#d4b07a" stroke-width="9" stroke-dasharray="13.66 9.1"/><circle cx="50" cy="50" r="33" fill="#111114" stroke="#000" stroke-width="2"/><circle cx="50" cy="50" r="33" fill="none" stroke="#d4b07a" stroke-width="1.5" stroke-dasharray="2.5 2.5" opacity=".7"/><path d="M34 45 Q40 40 46 45" stroke="#f0d9a8" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M54 45 Q60 40 66 45" stroke="#f0d9a8" stroke-width="3" fill="none" stroke-linecap="round"/>  <path d="M35 43.5 Q40 48 45 43.5Z" fill="#f0d9a8"/><path d="M55 43.5 Q60 48 65 43.5Z" fill="#f0d9a8"/>  <path d="M33 36 L45 38" stroke="#f0d9a8" stroke-width="2.6" stroke-linecap="round"/><path d="M55 35 Q61 31 67 34" stroke="#f0d9a8" stroke-width="2.6" fill="none" stroke-linecap="round"/><path transform="translate(50 61) scale(1)" d="M0 -4 C-6 -8 -14 -6 -17 -1 C-19 3 -23 5 -27 2 C-26 5 -22 8 -16 6 C-10 4 -6 2 0 1 C6 2 10 4 16 6 C22 8 26 5 27 2 C23 5 19 3 17 -1 C14 -6 6 -8 0 -4Z" fill="#d4b07a"/><path d="M44 71 Q52 74 58 69" stroke="#f0d9a8" stroke-width="2.4" fill="none" stroke-linecap="round"/><g class="hat"><g transform="rotate(12 52 13)">  <path d="M33 -19 Q52 -21.5 71 -19 Q67.5 -3 69 13 L35 13 Q36.5 -3 33 -19Z" fill="#111114" stroke="#d4b07a" stroke-width="1.6" stroke-linejoin="round"/>  <rect x="35.3" y="6" width="33.4" height="5" fill="#d4b07a"/>  <path d="M25 12 Q52 8 79 12 Q81 16 75 16.5 L29 16.5 Q23 16 25 12Z" fill="#111114" stroke="#d4b07a" stroke-width="1.6" stroke-linejoin="round"/></g></g></svg>`;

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
const bankerAt = (tips = [], bobs = []) => `<div class="bk-rot"><div class="bk-bob" style="${bobs.length ? anim(...bobs.map((t) => A("bkBob", 1.5, t, { ease: "ease-in-out" }))) : ""}">${BANKER.replace('class="hat"', `class="hat" style="${tips.length ? anim(...tips.map((t) => A("bkTip", 1.1, t, { ease: "ease-in-out" }))) : ""}"`)}</div></div>`;
const sig = (at) => `<div class="bk-sig" style="${anim(A("bkWipe", .7, at, { ease: "linear" }))}">The Bank</div>`;

/* ---------- a roast inside the board's centre square ---------- */
export function roastEl(line, { chip = "", sub = "" } = {}) {
  const d = h("div", { class: "bk-roast" });
  d.innerHTML = `<div class="bk-rbk" style="${anim(A("bkSpring", .7, .1, { ease: "ease-out" }))}">${bankerAt([.9], [2.1])}</div>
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

/* ---------- first time anyone lands on a street or Big: full screen, banker left, logo + line right ---------- */
export function firstLanding(line, logoSvg) {
  const { el, stage, place, tall } = overlay("cap-ev bk-fl");
  // Kevin: the group (logo, words, banker) is centred on the screen, whatever the line's length
  const BK = (w, h) => `<div class="bk-flbk" style="width:${w}px;height:${h}px;flex:none;${anim(A("bkSpringFar", .9, .5, { ease: "ease-out" }))}">${bankerAt([1.6], [2.8])}</div>`;
  const LOGO = (h, jc) => `<div class="bk-fllogo" style="height:${h}px;flex:none;justify-content:${jc};${anim(A("bkLogoIn", .6, .45, { ease: "cubic-bezier(.3,1.5,.5,1)" }))}">${logoSvg}</div>`;
  stage.innerHTML = tall
    ? `<div class="bk-flcol" style="left:70px;right:70px;top:0;bottom:170px;display:flex;flex-direction:column;justify-content:center;align-items:stretch;gap:24px">
        ${LOGO(216, "center")}<div class="bk-fltx" style="text-align:center;margin-top:36px"><div class="bk-line" style="font-size:58px">${words(line, 1.1)}</div>${sig(2.9)}</div>
        <div style="display:flex;justify-content:center">${BK(260, 297)}</div></div>`
    : `<div style="left:0;right:0;top:0;bottom:0;display:flex;align-items:center;justify-content:center;gap:110px;padding:0 120px 0 190px">
        ${BK(245, 280)}<div class="bk-flcol" style="flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:50px">
        ${LOGO(220, "flex-start")}<div class="bk-fltx"><div class="bk-line" style="font-size:52px">${words(line, 1.1)}</div>${sig(2.9)}</div></div></div>`;
  place(); document.body.append(el);
  // trim the logo's viewBox to its drawing, so a logo with empty space on its right still sits truly centred (Kevin)
  if (tall) { const lsvg = stage.querySelector(".bk-fllogo svg"); try { const bb = lsvg && lsvg.getBBox(); if (bb && bb.width > 10) lsvg.setAttribute("viewBox", `${bb.x - 4} ${bb.y - 4} ${bb.width + 8} ${bb.height + 8}`); } catch {} }
  const onR = () => place(); window.addEventListener("resize", onR);
  return {
    hideContent() { stage.classList.add("bk-out"); },
    close() { window.removeEventListener("resize", onR); el.classList.add("bye"); setTimeout(() => el.remove(), 400); },
  };
}

/* ---------- the game intro (Kevin): banknotes tumble down the screen, "Welcome to Greedwich" grows out of the cash
   and lands on its spot on the board, the banker explains the scene and the point, then everyone signs The Greedwich
   Agreement. Tap (or press OK) to skip. Resolves when it's over. ---------- */
const CLAUSES = [["The object", "is to own everything. Sharing is for communists."], ["Rent", "is charged on every street, every lap, forever. Mercy is not available in your area."], ["The winner", "is the richest player when the laps run out. Everyone else becomes the help."], ["Bribery", "is strictly forbidden, unless it's City Hall, in which case it's just good business."], ["The Bank always wins.", "This clause has been pre-approved by a judge I own."]];
export function bankerIntro({ signers = [], target = null, onBanker = () => {} } = {}) {
  const { el, stage, place, top } = overlay("bk-intro");
  const T = { sign: 3.0, land: 6.5, board: 7.55, banker: 9.2, c1: 9.6, c1o: 15.2, c2: 15.7, c2o: 21.0, con: 21.2, end: 32.4 };
  const n = signers.length || 1, gap = Math.min(1.0, 2.4 / Math.max(1, n - 1));
  const sigAt = (i) => 26.6 + i * gap;
  const card = (at, out, kick, head, sub, dots) => `<div class="bk-card" style="${anim(A("bkFade", .01, at), A("bkUpOut", .45, out, { fill: "forwards" }))}">
    <div class="bk-kick" style="${anim(A("bkUp", .5, at))}">${kick}<span class="bk-dots">${[1, 2, 3].map((i) => `<i class="${i === dots ? "on" : ""}"></i>`).join("")}</span></div>
    <h1>${words(head, at + .25, .06)}</h1><p style="${anim(A("bkUp", .5, at + 1.6))}">${sub}</p>${sig(at + 2.1)}</div>`;
  // the money rain lives on the whole overlay; everything else on the stage
  const W = window.innerWidth, H = window.innerHeight - top;
  const low = (navigator.hardwareConcurrency || 4) <= 4 || W < 900;
  const N = low ? 70 : 130, notes = [];
  for (let i = 0; i < N; i++) notes.push({ x0: Math.random() * 2 - 1, y0: Math.random(), z0: -2600 + Math.random() * 2900, v: .17 + Math.random() * .12, sw: 40 + Math.random() * 80, sf: 1.2 + Math.random() * 1.4, rx: (1.2 + Math.random() * 3) * (Math.random() < .5 ? -1 : 1), ry: (.4 + Math.random() * 1.6) * (Math.random() < .5 ? -1 : 1), p1: Math.random() * 6, p2: Math.random() * 6, b0: 8 + Math.random() * 22, bf: 3 + Math.random() * 4, tw: Math.random() * 360 });
  const half = (side) => `<div class="bk-h ${side}"><div class="bk-fc fr"></div><div class="bk-fc bf"></div><div class="bk-sh"></div></div>`;
  el.innerHTML = `<div class="bk-sky" style="${anim(A("bkFadeOut", .6, T.board, { fill: "forwards", ease: "ease-in-out" }))}"></div>
    <div class="bk-vx" id="bkvb">${notes.map(() => `<div class="bk-nt">${half("l")}${half("r")}</div>`).join("")}</div><div class="bk-vx" id="bkvf" style="z-index:3"></div>
    <div class="bk-sign"><div class="w">Welcome to Greedwich</div><div class="t">POPULATION: FALLING · RENTS: RISING</div></div>
    <div class="bk-dim" style="${anim(A("bkFade", .5, T.banker), A("bkFadeOut", .7, T.end - .1, { fill: "forwards" }))}"></div>
    <div class="bk-skip">Tap to skip</div>`;
  el.append(stage);
  stage.innerHTML = `<div class="bk-bigbk" style="${anim(A("bkFade", .01, T.banker), A("bkSpring", .8, T.banker, { ease: "ease-out" }), A("bkFadeOut", .4, T.c2o + .05, { fill: "forwards" }))}">${bankerAt([10.0, 16.0], [11.2, 17.2])}</div>
    ${card(T.c1, T.c1o, "WELCOME TO GREEDWICH", "A charming little city where the rents are high, the morals are low and the council is very reasonably priced.", "I'm the Bank. I own everything you can't afford.", 1)}
    ${card(T.c2, T.c2o, "THE POINT", "Buy streets. Gentrify them. Bleed your friends dry with rent. Richest tycoon wins.", "Everyone else becomes the help.", 2)}
    <div class="bk-con" style="${anim(A("bkFade", .01, T.con), A("bkDrop", .7, 31.6, { fill: "forwards", ease: "cubic-bezier(.5,0,.8,.3)" }))}"><div class="bk-shk" style="${anim(A("bkShake", .45, 29.75, { ease: "linear" }))}">
      <div class="bk-paper" style="${anim(A("bkSpring", .8, T.con, { ease: "ease-out" }))}">
        <h2>THE GREEDWICH AGREEMENT</h2><div class="bk-between">between THE BANK ("God") and the undersigned ("Assets")</div>
        <ol>${CLAUSES.map(([b, t], i) => `<li style="${anim(A("bkUp", .4, T.con + 1.0 + i * .75))}"><b>${b}</b> ${t}</li>`).join("")}</ol>
        <div class="bk-fine" style="${anim(A("bkFade", .5, T.con + 4.9))}">By playing you waive your soul, your friendships, your moral compass and any right to whinge about it in the group chat. Past performance is no guarantee of future greed. Terms subject to change whenever the Bank feels like it.</div>
        <div class="bk-sigs${n > 4 ? " many" : ""}" style="${anim(A("bkFade", .5, T.con + 5.2))}">${signers.map((s, i) => `<div class="bk-sl"><em style="${anim(A("bkFadeOut", .2, sigAt(i) - .2, { fill: "forwards" }))}">sign here</em><i style="${anim(A("bkWipe", .7, sigAt(i), { ease: "linear" }))}">${esc(s.name)}</i><div class="c">${s.chip}</div><span>${esc(s.name)}</span></div>`).join("")}</div>
        <div class="bk-stamp" style="${anim(A("bkSlam", .35, 29.6, { ease: "ease-in" }))}">NO REFUNDS</div>
      </div></div>
      <div class="bk-conbk" style="${anim(A("bkFade", .01, T.con), A("bkSpring", .7, T.con + .6, { ease: "ease-out" }))}"><div style="width:100%;height:100%;transform:rotate(10deg)">${bankerAt([30.2])}</div></div>
    </div>`;
  place(); document.body.append(el);
  // the sign: sized and placed to land exactly on the board's own welcome sign
  const sign = el.querySelector(".bk-sign"), sw = sign.querySelector(".w"), st = sign.querySelector(".t");
  // Kevin (phone): the board's sign wraps to two lines upright, so the flying sign does too, or the tagline lands far below it
  if (target && target.wrap) { sw.innerHTML = "Welcome to<br>Greedwich"; sw.style.lineHeight = ".95"; st.innerHTML = "POPULATION: FALLING<br>RENTS: RISING"; st.style.lineHeight = "1.9"; }
  const tw = target ? target.w : W * .42, tcx = target ? target.cx : W / 2, tcy = target ? target.cy - top : H / 2;
  sw.style.fontSize = "60px"; sw.style.fontSize = 60 * tw / sw.getBoundingClientRect().width + "px";
  st.style.fontSize = "12px"; st.style.fontSize = 12 * (target ? target.tw : tw * .7) / st.getBoundingClientRect().width + "px";
  const sr = sign.getBoundingClientRect(), wr = sw.getBoundingClientRect();
  const ox = wr.left + wr.width / 2 - sr.left, oy = wr.top + wr.height / 2 - (sr.top);
  sign.style.left = tcx - ox + "px"; sign.style.top = tcy - oy + "px"; sign.style.transformOrigin = `${ox}px ${oy}px`;
  if (target && target.tcy != null) { const r2 = st.getBoundingClientRect(); st.style.marginTop = (target.tcy - top) - (r2.top - top + r2.height / 2) - 0 + "px"; }
  // Kevin (phones): the whole sign (two lines + tagline) is centred on the screen while it flies, not just its first word
  let blockOff = 0;
  if (target && target.wrap) { const s2 = sign.getBoundingClientRect(), w2 = sw.getBoundingClientRect(); blockOff = (s2.top + s2.height / 2) - (w2.top + w2.height / 2); }
  const vb = el.querySelector("#bkvb"), vf = el.querySelector("#bkvf");
  const NE = [...vb.children].map((e) => ({ el: e, hl: e.children[0], hr: e.children[1], sl: e.children[0].children[2], sr: e.children[1].children[2] }));
  const ns = Math.max(.55, Math.min(1.1, Math.min(W / 1600, H / 900) * 1.05));
  const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3), io = (x) => x < 0 ? 0 : x > 1 ? 1 : x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const t0 = performance.now(); let raf = 0, done = false, resolveIt;
  let bankerOn = false;
  function frame() {
    const t = (performance.now() - t0) / 1000;
    if (!bankerOn && t >= T.banker) { bankerOn = true; onBanker(); }
    if (t <= 9.7) notes.forEach((nn, i) => {
      const E = NE[i];
      if (t > 9.6) { E.el.style.display = "none"; return; }
      const z = nn.z0, k = (900 - z) / 900, hh = (H / 2 + 110) * k, ww = (W / 2 + 100) * k;
      let y = -hh - 200 + (nn.y0 * 2.4 * hh) + t * nn.v * 2 * hh; const span = 2 * hh + 400, stop = 5.2 + nn.y0 * 2.6, wt = Math.min(t, stop);
      { const yw = -hh - 200 + (nn.y0 * 2.4 * hh) + wt * nn.v * 2 * hh; const off = ((yw + hh + 200) % span + span) % span - hh - 200 - yw; y += off; }
      const ph = nn.p1 + t * nn.sf, x = nn.x0 * ww + Math.sin(ph) * nn.sw * k;
      const rz = Math.sin(ph) * 28 + nn.tw * .1, rx = Math.sin(ph * .7 + nn.p2) * 55 + t * nn.rx * 25, ry = Math.cos(ph) * 35 + t * nn.ry * 20;
      const bend = nn.b0 + 10 * Math.sin(nn.bf * t + nn.p1);
      E.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateZ(${rz.toFixed(1)}deg) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) scale(${ns})`;
      E.hl.style.transform = `rotateY(${bend.toFixed(1)}deg)`; E.hr.style.transform = `rotateY(${(-bend).toFixed(1)}deg)`;
      const R = Math.PI / 180, face = Math.abs(Math.cos(rx * R) * Math.cos(ry * R)), fog = Math.min(.7, Math.max(0, (-z - 600) / 3200));
      const fade = t > 7.2 ? Math.min(1, Math.pow((t - 7.2) / 2.2, 1.3)) : 0;
      const sl = Math.min(1, fog + (1 - fog) * (.5 * (1 - face) + .12)); E.sl.style.opacity = sl; E.sr.style.opacity = Math.max(0, sl - .12);
      E.el.style.opacity = 1 - fade;
      const want = z > -150 ? vf : vb; if (E.el.parentNode !== want) want.appendChild(E.el);
    });
    const a = ease((t - T.sign) / 2.6), b = io((t - T.land) / 1.3), big = Math.min(2.15, W * .9 / tw);
    const sc = (0.35 + 0.65 * a) * big * (1 - b) + b, dx = (W / 2 - tcx) * (1 - b), dy = (H / 2 - tcy + (blockOff ? -blockOff * sc : 20)) * (1 - b);
    sign.style.transform = `translate(${dx}px,${dy}px) scale(${sc})`;
    sign.style.opacity = Math.min(1, Math.max(0, (t - T.sign) / .8)) * (t > 7.9 ? Math.max(0, 1 - (t - 7.9) / .3) : 1);
    if (t >= T.end) return finish();
    raf = requestAnimationFrame(frame);
  }
  function finish() {
    if (done) return; done = true; cancelAnimationFrame(raf); clearTimeout(safety);
    window.removeEventListener("resize", onR); window.removeEventListener("keydown", onKey, true);
    el.classList.add("bye"); setTimeout(() => el.remove(), 450); resolveIt();
  }
  const onR = () => place();
  const onKey = (e) => { if (e.key === "Enter" || e.key === " " || e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finish(); } };
  window.addEventListener("resize", onR); window.addEventListener("keydown", onKey, true);
  el.addEventListener("click", finish);
  const safety = setTimeout(finish, (T.end + .3) * 1000); // also ends if animation frames stall (hidden tab)
  raf = requestAnimationFrame(frame);
  return { done: new Promise((r) => { resolveIt = r; }), stop: finish };
}
