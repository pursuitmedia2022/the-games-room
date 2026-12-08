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
  /* ---------- history, third 500 ---------- */
  t_throne: (o, ln, C) => `<rect x="-70" y="80" width="140" height="24" ${o(C.cream)}/><path d="M-50 80 L-50 -60 Q-50 -110 0 -110 Q50 -110 50 -60 L50 80 Z" ${o(C.gold)}/><rect x="-70" y="10" width="140" height="26" rx="4" ${o(C.gold)}/><path d="M-60 36 L-60 80 M60 36 L60 80" ${ln(10)}/><path d="M-60 36 L-60 80 M60 36 L60 80" ${ln(6, C.gold)}/>${T(0, -26, 60, C.dark, "?")}${spark(ln, C, [[-100, -80, 10], [100, -60, 10]])}`,
  t_tomb: (o, ln, C) => `<path d="M-40 -60 L0 -100 L40 -60 Z" ${o(C.cream)}/><path d="M-60 -60 L60 -60 L50 -30 L-50 -30 Z" ${o(C.cream)}/>${[-44, -22, 0, 22, 44].map((x) => `<rect x="${x - 6}" y="-30" width="12" height="60" ${o(C.white, 4)}/>`).join("")}<rect x="-90" y="30" width="180" height="60" ${o(C.cream)}/><rect x="-110" y="90" width="220" height="16" ${o(C.grey)}/>${[-60, -20, 20, 60].map((x) => `<path d="M${x} 40 L${x} 80" ${ln(3)}/>`).join("")}`,
  t_temple: (o, ln, C) => `<path d="M-110 -40 L0 -96 L110 -40 Z" ${o(C.cream)}/><rect x="-110" y="-40" width="220" height="16" ${o(C.white)}/>${[-90, -54, -18, 18, 54, 90].map((x) => `<rect x="${x - 9}" y="-24" width="18" height="100" ${o(C.white, 4)}/>`).join("")}<rect x="-120" y="76" width="240" height="20" ${o(C.cream)}/>
    <g transform="translate(0 -60)"><path d="M-14 -16 Q0 -30 14 -16" ${ln(3)}/><path d="M-14 -16 L14 -16" ${ln(2)}/></g><path d="M-30 -70 Q0 -50 30 -70" ${ln(3, C.gold)}/>`,
  t_bust: (o, ln, C) => `<path d="M-70 110 Q-70 50 -20 40 L-14 10 L14 10 L20 40 Q70 50 70 110 Z" ${o(C.gold)}/>${[60, 74, 88].map((y) => `<path d="M-60 ${y} Q0 ${y + 14} 60 ${y}" ${ln(5, [C.red, C.green, C.blue][(y - 60) / 14])}/>`).join("")}
    <ellipse cy="-24" rx="34" ry="42" ${o(C.brown)}/><path d="M-40 -60 L-50 -120 L60 -120 L44 -60 Z" ${o(C.blue)}/><path d="M-46 -76 L50 -76" ${ln(6, C.gold)}/>${T(0, -6, 44, C.white, "?")}`,
  t_jackal: (o, ln, C) => `<path d="M-60 110 L-40 20 Q-50 -20 -20 -40 L-30 -110 L0 -60 L20 -100 L20 -40 Q40 -30 90 -10 Q100 0 80 10 L30 16 Q20 40 30 110 Z" ${o(C.dark)}/><circle cx="20" cy="-20" r="5" fill="${C.gold}"/><path d="M-40 60 Q0 80 40 60" ${ln(8, C.gold)}/><path d="M-50 80 Q0 104 46 80" ${ln(8, C.blue)}/>`,
  t_horsecrown: (o, ln, C) => `<path d="M-40 110 Q-50 40 -20 0 Q-30 -40 0 -80 L10 -100 L24 -80 Q60 -76 90 -26 Q100 -6 84 4 Q70 10 50 -6 Q40 34 50 110 Z" ${o(C.white)}/><path d="M0 -80 Q-30 -60 -36 -20 Q-44 20 -40 60 Q-60 20 -50 -20 Q-40 -70 0 -80 Z" ${o(C.brown, 4)}/><circle cx="40" cy="-44" r="5" fill="#000"/>
    ${[-40, -20, 0, 20, 40].map((a) => leaf(o, C, Math.sin(a * Math.PI / 180) * 40 + 10, -96 + Math.abs(a) * .3, a - 90, 1.3)).join("")}`,
  t_chirho: (o, ln, C) => `<ellipse rx="80" ry="100" ${o(C.red)}/><ellipse rx="66" ry="86" ${ln(4, C.gold)}/><path d="M0 -60 L0 70 M0 -60 Q40 -60 40 -34 Q40 -10 0 -10" ${ln(12, C.gold)}/><path d="M-36 -10 L36 50 M36 -10 L-36 50" ${ln(12, C.gold)}/>`,
  t_romanroad: (o, ln, C) => `${hill(o, C, -10)}<rect x="-130" y="10" width="260" height="70" fill="${C.grey}" stroke="#111" stroke-width="6"/>${Array.from({ length: 3 }, (_, r) => Array.from({ length: 9 }, (_, i) => `<rect x="${-128 + i * 30 + (r % 2) * 15}" y="${14 + r * 22}" width="26" height="18" rx="5" ${o(C.cream, 3)}/>`).join("")).join("")}
    <rect x="60" y="-70" width="34" height="80" rx="14" ${o(C.cream)}/>${T(77, -20, 22, C.dark, "I")}${[-90, -40].map((x) => `<path d="M${x} 0 L${x} -40" ${ln(5, C.brown)}/><ellipse cx="${x}" cy="-70" rx="14" ry="40" ${o(C.green)}/>`).join("")}`,
  t_scroll: (o, ln, C) => `<rect x="-80" y="-70" width="160" height="140" ${o(C.cream)}/>${[-1, 1].map((s) => `<rect x="-96" y="${s * 76 - 12}" width="192" height="24" rx="12" ${o(C.brown)}/>`).join("")}${[-40, -16, 8, 32].map((y) => `<path d="M-60 ${y} L60 ${y}" ${ln(3, C.grey)}/>`).join("")}${T(0, 30, 70, C.red, "?")}`,
  t_parthenon: (o, ln, C) => `${hill(o, C, 90, C.brown)}<path d="M-110 -50 L0 -100 L110 -50 Z" ${o(C.cream)}/><rect x="-110" y="-50" width="220" height="14" ${o(C.cream)}/>${[-96, -64, -32, 0, 32, 64, 96].map((x) => `<rect x="${x - 8}" y="-36" width="16" height="100" ${o(C.white, 4)}/>`).join("")}<rect x="-120" y="64" width="240" height="16" ${o(C.cream)}/>`,
  t_historian: (o, ln, C) => `<g transform="rotate(-8)"><rect x="-90" y="-60" width="180" height="140" ${o(C.cream)}/>${[-36, -14, 8, 30, 52].map((y) => `<path d="M-70 ${y} L70 ${y}" ${ln(3, C.grey)}/>`).join("")}</g><g transform="translate(70 -60) rotate(30)"><path d="M0 -70 Q30 -10 0 50 Q-30 -10 0 -70 Z" ${o(C.white)}/><path d="M0 -60 L0 70" ${ln(3)}/></g><circle cx="-70" cy="80" r="20" ${o(C.dark)}/>`,
  t_runner: (o, ln, C) => `<circle cx="20" cy="-70" r="22" ${o(C.brown)}/><path d="M0 -90 Q20 -110 44 -84 L40 -70 L10 -70 Z" ${o(C.gold, 4)}/><path d="M14 -48 L0 20 M6 -30 L-40 -50 M6 -30 L50 -10 M0 20 L-50 50 L-70 30 M0 20 L40 60 L30 100" ${ln(16)}/><path d="M14 -48 L0 20 M6 -30 L-40 -50 M6 -30 L50 -10 M0 20 L-50 50 L-70 30 M0 20 L40 60 L30 100" ${ln(9, C.brown)}/><path d="M-10 -20 L20 -20 L14 20 L-6 20 Z" ${o(C.red, 4)}/>`,
  t_macedon: (o, ln, C) => `<circle r="40" ${o(C.gold)}/>${Array.from({ length: 16 }, (_, i) => `<path d="M0 -44 L-10 -100 L0 -90 L10 -100 Z" transform="rotate(${i * 22.5})" ${o(C.gold, 3)}/>`).join("")}<circle r="20" ${o(C.yellow, 3)}/>`,
  t_longship: (o, ln, C) => `${sea(o, ln, C, 50)}<path d="M80 50 L110 -20 L130 50 Z" ${o(C.white)}/><path d="M-100 40 Q-110 0 -120 -10 Q-96 -10 -80 30 L60 30 Q80 0 90 -20 Q100 0 80 50 L-80 50 Z" ${o(C.brown)}/><path d="M-10 30 L-10 -100" ${ln(6)}/><path d="M-60 -90 L40 -90 L50 0 L-70 0 Z" ${o(C.red)}/>${[-50, -30, -10, 10, 30].map((x) => `<path d="M${x} -90 L${x} 0" ${ln(6, C.white)}/>`).join("")}${[-60, -30, 0, 30].map((x) => `<circle cx="${x}" cy="40" r="10" ${o(C.gold, 3)}/>`).join("")}`,
  t_monastery: (o, ln, C) => `${sea(o, ln, C, 60)}<path d="M-120 70 Q-60 30 60 40 Q100 50 110 70 Z" ${o(C.green)}/><rect x="-60" y="-10" width="90" height="60" ${o(C.grey)}/><path d="M-70 -10 L-15 -50 L40 -10 Z" ${o(C.brown)}/><rect x="40" y="-60" width="30" height="110" ${o(C.grey)}/><path d="M36 -60 L55 -86 L74 -60 Z" ${o(C.brown)}/><path d="M55 -110 L55 -86 M45 -100 L65 -100" ${ln(5)}/><path d="M-30 20 Q-30 6 -16 6 Q-2 6 -2 20 L-2 50 L-30 50 Z" ${o(C.dark, 3)}/>`,
  t_embroidery: (o, ln, C) => `<rect x="-130" y="-60" width="260" height="120" ${o(C.cream)}/><path d="M-130 -40 L130 -40 M-130 40 L130 40" ${ln(3, C.brown)}/>${[-100, -70, -40, -10, 20, 50, 80, 110].map((x) => `<path d="M${x} -58 l8 10 l8 -10 M${x} 58 l8 -10 l8 10" ${ln(2, C.green)}/>`).join("")}
    <path d="M-110 20 Q-70 30 -30 20 L-40 34 L-100 34 Z" ${o(C.brown, 3)}/><path d="M-70 20 L-70 -30 L-46 14 Z" ${o(C.red, 3)}/><g transform="translate(60 6)"><path d="M-40 10 Q-40 -10 -10 -10 L20 -10 L34 -26 L40 -14 L30 0 L30 10 Z" ${o(C.blue, 3)}/><path d="M-30 10 L-34 32 M-10 10 L-10 32 M10 10 L14 32 M26 10 L30 32" ${ln(3)}/><circle cx="-4" cy="-22" r="8" ${o(C.yellow, 3)}/></g>`,
  t_ledger: (o, ln, C) => `${book(o, ln, C, C.red, 0, 0, -8, 1.1)}${T(0, -6, 26, C.dark, "1086")}<g transform="translate(80 40) rotate(20)"><path d="M0 -40 Q16 0 0 40 Q-16 0 0 -40 Z" ${o(C.white, 4)}/></g>`,
  t_crusader: (o, ln, C) => `<path d="M-70 -90 L70 -90 L70 0 Q70 70 0 104 Q-70 70 -70 0 Z" ${o(C.white)}/><path d="M0 -90 L0 104 M-70 -20 L70 -20" ${ln(26, C.red)}/><path d="M-70 -90 L70 -90 L70 0 Q70 70 0 104 Q-70 70 -70 0 Z" ${ln(6)}/>`,
  t_longbow: (o, ln, C) => `<path d="M-20 -110 Q-110 0 -20 110" ${ln(12)}/><path d="M-20 -110 Q-110 0 -20 110" ${ln(7, C.brown)}/><path d="M-20 -110 L-20 110" ${ln(2)}/>${[-30, 0, 30].map((y, i) => `<g transform="translate(40 ${y}) rotate(${-10 + i * 10})"><path d="M-60 0 L80 0" ${ln(4, C.brown)}/><path d="M80 0 L64 -8 L64 8 Z" ${o(C.grey, 3)}/><path d="M-60 0 L-74 -10 L-50 0 L-74 10 Z" ${o(C.white, 3)}/></g>`).join("")}`,
  t_roses: (o, ln, C) => `${[[-50, C.white], [50, C.red]].map(([x, c]) => `<g transform="translate(${x} -10)"><path d="M0 40 L0 110" ${ln(6, C.green)}/>${leaf(o, C, 0, 80, -150, 1.4)}${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-24" r="22" transform="rotate(${a})" ${o(c, 4)}/>`).join("")}<circle r="16" ${o(C.gold, 4)}/></g>`).join("")}<path d="M-20 -90 L20 -60 M20 -90 L-20 -60" ${ln(6, C.grey)}/>`,
  t_carpark: (o, ln, C) => `<rect x="-120" y="40" width="240" height="70" ${o(C.dark)}/>${[-60, 0, 60].map((x) => `<path d="M${x} 50 L${x} 100" ${ln(5, C.white)}/>`).join("")}<path d="M60 40 L60 -60" ${ln(8, C.grey)}/><rect x="30" y="-110" width="60" height="60" rx="8" ${o(C.blue)}/>${T(60, -64, 44, C.white, "P")}
    <g transform="translate(-50 -40)"><path d="M-40 20 L-50 -30 L-24 -6 L0 -40 L24 -6 L50 -30 L40 20 Z" ${o(C.gold)}/><rect x="-40" y="20" width="80" height="14" ${o(C.gold, 4)}/></g>`,
  t_tudorrose: (o, ln, C) => `${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-50" r="42" transform="rotate(${a})" ${o(C.red)}/>`).join("")}${[36, 108, 180, 252, 324].map((a) => `<path d="M0 -70 L-8 -90 L8 -90 Z" transform="rotate(${a})" ${o(C.green, 3)}/>`).join("")}${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-26" r="22" transform="rotate(${a})" ${o(C.white, 4)}/>`).join("")}<circle r="16" ${o(C.gold, 4)}/>`,
  t_telescope: (o, ln, C) => `${sea(o, ln, C, 40)}<path d="M60 40 Q90 10 130 20 L130 40 Z" ${o(C.green)}/><g transform="translate(-30 -20) rotate(-20)"><rect x="-80" y="-12" width="60" height="24" rx="4" ${o(C.brown)}/><rect x="-20" y="-16" width="60" height="32" rx="4" ${o(C.gold)}/><rect x="40" y="-20" width="40" height="40" rx="4" ${o(C.brown)}/></g>`,
  t_dutchship: (o, ln, C) => `${sea(o, ln, C, 50)}<path d="M-120 70 L-90 40 L-60 70 Z M90 74 L110 50 L130 74 Z" ${o(C.grey)}/><g transform="rotate(14)">${`<path d="M-70 20 L60 20 L50 50 L-60 50 Z" ${o(C.brown)}/><path d="M60 20 L70 -10 L50 -10 L44 20 Z" ${o(C.brown, 4)}/>`}${[-30, 14].map((m) => `<path d="M${m} 20 L${m} -100" ${ln(5)}/><path d="M${m - 26} -90 L${m + 26} -90 L${m + 22} -40 L${m - 22} -40 Z" ${o(C.cream, 4)}/><path d="M${m - 20} -30 L${m + 20} -30 L${m + 18} 4 L${m - 18} 4 Z" ${o(C.cream, 4)}/>`).join("")}<path d="M-30 -100 L-6 -94 L-30 -88 Z" ${o(C.orange, 3)}/></g>`,
  t_spear: (o, ln, C) => `${hill(o, C, 80, C.orange)}<path d="M-60 80 Q-70 0 -50 -50" ${ln(16, C.cream)}/><path d="M-60 80 Q-70 0 -50 -50" ${ln(4)}/>${[[-90, -60], [-40, -80], [-20, -40], [-80, -20]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="36" ry="18" ${o(C.green)}/>`).join("")}
    <g transform="translate(60 50)"><path d="M-30 20 L30 0 M-30 0 L30 20" ${ln(10, C.brown)}/><path d="M0 4 Q-30 -30 -4 -70 Q0 -40 20 -50 Q34 -20 0 4 Z" ${o(C.orange)}/><path d="M0 0 Q-10 -20 0 -40 Q10 -20 0 0 Z" fill="${C.yellow}"/></g>${qm(C, 70, -60, 50, C.white)}`,
  t_harbourpoint: (o, ln, C) => `${sea(o, ln, C, 30)}<path d="M-130 40 Q-80 0 -20 10 L10 40 Z" ${o(C.green)}/><g transform="translate(60 20)"><path d="M-50 0 L50 0 L40 24 L-40 24 Z" ${o(C.brown)}/>${[-20, 14].map((m) => `<path d="M${m} 0 L${m} -80" ${ln(4)}/><path d="M${m - 18} -70 L${m + 18} -70 L${m + 16} -24 L${m - 16} -24 Z" ${o(C.cream, 3)}/>`).join("")}</g>${qm(C, -60, -40, 60, C.white)}`,
  t_rumbarrel: (o, ln, C) => `<path d="M-130 80 L130 80" ${ln(6, C.brown)}/><g transform="translate(-20 50) rotate(-14)"><path d="M-80 10 Q-60 -40 0 -44 Q60 -40 80 10 Q0 -6 -80 10 Z" ${o(C.dark)}/><path d="M-50 -20 Q0 -30 50 -20" ${ln(4, C.gold)}/><circle cx="40" cy="-30" r="10" ${o(C.red, 3)}/></g>
    ${[-80, 50, 90].map((x, i) => `<g transform="translate(${x} -30) rotate(${i ? 10 : -10})"><path d="M0 -80 L0 60" ${ln(6, C.brown)}/><path d="M-4 -80 L0 -110 L4 -80 Z" ${o(C.grey, 3)}/></g>`).join("")}${qm(C, -10, -40, 60, C.white)}`,
  t_governor: (o, ln, C) => `<path d="M-90 -40 Q-60 -80 -20 -64 Q0 -90 30 -70 Q60 -80 80 -50 Q110 -20 96 20 Q90 60 50 74 Q20 70 0 50 Q-30 60 -60 40 Q-100 20 -90 -40 Z" ${o(C.orange)}/><path d="M50 74 Q46 92 56 100 Q70 92 60 80" ${o(C.orange, 4)}/>${T(0, 26, 60, C.white, "?")}
    <g transform="translate(-90 70) rotate(-40)"><path d="M0 -50 Q20 0 0 40 Q-20 0 0 -50 Z" ${o(C.white, 4)}/><path d="M0 -40 L0 56" ${ln(3)}/></g>`,
  t_compass: (o, ln, C) => `<g transform="translate(-30 10)"><circle r="70" ${o(C.gold)}/><circle r="56" ${o(C.cream, 3)}/><path d="M0 -46 L12 0 L0 46 L-12 0 Z" ${o(C.white, 3)}/><path d="M0 -46 L12 0 L-12 0 Z" fill="${C.red}"/>${T(0, -26, 16, C.dark, "N")}</g>
    <g transform="translate(90 0)"><path d="M0 110 L0 -90" ${ln(8, C.brown)}/><path d="M-26 -70 L26 -70" ${ln(6, C.brown)}/>${[-20, 20].map((x) => `<circle cx="${x}" cy="-78" r="6" ${o(C.white, 3)}/>`).join("")}<path d="M-20 -78 Q-60 -60 -130 -90" ${ln(2)}/></g>`,
  t_nugget: (o, ln, C) => `<path d="M-120 90 L120 90" ${ln(6, C.brown)}/><g transform="translate(-40 0) rotate(-30)"><path d="M0 -90 L0 90" ${ln(10, C.brown)}/><path d="M-60 -90 Q0 -110 60 -90 L50 -76 Q0 -90 -50 -76 Z" ${o(C.grey)}/></g><g transform="translate(50 10) rotate(20)"><path d="M0 -80 L0 40" ${ln(10, C.brown)}/><path d="M-24 40 L24 40 L20 90 Q0 100 -20 90 Z" ${o(C.grey)}/></g>${qm(C, 0, -50, 70, C.white)}`,
  t_slouchhat: (o, ln, C) => `<path d="M-120 30 Q-60 10 0 14 Q60 18 120 30 Q60 50 0 46 Q-60 50 -120 30 Z" ${o(C.green)}/><path d="M-60 20 Q-60 -50 0 -54 Q60 -50 60 22 Z" ${o(C.green)}/><path d="M-60 6 Q0 14 60 8 L60 22 Q0 30 -60 20 Z" ${o(C.brown, 4)}/>
    <path d="M-120 30 Q-110 -40 -60 -36 L-60 20 Z" ${o(C.green)}/><g transform="translate(-90 -16)"><circle r="16" ${o(C.gold, 4)}/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 -16 L0 -26" transform="rotate(${i * 45})" ${ln(3, C.gold)}/>`).join("")}</g>`,
  t_donkey: (o, ln, C) => `${hill(o, C, 80, C.yellow)}<path d="M-70 60 L-70 0 Q-70 -20 -40 -20 L40 -20 Q60 -20 60 0 L60 60" ${o(C.grey)}/><path d="M-70 0 Q-70 -20 -40 -20 L40 -20 Q60 -20 60 0 L60 20 L-70 20 Z" ${o(C.grey)}/>
    <path d="M40 -10 L80 -70 L110 -60 L80 -20 Z" ${o(C.grey)}/><path d="M78 -66 L70 -110 L86 -72 M90 -66 L96 -106 L98 -66" ${o(C.grey, 4)}/><circle cx="92" cy="-58" r="3" fill="#000"/><path d="M-60 20 L-60 80 M-30 20 L-30 80 M20 20 L20 80 M50 20 L50 80" ${ln(9)}/><rect x="-50" y="-40" width="70" height="24" rx="4" ${o(C.white)}/><path d="M-20 -40 L-20 -16 M-32 -28 L-8 -28" ${ln(5, C.red)}/>`,
  t_school: (o, ln, C) => `<path d="M-110 -30 L0 -90 L110 -30 Z" ${o(C.red)}/><rect x="-100" y="-30" width="200" height="120" ${o(C.cream)}/>${[-70, -30, 30, 70].map((x) => `<rect x="${x - 12}" y="-10" width="24" height="30" ${o(C.sky, 3)}/>`).join("")}<rect x="-16" y="40" width="32" height="50" ${o(C.brown, 4)}/>
    <path d="M-20 -60 L-20 -120 M20 -60 L20 -120" ${ln(4)}/><path d="M-20 -120 L-56 -120 L-56 -96 L-20 -96 Z" ${o(C.blue, 3)}/><path d="M20 -120 L56 -120 L56 -96 L20 -96 Z" ${o(C.white, 3)}/><path d="M32 -120 L32 -96 M44 -120 L44 -96" ${ln(8, C.blue)}/><path d="M44 -120 L44 -96" ${ln(8, C.red)}/>`,
  t_fort: (o, ln, C) => `${hill(o, C, 70, C.yellow)}<rect x="-90" y="-30" width="180" height="100" ${o(C.orange)}/>${[-90, -50, -10, 30, 70].map((x) => `<rect x="${x}" y="-50" width="20" height="20" ${o(C.orange, 4)}/>`).join("")}<path d="M-20 70 L-20 30 Q0 10 20 30 L20 70" ${o(C.dark, 4)}/>
    <circle cx="80" cy="-80" r="26" ${o(C.yellow)}/><g transform="translate(-60 -70) scale(.5)"><path d="M-120 30 Q-60 10 0 14 Q60 18 120 30 Q60 50 0 46 Q-60 50 -120 30 Z" ${o(C.green)}/><path d="M-60 20 Q-60 -50 0 -54 Q60 -50 60 22 Z" ${o(C.green)}/><path d="M-120 30 Q-110 -40 -60 -36 L-60 20 Z" ${o(C.green)}/></g>`,
  t_redcross: (o, ln, C) => `${sea(o, ln, C, 50)}<path d="M-110 30 L110 30 L90 70 L-96 70 Z" ${o(C.white)}/><rect x="-60" y="0" width="110" height="30" ${o(C.white)}/><rect x="-10" y="-40" width="24" height="40" ${o(C.cream)}/><path d="M-70 40 L70 40" ${ln(6, C.green)}/>
    <g transform="translate(-60 -40)"><circle r="26" ${o(C.white)}/><path d="M-16 0 L16 0 M0 -16 L0 16" ${ln(10, C.red)}/></g>`,
  t_submarine: (o, ln, C) => `${sea(o, ln, C, -20)}<g transform="translate(-10 40)"><path d="M-90 0 Q-90 -26 -60 -26 L60 -26 Q96 -26 96 0 Q96 26 60 26 L-60 26 Q-90 26 -90 0 Z" ${o(C.dark)}/><rect x="-10" y="-50" width="40" height="26" rx="4" ${o(C.dark)}/><path d="M10 -50 L10 -96 L30 -96" ${ln(6, C.grey)}/>${[-50, -20, 50].map((x) => `<circle cx="${x}" cy="0" r="8" ${o(C.sky, 3)}/>`).join("")}<path d="M-96 0 L-120 -20 L-120 20 Z" ${o(C.dark, 4)}/></g>`,
  t_torch: (o, ln, C) => `<path d="M-20 -30 L20 -30 L8 110 L-8 110 Z" ${o(C.grey)}/><path d="M-30 -40 L30 -40 L20 -24 L-20 -24 Z" ${o(C.gold)}/><path d="M0 -40 Q-50 -80 -10 -130 Q0 -100 16 -110 Q40 -70 0 -40 Z" ${o(C.orange)}/><path d="M0 -44 Q-20 -70 0 -96 Q14 -70 0 -44 Z" fill="${C.yellow}"/>
    ${[[-80, -20, C.blue], [80, -20, C.red], [-60, 40, C.yellow], [60, 40, C.green]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="22" fill="none" stroke="${c}" stroke-width="8"/>`).join("")}`,
  t_yardglass: (o, ln, C) => `${sea(o, ln, C, 30)}<g transform="translate(0 0) rotate(-10)"><circle r="60" ${o(C.gold)}/><circle r="46" ${ln(3)}/>${T(0, 22, 64, C.dark, "$")}</g><path d="M-80 30 q10 -8 20 0 M50 34 q10 -8 20 0" ${ln(4, C.white)}/>${spark(ln, C, [[-90, -70, 10], [90, -80, 10]])}`,
  t_ballot: (o, ln, C) => `<rect x="-80" y="-20" width="160" height="120" rx="6" ${o(C.white)}/><rect x="-40" y="-26" width="80" height="12" rx="4" ${o(C.dark, 4)}/>${T(0, 60, 40, C.blue, "VOTE")}<g transform="translate(10 -60) rotate(-8)"><rect x="-40" y="-40" width="80" height="60" ${o(C.cream, 4)}/><rect x="-30" y="-30" width="14" height="14" ${o(C.white, 3)}/><rect x="-30" y="-6" width="14" height="14" ${o(C.white, 3)}/><path d="M-6 -24 L28 -24 M-6 0 L28 0" ${ln(3, C.grey)}/>${T(-23, 6, 16, C.dark, "?")}</g>`,
  t_oldmap: (o, ln, C) => `<path d="M-120 -90 L120 -90 L120 90 L-120 90 Z" ${o(C.cream)}/><path d="M-100 -60 Q-60 -80 -40 -50 Q-30 -10 -60 10 Q-50 40 -70 70 Q-90 40 -100 -60 Z" ${o(C.green, 4)}/><path d="M20 -70 Q80 -80 100 -40 Q90 20 60 70 Q20 50 30 0 Q10 -40 20 -70 Z" ${o(C.green, 4)}/>
    ${T(-60, 6, 40, C.dark, "?")}<g transform="translate(-4 50)"><circle r="18" ${o(C.white, 3)}/><path d="M0 -14 L4 0 L0 14 L-4 0 Z" fill="${C.red}"/></g>`,
  t_caravel: (o, ln, C) => `${sea(o, ln, C, 40)}<path d="M-90 20 L80 20 L60 54 L-70 54 Z" ${o(C.brown)}/><path d="M-90 20 L-96 -10 L-60 -10 L-60 20 Z" ${o(C.brown, 4)}/>${[[-30, C.white], [30, C.white]].map(([m, c]) => `<path d="M${m} 20 L${m} -100" ${ln(5)}/><path d="M${m} -96 L${m + 46} -10 L${m} -10 Z" ${o(c, 4)}/><path d="M${m + 6} -60 L${m + 22} -60 M${m + 14} -68 L${m + 14} -52" ${ln(5, C.red)}/>`).join("")}`,
  t_goldenhind: (o, ln, C) => `${sea(o, ln, C, 40)}<path d="M-90 20 L90 20 L70 56 L-76 56 Z" ${o(C.gold)}/><path d="M-90 20 L-100 -16 L-60 -16 L-60 20 Z M90 20 L96 -4 L70 -4 L70 20 Z" ${o(C.gold, 4)}/>${[-30, 20].map((m) => `<path d="M${m} 20 L${m} -100" ${ln(5)}/><path d="M${m - 30} -90 L${m + 30} -90 L${m + 26} -50 L${m - 26} -50 Z" ${o(C.cream, 4)}/><path d="M${m - 24} -40 L${m + 24} -40 L${m + 22} 0 L${m - 22} 0 Z" ${o(C.cream, 4)}/>`).join("")}<path d="M-30 -100 L-6 -94 L-30 -88 Z" ${o(C.red, 3)}/>${spark(ln, C, [[110, -70, 10]])}`,
  t_diary: (o, ln, C) => `${[[-90, 0], [-50, -30], [0, -10], [50, -40], [90, 0]].map(([x, y]) => `<path d="M${x - 30} 30 Q${x - 30} ${y - 40} ${x} ${y - 80} Q${x + 30} ${y - 40} ${x + 30} 30 Z" ${o(C.orange, 4)}/>`).join("")}${book(o, ln, C, C.brown, 0, 40, 6, .8)}${T(4, 30, 22, C.dark, "1666")}`,
  t_thistle: (o, ln, C) => `<path d="M0 110 L0 0" ${ln(8, C.green)}/>${[[-30, 60, -140], [30, 40, -40]].map(([x, y, r]) => leaf(o, C, 0, y, r, 2.6)).join("")}<path d="M-30 0 Q-34 -40 0 -40 Q34 -40 30 0 Q0 16 -30 0 Z" ${o(C.green)}/>${[-20, -8, 4, 16].map((x) => `<path d="M${x} -24 l-4 8 M${x} -24 l4 8" ${ln(2, C.white)}/>`).join("")}<path d="M-26 -40 Q-30 -90 -10 -100 L0 -80 L10 -100 Q30 -90 26 -40 Z" ${o(C.purple)}/>
    <g transform="translate(-70 -60) scale(.6)"><path d="M-40 20 L-50 -30 L-24 -6 L0 -40 L24 -6 L50 -30 L40 20 Z" ${o(C.gold)}/><rect x="-40" y="20" width="80" height="14" ${o(C.gold, 4)}/></g>`,
  t_cockade: (o, ln, C) => `${Array.from({ length: 16 }, (_, i) => `<path d="M0 0 L-18 -96 Q0 -104 18 -96 Z" transform="rotate(${i * 22.5})" ${o(C.white, 3)}/>`).join("")}<circle r="70" ${o(C.blue)}/><circle r="50" ${o(C.white)}/><circle r="30" ${o(C.red)}/>${T(0, 12, 34, C.white, "?")}`,
  t_liberator: (o, ln, C) => `<path d="M-130 90 L-60 -40 L-20 20 L30 -70 L130 90 Z" ${o(C.grey)}/><path d="M30 -70 L10 -36 L30 -46 L46 -30 Z M-60 -40 L-76 -10 L-60 -20 L-46 -14 Z" ${o(C.white, 3)}/>
    <g transform="rotate(-40)"><path d="M-4 -110 L4 -110 L6 50 L-6 50 Z" ${o(C.white)}/><path d="M-30 50 Q0 64 30 50" ${ln(8, C.gold)}/><rect x="-6" y="54" width="12" height="40" rx="3" ${o(C.brown, 4)}/><circle cy="98" r="8" ${o(C.gold, 3)}/></g>`,
  t_stovepipe: (o, ln, C) => `<path d="M-130 30 Q0 -70 130 30" ${ln(6)}/>${[-120, 120].map((x) => `<rect x="${x - 10}" y="-60" width="20" height="150" ${o(C.cream, 4)}/>`).join("")}<path d="M-130 30 L130 30" ${ln(6)}/>${[-80, -40, 0, 40, 80].map((x) => `<path d="M${x} ${30 - (6400 - x * x) / 128 - 20} L${x} 30" ${ln(3)}/>`).join("")}
    <g transform="translate(0 30)"><rect x="-34" y="-10" width="68" height="70" ${o(C.dark)}/><rect x="-56" y="56" width="112" height="14" rx="6" ${o(C.dark)}/><rect x="-34" y="40" width="68" height="10" ${o(C.grey, 3)}/></g>`,
  t_biplane: (o, ln, C) => `<g transform="rotate(-8)">${[-36, 20].map((y) => `<rect x="-110" y="${y}" width="220" height="16" rx="8" ${o(C.cream)}/>`).join("")}${[-80, -40, 40, 80].map((x) => `<path d="M${x} -20 L${x} 20" ${ln(4)}/>`).join("")}<path d="M-30 -10 L80 -6 Q100 0 80 8 L-30 12 Z" ${o(C.grey)}/><path d="M-30 -10 L-60 -40 L-50 10 Z" ${o(C.grey, 4)}/><circle cx="96" cy="2" r="6" ${o(C.dark, 3)}/><path d="M100 -30 L100 34" ${ln(4)}/></g>
    <path d="M-120 90 Q-40 40 60 70" fill="none" stroke="${C.white}" stroke-width="3" stroke-dasharray="8 8"/>`,
  t_goldpan: (o, ln, C) => `${sea(o, ln, C, 50)}<ellipse cx="0" cy="10" rx="100" ry="40" ${o(C.grey)}/><ellipse cx="0" cy="0" rx="80" ry="26" ${o(C.brown, 4)}/>${[[-20, 0], [10, 6], [24, -4], [-4, -8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" ${o(C.gold, 3)}/>`).join("")}${spark(ln, C, [[40, -40, 10], [-50, -40, 8]])}`,
  t_capitol: (o, ln, C) => `<path d="M-120 90 L120 90" ${ln(6, C.green)}/>${[-50, 50].map((x) => `<circle cx="${x}" cy="60" r="30" ${o(C.brown)}/><circle cx="${x}" cy="60" r="8" ${o(C.dark, 3)}/>`).join("")}<g transform="rotate(-14)"><rect x="-90" y="0" width="160" height="40" rx="18" ${o(C.dark)}/><circle cx="70" cy="20" r="10" fill="#111"/></g>
    ${[[-70, -60], [-56, -40], [-40, -56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" ${o(C.dark, 3)}/>`).join("")}${qm(C, 60, -40, 70, C.white)}`,
  t_nightlamp: (o, ln, C) => `<path d="${star(70, -80, 16)}" ${o(C.yellow, 3)}/>${[[-90, -90], [-40, -60], [10, -100], [110, -30]].map(([x, y]) => `<path d="${star(x, y, 6)}" fill="${C.white}"/>`).join("")}${hill(o, C, 80, C.dark)}
    <g transform="translate(-20 10)"><path d="M-20 -60 Q0 -84 20 -60" ${ln(5)}/><rect x="-30" y="-60" width="60" height="16" ${o(C.dark)}/><path d="M-26 -44 L26 -44 L22 30 L-22 30 Z" ${o(C.yellow)}/><path d="M-10 -40 L-10 26 M10 -40 L10 26" ${ln(3)}/><rect x="-32" y="30" width="64" height="14" ${o(C.dark)}/></g>`,
  t_liner: (o, ln, C) => `${sea(o, ln, C, 40)}<path d="M-120 0 L110 0 L90 50 L-110 50 Z" ${o(C.dark)}/><rect x="-100" y="-20" width="190" height="20" ${o(C.white)}/>${[-70, -30, 10, 50].map((x) => `<rect x="${x - 10}" y="-74" width="22" height="54" ${o(C.orange, 4)}/><rect x="${x - 10}" y="-74" width="22" height="14" ${o(C.dark, 3)}/>`).join("")}<path d="M-120 80 L-40 64" ${ln(4, C.white)}/><path d="M-40 64 L-30 58 L-30 70 Z" ${o(C.grey, 3)}/>`,
  t_sash: (o, ln, C) => `<g transform="rotate(-24)"><rect x="-130" y="-30" width="260" height="60" ${o(C.white)}/><rect x="-130" y="-30" width="260" height="12" fill="${C.purple}"/><rect x="-130" y="18" width="260" height="12" fill="${C.green}"/><rect x="-130" y="-30" width="260" height="60" ${ln(6)}/>${T(0, 9, 24, C.dark, "VOTES FOR ?")}</g>`,
  t_dovetable: (o, ln, C) => `<ellipse cy="50" rx="110" ry="36" ${o(C.brown)}/><path d="M-110 50 L-110 70 Q0 110 110 70 L110 50" ${o(C.brown)}/>${[-80, -40, 0, 40, 80].map((x) => `<rect x="${x - 10}" y="30" width="20" height="10" ${o(C.white, 3)}/>`).join("")}
    <g transform="translate(0 -40)"><path d="M-30 10 Q-60 -40 -10 -50 Q20 -46 30 -20 Q50 -40 80 -36 Q60 0 30 10 Q0 30 -30 10 Z" ${o(C.white)}/><circle cx="-40" cy="-10" r="4" fill="#000"/><path d="M-60 -4 L-76 0 L-60 6" ${o(C.orange, 3)}/>${leaf(o, C, -70, 4, 150, 1.4)}</g>`,
  t_veil: (o, ln, C) => `<circle cx="0" cy="-70" r="22" ${o(C.cream)}/><path d="M-20 -86 Q0 -110 20 -86" ${o(C.gold, 4)}/><path d="M-16 -48 L16 -48 L30 20 Q0 30 -30 20 Z" ${o(C.gold)}/><path d="M-30 20 Q-60 70 -40 110 L40 110 Q60 70 30 20 Z" ${o(C.red)}/>
    <path d="M-16 -40 Q-70 -60 -110 -10 Q-80 10 -30 0 M16 -40 Q70 -80 110 -50 Q90 -20 30 0" fill="${C.sky}" fill-opacity=".5" stroke="#111" stroke-width="4"/>${qm(C, 80, 80, 50, C.white)}`,
  t_enigma: (o, ln, C) => `<rect x="-110" y="-60" width="220" height="150" rx="10" ${o(C.brown)}/><rect x="-96" y="-46" width="192" height="40" rx="4" ${o(C.dark, 4)}/>${[-50, 0, 50].map((x) => `<rect x="${x - 14}" y="-80" width="28" height="44" rx="6" ${o(C.grey, 4)}/>`).join("")}
    ${Array.from({ length: 3 }, (_, r) => Array.from({ length: 8 - r }, (_, i) => `<circle cx="${-80 + r * 12 + i * 24}" cy="${14 + r * 24}" r="9" ${o(C.cream, 3)}/>`).join("")).join("")}`,
  t_redcheck: (o, ln, C) => `<g transform="rotate(-8)"><rect x="-70" y="-90" width="140" height="180" rx="6" ${o(C.red)}/>${[-60, -30, 0, 30, 60].map((v) => `<path d="M${v} -90 L${v} 90" ${ln(4, C.white)}/><path d="M-70 ${v * 1.2} L70 ${v * 1.2}" ${ln(4, C.white)}/>`).join("")}<rect x="60" y="-10" width="30" height="30" rx="4" ${o(C.gold, 4)}/><rect x="-70" y="-90" width="140" height="180" rx="6" ${ln(6)}/></g>`,
  t_cargoplane: (o, ln, C) => `${cloud(o, -80, 60, 26, C)}<g transform="translate(0 -40)"><path d="M-110 0 Q-110 -16 -80 -16 L90 -12 Q112 -6 112 0 Q112 6 90 12 L-80 16 Q-110 16 -110 0 Z" ${o(C.grey)}/><path d="M-10 -14 L20 -14 L-20 -90 L-40 -90 Z M-10 14 L20 14 L-20 60 L-40 60 Z" ${o(C.grey, 4)}/><path d="M-100 -10 L-120 -50 L-100 -50 L-80 -14 Z" ${o(C.grey, 4)}/></g>
    ${[[40, 40], [80, 70], [10, 90]].map(([x, y]) => `<path d="M${x - 16} ${y - 30} L${x} ${y - 10} L${x + 16} ${y - 30}" ${ln(2)}/><path d="M${x - 20} ${y - 30} Q${x} ${y - 50} ${x + 20} ${y - 30} Z" ${o(C.white, 3)}/><rect x="${x - 10}" y="${y - 10}" width="20" height="16" ${o(C.brown, 3)}/>`).join("")}`,
  t_summit: (o, ln, C) => `<path d="M-130 100 L-20 -90 L10 -50 L40 -80 L130 100 Z" ${o(C.grey)}/><path d="M-20 -90 L-46 -46 L-30 -50 L-16 -36 L0 -60 L10 -50 L40 -80 L60 -46 L44 -50 L30 -40 L10 -50 Z" ${o(C.white, 4)}/><path d="M-20 -90 L-20 -130" ${ln(4)}/><path d="M-20 -130 L10 -120 L-20 -110 Z" ${o(C.red, 3)}/>${cloud(o, 80, -60, 24, C)}`,
  t_islands: (o, ln, C) => `<rect x="-130" y="-120" width="260" height="240" fill="none"/>${sea(o, ln, C, 0)}<path d="M-110 20 Q-80 -30 -30 -10 Q-10 10 -40 30 Z M10 30 Q40 -20 100 0 Q110 30 60 40 Z" ${o(C.green)}/>
    ${qm(C, 60, -40, 60, C.white)}`,
  t_tank: (o, ln, C) => `<rect x="-100" y="30" width="200" height="50" rx="24" ${o(C.dark)}/>${[-70, -36, 0, 36, 70].map((x) => `<circle cx="${x}" cy="55" r="14" ${o(C.grey, 4)}/>`).join("")}<path d="M-80 30 L-70 0 L70 0 L80 30 Z" ${o(C.green)}/><rect x="-40" y="-30" width="70" height="30" rx="8" ${o(C.green)}/><path d="M30 -16 L120 -26" ${ln(14)}/><path d="M30 -16 L120 -26" ${ln(8, C.green)}/>
    <path d="M-20 -30 L-20 -100" ${ln(4)}/><path d="M-20 -100 L40 -100 L40 -64 L-20 -64 Z" ${o(C.white, 4)}/>${T(10, -72, 28, C.dark, "?")}`,
  t_shipyard: (o, ln, C) => `<path d="M-60 100 L-60 -80 M-60 -80 L80 -80 M-60 -40 L-20 -80" ${ln(10, C.yellow)}/><path d="M-60 100 L-60 -80 M-60 -80 L80 -80 M-60 -40 L-20 -80" ${ln(4)}/><path d="M60 -80 L60 -20" ${ln(3)}/><rect x="44" y="-20" width="32" height="20" ${o(C.grey, 3)}/>
    <g transform="translate(40 50)"><path d="M-30 40 L-30 -10 Q-30 -30 -14 -30 L20 -30 Q34 -30 34 -14 L34 40 Z" ${o(C.cream)}/>${[-20, -6, 8, 22].map((x) => `<path d="M${x} -30 L${x} -10" ${ln(3)}/>`).join("")}<path d="M-30 -4 L-44 -20 Q-50 -10 -36 6 Z" ${o(C.cream, 4)}/></g><path d="M-130 100 L130 100" ${ln(6)}/>`,
  t_claysoldier: (o, ln, C) => `${[[-70, .7], [70, .7], [0, 1]].map(([x, s]) => `<g transform="translate(${x} ${30 - s * 30}) scale(${s})"><circle cy="-70" r="24" ${o(C.orange)}/><path d="M-20 -86 Q0 -100 20 -86 L14 -96 Q0 -110 -14 -96 Z" ${o(C.brown, 4)}/><path d="M-36 60 L-30 -40 Q0 -50 30 -40 L36 60 Z" ${o(C.orange)}/>${[-20, 0, 20].map((y) => `<path d="M-30 ${y} L30 ${y}" ${ln(3)}/>`).join("")}<rect x="-30" y="60" width="24" height="40" ${o(C.orange, 4)}/><rect x="6" y="60" width="24" height="40" ${o(C.orange, 4)}/></g>`).join("")}`,
  t_crane: (o, ln, C) => `<path d="M0 30 L-110 -40 L-30 10 Z" ${o(C.white)}/><path d="M0 30 L110 -60 L30 6 Z" ${o(C.cream)}/><path d="M-30 10 L-60 -80 L-50 -84 L-14 20 Z" ${o(C.white, 4)}/><path d="M-60 -80 L-80 -70 L-56 -76 Z" ${o(C.white, 4)}/><path d="M30 6 L60 -50 L72 -46 L20 30 Z" ${o(C.white, 4)}/><path d="M0 30 L-30 10 L30 6 L0 60 Z" ${o(C.red)}/>`,
  t_knots: (o, ln, C) => `<path d="M-110 -80 L110 -80" ${ln(10, C.brown)}/>${[[-90, C.red], [-60, C.yellow], [-30, C.green], [0, C.blue], [30, C.white], [60, C.orange], [90, C.purple]].map(([x, c], i) => `<path d="M${x} -80 Q${x + (i % 2 ? 6 : -6)} 0 ${x} 100" ${ln(6, c)}/>${[-40 + i * 6, 10, 60 - i * 4].map((y) => `<circle cx="${x}" cy="${y}" r="7" ${o(c, 3)}/>`).join("")}`).join("")}`,
  t_camel: (o, ln, C) => `${hill(o, C, 80, C.yellow)}<path d="M-80 20 Q-80 -20 -50 -30 Q-30 -70 0 -40 Q30 -70 50 -30 Q60 -20 70 -40 L80 -80 L100 -84 L100 -70 L90 -66 L80 -20 Q80 20 60 20 Z" ${o(C.orange)}/><path d="M-70 20 L-70 80 M-40 20 L-40 80 M30 20 L30 80 M60 20 L60 80" ${ln(9)}/>
    <rect x="-30" y="-56" width="50" height="22" rx="4" ${o(C.red, 4)}/>${spark(ln, C, [[-10, -80, 8]])}${[[-100, 60], [-90, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" ${o(C.gold, 3)}/>`).join("")}`,
  t_yurt: (o, ln, C) => `${hill(o, C, 80)}<path d="M-100 80 L-100 0 L100 0 L100 80 Z" ${o(C.white)}/><path d="M-110 0 Q0 -110 110 0 Z" ${o(C.white)}/><path d="M-100 20 L100 20 M-100 40 L100 40" ${ln(5, C.red)}/><path d="M-20 80 L-20 30 L20 30 L20 80" ${o(C.orange, 4)}/><circle cx="0" cy="-60" r="10" ${o(C.gold, 3)}/>`,
  t_spider: (o, ln, C) => `${Array.from({ length: 8 }, (_, i) => `<path d="M0 0 L0 -110" transform="rotate(${i * 45})" ${ln(2, C.white)}/>`).join("")}${[30, 55, 80, 105].map((r) => `<polygon points="${Array.from({ length: 8 }, (_, i) => `${(Math.sin(i * Math.PI / 4) * r).toFixed(1)},${(-Math.cos(i * Math.PI / 4) * r).toFixed(1)}`).join(" ")}" fill="none" stroke="${C.white}" stroke-width="2"/>`).join("")}
    <g transform="translate(30 20)"><ellipse rx="16" ry="20" ${o(C.dark, 3)}/><circle cy="-22" r="10" ${o(C.dark, 3)}/>${[-1, 1].map((s) => [-14, -4, 6, 16].map((y) => `<path d="M${s * 12} ${y} Q${s * 30} ${y - 16} ${s * 40} ${y + 10}" ${ln(3)}/>`).join("")).join("")}</g>`,
  t_columns: (o, ln, C) => `${[-80, -30, 30, 80].map((x, i) => `<rect x="${x - 10}" y="${-40 + (i % 2) * 30}" width="20" height="${130 - (i % 2) * 30}" ${o(C.cream, 4)}/><path d="M${x - 22} ${-40 + (i % 2) * 30} L${x + 22} ${-40 + (i % 2) * 30} L${x + 14} ${-60 + (i % 2) * 30} L${x - 14} ${-60 + (i % 2) * 30} Z" ${o(C.cream, 4)}/>`).join("")}
    <path d="M-120 90 L120 90" ${ln(6)}/>${[[-50, -60], [60, -80]].map(([x, y]) => `<path d="M${x} ${y + 30} Q${x - 30} ${y} ${x - 6} ${y - 40} Q${x} ${y - 10} ${x + 14} ${y - 20} Q${x + 30} ${y + 10} ${x} ${y + 30} Z" ${o(C.orange, 4)}/>`).join("")}`,
  t_palmyra: (o, ln, C) => `${hill(o, C, 80, C.yellow)}<path d="M-100 -40 L100 -40" ${ln(14, C.cream)}/><path d="M-100 -40 L100 -40" ${ln(3)}/>${[-90, -50, -10, 30, 70].map((x) => `<rect x="${x - 8}" y="-30" width="16" height="110" ${o(C.cream, 4)}/>`).join("")}
    <g transform="translate(20 -84)"><path d="M-30 14 L-36 -16 L-16 0 L0 -26 L16 0 L36 -16 L30 14 Z" ${o(C.gold, 4)}/></g>${[[-110, -100], [110, -90]].map(([x, y]) => `<path d="M${x} ${y + 60} L${x} ${y}" ${ln(5, C.brown)}/><path d="M${x} ${y} q-20 -6 -30 10 M${x} ${y} q20 -6 30 10 M${x} ${y} q-10 -18 -24 -18 M${x} ${y} q10 -18 24 -18" ${ln(5, C.green)}/>`).join("")}`,
  t_plume: (o, ln, C) => `<path d="M-90 30 Q-90 -30 0 -36 Q90 -30 90 30 Q0 50 -90 30 Z" ${o(C.dark)}/><path d="M-90 30 Q0 50 90 30" ${ln(8, C.gold)}/><circle cx="-50" cy="-10" r="14" ${o(C.gold, 4)}/>
    ${[[-50, -20, -40], [-40, -30, -20], [-60, -26, -60]].map(([x, y, r]) => `<path d="M${x} ${y} Q${x - 10} ${y - 70} ${x + 40} ${y - 100} Q${x + 10} ${y - 50} ${x} ${y}" ${o(C.white, 3)}/>`).join("")}`,
  t_senate: (o, ln, C) => `${[0, 1, 2].map((r) => `<path d="M${-110 + r * 20} ${90 - r * 34} Q0 ${40 - r * 34} ${110 - r * 20} ${90 - r * 34}" ${ln(26, C.dark)}/><path d="M${-110 + r * 20} ${90 - r * 34} Q0 ${40 - r * 34} ${110 - r * 20} ${90 - r * 34}" ${ln(18, C.red)}/>`).join("")}<rect x="-20" y="-110" width="40" height="40" rx="6" ${o(C.gold)}/>${T(0, -80, 28, C.dark, "?")}`,
  t_cricketship: (o, ln, C) => `${sea(o, ln, C, 50)}<g transform="translate(60 0) scale(.7)"><path d="M-70 20 L70 20 L54 50 L-58 50 Z" ${o(C.brown)}/>${[-30, 14].map((m) => `<path d="M${m} 20 L${m} -100" ${ln(5)}/><path d="M${m - 26} -90 L${m + 26} -90 L${m + 22} -40 L${m - 22} -40 Z" ${o(C.cream, 4)}/>`).join("")}</g>
    <g transform="translate(-60 -10) rotate(-30)"><rect x="-6" y="-100" width="12" height="40" rx="4" ${o(C.dark, 4)}/><path d="M-16 -60 L16 -60 L18 40 Q0 50 -18 40 Z" ${o(C.cream)}/></g><circle cx="-10" cy="-70" r="12" ${o(C.red, 4)}/>`,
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
  "A giant gold-and-ivory statue at Olympia, one of the Seven Wonders, showed which Greek god?": "t_throne",
  "The word 'mausoleum' comes from the tomb of King Mausolus at which ancient city?": "t_tomb",
  "The Temple of Artemis, one of the Seven Wonders, stood in which ancient city?": "t_temple",
  "Which ancient Egyptian queen is famous for a painted limestone bust now in Berlin?": "t_bust",
  "Which ancient Egyptian god had the head of a jackal?": "t_jackal",
  "Which Roman emperor was said to have planned to make his horse a consul?": "t_horsecrown",
  "Which Roman emperor made Christianity legal with the Edict of Milan in 313?": "t_chirho",
  "What was the name of the great Roman road that ran south from Rome, begun in 312 BC?": "t_romanroad",
  "What language did the ancient Romans speak?": "t_scroll",
  "Which Athenian statesman led the city in its 'golden age' in the 400s BC?": "t_parthenon",
  "Which ancient Greek writer is called 'the Father of History'?": "t_historian",
  "Which 490 BC battle against the Persians gave its name to a long-distance race?": "t_runner",
  "Which king of Macedon was the father of Alexander the Great?": "t_macedon",
  "Which Viking founded the first Norse settlement in Greenland?": "t_longship",
  "A Viking raid on which English island monastery in 793 is often seen as the start of the Viking Age?": "t_monastery",
  "What is the long embroidered cloth that tells the story of the Norman conquest of England?": "t_embroidery",
  "What was the great 1086 survey of England ordered by William the Conqueror called?": "t_ledger",
  "Which order of warrior monks was founded in Jerusalem around 1119 and later suppressed?": "t_crusader",
  "At which 1415 battle did Henry V's archers defeat a much larger French army?": "t_longbow",
  "Which two royal houses fought England's Wars of the Roses?": "t_roses",
  "Which English king was killed at the Battle of Bosworth Field in 1485?": "t_carpark",
  "Who was the first king of England's Tudor dynasty?": "t_tudorrose",
  "In which year did James Cook chart Australia's east coast?": "t_telescope",
  "Which Dutch ship was wrecked off Western Australia in 1629, followed by a bloody mutiny?": "t_dutchship",
  "Which Bidjigal warrior led resistance to British settlers around Sydney from 1790?": "t_spear",
  "Which Wangal man befriended Governor Arthur Phillip and sailed with him to England in 1792?": "t_harbourpoint",
  "What was the 1808 uprising in Sydney that overthrew Governor William Bligh called?": "t_rumbarrel",
  "Which Governor of New South Wales, from 1810 to 1821, championed the name 'Australia'?": "t_governor",
  "Which explorer's route north from Adelaide to the Top End was later followed by the Overland Telegraph?": "t_compass",
  "What was the 'Welcome Stranger', found in Victoria in 1869?": "t_nugget",
  "What nickname did Australian and New Zealand soldiers get in the First World War?": "t_slouchhat",
  "Which Gallipoli stretcher-bearer is remembered for carrying wounded men on a donkey?": "t_donkey",
  "Which French town did Australian troops recapture on Anzac Day 1918?": "t_school",
  "What were the Australian soldiers besieged in a Libyan port in 1941 nicknamed?": "t_fort",
  "Which Australian hospital ship was sunk by a Japanese submarine off Queensland in 1943?": "t_redcross",
  "Japanese midget submarines attacked which Australian harbour in May 1942?": "t_submarine",
  "Who was Australia's Prime Minister when Sydney hosted the 2000 Olympics?": "t_torch",
  "Which Prime Minister won the 1983 election and floated the Australian dollar?": "t_yardglass",
  "In a 1999 referendum, Australians voted on whether to become what?": "t_ballot",
  "Which Italian explorer gave his name to the Americas?": "t_oldmap",
  "Which Portuguese prince sponsored voyages down the coast of Africa in the 1400s?": "t_caravel",
  "Which English sea captain sailed around the world in the Golden Hind?": "t_goldenhind",
  "Which diarist wrote an eyewitness account of the Great Fire of London?": "t_diary",
  "Which Scottish queen was executed on Elizabeth I's orders in 1587?": "t_thistle",
  "Which device was used for executions during the French Revolution's Reign of Terror?": "t_cockade",
  "Which South American independence leader is Bolivia named after?": "t_liberator",
  "Which engineer built the SS Great Britain and the Clifton Suspension Bridge?": "t_stovepipe",
  "Which two brothers made the first flight from England to Australia, in 1919?": "t_biplane",
  "The 'forty-niners' rushed to which US state in search of gold?": "t_goldpan",
  "Who was President of the Confederate States during the American Civil War?": "t_capitol",
  "Which American abolitionist led many enslaved people to freedom on the Underground Railroad?": "t_nightlamp",
  "Which ocean liner was sunk by a German U-boat off Ireland in 1915?": "t_liner",
  "Which British suffragette founded the Women's Social and Political Union in 1903?": "t_sash",
  "Which international body was set up after the First World War and later replaced by the United Nations?": "t_dovetable",
  "Which Dutch-born dancer was executed by France as a German spy in 1917?": "t_veil",
  "At which English country house did codebreakers crack the German Enigma code?": "t_enigma",
  "Whose diary, written while hiding from the Nazis in Amsterdam, was published in 1947?": "t_redcheck",
  "What was the 1948 to 1949 operation to fly food and fuel into West Berlin called?": "t_cargoplane",
  "Who, with Tenzing Norgay, made the first confirmed climb of Mount Everest in 1953?": "t_summit",
  "Argentina fought which country in the 1982 Falklands War?": "t_islands",
  "Who became Russia's first democratically elected President, in 1991?": "t_tank",
  "Which Polish trade union, led by Lech Wałęsa, challenged communist rule in the 1980s?": "t_shipyard",
  "What is the collection of thousands of life-size clay soldiers found near Xi'an in China called?": "t_claysoldier",
  "Which Japanese city was hit by the second atomic bomb, in August 1945?": "t_crane",
  "What were the knotted cords the Inca used to keep records called?": "t_knots",
  "Mansa Musa, perhaps the richest man in history, ruled which African empire?": "t_camel",
  "Which Mongol ruler founded China's Yuan dynasty and hosted Marco Polo?": "t_yurt",
  "Which Scottish king defeated the English at Bannockburn in 1314?": "t_spider",
  "Which ceremonial capital of the Persian Empire was burned by Alexander the Great's army?": "t_columns",
  "Which queen of Palmyra rebelled against Rome and seized Egypt in the 270s?": "t_palmyra",
  "Who was the first Australian-born Governor-General?": "t_plume",
  "Who became the first woman elected to Australia's Senate, in 1943?": "t_senate",
  "In 1868, who made up the first Australian sports team to tour overseas?": "t_cricketship",
};
