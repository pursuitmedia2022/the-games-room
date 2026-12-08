// Scratch: answer reveal wording + Did-you-know icon concepts (not shipped).
import { answerChipSvg, playerChipSvg, chipSvg } from "../js/lib/chips.js";
import { subjectIconSvg } from "../js/data/subjects.js";

const TICK = '<svg viewBox="0 0 20 20"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CROSS = '<svg viewBox="0 0 20 20"><path d="M6.5 6.5l7 7M13.5 6.5l-7 7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>';
const G = 'fill="none" stroke="#e2c07f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const IC = {
  bulb: `<svg viewBox="0 0 32 32"><path ${G} d="M11.5 20.5c-2.4-1.8-3.8-4.3-3.8-7.2A8.3 8.3 0 0 1 16 5a8.3 8.3 0 0 1 8.3 8.3c0 2.9-1.4 5.4-3.8 7.2V23h-9v-2.5zM12.5 26.5h7M16 9.5a3.8 3.8 0 0 0-3.8 3.8"/></svg>`,
  star: `<svg viewBox="0 0 32 32"><path ${G} d="M16 4.5l3.4 7 7.6 1.1-5.5 5.4 1.3 7.6L16 22l-6.8 3.6 1.3-7.6L5 12.6l7.6-1.1z"/></svg>`,
  glass: `<svg viewBox="0 0 32 32"><path ${G} d="M2 0"/><path ${G} d="M8 0"/></svg>`,
  hourglass: `<svg viewBox="0 0 32 32"><path ${G} d="M9 4.5h14M9 27.5h14M10.5 4.5c0 6 5.5 7.5 5.5 11.5S10.5 21.5 10.5 27.5M21.5 4.5c0 6-5.5 7.5-5.5 11.5s5.5 5.5 5.5 11.5M13 24.5h6"/></svg>`,
  pin: `<svg viewBox="0 0 32 32"><path ${G} d="M16 28s-8-8.3-8-14a8 8 0 0 1 16 0c0 5.7-8 14-8 14z"/><circle cx="16" cy="14" r="3" ${G}/></svg>`,
  wine: `<svg viewBox="0 0 32 32"><path ${G} d="M10 4.5h12c0 7-2 11-6 11s-6-4-6-11zM16 15.5v11M11 27.5h10M10.6 9h10.8"/></svg>`,
};
const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };

const CSS = `
.rv .rv-head, .rv .rv-a, .rv .rv-q, .rv .rv-rule, .rv .rv-dyk, .rv .rv-facts li, .rv * { animation: none !important; }
.rv .rv-a { color:#f4f1ea !important; background:none !important; }
.rv .rv-lbl { color:#e2c07f; display:flex; align-items:center; gap:.6em; }
.cx-strike { color:#f19aa8; }
.cx-strike s { text-decoration-thickness: 2px; text-decoration-color: rgba(241,154,168,.8); color: rgba(244,241,234,.75); }
.cx-dot { width:1.25em; height:1.25em; border-radius:50%; display:inline-grid; place-items:center; flex:none; }
.cx-dot svg { width:.9em; height:.9em; } .cx-dot.good { background:#1f9a5c; } .cx-dot.bad { background:#c23a48; }
.cx-good { color:#7fe0ad; } .cx-good b { color:#e2c07f; margin-left:.2em; }
/* A: label above the answer, your pick struck through */
.cxA .rv-a { display:flex; align-items:center; gap:.4em; }
.cxA .rv-a .cx-dot { font-size:.62em; }
.cxA .rv-facts li { grid-template-columns: 34px 1fr; gap: 12px; }
.cxA .rv-facts li::before { display:none; }
.cxA .rv-facts li i { width:34px; height:34px; transform:scale(1.35); margin-top:.12em; display:block; }
.cxA .rv-facts li i svg { width:100%; height:100%; display:block; }
.cxA .rv-dyk { display:flex; align-items:center; gap:.5em; } .cxA .rv-dyk svg { width:1.5em; height:1.5em; }
/* B: two capsules: your answer vs the answer */
.cxB .cx-tiles { display:grid; gap:14px; margin-top:10px; justify-items:start; }
.cxB .cx-tile { display:flex; align-items:center; gap:14px; border-radius:99px; border:2px solid rgba(212,176,122,.75); background:rgba(14,14,16,.5); padding:.55em 1.4em .55em .6em; font-weight:700; font-size:1.35rem; color:#f4f1ea; }
.cxB .cx-tile .ch { width:2.2em; height:2.2em; flex:none; } .cxB .cx-tile .ch svg { width:100%; height:100%; display:block; }
.cxB .cx-tile.right { border-color:#2fbf7a; background:linear-gradient(90deg, rgba(31,154,92,.35), rgba(14,14,16,.5)); box-shadow:0 0 26px rgba(47,191,122,.25); }
.cxB .cx-tile.picked { border-color:rgba(194,58,72,.9); opacity:.8; } .cxB .cx-tile.picked span.t { text-decoration: line-through; text-decoration-color: rgba(241,154,168,.9); text-decoration-thickness:2px; }
.cxB .cx-tile .cx-dot { margin-left:.4em; font-size:.9em; }
.cxB .cx-tile .tag { font-size:.75rem; letter-spacing:.28em; color:#e2c07f; text-transform:uppercase; margin-left:.8em; font-weight:700; }
.cxB .cx-tile .who { display:flex; margin-left:.6em; } .cxB .cx-tile .who span { width:1.7em; height:1.7em; margin-left:-.35em; } .cxB .cx-tile .who svg { width:100%; height:100%; display:block; filter:drop-shadow(0 2px 4px rgba(0,0,0,.6)); }
.cxB .rv-facts li { grid-template-columns: 34px 1fr; gap: 12px; }
.cxB .rv-facts li::before { display:none; }
.cxB .rv-facts li i { width:34px; height:34px; margin-top:.15em; display:block; } .cxB .rv-facts li i svg { width:100%; height:100%; display:block; filter:drop-shadow(0 2px 3px rgba(0,0,0,.5)); }
/* C: answer first, verdict line under it; facts as icon rows */
.cxC .cx-under { margin-top:12px; display:flex; align-items:center; gap:.6em; }
.cxC .cx-under .chips { display:flex; gap:.4em; margin-left:.3em; } .cxC .cx-under .chips span { width:1.9em; height:1.9em; position:relative; }
.cxC .cx-under .chips svg { width:100%; height:100%; display:block; }
.cxC .cx-under .chips .bad svg { filter: grayscale(.8) brightness(.55); }
.cxC .rv-facts { gap:12px; }
.cxC .rv-facts { gap:16px; } .cxC .rv-facts li { grid-template-columns: 46px 1fr; gap: 16px; align-items:center; }
.cxC .rv-facts li::before { display:none; }
.cxC .rv-facts li i { width:46px; height:46px; border-radius:50%; border:2px solid rgba(212,176,122,.75); display:grid; place-items:center; }
.cxC .rv-facts li i svg { width:26px; height:26px; }
`;

