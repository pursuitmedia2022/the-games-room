// Scratch mock for the separate answer-reveal screen concepts (not shipped).
import { goldFoil, blackCard, pokerChip } from "../js/lib/qcasino.js";
import { pic } from "../js/lib/qpics.js";
import { playerChipSvg, namedChipSvg, chipSvg } from "../js/lib/chips.js";
import { subjectIconSvg } from "../js/data/subjects.js";

const Q = "Which singer is nicknamed 'the Boss'?", A = "Bruce Springsteen";
const FACTS = [
  "The name goes back to his New Jersey bar-band days, when he was the one who collected the band's pay each night.",
  "<i>Born in the U.S.A.</i> (1984) has sold more than 30 million copies around the world.",
  "He has said he's never really liked being called 'the Boss'.",
];
const PL = [
  { name: "Ann", color: "--p1", icon: "fedora", ok: true, pts: 100, score: 400 },
  { name: "Ben", color: "--p2", icon: "top", ok: false, pts: 0, score: 250 },
  { name: "Cat", color: "--p3", icon: "ticket", ok: true, pts: 80, score: 380 },
  { name: "Dan", color: "--p4", icon: "specs", ok: false, pts: 0, score: 150 },
];
const draw = (o) => pic("bosschair", o);
const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const TICK = '<svg viewBox="0 0 20 20"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CROSS = '<svg viewBox="0 0 20 20"><path d="M6.5 6.5l7 7M13.5 6.5l-7 7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>';

