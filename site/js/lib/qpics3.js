/* Drawings for the third 500 questions (Kevin, 2026-12-08: "Lets get another 500 questions with their images and facts").
   Same rules as qpics.js and qpics2.js: keyed by the exact question text, centred on 0,0 at about ±110, colours by key,
   never shows the answer. Ids start with t_ so they can never clash with the first two sets. */
import { ring, star, twinkle, T, oval, leaf } from "./qpics-kit.js";

const qm = (C, x, y, s = 60, c) => T(x, y, s, c || C.dark, "?");
const cloud = (o, x, y, r, C) => `<path d="M${x - r * 1.6} ${y + r * .6} a${r * .7} ${r * .7} 0 0 1 ${r * .6} ${-r * .8} a${r} ${r} 0 0 1 ${r * 1.8} 0 a${r * .7} ${r * .7} 0 0 1 ${r * .6} ${r * .8} Z" ${o(C.white, 4)}/>`;
const sea = (o, ln, C, y = 40) => `<path d="M-130 ${y} Q-90 ${y - 10} -50 ${y} T30 ${y} T130 ${y} Q126 ${Math.max(y + 60, 100)} 0 ${Math.max(y + 70, 112)} Q-126 ${Math.max(y + 60, 100)} -130 ${y} Z" ${o(C.blue)}/><path d="M-100 ${y + 24} q14 -6 28 0 M40 ${y + 30} q14 -6 28 0" ${ln(3, C.white)}/>`;
const hill = (o, C, y = 60, c) => `<path d="M-130 ${y} Q-60 ${y - 40} 0 ${y - 10} T130 ${y - 6} L124 ${y + 40} Q0 ${y + 60} -124 ${y + 40} Z" ${o(c || C.green)}/>`;
const spark = (ln, C, pts) => pts.map(([x, y, k]) => `<path d="${twinkle(x, y, k)}" ${ln(4, C.gold)}/>`).join("");
const book = (o, ln, C, c, x = 0, y = 0, r = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-60" y="-80" width="120" height="160" rx="6" ${o(c)}/><rect x="-60" y="-80" width="18" height="160" rx="4" ${o(C.dark, 4)}/><rect x="-26" y="-50" width="70" height="36" rx="4" ${o(C.cream, 3)}/></g>`;
const pin = (o, C, x, y, s = 1, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 40 Q-24 10 -24 -8 A24 24 0 1 1 24 -8 Q24 10 0 40 Z" ${o(c || C.red, 4)}/><circle cy="-8" r="9" fill="${C.white}"/></g>`;
const ball = (o, ln, C, x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" ${o(c || C.white)}/>`;
const globe = (o, ln, C, r = 96) => `<circle r="${r}" ${o(C.blue)}/><path d="M${-r * .6} ${-r * .5} Q${-r * .1} ${-r * .8} ${r * .3} ${-r * .6} Q${r * .2} ${-r * .2} ${-r * .3} ${-r * .1} Z M${r * .1} ${r * .2} Q${r * .5} ${r * .1} ${r * .7} ${r * .4} Q${r * .4} ${r * .7} ${r * .2} ${r * .6} Z" ${o(C.green, 3)}/>`;
const note = (o, C, x, y, s = 1, c) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="14" ry="10" transform="rotate(-20)" ${o(c || C.dark, 3)}/><path d="M12 -4 L12 -60 Q30 -50 34 -34" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/></g>`;
const screen = (o, ln, C, body, c) => `<rect x="-110" y="-80" width="220" height="140" rx="12" ${o(c || C.dark)}/><rect x="-96" y="-68" width="192" height="116" rx="6" ${o(C.sky, 3)}/>${body}<path d="M-30 60 L-40 92 M30 60 L40 92 M-60 92 L60 92" ${ln(6)}/>`;

export const D3 = {
  /* ---------- general, third 500 ---------- */
  t_rhino: (o, ln, C) => `${hill(o, C, 80, C.yellow)}<path d="M-100 40 Q-110 -30 -50 -46 Q10 -60 50 -30 L70 -40 Q90 -40 104 -10 L110 20 Q100 34 80 30 L70 40 L60 80 L40 80 L38 50 Q0 60 -40 54 L-44 80 L-64 80 L-70 50 Q-96 56 -100 40 Z" ${o(C.grey)}/>
    <path d="M96 -12 L120 -50 L106 -6 Z M78 -32 L86 -58 L90 -32 Z" ${o(C.cream, 4)}/><path d="M50 -30 L56 -56 L66 -36" ${o(C.grey, 4)}/><circle cx="76" cy="-12" r="4" fill="#000"/><path d="M-20 -30 Q0 -10 -10 20" ${ln(3)}/>`,
  t_horse: (o, ln, C) => `<path d="M-40 110 Q-50 40 -20 0 Q-30 -40 0 -80 L10 -110 L24 -84 Q60 -80 90 -30 Q100 -10 84 0 Q70 6 50 -10 Q40 30 50 110 Z" ${o(C.brown)}/>
    <path d="M0 -80 Q-30 -60 -36 -20 Q-44 20 -40 60 Q-60 20 -50 -20 Q-40 -70 0 -80 Z" ${o(C.dark, 4)}/><circle cx="40" cy="-48" r="5" fill="#000"/><circle cx="80" cy="-14" r="4" fill="#000"/>${qm(C, -90, -40, 60, C.white)}`,
  t_sheep: (o, ln, C) => `${hill(o, C, 70)}${[[-50, -20, 34], [-10, -40, 36], [30, -24, 34], [-30, 10, 34], [20, 12, 34], [56, -2, 28]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${o(C.white)}/>`).join("")}
    <path d="M-36 40 L-36 80 M-6 44 L-6 84 M24 44 L24 84 M48 38 L48 78" ${ln(10)}/><ellipse cx="-86" cy="-20" rx="26" ry="34" ${o(C.dark)}/><path d="M-106 -40 L-128 -50 L-110 -28 M-66 -40 L-44 -52 L-60 -28" ${o(C.dark, 3)}/><circle cx="-94" cy="-26" r="4" fill="#fff"/><circle cx="-78" cy="-26" r="4" fill="#fff"/>`,
  t_dogfear: (o, ln, C) => `<g transform="translate(-40 20)"><ellipse cx="0" cy="20" rx="56" ry="34" ${o(C.orange)}/><circle cx="-54" cy="-20" r="30" ${o(C.orange)}/><path d="M-74 -40 Q-90 -10 -70 4 M-34 -44 Q-20 -14 -40 0" ${o(C.brown, 4)}/><ellipse cx="-80" cy="-12" rx="10" ry="7" fill="#111"/><circle cx="-56" cy="-26" r="4" fill="#000"/>
    <path d="M-30 50 L-30 80 M30 50 L30 80 M-10 52 L-10 80 M14 52 L14 80" ${ln(9)}/><path d="M54 10 Q80 -20 74 -40" ${ln(8, C.orange)}/></g>
    <g transform="translate(80 -40)"><circle r="30" ${o(C.cream)}/><circle cx="-10" cy="-4" r="6" ${o(C.white, 3)}/><circle cx="10" cy="-4" r="6" ${o(C.white, 3)}/><ellipse cy="14" rx="8" ry="10" fill="#111"/></g>${T(80, 60, 70, C.red, "!")}`,
  t_crystal: (o, ln, C) => `${[[-40, -14], [40, 14]].map(([x, r]) => `<g transform="translate(${x} 10) rotate(${r})"><path d="M-30 -90 L30 -90 L20 -20 Q0 -4 -20 -20 Z" fill="${C.sky}" fill-opacity=".6" stroke="#111" stroke-width="5" stroke-linejoin="round"/><path d="M0 -12 L0 60 M-30 66 L30 66" ${ln(6)}/><path d="M-20 -60 L-12 -30" ${ln(3, C.white)}/></g>`).join("")}${spark(ln, C, [[0, -100, 14], [-90, -70, 10], [90, -80, 10]])}`,
  t_octagon: (o, ln, C) => `<g transform="rotate(-30)"><rect x="-110" y="20" width="220" height="34" rx="3" ${o(C.yellow)}/>${Array.from({ length: 11 }, (_, i) => `<path d="M${-100 + i * 20} 20 L${-100 + i * 20} ${i % 2 ? 32 : 40}" ${ln(3)}/>`).join("")}</g>
    <g transform="translate(40 -30) rotate(40)"><rect x="-10" y="-70" width="20" height="120" ${o(C.orange)}/><path d="M-10 50 L0 76 L10 50 Z" ${o(C.cream, 4)}/><rect x="-10" y="-86" width="20" height="16" rx="3" ${o(C.pink, 4)}/></g>${qm(C, -50, -20, 90, C.white)}`,
  t_times: (o, ln, C) => `<rect x="-120" y="-80" width="240" height="150" rx="8" ${o(C.brown)}/><rect x="-106" y="-66" width="212" height="122" ${o(C.green, 4)}/>${T(0, 12, 64, C.white, "9 × 7")}${T(0, 52, 30, C.yellow, "= ?")}<rect x="40" y="70" width="40" height="12" rx="3" ${o(C.white, 3)}/>`,
  t_setsquare: (o, ln, C) => `<path d="M-110 60 A110 110 0 0 1 110 60 Z" fill="${C.sky}" fill-opacity=".6" stroke="#111" stroke-width="6"/><path d="M-60 60 A60 60 0 0 1 60 60" ${ln(4)}/>${Array.from({ length: 19 }, (_, i) => { const a = Math.PI * i / 18; return `<path d="M${(-Math.cos(a) * 110).toFixed(1)} ${(60 - Math.sin(a) * 110).toFixed(1)} L${(-Math.cos(a) * (i % 3 ? 98 : 90)).toFixed(1)} ${(60 - Math.sin(a) * (i % 3 ? 98 : 90)).toFixed(1)}" ${ln(3)}/>`; }).join("")}
    <path d="M0 60 L0 -40 M0 60 L80 60" ${ln(6, C.red)}/>${T(40, 30, 40, C.dark, "?")}`,
  t_tenshape: (o, ln, C) => `${[-1, 1].map((s) => `<g transform="translate(${s * 56} 20) scale(${s} 1)"><path d="M-40 80 L-44 0 L-60 -40 Q-62 -54 -50 -54 Q-40 -54 -36 -40 L-26 -10 L-26 -80 Q-26 -94 -14 -94 Q-2 -94 -2 -80 L-2 -16 L2 -90 Q2 -104 14 -104 Q26 -104 26 -90 L24 -16 L30 -80 Q32 -94 44 -92 Q56 -90 54 -76 L48 0 L52 -50 Q54 -62 64 -60 Q74 -58 72 -46 L64 20 L40 80 Z" ${o(C.cream)}/></g>`).join("")}${qm(C, 0, -84, 50, C.white)}`,
  t_mice: (o, ln, C) => `<path d="M-130 70 L130 70" ${ln(6, C.brown)}/>${[[-40, 0], [50, 10]].map(([x, s], i) => `<g transform="translate(${x} 40) scale(${i ? -1 : 1} 1)"><path d="M-40 26 Q-50 -20 0 -24 Q40 -26 50 10 L60 20 Q40 30 -40 26 Z" ${o(C.grey)}/><circle cx="20" cy="-26" r="14" ${o(C.pink, 4)}/><circle cx="40" cy="6" r="4" fill="#000"/><path d="M-40 20 Q-80 20 -80 -10 Q-80 -30 -60 -30" ${ln(4, C.pink)}/></g>`).join("")}
    ${[[-60, -60], [10, -80], [70, -50]].map(([x, y]) => `<path d="M${x} ${y} l6 -30 M${x + 10} ${y} l-4 -28 M${x + 18} ${y} l8 -24" ${ln(4, C.yellow)}/>`).join("")}`,
  t_governess: (o, ln, C) => `<rect x="-90" y="-100" width="180" height="200" rx="4" ${o(C.dark)}/><path d="M-70 -40 Q-70 -84 0 -84 Q70 -84 70 -40 L70 80 L-70 80 Z" ${o(C.blue, 4)}/><path d="M0 -84 L0 80 M-70 0 L70 0" ${ln(6)}/><circle cx="40" cy="-50" r="16" ${o(C.cream, 3)}/>
    <g transform="translate(-30 50)"><rect x="-10" y="-30" width="20" height="50" ${o(C.cream, 4)}/><path d="M0 -34 Q-10 -50 0 -66 Q10 -50 0 -34 Z" ${o(C.yellow, 3)}/><ellipse cy="22" rx="30" ry="8" ${o(C.gold, 4)}/></g>`,
  t_foursisters: (o, ln, C) => `<path d="M-120 -40 L120 -40" ${ln(10, C.brown)}/>${[[-84, C.pink], [-28, C.blue], [28, C.yellow], [84, C.purple]].map(([x, c]) => `<g transform="translate(${x} -20)"><path d="M0 -20 L0 -6" ${ln(4)}/><path d="M-12 -4 L12 -4 L30 90 L-30 90 Z" ${o(c, 5)}/><path d="M-12 -4 Q-20 10 -26 26 M12 -4 Q20 10 26 26" ${ln(8, c)}/><path d="M-12 -4 Q-20 10 -26 26 M12 -4 Q20 10 26 26" ${ln(3)}/><path d="M-26 60 L26 60" ${ln(3, C.white)}/></g>`).join("")}`,
  t_portrait: (o, ln, C) => `<rect x="-90" y="-110" width="180" height="220" rx="6" ${o(C.gold)}/><rect x="-66" y="-86" width="132" height="172" ${o(C.dark, 4)}/><ellipse cy="-20" rx="34" ry="44" ${o(C.grey, 4)}/><path d="M-60 86 Q-60 30 0 30 Q60 30 60 86 Z" ${o(C.purple, 4)}/>${T(0, -2, 44, C.white, "?")}${spark(ln, C, [[-100, -100, 10], [104, 90, 10]])}`,
  t_warpeace: (o, ln, C) => `<g transform="rotate(30)"><path d="M0 -110 Q14 -20 6 60 L-6 60 Q-10 -20 0 -110 Z" ${o(C.grey)}/><rect x="-30" y="56" width="60" height="10" rx="4" ${o(C.gold, 4)}/><rect x="-7" y="66" width="14" height="40" rx="4" ${o(C.brown, 4)}/></g>
    <g transform="translate(-20 -10)"><path d="M-30 10 Q-60 -40 -10 -50 Q20 -46 30 -20 Q50 -40 80 -36 Q60 0 30 10 Q0 30 -30 10 Z" ${o(C.white)}/><path d="M-10 -50 Q-30 -76 -60 -70" ${ln(5)}/><circle cx="-40" cy="-10" r="4" fill="#000"/><path d="M-60 -4 L-76 0 L-60 6" ${o(C.orange, 3)}/></g>`,
  t_oldfisher: (o, ln, C) => `${sea(o, ln, C, 40)}<path d="M-90 30 L10 30 L0 54 L-80 54 Z" ${o(C.brown)}/><path d="M-40 30 L-40 -60 L0 20" ${o(C.cream, 4)}/>
    <g transform="translate(60 -40) rotate(-20)"><path d="M-50 0 Q0 -30 50 0 Q0 26 -50 0 Z" ${o(C.blue)}/><path d="M50 0 L74 -20 L66 0 L74 20 Z M-50 0 L-90 -4" ${o(C.blue, 4)}/><path d="M-10 -20 L10 -44 L20 -16" ${o(C.blue, 4)}/><circle cx="-30" cy="-4" r="4" fill="#000"/></g><path d="M-20 -40 Q20 -60 30 -40" ${ln(2)}/>`,
  t_treasuremap: (o, ln, C) => `<path d="M-110 -80 L100 -90 Q90 -40 110 0 Q96 50 106 90 L-100 84 Q-90 40 -110 0 Q-96 -40 -110 -80 Z" ${o(C.cream)}/><path d="M-80 -40 Q-50 -70 -10 -40 Q20 -10 -10 20 Q-50 30 -80 -40 Z" ${o(C.green, 4)}/>
    <path d="M-30 -10 Q10 40 50 30 Q70 20 70 50" fill="none" stroke="${C.red}" stroke-width="4" stroke-dasharray="8 6"/><path d="M60 40 L80 60 M80 40 L60 60" ${ln(8, C.red)}/>`,
  t_mockingjay: (o, ln, C) => `<circle r="96" fill="none" stroke="${C.gold}" stroke-width="12"/><circle r="96" ${ln(3)}/><g transform="rotate(-10)"><path d="M-70 20 Q-20 -20 30 -10 L60 -30 L50 -4 Q60 10 40 20 Q0 40 -70 20 Z" ${o(C.gold)}/><path d="M-20 0 Q-40 -60 -90 -70 Q-50 -30 -40 10 Z M0 0 Q20 -70 60 -80 Q40 -30 20 10 Z" ${o(C.gold, 4)}/><circle cx="34" cy="-10" r="4" fill="#000"/></g><path d="M-90 60 L90 -20" ${ln(5)}/><path d="M90 -20 L74 -26 L80 -10 Z" ${o(C.dark, 3)}/>`,
  t_bookthief: (o, ln, C) => `${[[-80, C.red], [-46, C.blue], [-12, C.green], [56, C.purple]].map(([x, c]) => `<rect x="${x}" y="-40" width="30" height="130" rx="3" ${o(c, 5)}/><path d="M${x + 6} -20 L${x + 24} -20 M${x + 6} 70 L${x + 24} 70" ${ln(3, C.cream)}/>`).join("")}
    <g transform="translate(36 -30) rotate(-20)"><rect x="-15" y="-60" width="30" height="130" rx="3" ${o(C.yellow, 5)}/></g><path d="M50 -60 Q70 -90 110 -80 L110 -50 Q80 -60 66 -40 Z" ${o(C.cream, 5)}/><path d="M-110 90 L110 90" ${ln(8, C.brown)}/>`,
  t_brilliant: (o, ln, C) => `<circle cx="70" cy="-60" r="36" ${o(C.yellow)}/>${hill(o, C, 50, C.gold)}${[-100, -50, 0, 50, 100].map((x) => `<path d="M${x} 30 L${x} 90" ${ln(6, C.brown)}/>`).join("")}<path d="M-110 46 L110 46 M-110 70 L110 70" ${ln(5, C.brown)}/>
    <g transform="translate(-50 -40) rotate(-10)"><ellipse rx="60" ry="16" ${o(C.cream)}/><path d="M-30 -4 Q-30 -40 0 -40 Q30 -40 30 -4 Z" ${o(C.cream)}/><path d="M-30 -10 L30 -10" ${ln(6, C.red)}/></g>`,
  t_windmill: (o, ln, C) => `${hill(o, C, 80, C.yellow)}<path d="M-50 80 L-30 -40 L30 -40 L50 80 Z" ${o(C.cream)}/><path d="M-30 -40 L0 -70 L30 -40 Z" ${o(C.red)}/><rect x="-10" y="40" width="20" height="40" ${o(C.brown, 4)}/>
    ${[20, 110, 200, 290].map((a) => `<g transform="translate(0 -50) rotate(${a})"><rect x="-10" y="-100" width="20" height="90" ${o(C.white, 4)}/><path d="M-10 -80 L10 -80 M-10 -55 L10 -55 M-10 -30 L10 -30" ${ln(2)}/></g>`).join("")}<circle cy="-50" r="8" ${o(C.dark, 3)}/>
    <path d="M-120 60 L-60 10" ${ln(5, C.brown)}/><path d="M-60 10 L-48 0" ${ln(3, C.grey)}/>`,
  t_athens: (o, ln, C) => `<path d="M-110 90 L-110 -40 Q-110 -110 0 -110 Q110 -110 110 -40 L110 90" ${o(C.cream)}/><path d="M-80 90 L-80 -30 Q-80 -80 0 -80 Q80 -80 80 -30 L80 90 Z" ${o(C.sky, 4)}/><path d="M-110 90 L110 90" ${ln(6)}/>
    ${[[-20, C.red], [20, C.blue]].map(([x, c]) => `<g transform="translate(${x} 30)"><circle cy="-40" r="12" ${o(C.cream, 4)}/><path d="M-16 60 L-14 -24 Q0 -30 14 -24 L16 60 Z" ${o(c, 4)}/></g>`).join("")}<path d="M-20 -20 L-20 -70" ${ln(4)}/><path d="M24 4 L60 4" ${ln(4)}/>`,
  t_goldkiss: (o, ln, C) => `<path d="M-60 100 Q-80 0 -40 -60 Q0 -110 40 -70 Q80 -20 60 100 Z" ${o(C.gold)}/>${[[-40, -30], [-20, 10], [-40, 50], [0, -40], [20, 20], [-10, 70]].map(([x, y]) => `<rect x="${x}" y="${y}" width="18" height="24" ${o(C.dark, 3)}/>`).join("")}
    ${[[30, 0], [40, 50], [10, -10], [30, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" ${o(C.red, 3)}/>`).join("")}<path d="M-40 -60 Q-10 -100 30 -80 Q10 -60 -10 -50 Z" ${o(C.dark, 4)}/>${spark(ln, C, [[-100, -80, 12], [100, -40, 10], [90, 80, 10]])}`,
  t_greatwave: (o, ln, C) => `<path d="M20 60 L60 0 L100 60 Z" ${o(C.white)}/><path d="M48 18 L60 0 L72 18 L64 22 L56 16 Z" ${o(C.cream, 3)}/>
    <path d="M-130 100 Q-120 -40 -30 -90 Q30 -110 60 -70 Q30 -80 10 -60 Q40 -40 20 -20 Q-10 -40 -40 -10 Q-70 30 -40 100 Z" ${o(C.blue)}/>${[[10, -64], [-10, -40], [30, -82], [-34, -16]].map(([x, y]) => `<path d="M${x} ${y} q10 -16 22 -8 q-6 -14 6 -18" ${ln(4, C.white)}/>`).join("")}
    <path d="M-40 100 Q20 60 130 80 L130 110 L-40 110 Z" ${o(C.sky)}/>`,
  t_diner: (o, ln, C) => oval("tdn", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.dark}"/><path d="M-140 -60 L60 -60 Q100 -60 100 -20 L100 120 L-140 120 Z" fill="${C.yellow}" stroke="#111" stroke-width="6"/><path d="M-140 -20 L80 -20" ${ln(4)}/>
    <rect x="-140" y="40" width="240" height="20" fill="${C.brown}" stroke="#111" stroke-width="4"/>${[[-90, C.blue], [-30, C.red], [30, C.dark]].map(([x, c]) => `<circle cx="${x}" cy="10" r="12" ${o(C.cream, 4)}/><path d="M${x - 16} 40 Q${x - 16} 22 ${x} 22 Q${x + 16} 22 ${x + 16} 40 Z" ${o(c, 4)}/>`).join("")}<rect x="-130" y="-56" width="80" height="20" fill="${C.green}"/>`),
  t_shearing: (o, ln, C) => `${[[-30, 0, 46], [10, -20, 44], [40, 10, 40], [-10, 30, 40]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${o(C.cream)}/>`).join("")}<path d="M-20 60 L-20 100 M30 60 L30 100" ${ln(10)}/>
    <ellipse cx="-80" cy="-10" rx="24" ry="30" ${o(C.cream)}/><path d="M-94 -30 Q-130 -40 -120 -2 Q-110 10 -100 -6" ${o(C.brown, 4)}/><circle cx="-84" cy="-14" r="4" fill="#000"/>
    <g transform="translate(70 -70) rotate(30)"><path d="M-6 0 L-14 -60 L0 -50 Z M6 0 L14 -60 L0 -50 Z" ${o(C.grey, 4)}/><path d="M-6 0 Q-20 30 0 40 Q20 30 6 0" ${ln(6)}/></g>`,
  t_bowlerapple: (o, ln, C) => `<path d="M-60 110 Q-70 30 0 20 Q70 30 60 110 Z" ${o(C.dark)}/><path d="M-6 20 L6 20 L10 60 L0 70 L-10 60 Z" ${o(C.red, 3)}/><path d="M-20 20 L0 40 L20 20" ${o(C.white, 3)}/>
    <ellipse cx="0" cy="-30" rx="40" ry="50" ${o(C.cream)}/><path d="M-70 -70 Q0 -60 70 -70 Q60 -80 40 -80 Q40 -120 0 -120 Q-40 -120 -40 -80 Q-60 -80 -70 -70 Z" ${o(C.dark)}/>
    <circle cx="0" cy="-20" r="34" ${o(C.green)}/><path d="M0 -54 L4 -66" ${ln(5, C.brown)}/>${leaf(o, C, 4, -62, -30, 1)}`,
  t_redballoon: (o, ln, C) => `<path d="M40 -40 Q40 -80 70 -80 Q100 -80 100 -50 Q100 -20 70 10 Q40 -20 40 -40 Z" ${o(C.red)}/><path d="M70 10 Q60 60 0 80" ${ln(3)}/>
    <g transform="translate(-50 30)"><circle cy="-50" r="18" fill="#111"/><path d="M-20 70 L-14 -10 Q0 -30 14 -10 L22 70 Z" fill="#111"/><path d="M10 -10 L40 -40" ${ln(6)}/></g>
    <g transform="translate(-100 -80) rotate(-30)"><rect x="-12" y="-30" width="24" height="60" rx="6" ${o(C.grey, 4)}/><rect x="-6" y="-42" width="12" height="12" ${o(C.dark, 3)}/></g>`,
  t_ukcoin: (o, ln, C) => `<g transform="translate(-40 0)"><rect x="-40" y="-100" width="80" height="200" rx="6" ${o(C.red)}/><path d="M-40 -70 Q0 -110 40 -70" ${o(C.red, 5)}/>${[-50, -10, 30].map((y) => `<rect x="-28" y="${y}" width="56" height="30" ${o(C.sky, 3)}/>`).join("")}<rect x="-30" y="-80" width="60" height="16" ${o(C.dark, 3)}/></g>
    <circle cx="70" cy="40" r="46" ${o(C.gold)}/><circle cx="70" cy="40" r="34" ${ln(3)}/>${T(70, 58, 50, C.dark, "?")}`,
  t_woncoin: (o, ln, C) => `<circle cx="-40" cy="20" r="70" ${o(C.gold)}/><circle cx="-40" cy="20" r="54" ${ln(3)}/>${T(-40, 46, 70, C.dark, "₩")}<circle cx="60" cy="-50" r="44" ${o(C.grey)}/><circle cx="60" cy="-50" r="32" ${ln(3)}/>${T(60, -32, 46, C.dark, "?")}`,
  t_springbok: (o, ln, C) => `${hill(o, C, 80, C.gold)}<g transform="translate(-20 0) rotate(-14)"><path d="M-60 0 Q-60 -30 -20 -30 L40 -30 Q60 -30 60 0 Q40 20 -40 20 Q-60 20 -60 0 Z" ${o(C.orange)}/><path d="M-50 4 Q0 14 50 4" ${ln(6, C.white)}/>
    <path d="M40 -26 L70 -70 L90 -60 L60 -20 Z" ${o(C.orange, 5)}/><path d="M72 -70 Q70 -110 50 -110 M82 -66 Q90 -104 76 -112" ${ln(4)}/><path d="M-50 10 L-90 40 M-40 16 L-70 56 M40 10 L80 50 M50 6 L94 30" ${ln(7)}/></g>${T(80, 80, 40, C.white, "?")}`,
  t_sombrero: (o, ln, C) => `<ellipse cx="0" cy="20" rx="120" ry="34" ${o(C.yellow)}/><path d="M-50 18 Q-50 -80 0 -80 Q50 -80 50 18 Z" ${o(C.yellow)}/><path d="M-48 -6 Q0 6 48 -6" ${ln(10, C.red)}/><path d="M-110 26 Q0 60 110 26" ${ln(5, C.green)}/>
    ${[[-60, 80], [0, 90], [60, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="24" ${o(C.gold, 4)}/>${T(x, y + 9, 26, C.dark, "?")}`).join("")}`,
  t_cheese: (o, ln, C) => `<ellipse cx="-20" cy="40" rx="90" ry="30" ${o(C.brown)}/><path d="M-110 40 L-110 -10 Q-20 -50 70 -10 L70 40" ${o(C.brown)}/><ellipse cx="-20" cy="-10" rx="90" ry="30" ${o(C.cream)}/>
    <path d="M30 0 L110 -10 L110 30 L30 50 Z" ${o(C.white)}/><path d="M30 0 L110 -10 L80 -30 Z" ${o(C.cream)}/><path d="M30 0 L30 50" ${ln(4)}/>`,
  t_dumplings: (o, ln, C) => `<ellipse cy="40" rx="120" ry="44" ${o(C.white)}/><ellipse cy="36" rx="96" ry="30" ${o(C.cream, 3)}/>${[[-50, 20, -10], [10, 30, 6], [60, 14, 20], [-10, -10, -4]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-34 10 Q-34 -30 0 -30 Q34 -30 34 10 Z" ${o(C.yellow)}/><path d="M-30 6 ${Array.from({ length: 6 }, (_, i) => `q5 -8 10 0`).join(" ")}" ${ln(3)}/></g>`).join("")}${leaf(o, C, 70, 50, 20, 1.2)}`,
  t_sake: (o, ln, C) => `<path d="M-50 90 Q-90 90 -90 40 Q-90 -10 -60 -30 L-60 -80 Q-60 -90 -40 -90 Q-30 -90 -30 -80 L-30 -30 Q0 -10 0 40 Q0 90 -50 90 Z" ${o(C.white)}/><path d="M-80 20 L-6 20" ${ln(4, C.blue)}/><path d="M-60 -60 L-30 -60" ${ln(4, C.blue)}/>
    <path d="M30 50 L90 50 L80 90 L40 90 Z" ${o(C.white)}/><ellipse cx="60" cy="50" rx="30" ry="8" ${o(C.sky, 3)}/><circle cx="60" cy="72" r="6" fill="${C.blue}"/>`,
  t_mortar: (o, ln, C) => `<path d="M-90 0 L90 0 Q80 80 0 84 Q-80 80 -90 0 Z" ${o(C.grey)}/><ellipse cy="0" rx="90" ry="20" ${o(C.green)}/><path d="M-40 0 q10 -6 20 0 M10 4 q10 -6 20 0" ${ln(3, C.cream)}/>
    <g transform="translate(40 -50) rotate(30)"><rect x="-14" y="-70" width="28" height="100" rx="14" ${o(C.cream)}/></g>${[[-80, 100], [-60, 106], [80, 100], [96, 94]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="5" ${o(C.cream, 3)}/>`).join("")}`,
  t_redsoup: (o, ln, C) => `<path d="M-110 0 L110 0 Q100 80 0 86 Q-100 80 -110 0 Z" ${o(C.white)}/><ellipse cy="0" rx="110" ry="24" ${o(C.red)}/><path d="M-20 -6 Q0 -20 20 -6 Q0 6 -20 -6 Z" ${o(C.white, 3)}/>${leaf(o, C, 30, -4, -20, 1)}
    <path d="M-50 -30 q-10 -20 4 -36 M0 -34 q-10 -20 4 -36 M50 -30 q-10 -20 4 -36" ${ln(4, C.grey)}/><g transform="translate(80 -50) rotate(40)"><ellipse rx="14" ry="20" ${o(C.grey, 4)}/><rect x="-5" y="18" width="10" height="60" rx="5" ${o(C.grey, 4)}/></g>`,
  t_eclair: (o, ln, C) => `<g transform="translate(-30 40) rotate(-10)"><rect x="-80" y="-20" width="160" height="44" rx="22" ${o(C.gold)}/><path d="M-76 -10 Q-76 -24 -56 -24 L56 -24 Q76 -24 76 -10 Q60 0 0 -4 Q-60 0 -76 -10 Z" ${o(C.brown, 4)}/></g>
    ${[[50, -40], [90, -40], [70, -76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="24" ${o(C.gold)}/><path d="M${x - 18} ${y - 10} Q${x} ${y - 30} ${x + 18} ${y - 10}" ${ln(8, C.brown)}/>`).join("")}`,
  t_partybread: (o, ln, C) => `${[[-50, 30, 0], [50, 40, 180]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-60 40 L60 40 L0 -60 Z" ${o(C.cream)}/><path d="M-48 32 L48 32 L0 -46 Z" ${o(C.yellow, 3)}/></g>`).join("")}
    <g transform="translate(70 -70) rotate(20)"><path d="M-30 30 L0 -50 L30 30 Z" ${o(C.pink)}/><path d="M-20 4 L20 4 M-10 -22 L10 -22" ${ln(4, C.white)}/><circle cy="-54" r="8" ${o(C.yellow, 3)}/></g>${qm(C, -60, -40, 60, C.white)}`,
  t_barbie: (o, ln, C) => `<path d="M-90 -10 Q-90 -80 0 -80 Q90 -80 90 -10 Z" ${o(C.red)}/><rect x="-100" y="-14" width="200" height="20" rx="6" ${o(C.dark)}/><path d="M-90 6 L90 6 L76 50 L-76 50 Z" ${o(C.dark)}/><path d="M-60 50 L-70 100 M60 50 L70 100" ${ln(8)}/><rect x="-20" y="-96" width="40" height="14" rx="6" ${o(C.grey, 4)}/>
    <path d="M-40 -110 q-10 -20 6 -30 M10 -110 q-10 -20 6 -30" ${ln(4, C.grey)}/>${qm(C, 0, -26, 50, C.white)}<g transform="translate(100 30) rotate(20)"><path d="M-4 -60 L-8 40 M4 -60 L8 40" ${ln(6, C.grey)}/></g>`,
  t_footprints: (o, ln, C) => `<circle cx="80" cy="-84" r="26" ${o(C.yellow)}/><path d="M-130 -40 Q-60 -64 0 -40 T130 -40 L130 -10 Q0 10 -130 -10 Z" ${o(C.blue)}/><path d="M-130 -10 Q0 10 130 -10 L124 80 Q0 110 -124 80 Z" ${o(C.cream)}/>
    ${[[-80, 70, -20], [-44, 40, 10], [-4, 60, -10], [36, 24, 20], [76, 44, 0]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="9" ry="16" fill="${C.brown}"/>${[-7, -2, 3, 8].map((d, i) => `<circle cx="${d}" cy="${-21 + Math.abs(i - 1.5) * 2}" r="3" fill="${C.brown}"/>`).join("")}</g>`).join("")}`,
  t_roadtrip: (o, ln, C) => `<path d="M-30 -60 L30 -60 L120 110 L-120 110 Z" ${o(C.dark)}/><path d="M0 -50 L0 -20 M0 10 L0 40 M0 70 L0 100" ${ln(6, C.yellow)}/>
    <g transform="translate(-40 50)"><rect x="-50" y="-20" width="100" height="40" rx="10" ${o(C.blue)}/><path d="M-30 -20 L-20 -46 L24 -46 L34 -20 Z" ${o(C.sky, 4)}/><circle cx="-28" cy="22" r="14" ${o(C.dark, 4)}/><circle cx="28" cy="22" r="14" ${o(C.dark, 4)}/></g>
    <path d="M80 60 L80 -60" ${ln(8, C.grey)}/><rect x="40" y="-110" width="80" height="60" rx="8" ${o(C.green)}/>${T(80, -66, 40, C.white, "?")}`,
  t_backyard: (o, ln, C) => `${hill(o, C, 70)}<path d="M-60 70 Q-70 -10 -50 -60" ${ln(14, C.cream)}/><path d="M-60 70 Q-70 -10 -50 -60" ${ln(4)}/>${[[-90, -70], [-40, -90], [-10, -60]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="40" ry="22" ${o(C.green)}/>`).join("")}
    <g transform="translate(60 -20)"><path d="M-50 -10 Q-50 -60 0 -60 Q60 -60 60 -14 Q60 20 20 20 L0 40 L4 20 Q-50 20 -50 -10 Z" ${o(C.white)}/>${T(4, 6, 50, C.dark, "?")}</g><g transform="translate(20 70)"><ellipse rx="8" ry="5" fill="#111"/><path d="M-2 -4 q-8 -10 -14 -4 M2 -4 q8 -10 14 -4" ${ln(2)}/></g>`,
  t_stopwatch: (o, ln, C) => `<g transform="translate(-30 10)"><circle r="76" ${o(C.white)}/><circle r="62" ${ln(3)}/><rect x="-12" y="-98" width="24" height="18" rx="4" ${o(C.grey, 4)}/><path d="M0 0 L0 -50 M0 0 L30 20" ${ln(6, C.red)}/>${[0, 90, 180, 270].map((a) => `<path d="M0 -62 L0 -52" transform="rotate(${a})" ${ln(4)}/>`).join("")}</g>
    <g transform="translate(70 -50) rotate(10)"><rect x="-40" y="-26" width="80" height="52" rx="4" ${o(C.yellow)}/><path d="M-40 -26 L0 6 L40 -26" ${ln(4)}/></g>${T(80, 60, 70, C.red, "!")}`,
  t_url: (o, ln, C) => `<rect x="-120" y="-80" width="240" height="160" rx="12" ${o(C.white)}/><path d="M-120 -40 L120 -40" ${ln(5)}/>${[[-100, C.red], [-80, C.yellow], [-60, C.green]].map(([x, c]) => `<circle cx="${x}" cy="-60" r="6" fill="${c}"/>`).join("")}
    <rect x="-100" y="-28" width="200" height="30" rx="15" ${o(C.cream, 4)}/>${T(-40, -6, 18, C.blue, "https://")}${T(40, -4, 22, C.dark, "?")}${[20, 40, 60].map((y) => `<path d="M-90 ${y} L${y === 40 ? 40 : 80} ${y}" ${ln(6, C.grey)}/>`).join("")}`,
  t_webpage: (o, ln, C) => screen(o, ln, C, `${T(0, 8, 60, C.dark, "&lt;/&gt;")}<path d="M-80 30 L-20 30 M0 30 L70 30" ${ln(5, C.blue)}/>`),
  t_garage: (o, ln, C) => `<path d="M-120 -20 L0 -100 L120 -20 Z" ${o(C.red)}/><rect x="-110" y="-20" width="220" height="120" ${o(C.cream)}/><rect x="-80" y="0" width="160" height="100" ${o(C.dark, 4)}/>
    <g transform="translate(0 50)"><rect x="-40" y="-36" width="80" height="60" rx="6" ${o(C.cream, 4)}/><rect x="-30" y="-28" width="60" height="40" ${o(C.green, 3)}/><rect x="-50" y="26" width="100" height="16" rx="3" ${o(C.cream, 4)}/></g>`,
  t_plumber: (o, ln, C) => `<rect x="-70" y="10" width="80" height="100" ${o(C.green)}/><rect x="-80" y="-10" width="100" height="30" rx="4" ${o(C.green)}/><path d="M-60 20 L-60 100" ${ln(6, C.white)}/>
    <g transform="translate(70 -40)"><rect x="-36" y="-36" width="72" height="72" rx="6" ${o(C.gold)}/>${T(0, 22, 56, C.dark, "?")}</g><circle cx="-20" cy="-60" r="22" ${o(C.gold)}/><ellipse cx="-20" cy="-60" rx="8" ry="14" ${ln(3)}/>`,
  t_evcharge: (o, ln, C) => `<g transform="translate(-30 40)"><path d="M-80 20 L-80 -10 Q-70 -30 -40 -34 L-20 -60 L40 -60 L70 -30 Q90 -26 90 0 L90 20 Z" ${o(C.white)}/><path d="M-10 -54 L-30 -32 L60 -32 L36 -54 Z" ${o(C.sky, 4)}/><circle cx="-46" cy="24" r="18" ${o(C.dark, 4)}/><circle cx="56" cy="24" r="18" ${o(C.dark, 4)}/></g>
    <rect x="80" y="-60" width="40" height="120" rx="6" ${o(C.green)}/><path d="M80 0 Q40 0 40 -10" ${ln(6)}/><path d="M104 -50 L90 -24 L102 -24 L94 0 L114 -32 L102 -32 L110 -50 Z" ${o(C.yellow, 3)}/>`,
  t_keycap: (o, ln, C) => `<rect x="-120" y="-20" width="240" height="110" rx="10" ${o(C.grey)}/>${[[-90, 0], [-50, 0], [-10, 0], [30, 0], [70, 0], [-70, 40], [-30, 40], [10, 40], [50, 40]].map(([x, y]) => `<rect x="${x - 16}" y="${y - 6}" width="32" height="32" rx="5" ${o(C.white, 3)}/>`).join("")}
    <g transform="translate(0 -60) rotate(-6)"><rect x="-40" y="-40" width="80" height="80" rx="10" ${o(C.cream)}/>${T(0, 22, 70, C.dark, "~")}</g>`,
  t_dogbone: (o, ln, C) => `<g transform="translate(-20 0)"><ellipse cx="-10" cy="40" rx="60" ry="36" ${o(C.white)}/><circle cx="-50" cy="-20" r="36" ${o(C.white)}/><path d="M-80 -40 Q-100 0 -70 10" ${o(C.brown, 4)}/><circle cx="-56" cy="-26" r="5" fill="#000"/><ellipse cx="-84" cy="-10" rx="10" ry="7" fill="#111"/><circle cx="10" cy="30" r="14" fill="${C.brown}"/></g>
    <g transform="translate(70 70) rotate(-20)"><rect x="-40" y="-8" width="80" height="16" ${o(C.cream, 4)}/>${[-40, 40].map((x) => `<circle cx="${x}" cy="-10" r="12" ${o(C.cream, 4)}/><circle cx="${x}" cy="10" r="12" ${o(C.cream, 4)}/>`).join("")}</g>`,
  t_fishgroup: (o, ln, C) => `${[[-80, -60], [-30, -70], [20, -50], [70, -64], [-60, -10], [-10, 0], [40, -6], [90, 10], [-80, 50], [-30, 54], [20, 50], [70, 64]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><path d="M-22 0 Q0 -16 20 0 Q0 16 -22 0 Z M-20 0 L-34 -10 L-34 10 Z" ${o(i % 3 ? C.sky : C.orange, 3)}/><circle cx="10" cy="-2" r="2.5" fill="#000"/></g>`).join("")}`,
  t_bees: (o, ln, C) => `<path d="M-30 -110 L-30 -80" ${ln(6, C.brown)}/>${[[-30, -70, 40], [-30, -40, 56], [-30, -6, 64], [-30, 30, 56], [-30, 60, 40]].map(([x, y, w]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="20" ${o(C.gold, 5)}/>`).join("")}<ellipse cx="-30" cy="20" rx="12" ry="10" fill="#111"/>
    ${[[60, -60], [90, -10], [60, 40], [100, 70], [30, -90]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse rx="14" ry="10" ${o(C.yellow, 3)}/><path d="M-4 -9 L-4 9 M4 -9 L4 9" ${ln(4)}/><ellipse cx="-2" cy="-14" rx="8" ry="6" ${o(C.white, 2)}/></g>`).join("")}`,
  t_jan: (o, ln, C) => `<g transform="translate(-40 0)"><rect x="-60" y="-80" width="120" height="140" rx="10" ${o(C.cream)}/><path d="M-60 -50 L60 -50 L60 -70 Q60 -80 50 -80 L-50 -80 Q-60 -80 -60 -70 Z" ${o(C.red)}/>${T(0, -56, 26, C.white, "JAN")}${T(0, 30, 60, C.dark, "1")}</g>
    <g transform="translate(70 40)"><path d="M-30 -20 L30 -20 L44 0 L0 50 L-44 0 Z" ${o(C.grey)}/><path d="M-44 0 L44 0 M-30 -20 L-14 0 L0 50 L14 0 L30 -20" ${ln(3)}/>${T(0, 0, 30, C.dark, "?")}</g>`,
  t_sept: (o, ln, C) => `<g transform="translate(-40 0)"><rect x="-60" y="-80" width="120" height="140" rx="10" ${o(C.cream)}/><path d="M-60 -50 L60 -50 L60 -70 Q60 -80 50 -80 L-50 -80 Q-60 -80 -60 -70 Z" ${o(C.green)}/>${T(0, -56, 26, C.white, "SEP")}${T(0, 30, 60, C.dark, "1")}</g>
    <g transform="translate(70 40)"><path d="M-30 -20 L30 -20 L44 0 L0 50 L-44 0 Z" ${o(C.grey)}/><path d="M-44 0 L44 0 M-30 -20 L-14 0 L0 50 L14 0 L30 -20" ${ln(3)}/>${T(0, 0, 30, C.dark, "?")}</g>`,
  t_pegboard: (o, ln, C) => `<rect x="-120" y="-30" width="240" height="70" rx="20" ${o(C.brown)}/>${Array.from({ length: 3 }, (_, r) => Array.from({ length: 14 }, (_, i) => `<circle cx="${-100 + i * 15.5}" cy="${-12 + r * 18}" r="3" fill="#111"/>`).join("")).join("")}
    <path d="M-40 -12 L-40 -40 M30 6 L30 -30" ${ln(7, C.red)}/><path d="M-40 -12 L-40 -40 M30 6 L30 -30" ${ln(3, C.white)}/>${[[-50, 80, -10], [0, 84, 4], [50, 80, 16]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-22" y="-30" width="44" height="60" rx="5" ${o(C.white, 4)}/>${T(0, 10, 26, C.red, "5")}</g>`).join("")}`,
  t_lotusdice: (o, ln, C) => `<g transform="translate(-50 10)">${[-60, -30, 0, 30, 60].map((r) => `<path d="M0 40 Q-24 0 0 -50 Q24 0 0 40 Z" transform="rotate(${r} 0 40)" ${o(C.pink, 4)}/>`).join("")}<ellipse cy="46" rx="60" ry="12" ${o(C.green, 4)}/></g>
    ${[[70, -40, 10], [60, 50, -14]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-30" y="-30" width="60" height="60" rx="10" ${o(C.white)}/>${[[-14, -14], [14, 14], [0, 0]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="6" fill="#111"/>`).join("")}</g>`).join("")}`,
  t_tilebag: (o, ln, C) => `<path d="M-60 -40 Q-90 20 -70 80 Q0 110 70 80 Q90 20 60 -40 Z" ${o(C.purple)}/><path d="M-60 -40 Q0 -60 60 -40 Q30 -70 0 -66 Q-30 -70 -60 -40 Z" ${o(C.purple, 4)}/><path d="M-30 -56 Q-60 -90 -40 -100" ${ln(5, C.gold)}/>
    ${[["A", -100, -80], ["E", 90, -60], ["S", 100, 20], ["?", 0, 30]].map(([ch, x, y]) => `<rect x="${x - 20}" y="${y - 20}" width="40" height="40" rx="5" ${o(C.cream, 4)}/>${T(x, y + 11, 28, C.dark, ch)}`).join("")}`,
  t_raven: (o, ln, C) => `<path d="M-110 50 L110 50" ${ln(8, C.brown)}/>${[[-50, 1], [50, -1]].map(([x, f]) => `<g transform="translate(${x} 10) scale(${f} 1)"><path d="M-30 30 L-60 50 L-50 30 Z" ${o(C.dark, 4)}/><ellipse cx="0" cy="10" rx="34" ry="24" ${o(C.dark)}/><circle cx="26" cy="-20" r="18" ${o(C.dark)}/><path d="M40 -24 L62 -14 L40 -10 Z" ${o(C.grey, 3)}/><circle cx="30" cy="-24" r="3" fill="#fff"/><path d="M-6 34 L-6 40 M6 34 L6 40" ${ln(4)}/></g>`).join("")}${qm(C, 0, -50, 60, C.white)}`,
  t_laurel: (o, ln, C) => `${[-1, 1].map((s) => `<g transform="scale(${s} 1)"><path d="M-10 100 Q-100 60 -80 -80" ${ln(6, C.brown)}/>${Array.from({ length: 6 }, (_, i) => leaf(o, C, -14 - i * 14 - (i > 3 ? (i - 3) * 6 : 0), 86 - i * 30, -130 + i * 10, 2.2)).join("")}</g>`).join("")}
    <circle cy="0" r="50" ${o(C.gold)}/><path d="M-24 30 Q-30 0 -14 -16 Q-10 -34 6 -32 Q20 -24 14 -8 L22 4 L12 6 Q14 20 0 24 Z" ${o(C.gold, 4)}/>`,
  t_lantern: (o, ln, C) => `${[[-60, -20, 1], [50, 0, .8]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -120 L0 -70" ${ln(4)}/><rect x="-24" y="-74" width="48" height="12" ${o(C.gold, 4)}/><ellipse cy="0" rx="60" ry="64" ${o(C.red)}/><path d="M-30 -60 Q-50 0 -30 60 M30 -60 Q50 0 30 60 M0 -64 L0 64" ${ln(3, C.gold)}/><rect x="-24" y="60" width="48" height="12" ${o(C.gold, 4)}/><path d="M-10 72 L-10 100 M0 72 L0 104 M10 72 L10 100" ${ln(3, C.gold)}/></g>`).join("")}`,
  t_barrel: (o, ln, C) => `<g transform="translate(-30 0)"><path d="M-60 -90 Q-80 0 -60 90 L60 90 Q80 0 60 -90 Z" ${o(C.brown)}/><ellipse cy="-90" rx="60" ry="14" ${o(C.brown)}/>${[-30, 0, 30].map((x) => `<path d="M${x} -76 Q${x * 1.2} 0 ${x} 90" ${ln(3)}/>`).join("")}<path d="M-72 -50 Q0 -40 72 -50 M-72 50 Q0 60 72 50" ${ln(10, C.grey)}/></g>
    <g transform="translate(80 40) rotate(20)"><rect x="-6" y="-60" width="12" height="80" rx="4" ${o(C.brown, 4)}/><rect x="-24" y="-80" width="48" height="26" rx="4" ${o(C.grey, 4)}/></g>`,
  t_greek: (o, ln, C) => `<rect x="-90" y="-100" width="70" height="20" ${o(C.white)}/><rect x="-80" y="-80" width="50" height="160" ${o(C.white)}/>${[-70, -55, -40].map((x) => `<path d="M${x} -74 L${x} 74" ${ln(3)}/>`).join("")}<rect x="-90" y="80" width="70" height="20" ${o(C.white)}/>
    ${T(40, -50, 46, C.gold, "α β γ")}${T(40, 10, 46, C.gold, "δ ε ...")}${T(40, 80, 60, C.white, "?")}`,
  t_slipperclock: (o, ln, C) => `<g transform="translate(-40 -30)"><circle r="64" ${o(C.cream)}/><circle r="54" ${ln(3)}/>${T(0, -32, 18, C.dark, "XII")}<path d="M0 0 L0 -44 M0 0 L4 -36" ${ln(6)}/><circle r="6" ${o(C.gold, 3)}/></g>
    ${[0, 1, 2, 3].map((i) => `<rect x="${-120 + i * 30}" y="${60 + i * 12}" width="${240 - i * 60}" height="12" ${o(C.white, 3)}/>`).join("")}<g transform="translate(70 40)"><path d="M-40 10 Q-40 -10 -10 -10 L20 -30 L40 -20 L30 10 Z" fill="${C.sky}" fill-opacity=".7" stroke="#111" stroke-width="5"/><path d="M30 10 L34 30" ${ln(5)}/></g>`,
  t_spinwheel: (o, ln, C) => `<g transform="translate(-30 0)"><circle r="70" ${o(C.brown)}/><circle r="56" ${o(C.cream, 3)}/>${[0, 30, 60, 90, 120, 150].map((a) => `<path d="M-56 0 L56 0" transform="rotate(${a})" ${ln(3)}/>`).join("")}<circle r="10" ${o(C.dark, 3)}/><path d="M-50 60 L-70 110 M50 60 L70 110" ${ln(8, C.brown)}/></g>
    <path d="M60 -40 Q90 -20 80 20" ${ln(4, C.yellow)}/>${[[70, 60], [100, 76], [84, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" ${o(C.gold, 4)}/>`).join("")}${spark(ln, C, [[110, 40, 8]])}`,
  t_fern: (o, ln, C) => `<path d="M-60 110 Q-40 0 40 -90" ${ln(6, C.green)}/>${Array.from({ length: 8 }, (_, i) => { const x = -54 + i * 12, y = 80 - i * 22; return leaf(o, C, x, y, -160 + i * 4, 2) + leaf(o, C, x, y, -20 - i * 4, 2); }).join("")}
    <g transform="translate(50 30)"><circle r="40" fill="${C.sky}" fill-opacity=".4" stroke="#111" stroke-width="8"/><path d="M28 28 L70 70" ${ln(14, C.brown)}/></g>`,
  t_binoculars: (o, ln, C) => `${[-44, 44].map((x) => `<rect x="${x - 30}" y="-50" width="60" height="110" rx="20" ${o(C.dark)}/><circle cx="${x}" cy="60" r="30" ${o(C.dark)}/><circle cx="${x}" cy="60" r="20" ${o(C.sky, 4)}/>`).join("")}<rect x="-20" y="-20" width="40" height="40" rx="6" ${o(C.grey)}/><path d="M-60 40 L-40 70 M28 40 L48 70" ${ln(3, C.white)}/>${qm(C, 0, -66, 50, C.white)}`,
  t_anvil: (o, ln, C) => `<path d="M-100 -30 L70 -30 Q110 -30 120 -50 Q110 -10 60 0 L40 40 L60 70 L-60 70 L-40 40 L-60 0 Q-100 -6 -100 -30 Z" ${o(C.grey)}/><rect x="-70" y="70" width="140" height="20" ${o(C.dark)}/>
    <g transform="translate(-20 -80) rotate(-30)"><rect x="-6" y="-10" width="12" height="90" rx="4" ${o(C.brown, 4)}/><rect x="-26" y="-30" width="52" height="26" rx="4" ${o(C.dark, 4)}/></g>${spark(ln, C, [[40, -60, 10], [70, -80, 8], [10, -50, 6]])}`,
  t_fiftynote: (o, ln, C) => `<g transform="rotate(-6)"><rect x="-120" y="-64" width="240" height="128" rx="10" ${o(C.yellow)}/><rect x="-104" y="-50" width="208" height="100" rx="6" ${ln(3)}/>${T(-70, -14, 36, C.dark, "50")}${T(70, 40, 28, C.dark, "50")}
    <ellipse cx="30" cy="-6" rx="30" ry="36" ${o(C.gold, 4)}/><path d="M0 40 Q0 20 30 20 Q60 20 60 40" ${o(C.gold, 4)}/>${T(30, 6, 36, C.dark, "?")}</g>`,
  t_drover: (o, ln, C) => `${hill(o, C, 70, C.gold)}<path d="M-100 0 L-30 -50 L40 0 Z" ${o(C.grey)}/><rect x="-90" y="0" width="120" height="76" ${o(C.brown)}/>${[-70, -50, -30, -10, 10].map((x) => `<path d="M${x} 0 L${x} 76" ${ln(3)}/>`).join("")}<rect x="-46" y="30" width="26" height="46" ${o(C.dark, 3)}/>
    <path d="M80 80 Q70 0 90 -70" ${ln(12, C.cream)}/><path d="M80 80 Q70 0 90 -70" ${ln(3)}/>${[[60, -80], [100, -90], [110, -50]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="30" ry="16" ${o(C.green)}/>`).join("")}`,
  t_mapleleaf: (o, ln, C) => `<path d="M0 -110 L14 -70 L40 -84 L34 -30 L70 -54 L64 -30 L100 -26 L80 0 L96 14 L40 30 L44 54 L6 46 L6 100 L-6 100 L-6 46 L-44 54 L-40 30 L-96 14 L-80 0 L-100 -26 L-64 -30 L-70 -54 L-34 -30 L-40 -84 L-14 -70 Z" ${o(C.red)}/>${T(0, 26, 60, C.white, "?")}`,
  t_cenotaph: (o, ln, C) => `<path d="M-30 90 L-20 -80 L0 -110 L20 -80 L30 90 Z" ${o(C.cream)}/><rect x="-70" y="80" width="140" height="24" ${o(C.grey)}/><path d="M-20 -50 L20 -50" ${ln(4)}/>
    <g transform="translate(0 40)"><circle r="40" fill="none" stroke="#111" stroke-width="22"/><circle r="40" fill="none" stroke="${C.green}" stroke-width="14"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-40" r="9" transform="rotate(${a})" ${o(C.white, 3)}/>`).join("")}${T(0, 14, 40, C.dark, "?")}</g>`,
  t_bower: (o, ln, C) => `${[[-60, -16, "J", C.dark], [0, 0, "J", C.red], [60, 16, "?", C.dark]].map(([x, r, t, c]) => `<g transform="translate(0 10) rotate(${r} 0 160) translate(${x * .9} 0)"><rect x="-42" y="-80" width="84" height="120" rx="8" ${o(C.white, 5)}/>${T(-22, -50, 26, c, t)}${T(0, 10, 50, c, t)}</g>`).join("")}`,
  t_oyster: (o, ln, C) => `<path d="M-100 20 Q-90 90 0 90 Q90 90 100 20 Z" ${o(C.grey)}/><path d="M-100 20 Q-110 -60 0 -80 Q110 -60 100 20 Q60 -10 0 -10 Q-60 -10 -100 20 Z" ${o(C.grey)}/><path d="M-90 26 Q0 60 90 26" ${o(C.pink, 4)}/>
    <circle cx="0" cy="30" r="26" ${o(C.white)}/><path d="M-10 20 q6 -8 14 -6" ${ln(4, C.sky)}/>${spark(ln, C, [[60, -100, 10], [-70, -100, 8]])}`,
};

export const Q3 = {
  "What is a group of rhinoceroses called?": "t_rhino",
  "What is a female horse called?": "t_horse",
  "What is a female sheep called?": "t_sheep",
  "What is the fear of dogs called?": "t_dogfear",
  "Which wedding anniversary is the 'crystal' anniversary?": "t_crystal",
  "How many sides does an octagon have?": "t_octagon",
  "What is 9 multiplied by 7?": "t_times",
  "How many degrees are there in a right angle?": "t_setsquare",
  "What is the name for a flat shape with ten sides?": "t_tenshape",
  "Who wrote 'Of Mice and Men'?": "t_mice",
  "Who wrote 'Jane Eyre'?": "t_governess",
  "Who wrote 'Little Women'?": "t_foursisters",
  "Who wrote 'The Picture of Dorian Gray'?": "t_portrait",
  "Who wrote 'War and Peace'?": "t_warpeace",
  "Who wrote 'The Old Man and the Sea'?": "t_oldfisher",
  "Who wrote 'Treasure Island'?": "t_treasuremap",
  "Who wrote 'The Hunger Games'?": "t_mockingjay",
  "Which Australian author wrote 'The Book Thief'?": "t_bookthief",
  "Which Australian author wrote 'My Brilliant Career'?": "t_brilliant",
  "Who wrote 'Don Quixote'?": "t_windmill",
  "Which Renaissance artist painted 'The School of Athens'?": "t_athens",
  "Which Austrian artist painted 'The Kiss', covered in gold leaf?": "t_goldkiss",
  "Which Japanese artist made the woodblock print 'The Great Wave off Kanagawa'?": "t_greatwave",
  "Which American artist painted 'Nighthawks', the late-night diner scene?": "t_diner",
  "Which Australian artist painted 'Shearing the Rams'?": "t_shearing",
  "Which Belgian artist painted 'The Son of Man', a man with an apple in front of his face?": "t_bowlerapple",
  "Which anonymous street artist made 'Girl with Balloon'?": "t_redballoon",
  "What is the currency of the United Kingdom?": "t_ukcoin",
  "The won is the currency of which country?": "t_woncoin",
  "What is the currency of South Africa?": "t_springbok",
  "What is the currency of Mexico?": "t_sombrero",
  "Which country does Camembert cheese come from?": "t_cheese",
  "Pierogi, filled dumplings often stuffed with potato and cheese, are a national dish of which country?": "t_dumplings",
  "Japanese sake is brewed from which grain?": "t_sake",
  "Classic pesto from Genoa is made mainly from which herb?": "t_mortar",
  "Which vegetable gives borscht its deep red colour?": "t_redsoup",
  "Profiteroles and éclairs are made from which pastry?": "t_eclair",
  "What is sprinkled on buttered white bread to make fairy bread?": "t_partybread",
  "In Australian slang, what is a 'snag'?": "t_barbie",
  "In Australia, what are 'thongs'?": "t_footprints",
  "In Australian slang, what is a 'servo'?": "t_roadtrip",
  "In Australian slang, what is a 'dunny'?": "t_backyard",
  "What does 'ASAP' stand for?": "t_stopwatch",
  "What does 'URL' stand for?": "t_url",
  "What does 'HTML' stand for?": "t_webpage",
  "Who co-founded Apple with Steve Wozniak?": "t_garage",
  "Which Japanese company created Mario?": "t_plumber",
  "Which electric car company is named after the inventor Nikola Tesla?": "t_evcharge",
  "What is the '~' symbol called?": "t_keycap",
  "Which punctuation mark shows possession, as in 'the dog's bone'?": "t_dogbone",
  "What is a large group of fish swimming together called?": "t_fishgroup",
  "What is a large flying group of bees called?": "t_bees",
  "What is the traditional birthstone for January?": "t_jan",
  "What is the traditional birthstone for September?": "t_sept",
  "In which card game do players move pegs along a board and score '15-two'?": "t_pegboard",
  "Which board game began in ancient India as 'Moksha Patam'?": "t_lotusdice",
  "How many letter tiles are in a standard English Scrabble set?": "t_tilebag",
  "Which day of the week is named after the god Odin, or Woden?": "t_raven",
  "Which month is named after the Roman emperor Augustus?": "t_laurel",
  "Which animal comes first in the Chinese zodiac?": "t_lantern",
  "What is a person who makes wooden barrels called?": "t_barrel",
  "What is the last letter of the Greek alphabet?": "t_greek",
  "In the fairy tale, who leaves a glass slipper behind at the ball?": "t_slipperclock",
  "In the Brothers Grimm tale, who spins straw into gold?": "t_spinwheel",
  "What does a botanist study?": "t_fern",
  "What does an ornithologist study?": "t_binoculars",
  "What job does a farrier do?": "t_anvil",
  "Which Ngarrindjeri inventor and writer appears on the Australian $50 note?": "t_fiftynote",
  "Which Australian writer wrote the short story 'The Drover's Wife'?": "t_drover",
  "What is the national animal of Canada?": "t_mapleleaf",
  "Which red flower is worn to remember the war dead on Remembrance Day?": "t_cenotaph",
  "In which card game is the jack of trumps called the 'right bower'?": "t_bower",
  "Which wedding anniversary is the 'pearl' anniversary?": "t_oyster",
};