const PL = [
  { name: "Ann", c: "--p1", icon: "fedora", ok: true, pick: 3 },
  { name: "Ben", c: "--p2", icon: "top", ok: false, pick: 0 },
  { name: "Cat", c: "--p3", icon: "ticket", ok: true, pick: 3 },
  { name: "Dan", c: "--p4", icon: "specs", ok: false, pick: 0 },
];
const pchip = (p) => `<span class="${p.ok ? "good" : "bad"}">${playerChipSvg(p.c, p.icon)}</span>`;

export function concept(v, mode, d) {
  // d = { answer, ai, pick, pi, pts, subject, icons:[..] }
  if (!document.getElementById("cxcss")) document.head.append(Object.assign(document.createElement("style"), { id: "cxcss", textContent: CSS }));
  const rv = document.querySelector(".rv");
  rv.classList.add("cx" + v);
  const head = rv.querySelector(".rv-head"), a = rv.querySelector(".rv-a"), q = rv.querySelector(".rv-q");
  const dyk = rv.querySelector(".rv-dyk"), lis = [...rv.querySelectorAll(".rv-facts li")];
  const good = mode === "right";
  const dot = (g) => `<i class="cx-dot ${g ? "good" : "bad"}">${g ? TICK : CROSS}</i>`;
  const nGot = PL.filter((p) => p.ok).length;
  if (v === "A") {
    if (mode === "wrong") head.innerHTML = `<span class="rv-ok cx-strike" style="display:inline-flex;align-items:center;gap:.55em">${dot(false)}You said&nbsp;<s>${d.pick}</s></span>`;
    else if (mode === "right") head.innerHTML = `<span class="rv-ok cx-good" style="display:inline-flex;align-items:center;gap:.55em">${dot(true)}You got it <b>${d.pts}</b></span>`;
    else head.innerHTML = `<span class="cx-good" style="display:inline-flex;align-items:center;gap:.55em">${dot(true)}${nGot} of ${PL.length} got it</span>`;
    head.after(el(`<div class="meta rv-lbl" style="margin-top:22px">The answer ${good ? "is" : "was"}</div>`));
    a.innerHTML = `<span>${d.answer}</span>`;
    dyk.innerHTML = IC.bulb + "<span>Did you know?</span>";
    lis.forEach((li) => li.prepend(el(`<i>${subjectIconSvg(d.subject)}</i>`)));
  }
  if (v === "B") {
    head.innerHTML = mode === "wrong" ? `<span class="cx-strike" style="color:#f19aa8">Not this time</span>` : mode === "right" ? `<span class="cx-good">Spot on <b>${d.pts}</b></span>` : `<span class="cx-good">${nGot} of ${PL.length} got it</span>`;
    const ach = `<span class="ch">${answerChipSvg(d.ai)}</span>`, pch = `<span class="ch">${answerChipSvg(d.pi)}</span>`;
    let tiles;
    if (mode === "wrong") tiles = `<div class="cx-tile right">${ach}<span class="t">${d.answer}</span>${dot(true)}<span class="tag">The answer</span></div><div class="cx-tile picked">${pch}<span class="t">${d.pick}</span>${dot(false)}<span class="tag">Your pick</span></div>`;
    else if (mode === "right") tiles = `<div class="cx-tile right">${ach}<span class="t">${d.answer}</span>${dot(true)}<span class="tag">The answer · your pick</span></div>`;
    else tiles = `<div class="cx-tile right">${ach}<span class="t">${d.answer}</span>${dot(true)}<span class="who">${PL.filter(p=>p.ok).map(pchip).join("")}</span></div><div class="cx-tile picked">${pch}<span class="t">${d.pick}</span>${dot(false)}<span class="who">${PL.filter(p=>!p.ok).map(pchip).join("")}</span></div>`;
    a.replaceWith(el(`<div class="cx-tiles">${tiles}</div>`));
    lis.forEach((li, i) => li.prepend(el(`<i>${chipSvg("#c9a25e", `<text x="50" y="52" text-anchor="middle" dominant-baseline="central" font-family="'Open Sans',Arial,sans-serif" font-weight="800" font-size="58" fill="#1a1206">${i + 1}</text>`, "#8a6a32")}</i>`)));
  }
  if (v === "C") {
    head.innerHTML = `<span class="rv-lbl">The answer ${good ? "is" : "was"}</span>`;
    let under;
    if (mode === "wrong") under = `<span class="cx-strike" style="display:inline-flex;align-items:center;gap:.55em">${dot(false)}You said ${d.pick}</span>`;
    else if (mode === "right") under = `<span class="cx-good" style="display:inline-flex;align-items:center;gap:.55em">${dot(true)}You got it <b>${d.pts}</b></span>`;
    else under = `<span class="cx-good" style="display:inline-flex;align-items:center;gap:.55em">${dot(true)}${nGot} of ${PL.length} got it</span><span class="chips">${PL.map(pchip).join("")}</span>`;
    a.after(el(`<div class="meta cx-under">${under}</div>`));
    lis.forEach((li, i) => li.prepend(el(`<i>${IC[d.icons[i]] || IC.bulb}</i>`)));
  }
}
// v5 (Kevin 2026-12-08): more air around the rule and under Did you know; icons without rings.
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.cxC .rv-rule { margin: 40px 0 38px !important; }
.cxC .rv-facts { margin-top: 26px !important; gap: 18px !important; }
.cxC .rv-facts li { grid-template-columns: 34px 1fr !important; gap: 14px !important; align-items: start !important; }
.cxC .rv-facts li i { width: 34px !important; height: 34px !important; border: 0 !important; margin-top: .05em; }
.cxC .rv-facts li i svg { width: 34px !important; height: 34px !important; }
` }));
// v6 (Kevin 2026-12-08): party chips carry the 3-letter name (namedChipSvg); 4 and 8 players, chips on their own row.
import { namedChipSvg } from "../js/lib/chips.js";
const NAMES = [["Kevin","--p1","fedora",1],["Sarah","--p2","vader",0],["Tom","--p3","t800",1],["Mia","--p4","specs",0],["Jack","--p5","ring",1],["Olivia","--p6","saber",1],["Liam","--p7","flux",0],["Zoe","--p8","fin",1]];
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.cxC .cx-row { display:flex; flex-wrap:wrap; gap:12px; margin:26px 0 22px; }
.cxC .cx-row .cxp { position:relative; width:62px; height:62px; }
.cxC .cx-row .cxp svg { width:100%; height:100%; display:block; filter: drop-shadow(0 3px 6px rgba(0,0,0,.55)); }
.cxC .cx-row .cxp.bad > svg { filter: grayscale(.7) brightness(.62) drop-shadow(0 3px 6px rgba(0,0,0,.55)); }
.cxC .cx-row .cxp i { position:absolute; right:-4px; top:-4px; width:22px; height:22px; border-radius:50%; display:grid; place-items:center; box-shadow:0 0 0 2px #0b2016; }
.cxC .cx-row .cxp i svg { width:15px; height:15px; filter:none; } .cxC .cx-row .cxp.good i { background:#1f9a5c; } .cxC .cx-row .cxp.bad i { background:#c23a48; }
` }));
export function partyNamed(n, only) {
  const rv = document.querySelector(".rv"); const ps = NAMES.slice(0, n);
  const under = rv.querySelector(".cx-under"); const got = ps.filter(p => p[3]).length;
  under.innerHTML = `<span class="cx-good" style="display:inline-flex;align-items:center;gap:.55em"><i class="cx-dot good">${TICK}</i>${got} of ${n} got it</span>`;
  const sorted = [...ps.filter(p => p[3]), ...ps.filter(p => !p[3])];
  const row = el(`<div class="cx-row">${sorted.map(p => `<span class="cxp ${p[3] ? "good" : "bad"}">${namedChipSvg(p[1], p[2], p[0])}<i>${p[3] ? TICK : CROSS}</i></span>`).join("")}</div>`); if (only) under.replaceWith(row); else under.after(row);
}