const CSS = `
main.rv { max-width:none !important; padding:0 !important; }
.rvx { position:fixed; inset:96px 0 calc(var(--rail-h) * .62) 0; display:grid; z-index:5; }
.rv-lbl { font: var(--rail-font); letter-spacing:.32em; text-transform:uppercase; color:#e2c07f; }
.rv-q { font: 600 26px/1.3 "Open Sans", Arial, sans-serif; color: rgba(243,234,214,.62); margin: 14px 0 0; }
.rv-ans { font: 800 92px/1.02 "Open Sans", Arial, sans-serif; color:#fff; letter-spacing:-.01em; margin: 10px 0 0; text-shadow: 0 4px 30px rgba(0,0,0,.4); }
.rv-rule { height:2px; background: linear-gradient(90deg, rgba(212,176,122,.75), rgba(212,176,122,0)); margin: 34px 0 30px; width: 86%; }
.rv-facts { list-style:none; margin: 18px 0 0; padding:0; display:grid; gap: 22px; }
.rv-facts li { display:grid; grid-template-columns: 30px 1fr; gap: 14px; font: 500 29px/1.36 "Open Sans", Arial, sans-serif; color:#f3ead6; }
.rv-facts li::before { content:""; width:13px; height:13px; margin-top: 14px; background:#d4b07a; transform: rotate(45deg); }
.rv-res { display:inline-flex; align-items:center; gap:.8em; font: var(--rail-font); font-size: 30px; letter-spacing:.32em; text-transform:uppercase; }
.rv-res .dot { width: 44px; height: 44px; border-radius: 50%; display:grid; place-items:center; }
.rv-res .dot svg { width: 30px; height: 30px; }
.rv-res.good { color:#7fe0ad; } .rv-res.good .dot { background:#1f9a5c; box-shadow: 0 0 22px rgba(47,191,122,.6); }
.rv-res b { color:#e2c07f; font-weight:700; }
.rv-pic .cz { width: 100% !important; max-width: none !important; margin:0 !important; }
.rv-pic svg { width:100%; height:auto; display:block; }
/* rail extras */
.rv-who { position:fixed; left:0; right:0; bottom: calc(var(--rail-h) * .68 - 34px); display:flex; justify-content:center; gap: 26px; z-index:31; }
.rv-chip { position:relative; width: 68px; height:68px; }
.rv-chip > svg { width:100%; height:100%; display:block; filter: drop-shadow(0 4px 8px rgba(0,0,0,.6)); }
.rv-chip.bad > svg { filter: grayscale(.75) brightness(.6) drop-shadow(0 4px 8px rgba(0,0,0,.6)); }
.rv-chip .mk { position:absolute; right:-6px; top:-6px; width:28px; height:28px; border-radius:50%; display:grid; place-items:center; box-shadow:0 0 0 2px #0b2016; }
.rv-chip .mk svg { width:20px; height:20px; }
.rv-chip.good .mk { background:#1f9a5c; } .rv-chip.bad .mk { background:#c23a48; }
.rv-chip .pt { position:absolute; left:50%; top:-34px; transform:translateX(-50%); font: var(--rail-font); letter-spacing:.1em; color:#e2c07f; white-space:nowrap; }
.rv-verdict { position:fixed; left:0; right:0; bottom: calc(var(--rail-h) * .28); text-align:center; z-index:31; font: var(--rail-font); letter-spacing:.32em; text-transform:uppercase; color:#e2c07f; }
.rv-next { position:fixed; right: 6.2vw; bottom: calc(var(--rail-h) * .2); z-index:31; }
.rv-next .btn { font: var(--rail-font); letter-spacing:.32em; text-transform:uppercase; padding: .95em 2.4em; }
.rv-ring { position:fixed; right: 7.5vw; bottom: calc(var(--rail-h) * .2); width: 70px; height:70px; z-index:31; display:grid; place-items:center; font: var(--rail-font); color:#e2c07f; }
.rv-ring svg { position:absolute; inset:0; }
.rv-leaders { position:fixed; right: 30px; top: 50%; transform: translateY(-58%); z-index: 6; display:grid; gap: 18px; justify-items:start; }
.rv-leaders .rl { display:flex; align-items:center; gap: 16px; font: var(--rail-font); letter-spacing:.2em; color:#e2c07f; }
.rv-leaders .rl .rv-chip { width: 76px; height:76px; }
.rv-leaders .rl .up { color:#7fe0ad; font-size: 16px; letter-spacing:.1em; }
.grail-r { display:none !important; }
/* ---- A: split ---- */
.rvA { grid-template-columns: 44% 1fr; align-items:center; padding: 0 7vw 0 5vw; gap: 3vw; }
.rvA.party { padding-right: 15vw; grid-template-columns: 40% 1fr; }
.rvA .rv-pic { width: 100%; max-width: 720px; justify-self:center; }
/* ---- B: dealt card ---- */
.rvB { grid-template-columns: 560px 1fr; align-items:center; padding: 0 7vw 0 8vw; gap: 4vw; }
.rvB.party { padding-right: 15vw; grid-template-columns: 500px 1fr; gap: 3vw; }
.bigcard { position:relative; width: 100%; aspect-ratio: 5/7; border-radius: 26px; background: #121214; transform: rotate(-3deg);
  box-shadow: 0 30px 60px rgba(0,0,0,.65), inset 0 0 0 3px #121214, inset 0 0 0 7px #d4b07a; display:grid; grid-template-rows: auto 1fr auto; padding: 34px 60px 70px; }
.bigcard .ix { font: 700 40px/1 Georgia, serif; color:#e2c07f; display:flex; flex-direction:column; align-items:center; gap: 4px; position:absolute; }
.bigcard .ix.tl { left: 26px; top: 24px; } .bigcard .ix.br { right: 26px; bottom: 24px; transform: rotate(180deg); }
.bigcard .ix svg { width: 26px; height: 26px; }
.bigcard .art { margin: 50px auto 0; width: 108%; justify-self:center; }
.bigcard .art .cz { width:100% !important; }
.bigcard .cap { text-align:center; }
.bigcard .cap .rv-lbl { font-size: 18px; }
.bigcard .cap .nm { font: 800 56px/1.05 "Open Sans", Arial, sans-serif; margin-top: 12px; background: linear-gradient(180deg,#fff1b8,#e9c065 45%,#b9862f 70%,#f3d58a); -webkit-background-clip:text; background-clip:text; color: transparent; }
.fcards { display:grid; gap: 22px; }
.fcard { position:relative; border: 1.5px solid rgba(212,176,122,.6); border-radius: 16px; background: rgba(0,0,0,.2); padding: 22px 28px 24px 96px; font: 500 28px/1.36 "Open Sans", Arial, sans-serif; color:#f3ead6; }
.fcard .n { position:absolute; left: 24px; top: 22px; width: 50px; height:50px; }
.fcard .n svg { width:100%; height:100%; }
.rvB .head { margin-bottom: 26px; }
.rvB .head .rv-q { margin-top: 8px; }
/* ---- C: centre stage ---- */
.rvC { grid-template-rows: auto auto 1fr; justify-items:center; padding: 0 8vw; }
.rvC.party { grid-template-columns: 1fr; }
.rvC .top { display:grid; grid-template-columns: 1fr 520px 1fr; align-items:center; width:100%; }
.rvC .rv-pic { width: 520px; }
.arc { width: 1300px; height: 150px; margin-top: -10px; }
.arc text { font: 800 96px "Open Sans", Arial, sans-serif; letter-spacing: .08em; fill: #e2c07f; }
.cfacts { align-self:start; display:grid; grid-template-columns: repeat(3, 1fr); width: 100%; margin-top: 14px; }
.cfacts div { padding: 4px 38px; font: 500 26px/1.38 "Open Sans", Arial, sans-serif; color:#f3ead6; text-align:center; }
.cfacts div + div { border-left: 1.5px solid rgba(212,176,122,.45); }
.cfacts .rv-lbl { display:block; font-size: 17px; margin-bottom: 12px; }
.side { display:grid; gap: 22px; justify-items:center; align-content:center; }
.side .rv-lbl { margin-bottom: 40px; }
.side .rv-chip { width: 92px; height:92px; }
.side .row { display:flex; gap: 18px; }
.rvC .rv-res { margin-top: 0; }
/* ---- D: two beats ---- */
.rvD1 { justify-items:center; align-content:center; text-align:center; }
.rvD1 .rv-pic { width: 560px; }
.rvD1 .rv-ans { font-size: 124px; margin-top: 0; }
.rvD2 { grid-template-columns: 420px 1fr; align-items:center; padding: 0 9vw; gap: 5vw; }
.rvD2 .rv-pic { width: 420px; }
.dyk { font: 800 64px/1 "Open Sans", Arial, sans-serif; color:#e2c07f; letter-spacing: .04em; }
.big-fact { font: 500 48px/1.32 "Open Sans", Arial, sans-serif; color:#fff; margin: 30px 0 0; }
.pips { display:flex; gap: 14px; margin-top: 44px; align-items:center; }
.pips i { width: 14px; height: 14px; transform: rotate(45deg); border: 2px solid #d4b07a; }
.pips i.on { background:#d4b07a; }
.pips .rv-lbl { margin-left: 18px; }
`;

function chip(p, named = true, cls = "") {
  const c = el(`<span class="rv-chip ${cls}">${named ? namedChipSvg(p.color, p.icon, p.name) : playerChipSvg(p.color, p.icon)}</span>`);
  return c;
}
function railChips() {
  const row = el('<div class="rv-who"></div>');
  for (const p of PL) { const c = chip(p, true, p.ok ? "good" : "bad"); c.append(el(`<span class="mk">${p.ok ? TICK : CROSS}</span>`)); if (p.ok) c.append(el(`<span class="pt">+${p.pts}</span>`)); row.append(c); }
  return row;
}
function leaders() {
  const box = el('<div class="rv-leaders"><div class="rv-lbl" style="margin-bottom:6px">Leaders</div></div>');
  for (const p of [...PL].sort((a, b) => b.score - a.score)) {
    const r = el(`<div class="rl"></div>`); r.append(chip(p)); r.append(el(`<span>${p.score}${p.ok ? ` <span class="up">+${p.pts}</span>` : ""}</span>`)); box.append(r);
  }
  return box;
}
const result = () => `<div class="rv-res good"><span class="dot">${TICK}</span>Correct <b>+100</b></div>`;
const facts = () => `<ul class="rv-facts">${FACTS.map((f) => `<li><span>${f}</span></li>`).join("")}</ul>`;

export function run(concept, mode) {
  const party = mode === "party";
  document.head.append(el(`<style>${CSS}</style>`));
  const g = document.querySelector(".grail");
  const hud = el(party ? '<div class="hud"><span class="pill"><small>Question</small> <b>3 of 10</b></span></div>'
    : '<div class="hud"><span class="pill"><small>Score</small> <b>300</b></span><span class="pill"><small>Run</small> <b>3</b></span></div>');
  g.querySelector(".grail-l").replaceChildren(hud);
  const setM = () => { const m = document.querySelector(".grail .grail-m"); if (m && !m.textContent) m.innerHTML = `<span class="grail-icon">${subjectIconSvg("music")}</span><span>Music</span>`; };
  setM(); setInterval(setM, 100);
  document.querySelectorAll(".grail-who, .grail-next").forEach((n) => n.replaceChildren());
  const main = document.querySelector("main");
  main.className = (main.className + " rv").trim();
  main.replaceChildren();
  document.querySelectorAll(".ladder").forEach((n) => n.remove());
  let x;
  if (concept === "A") {
    x = el(`<div class="rvx rvA ${mode}"><div class="rv-pic">${goldFoil(draw, "music")}</div><div class="txt">
      ${party ? `<div class="rv-lbl">2 right · 2 wrong</div>` : result()}
      <p class="rv-q">${Q}</p><div class="rv-ans">${A}</div><div class="rv-rule"></div>
      <div class="rv-lbl dyk-l">Did you know?</div>${facts()}</div></div>`);
  } else if (concept === "B") {
    const sp = '<svg viewBox="0 0 100 100"><path d="M50 22 C42 34 28 40 28 52 C28 61 36 66 44 62 C43 68 40 72 37 75 L63 75 C60 72 57 68 56 62 C64 66 72 61 72 52 C72 40 58 34 50 22Z" fill="#e2c07f"/></svg>';
    const nchip = (i) => `<span class="n">${chipSvg("#1c1c22", "").replace("</svg>", `<text x="50" y="51" text-anchor="middle" dominant-baseline="central" font-family="Open Sans" font-weight="700" font-size="40" fill="#fff">${i}</text></svg>`)}</span>`;
    x = el(`<div class="rvx rvB ${mode}"><div class="bigcard"><span class="ix tl">A${sp}</span><span class="ix br">A${sp}</span>
      <div class="art rv-pic">${goldFoil(draw, "music")}</div><div></div><div class="cap"><div class="rv-lbl">The answer</div><div class="nm">${A}</div></div></div>
      <div class="txt"><div class="head">${party ? `<div class="rv-lbl">2 right · 2 wrong</div>` : result()}<p class="rv-q">${Q}</p></div>
      <div class="fcards">${FACTS.map((f, i) => `<div class="fcard">${nchip(i + 1)}${f}</div>`).join("")}</div></div></div>`);
  } else if (concept === "C") {
    const right = PL.filter((p) => p.ok), wrong = PL.filter((p) => !p.ok);
    x = el(`<div class="rvx rvC ${mode}"><div class="top"><div class="side l"></div><div class="rv-pic">${goldFoil(draw, "music")}</div><div class="side r"></div></div>
      <svg class="arc" viewBox="0 0 1300 150"><path id="arcp" d="M60 140 Q650 10 1240 140" fill="none"/><text text-anchor="middle"><textPath href="#arcp" startOffset="50%">${A.toUpperCase()}</textPath></text></svg>
      <div class="cfacts">${FACTS.map((f, i) => `<div><span class="rv-lbl">${["The name", "The record", "The man"][i]}</span>${f}</div>`).join("")}</div></div>`);
    const L = x.querySelector(".side.l"), R = x.querySelector(".side.r");
    if (party) {
      L.append(el('<div class="rv-lbl">Got it</div>')); const rl = el('<div class="row"></div>'); right.forEach((p) => { const c = chip(p, true, "good"); c.append(el(`<span class="mk">${TICK}</span>`)); c.append(el(`<span class="pt">+${p.pts}</span>`)); rl.append(c); }); L.append(rl);
      R.append(el('<div class="rv-lbl">Missed it</div>')); const rr = el('<div class="row"></div>'); wrong.forEach((p) => { const c = chip(p, true, "bad"); c.append(el(`<span class="mk">${CROSS}</span>`)); rr.append(c); }); R.append(rr);
    } else {
      L.append(el(result())); R.append(el(`<div class="rv-lbl" style="text-align:center;line-height:1.8">Question 3<br>${Q.replace("?", "")}</div>`));
    }
  } else if (concept === "D1") {
    x = el(`<div class="rvx rvD1 ${mode}"><div class="rv-pic">${goldFoil(draw, "music")}</div>
      <div class="rv-lbl" style="margin-top:6px">${party ? "2 right · 2 wrong" : "The answer"}</div><div class="rv-ans">${A}</div>
      ${party ? "" : `<div style="margin-top:28px">${result()}</div>`}</div>`);
  } else if (concept === "D2") {
    x = el(`<div class="rvx rvD2 ${mode}"><div class="rv-pic">${goldFoil(draw, "music")}</div><div>
      <div class="rv-lbl">${A}</div><div class="dyk" style="margin-top:18px">Did you know?</div>
      <p class="big-fact">${FACTS[0]}</p><div class="pips"><i class="on"></i><i></i><i></i><span class="rv-lbl">Fact 1 of 3</span></div></div></div>`);
  }
  document.body.append(x);
  if (party && concept !== "C") document.body.append(railChips());
  if (party && concept !== "C") document.body.append(leaders());
  if (party) document.body.append(el(`<div class="rv-ring"><svg viewBox="0 0 70 70"><circle cx="35" cy="35" r="30" fill="rgba(0,0,0,.25)" stroke="rgba(226,192,127,.25)" stroke-width="4"/><circle cx="35" cy="35" r="30" fill="none" stroke="#e2c07f" stroke-width="4" stroke-dasharray="120 188.5" transform="rotate(-90 35 35)"/></svg>8</div>`));
  else document.body.append(el('<div class="rv-next"><button class="btn mq">Next</button></div>'));
}

// ---- motion preview: rewrite the live question screen to the mock question, then cut to the reveal screen ----
export function prep() {
  const main = document.querySelector("main");
  const qp = main.querySelector(".question"); if (qp) qp.textContent = Q;
  const opts = ["Jon Bon Jovi", A, "Tom Petty", "Bob Seger"];
  main.querySelectorAll(".answer").forEach((b, i) => { b.querySelector(".label") ? (b.querySelector(".label").textContent = opts[i]) : null; b.dataset.value = opts[i]; b.onclick = null; });
  const art = main.querySelector(".q-art"); if (art) art.innerHTML = goldFoil(draw, "music");
  const m = main.querySelector(".meta"); if (m && !m.textContent.trim()) {}
}
export function pick() {
  document.querySelectorAll("main .answer").forEach((b) => { b.disabled = true; if (b.dataset.value === A) b.classList.add("correct"); });
}
export function out() {
  document.head.append(el(`<style>main{transition:opacity .45s, transform .45s} main.rv-out{opacity:0; transform: translateX(-40px)}</style>`));
  document.querySelector("main").classList.add("rv-out");
}
const ANIM = `
@keyframes rvPic { from { opacity:0; transform: scale(.6) translate(10%, -12%); } to { opacity:1; transform:none; } }
@keyframes rvUp { from { opacity:0; transform: translateY(26px); filter: blur(6px); } to { opacity:1; transform:none; filter:none; } }
@keyframes rvPop { 0% { opacity:0; transform: scale(.4); } 70% { opacity:1; transform: scale(1.12); } 100% { transform: scale(1); } }
@keyframes rvRule { from { width:0; } to { width:86%; } }
@keyframes rvDeal { from { opacity:0; transform: translateX(80px) rotate(2deg); } to { opacity:1; transform:none; } }
@keyframes rvShine { from { background-position: -150% 0; } to { background-position: 250% 0; } }
@keyframes rvDrop { 0% { opacity:0; transform: translateY(-60px) rotate(-90deg); } 70% { opacity:1; transform: translateY(6px) rotate(8deg); } 100% { transform:none; } }
.anim .rv-pic { animation: rvPic .8s cubic-bezier(.2,.9,.3,1) both; }
.anim .rv-res, .anim .txt > .rv-lbl:not(.dyk-l) { animation: rvPop .5s .45s both; }
.anim .rv-q { animation: rvUp .5s .6s both; }
.anim .rv-ans { animation: rvUp .7s .75s both; background: linear-gradient(100deg, #fff 42%, #ffe9a8 50%, #fff 58%) 0 0 / 200% 100%; -webkit-background-clip:text; background-clip:text; color: transparent; }
.anim .rv-ans.shine { animation: rvUp .7s .75s both, rvShine 1.4s 1.5s ease-in-out both; }
.anim .rv-rule { animation: rvRule .8s 1.2s both; }
.anim .dyk-l { animation: rvUp .5s 1.6s both; }
.anim .rv-facts li { animation: rvDeal .55s cubic-bezier(.2,.9,.3,1) both; }
.anim .rv-facts li:nth-child(1) { animation-delay: 2.0s; } .anim .rv-facts li:nth-child(2) { animation-delay: 2.6s; } .anim .rv-facts li:nth-child(3) { animation-delay: 3.2s; }
.anim-next .rv-next, .anim-next .rv-ring { animation: rvUp .5s 3.8s both; }
.anim-next .rv-who .rv-chip { animation: rvDrop .6s both; }
.anim-next .rv-who .rv-chip:nth-child(1) { animation-delay: .9s; } .anim-next .rv-who .rv-chip:nth-child(2) { animation-delay: 1.05s; } .anim-next .rv-who .rv-chip:nth-child(3) { animation-delay: 1.2s; } .anim-next .rv-who .rv-chip:nth-child(4) { animation-delay: 1.35s; }
.anim-next .rv-chip .mk { animation: rvPop .4s 1.8s both; } .anim-next .rv-chip .pt { animation: rvUp .5s 2s both; }
.anim-next .rv-leaders .rl { animation: rvDeal .5s both; } .anim-next .rv-leaders .rl:nth-child(2){animation-delay:2.2s} .anim-next .rv-leaders .rl:nth-child(3){animation-delay:2.35s} .anim-next .rv-leaders .rl:nth-child(4){animation-delay:2.5s} .anim-next .rv-leaders .rl:nth-child(5){animation-delay:2.65s}
`;
export function runAnim(concept, mode) {
  document.head.append(el(`<style>${ANIM}</style>`));
  document.body.classList.add("anim-next");
  run(concept, mode);
  const x = document.querySelector(".rvx"); x.classList.add("anim");
  x.querySelector(".rv-ans")?.classList.add("shine");
  document.querySelector("main").classList.remove("rv-out");
}

// ---- A2 (Kevin 2026-12-06): concept A inside the real question layout, same fonts and sizes as the question page ----
const CSS2 = `
.rv2-q { font-weight: 600; font-size: 24.73px; line-height: 37.1px; color: rgba(244,241,234,.6); margin: 6px 0 0; }
.rv2-rule { height: 2px; background: linear-gradient(90deg, rgba(212,176,122,.75), rgba(212,176,122,0)); margin: 26px 0 24px; }
.rv2-facts { list-style: none; margin: 14px 0 0; padding: 0; display: grid; gap: 14px; }
.rv2-facts li { display: grid; grid-template-columns: 26px 1fr; gap: 10px; font-weight: 600; font-size: 24.73px; line-height: 37.1px; color: #f4f1ea; }
.rv2-facts li::before { content: ""; width: 11px; height: 11px; margin-top: 13px; background: #d4b07a; transform: rotate(45deg); }
main .meta .rv2-ok { display: inline-flex; align-items: center; gap: .55em; color: #7fe0ad; }
main .meta .rv2-ok i { width: 1.25em; height: 1.25em; border-radius: 50%; background: #1f9a5c; display: inline-grid; place-items: center; }
main .meta .rv2-ok i svg { width: .9em; height: .9em; }
main .meta .rv2-ok b { color: #e2c07f; font-weight: 700; }
.timer { visibility: hidden; }
`;
export function runA2(mode, anim = false) {
  const party = mode === "party";
  document.head.append(el(`<style>${CSS}${CSS2}${anim ? ANIM2 : ""}</style>`));
  const setM = () => { const m = document.querySelector(".grail .grail-m"); if (m && !m.textContent) m.innerHTML = `<span class="grail-icon">${subjectIconSvg("music")}</span><span>Music</span>`; };
  setM(); setInterval(setM, 100);
  const g = document.querySelector(".grail");
  g.querySelector(".grail-l").replaceChildren(el(party ? '<div class="hud"><span class="pill"><small>Question</small> <b>3 of 10</b></span></div>'
    : '<div class="hud"><span class="pill"><small>Score</small> <b>300</b></span><span class="pill"><small>Run</small> <b>3</b></span></div>'));
  document.querySelectorAll(".grail-who, .grail-next").forEach((n) => n.replaceChildren());
  if (party) { document.body.classList.add("has-ladder"); document.head.append(el('<style>body main { margin-right: clamp(340px, 28vw, 480px) !important; }</style>')); }
  const box = document.querySelector("main .has-art");
  box.querySelector(".q-art").innerHTML = goldFoil(draw, "music");
  [...box.children].forEach((c) => { if (!c.classList.contains("q-art")) c.remove(); });
  const meta = el(`<div class="meta">${party ? "<span>2 right · 2 wrong</span>" : `<span class="rv2-ok"><i>${TICK}</i>Correct <b>+100</b></span>`}</div>`);
  box.append(meta, el(`<p class="question rv2-a">${A}</p>`), el(`<p class="rv2-q">${Q}</p>`), el('<div class="rv2-rule"></div>'),
    el('<div class="meta rv2-dyk">Did you know?</div>'), el(`<ul class="rv2-facts">${FACTS.map((f) => `<li><span>${f}</span></li>`).join("")}</ul>`));
  if (anim) box.classList.add("anim2");
  if (party) { document.body.append(railChips()); document.body.append(leaders());
    document.body.append(el(`<div class="rv-ring"><svg viewBox="0 0 70 70"><circle cx="35" cy="35" r="30" fill="rgba(0,0,0,.25)" stroke="rgba(226,192,127,.25)" stroke-width="4"/><circle cx="35" cy="35" r="30" fill="none" stroke="#e2c07f" stroke-width="4" stroke-dasharray="120 188.5" transform="rotate(-90 35 35)"/></svg>8</div>`)); }
  else document.body.append(el('<div class="rv-next"><button class="btn mq">Next</button></div>'));
  if (anim) document.body.classList.add("anim-next");
  document.querySelector("main").classList.remove("rv-out");
}
const ANIM2 = `
@keyframes rvUp { from { opacity:0; transform: translateY(22px); filter: blur(5px); } to { opacity:1; transform:none; filter:none; } }
@keyframes rvPop { 0% { opacity:0; transform: scale(.4); } 70% { opacity:1; transform: scale(1.1); } 100% { transform: scale(1); } }
@keyframes rvRule { from { transform: scaleX(0); } to { transform: none; } }
@keyframes rvDeal { from { opacity:0; transform: translateX(70px); } to { opacity:1; transform:none; } }
@keyframes rvShine { from { background-position: 150% 0; } to { background-position: -50% 0; } }
@keyframes rvDrop { 0% { opacity:0; transform: translateY(-60px) rotate(-90deg); } 70% { opacity:1; transform: translateY(6px) rotate(8deg); } 100% { transform:none; } }
@keyframes rvPic { 0% { transform: none; } 40% { transform: scale(1.06) rotate(-2deg); } 100% { transform: none; } }
.anim2 > .q-art { animation: rvPic .9s .1s ease-in-out both; }
.anim2 > .meta:first-of-type { animation: rvPop .5s .2s both; transform-origin: left center; }
.anim2 > .rv2-a { animation: rvUp .6s .4s both, rvShine 1.3s 1.1s ease-in-out both; background: linear-gradient(100deg, #f4f1ea 42%, #ffe9a8 50%, #f4f1ea 58%) 0 0 / 250% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; }
.anim2 > .rv2-q { animation: rvUp .5s .7s both; }
.anim2 > .rv2-rule { animation: rvRule .7s 1s both; transform-origin: left; }
.anim2 > .rv2-dyk { animation: rvUp .5s 1.4s both; }
.anim2 .rv2-facts li { animation: rvDeal .5s cubic-bezier(.2,.9,.3,1) both; }
.anim2 .rv2-facts li:nth-child(1) { animation-delay: 1.8s; } .anim2 .rv2-facts li:nth-child(2) { animation-delay: 2.3s; } .anim2 .rv2-facts li:nth-child(3) { animation-delay: 2.8s; }
.anim-next .rv-next, .anim-next .rv-ring { animation: rvUp .5s 3.4s both; }
.anim-next .rv-who .rv-chip { animation: rvDrop .6s both; }
.anim-next .rv-who .rv-chip:nth-child(1) { animation-delay: .6s; } .anim-next .rv-who .rv-chip:nth-child(2) { animation-delay: .75s; } .anim-next .rv-who .rv-chip:nth-child(3) { animation-delay: .9s; } .anim-next .rv-who .rv-chip:nth-child(4) { animation-delay: 1.05s; }
.anim-next .rv-chip .mk { animation: rvPop .4s 1.5s both; } .anim-next .rv-chip .pt { animation: rvUp .5s 1.7s both; }
.anim-next .rv-leaders .rl { animation: rvDeal .5s both; } .anim-next .rv-leaders .rl:nth-child(2){animation-delay:1.9s} .anim-next .rv-leaders .rl:nth-child(3){animation-delay:2.05s} .anim-next .rv-leaders .rl:nth-child(4){animation-delay:2.2s} .anim-next .rv-leaders .rl:nth-child(5){animation-delay:2.35s}
`;

export function partyQ() { document.body.classList.add("has-ladder"); document.head.append(el('<style>body main { margin-right: clamp(340px, 28vw, 480px) !important; }</style>')); document.body.append(leaders()); document.body.append(railChips()); document.querySelectorAll(".rv-who .mk, .rv-who .pt, .rv-leaders .up").forEach((n) => n.remove()); }
