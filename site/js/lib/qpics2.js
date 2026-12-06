/* Drawings for the second 500 questions (Kevin, 2026-12-06: "add another 500 questions ... illustrations ... in our new art style").
   Same rules as qpics.js: keyed by the exact question text, centred on 0,0 at about ±110, colours by key, never shows the answer.
   Ids start with n_ so they can never clash with the first set. */
import { ring, star, twinkle, T, oval, leaf } from "./qpics-kit.js";

/* Little shared pieces */
const cal = (o, C, head, body, x = 0, y = 0, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-72" y="-86" width="144" height="160" rx="10" ${o(C.cream)}/>
  <path d="M-72 -76 Q-72 -86 -62 -86 L62 -86 Q72 -86 72 -76 L72 -44 L-72 -44 Z" ${o(C.red)}/>${[-40, 0, 40].map((v) => `<rect x="${v - 4}" y="-98" width="8" height="22" rx="4" ${o(C.grey, 3)}/>`).join("")}
  ${T(0, -55, 26, C.white, head)}${body}</g>`;
const coin = (o, ln, C, x, y, r, mark = "") => `<circle cx="${x}" cy="${y}" r="${r}" ${o(C.gold)}/><circle cx="${x}" cy="${y}" r="${r * .74}" ${ln(3)}/>${mark ? T(x, y + r * .34, r * .9, C.dark, mark) : ""}`;
const qm = (C, x, y, s = 60, c) => T(x, y, s, c || C.dark, "?");
const bowl = (o, ln, C, fill, x = 0, y = 30, w = 92) => `<path d="M${x - w} ${y} L${x + w} ${y} Q${x + w * .9} ${y + w * .9} ${x} ${y + w * .9} Q${x - w * .9} ${y + w * .9} ${x - w} ${y} Z" ${o(fill)}/><rect x="${x - w * .32}" y="${y + w * .84}" width="${w * .64}" height="12" rx="5" ${o(fill, 4)}/>`;
const tile = (o, C, x, y, ch, pts = "") => `<rect x="${x - 17}" y="${y - 17}" width="34" height="34" rx="5" ${o(C.cream, 4)}/>${T(x - 2, y + 9, 24, C.dark, ch)}${pts ? T(x + 10, y + 13, 9, C.dark, pts) : ""}`;
const sea = (o, ln, C, y = 40) => `<path d="M-130 ${y} Q-90 ${y - 10} -50 ${y} T30 ${y} T130 ${y} Q126 ${Math.max(y + 60, 100)} 0 ${Math.max(y + 70, 112)} Q-126 ${Math.max(y + 60, 100)} -130 ${y} Z" ${o(C.blue)}/><path d="M-100 ${y + 24} q14 -6 28 0 M40 ${y + 30} q14 -6 28 0" ${ln(3, C.white)}/>`;
const ship = (o, ln, C, x, y, s = 1, sail = C.cream, flag = C.red) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-70 0 L70 0 L54 30 L-58 30 Z" ${o(C.brown)}/><path d="M-70 0 L-80 -14 L-60 -10 Z" ${o(C.brown, 4)}/>
  ${[-30, 14].map((m, i) => `<path d="M${m} 0 L${m} ${-96 + i * 16}" ${ln(5)}/><path d="M${m - 26} ${-84 + i * 16} Q${m} ${-92 + i * 16} ${m + 26} ${-84 + i * 16} L${m + 22} ${-52 + i * 16} Q${m} ${-60 + i * 16} ${m - 22} ${-52 + i * 16} Z" ${o(sail, 4)}/><path d="M${m - 22} ${-44 + i * 16} Q${m} ${-52 + i * 16} ${m + 22} ${-44 + i * 16} L${m + 20} ${-14 + i * 6} Q${m} ${-20 + i * 6} ${m - 20} ${-14 + i * 6} Z" ${o(sail, 4)}/>`).join("")}
  <path d="M-30 -96 L-6 -90 L-30 -84 Z" ${o(flag, 3)}/><path d="M-56 10 L50 10" ${ln(3)}/></g>`;
const plane = (o, ln, C, x, y, s = 1, r = 0, body = C.grey) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-60 0 Q-60 -10 -40 -10 L50 -8 Q66 -4 66 0 Q66 4 50 8 L-40 10 Q-60 10 -60 0 Z" ${o(body, 4)}/><path d="M-6 -8 L10 -8 L-14 -58 L-26 -58 Z M-6 8 L10 8 L-14 58 L-26 58 Z" ${o(body, 4)}/><path d="M-54 -6 L-66 -28 L-56 -28 L-44 -8 Z" ${o(body, 3)}/></g>`;
const cloud = (o, x, y, r, C) => `<path d="M${x - r * 1.6} ${y + r * .6} a${r * .7} ${r * .7} 0 0 1 ${r * .6} ${-r * .8} a${r} ${r} 0 0 1 ${r * 1.8} 0 a${r * .7} ${r * .7} 0 0 1 ${r * .6} ${r * .8} Z" ${o(C.white, 4)}/>`;

export const D2 = {
  /* ---------- general knowledge ---------- */
  n_swanbaby: (o, ln, C) => `<path d="M-120 70 Q0 56 120 70" ${ln(4, C.sky)}/><path d="M-110 88 Q0 76 110 88" ${ln(4, C.sky)}/>
    <path d="M-80 60 Q-96 10 -40 14 L30 20 Q40 -40 20 -70 Q12 -96 38 -100 Q58 -100 60 -84 L76 -78 L58 -72 Q46 -60 60 -20 Q70 30 30 62 Z" ${o(C.white)}/>
    <path d="M-50 30 Q-10 6 24 34" ${ln(4)}/><circle cx="46" cy="-88" r="3.5" fill="#000"/>
    <path d="M58 64 Q52 40 74 38 Q86 24 98 34 L110 36 L98 42 Q100 62 84 66 Z" ${o(C.grey)}/><circle cx="94" cy="34" r="2.5" fill="#000"/>`,
  n_geese: (o, ln, C) => `<path d="M-124 78 Q0 60 124 78 L124 100 L-124 100 Z" ${o(C.green)}/>${[[-62, 30, 1], [10, 40, -1], [70, 18, 1]].map(([x, y, f]) => `<g transform="translate(${x} ${y}) scale(${f * .8} .8)">
    <path d="M-50 20 Q-60 -10 -20 -12 L10 -10 Q18 -50 6 -70 Q2 -88 22 -88 Q36 -88 38 -76 L54 -72 L38 -66 Q30 -56 36 -26 Q44 18 10 30 Z" ${o(C.grey)}/>
    <path d="M6 -70 Q4 -56 14 -46" ${ln(9, C.dark)}/><circle cx="28" cy="-78" r="3" fill="#000"/><path d="M-10 30 L-12 50 M8 30 L10 50" ${ln(5, C.orange)}/></g>`).join("")}`,
  n_rubyring: (o, ln, C) => `<path fill-rule="evenodd" d="${ring(0, 30, 62)} ${ring(0, 30, 48)}" ${o(C.gold)}/>
    <path d="M-30 -24 L30 -24 L44 -46 L22 -74 L-22 -74 L-44 -46 Z" ${o(C.red)}/><path d="M-44 -46 L44 -46 M-22 -74 L-12 -46 L0 -24 L12 -46 L22 -74" ${ln(3)}/>
    <path d="M-26 -24 L-20 -14 L20 -14 L26 -24" ${o(C.gold, 4)}/>${[[-84, -60, 10], [80, -30, 8], [70, 80, 7]].map(([x, y, k]) => `<path d="${twinkle(x, y, k)}" ${ln(4)}/>`).join("")}`,
  n_pinboard: (o, ln, C) => `<rect x="-104" y="-84" width="208" height="160" rx="6" ${o(C.brown)}/><rect x="-90" y="-70" width="180" height="132" ${o(C.cream)}/>
    ${[[-54, -36], [0, -36], [54, -36], [-54, 22], [54, 22]].map(([x, y]) => `<path d="M${x} ${y - 10} L${x} ${y + 10}" ${ln(3)}/><circle cx="${x}" cy="${y - 12}" r="5" ${o(C.red, 3)}/><rect x="${x - 18}" y="${y + 16}" width="36" height="8" ${o(C.white, 2)}/>`).join("")}
    <circle cx="0" cy="24" r="22" ${o(C.yellow)}/>${qm(C, 0, 42, 40)}`,
  n_geoset: (o, ln, C) => `<g transform="rotate(-14)"><rect x="-110" y="40" width="220" height="30" rx="3" ${o(C.yellow)}/>${Array.from({ length: 21 }, (_, i) => `<path d="M${-100 + i * 10} 40 L${-100 + i * 10} ${i % 5 ? 50 : 58}" ${ln(2)}/>`).join("")}</g>
    <path d="M-20 -100 L-60 20 M-20 -100 L24 16" ${ln(8, C.grey)}/><path d="M-20 -100 L-60 20 M-20 -100 L24 16" ${ln(3)}/><circle cx="-20" cy="-100" r="9" ${o(C.gold, 4)}/>
    <path d="M24 16 L30 34 L18 30 Z" ${o(C.dark, 3)}/><path d="M-60 20 L-58 30" ${ln(5)}/>
    <path d="M40 -80 L104 -30 L94 -20 L30 -70 Z" ${o(C.blue)}/><path d="M94 -20 L104 -30 L112 -8 Z" ${o(C.cream, 4)}/>`,
  n_romanclock: (o, ln, C) => `<circle r="96" ${o(C.cream)}/><circle r="84" ${ln(3)}/>${["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"].map((n, i) => { const a = i * Math.PI / 6; return T((Math.sin(a) * 66).toFixed(1), (-Math.cos(a) * 66 + 6).toFixed(1), 16, C.dark, n); }).join("")}
    <path d="M0 0 L0 -50 M0 0 L36 22" ${ln(7)}/><circle r="8" ${o(C.gold, 4)}/>`,
  n_tophat: (o, ln, C) => `<path d="M-66 74 L-50 10 L50 10 L66 74 Z" ${o(C.brown)}/><rect x="-80" y="0" width="160" height="16" rx="4" ${o(C.brown)}/>
    <rect x="-36" y="-110" width="72" height="92" rx="4" ${o(C.dark)}/><path d="M-56 -18 L56 -18" ${ln(10)}/><rect x="-36" y="-40" width="72" height="12" ${o(C.red, 3)}/>
    ${[-50, -30].map((y) => `<path d="M${-30} ${y + 76} L30 ${y + 76}" ${ln(3, C.cream)}/>`).join("")}<path d="M-30 52 L10 52" ${ln(3, C.cream)}/>`,
  n_clownface: (o, ln, C) => `${[-1, 1].map((s) => `<circle cx="${s * 74}" cy="-34" r="34" ${o(C.orange)}/><circle cx="${s * 92}" cy="-4" r="24" ${o(C.orange)}/>`).join("")}
    <ellipse cx="0" cy="0" rx="70" ry="84" ${o(C.white)}/><path d="M-30 -96 L0 -150 L30 -96 Z" ${o(C.blue)}/><circle cx="0" cy="-152" r="10" ${o(C.yellow, 4)}/>
    <path d="M-40 -30 l12 -14 l12 14 l-12 14 Z M16 -30 l12 -14 l12 14 l-12 14 Z" ${o(C.sky, 4)}/><circle cx="-28" cy="-30" r="4" fill="#000"/><circle cx="28" cy="-30" r="4" fill="#000"/>
    <circle cx="0" cy="4" r="16" ${o(C.red)}/><path d="M-44 30 Q0 78 44 30 Q0 54 -44 30 Z" ${o(C.red)}/>`,
  n_initials: (o, ln, C) => `${["Q", "A", "N", "T", "A", "S"].map((ch, i) => tile(o, C, -90 + i * 36, -30 + (i % 2) * 14, ch)).join("")}
    ${["S", "C", "U", "B", "A"].map((ch, i) => tile(o, C, -72 + i * 36, 50 - (i % 2) * 10, ch)).join("")}`,
  n_raftriver: (o, ln, C) => `<path d="M-130 0 Q-60 -14 0 0 T130 0 L130 110 L-130 110 Z" ${o(C.blue)}/>${[20, 50, 80].map((y) => `<path d="M-100 ${y} q20 -8 40 0 M20 ${y + 6} q20 -8 40 0" ${ln(3, C.white)}/>`).join("")}
    <g transform="rotate(-6)">${[-60, -36, -12, 12, 36, 60].map((x) => `<rect x="${x - 12}" y="-8" width="24" height="24" rx="8" ${o(C.brown, 4)}/>`).join("")}<path d="M-10 -8 L-10 -96" ${ln(6)}/><path d="M-10 -94 L50 -70 L-10 -44 Z" ${o(C.cream)}/></g>
    <path d="M60 -10 L104 -60" ${ln(5)}/><path d="M104 -60 L112 -84" ${ln(3)}/>`,
  n_wandbook: (o, ln, C) => `<path d="M-100 40 Q-50 20 0 40 Q50 20 100 40 L100 88 Q50 68 0 88 Q-50 68 -100 88 Z" ${o(C.cream)}/><path d="M0 40 L0 88" ${ln(4)}/>
    ${[52, 62, 72].map((y) => `<path d="M-84 ${y - 6} Q-50 ${y - 18} -14 ${y - 4} M14 ${y - 4} Q50 ${y - 18} 84 ${y - 6}" ${ln(2.5)}/>`).join("")}
    <path d="M-60 20 L70 -80" ${ln(12, C.brown)}/><path d="M-60 20 L70 -80" ${ln(3)}/><path d="M50 -64 L70 -80" ${ln(12, C.dark)}/>
    <path d="M84 -100 l6 14 l14 6 l-14 6 l-6 14 l-6 -14 l-14 -6 l14 -6 Z" ${o(C.yellow, 3)}/><path d="${twinkle(-40, -60, 10)} ${twinkle(30, -10, 7)}" ${ln(4)}/>`,
  n_perthhouse: (o, ln, C) => `${[[-70, -88, 30], [60, -96, 24]].map(([x, y, r]) => `<path d="M${x - r * 1.6} ${y + r * .6} a${r * .7} ${r * .7} 0 0 1 ${r * .6} ${-r * .8} a${r} ${r} 0 0 1 ${r * 1.8} 0 a${r * .7} ${r * .7} 0 0 1 ${r * .6} ${r * .8} Z" ${o(C.white, 4)}/>`).join("")}
    <path d="M-100 -20 L0 -70 L100 -20 Z" ${o(C.red)}/><rect x="-90" y="-20" width="180" height="104" ${o(C.cream)}/>
    <path d="M-100 20 L100 20" ${ln(4)}/>${[-70, -36, 36, 70].map((x) => `<rect x="${x - 10}" y="-8" width="20" height="22" ${o(C.sky, 3)}/><path d="M${x} 20 L${x} 84" ${ln(3)}/>`).join("")}
    <rect x="-14" y="34" width="28" height="50" ${o(C.green, 4)}/><rect x="40" y="-96" width="16" height="34" ${o(C.brown, 4)}/>`,
  n_pudding: (o, ln, C) => `<ellipse cx="0" cy="74" rx="110" ry="20" ${o(C.white)}/><path d="M-80 66 Q-92 -50 0 -54 Q92 -50 80 66 Z" ${o(C.brown)}/>
    <path d="M-62 -26 Q-30 -10 0 -30 Q30 -10 62 -28 Q40 -70 0 -66 Q-40 -70 -62 -26 Z" ${o(C.cream)}/><path d="M-6 -66 L-10 -84 M6 -66 L12 -84" ${ln(4)}/>${leaf(o, C, -14, -84, -150, .8)}${leaf(o, C, 10, -84, -30, .8)}
    <circle cx="-26" cy="10" r="5" fill="#000"/><circle cx="26" cy="10" r="5" fill="#000"/><path d="M-36 -2 L-16 4 M36 -2 L16 4" ${ln(4)}/><path d="M-20 38 Q0 26 20 38" ${ln(5)}/>
    <path d="M-80 30 L-110 10 M80 30 L110 10" ${ln(5)}/>`,
  n_sunburnt: (o, ln, C) => oval("sunburnt", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.orange}"/><circle cx="0" cy="-10" r="44" ${o(C.yellow)}/>
    <path d="M-140 20 Q-80 0 -30 18 Q30 -6 80 16 Q110 8 140 14 L140 120 L-140 120 Z" ${o(C.red)}/><path d="M-140 60 Q-40 44 40 64 Q100 56 140 60 L140 120 L-140 120 Z" ${o(C.brown)}/>
    <path d="M70 60 L72 14 M72 30 L56 16 M72 24 L88 10" ${ln(5)}/><ellipse cx="60" cy="12" rx="18" ry="8" ${o(C.green, 4)}/><ellipse cx="88" cy="6" rx="16" ry="7" ${o(C.green, 4)}/>`),
  n_horseridge: (o, ln, C) => `<path d="M-124 90 L-124 10 L-40 -40 L40 30 L124 80 L124 90 Z" ${o(C.grey)}/><path d="M-124 10 L-40 -40 L-10 -14" ${ln(4, C.white)}/>
    <g transform="translate(-30 -26) rotate(24)"><path d="M-40 -6 Q-10 -24 30 -10 L50 -40 Q60 -50 72 -44 L76 -30 L60 -24 L52 -6 Q50 14 34 18 L20 18 L-30 16 Q-46 10 -40 -6 Z" ${o(C.brown)}/>
    <path d="M-30 14 L-50 40 M-20 16 L-10 44 M24 18 L10 46 M34 16 L54 36" ${ln(6)}/><path d="M-40 -4 Q-60 0 -70 20" ${ln(6)}/><path d="M50 -38 Q40 -30 44 -14" ${ln(4, C.dark)}/>
    <path d="M-8 -20 L-4 -40 L10 -40 L12 -16" ${o(C.cream, 4)}/><circle cx="2" cy="-48" r="8" ${o(C.cream, 4)}/><path d="M-10 -54 L14 -54 L4 -62 Z" ${o(C.brown, 3)}/></g>`,
  n_bridgesky: (o, ln, C) => oval("bridgesky", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.orange}"/>${[-80, -50, -20].map((y, i) => `<path d="M-140 ${y} Q-60 ${y - 26} 0 ${y + 6} T140 ${y - 10}" fill="none" stroke="${[C.red, C.yellow, C.red][i]}" stroke-width="14" stroke-linecap="round"/>`).join("")}
    <path d="M-140 10 Q0 -10 140 20 L140 120 L-140 120 Z" fill="${C.blue}"/><path d="M-140 120 L120 -20" ${ln(18, C.brown)}/><path d="M-140 96 L110 -30" ${ln(4)}/>${[-100, -60, -20, 20, 60].map((x) => `<path d="M${x} ${-((x + 140) * .54) + 96} l0 16" ${ln(4)}/>`).join("")}`),
  n_shellsea: (o, ln, C) => `<path d="M-124 50 Q-90 34 -60 50 T0 50 T60 50 T124 50 L124 100 L-124 100 Z" ${o(C.sky)}/>
    <path d="M-70 40 Q-90 -40 0 -76 Q90 -40 70 40 Q0 54 -70 40 Z" ${o(C.pink)}/>${[-56, -34, -12, 12, 34, 56].map((x) => `<path d="M${x * .2} 40 Q${x * .9} -10 ${x * .9} -40" ${ln(3)}/>`).join("")}
    <path d="M-20 40 L-24 60 L24 60 L20 40" ${o(C.pink, 4)}/>${[-90, 90].map((x) => `<path d="M${x} -50 q10 -14 0 -28" ${ln(4, C.cream)}/>`).join("")}`,
  n_meltclock: (o, ln, C) => `<path d="M-120 40 L80 40 L80 64 L-120 64 Z" ${o(C.brown)}/><path d="M-20 40 L-20 -40 M-20 -40 L20 -80 M-20 -10 L-60 -50" ${ln(7)}/>
    <path d="M-100 -30 Q-104 -90 -40 -92 Q20 -90 22 -40 Q30 0 50 30 Q70 60 60 100 Q40 84 36 50 Q20 20 -20 20 Q-96 24 -100 -30 Z" ${o(C.gold)}/>
    <path d="M-86 -28 Q-88 -78 -40 -78 Q6 -76 8 -38 Q14 -2 34 26 Q50 50 52 78 Q38 50 26 30 Q10 8 -24 8 Q-84 12 -86 -28 Z" ${o(C.cream, 4)}/>
    ${[[-40, -70], [0, -40], [-40, 0], [-80, -34], [30, 30]].map(([x, y]) => `<path d="M${x} ${y} l0 7" ${ln(4)}/>`).join("")}<path d="M-40 -34 L-40 -60 M-40 -34 L-16 -26" ${ln(5)}/><circle cx="-40" cy="-34" r="5" ${o(C.dark, 3)}/>`,
  n_pearl: (o, ln, C) => `<path d="M-120 -40 Q-60 -120 40 -110 Q120 -90 110 -10 Q60 -60 -20 -50 Q-80 -40 -120 -40 Z" ${o(C.blue)}/><path d="M110 -10 Q130 60 90 110 Q90 40 60 0 Z" ${o(C.yellow)}/>
    <path d="M-20 -50 Q-40 0 -10 40" ${ln(6)}/><path d="M-6 -28 Q8 -30 10 -14 Q10 0 0 4" ${ln(5, C.gold)}/><path d="M0 4 L0 24" ${ln(4, C.gold)}/>
    <circle cx="0" cy="54" r="30" ${o(C.white)}/><path d="M-14 42 a16 16 0 0 1 14 -10" ${ln(5, C.sky)}/><path d="${twinkle(-60, 40, 10)} ${twinkle(50, 70, 7)}" ${ln(4)}/>`,
  n_tajcoin: (o, ln, C) => `<path d="M-90 80 L-90 20 L-50 20 L-50 -10 Q-50 -50 0 -70 Q50 -50 50 -10 L50 20 L90 20 L90 80 Z" ${o(C.white)}/><path d="M0 -70 L0 -92" ${ln(4)}/>
    ${[-1, 1].map((s) => `<path d="M${s * 104} 80 L${s * 104} -40" ${ln(8)}/><circle cx="${s * 104}" cy="-46" r="8" ${o(C.white, 4)}/>`).join("")}
    <path d="M-16 80 L-16 40 Q0 20 16 40 L16 80" ${o(C.dark, 4)}/>${coin(o, ln, C, 60, 70, 30, "?")}`,
  n_tuktuk: (o, ln, C) => `<path d="M-90 40 L-90 -40 Q-90 -64 -60 -66 L40 -66 Q70 -64 70 -30 L96 10 L96 40 Z" ${o(C.yellow)}/><path d="M-90 -66 L70 -66 L70 -84 L-90 -84 Z" ${o(C.green)}/>
    <path d="M-70 -46 L-10 -46 L-10 0 L-70 0 Z M8 -46 L52 -46 L74 0 L8 0 Z" ${o(C.sky, 4)}/>${[-60, 60].map((x) => `<circle cx="${x}" cy="50" r="22" ${o(C.dark)}/><circle cx="${x}" cy="50" r="8" ${o(C.grey, 3)}/>`).join("")}
    ${coin(o, ln, C, -96, -96, 22, "?")}`,
  n_alpcoin: (o, ln, C) => `<path d="M-124 80 L-60 -40 L-30 0 L20 -90 L90 30 L124 80 Z" ${o(C.grey)}/><path d="M-60 -40 L-44 -16 L-54 -12 M20 -90 L42 -50 L26 -54 L10 -46 L2 -58 Z" ${o(C.white, 4)}/>
    <path d="M-124 80 L124 80" ${ln(6)}/>${coin(o, ln, C, 70, 40, 36, "?")}<path d="M-30 60 l10 -18 l10 18 Z M-10 66 l12 -22 l12 22 Z" ${o(C.green, 3)}/>`,
  n_timestable: (o, ln, C) => `<rect x="-114" y="-80" width="228" height="150" rx="6" ${o(C.brown)}/><rect x="-100" y="-66" width="200" height="122" ${o(C.green)}/>
    ${T(-20, 10, 50, C.white, "7 × 8 =")}${T(76, 12, 50, C.yellow, "?")}<rect x="40" y="64" width="40" height="10" rx="3" ${o(C.white, 3)}/>`,
  n_primes: (o, ln, C) => `<path d="M-120 20 L120 20" ${ln(6)}/><path d="M120 20 L104 10 M120 20 L104 30" ${ln(6)}/>
    ${[["2", -100], ["3", -56], ["5", -12], ["7", 32]].map(([n, x]) => `<circle cx="${x}" cy="-24" r="20" ${o(C.cream, 4)}/>${T(x, -14, 26, C.dark, n)}<path d="M${x} 10 L${x} 30" ${ln(4)}/>`).join("")}
    <circle cx="80" cy="-24" r="22" ${o(C.yellow, 4)}/>${qm(C, 80, -12, 30)}<path d="M80 10 L80 30" ${ln(4)}/>`,
  n_protractor: (o, ln, C) => `<path d="M-100 70 L100 70 L-20 -80 Z" ${o(C.sky)}/>${[["M-80 70 A20 20 0 0 0 -84 54", -64, 56], ["M88 70 A24 24 0 0 0 76 52", 62, 58], ["M-26 -58 A22 22 0 0 0 -8 -58", -16, -32]].map(([d, x, y]) => `<path d="${d}" ${ln(4, C.red)}/>${T(x, y, 18, C.red, "?")}`).join("")}
    <path d="M-60 100 A60 60 0 0 1 60 100 Z" ${o(C.yellow, 4)} transform="translate(0 -6)" opacity=".85"/>${[-50, -25, 0, 25, 50].map((a) => `<path d="M${(Math.sin(a * Math.PI / 180) * 48).toFixed(1)} ${(94 - Math.cos(a * Math.PI / 180) * 48).toFixed(1)} L${(Math.sin(a * Math.PI / 180) * 56).toFixed(1)} ${(94 - Math.cos(a * Math.PI / 180) * 56).toFixed(1)}" ${ln(2)}/>`).join("")}`,
  n_piepi: (o, ln, C) => `<ellipse cx="0" cy="34" rx="104" ry="40" ${o(C.grey)}/><path d="M-92 20 L-80 60 Q0 86 80 60 L92 20" ${o(C.brown)}/>
    <ellipse cx="0" cy="18" rx="92" ry="34" ${o(C.orange)}/>${T(0, 32, 48, C.brown, "π")}<path d="M-70 10 q8 -6 16 0 M54 8 q8 -6 16 0" ${ln(3)}/>
    <path d="M-20 -30 q-10 -20 0 -40 M10 -26 q-10 -20 0 -44" ${ln(4, C.grey)}/>`,
  n_jug: (o, ln, C) => `<path d="M-60 -80 L60 -80 L54 80 L-54 80 Z" ${o(C.white)}/><path d="M-57 -10 L57 -10 L54 80 L-54 80 Z" ${o(C.sky, 4)}/>
    <path d="M60 -60 Q100 -56 96 0 Q94 40 56 46" ${ln(10)}/><path d="M-60 -80 L-76 -96" ${ln(6)}/>${[-60, -40, -20, 0, 20, 40, 60].map((y, i) => `<path d="M-50 ${y} L${i % 2 ? -36 : -24} ${y}" ${ln(3)}/>`).join("")}${T(10, 40, 30, C.blue, "?")}`,
  n_pavlova: (o, ln, C) => `<ellipse cx="0" cy="70" rx="112" ry="22" ${o(C.white)}/><path d="M-84 64 Q-96 0 -70 -20 L70 -20 Q96 0 84 64 Z" ${o(C.cream)}/>
    <path d="M-76 -20 Q-60 -44 -30 -36 Q0 -54 30 -36 Q60 -46 76 -20 Z" ${o(C.white)}/>${[[-40, -44, C.red], [-10, -54, C.green], [22, -50, C.yellow], [50, -40, C.purple], [6, -36, C.red]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="12" ${o(c, 4)}/>`).join("")}
    ${[-60, -20, 20, 60].map((x) => `<path d="M${x} -6 Q${x + 6} 24 ${x} 56" ${ln(3)}/>`).join("")}`,
  n_lamington: (o, ln, C) => `<path d="M-110 50 Q-110 90 -40 90 L40 90 Q110 90 110 50 Z" ${o(C.brown)}/><path d="M-110 50 L110 50" ${ln(6)}/><ellipse cx="0" cy="50" rx="110" ry="14" ${o(C.dark)}/>
    <g transform="translate(-10 -40) rotate(-10)"><rect x="-38" y="-38" width="76" height="76" ${o(C.yellow)}/><path d="M-38 0 L38 0 L38 38 L-38 38 Z" ${o(C.dark)}/><path d="M-30 -20 L30 -20" ${ln(3)}/></g>
    <path d="M40 -90 L80 -30" ${ln(8, C.grey)}/><path d="M74 -36 L86 -24 L80 -14 L66 -28 Z" ${o(C.grey, 4)}/>`,
  n_noodlebowl: (o, ln, C) => `${bowl(o, ln, C, C.red, 0, 0, 100)}<ellipse cx="0" cy="0" rx="100" ry="20" ${o(C.cream)}/>
    ${[-60, -30, 0, 30].map((x) => `<path d="M${x} 6 Q${x + 10} -40 ${x + 30} -10" ${ln(4)}/>`).join("")}${leaf(o, C, 40, -6, -30)}${leaf(o, C, -70, -4, 200)}<ellipse cx="-20" cy="2" rx="16" ry="6" ${o(C.brown, 3)}/>
    <path d="M30 -110 L-20 10 M50 -110 L0 10" ${ln(8, C.brown)}/>${[-40, 0, 40].map((x) => `<path d="M${x} -30 q-8 -16 0 -32" ${ln(3, C.grey)}/>`).join("")}`,
  n_cloche: (o, ln, C) => `<ellipse cx="0" cy="64" rx="114" ry="20" ${o(C.white)}/><path d="M-90 60 Q-90 -60 0 -64 Q90 -60 90 60 Z" ${o(C.grey)}/><circle cx="0" cy="-70" r="12" ${o(C.grey, 4)}/>
    <path d="M-60 0 Q-56 -36 -20 -46" ${ln(5, C.white)}/>${qm(C, 4, 38, 60)}
    <g transform="translate(96 -50) rotate(30)"><path d="M0 0 L0 80" ${ln(6)}/><path d="M-12 0 L-12 -30 M-4 0 L-4 -30 M4 0 L4 -30 M12 0 L12 -30 M-12 0 Q0 12 12 0" ${ln(4)}/></g>`,
  n_dipbowl: (o, ln, C) => `${bowl(o, ln, C, C.blue, 0, 0, 86)}<ellipse cx="0" cy="0" rx="86" ry="20" ${o(C.white)}/><path d="M-30 -2 q10 -8 20 0 q10 8 20 0" ${ln(3)}/>${leaf(o, C, 10, -6, -20, .7)}
    ${[[-110, -20, -30], [100, -30, 30]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-14 -40 L14 -40 L22 30 L-22 30 Z" ${o(C.cream, 4)}/></g>`).join("")}
    <path d="M60 -60 Q40 -70 44 -90 Q60 -110 76 -96 Q84 -74 60 -60 Z" ${o(C.white, 4)}/><path d="M60 -60 Q56 -76 60 -100 M60 -60 Q70 -76 72 -96" ${ln(2.5)}/>`,
  n_pizzaslice: (o, ln, C) => `<path d="M0 100 L-90 -60 Q0 -100 90 -60 Z" ${o(C.yellow)}/><path d="M-90 -60 Q0 -100 90 -60 L82 -46 Q0 -84 -82 -46 Z" ${o(C.brown)}/>
    ${[[-30, -40], [24, -30], [0, 10], [-10, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" ${o(C.red, 4)}/>`).join("")}${[[0, -48], [-30, 0], [30, 20]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="10" ${o(C.white, 3)}/>`).join("")}
    ${leaf(o, C, 10, -20, 30, .8)}${leaf(o, C, -24, 28, -40, .8)}<path d="M-26 66 Q-40 90 -30 110 M20 70 Q24 96 16 112" ${ln(4, C.yellow)}/>`,
  n_fruitdry: (o, ln, C) => `${bowl(o, ln, C, C.cream, 0, 10, 100)}${[[-50, -4], [-14, -14], [24, -8], [56, 0], [6, 4], [-30, 6]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="22" ry="16" ${o(C.purple, 4)}/><path d="M${x - 10} ${y - 4} q6 6 14 2 M${x - 4} ${y + 6} q6 -4 12 0" ${ln(2.5)}/>`).join("")}
    <path d="M-80 -70 l0 -16 M-88 -78 l16 0" ${ln(4)}/>${qm(C, 70, -40, 50)}`,
  n_toastjar: (o, ln, C) => `<g transform="translate(-40 10) rotate(-8)"><path d="M-60 70 L-60 -20 Q-74 -64 -30 -70 Q0 -84 30 -70 Q74 -64 60 -20 L60 70 Z" ${o(C.yellow)}/><path d="M-46 60 L-46 -14 Q-56 -50 -24 -54 Q0 -66 24 -54 Q56 -50 46 -14 L46 60 Z" ${o(C.dark)}/></g>
    <rect x="50" y="-30" width="64" height="90" rx="10" ${o(C.dark)}/><rect x="46" y="-46" width="72" height="20" rx="4" ${o(C.yellow, 4)}/><rect x="56" y="0" width="52" height="34" rx="3" ${o(C.yellow, 4)}/>${T(82, 26, 26, C.red, "?")}`,
  n_vasebud: (o, ln, C) => `<path d="M-40 90 Q-70 40 -40 0 L-30 -16 L30 -16 L40 0 Q70 40 40 90 Z" ${o(C.blue)}/><path d="M-36 -16 L36 -16" ${ln(6)}/>
    <path d="M0 -16 L0 -76 M0 -40 Q-30 -50 -40 -70 M0 -50 Q30 -60 40 -80" ${ln(5, C.green)}/>${leaf(o, C, -40, -70, 210)}${leaf(o, C, 40, -80, -30)}
    <circle cx="0" cy="-92" r="26" ${o(C.cream)}/>${qm(C, 0, -78, 40)}`,
  n_planebox: (o, ln, C) => `<g transform="translate(-10 -50) rotate(-10)"><path d="M-100 0 Q-100 -16 -80 -16 L80 -16 Q110 -12 112 0 Q110 12 80 14 L-80 14 Q-100 14 -100 0 Z" ${o(C.white)}/>
    <path d="M-20 0 L20 0 L-10 54 L-30 54 Z M-20 0 L20 0 L-10 -54 L-30 -54 Z" ${o(C.grey)}/><path d="M-90 -14 L-104 -46 L-80 -46 L-66 -14 Z" ${o(C.red)}/>${[30, 46, 62, 78].map((x) => `<circle cx="${x}" cy="-4" r="4" ${o(C.sky, 2)}/>`).join("")}</g>
    <rect x="-20" y="34" width="70" height="54" rx="4" ${o(C.grey)}/><path d="M-20 48 L50 48" ${ln(3)}/>${qm(C, 15, 82, 34)}`,
  n_cardfan: (o, ln, C) => `${[-36, -18, 0, 18, 36].map((r) => `<g transform="translate(0 60) rotate(${r}) translate(0 -70)"><rect x="-38" y="-56" width="76" height="110" rx="8" ${o(C.red)}/><rect x="-30" y="-48" width="60" height="94" rx="4" fill="none" stroke="${C.white}" stroke-width="2.5"/><path d="M-30 -48 L30 46 M30 -48 L-30 46" ${ln(1.5, C.white)}/></g>`).join("")}`,
  n_pokerhand: (o, ln, C) => `${[-12, 12].map((r, i) => `<g transform="translate(${-30 + i * 30} -10) rotate(${r})"><rect x="-40" y="-60" width="80" height="116" rx="8" ${o(C.blue)}/><rect x="-32" y="-52" width="64" height="100" rx="4" fill="none" stroke="${C.white}" stroke-width="2.5"/>${T(0, 14, 40, C.white, "?")}</g>`).join("")}
    ${[[-80, 80], [-50, 70], [60, 84], [90, 72]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="26" ry="10" ${o([C.red, C.green, C.dark, C.red][i], 4)}/><ellipse cx="${x}" cy="${y - 8}" rx="26" ry="10" ${o([C.red, C.green, C.dark, C.red][i], 4)}/>`).join("")}`,
  n_tilerack: (o, ln, C) => `<path d="M-116 40 L116 40 L106 70 L-106 70 Z" ${o(C.brown)}/>${["?", "?", "?"].map((ch, i) => tile(o, C, -86 + i * 40, 18, ch)).join("")}
    <path d="M10 -6 Q0 -80 50 -90 Q100 -84 96 -30 Q90 10 56 22 Q20 20 10 -6 Z" ${o(C.green)}/><path d="M24 -70 Q50 -60 80 -74" ${ln(5, C.yellow)}/>${tile(o, C, 54, -30, "?")}`,
  n_gridboard: (o, ln, C) => `<g transform="rotate(-8)"><rect x="-110" y="-90" width="220" height="180" rx="6" ${o(C.green)}/>${Array.from({ length: 9 }, (_, i) => `<path d="M${-110 + i * 27.5} -90 L${-110 + i * 27.5} 90" ${ln(2)}/>`).join("")}${Array.from({ length: 6 }, (_, i) => `<path d="M-110 ${-90 + i * 36} L110 ${-90 + i * 36}" ${ln(2)}/>`).join("")}
    <rect x="-27.5" y="-18" width="27.5" height="36" ${o(C.pink, 2)}/><path d="${star(-13.7, 0, 13)}" ${o(C.dark, 2)}/><rect x="55" y="-90" width="27.5" height="36" ${o(C.red, 2)}/><rect x="-82.5" y="54" width="27.5" height="36" ${o(C.sky, 2)}/>
    ${tile(o, C, 41, 0, "?")}</g>`,
  n_dominoes: (o, ln, C) => `${[[-80, 0], [-40, 18], [0, 36], [40, 54]].map(([x, r], i) => `<g transform="translate(${x} 30) rotate(${r})"><rect x="-20" y="-80" width="40" height="80" rx="6" ${o(C.cream)}/><path d="M-14 -40 L14 -40" ${ln(3)}/>${[[0, -60], [-8, -20], [8, -12]].slice(0, (i % 3) + 1).map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4" fill="#000"/>`).join("")}</g>`).join("")}
    <rect x="70" y="40" width="80" height="40" rx="6" ${o(C.cream)}/><path d="M110 40 L110 80" ${ln(3)}/><path d="M-120 82 L124 82" ${ln(5)}/>`,
  n_magnifier: (o, ln, C) => `<rect x="-110" y="-80" width="180" height="150" ${o(C.cream)}/>${["M-110 -10 L-30 -10 L-30 70", "M-30 -80 L-30 -36", "M10 -80 L10 20 L70 20", "M-30 20 L10 20"].map((d) => `<path d="${d}" ${ln(4)}/>`).join("")}
    ${[[-74, -52, C.red], [-60, 30, C.blue], [40, -40, C.green], [40, 50, C.yellow]].map(([x, y, c]) => `<rect x="${x - 10}" y="${y - 6}" width="20" height="12" ${o(c, 3)}/>`).join("")}
    <circle cx="30" cy="0" r="46" ${o(C.sky)}/><circle cx="30" cy="0" r="46" ${ln(8)}/><path d="M62 34 L110 84" ${ln(16, C.brown)}/><path d="M62 34 L110 84" ${ln(3)}/>${qm(C, 30, 20, 50)}`,
  n_chesspath: (o, ln, C) => `<g transform="rotate(-6)">${Array.from({ length: 25 }, (_, i) => `<rect x="${-100 + (i % 5) * 40}" y="${-100 + Math.floor(i / 5) * 40}" width="40" height="40" fill="${(i % 5 + Math.floor(i / 5)) % 2 ? C.brown : C.cream}"/>`).join("")}<rect x="-100" y="-100" width="200" height="200" ${ln(6)}/>
    <path d="M-16 34 Q-20 -20 0 -40 Q20 -20 16 34 Z" ${o(C.white)}/><rect x="-24" y="30" width="48" height="12" rx="4" ${o(C.white, 4)}/><circle cx="0" cy="-48" r="9" ${o(C.white, 4)}/>${T(0, 10, 30, C.dark, "?")}</g>`,
  n_duckpond: (o, ln, C) => `<ellipse cx="0" cy="54" rx="124" ry="36" ${o(C.blue)}/><path d="M-90 54 q14 -6 28 0 M50 64 q14 -6 28 0" ${ln(3, C.white)}/>
    <path d="M-70 40 Q-80 -10 -20 -6 L30 -4 Q20 -40 40 -60 Q60 -78 80 -60 Q88 -50 84 -40 L108 -36 L84 -28 Q76 -10 70 10 Q60 44 0 46 Z" ${o(C.brown)}/>
    <path d="M40 -60 Q60 -78 80 -60 Q88 -50 84 -40 Q60 -20 40 -40 Z" ${o(C.green)}/><path d="M38 -34 Q60 -24 80 -36" ${ln(6, C.white)}/><circle cx="66" cy="-54" r="4" fill="#000"/>
    <path d="M84 -40 L108 -36 L84 -28 Z" ${o(C.yellow, 4)}/><path d="M-40 14 Q-10 0 20 16" ${ln(4)}/><path d="M-70 30 L-90 6 L-74 4 Z" ${o(C.dark, 4)}/>`,
  n_foxden: (o, ln, C) => `<path d="M-124 90 Q-120 0 0 -20 Q120 0 124 90 Z" ${o(C.green)}/><path d="M-60 90 Q-60 20 0 16 Q60 20 60 90 Z" ${o(C.dark)}/>
    <g transform="translate(0 40)"><path d="M-40 -40 L-50 -84 L-14 -54 Z M40 -40 L50 -84 L14 -54 Z" ${o(C.orange)}/><path d="M-44 -50 Q0 -70 44 -50 L20 10 Q0 22 -20 10 Z" ${o(C.orange)}/>
    <path d="M-30 -14 L0 18 L30 -14 Q0 -2 -30 -14 Z" ${o(C.white, 4)}/><circle cx="0" cy="16" r="6" fill="#000"/><path d="M-26 -36 l12 6 M26 -36 l-12 6" ${ln(5)}/></g>`,
  n_goatkid: (o, ln, C) => `<path d="M-124 90 Q0 70 124 90" ${ln(5, C.green)}/><ellipse cx="-10" cy="10" rx="64" ry="36" ${o(C.white)}/>${[-50, -26, 16, 40].map((x) => `<path d="M${x} 40 L${x} 86" ${ln(8)}/>`).join("")}
    <path d="M40 -10 Q54 -60 76 -66 Q100 -64 98 -40 L84 -20 Q70 0 50 10 Z" ${o(C.white)}/><path d="M70 -64 Q60 -84 70 -94 M80 -64 Q84 -84 96 -88" ${ln(5)}/><path d="M60 -50 L34 -56 L50 -40 Z" ${o(C.white, 4)}/>
    <circle cx="82" cy="-46" r="4" fill="#000"/><path d="M90 -20 L90 -6" ${ln(4)}/><path d="M-74 0 L-90 -14" ${ln(6)}/>`,
  n_usbplug: (o, ln, C) => `<g transform="rotate(-30)"><rect x="-28" y="-20" width="56" height="120" rx="10" ${o(C.dark)}/><rect x="-24" y="-80" width="48" height="64" ${o(C.grey)}/><rect x="-12" y="-66" width="10" height="10" fill="#000"/><rect x="4" y="-66" width="10" height="10" fill="#000"/>
    <path d="M0 30 L0 80 M0 46 L-14 34 M0 56 L14 44" ${ln(4, C.white)}/><circle cx="0" cy="26" r="5" fill="${C.white}"/></g><path d="M-100 80 Q-70 50 -40 70" ${ln(6)}/><path d="${twinkle(70, -60, 12)}" ${ln(4)}/>`,
  n_oldpc: (o, ln, C) => `<rect x="-90" y="-90" width="150" height="120" rx="10" ${o(C.cream)}/><rect x="-74" y="-74" width="118" height="84" rx="6" ${o(C.dark)}/><path d="M-60 -50 L-30 -50 M-60 -34 L-10 -34 M-60 -18 L-44 -18" ${ln(4, C.green)}/>
    <rect x="-100" y="40" width="170" height="40" rx="6" ${o(C.cream)}/><path d="M-80 52 L50 52 M-80 66 L50 66" ${ln(3)}/><rect x="76" y="-30" width="44" height="44" rx="3" ${o(C.blue)}/><rect x="86" y="-30" width="24" height="14" ${o(C.grey, 3)}/>`,
  n_phonebox: (o, ln, C) => `<rect x="-50" y="-100" width="100" height="196" rx="18" ${o(C.dark)}/><rect x="-40" y="-82" width="80" height="160" rx="6" ${o(C.sky)}/>
    ${Array.from({ length: 12 }, (_, i) => `<rect x="${-32 + (i % 3) * 24}" y="${-72 + Math.floor(i / 3) * 26}" width="16" height="16" rx="4" ${o([C.red, C.yellow, C.green, C.purple][i % 4], 2.5)}/>`).join("")}<rect x="-14" y="-94" width="28" height="6" rx="3" fill="#000"/>
    <circle cx="0" cy="54" r="18" ${o(C.white, 3)}/>${T(0, 62, 22, C.dark, "?")}`,
  n_docpage: (o, ln, C) => `<path d="M-70 -100 L40 -100 L80 -60 L80 100 L-70 100 Z" ${o(C.white)}/><path d="M40 -100 L40 -60 L80 -60" ${o(C.grey, 4)}/>${[-60, -40, -20, 0, 20, 40, 60].map((y, i) => `<path d="M-50 ${y} L${i % 3 ? 60 : 30} ${y}" ${ln(4)}/>`).join("")}
    <rect x="-90" y="54" width="70" height="34" rx="4" ${o(C.red)}/>${T(-55, 80, 24, C.white, "???")}`,
  n_keyboard: (o, ln, C) => `<g transform="rotate(-6)"><rect x="-120" y="-50" width="240" height="110" rx="10" ${o(C.grey)}/>${[0, 1, 2].map((r) => Array.from({ length: 9 - r }, (_, i) => `<rect x="${-106 + r * 10 + i * 24}" y="${-38 + r * 28}" width="20" height="22" rx="4" ${o(r ? C.white : C.yellow, 3)}/>`).join("")).join("")}<rect x="-60" y="44" width="120" height="10" rx="4" ${o(C.white, 3)}/></g>`,
  n_hammerbolt: (o, ln, C) => `<path d="M-60 -110 L-10 -30 L-40 -30 L20 60 L0 -10 L30 -10 L-10 -110 Z" ${o(C.yellow)}/>
    <g transform="translate(40 10) rotate(30)"><rect x="-10" y="-10" width="20" height="100" rx="4" ${o(C.brown)}/><rect x="-46" y="-50" width="92" height="44" rx="6" ${o(C.grey)}/><path d="M-30 -38 L30 -38" ${ln(3)}/></g>`,
  n_weekscope: (o, ln, C) => `${cal(o, C, "SAT", `${qm(C, 0, 44, 70)}`, -40, 10, -6)}<g transform="translate(70 0) rotate(-40)"><rect x="-14" y="-70" width="28" height="100" rx="6" ${o(C.gold)}/><rect x="-18" y="-80" width="36" height="20" rx="4" ${o(C.gold, 4)}/></g>
    <path d="M60 30 L40 100 M60 30 L80 100 M60 30 L60 100" ${ln(5)}/><path d="${twinkle(100, -90, 8)} ${twinkle(30, -110, 6)}" ${ln(4)}/>`,
  n_gemcal: (o, ln, C) => `${cal(o, C, "APR", ``, -30, 10, -4)}<path d="M20 -6 L64 -6 L90 22 L42 86 L-6 22 Z" ${o(C.white)}/><path d="M-6 22 L90 22 M20 -6 L30 22 L42 86 L54 22 L64 -6" ${ln(3)}/>${qm(C, 42, 64, 30)}`,
  n_flagcal: (o, ln, C) => `${cal(o, C, "26", `${qm(C, 0, 44, 76)}`, 0, 14, 4)}${[[-96, -70, C.yellow], [96, -60, C.pink], [-90, 60, C.sky]].map(([x, y, c]) => Array.from({ length: 8 }, (_, i) => `<path d="M${x} ${y} l${(Math.cos(i * Math.PI / 4) * 18).toFixed(1)} ${(Math.sin(i * Math.PI / 4) * 18).toFixed(1)}" ${ln(4, c)}/>`).join("")).join("")}`,
  n_giftbox: (o, ln, C) => `<rect x="-80" y="-20" width="160" height="110" rx="4" ${o(C.blue)}/><rect x="-90" y="-46" width="180" height="32" rx="4" ${o(C.blue)}/><rect x="-14" y="-46" width="28" height="136" ${o(C.gold, 4)}/>
    <path d="M0 -46 Q-60 -110 -50 -60 Q-44 -46 0 -46 Q60 -110 50 -60 Q44 -46 0 -46 Z" ${o(C.gold)}/><path d="M60 -40 L100 -84" ${ln(3)}/><rect x="84" y="-110" width="34" height="30" rx="4" ${o(C.cream, 4)}/>${T(101, -88, 18, C.dark, "10")}`,
  n_brickwall: (o, ln, C) => `<rect x="-110" y="-10" width="220" height="100" ${o(C.red)}/>${[10, 30, 50, 70].map((y) => `<path d="M-110 ${y} L110 ${y}" ${ln(3)}/>`).join("")}${Array.from({ length: 20 }, (_, i) => { const r = Math.floor(i / 4), c = i % 4; return `<path d="M${-80 + c * 56 + (r % 2) * 28} ${-10 + r * 20} l0 20" ${ln(3)}/>`; }).join("")}
    <path d="M-20 -10 L-10 10 L-24 30 L-12 50" ${ln(4)}/>${[[40, 100], [70, 104], [100, 98]].map(([x, y]) => `<path d="M${x - 10} ${y} l10 -10 l10 10 Z" ${o(C.white, 3)}/>`).join("")}<path d="${twinkle(-60, -50, 10)} ${twinkle(60, -70, 8)}" ${ln(4)}/>`,
  n_beanstalk: (o, ln, C) => `${[[-60, -90, 30], [40, -100, 26]].map(([x, y, r]) => `<path d="M${x - r * 1.6} ${y + r * .6} a${r * .7} ${r * .7} 0 0 1 ${r * .6} ${-r * .8} a${r} ${r} 0 0 1 ${r * 1.8} 0 a${r * .7} ${r * .7} 0 0 1 ${r * .6} ${r * .8} Z" ${o(C.white, 4)}/>`).join("")}
    <path d="M-10 100 Q-40 60 0 20 Q40 -20 0 -60 Q-20 -80 0 -100" ${ln(14, C.green)}/><path d="M-10 100 Q-40 60 0 20 Q40 -20 0 -60 Q-20 -80 0 -100" ${ln(3)}/>
    ${[[-24, 70, 200], [14, 30, -20], [20, -20, -30], [-14, -50, 200], [0, -84, -40]].map(([x, y, r]) => leaf(o, C, x, y, r, 1.3)).join("")}<path d="M-124 100 L124 100" ${ln(6)}/>${[60, 80].map((x) => `<ellipse cx="${x}" cy="90" rx="8" ry="5" ${o(C.green, 3)}/>`).join("")}`,
  n_porridge: (o, ln, C) => `${[[-74, 20, 46], [10, 30, 36], [80, 40, 26]].map(([x, y, w]) => `${bowl(o, ln, C, C.blue, x, y, w)}<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * .2}" ${o(C.cream)}/><path d="M${x - 6} ${y - 10} q-8 -16 0 -32 M${x + 8} ${y - 10} q-8 -16 0 -30" ${ln(3, C.grey)}/>`).join("")}
    <path d="M60 18 L104 -40" ${ln(5)}/><ellipse cx="108" cy="-46" rx="7" ry="10" ${o(C.grey, 3)}/>`,
  n_bigbell: (o, ln, C) => `<rect x="-40" y="-60" width="80" height="170" ${o(C.cream)}/><path d="M-50 -60 L0 -120 L50 -60 Z" ${o(C.green)}/><circle cx="0" cy="-14" r="30" ${o(C.white)}/><path d="M0 -14 L0 -36 M0 -14 L14 -4" ${ln(4)}/>
    ${[30, 60, 90].map((y) => `<path d="M-26 ${y} L-26 ${y + 18} M0 ${y} L0 ${y + 18} M26 ${y} L26 ${y + 18}" ${ln(4)}/>`).join("")}
    <path d="M70 -20 Q70 -60 96 -60 Q122 -60 122 -20 L128 0 L64 0 Z" ${o(C.gold)}/><circle cx="96" cy="6" r="7" ${o(C.gold, 4)}/><path d="M56 -40 q-8 10 0 20 M136 -40 q8 10 0 20" ${ln(4)}/>`,
  n_cakecandles: (o, ln, C) => `<ellipse cx="0" cy="80" rx="114" ry="18" ${o(C.white)}/><rect x="-90" y="10" width="180" height="70" rx="8" ${o(C.pink)}/><rect x="-70" y="-40" width="140" height="56" rx="8" ${o(C.cream)}/>
    <path d="M-90 26 Q-70 40 -50 26 T-10 26 T30 26 T70 26 T90 26" ${ln(4, C.white)}/>${[-40, 0, 40].map((x) => `<rect x="${x - 5}" y="-74" width="10" height="34" ${o(C.sky, 3)}/><path d="M${x} -78 q-8 -10 0 -22 q8 12 0 22 Z" ${o(C.orange, 3)}/>`).join("")}${qm(C, 0, 64, 44)}`,
  n_quillink: (o, ln, C) => `<path d="M-100 -60 L60 -60 L60 90 L-100 90 Z" ${o(C.cream)}/><path d="M-100 -60 Q-110 -80 -90 -80 L70 -80 Q80 -60 60 -60" ${o(C.cream, 4)}/>${qm(C, -20, 40, 80, C.brown)}
    <path d="M70 60 L110 60 L104 100 L76 100 Z" ${o(C.dark)}/><path d="M90 60 L40 -100 Q90 -90 100 -40 Z" ${o(C.white)}/><path d="M90 60 L60 -60" ${ln(3)}/>`,
  n_tablemenu: (o, ln, C) => `<path d="M-124 40 L124 40 L110 100 L-110 100 Z" ${o(C.white)}/><path d="M-124 40 L124 40" ${ln(6)}/>
    <rect x="-90" y="-40" width="18" height="80" ${o(C.cream, 4)}/><path d="M-81 -42 q-10 -16 0 -30 q10 14 0 30 Z" ${o(C.orange, 3)}/>
    <g transform="translate(30 -24) rotate(6)"><rect x="-44" y="-70" width="88" height="120" rx="6" ${o(C.red)}/><rect x="-34" y="-60" width="68" height="100" rx="3" ${o(C.cream, 3)}/>${T(0, 10, 54, C.dark, "?")}</g>`,
  n_daynight: (o, ln, C) => `<path d="M0 -100 A100 100 0 0 0 0 100 Z" ${o(C.sky)}/><path d="M0 -100 A100 100 0 0 1 0 100 Z" ${o(C.dark)}/>
    <circle cx="-50" cy="-20" r="26" ${o(C.yellow)}/>${Array.from({ length: 8 }, (_, i) => `<path d="M${(-50 + Math.cos(i * Math.PI / 4) * 34).toFixed(1)} ${(-20 + Math.sin(i * Math.PI / 4) * 34).toFixed(1)} l${(Math.cos(i * Math.PI / 4) * 10).toFixed(1)} ${(Math.sin(i * Math.PI / 4) * 10).toFixed(1)}" ${ln(4)}/>`).join("")}
    <path d="M60 -50 a28 28 0 1 0 20 44 a22 22 0 1 1 -20 -44 Z" ${o(C.cream)}/><path d="${twinkle(30, 50, 8)} ${twinkle(70, 30, 5)}" ${ln(3, C.white)}/>`,
  n_twobubbles: (o, ln, C) => `<path d="M-110 -80 L-10 -80 Q0 -80 0 -70 L0 -20 Q0 -10 -10 -10 L-60 -10 L-80 14 L-76 -10 L-110 -10 Q-120 -10 -120 -20 L-120 -70 Q-120 -80 -110 -80 Z" ${o(C.white)}/>${T(-60, -32, 30, C.dark, "BIG")}
    <path d="M10 10 L110 10 Q120 10 120 20 L120 70 Q120 80 110 80 L76 80 L80 104 L60 80 L10 80 Q0 80 0 70 L0 20 Q0 10 10 10 Z" ${o(C.yellow)}/>${T(60, 58, 28, C.dark, "LARGE")}<path d="M-10 30 L-40 30 M-30 20 L-40 30 L-30 40" ${ln(4)}/>`,
  n_radiohead: (o, ln, C) => `<rect x="-90" y="-20" width="140" height="100" rx="10" ${o(C.green)}/><circle cx="-40" cy="30" r="30" ${o(C.dark)}/><circle cx="-40" cy="30" r="20" ${ln(3, C.grey)}/>${[0, 20].map((y) => `<rect x="10" y="${y}" width="30" height="12" rx="3" ${o(C.grey, 3)}/>`).join("")}
    <path d="M30 -20 L60 -100" ${ln(6)}/><rect x="60" y="-6" width="56" height="80" rx="28" ${o(C.grey)}/><path d="M74 20 L102 20 M74 34 L102 34" ${ln(3)}/>
    <path d="M-60 -60 q20 -20 40 0 M-74 -74 q34 -34 68 0" ${ln(4)}/>${T(-40, -76, 34, C.yellow, "A")}`,
  n_gumhaha: (o, ln, C) => `<path d="M-124 60 Q-40 30 40 40 Q90 44 124 20" ${ln(14, C.brown)}/><path d="M40 40 Q60 0 50 -30" ${ln(8, C.brown)}/>${[[-90, 50, 120], [-30, 40, 60], [30, 44, 130], [90, 28, 40], [54, -30, -60]].map(([x, y, r]) => leaf(o, C, x, y, r, 1.4)).join("")}
    ${[["HA", -80, -40, -10], ["HA", -10, -70, 6], ["HA", 70, -84, -6]].map(([t, x, y, r]) => T(x, y, 34, C.yellow, t, `transform="rotate(${r} ${x} ${y})"`)).join("")}`,
  n_giraffehead: (o, ln, C) => `<path d="M-30 110 L-10 -10 L30 -10 L30 110 Z" ${o(C.yellow)}/><path d="M-60 -60 Q-40 -100 0 -90 Q40 -80 50 -50 Q50 -30 30 -10 L-10 -10 Q-70 -20 -60 -60 Z" ${o(C.yellow)}/>
    ${[[-6, 20], [14, 50], [-10, 80], [10, -50], [-30, -50]].map(([x, y]) => `<path d="M${x - 10} ${y - 8} l14 -4 l8 10 l-8 10 l-14 -2 Z" ${o(C.brown, 3)}/>`).join("")}
    <path d="M-10 -94 L-14 -116 M14 -90 L20 -112" ${ln(5)}/><circle cx="-14" cy="-118" r="6" ${o(C.brown, 3)}/><circle cx="20" cy="-114" r="6" ${o(C.brown, 3)}/><circle cx="10" cy="-62" r="5" fill="#000"/>
    <path d="M-60 -50 Q-90 -40 -96 -10 Q-80 0 -70 -24 Q-60 -40 -56 -46" ${o(C.grey, 4)}/>${qm(C, -100, 40, 46)}`,
  n_cobbler: (o, ln, C) => `<g transform="rotate(-30)"><rect x="-8" y="-20" width="16" height="120" rx="4" ${o(C.brown)}/><path d="M-50 -40 L40 -40 L50 -20 L-50 -20 Z" ${o(C.grey)}/><path d="M40 -40 Q70 -40 66 -10" ${ln(8)}/></g>
    ${[[60, 40], [80, 60], [100, 30]].map(([x, y]) => `<path d="M${x} ${y} l0 30 M${x - 8} ${y} l16 0" ${ln(4)}/>`).join("")}<rect x="-110" y="70" width="230" height="20" rx="4" ${o(C.brown)}/>${qm(C, -70, 30, 50)}`,
  n_weathermap: (o, ln, C) => `<rect x="-110" y="-80" width="220" height="160" rx="10" ${o(C.sky)}/><path d="M-80 -40 Q-40 -60 0 -40 T80 -40 M-80 0 Q-40 -20 0 0 T80 0 M-80 40 Q-40 20 0 40 T80 40" ${ln(3, C.white)}/>
    <path d="M-100 -60 Q-40 -20 20 -50 Q70 -70 100 -40" ${ln(5, C.blue)}/>${[-70, -30, 10, 50].map((x, i) => `<path d="M${x} ${-36 + (i % 2) * -10} l10 14 l-20 0 Z" ${o(C.blue, 3)}/>`).join("")}
    <circle cx="-60" cy="40" r="20" ${o(C.yellow, 4)}/><path d="M30 50 a14 14 0 0 1 14 -20 a18 18 0 0 1 32 4 a12 12 0 0 1 4 24 Z" ${o(C.white, 4)}/><path d="M44 58 l-4 12 M58 58 l-4 12" ${ln(4, C.blue)}/>`,
  n_biscuitcup: (o, ln, C) => `<path d="M-70 -20 L50 -20 L40 90 L-60 90 Z" ${o(C.red)}/><path d="M50 0 Q90 0 86 34 Q80 60 44 60" ${ln(10)}/><ellipse cx="-10" cy="-20" rx="60" ry="12" ${o(C.brown)}/>
    <g transform="translate(-6 -60) rotate(20)"><rect x="-14" y="-50" width="28" height="80" rx="6" ${o(C.dark)}/><path d="M-14 -20 L14 -20 M-14 0 L14 0" ${ln(2.5, C.brown)}/></g>${[-50, 40].map((x) => `<path d="M${x} -40 q-8 -16 0 -32 q8 -16 0 -32" ${ln(4, C.grey)}/>`).join("")}`,
  n_bitapple: (o, ln, C) => `<path d="M0 -60 Q-30 -80 -64 -60 Q-104 -20 -80 40 Q-60 90 -20 90 Q0 84 20 90 Q60 90 80 40 Q104 -20 64 -60 Q30 -80 0 -60 Z" ${o(C.red)}/><path d="M0 -60 Q4 -84 16 -100" ${ln(6, C.brown)}/>${leaf(o, C, 14, -92, -20, 1.2)}
    ${[[-36, -10], [24, 20], [-10, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" ${o(C.cream, 4)}/>`).join("")}<path d="M-40 -40 Q-56 -20 -54 0" ${ln(5, C.white)}/>`,
  /* ---------- history ---------- */
  n_pharos: (o, ln, C) => `${sea(o, ln, C, 60)}<path d="M-50 60 L50 60 L40 10 L-40 10 Z" ${o(C.cream)}/><path d="M-34 10 L34 10 L26 -40 L-26 -40 Z" ${o(C.cream)}/><path d="M-20 -40 L20 -40 L16 -70 L-16 -70 Z" ${o(C.cream)}/>
    <circle cx="0" cy="-84" r="14" ${o(C.yellow)}/>${[-60, -30, 30, 60].map((a) => `<path d="M${(Math.cos(a * Math.PI / 180) * 26).toFixed(1)} ${(-84 + Math.sin(a * Math.PI / 180) * 26).toFixed(1)} L${(Math.cos(a * Math.PI / 180) * 110).toFixed(1)} ${(-84 + Math.sin(a * Math.PI / 180) * 110).toFixed(1)}" ${ln(4, C.yellow)}/>`).join("")}
    <rect x="-8" y="30" width="16" height="30" ${o(C.dark, 3)}/>${[-20, -54].map((y) => `<rect x="-5" y="${y}" width="10" height="14" ${o(C.dark, 3)}/>`).join("")}`,
  n_fleet: (o, ln, C) => `${sea(o, ln, C, 50)}${ship(o, ln, C, 0, 48, 1.1)}<path d="M80 -100 L80 -60" ${ln(4)}/>${T(98, -60, 50, C.dark, "?")}`,
  n_governorhat: (o, ln, C) => `<path d="M-100 0 Q-60 -80 0 -70 Q60 -80 100 0 Q60 -20 0 -16 Q-60 -20 -100 0 Z" ${o(C.dark)}/><path d="M-90 -6 Q0 -40 90 -6" ${ln(4, C.gold)}/><circle cx="0" cy="-44" r="12" ${o(C.red, 4)}/>
    <path d="M-60 40 L60 40 L70 100 L-70 100 Z" ${o(C.red)}/>${[-1, 1].map((s) => `<path d="M${s * 60} 40 Q${s * 96} 40 ${s * 100} 60 L${s * 70} 66 Z" ${o(C.gold, 4)}/>${[0, 1, 2, 3].map((i) => `<path d="M${s * (72 + i * 7)} 62 l0 14" ${ln(3, C.gold)}/>`).join("")}`).join("")}${[56, 76, 96].map((y) => `<circle cx="0" cy="${y}" r="4" ${o(C.gold, 2)}/>`).join("")}`,
  n_camels: (o, ln, C) => `<path d="M-130 70 Q0 50 130 70 L130 110 L-130 110 Z" ${o(C.orange)}/><circle cx="80" cy="-70" r="24" ${o(C.yellow)}/>${[[-50, 1], [50, .8]].map(([x, s]) => `<g transform="translate(${x} 20) scale(${s})">
    <path d="M-60 0 Q-60 -30 -36 -36 Q-24 -66 -6 -40 Q10 -66 26 -36 Q40 -30 44 -16 L62 -50 Q70 -62 82 -54 L84 -44 L72 -40 L56 0 Z" ${o(C.brown)}/>${[-48, -30, 20, 40].map((lx) => `<path d="M${lx} 0 L${lx} 46" ${ln(7)}/>`).join("")}<circle cx="74" cy="-50" r="3" fill="#000"/></g>`).join("")}`,
  n_archbridge: (o, ln, C) => `${sea(o, ln, C, 60)}<path d="M-120 60 Q0 -110 120 60" ${ln(14, C.grey)}/><path d="M-120 60 Q0 -110 120 60" ${ln(3)}/><path d="M-130 10 L130 10" ${ln(10, C.grey)}/><path d="M-130 10 L130 10" ${ln(3)}/>
    ${[-80, -50, -20, 20, 50, 80].map((x) => `<path d="M${x} 10 L${x} ${(60 - 170 * (1 - (x / 120) ** 2) * .5 - 25).toFixed(0)}" ${ln(3)}/>`).join("")}${[-1, 1].map((s) => `<rect x="${s * 116 - 12}" y="-30" width="24" height="90" ${o(C.cream)}/>`).join("")}
    ${[-70, -30, 10, 50, 90].map((x, i) => `<path d="M${x} -40 l12 0 l-6 10 Z" ${o([C.red, C.yellow, C.blue, C.green, C.red][i], 2)}/>`).join("")}<path d="M-90 -44 Q0 -70 100 -44" ${ln(2)}/>`,
  n_letterseal: (o, ln, C) => `<g transform="rotate(-6)"><rect x="-90" y="-70" width="180" height="130" rx="4" ${o(C.cream)}/>${[-44, -24, -4, 16].map((y, i) => `<path d="M-70 ${y} L${i === 3 ? 10 : 70} ${y}" ${ln(4)}/>`).join("")}<path d="M-70 38 Q-50 24 -30 40 T10 36" ${ln(3)}/></g>
    <circle cx="60" cy="60" r="30" ${o(C.red)}/><circle cx="60" cy="60" r="18" ${ln(3)}/><path d="M50 90 L40 112 M70 90 L82 110" ${ln(8, C.red)}/>`,
  n_ballotbox: (o, ln, C) => `<rect x="-80" y="-10" width="160" height="100" rx="6" ${o(C.blue)}/><rect x="-90" y="-26" width="180" height="20" rx="4" ${o(C.blue)}/><rect x="-36" y="-20" width="72" height="8" fill="#000"/>
    <g transform="translate(0 -60) rotate(8)"><rect x="-30" y="-40" width="60" height="70" ${o(C.white)}/><rect x="-20" y="-26" width="14" height="14" ${o(C.white, 3)}/><path d="M-18 -20 l4 4 l8 -10" ${ln(3)}/><path d="M0 -20 L20 -20 M-20 2 L20 2" ${ln(3)}/></g>${T(0, 64, 38, C.white, "YES")}`,
  n_lectern: (o, ln, C) => `<path d="M-60 -30 L60 -30 L44 100 L-44 100 Z" ${o(C.brown)}/><path d="M-80 -50 L80 -50 L70 -26 L-70 -26 Z" ${o(C.brown)}/><path d="M-20 -50 Q-30 -90 -10 -100" ${ln(5)}/><rect x="-22" y="-118" width="18" height="24" rx="9" ${o(C.dark)}/>
    <circle cx="0" cy="30" r="26" ${o(C.gold)}/><path d="M-40 -70 L40 -70 L40 -50 L-40 -50" ${o(C.white, 3)}/>`,
  n_gavelmap: (o, ln, C) => `${sea(o, ln, C, -20)}<path d="M-50 40 Q-70 10 -30 0 Q10 -14 40 6 Q70 30 40 50 Q0 70 -50 40 Z" ${o(C.green)}/><path d="M-20 20 l10 -8 l10 8" ${ln(3)}/>
    <g transform="translate(40 -60) rotate(-30)"><rect x="-8" y="0" width="16" height="90" rx="4" ${o(C.brown)}/><rect x="-40" y="-26" width="80" height="30" rx="8" ${o(C.brown)}/><path d="M-26 -26 L-26 4 M26 -26 L26 4" ${ln(3)}/></g>`,
  n_goldpan: (o, ln, C) => `${sea(o, ln, C, 50)}<ellipse cx="0" cy="30" rx="100" ry="40" ${o(C.grey)}/><ellipse cx="0" cy="26" rx="76" ry="26" ${o(C.brown, 4)}/>${[[-20, 20], [10, 30], [30, 16], [-4, 34]].map(([x, y]) => `<path d="M${x - 8} ${y} l6 -8 l10 2 l2 8 l-8 4 Z" ${o(C.gold, 3)}/>`).join("")}
    <path d="M-70 -40 Q-80 -90 -40 -100 L40 -100 Q80 -90 70 -40" fill="none"/>${[[-60, -50, 10], [50, -60, 8], [0, -90, 12]].map(([x, y, k]) => `<path d="${twinkle(x, y, k)}" ${ln(4)}/>`).join("")}`,
  n_parliamentdome: (o, ln, C) => `<path d="M-120 90 L120 90 L120 70 L-120 70 Z" ${o(C.grey)}/><rect x="-100" y="-10" width="200" height="80" ${o(C.cream)}/><path d="M-110 -10 L110 -10 L0 -60 Z" ${o(C.cream)}/>
    ${[-80, -50, -20, 10, 40, 70].map((x) => `<rect x="${x}" y="0" width="12" height="70" ${o(C.white, 3)}/>`).join("")}<path d="M-30 -44 Q0 -110 30 -44" ${o(C.green)}/><path d="M0 -94 L0 -116" ${ln(4)}/><path d="M0 -116 L20 -110 L0 -104" ${o(C.red, 3)}/>`,
  n_rosette: (o, ln, C) => `${Array.from({ length: 16 }, (_, i) => `<ellipse cx="0" cy="-60" rx="12" ry="34" transform="rotate(${i * 22.5} 0 -20)" ${o(i % 2 ? C.blue : C.white, 3)}/>`).join("")}<circle cx="0" cy="-20" r="30" ${o(C.gold)}/>${T(0, -10, 26, C.dark, "1943")}
    <path d="M-20 10 L-40 100 L-20 86 L-10 100 L0 14 M20 10 L40 100 L20 86 L10 100 L0 14" ${o(C.blue, 4)}/>`,
  n_mutiny: (o, ln, C) => `${sea(o, ln, C, 30)}${ship(o, ln, C, -40, 30, .9)}<path d="M40 70 L110 70 L100 90 L50 90 Z" ${o(C.brown)}/>${[56, 72, 88].map((x) => `<circle cx="${x}" cy="58" r="8" ${o(C.cream, 3)}/>`).join("")}<path d="M44 80 L20 100 M106 80 L124 98" ${ln(4)}/>`,
  n_dutchship: (o, ln, C) => `${sea(o, ln, C, 60)}<path d="M-130 60 Q-80 20 -20 30 Q40 40 60 60 Z" ${o(C.yellow)}/><path d="M-40 40 L-40 -30" ${ln(8, C.brown)}/>
    <circle cx="-40" cy="-60" r="40" ${o(C.grey)}/><circle cx="-40" cy="-60" r="32" ${ln(3)}/>${[-74, -64, -54].map((y) => `<path d="M-62 ${y + 6} L-18 ${y + 6}" ${ln(3)}/>`).join("")}${T(-40, -34, 16, C.dark, "1616")}${ship(o, ln, C, 80, 50, .5, C.cream, C.orange)}`,
  n_duyfken: (o, ln, C) => `${sea(o, ln, C, 50)}<path d="M40 50 Q60 0 130 -10 L130 50 Z" ${o(C.yellow)}/>${[80, 110].map((x) => `<path d="M${x} 10 L${x} -40" ${ln(5)}/><ellipse cx="${x}" cy="-46" rx="18" ry="10" ${o(C.green, 4)}/>`).join("")}
    ${ship(o, ln, C, -50, 50, .8, C.cream, C.orange)}${T(-50, -88, 28, C.dark, "1606")}`,
  n_rubbertrees: (o, ln, C) => `${[-90, -30, 30, 90].map((x, i) => `<path d="M${x} 100 L${x} 0" ${ln(10, C.brown)}/><ellipse cx="${x}" cy="-14" rx="32" ry="40" ${o(C.green)}/>`).join("")}
    ${Array.from({ length: 22 }, (_, i) => `<path d="M${-120 + (i * 37) % 240} ${-100 + (i * 53) % 190} l-6 16" ${ln(3, C.sky)}/>`).join("")}<path d="M-130 100 L130 100" ${ln(6)}/>`,
  n_siren: (o, ln, C) => `<path d="M-10 100 L-10 0 M10 100 L10 0" ${ln(8)}/><path d="M-30 100 L30 100" ${ln(8)}/><rect x="-50" y="-60" width="100" height="70" rx="20" ${o(C.grey)}/>
    ${[-30, -10, 10, 30].map((x) => `<path d="M${x} -50 L${x} 0" ${ln(4)}/>`).join("")}<path d="M-50 -40 Q-70 -60 -50 -80 L50 -80 Q70 -60 50 -40 Z" ${o(C.red)}/>${[-1, 1].map((s) => `<path d="M${s * 70} -30 q${s * 16} 0 ${s * 16} -20 M${s * 86} -20 q${s * 26} -10 ${s * 26} -40" ${ln(4)}/>`).join("")}`,
  n_junglepath: (o, ln, C) => oval("jungle", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.green}"/><path d="M-30 120 Q-10 40 20 10 Q50 -30 10 -60 Q-20 -90 10 -120 L30 -120 Q10 -90 30 -60 Q80 -20 40 20 Q10 60 30 120 Z" ${o(C.brown, 4)}/>
    ${[[-90, -40, 40], [-70, 50, 10], [90, -60, 150], [100, 40, 170], [-110, -90, 30], [80, 90, 200]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0 Q30 -30 70 0 Q30 30 0 0 Z" fill="${C.teal}" stroke="#111" stroke-width="3"/><path d="M0 0 L66 0" ${ln(2)}/></g>`).join("")}`),
  n_oillamp: (o, ln, C) => `<path d="M-90 40 Q-90 -10 -20 -10 L60 -10 Q100 -10 110 10 L50 30 Q20 50 -40 50 Q-90 50 -90 40 Z" ${o(C.gold)}/><path d="M-90 30 Q-120 20 -110 -10 Q-100 -20 -90 0" ${ln(6)}/>
    <path d="M-30 -10 Q-20 -40 0 -40 Q20 -40 30 -10" ${o(C.gold, 4)}/><path d="M110 10 Q90 -30 104 -60 Q120 -30 110 10 Z" ${o(C.yellow)}/><path d="M106 -6 Q100 -24 106 -40" ${ln(3, C.orange)}/>
    <path d="M70 -70 l0 -14 M90 -96 l6 -10 M126 -80 l10 -6" ${ln(4, C.yellow)}/>`,
  n_capflags: (o, ln, C) => `${[[-1, C.blue], [1, C.grey]].map(([s, c]) => `<g transform="rotate(${s * 24} 0 100)"><path d="M0 100 L0 -100" ${ln(6, C.brown)}/><path d="M0 -96 Q${s * 50} -110 ${s * 100} -90 L${s * 100} -20 Q${s * 50} -40 0 -26 Z" ${o(c)}/>${[[30, -70], [60, -60], [44, -46]].map(([x, y]) => `<path d="${star(s * x, y, 8)}" fill="${C.white}"/>`).join("")}</g>`).join("")}`,
  n_brokenchain: (o, ln, C) => `${[[-90, -30], [-50, -10], [50, 10], [90, 30]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="30" ry="16" transform="rotate(${i % 2 ? 0 : 20} ${x} ${y})" fill="none" stroke="#111" stroke-width="16"/><ellipse cx="${x}" cy="${y}" rx="30" ry="16" transform="rotate(${i % 2 ? 0 : 20} ${x} ${y})" fill="none" stroke="${C.grey}" stroke-width="9"/>`).join("")}
    <path d="M-20 -20 L-6 6 M24 -16 L10 10" ${ln(5)}/>${[[0, -60, 12], [-10, 60, 9], [30, 50, 7]].map(([x, y, k]) => `<path d="${twinkle(x, y, k)}" ${ln(4)}/>`).join("")}`,
  n_pharaohbeard: (o, ln, C) => `<path d="M-90 80 L-60 -40 Q0 -110 60 -40 L90 80 L50 80 L40 0 L-40 0 L-50 80 Z" ${o(C.blue)}/>${[-60, -40, 40, 60].map((x) => `<path d="M${x * 1.2} 70 L${x} -10" ${ln(4, C.gold)}/>`).join("")}
    <path d="M-40 -40 L40 -40 L40 30 Q0 60 -40 30 Z" ${o(C.orange)}/><path d="M-50 -50 Q0 -70 50 -50 L44 -36 L-44 -36 Z" ${o(C.gold, 4)}/><path d="M-6 -66 Q0 -86 10 -72 Q4 -64 -6 -66 Z" ${o(C.gold, 3)}/>
    <path d="M-24 -10 l14 0 M10 -10 l14 0" ${ln(5)}/><path d="M-10 40 L10 40 L8 96 L-8 96 Z" ${o(C.blue, 4)}/>${[52, 66, 80].map((y) => `<path d="M-9 ${y} L9 ${y}" ${ln(3, C.gold)}/>`).join("")}`,
  n_glyphwall: (o, ln, C) => `<rect x="-110" y="-100" width="220" height="200" rx="4" ${o(C.yellow)}/><path d="M-36 -100 L-36 100 M36 -100 L36 100" ${ln(3)}/>
    <g transform="translate(-74 -60)"><circle r="14" ${ln(4)}/><circle r="4" fill="#111"/></g><g transform="translate(-74 0)"><path d="M-14 10 L-14 -6 Q-14 -14 -6 -14 L4 -14 L10 -24 L14 -14 L14 10" ${ln(4)}/></g><g transform="translate(-74 60)"><path d="M-16 0 Q0 -20 16 0 Q0 14 -16 0 Z" ${ln(4)}/><circle r="4" fill="#111"/></g>
    <g transform="translate(0 -60)"><path d="M-16 10 Q0 -30 16 10" ${ln(4)}/><path d="M-16 10 L16 10" ${ln(4)}/></g><g transform="translate(0 0)"><path d="M-14 -14 Q8 -20 14 0 Q4 14 -14 12" ${ln(4)}/><path d="M14 0 L20 -6" ${ln(4)}/></g><g transform="translate(0 60)"><path d="M-16 -10 L16 -10 M-10 -10 L-10 14 M10 -10 L10 14" ${ln(4)}/></g>
    <g transform="translate(74 -60)"><path d="M0 -16 L0 16 M-10 -6 L10 -6 M-6 -16 Q0 -24 6 -16" ${ln(4)}/></g><g transform="translate(74 0)"><path d="M-16 6 Q-4 -16 10 -4 L18 -12 M-16 6 L14 6" ${ln(4)}/></g><g transform="translate(74 60)"><path d="M-16 0 L-6 -12 L4 0 L14 -12" ${ln(4)}/><path d="M-16 10 L-6 -2 L4 10 L14 -2" ${ln(4)}/></g>`,
  n_stoneslab: (o, ln, C) => `<path d="M-80 100 L-90 -50 L-60 -100 L20 -110 L60 -90 L84 -40 L90 100 Z" ${o(C.dark)}/>
    ${[-80, -66, -52].map((y) => `<path d="M-60 ${y} l10 0 m6 0 l8 0 m6 0 l12 0 m6 0 l8 0 m6 0 l10 0" ${ln(3, C.grey)}/>`).join("")}<path d="M-80 -36 L84 -36 M-80 28 L88 28" ${ln(2, C.grey)}/>
    ${[-16, -2, 12].map((y) => `<path d="M-64 ${y} Q-50 ${y - 6} -36 ${y} T-8 ${y} T20 ${y} T48 ${y} T70 ${y}" ${ln(2.5, C.grey)}/>`).join("")}${[44, 58, 72, 86].map((y) => `<path d="M-66 ${y} l14 0 m4 0 l10 0 m4 0 l16 0 m4 0 l12 0 m4 0 l10 0 m4 0 l14 0" ${ln(2.5, C.grey)}/>`).join("")}`,
  n_arena: (o, ln, C) => `<path d="M-120 -30 Q-120 -70 0 -70 Q120 -70 120 -30 L120 60 Q120 90 0 90 Q-120 90 -120 60 Z" ${o(C.cream)}/><path d="M-120 -30 Q-120 10 0 10 Q120 10 120 -30" ${ln(4)}/>
    ${[0, 1, 2].map((r) => Array.from({ length: 9 }, (_, i) => { const x = -100 + i * 25, y = 20 + r * 24 + Math.abs(x) * .12; return `<path d="M${x - 8} ${y + 16} L${x - 8} ${y + 4} Q${x} ${y - 6} ${x + 8} ${y + 4} L${x + 8} ${y + 16} Z" ${o(C.dark, 2)}/>`; }).join("")).join("")}
    <path d="M60 -70 L120 -30 L120 40 L90 30 L90 -20 Z" ${o(C.cream, 4)}/>`,
  n_riverhelm: (o, ln, C) => `<path d="M-40 -130 Q-80 0 -20 130 L40 130 Q-20 0 20 -130 Z" ${o(C.blue)}/><path d="M-30 -60 q10 6 20 0 M-24 40 q10 6 20 0" ${ln(3, C.white)}/>
    <g transform="translate(70 -10)"><path d="M-40 10 Q-44 -46 0 -48 Q44 -46 40 10 Z" ${o(C.gold)}/><path d="M-40 -40 Q0 -100 40 -40" ${ln(14, C.red)}/><path d="M-30 10 L-30 40 L-14 40 L-14 10 M30 10 L30 40 L14 40 L14 10" ${o(C.gold, 4)}/></g>
    <path d="M-100 80 L-60 20" ${ln(6, C.brown)}/><path d="M-60 20 L-50 2 L-70 10 Z" ${o(C.grey, 3)}/>`,
  n_alpelephant: (o, ln, C) => `<path d="M-130 90 L-60 -60 L0 20 L60 -90 L130 90 Z" ${o(C.grey)}/><path d="M-60 -60 L-40 -20 L-74 -30 Z M60 -90 L84 -40 L44 -50 Z" ${o(C.white, 4)}/>
    <g transform="translate(-10 40)"><ellipse cx="0" cy="0" rx="50" ry="32" ${o(C.grey)}/><path d="M40 -10 Q70 -20 70 10 Q72 40 60 50" ${ln(12)}/><path d="M40 -10 Q70 -20 70 10 Q72 40 60 50" ${ln(6, C.grey)}/><path d="M30 -24 Q14 -40 6 -10 Q20 0 30 -6" ${o(C.grey, 4)}/>${[-34, -14, 14, 30].map((x) => `<rect x="${x - 6}" y="24" width="12" height="30" ${o(C.grey, 4)}/>`).join("")}<path d="M-20 -32 L20 -32 L16 -16 L-16 -16 Z" ${o(C.red, 3)}/><circle cx="50" cy="-10" r="3" fill="#000"/></g>`,
  n_greekshield: (o, ln, C) => `<circle r="96" ${o(C.gold)}/><circle r="78" ${o(C.red)}/><path d="M-40 44 L0 -46 L40 44" ${ln(16, C.gold)}/>
    <path d="M-120 -110 L60 70" ${ln(10, C.brown)}/><path d="M60 70 L92 104 L70 84 Z" ${o(C.grey, 4)}/>`,
  n_columnscroll: (o, ln, C) => `<rect x="-90" y="-100" width="70" height="16" ${o(C.cream)}/><path d="M-96 -84 L-14 -84" ${ln(4)}/><rect x="-80" y="-84" width="50" height="170" ${o(C.cream)}/>${[-70, -55, -40].map((x) => `<path d="M${x} -80 L${x} 82" ${ln(3)}/>`).join("")}<rect x="-94" y="84" width="78" height="16" ${o(C.cream)}/>
    <g transform="translate(50 0) rotate(-10)"><rect x="-40" y="-60" width="80" height="120" ${o(C.cream)}/><rect x="-50" y="-74" width="100" height="18" rx="9" ${o(C.brown)}/><rect x="-50" y="56" width="100" height="18" rx="9" ${o(C.brown)}/>${[-36, -20, -4, 12, 28].map((y) => `<path d="M-28 ${y} L28 ${y}" ${ln(3)}/>`).join("")}</g>`,
  n_teachscroll: (o, ln, C) => `<path d="M-120 60 L120 60" ${ln(6, C.brown)}/><g transform="translate(-50 0)"><ellipse cx="0" cy="10" rx="34" ry="44" ${o(C.brown)}/><circle cx="-14" cy="-6" r="12" ${o(C.cream, 4)}/><circle cx="14" cy="-6" r="12" ${o(C.cream, 4)}/><circle cx="-14" cy="-6" r="4" fill="#000"/><circle cx="14" cy="-6" r="4" fill="#000"/><path d="M-4 6 L0 14 L4 6 Z" ${o(C.yellow, 2)}/><path d="M-30 -30 L-20 -44 L-12 -32 M30 -30 L20 -44 L12 -32" ${ln(4)}/></g>
    <g transform="translate(60 20) rotate(-14)"><rect x="-40" y="-30" width="80" height="60" ${o(C.cream)}/><rect x="-48" y="-40" width="96" height="14" rx="7" ${o(C.brown, 4)}/>${[-10, 4, 18].map((y) => `<path d="M-28 ${y} L28 ${y}" ${ln(3)}/>`).join("")}</g>
    ${[-1, 1].map((s) => `${leaf(o, C, s * 40, -80, s > 0 ? -150 : -30)}${leaf(o, C, s * 70, -64, s > 0 ? -120 : -60)}`).join("")}`,
  n_longship: (o, ln, C) => `${sea(o, ln, C, 50)}<path d="M-110 30 Q-100 60 -60 60 L60 60 Q100 60 110 30 L90 40 Q0 50 -90 40 Z" ${o(C.brown)}/><path d="M-110 30 Q-130 0 -110 -20 Q-100 -30 -94 -16" ${ln(8)}/><path d="M110 30 Q130 0 114 -18" ${ln(8)}/>
    ${[-60, -30, 0, 30, 60].map((x, i) => `<circle cx="${x}" cy="42" r="12" ${o(i % 2 ? C.red : C.yellow, 3)}/>`).join("")}<path d="M0 30 L0 -100" ${ln(6)}/><path d="M-60 -90 L60 -90 L56 10 L-56 10 Z" ${o(C.red)}/>${[-30, 0, 30].map((x) => `<path d="M${x} -90 L${x} 10" ${ln(8, C.white)}/>`).join("")}`,
  n_caravan: (o, ln, C) => `<path d="M-130 70 Q-40 40 40 60 Q90 70 130 50 L130 110 L-130 110 Z" ${o(C.yellow)}/>${[[-60, 30, 1], [50, 20, .85]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 0 Q-50 -30 -20 -36 Q0 -60 16 -36 Q30 -30 34 -14 L50 -44 Q58 -54 68 -48 L70 -38 L60 -34 L46 0 Z" ${o(C.brown)}/>${[-36, -20, 16, 32].map((lx) => `<path d="M${lx} 0 L${lx} 40" ${ln(6)}/>`).join("")}<rect x="-30" y="-56" width="40" height="22" rx="4" ${o([C.red, C.purple][s === 1 ? 0 : 1], 3)}/></g>`).join("")}
    <circle cx="90" cy="-70" r="20" ${o(C.orange)}/>`,
  n_gondola: (o, ln, C) => `${sea(o, ln, C, 50)}<rect x="-130" y="-60" width="60" height="110" ${o(C.orange)}/><rect x="80" y="-80" width="50" height="130" ${o(C.pink)}/>${[[-110, -40], [-90, -40], [-110, 0], [-90, 0], [96, -50], [96, -10]].map(([x, y]) => `<path d="M${x - 6} ${y + 20} L${x - 6} ${y} Q${x} ${y - 8} ${x + 6} ${y} L${x + 6} ${y + 20} Z" ${o(C.dark, 3)}/>`).join("")}
    <path d="M-80 54 Q-40 70 40 64 Q80 60 96 30 L84 40 Q30 56 -60 50 Q-80 40 -90 30 Z" ${o(C.dark)}/><path d="M88 34 l8 -8 m-4 14 l8 -6" ${ln(3, C.grey)}/><path d="M20 -60 L-20 80" ${ln(5, C.brown)}/>`,
  n_threeships: (o, ln, C) => `${sea(o, ln, C, 60)}${ship(o, ln, C, 0, 56, 1.15, C.white, C.red)}${T(-66, -44, 40, C.red, "?")}`,
  n_armada: (o, ln, C) => `${sea(o, ln, C, 50)}${ship(o, ln, C, -50, 50, .8, C.cream, C.yellow)}${ship(o, ln, C, 70, 54, .6, C.cream, C.red)}
    <path d="M10 60 L40 60 L36 72 L14 72 Z" ${o(C.brown, 3)}/><path d="M26 60 Q6 30 20 0 Q30 20 40 10 Q50 40 26 60 Z" ${o(C.orange)}/><path d="M24 54 Q18 36 26 22" ${ln(3, C.yellow)}/>`,
  n_barrels: (o, ln, C) => `${[[-50, 40], [50, 40], [0, -30]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-40 -50 Q-50 0 -40 50 L40 50 Q50 0 40 -50 Z" ${o(C.brown)}/><path d="M-46 -24 L46 -24 M-46 24 L46 24" ${ln(6, C.grey)}/><ellipse cx="0" cy="-50" rx="40" ry="10" ${o(C.brown, 4)}/></g>`).join("")}
    <path d="M30 -70 Q60 -100 90 -90 Q110 -84 100 -64" ${ln(4)}/><path d="M100 -64 l-6 -14 l14 4 l2 -14 l8 14" ${o(C.yellow, 3)}/>${T(0, -14, 24, C.cream, "XXX")}`,
  n_flames: (o, ln, C) => `<path d="M-120 100 L-120 0 L-90 -30 L-60 0 L-60 100 Z M-60 100 L-60 20 L-20 -20 L20 20 L20 100 Z M20 100 L20 -10 L60 -50 L100 -10 L100 100 Z" ${o(C.brown)}/>
    ${[[-90, 50], [-30, 50], [0, 50], [50, 30], [76, 30]].map(([x, y]) => `<rect x="${x - 8}" y="${y - 10}" width="16" height="20" ${o(C.yellow, 3)}/>`).join("")}
    ${[[-90, -40, 1], [-10, -40, 1.3], [70, -60, 1.1]].map(([x, y, s]) => `<path d="M${x} ${y + 30} Q${x - 30 * s} ${y} ${x - 10 * s} ${y - 40 * s} Q${x} ${y - 20 * s} ${x + 6 * s} ${y - 50 * s} Q${x + 30 * s} ${y - 10 * s} ${x + 20 * s} ${y + 30} Z" ${o(C.orange)}/><path d="M${x} ${y + 26} Q${x - 10} ${y} ${x + 4} ${y - 20 * s} Q${x + 14} ${y} ${x + 10} ${y + 26} Z" ${o(C.yellow, 3)}/>`).join("")}`,
  n_press: (o, ln, C) => `<rect x="-90" y="-100" width="20" height="200" ${o(C.brown)}/><rect x="70" y="-100" width="20" height="200" ${o(C.brown)}/><rect x="-100" y="-110" width="200" height="24" ${o(C.brown)}/>
    <path d="M0 -86 L0 -30" ${ln(12, C.grey)}/><path d="M-50 -60 L50 -60" ${ln(8)}/><rect x="-60" y="-30" width="120" height="24" ${o(C.grey)}/><rect x="-80" y="20" width="160" height="20" ${o(C.brown)}/>
    <rect x="-50" y="4" width="100" height="16" ${o(C.cream, 3)}/>${[-36, -16, 4, 24].map((x) => `<path d="M${x} 12 l10 0" ${ln(3)}/>`).join("")}<rect x="-80" y="80" width="160" height="20" ${o(C.brown)}/>`,
  n_florence: (o, ln, C) => `<rect x="-110" y="40" width="220" height="60" ${o(C.cream)}/>${[-90, -60, 60, 90].map((x) => `<path d="M${x - 8} 90 L${x - 8} 64 Q${x} 54 ${x + 8} 64 L${x + 8} 90 Z" ${o(C.dark, 3)}/>`).join("")}
    <rect x="-54" y="0" width="108" height="40" ${o(C.cream)}/><path d="M-54 0 Q-50 -90 0 -96 Q50 -90 54 0 Z" ${o(C.red)}/>${[-30, 0, 30].map((x) => `<path d="M${x * 1.6} 0 Q${x * 1.2} -70 0 -96" ${ln(4, C.white)}/>`).join("")}
    <rect x="-10" y="-120" width="20" height="26" ${o(C.cream, 4)}/><path d="M0 -120 L0 -132" ${ln(4)}/><circle cx="0" cy="-134" r="5" ${o(C.gold, 3)}/>`,
  n_churchdoor: (o, ln, C) => `<path d="M-90 100 L-90 -20 Q-90 -110 0 -110 Q90 -110 90 -20 L90 100 Z" ${o(C.grey)}/><path d="M-70 100 L-70 -16 Q-70 -90 0 -90 Q70 -90 70 -16 L70 100 Z" ${o(C.brown)}/><path d="M0 -90 L0 100" ${ln(4)}/>
    ${[-40, 40].map((x) => `<path d="M${x - 26} -40 L${x + 26} -40 M${x - 26} 40 L${x + 26} 40" ${ln(4, C.dark)}/>`).join("")}<g transform="rotate(-4)"><rect x="-40" y="-50" width="60" height="80" ${o(C.cream)}/>${[-34, -22, -10, 2, 14].map((y) => `<path d="M-30 ${y} L10 ${y}" ${ln(2.5)}/>`).join("")}<circle cx="-10" cy="-44" r="4" ${o(C.grey, 2)}/></g>`,
  n_cannon: (o, ln, C) => `<path d="M-130 90 Q0 60 130 90" ${ln(6, C.green)}/><g transform="rotate(-18)"><rect x="-80" y="-20" width="150" height="40" rx="20" ${o(C.dark)}/><rect x="60" y="-26" width="20" height="52" rx="6" ${o(C.dark)}/></g>
    <circle cx="-30" cy="50" r="34" ${o(C.brown)}/><circle cx="-30" cy="50" r="8" ${o(C.grey, 3)}/>${[0, 45, 90, 135].map((a) => `<path d="M-30 50 l${(Math.cos(a * Math.PI / 180) * 30).toFixed(1)} ${(Math.sin(a * Math.PI / 180) * 30).toFixed(1)} M-30 50 l${(-Math.cos(a * Math.PI / 180) * 30).toFixed(1)} ${(-Math.sin(a * Math.PI / 180) * 30).toFixed(1)}" ${ln(3)}/>`).join("")}
    ${[[90, -70, 18], [110, -40, 12], [70, -90, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${o(C.grey, 3)}/>`).join("")}<path d="M-100 -60 L-100 20" ${ln(4)}/><path d="M-100 -60 L-56 -50 L-100 -40 Z" ${o(C.blue, 3)}/>`,
  n_island: (o, ln, C) => `${sea(o, ln, C, 40)}<path d="M-80 50 Q-60 0 0 -6 Q60 0 80 50 Z" ${o(C.yellow)}/><path d="M10 0 Q0 -50 20 -90" ${ln(8, C.brown)}/>${[200, 240, 290, 330, 20].map((r) => `<path d="M20 -90 q${(Math.cos(r * Math.PI / 180) * 30).toFixed(0)} ${(Math.sin(r * Math.PI / 180) * 30 - 10).toFixed(0)} ${(Math.cos(r * Math.PI / 180) * 54).toFixed(0)} ${(Math.sin(r * Math.PI / 180) * 54 + 10).toFixed(0)}" ${ln(9, C.green)}/>`).join("")}
    <path d="M-40 20 L-40 -10 L-20 -10 L-20 20 Z" ${o(C.grey, 3)}/>${T(-30, 8, 20, C.dark, "?")}`,
  n_flagship: (o, ln, C) => `${sea(o, ln, C, 60)}${ship(o, ln, C, -10, 56, 1, C.cream, C.red)}<path d="M-40 -40 L40 -110" ${ln(2)}/>${[[-30, -48, C.yellow], [-12, -64, C.blue], [6, -80, C.red], [24, -96, C.white]].map(([x, y, c]) => `<rect x="${x - 7}" y="${y - 6}" width="14" height="12" ${o(c, 2)}/>`).join("")}<circle cx="100" cy="30" r="14" ${o(C.grey, 4)}/><path d="M80 20 q10 -20 30 -10" ${ln(4, C.grey)}/>`,
  n_quill: (o, ln, C) => `<g transform="rotate(-4)"><rect x="-90" y="-80" width="160" height="170" ${o(C.cream)}/>${T(-10, -46, 22, C.dark, "IN CONGRESS")}${[-24, -10, 4, 18, 32, 46].map((y) => `<path d="M-74 ${y} L54 ${y}" ${ln(2.5)}/>`).join("")}<path d="M-70 70 q14 -14 26 0 t26 0 M10 70 q14 -14 26 0" ${ln(3)}/></g>
    <path d="M70 70 L110 -100 Q130 -40 90 30 Z" ${o(C.white)}/><path d="M70 70 L104 -70" ${ln(3)}/><path d="M90 80 L120 80 L116 104 L94 104 Z" ${o(C.dark)}/>`,
  n_teachests: (o, ln, C) => `${sea(o, ln, C, 30)}${ship(o, ln, C, -60, 26, .7)}${[[30, 50, 20], [80, 70, -14], [60, 10, 30]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-22" y="-22" width="44" height="44" ${o(C.brown)}/><path d="M-22 -22 L22 22 M22 -22 L-22 22" ${ln(3)}/>${T(0, 6, 14, C.cream, "TEA")}</g>`).join("")}<path d="M50 -10 q-10 -20 6 -30" ${ln(4, C.white)}/>`,
  n_airship: (o, ln, C) => `${cloud(o, -80, 80, 26, C)}${cloud(o, 80, 70, 22, C)}<g transform="rotate(-4)"><ellipse cx="0" cy="-20" rx="120" ry="44" ${o(C.grey)}/>${[-60, -20, 20, 60].map((x) => `<path d="M${x} -62 Q${x + 6} -20 ${x} 22" ${ln(3)}/>`).join("")}
    <path d="M-110 -30 L-140 -70 L-120 -20 Z M-110 -10 L-140 30 L-120 -20 Z" ${o(C.grey, 4)}/><rect x="-20" y="22" width="50" height="18" rx="6" ${o(C.cream)}/>${[-10, 4, 18].map((x) => `<rect x="${x}" y="27" width="8" height="8" ${o(C.sky, 2)}/>`).join("")}</g>`,
  n_biplane: (o, ln, C) => `<path d="M-120 90 Q0 76 120 90" ${ln(5, C.yellow)}/>${cloud(o, 70, -80, 22, C)}<g transform="rotate(-4)"><rect x="-110" y="-30" width="220" height="16" rx="6" ${o(C.cream)}/><rect x="-110" y="20" width="220" height="16" rx="6" ${o(C.cream)}/>${[-80, -40, 40, 80].map((x) => `<path d="M${x} -14 L${x} 20" ${ln(4)}/>`).join("")}
    <path d="M-30 0 L30 0" ${ln(4)}/><circle cx="0" cy="0" r="8" ${o(C.brown, 3)}/><path d="M-70 -14 L-90 20 M70 -14 L90 20" ${ln(2)}/><path d="M0 36 L-30 70 L30 70 Z" fill="none" stroke="#111" stroke-width="3"/></g>`,
  n_torch: (o, ln, C) => `<path d="M-22 110 L-26 30 L26 30 L22 110 Z" ${o(C.teal)}/><path d="M-40 30 L40 30 L30 0 L-30 0 Z" ${o(C.teal)}/><path d="M-30 0 L30 0 L22 -16 L-22 -16 Z" ${o(C.gold)}/>
    <path d="M0 -16 Q-40 -50 -20 -90 Q-4 -60 0 -110 Q20 -70 30 -90 Q44 -50 0 -16 Z" ${o(C.orange)}/><path d="M0 -24 Q-14 -50 0 -76 Q12 -50 0 -24 Z" ${o(C.yellow, 3)}/>${[50, 80].map((y) => `<path d="M-22 ${y} L22 ${y}" ${ln(3)}/>`).join("")}`,
  n_crownwar: (o, ln, C) => `<path d="M-70 -20 L-80 -90 L-40 -60 L0 -110 L40 -60 L80 -90 L70 -20 Z" ${o(C.gold)}/><rect x="-74" y="-20" width="148" height="20" rx="4" ${o(C.red)}/>${[-40, 0, 40].map((x) => `<circle cx="${x}" cy="-10" r="5" ${o(C.white, 2)}/>`).join("")}
    <path d="M-60 66 Q-60 20 0 20 Q60 20 60 66 Z" ${o(C.green)}/><path d="M-110 70 Q0 52 110 70 Q0 90 -110 70 Z" ${o(C.green)}/><path d="M-50 74 Q-40 104 0 104 Q40 104 50 74" ${ln(4, C.brown)}/>`,
  n_trench: (o, ln, C) => `<path d="M-130 -10 L-60 -10 L-50 40 L50 40 L60 -10 L130 -10 L130 110 L-130 110 Z" ${o(C.brown)}/>${[-40, -16, 8, 32].map((x) => `<rect x="${x}" y="10" width="20" height="30" ${o(C.yellow, 3)}/>`).join("")}
    ${[-110, -70, 70, 110].map((x) => `<path d="M${x} -10 L${x} -50" ${ln(4)}/>`).join("")}<path d="M-120 -44 Q-90 -30 -60 -44 M60 -44 Q90 -30 120 -44" ${ln(3)}/>${Array.from({ length: 8 }, (_, i) => `<path d="M${-116 + i * 8 + (i > 3 ? 160 : 0)} -46 l4 -6 l4 6" ${ln(2)}/>`).join("")}
    <path d="M-30 -60 Q-20 -100 0 -80 Q20 -110 40 -70" ${ln(5, C.grey)}/>`,
  n_warplanes: (o, ln, C) => `${cloud(o, -70, 70, 26, C)}${plane(o, ln, C, -30, -40, 1.1, -10)}${plane(o, ln, C, 60, 10, .7, -10)}${plane(o, ln, C, 40, -90, .5, -10)}`,
  n_beach: (o, ln, C) => `${sea(o, ln, C, 0)}<path d="M-130 70 Q0 40 130 60 L130 130 L-130 130 Z" ${o(C.yellow)}/>${[[-60, 40], [50, 20]].map(([x, y]) => `<path d="M${x - 40} ${y} L${x + 40} ${y} L${x + 30} ${y + 24} L${x - 30} ${y + 24} Z" ${o(C.grey)}/><path d="M${x + 40} ${y} L${x + 50} ${y - 20}" ${ln(5)}/>`).join("")}
    ${[[-100, 90], [0, 80], [90, 96]].map(([x, y]) => `<path d="M${x - 14} ${y} l28 -20 M${x + 14} ${y} l-28 -20" ${ln(5)}/>`).join("")}${cloud(o, 60, -70, 22, C)}`,
  n_papercrane: (o, ln, C) => `<path d="M-100 30 L-20 0 L0 -60 L20 0 L100 -20 L40 30 L0 60 L-40 30 Z" ${o(C.white)}/><path d="M-20 0 L0 60 L20 0 M0 -60 L0 60" ${ln(3)}/><path d="M-100 30 L-120 6 L-108 2" ${o(C.white, 4)}/><path d="M100 -20 L120 -40 L106 -18 Z" ${o(C.white, 4)}/>
    ${[[-70, 80, C.red], [-40, 90, C.yellow], [40, 90, C.blue], [70, 80, C.pink]].map(([x, y, c]) => `<path d="M${x - 10} ${y} L${x} ${y - 10} L${x + 10} ${y} L${x} ${y + 6} Z" ${o(c, 3)}/>`).join("")}`,
  n_unflag: (o, ln, C) => `<rect x="-110" y="-80" width="220" height="150" rx="6" ${o(C.sky)}/><circle cx="0" cy="-6" r="40" ${ln(5, C.white)}/><circle cx="0" cy="-6" r="22" ${ln(3, C.white)}/><path d="M-40 -6 L40 -6 M0 -46 L0 34" ${ln(3, C.white)}/>
    ${[-1, 1].map((s) => [0, 1, 2, 3, 4].map((i) => leaf(o, C, s * (48 + i * 2), 30 - i * 18, s > 0 ? -60 - i * 10 : 240 + i * 10, .7)).join("")).join("")}<path d="M-110 -80 L-110 110" ${ln(6)}/>`,
  n_sputnik: (o, ln, C) => `${[[-90, -80], [80, -90], [100, 60], [-100, 70], [20, 90]].map(([x, y], i) => `<path d="${twinkle(x, y, 6 + i)}" ${ln(3)}/>`).join("")}<circle cx="-10" cy="-10" r="40" ${o(C.grey)}/><path d="M-36 -30 Q-20 -46 0 -40" ${ln(5, C.white)}/>
    ${[[30, 20, 110, 70], [20, 30, 70, 110], [-40, 20, -90, 100], [-30, 26, -40, 120]].map(([a, b, c, d]) => `<path d="M${a} ${b} L${c} ${d}" ${ln(4)}/>`).join("")}<path d="M60 -40 q14 -14 0 -28 M76 -30 q24 -24 0 -48" ${ln(4)}/>`,
  n_lander: (o, ln, C) => `<path d="M-130 70 Q0 50 130 70 L130 110 L-130 110 Z" ${o(C.grey)}/><circle cx="80" cy="-80" r="20" ${o(C.blue)}/><path d="M80 -100 a20 20 0 0 1 0 40" ${o(C.green, 3)}/>
    <path d="M-50 20 L50 20 L40 -10 L-40 -10 Z" ${o(C.gold)}/><path d="M-30 -10 L-40 -60 L30 -60 L40 -10 Z" ${o(C.grey)}/><path d="M-20 -50 L0 -50 L0 -30 L-20 -30 Z" ${o(C.dark, 3)}/>
    ${[-1, 1].map((s) => `<path d="M${s * 40} 20 L${s * 70} 66 M${s * 50} 6 L${s * 70} 66" ${ln(4)}/><path d="M${s * 70 - 10} 66 L${s * 70 + 10} 66" ${ln(5)}/>`).join("")}`,
  n_shuttle: (o, ln, C) => `${cloud(o, -60, 90, 30, C)}${cloud(o, 50, 96, 26, C)}<rect x="-14" y="-80" width="28" height="150" rx="14" ${o(C.orange)}/><path d="M-30 -40 L-30 60 M30 -40 L30 60" ${ln(14, C.white)}/>
    <path d="M10 -60 Q40 -70 44 -20 L44 50 L70 70 L44 70 L10 70 Z" ${o(C.white)}/><path d="M44 30 L80 60" ${ln(4)}/>${T(-80, -60, 30, C.dark, "1986")}`,
  n_votequeue: (o, ln, C) => `<rect x="-60" y="10" width="120" height="90" rx="6" ${o(C.cream)}/><rect x="-30" y="2" width="60" height="10" fill="#000"/>
    <g transform="translate(0 -40) rotate(-6)"><rect x="-30" y="-40" width="60" height="70" ${o(C.white)}/><path d="M-18 -26 L18 -26 M-18 -10 L18 -10" ${ln(3)}/><path d="M-6 10 L6 20 L18 4" ${ln(4, C.green)}/></g>
    <path d="M40 -40 Q70 -50 80 -20 L70 0 Q50 0 40 -20 Z" ${o(C.brown)}/>${[[-100, 40, C.red], [-100, 70, C.blue], [-100, 100, C.green]].map(([x, y, c]) => `<rect x="${x - 10}" y="${y - 10}" width="30" height="20" ${o(c, 3)}/>`).join("")}`,
  n_redgate: (o, ln, C) => `<rect x="-120" y="20" width="240" height="80" ${o(C.red)}/>${[-60, 0, 60].map((x) => `<path d="M${x - 16} 100 L${x - 16} 60 Q${x} 44 ${x + 16} 60 L${x + 16} 100 Z" ${o(C.dark, 3)}/>`).join("")}<rect x="-90" y="-20" width="180" height="40" ${o(C.red)}/>
    <path d="M-120 -20 L120 -20 L96 -50 L-96 -50 Z" ${o(C.yellow)}/><path d="M-100 -50 L100 -50 L80 -80 L-80 -80 Z" ${o(C.yellow)}/><path d="M-130 -16 Q-120 -26 -110 -20 M130 -16 Q120 -26 110 -20" ${ln(4)}/>`,
  n_cigar: (o, ln, C) => `<g transform="rotate(-20)"><rect x="-100" y="-14" width="180" height="28" rx="14" ${o(C.brown)}/><rect x="-10" y="-16" width="40" height="32" ${o(C.red, 4)}/><circle cx="10" cy="0" r="8" ${o(C.gold, 3)}/><path d="M80 -14 Q94 0 80 14" ${o(C.grey, 4)}/></g>
    <path d="M90 -40 q-14 -20 0 -40 q14 -20 0 -40" ${ln(5, C.grey)}/><path d="M-120 90 L120 90" ${ln(4)}/><path d="${star(-70, 60, 16)}" ${o(C.white, 3)}/>`,
  n_wiremap: (o, ln, C) => `<path d="M-120 -80 Q-80 -100 -40 -70 Q-30 -30 -60 0 Q-40 40 -80 80 L-120 80 Z" ${o(C.green)}/><path d="M120 -90 Q60 -100 30 -60 Q50 -10 20 20 Q40 60 10 90 L120 90 Z" ${o(C.orange)}/>
    <path d="M-10 -110 L-10 110" ${ln(8, C.grey)}/>${Array.from({ length: 9 }, (_, i) => `<path d="M-20 ${-100 + i * 25} l10 6 l10 -6" ${ln(3)}/>`).join("")}`,
  n_tapereel: (o, ln, C) => `<rect x="-110" y="-60" width="220" height="140" rx="10" ${o(C.grey)}/>${[-50, 50].map((x) => `<circle cx="${x}" cy="0" r="40" ${o(C.dark)}/><circle cx="${x}" cy="0" r="12" ${o(C.white, 3)}/>${[0, 120, 240].map((a) => `<path d="M${x} 0 l${(Math.cos(a * Math.PI / 180) * 30).toFixed(1)} ${(Math.sin(a * Math.PI / 180) * 30).toFixed(1)}" ${ln(5, C.grey)}/>`).join("")}`).join("")}
    <path d="M-50 40 L50 40" ${ln(4, C.brown)}/>${[-70, -40, -10, 20].map((x) => `<rect x="${x}" y="54" width="22" height="14" rx="3" ${o(C.white, 3)}/>`).join("")}`,
  n_hammerstar: (o, ln, C) => `<path d="M-60 110 L-60 -110" ${ln(8, C.grey)}/><circle cx="-60" cy="-112" r="8" ${o(C.gold, 4)}/><path d="M-60 -10 Q-10 -24 40 -10 Q80 0 110 -14 L110 60 Q80 74 40 64 Q-10 50 -60 64 Z" ${o(C.red)}/>
    <path d="${star(-30, 14, 14)}" ${o(C.yellow, 3)}/><path d="M-90 -40 L-90 -90 M-104 -54 L-90 -40 L-76 -54" ${ln(6)}/><path d="M-130 110 L10 110" ${ln(6)}/>`,
  n_govhouse: (o, ln, C) => `<path d="M-110 90 L110 90" ${ln(6)}/><rect x="-90" y="0" width="180" height="90" ${o(C.cream)}/><path d="M-100 0 L100 0 L80 -30 L-80 -30 Z" ${o(C.grey)}/>
    ${[-60, -30, 30, 60].map((x) => `<rect x="${x - 8}" y="20" width="16" height="24" ${o(C.sky, 3)}/>`).join("")}<path d="M-14 90 L-14 50 Q0 38 14 50 L14 90 Z" ${o(C.brown, 4)}/><path d="M0 -30 L0 -110" ${ln(4)}/><path d="M0 -110 L60 -100 L60 -70 L0 -80 Z" ${o(C.blue)}/><path d="${star(40, -84, 6)}" fill="${C.white}"/>`,
  n_bus: (o, ln, C) => `<path d="M-120 90 L120 90" ${ln(6)}/><rect x="-110" y="-50" width="210" height="110" rx="16" ${o(C.cream)}/><rect x="-110" y="10" width="210" height="20" ${o(C.blue, 4)}/>
    ${[-90, -54, -18, 18, 54].map((x) => `<rect x="${x}" y="-36" width="28" height="34" rx="4" ${o(C.sky, 3)}/>`).join("")}${[-60, 60].map((x) => `<circle cx="${x}" cy="62" r="22" ${o(C.dark)}/><circle cx="${x}" cy="62" r="8" ${o(C.grey, 3)}/>`).join("")}<rect x="-80" y="-74" width="120" height="22" rx="4" ${o(C.white, 3)}/>${T(-20, -57, 15, C.dark, "FREEDOM RIDE")}`,
  n_bushranger: (o, ln, C) => `<path d="M-130 90 Q0 70 130 90" ${ln(6, C.brown)}/>${[-100, 100].map((x) => `<path d="M${x} 90 L${x} 10" ${ln(6, C.brown)}/><ellipse cx="${x}" cy="0" rx="26" ry="20" ${o(C.green, 4)}/>`).join("")}
    <path d="M-50 -10 Q0 -20 50 -10 Q60 -40 40 -60 Q20 -76 0 -60 Q-20 -76 -40 -60 Q-60 -40 -50 -10 Z" ${o(C.dark)}/><path d="M-80 -10 Q0 -40 80 -10 Q0 0 -80 -10 Z" ${o(C.dark)}/>
    <path d="M-10 0 L-30 50 L0 40 L-14 90 L30 20 L4 30 L20 0 Z" ${o(C.yellow)}/>`,
  n_romanwall: (o, ln, C) => `<path d="M0 110 L0 -40" ${ln(8, C.brown)}/><rect x="-60" y="-40" width="120" height="80" rx="4" ${o(C.red)}/><rect x="-50" y="-30" width="100" height="60" ${ln(3, C.gold)}/>${T(0, 12, 32, C.gold, "SPQR")}
    <path d="M-40 -60 Q-30 -100 0 -96 Q30 -100 40 -60 L20 -70 L0 -50 L-20 -70 Z" ${o(C.gold)}/><circle cx="0" cy="-96" r="10" ${o(C.gold, 4)}/><path d="M-60 40 L-70 60 M60 40 L70 60" ${ln(4, C.gold)}/>
    ${[-1, 1].map((s) => [0, 1, 2].map((i) => leaf(o, C, s * (80 + i * 4), 40 - i * 26, s > 0 ? -70 - i * 12 : 250 + i * 12, .8)).join("")).join("")}`,
  n_onion: (o, ln, C) => `<rect x="-100" y="20" width="200" height="80" ${o(C.cream)}/>${[[-60, 1, C.green], [0, 1.3, C.gold], [60, 1, C.blue]].map(([x, s, c]) => `<rect x="${x - 16 * s}" y="${20 - 40 * s}" width="${32 * s}" height="${40 * s}" ${o(C.white, 4)}/><path d="M${x} ${20 - 110 * s} Q${x + 34 * s} ${20 - 70 * s} ${x + 22 * s} ${20 - 46 * s} L${x - 22 * s} ${20 - 46 * s} Q${x - 34 * s} ${20 - 70 * s} ${x} ${20 - 110 * s} Z" ${o(c)}/><path d="M${x} ${20 - 110 * s} L${x} ${20 - 128 * s} M${x - 8} ${20 - 120 * s} L${x + 8} ${20 - 120 * s}" ${ln(4)}/>`).join("")}
    ${[-70, -30, 30, 70].map((x) => `<path d="M${x - 8} 80 L${x - 8} 50 Q${x} 40 ${x + 8} 50 L${x + 8} 80 Z" ${o(C.dark, 3)}/>`).join("")}`,
  n_tudorrose: (o, ln, C) => `${Array.from({ length: 5 }, (_, i) => `<circle cx="${(Math.cos((i * 72 - 90) * Math.PI / 180) * 50).toFixed(1)}" cy="${(Math.sin((i * 72 - 90) * Math.PI / 180) * 50).toFixed(1)}" r="44" ${o(C.red)}/>`).join("")}
    ${Array.from({ length: 5 }, (_, i) => `<circle cx="${(Math.cos((i * 72 - 54) * Math.PI / 180) * 30).toFixed(1)}" cy="${(Math.sin((i * 72 - 54) * Math.PI / 180) * 30).toFixed(1)}" r="26" ${o(C.white)}/>`).join("")}<circle r="18" ${o(C.yellow)}/>
    ${Array.from({ length: 5 }, (_, i) => leaf(o, C, (Math.cos((i * 72 - 54) * Math.PI / 180) * 86).toFixed(1), (Math.sin((i * 72 - 54) * Math.PI / 180) * 86).toFixed(1), i * 72 - 54 - 10, .8)).join("")}`,
  n_fort: (o, ln, C) => `<path d="M-130 90 Q0 76 130 90" ${ln(6, C.green)}/>${Array.from({ length: 13 }, (_, i) => `<path d="M${-108 + i * 18} 86 L${-108 + i * 18} -10 L${-100 + i * 18} -26 L${-92 + i * 18} -10 L${-92 + i * 18} 86 Z" ${o(C.brown, 3)}/>`).join("")}
    <path d="M-20 86 L-20 30 L20 30 L20 86 Z" ${o(C.dark, 4)}/><path d="M60 -26 L60 -100" ${ln(4)}/><path d="M60 -100 L110 -90 L110 -60 L60 -70 Z" ${o(C.white)}/><path d="M60 -85 L110 -75 M85 -95 L85 -65" ${ln(5, C.red)}/>`,
  n_steppyramid: (o, ln, C) => `<path d="M-130 90 L130 90" ${ln(6)}/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${-110 + i * 18}" y="${70 - i * 26}" width="${220 - i * 36}" height="26" ${o(C.grey, 4)}/>`).join("")}<rect x="-24" y="-90" width="48" height="36" ${o(C.cream)}/><path d="M-10 -54 L-10 -74 L10 -74 L10 -54" ${o(C.dark, 3)}/>
    <path d="M-16 90 L-16 -54 L16 -54 L16 90" ${o(C.cream, 4)}/>${[70, 44, 18, -8, -34].map((y) => `<path d="M-16 ${y + 6} L16 ${y + 6}" ${ln(2)}/>`).join("")}`,
  n_tickertape: (o, ln, C) => `<rect x="-110" y="-90" width="220" height="150" rx="6" ${o(C.cream)}/><path d="M-90 -60 L-50 -40 L-20 -60 L10 -20 L40 -30 L80 60" ${ln(6, C.red)}/><path d="M80 60 L60 54 M80 60 L82 40" ${ln(6, C.red)}/>
    <path d="M-90 -80 L-90 50 L100 50" ${ln(3)}/><path d="M-120 80 Q-60 60 0 90 Q60 110 120 80" ${ln(10, C.white)}/><path d="M-120 80 Q-60 60 0 90 Q60 110 120 80" ${ln(2)}/>`,
  n_wireless: (o, ln, C) => `<path d="M-90 90 L-90 -40 Q-90 -100 0 -100 Q90 -100 90 -40 L90 90 Z" ${o(C.brown)}/><path d="M-70 40 L-70 -36 Q-70 -80 0 -80 Q70 -80 70 -36 L70 40 Z" ${o(C.cream)}/>
    ${[-50, -30, -10, 10, 30, 50].map((x) => `<path d="M${x} -70 L${x} 36" ${ln(3, C.brown)}/>`).join("")}${[-40, 0, 40].map((x) => `<circle cx="${x}" cy="66" r="12" ${o(C.gold, 4)}/>`).join("")}`,
  /* ---------- science ---------- */
  n_banana: (o, ln, C) => `<path d="M-100 -40 Q-90 70 20 80 Q90 80 110 20 Q70 50 10 40 Q-60 30 -80 -50 Z" ${o(C.yellow)}/><path d="M-80 -50 L-90 -70 L-100 -40" ${o(C.brown, 4)}/><path d="M-70 -10 Q-40 40 30 54" ${ln(3)}/>
    <path d="M-90 -10 Q-80 50 0 64" ${ln(3, C.white)}/>${T(70, -40, 64, C.dark, "?")}`,
  n_pencil: (o, ln, C) => `<g transform="rotate(-35)"><rect x="-90" y="-18" width="150" height="36" ${o(C.yellow)}/><path d="M-90 -6 L60 -6 M-90 6 L60 6" ${ln(2)}/><path d="M60 -18 L110 0 L60 18 Z" ${o(C.cream)}/><path d="M94 -6 L110 0 L94 6 Z" fill="#111"/>
    <rect x="-116" y="-18" width="26" height="36" ${o(C.grey, 4)}/><rect x="-136" y="-18" width="22" height="36" rx="6" ${o(C.pink)}/></g><path d="M40 80 Q60 60 80 80 T120 80" ${ln(4, C.grey)}/>`,
  n_neonsign: (o, ln, C) => `<rect x="-110" y="-70" width="220" height="130" rx="12" ${o(C.dark)}/><path d="M-100 -100 L-80 -70 M100 -100 L80 -70" ${ln(3)}/>
    <g filter="none">${T(0, 14, 56, "none", "OPEN", `stroke="${C.orange}" stroke-width="9" opacity=".45"`)}${T(0, 14, 56, "none", "OPEN", `stroke="${C.red}" stroke-width="3.5"`)}</g>
    <path d="M-80 36 L80 36" stroke="${C.orange}" stroke-width="4" stroke-linecap="round"/>`,
  n_ptiles: (o, ln, C) => `${[[-56, "1", "H", C.sky], [56, "2", "?", C.yellow]].map(([x, n, s, c]) => `<rect x="${x - 50}" y="-60" width="100" height="120" rx="8" ${o(c)}/>${T(x - 30, -34, 20, C.dark, n)}${T(x, 30, 64, C.dark, s)}`).join("")}`,
  n_fogbox: (o, ln, C) => `<rect x="-80" y="0" width="160" height="90" rx="6" ${o(C.white)}/><path d="M-80 20 L80 20" ${ln(4, C.sky)}/>${[[-50, 10], [10, -6], [56, 6], [-10, 30]].map(([x, y]) => `<path d="M${x - 14} ${y - 14} l28 -8 l8 20 l-26 10 Z" ${o(C.sky, 3)}/>`).join("")}
    ${[[-70, -30, 30], [-10, -60, 40], [60, -40, 32], [0, -100, 24]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.4}" ry="${r * .7}" fill="${C.white}" opacity=".9" stroke="#111" stroke-width="3"/>`).join("")}`,
  n_gasflame: (o, ln, C) => `<rect x="-110" y="50" width="220" height="40" rx="6" ${o(C.grey)}/><ellipse cx="0" cy="44" rx="70" ry="14" ${o(C.dark)}/>${[-50, -25, 0, 25, 50].map((x) => `<path d="M${x} 40 Q${x - 14} 10 ${x} -20 Q${x + 14} 10 ${x} 40 Z" ${o(C.blue, 3)}/><path d="M${x} 36 Q${x - 6} 18 ${x} 4 Q${x + 6} 18 ${x} 36 Z" fill="${C.sky}"/>`).join("")}
    ${[-70, 70].map((x) => `<circle cx="${x}" cy="70" r="10" ${o(C.white, 3)}/>`).join("")}`,
  n_volcanomodel: (o, ln, C) => `<rect x="-110" y="70" width="220" height="20" ${o(C.green)}/><path d="M-90 70 L-24 -30 L24 -30 L90 70 Z" ${o(C.brown)}/><ellipse cx="0" cy="-30" rx="24" ry="8" ${o(C.dark, 4)}/>
    <path d="M-20 -32 Q-50 -80 -30 -100 Q-10 -80 0 -110 Q16 -80 30 -96 Q50 -70 20 -32 Z" ${o(C.white)}/><path d="M-20 -30 Q-30 10 -40 30 Q-24 20 -10 -24 M20 -30 Q30 0 50 20 Q30 10 10 -24" ${o(C.white, 3)}/>`,
  n_molecule: (o, ln, C) => `${[[0, -80], [-80, 40], [80, 40], [0, 90]].map(([x, y]) => `<path d="M0 0 L${x} ${y}" ${ln(12, C.grey)}/><path d="M0 0 L${x} ${y}" ${ln(3)}/>`).join("")}<circle r="40" ${o(C.dark)}/><path d="M-20 -20 a24 24 0 0 1 20 -10" ${ln(5, C.grey)}/>
    ${[[0, -80], [-80, 40], [80, 40], [0, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="24" ${o(C.white)}/>`).join("")}`,
  n_rollercoaster: (o, ln, C) => `<path d="M-130 80 Q-90 -100 -40 20 Q0 100 40 -10 Q80 -90 130 30" ${ln(12, C.red)}/><path d="M-130 80 Q-90 -100 -40 20 Q0 100 40 -10 Q80 -90 130 30" ${ln(3)}/>
    ${[-110, -70, -30, 10, 50, 90].map((x) => `<path d="M${x} 100 L${x} ${x < -60 ? -10 : x < 20 ? 40 : -20}" ${ln(4)}/>`).join("")}<g transform="translate(-28 10) rotate(50)"><rect x="-20" y="-16" width="40" height="22" rx="4" ${o(C.yellow)}/><circle cx="-10" cy="8" r="6" ${o(C.dark, 3)}/><circle cx="10" cy="8" r="6" ${o(C.dark, 3)}/></g>`,
  n_pushbox: (o, ln, C) => `<path d="M-130 80 L130 80" ${ln(6)}/><rect x="-10" y="-20" width="100" height="100" ${o(C.brown)}/><path d="M-10 -20 L90 80 M90 -20 L-10 80" ${ln(3)}/>
    <path d="M-110 30 L-30 30" ${ln(14, C.red)}/><path d="M-36 6 L-6 30 L-36 54 Z" ${o(C.red, 4)}/>${T(-70, -20, 44, C.dark, "?")}`,
  n_lightbulb: (o, ln, C) => `<path d="M-50 -30 Q-50 -100 0 -100 Q50 -100 50 -30 Q50 0 28 24 L28 50 L-28 50 L-28 24 Q-50 0 -50 -30 Z" ${o(C.yellow)}/><path d="M-12 50 L-12 0 L0 -20 L12 0 L12 50" ${ln(3)}/>
    ${[56, 70, 84].map((y) => `<rect x="-26" y="${y - 6}" width="52" height="12" rx="4" ${o(C.grey, 3)}/>`).join("")}${Array.from({ length: 7 }, (_, i) => { const a = (-160 + i * 23.3) * Math.PI / 180; return `<path d="M${(Math.cos(a) * 66).toFixed(1)} ${(-40 + Math.sin(a) * 66).toFixed(1)} L${(Math.cos(a) * 90).toFixed(1)} ${(-40 + Math.sin(a) * 90).toFixed(1)}" ${ln(4)}/>`; }).join("")}`,
  n_dial: (o, ln, C) => `<circle r="96" ${o(C.brown)}/><circle r="80" ${o(C.cream)}/>${Array.from({ length: 13 }, (_, i) => { const a = (-210 + i * 20) * Math.PI / 180; return `<path d="M${(Math.cos(a) * 62).toFixed(1)} ${(Math.sin(a) * 62).toFixed(1)} L${(Math.cos(a) * 74).toFixed(1)} ${(Math.sin(a) * 74).toFixed(1)}" ${ln(i % 3 ? 2 : 4)}/>`; }).join("")}
    <path d="M0 0 L40 -44" ${ln(5)}/><circle r="8" ${o(C.gold, 3)}/>${cloud(o, -30, 40, 16, C)}<circle cx="40" cy="36" r="12" ${o(C.yellow, 3)}/>`,
  n_petri: (o, ln, C) => `<ellipse cx="0" cy="20" rx="110" ry="60" ${o(C.white)}/><ellipse cx="0" cy="10" rx="100" ry="52" ${o(C.cream, 4)}/>${[[-50, 0, 6], [-30, 24, 5], [30, -10, 5], [60, 20, 6], [10, 30, 4], [-60, 30, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${o(C.yellow, 2)}/>`).join("")}
    <circle cx="6" cy="6" r="26" ${o(C.green)}/><circle cx="6" cy="6" r="42" fill="none" stroke="${C.sky}" stroke-width="3" stroke-dasharray="6 5"/>${[[-4, -2], [14, 10], [2, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" ${o(C.teal, 2)}/>`).join("")}`,
  n_stomach: (o, ln, C) => `<path d="M-20 -110 Q-30 -70 -10 -60 Q60 -50 70 10 Q76 70 10 80 Q-50 84 -70 50 Q-80 30 -60 20 Q-30 40 0 30 Q30 10 10 -30 Q-10 -46 -40 -60 Q-50 -80 -44 -110 Z" ${o(C.pink)}/>
    ${[[0, 50, 20], [30, 30, -30], [40, 0, 60]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-12 0 Q-12 -6 -6 -6 L6 -6 Q12 -6 12 0 Q12 6 6 6 L-6 6 Q-12 6 -12 0 Z" ${o(C.green, 3)}/><path d="M12 0 q6 -4 10 2 q4 6 10 2" ${ln(2)}/></g>`).join("")}<path d="M-60 50 Q-90 60 -100 90" ${ln(10, C.pink)}/>`,
  n_earwaves: (o, ln, C) => `<path d="M-40 -90 Q40 -100 50 -30 Q54 10 20 30 Q0 44 4 70 Q4 100 -30 96 Q-50 90 -46 70" ${o(C.orange)}/><path d="M-20 -60 Q20 -66 24 -30 Q24 -10 6 0 Q-10 8 -8 30" ${ln(5)}/>
    ${[30, 54, 78].map((r) => `<path d="M${-60 - r * .4} ${-30 - r * .6} Q${-90 - r} 0 ${-60 - r * .4} ${30 + r * .6}" ${ln(5, C.blue)}/>`).join("")}<circle cx="70" cy="-60" r="16" ${o(C.grey, 4)}/><path d="M70 -44 L60 20" ${ln(4)}/>`,
  n_pouch: (o, ln, C) => `<path d="M-130 96 Q0 80 130 96" ${ln(5, C.orange)}/><path d="M-40 90 Q-70 30 -40 -20 Q-20 -50 10 -40 Q30 -80 50 -90 Q70 -90 66 -70 L76 -60 L60 -54 Q46 -40 50 -10 Q60 40 30 70 Q10 90 -40 90 Z" ${o(C.brown)}/>
    <path d="M40 -86 L34 -110 L48 -92 Z" ${o(C.brown, 3)}/><circle cx="58" cy="-74" r="3" fill="#000"/><path d="M-10 30 Q20 30 36 14 Q30 50 0 54 Z" ${o(C.cream, 3)}/><circle cx="14" cy="22" r="10" ${o(C.brown, 3)}/><circle cx="18" cy="20" r="2" fill="#000"/>
    <path d="M-40 90 Q-100 90 -120 60" ${ln(14, C.brown)}/><path d="M-40 90 Q-100 90 -120 60" ${ln(3)}/>`,
  n_cubes: (o, ln, C) => `<path d="M-120 60 Q0 40 120 60 L120 100 L-120 100 Z" ${o(C.grey)}/>${[[-30, 20], [10, 20], [-10, -14]].map(([x, y]) => `<path d="M${x - 18} ${y} L${x + 18} ${y} L${x + 18} ${y + 36} L${x - 18} ${y + 36} Z" ${o(C.brown, 4)}/><path d="M${x - 18} ${y} L${x - 8} ${y - 10} L${x + 28} ${y - 10} L${x + 18} ${y} M${x + 18} ${y + 36} L${x + 28} ${y + 26} L${x + 28} ${y - 10}" ${o(C.brown, 3)}/>`).join("")}
    ${[[-80, -60], [70, -70]].map(([x, y]) => `<path d="M${x} ${y} q10 -16 0 -30" ${ln(3, C.green)}/>`).join("")}${T(80, 20, 50, C.dark, "?")}`,
  n_web: (o, ln, C) => `${Array.from({ length: 8 }, (_, i) => `<path d="M0 -10 L${(Math.cos(i * Math.PI / 4) * 110).toFixed(1)} ${(-10 + Math.sin(i * Math.PI / 4) * 100).toFixed(1)}" ${ln(2.5)}/>`).join("")}
    ${[24, 48, 72, 96].map((r) => `<path d="${Array.from({ length: 9 }, (_, i) => `${i ? "L" : "M"}${(Math.cos(i * Math.PI / 4) * r * 1.05).toFixed(1)} ${(-10 + Math.sin(i * Math.PI / 4) * r * .95).toFixed(1)}`).join(" ")}" ${ln(2.5)}/>`).join("")}<path d="M60 -110 L60 30" ${ln(2)}/>${T(60, 66, 44, C.dark, "?")}`,
  n_stars: (o, ln, C) => `${[[-90, -60], [-40, -80], [0, -30], [50, -50], [90, 10], [30, 50], [-50, 40]].map(([x, y], i, a) => (i ? `<path d="M${a[i - 1][0]} ${a[i - 1][1]} L${x} ${y}" stroke="${C.sky}" stroke-width="3" stroke-dasharray="6 6"/>` : "")).join("")}
    ${[[-90, -60, 12], [-40, -80, 10], [0, -30, 16], [50, -50, 11], [90, 10, 13], [30, 50, 10], [-50, 40, 12]].map(([x, y, r]) => `<path d="${star(x, y, r)}" ${o(C.yellow, 3)}/>`).join("")}`,
  n_flagstars: (o, ln, C) => `<path d="M-110 -110 L-110 110" ${ln(6)}/><path d="M-110 -100 Q-40 -116 30 -100 Q80 -90 120 -100 L120 30 Q80 40 30 30 Q-40 16 -110 30 Z" ${o(C.blue)}/>
    <rect x="-106" y="-96" width="80" height="56" ${o(C.red, 3)}/><path d="M-106 -96 L-26 -40 M-26 -96 L-106 -40 M-66 -96 L-66 -40 M-106 -68 L-26 -68" ${ln(5, C.white)}/>${T(50, 0, 80, C.white, "?")}`,
  n_orbits: (o, ln, C) => `${[40, 66, 92].map((r) => `<ellipse rx="${r * 1.2}" ry="${r * .55}" ${ln(2.5)}/>`).join("")}<circle r="26" ${o(C.yellow)}/>${[[48, 0, 8, C.grey], [-40, 30, 11, C.orange], [100, 30, 12, C.blue]].map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" ${o(c, 3)}/>`).join("")}
    <path d="M30 -24 Q48 -24 56 -8" ${ln(3, C.red)}/><path d="M56 -8 l-8 -2 M56 -8 l2 -8" ${ln(3, C.red)}/>`,
  n_redvolcano: (o, ln, C) => `<path d="M-130 90 L-130 50 Q-60 40 -40 0 Q0 -40 40 0 Q60 40 130 50 L130 90 Z" ${o(C.red)}/><ellipse cx="0" cy="-16" rx="30" ry="10" ${o(C.orange, 4)}/>
    <path d="M-120 70 Q-60 60 -30 30 M120 70 Q60 60 30 30" ${ln(3)}/><circle cx="-70" cy="-80" r="16" ${o(C.cream, 3)}/><path d="${twinkle(80, -80, 8)} ${twinkle(30, -100, 5)}" ${ln(3)}/>`,
  n_tiltplanet: (o, ln, C) => `<circle r="56" ${o(C.teal)}/><ellipse rx="20" ry="104" ${ln(10, C.sky)}/><ellipse rx="20" ry="104" ${ln(2.5)}/><path d="M0 -56 A56 56 0 0 1 0 56" fill="none"/><path d="M-130 0 L-70 0 M70 0 L130 0" stroke="${C.dark}" stroke-width="3" stroke-dasharray="8 6"/>
    <path d="M-20 -40 Q-36 -20 -34 0" ${ln(4, C.white)}/>`,
  n_ramp: (o, ln, C) => `<path d="M-120 80 L120 80 L120 -20 Z" ${o(C.grey)}/>${Array.from({ length: 10 }, (_, i) => `<path d="M${-100 + i * 22} ${80 - (i * 22 + 20) * .42} l6 6" ${ln(2)}/>`).join("")}
    <g transform="translate(30 6) rotate(-22.6)"><rect x="-30" y="-50" width="60" height="50" ${o(C.brown)}/></g><path d="M-10 -40 L-60 -20" ${ln(5, C.red)}/><path d="M-60 -20 l14 -10 M-60 -20 l14 6" ${ln(5, C.red)}/>${T(-80, -50, 34, C.dark, "?")}`,
  n_telescope: (o, ln, C) => `<g transform="rotate(-30)"><rect x="-80" y="-14" width="110" height="28" rx="4" ${o(C.brown)}/><rect x="30" y="-20" width="60" height="40" rx="4" ${o(C.gold)}/><rect x="-100" y="-8" width="24" height="16" ${o(C.gold, 4)}/></g>
    <path d="M-10 0 L-40 100 M-10 0 L20 100 M-10 0 L-10 100" ${ln(4)}/><circle cx="96" cy="-90" r="22" ${o(C.orange)}/>${[[60, -100], [80, -60], [110, -56], [124, -100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" ${o(C.white, 2)}/>`).join("")}`,
  n_orrery: (o, ln, C) => `<path d="M0 30 L0 100 M-40 100 L40 100" ${ln(6, C.gold)}/><circle cx="0" cy="0" r="30" ${o(C.yellow)}/>${[[0, 70, 0, C.grey, 8], [0, 0, 0, 0, 0]].slice(0, 1).map(() => "").join("")}
    ${[[-56, -30, 9, C.grey], [80, -10, 12, C.blue], [-70, 50, 10, C.red], [40, -90, 16, C.orange]].map(([x, y, r, c]) => `<path d="M0 0 L${x} ${y}" ${ln(3, C.gold)}/><circle cx="${x}" cy="${y}" r="${r}" ${o(c, 3)}/>`).join("")}<circle r="30" ${o(C.yellow)}/>${[40, 70, 100].map((r) => `<ellipse rx="${r}" ry="${r * .3}" fill="none" stroke="${C.gold}" stroke-width="2" stroke-dasharray="4 6"/>`).join("")}`,
  n_periodic: (o, ln, C) => `${Array.from({ length: 36 }, (_, i) => { const r = Math.floor(i / 9), c = i % 9; const gap = (r === 0 && c > 0 && c < 8) || (r === 1 && c > 1 && c < 4) || [12, 23, 31].includes(i); return gap ? "" : `<rect x="${-112 + c * 25}" y="${-70 + r * 34}" width="22" height="30" rx="3" ${o([C.red, C.yellow, C.sky, C.green][(c + r) % 4], 2.5)}/>`; }).join("")}
    ${[[12, "?"], [23, "?"], [31, "?"]].map(([i, t]) => `<rect x="${-112 + (i % 9) * 25}" y="${-70 + Math.floor(i / 9) * 34}" width="22" height="30" rx="3" fill="none" stroke="#111" stroke-width="2.5" stroke-dasharray="4 3"/>${T(-101 + (i % 9) * 25, -48 + Math.floor(i / 9) * 34, 18, C.dark, t)}`).join("")}`,
  n_peapod: (o, ln, C) => `<path d="M-110 20 Q-60 -40 40 -30 Q100 -24 120 -60 Q120 20 40 40 Q-40 60 -110 20 Z" ${o(C.green)}/><path d="M-100 16 Q-40 -10 50 -6 Q100 -10 116 -50" ${ln(3)}/>
    ${[-70, -36, -2, 32, 66].map((x) => `<circle cx="${x}" cy="${12 - (x + 70) * .08}" r="15" ${o(C.green, 4)}/>`).join("")}<path d="M-110 20 Q-124 30 -130 10" ${ln(5, C.green)}/>${leaf(o, C, -80, -60, -30, 1.3)}`,
  n_bloodcells: (o, ln, C) => `${[[-60, -40, 0], [30, -60, 30], [70, 20, -20], [-20, 30, 60], [-80, 60, 20]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="40" ry="26" ${o(C.red)}/><ellipse rx="22" ry="12" fill="none" stroke="#111" stroke-width="3"/></g>`).join("")}<circle cx="20" cy="80" r="20" ${o(C.white, 4)}/>`,
  n_sugarcubes: (o, ln, C) => `${[[-60, 40], [-20, 40], [-40, 6]].map(([x, y]) => `<path d="M${x - 18} ${y} l36 0 l0 34 l-36 0 Z" ${o(C.white, 4)}/><path d="M${x - 18} ${y} l10 -8 l36 0 l-10 8 M${x + 18} ${y + 34} l10 -8 l0 -34" ${o(C.white, 3)}/>`).join("")}
    <g transform="translate(60 -10) rotate(30)"><rect x="-12" y="-70" width="24" height="90" rx="3" ${o(C.sky)}/>${[-50, -34, -18, -2].map((y) => `<path d="M-12 ${y} l10 0" ${ln(2)}/>`).join("")}<path d="M0 20 L0 50" ${ln(3)}/><rect x="-20" y="-80" width="40" height="10" ${o(C.grey, 3)}/><path d="M0 -80 L0 -96 M-12 -96 L12 -96" ${ln(5)}/></g>`,
  n_jar: (o, ln, C) => `<path d="M-60 -60 L60 -60 L60 90 Q60 100 50 100 L-50 100 Q-60 100 -60 90 Z" ${o(C.sky)}/><rect x="-70" y="-80" width="140" height="24" rx="4" ${o(C.grey)}/>
    <path d="M-30 10 Q-40 -30 0 -30 Q40 -30 30 10 Q20 50 0 60 Q-20 50 -30 10 Z" ${o(C.red)}/>${T(0, 22, 40, C.white, "?")}<rect x="-70" y="40" width="40" height="24" rx="3" ${o(C.cream, 3)}/>`,
  n_brain: (o, ln, C) => `<path d="M-90 10 Q-110 -60 -40 -80 Q0 -100 50 -80 Q110 -60 100 10 Q96 40 60 44 L-60 44 Q-96 40 -90 10 Z" ${o(C.pink)}/>
    <path d="M-60 -50 Q-40 -30 -60 -10 M-20 -70 Q0 -50 -20 -30 Q0 -10 -30 10 M30 -70 Q20 -40 40 -20 M70 -40 Q50 -20 70 0 M0 0 Q20 20 0 36" ${ln(4)}/>
    <path d="M30 44 Q40 90 80 80 Q110 60 90 40 Z" ${o(C.purple)}/><path d="M50 56 Q70 66 90 56 M46 70 Q66 78 84 70" ${ln(3)}/><path d="M10 44 L14 100" ${ln(14, C.pink)}/><path d="M10 44 L14 100" ${ln(3)}/>`,
  n_tooth: (o, ln, C) => `<path d="M-60 -70 Q-30 -90 0 -70 Q30 -90 60 -70 Q80 -40 60 0 Q50 30 46 80 Q40 100 24 80 Q14 40 0 30 Q-14 40 -24 80 Q-40 100 -46 80 Q-50 30 -60 0 Q-80 -40 -60 -70 Z" ${o(C.white)}/>
    <path d="M-40 -60 Q-30 -70 -16 -64" ${ln(4, C.sky)}/>${T(0, -10, 40, C.dark, "?")}<path d="${twinkle(80, -80, 10)}" ${ln(4)}/>`,
  n_eye: (o, ln, C) => `<path d="M-120 0 Q0 -100 120 0 Q0 100 -120 0 Z" ${o(C.white)}/><circle r="46" ${o(C.blue)}/><circle r="20" fill="#111"/><circle cx="-12" cy="-14" r="8" fill="#fff"/><path d="M-36 -40 Q0 -64 36 -40" ${ln(4, C.sky)}/>`,
  n_bandaid: (o, ln, C) => `<g transform="rotate(-30)"><rect x="-110" y="-30" width="220" height="60" rx="30" ${o(C.orange)}/><rect x="-36" y="-22" width="72" height="44" rx="6" ${o(C.cream)}/>${[[-70, -10], [-80, 8], [-60, 10], [70, -10], [80, 8], [60, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#111"/>`).join("")}</g>${[[-80, -80, 10], [90, 70, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${o(C.red, 3)}/>`).join("")}`,
  n_knee: (o, ln, C) => `<path d="M-90 -100 L-30 -10 Q-10 20 20 0 L90 -40" ${ln(44, C.orange)}/><path d="M-90 -100 L-30 -10 Q-10 20 20 0 L90 -40" ${ln(36, C.cream)}/><ellipse cx="-14" cy="10" rx="24" ry="20" ${o(C.white)}/>${T(-14, 20, 28, C.dark, "?")}
    <path d="M90 -40 L120 -40 L130 -20 L96 -14 Z" ${o(C.cream)}/>`,
  n_milk: (o, ln, C) => `<path d="M-50 -80 L50 -80 L40 90 L-40 90 Z" ${o(C.white)}/><path d="M-50 -80 L50 -80 L48 -50 Q0 -40 -48 -50 Z" ${o(C.sky, 3)}/><path d="M-34 -20 L-30 70" ${ln(5, C.sky)}/>
    <path d="M60 30 L110 30 L110 90 L60 90 Z" ${o(C.blue)}/><path d="M60 30 L72 0 L98 0 L110 30" ${o(C.white)}/><rect x="72" y="46" width="26" height="20" ${o(C.white, 3)}/>`,
  n_cradle: (o, ln, C) => `<path d="M-100 80 Q0 120 100 80" ${ln(10, C.brown)}/><path d="M-90 -20 L90 -20 L80 60 L-80 60 Z" ${o(C.brown)}/>${[-60, -30, 0, 30, 60].map((x) => `<path d="M${x} -20 L${x * .9} 60" ${ln(3)}/>`).join("")}
    <path d="M-80 -20 Q-80 -60 -40 -60 Q-20 -40 -20 -20" ${o(C.pink, 4)}/><path d="M-60 -20 Q0 -46 70 -20" ${o(C.cream, 4)}/>${T(70, -60, 40, C.dark, "?")}`,
  n_chrysalis: (o, ln, C) => `<path d="M-120 -90 L120 -90" ${ln(10, C.brown)}/><path d="M0 -90 L0 -70" ${ln(3)}/><path d="M0 -70 Q30 -50 26 0 Q20 50 0 80 Q-20 50 -26 0 Q-30 -50 0 -70 Z" ${o(C.green)}/>
    <path d="M-20 -20 Q0 -10 20 -20 M-22 10 Q0 20 22 10 M-14 40 Q0 48 14 40" ${ln(3)}/>${[[-26, -10], [18, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${C.gold}"/>`).join("")}${leaf(o, C, 40, -84, -10, 1.4)}`,
  n_footprint: (o, ln, C) => `<path d="M-130 90 Q0 70 130 90" ${ln(6, C.yellow)}/><circle cx="-30" cy="10" r="64" ${o(C.grey)}/>${[[-80, -40], [-56, -60], [-26, -66], [4, -60]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="9" ${o(C.cream, 3)}/>`).join("")}
    <path d="M70 70 Q60 30 80 20 Q100 24 96 60 Q94 80 80 82 Q70 80 70 70 Z" ${o(C.cream)}/>${T(90, -40, 50, C.dark, "?")}`,
  n_measure: (o, ln, C) => `<path d="M-130 90 Q0 76 130 90" ${ln(6, C.yellow)}/><rect x="40" y="-120" width="34" height="210" ${o(C.yellow)}/>${Array.from({ length: 11 }, (_, i) => `<path d="M40 ${-110 + i * 20} l${i % 2 ? 10 : 18} 0" ${ln(3)}/>`).join("")}
    <path d="M-100 90 L-100 20 M-100 30 Q-130 20 -120 0 Q-80 -10 -60 10 Q-60 30 -100 30" ${o(C.green)}/><path d="M-100 90 L-100 20" ${ln(8, C.brown)}/>${T(-30, -40, 64, C.dark, "?")}`,
  n_flower: (o, ln, C) => `<path d="M0 110 Q-10 40 10 0" ${ln(6, C.green)}/>${leaf(o, C, 0, 60, 200, 1.4)}<path d="M10 0 Q-30 -40 -10 -90 Q10 -60 20 -96 Q40 -50 10 0 Z" ${o(C.red)}/><path d="M10 0 Q40 -30 70 -40" ${ln(4)}/>
    <path d="M-50 -10 q-30 0 -40 -20 M-46 10 q-34 6 -50 -6 M-40 30 q-26 10 -46 6" ${ln(4, C.sky)}/><path d="M-96 -36 l-6 8 l10 2 M-100 2 l-8 6 l10 4" ${ln(3, C.sky)}/>${T(80, 80, 50, C.dark, "?")}`,
  n_branchhang: (o, ln, C) => `<path d="M-130 -60 Q0 -80 130 -50" ${ln(14, C.brown)}/>${leaf(o, C, -80, -70, -60, 1.2)}${leaf(o, C, 60, -64, -120, 1.2)}
    <circle cx="0" cy="40" r="54" ${o(C.cream)}/><path d="M0 -60 L0 40" ${ln(4)}/>${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => `<path d="M${(Math.sin(a * Math.PI / 180) * 44).toFixed(1)} ${(40 - Math.cos(a * Math.PI / 180) * 44).toFixed(1)} l${(Math.sin(a * Math.PI / 180) * 6).toFixed(1)} ${(-Math.cos(a * Math.PI / 180) * 6).toFixed(1)}" ${ln(3)}/>`).join("")}
    <path d="M0 40 L0 12 M0 40 L8 50" ${ln(5)}/>${T(80, 20, 22, C.dark, "z")}${T(96, 0, 28, C.dark, "z")}${T(116, -24, 34, C.dark, "z")}`,
  n_warnsign: (o, ln, C) => `<path d="M-130 70 Q-90 60 -50 70 T30 70 T130 70 L130 110 L-130 110 Z" ${o(C.sky)}/><path d="M-30 110 L-30 -10" ${ln(8, C.grey)}/>
    <path d="M-30 -110 L40 10 L-100 10 Z" ${o(C.yellow)}/>${T(-30, -6, 70, C.dark, "!")}<path d="M60 70 L60 -50" ${ln(5)}/><path d="M60 -50 L110 -40 L60 -26 Z" ${o(C.red, 3)}/><path d="M60 -26 L110 -16 L60 -2 Z" ${o(C.yellow, 3)}/>`,
  n_spines: (o, ln, C) => `<path d="M-130 90 Q0 76 130 90" ${ln(6, C.green)}/><path d="M-90 80 Q-100 0 -20 -20 Q60 -30 90 30 L110 50 L84 54 Q80 80 60 80 Z" ${o(C.brown)}/>
    ${Array.from({ length: 16 }, (_, i) => { const x = -80 + (i % 8) * 20, y = -10 + Math.floor(i / 8) * 34 + Math.abs(x) * .1; return `<path d="M${x} ${y} L${x - 6} ${y - 30}" ${ln(5, C.cream)}/><path d="M${x} ${y} L${x - 6} ${y - 30}" ${ln(1.5)}/>`; }).join("")}<circle cx="82" cy="36" r="3" fill="#000"/>`,
  n_snake: (o, ln, C) => `<path d="M-110 70 Q-70 30 -30 60 Q10 90 30 50 Q50 10 10 -10 Q-30 -30 0 -60 Q30 -80 70 -60" ${ln(30)}/><path d="M-110 70 Q-70 30 -30 60 Q10 90 30 50 Q50 10 10 -10 Q-30 -30 0 -60 Q30 -80 70 -60" ${ln(22, C.brown)}/>
    <ellipse cx="80" cy="-60" rx="24" ry="16" ${o(C.brown)}/><circle cx="86" cy="-66" r="3" fill="#000"/><path d="M104 -58 L122 -58 M116 -58 L124 -64 M116 -58 L124 -52" ${ln(3, C.red)}/>`,
  n_scales: (o, ln, C) => `${oval("scales", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.green}"/>${Array.from({ length: 48 }, (_, i) => { const r = Math.floor(i / 8), c = i % 8; return `<path d="M${-130 + c * 36 + (r % 2) * 18} ${-100 + r * 36} q18 22 36 0" ${ln(3)}/>`; }).join("")}`)}
    <g transform="rotate(-10)"><rect x="-120" y="40" width="240" height="30" ${o(C.yellow)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M${-110 + i * 20} 40 l0 ${i % 2 ? 10 : 18}" ${ln(3)}/>`).join("")}</g>`,
  n_leaves: (o, ln, C) => `${[[-40, 0, -40, 2.4], [40, -20, 30, 2.2], [0, 50, 100, 2]].map(([x, y, r, s]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-30 0 Q0 -24 30 0 Q0 24 -30 0 Z" ${o(C.green, 2)}/><path d="M-30 0 L30 0 M-10 0 l8 -8 M6 0 l8 -8 M-10 0 l8 8 M6 0 l8 8" ${ln(1.4)}/></g>`).join("")}
    <circle cx="90" cy="-90" r="20" ${o(C.yellow)}/>`,
  n_sandwich: (o, ln, C) => `<path d="M-100 40 L100 -20 L100 0 L-100 60 Z" ${o(C.yellow)}/><path d="M-100 30 Q-80 20 -60 30 T-20 20 T20 10 T60 0 T100 -30" ${ln(8, C.green)}/>
    <path d="M-100 20 L100 -40 L100 -20 L-100 40 Z" ${o(C.red, 4)}/><path d="M-110 10 Q-110 -30 0 -60 Q110 -90 110 -50 L110 -40 L-110 20 Z" ${o(C.cream)}/><path d="M-110 70 L110 10 L110 30 L-110 90 Z" ${o(C.cream)}/>`,
  n_bloom: (o, ln, C) => `${Array.from({ length: 6 }, (_, i) => `<ellipse cx="0" cy="-60" rx="30" ry="54" transform="rotate(${i * 60})" ${o(C.pink)}/>`).join("")}<circle r="26" ${o(C.yellow)}/>
    ${[-30, -10, 10, 30].map((x, i) => `<path d="M${x * .3} 0 L${x} -50" ${ln(3)}/><ellipse cx="${x}" cy="-54" rx="6" ry="9" ${o(C.orange, 3)}/>`).join("")}`,
  n_mushrooms: (o, ln, C) => `<path d="M-130 90 Q0 70 130 90" ${ln(6, C.brown)}/>${[[-40, 1.2, C.red], [60, .8, C.orange]].map(([x, s, c]) => `<g transform="translate(${x} 86) scale(${s})"><path d="M-16 0 L-12 -60 L12 -60 L16 0 Z" ${o(C.cream)}/><path d="M-60 -56 Q-60 -110 0 -112 Q60 -110 60 -56 Z" ${o(c)}/>${[[-30, -80], [10, -96], [30, -70]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="7" ${o(C.white, 2)}/>`).join("")}</g>`).join("")}`,
  n_sunearth: (o, ln, C) => `<circle cx="-90" cy="-80" r="34" ${o(C.yellow)}/>${[-50, -30, -10].map((d) => `<path d="M-60 ${-60 - d * .3} L${-10 + d} ${-10 - d * .2}" ${ln(4, C.orange)}/>`).join("")}
    <circle cx="50" cy="40" r="56" ${o(C.blue)}/><path d="M20 10 Q40 0 50 20 Q30 40 14 30 Z M60 50 Q80 40 90 60 Q70 80 56 70 Z" ${o(C.green, 3)}/><path d="M-30 -10 A92 92 0 0 1 140 0" ${ln(8, C.sky)}/>`,
  n_layers: (o, ln, C) => `<circle r="100" ${o(C.green)}/><path d="M0 0 L0 -100 A100 100 0 0 1 100 0 Z" fill="${C.brown}" stroke="#111" stroke-width="5"/><path d="M0 0 L0 -82 A82 82 0 0 1 82 0 Z" ${o(C.orange, 4)}/><path d="M0 0 L0 -54 A54 54 0 0 1 54 0 Z" ${o(C.yellow, 4)}/>
    <path d="M0 0 L0 -26 A26 26 0 0 1 26 0 Z" ${o(C.red, 4)}/><path d="M12 -12 L70 70" ${ln(3)}/>${T(80, 92, 34, C.dark, "?")}`,
  n_strata: (o, ln, C) => oval("strata", ln, `${[[-120, C.sky], [-50, C.yellow], [-20, C.orange], [10, C.brown], [40, C.cream], [70, C.red], [100, C.grey]].map(([y, c], i) => `<path d="M-140 ${y} Q-60 ${y - 10 + (i % 2) * 14} 0 ${y} T140 ${y - 6} L140 140 L-140 140 Z" ${o(c, 3)}/>`).join("")}<path d="M-40 54 q8 -10 16 0 q-8 10 -16 0 Z" ${o(C.white, 2)}/>`),
  n_scratch: (o, ln, C) => `<path d="M-60 -20 L-30 -60 L30 -60 L60 -20 L0 60 Z" ${o(C.purple)}/><path d="M-60 -20 L60 -20 M-30 -60 L-16 -20 L0 60 L16 -20 L30 -60" ${ln(3)}/>
    <path d="M40 30 L100 90" ${ln(10, C.grey)}/><path d="M36 26 L40 30" ${ln(5)}/>${[[-90, 70, 1], [-70, 80, 2], [-80, 90, 3]].map(([x, y]) => `<path d="M${x} ${y} l40 -6" ${ln(2)}/>`).join("")}${[1, 5, 10].map((n, i) => T(-70 + i * 60, -86, 22, C.dark, String(n))).join("")}`,
  n_redrock: (o, ln, C) => `<path d="M-130 70 Q0 56 130 70 L130 110 L-130 110 Z" ${o(C.orange)}/><path d="M-110 70 Q-104 10 -60 -10 Q0 -30 60 -14 Q104 0 110 70 Z" ${o(C.red)}/>${[-60, -20, 20, 60].map((x) => `<path d="M${x} -16 Q${x + 4} 20 ${x - 4} 66" ${ln(3)}/>`).join("")}
    <circle cx="70" cy="-80" r="22" ${o(C.yellow)}/>${[-120, 110].map((x) => `<path d="M${x} 74 l0 -20 M${x - 8} 62 l8 -8 l8 8" ${ln(3, C.green)}/>`).join("")}`,
  n_fossil: (o, ln, C) => `<path d="M-110 -70 Q0 -110 110 -60 L120 80 Q0 110 -120 80 Z" ${o(C.cream)}/><path d="M0 0 m-6 0 a6 6 0 0 1 12 0 a12 12 0 0 1 -24 0 a20 20 0 0 1 40 0 a30 30 0 0 1 -60 0 a42 42 0 0 1 84 0 a54 54 0 0 1 -108 0" ${ln(5, C.brown)}/>
    ${[0, 30, 60, 90, 120, 150].map((a) => `<path d="M${(Math.cos(a * Math.PI / 180) * 20).toFixed(1)} ${(Math.sin(a * Math.PI / 180) * -20).toFixed(1)} L${(Math.cos(a * Math.PI / 180) * 50).toFixed(1)} ${(Math.sin(a * Math.PI / 180) * -50).toFixed(1)}" ${ln(2)}/>`).join("")}<path d="M60 60 L100 30" ${ln(6, C.grey)}/>`,
  n_jigsaw: (o, ln, C) => oval("jigsaw", ln, `<circle r="110" ${o(C.blue)}/><path d="M-100 -60 Q-60 -90 -20 -60 Q-10 -20 -40 10 Q-30 50 -60 70 Q-90 40 -80 0 Q-110 -20 -100 -60 Z" ${o(C.green)}/><path d="M0 -70 Q50 -90 90 -60 Q110 -20 80 0 Q100 40 70 70 Q40 60 20 30 Q-10 0 0 -70 Z" ${o(C.yellow)}/>
    <path d="M-40 -100 L-20 -100 M40 100 L60 100" ${ln(3)}/><path d="M-20 -10 L10 -10 M0 -20 L10 -10 L0 0" ${ln(4, C.white)}/>`),
  n_fscale: (o, ln, C) => `${["F0", "F1", "F2", "F3", "F4", "F5"].map((t, i) => `<rect x="${-114 + i * 38}" y="${20 - i * 16}" width="34" height="${60 + i * 16}" rx="4" ${o([C.green, C.yellow, C.orange, C.red, C.purple, C.dark][i], 4)}/>${T(-97 + i * 38, 70, 16, C.white, t)}`).join("")}
    ${cloud(o, 40, -80, 26, C)}<path d="M-120 96 L120 96" ${ln(5)}/>`,
  n_stormcloud: (o, ln, C) => `<path d="M-100 20 Q-120 -20 -80 -30 Q-80 -90 -20 -96 Q10 -130 50 -100 Q110 -110 104 -40 Q130 -10 100 20 Z" ${o(C.grey)}/><path d="M-110 -110 L120 -110" ${ln(4)}/>
    <path d="M-10 20 L-30 70 L-6 64 L-24 110 L30 46 L4 52 L20 20 Z" ${o(C.yellow)}/>${[-70, 60, 80].map((x) => `<path d="M${x} 34 l-6 16 M${x + 14} 30 l-6 16" ${ln(3, C.blue)}/>`).join("")}`,
  n_testtube: (o, ln, C) => `<g transform="rotate(16)"><path d="M-24 -100 L-24 60 Q-24 90 0 90 Q24 90 24 60 L24 -100" ${o(C.white)}/><path d="M-24 0 L24 0 L24 60 Q24 90 0 90 Q-24 90 -24 60 Z" ${o(C.yellow, 4)}/></g>
    <g transform="translate(70 -10) rotate(-10)"><rect x="-14" y="-70" width="28" height="140" ${o(C.blue)}/><rect x="-14" y="10" width="28" height="60" ${o(C.cream)}/>${T(0, 50, 28, C.dark, "?")}</g>`,
  n_lungs: (o, ln, C) => `<path d="M0 -100 L0 -30 M0 -30 L-30 -10 M0 -30 L30 -10" ${ln(10, C.grey)}/>${[-1, 1].map((s) => `<path d="M${s * 14} -40 Q${s * 90} -70 ${s * 90} 20 Q${s * 90} 90 ${s * 40} 86 Q${s * 10} 80 ${s * 14} -40 Z" ${o(C.pink)}/><path d="M${s * 30} -10 Q${s * 50} 20 ${s * 40} 50 M${s * 40} 10 Q${s * 66} 20 ${s * 70} 40" ${ln(3)}/>`).join("")}`,
  n_fizz: (o, ln, C) => `<path d="M-50 -60 L50 -60 L40 100 L-40 100 Z" ${o(C.white)}/><path d="M-48 -30 L48 -30 L40 100 L-40 100 Z" ${o(C.orange, 4)}/>${[[-20, 60], [10, 30], [-10, 0], [20, 70], [0, -20], [-26, 30], [24, 0]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${4 + Math.abs(x) % 4}" ${o(C.white, 2)}/>`).join("")}
    <path d="M20 -60 L40 -110" ${ln(8, C.red)}/>${[[-40, -80], [-10, -96], [50, -76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" ${o(C.white, 2)}/>`).join("")}`,
  n_spiral: (o, ln, C) => `${[0, 1].map((k) => `<path d="${Array.from({ length: 60 }, (_, i) => { const t = i / 59 * 3.4 * Math.PI, r = 8 + t * 8; return `${i ? "L" : "M"}${(Math.cos(t + k * Math.PI) * r * 1.2).toFixed(1)} ${(Math.sin(t + k * Math.PI) * r * .6).toFixed(1)}`; }).join(" ")}" ${ln(12, C.purple)}/>`).join("")}<ellipse rx="20" ry="12" ${o(C.cream, 3)}/>
    ${[[-100, -80], [90, -70], [100, 80], [-90, 76]].map(([x, y]) => `<path d="${twinkle(x, y, 8)}" ${ln(3)}/>`).join("")}`,
  n_beam: (o, ln, C) => `<g transform="rotate(-20)"><rect x="-120" y="-16" width="60" height="32" rx="6" ${o(C.grey)}/><path d="M-60 -20 L-50 -28 L-50 28 L-60 20 Z" ${o(C.grey, 4)}/><path d="M-50 -20 L100 -50 L100 50 L-50 20 Z" fill="${C.yellow}" opacity=".5"/></g>
    <path d="${star(100, -40, 22)}" ${o(C.yellow, 4)}/>${T(10, 80, 50, C.dark, "?")}`,
  n_mirror: (o, ln, C) => { const hx = (x, y) => `<path d="M${x} ${y - 20} L${x + 17} ${y - 10} L${x + 17} ${y + 10} L${x} ${y + 20} L${x - 17} ${y + 10} L${x - 17} ${y - 10} Z" ${o(C.gold, 3)}/>`;
    return [[0, 0], [0, -40], [0, 40], [-34, -20], [34, -20], [-34, 20], [34, 20], [-34, -60], [34, -60], [-34, 60], [34, 60], [-68, 0], [68, 0], [-68, -40], [68, -40], [-68, 40], [68, 40], [0, -80]].map(([x, y]) => hx(x, y)).join("") + `<path d="M-100 90 L100 90" ${ln(10, C.purple)}/><path d="M0 0 L0 -20" ${ln(3)}/>`; },
  n_astronaut: (o, ln, C) => `<path d="M-80 110 Q-80 40 0 40 Q80 40 80 110 Z" ${o(C.white)}/><circle cx="0" cy="-20" r="64" ${o(C.white)}/><path d="M-46 -30 Q-46 -66 0 -66 Q46 -66 46 -30 Q46 10 0 10 Q-46 10 -46 -30 Z" ${o(C.dark)}/>
    <path d="M-30 -50 Q-20 -60 -6 -58" ${ln(5, C.white)}/><rect x="-14" y="64" width="28" height="20" rx="3" ${o(C.blue, 3)}/>${[[-100, -80], [100, -60], [90, 40]].map(([x, y]) => `<path d="${twinkle(x, y, 8)}" ${ln(3)}/>`).join("")}`,
  n_bandplanet: (o, ln, C) => `<circle r="92" ${o(C.cream)}/>${[-60, -30, 10, 44, 70].map((y, i) => `<path d="M${-Math.sqrt(92 * 92 - y * y).toFixed(0)} ${y} Q0 ${y + 10} ${Math.sqrt(92 * 92 - y * y).toFixed(0)} ${y}" ${ln(i % 2 ? 10 : 6, i % 2 ? C.orange : C.brown)}/>`).join("")}<ellipse cx="30" cy="30" rx="26" ry="14" ${o(C.red, 4)}/>`,
  n_marsmoons: (o, ln, C) => `<circle cx="-30" cy="20" r="76" ${o(C.red)}/><path d="M-70 -10 q20 -10 30 10 M-10 50 q20 -6 30 10" ${ln(4)}/><ellipse cx="80" cy="-70" rx="20" ry="14" ${o(C.grey, 4)}/><ellipse cx="100" cy="60" rx="12" ry="9" ${o(C.grey, 4)}/>
    ${T(80, -64, 18, C.dark, "?")}${T(100, 66, 14, C.dark, "?")}`,
  n_geiger: (o, ln, C) => `<rect x="-90" y="-40" width="120" height="100" rx="12" ${o(C.yellow)}/><circle cx="-30" cy="0" r="30" ${o(C.cream)}/><path d="M-30 0 L-10 -20" ${ln(4)}/><path d="M-54 6 A26 26 0 0 1 -6 6" ${ln(2)}/>
    <path d="M30 20 Q70 20 70 60" ${ln(5)}/><rect x="56" y="56" width="28" height="56" rx="8" ${o(C.grey)}/>${T(80, -60, 22, C.dark, "click")}${T(30, -90, 18, C.dark, "click")}`,
  n_flask: (o, ln, C) => `<path d="M-20 -100 L20 -100 L20 -30 L80 80 Q86 96 66 96 L-66 96 Q-86 96 -80 80 L-20 -30 Z" ${o(C.white)}/><path d="M-50 30 L50 30 L80 80 Q86 96 66 96 L-66 96 Q-86 96 -80 80 Z" ${o(C.green, 4)}/>
    ${[[-20, 60], [10, 50], [30, 74], [-40, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" ${o(C.white, 2)}/>`).join("")}<rect x="-26" y="-110" width="52" height="14" rx="3" ${o(C.grey, 3)}/>${[[-50, -60], [50, -76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" ${o(C.green, 3)}/>`).join("")}`,
  n_thermometer: (o, ln, C) => `<rect x="-14" y="-110" width="28" height="170" rx="14" ${o(C.white)}/><circle cx="0" cy="70" r="30" ${o(C.blue)}/><rect x="-6" y="40" width="12" height="20" fill="${C.blue}"/>
    ${Array.from({ length: 8 }, (_, i) => `<path d="M14 ${-90 + i * 18} l14 0" ${ln(3)}/>`).join("")}<path d="M-80 -60 l0 -30 M-90 -76 l20 0" ${ln(4, C.sky)}/>${T(-70, 10, 50, C.dark, "?")}`,
  n_wifi: (o, ln, C) => `${[90, 62, 34].map((r) => `<path d="M${-r} ${30 - r * .2} A${r * 1.2} ${r * 1.2} 0 0 1 ${r} ${30 - r * .2}" ${ln(14, C.sky)}/><path d="M${-r} ${30 - r * .2} A${r * 1.2} ${r * 1.2} 0 0 1 ${r} ${30 - r * .2}" ${ln(3)}/>`).join("")}<circle cx="0" cy="40" r="14" ${o(C.sky)}/>
    <path d="M-90 100 L-60 60 L-30 100 Z" ${o(C.grey, 4)}/><path d="M-60 60 L-60 30" ${ln(4)}/><ellipse cx="-60" cy="28" rx="20" ry="8" ${o(C.white, 3)}/>`,
  /* ---------- geography ---------- */
  n_column: (o, ln, C) => `<rect x="-60" y="-100" width="120" height="20" ${o(C.white)}/><path d="M-66 -100 Q-80 -110 -70 -120 Q-60 -116 -56 -106 M66 -100 Q80 -110 70 -120 Q60 -116 56 -106" ${ln(5)}/>
    <rect x="-44" y="-80" width="88" height="160" ${o(C.white)}/>${[-28, -10, 10, 28].map((x) => `<path d="M${x} -76 L${x} 76" ${ln(3)}/>`).join("")}<rect x="-60" y="80" width="120" height="20" ${o(C.white)}/>
    <path d="M60 -40 Q110 -60 120 -110" ${ln(4, C.brown)}/>${[[76, -50, -20], [94, -64, -40], [106, -84, -60], [84, -40, 20], [104, -60, 0]].map(([x, y, r]) => leaf(o, C, x, y, r, .8)).join("")}<circle cx="110" cy="-40" r="7" ${o(C.dark, 3)}/>`,
  n_tram: (o, ln, C) => `<path d="M-130 100 L130 40" ${ln(6)}/><g transform="rotate(-13)"><rect x="-80" y="-40" width="160" height="100" rx="14" ${o(C.yellow)}/><rect x="-80" y="30" width="160" height="16" ${o(C.cream, 3)}/>
    ${[-64, -28, 8, 44].map((x) => `<rect x="${x}" y="-24" width="26" height="36" rx="4" ${o(C.sky, 3)}/>`).join("")}<path d="M0 -40 L0 -70 L-30 -100 M0 -70 L30 -100" ${ln(4)}/>${[-50, 50].map((x) => `<circle cx="${x}" cy="66" r="10" ${o(C.dark, 3)}/>`).join("")}</g>`,
  n_islands: (o, ln, C) => oval("islands", ln, `${sea(o, ln, C, -130)}${[[-70, -40, 40], [40, -60, 30], [70, 40, 46], [-50, 60, 30], [0, 0, 22]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .6}" ${o(C.green)}/><rect x="${x - 6}" y="${y - r * .5}" width="12" height="12" ${o(C.red, 2)}/>`).join("")}
    ${[[-30, -20, 20, -20], [20, 20, 40, 20]].map(([a, b, c, d]) => `<path d="M${a} ${b} L${c} ${d}" ${ln(4, C.white)}/>`).join("")}`),
  n_mermaid: (o, ln, C) => `<path d="M-60 100 L60 100 L50 70 L-50 70 Z" ${o(C.grey)}/><path d="M-20 70 Q-60 30 -20 0 Q10 -20 0 -50" ${o(C.teal)}/><path d="M-20 70 Q-60 30 -20 0" ${ln(4)}/><path d="M-40 70 L-70 50 L-60 80 Z" ${o(C.teal, 4)}/>
    <path d="M0 -50 L20 -70 L10 -40 Z" ${o(C.cream, 3)}/><circle cx="4" cy="-72" r="14" ${o(C.cream)}/><path d="M20 -60 L60 -90 M30 -54 L70 -60" ${ln(4)}/><ellipse cx="62" cy="-74" rx="10" ry="30" transform="rotate(30 62 -74)" ${o(C.gold)}/>
    <path d="M-30 -10 L-80 -50" ${ln(5, C.grey)}/>`,
  n_bear: (o, ln, C) => `<path d="M-130 90 Q0 76 130 90" ${ln(6, C.green)}/><ellipse cx="0" cy="30" rx="80" ry="50" ${o(C.brown)}/>${[-50, -20, 30, 56].map((x) => `<rect x="${x - 12}" y="60" width="24" height="30" rx="8" ${o(C.brown, 4)}/>`).join("")}
    <circle cx="70" cy="-20" r="34" ${o(C.brown)}/><circle cx="56" cy="-50" r="10" ${o(C.brown, 4)}/><circle cx="88" cy="-50" r="10" ${o(C.brown, 4)}/><ellipse cx="90" cy="-10" rx="14" ry="10" ${o(C.cream, 3)}/><circle cx="96" cy="-14" r="4" fill="#000"/><circle cx="76" cy="-26" r="3.5" fill="#000"/>`,
  n_canalhouses: (o, ln, C) => `${sea(o, ln, C, 60)}${[[-104, C.red, 90], [-56, C.brown, 110], [-8, C.orange, 96], [40, C.dark, 120], [88, C.green, 100]].map(([x, c, h]) => `<path d="M${x} 60 L${x} ${60 - h + 20} L${x + 8} ${60 - h + 20} L${x + 8} ${60 - h + 8} L${x + 16} ${60 - h + 8} L${x + 16} ${60 - h} L${x + 32} ${60 - h} L${x + 32} ${60 - h + 8} L${x + 40} ${60 - h + 8} L${x + 40} ${60 - h + 20} L${x + 48} ${60 - h + 20} L${x + 48} 60 Z" ${o(c, 4)}/>${[0, 1].map((r) => `<rect x="${x + 10}" y="${70 - h + 30 + r * 30}" width="10" height="14" ${o(C.white, 2)}/><rect x="${x + 28}" y="${70 - h + 30 + r * 30}" width="10" height="14" ${o(C.white, 2)}/>`).join("")}`).join("")}`,
  n_hibiscus: (o, ln, C) => `${Array.from({ length: 5 }, (_, i) => `<path d="M0 0 Q-50 -40 -20 -90 Q0 -100 20 -90 Q50 -40 0 0 Z" transform="rotate(${i * 72})" ${o(C.red)}/>`).join("")}<circle r="14" ${o(C.yellow)}/><path d="M0 0 L40 -60" ${ln(5, C.yellow)}/>${[[40, -60], [48, -54], [34, -68]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" ${o(C.orange, 2)}/>`).join("")}`,
  n_jeepney: (o, ln, C) => `<path d="M-120 90 L120 90" ${ln(6)}/><path d="M-110 50 L-110 -30 Q-110 -50 -90 -50 L60 -50 L80 -20 L110 -10 L110 50 Z" ${o(C.blue)}/><rect x="-110" y="-70" width="170" height="20" rx="4" ${o(C.red)}/>
    ${[-96, -62, -28, 6].map((x) => `<rect x="${x}" y="-36" width="28" height="30" rx="4" ${o(C.sky, 3)}/>`).join("")}<path d="M-110 20 L110 20" ${ln(8, C.yellow)}/>${[-70, 70].map((x) => `<circle cx="${x}" cy="54" r="22" ${o(C.dark)}/><circle cx="${x}" cy="54" r="8" ${o(C.grey, 3)}/>`).join("")}<path d="M84 -30 L104 -60 L118 -60" ${ln(4, C.grey)}/><circle cx="110" cy="-66" r="8" ${o(C.gold, 3)}/>`,
  n_palms: (o, ln, C) => `${sea(o, ln, C, 60)}<path d="M-130 70 Q0 40 130 70 L130 130 L-130 130 Z" ${o(C.yellow)}/>${[[-50, -1], [40, 1]].map(([x, s]) => `<path d="M${x} 60 Q${x + s * 20} -10 ${x + s * 4} -70" ${ln(10, C.brown)}/>${[200, 250, 300, 340, 20].map((r) => `<path d="M${x + s * 4} -70 q${(Math.cos(r * Math.PI / 180) * 30).toFixed(0)} ${(Math.sin(r * Math.PI / 180) * 30 - 10).toFixed(0)} ${(Math.cos(r * Math.PI / 180) * 54).toFixed(0)} ${(Math.sin(r * Math.PI / 180) * 54 + 10).toFixed(0)}" ${ln(9, C.green)}/>`).join("")}`).join("")}<circle cx="90" cy="-90" r="20" ${o(C.yellow)}/>`,
  n_lotus: (o, ln, C) => `<path d="M-110 70 Q0 96 110 70" ${ln(5, C.blue)}/>${[[-60, 30, -50], [60, 30, 50], [-30, 10, -20], [30, 10, 20], [0, 0, 0]].map(([x, y, r]) => `<path d="M0 50 Q-30 -10 0 -70 Q30 -10 0 50 Z" transform="translate(${x * .6} ${y * .4}) rotate(${r} 0 50)" ${o(C.pink)}/>`).join("")}
    <ellipse cx="0" cy="56" rx="90" ry="14" ${o(C.green)}/>`,
  n_lanterns: (o, ln, C) => `<path d="M-130 -100 Q0 -60 130 -100" ${ln(4)}/>${[[-80, -86], [0, -70], [80, -86]].map(([x, y]) => `<path d="M${x} ${y} L${x} ${y + 14}" ${ln(4)}/><rect x="${x - 20}" y="${y + 14}" width="40" height="10" ${o(C.gold, 3)}/><ellipse cx="${x}" cy="${y + 60}" rx="36" ry="40" ${o(C.red)}/>${[-20, 0, 20].map((d) => `<path d="M${x + d} ${y + 22} Q${x + d * 1.8} ${y + 60} ${x + d} ${y + 98}" ${ln(2.5)}/>`).join("")}<rect x="${x - 20}" y="${y + 98}" width="40" height="10" ${o(C.gold, 3)}/><path d="M${x} ${y + 108} L${x} ${y + 134}" ${ln(4, C.gold)}/>`).join("")}`,
  n_sombrero: (o, ln, C) => `<ellipse cx="0" cy="40" rx="124" ry="36" ${o(C.yellow)}/><path d="M-50 40 Q-50 -80 0 -84 Q50 -80 50 40 Z" ${o(C.yellow)}/><path d="M-50 10 Q0 24 50 10 L48 -6 Q0 8 -48 -6 Z" ${o(C.red, 4)}/>
    <ellipse cx="0" cy="40" rx="96" ry="24" fill="none" stroke="${C.green}" stroke-width="6" stroke-dasharray="10 8"/>${[-30, 0, 30].map((x) => `<circle cx="${x}" cy="2" r="4" ${o(C.green, 2)}/>`).join("")}`,
  n_waltz: (o, ln, C) => `${[[-60, -20, 0], [0, -50, 1], [60, -10, 2]].map(([x, y, i]) => `<ellipse cx="${x}" cy="${y + 60}" rx="18" ry="13" transform="rotate(-20 ${x} ${y + 60})" fill="#111"/><path d="M${x + 16} ${y + 56} L${x + 16} ${y - 20}" ${ln(5)}/>${i === 1 ? `<path d="M${x + 16} ${y - 20} Q${x + 46} ${y} ${x + 36} ${y + 30}" ${ln(5)}/>` : ""}`).join("")}
    <path d="M-120 100 Q0 70 120 100" ${ln(4, C.gold)}/>${[[-100, -80], [100, -90], [-20, -110]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4, C.gold)}/>`).join("")}`,
  n_sunqld: (o, ln, C) => `${sea(o, ln, C, 50)}<circle cx="0" cy="-20" r="44" ${o(C.yellow)}/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${(Math.cos(a) * 56).toFixed(1)} ${(-20 + Math.sin(a) * 56).toFixed(1)} L${(Math.cos(a) * 76).toFixed(1)} ${(-20 + Math.sin(a) * 76).toFixed(1)}" ${ln(5, C.orange)}/>`; }).join("")}
    <path d="M60 50 L60 0 M60 10 Q40 -6 30 4 M60 4 Q84 -10 96 2" ${ln(5)}/>${leaf(o, C, 60, 0, -120)}${leaf(o, C, 60, 0, -60)}`,
  n_rowboat: (o, ln, C) => `<path d="M-130 20 Q-60 0 0 20 T130 20 L130 110 L-130 110 Z" ${o(C.brown)}/><path d="M-130 30 Q-60 10 0 30 T130 30 L130 110 L-130 110 Z" ${o(C.teal)}/>
    <path d="M-70 30 L70 30 L54 56 L-54 56 Z" ${o(C.white)}/><path d="M-60 30 L-110 70 M60 30 L110 70" ${ln(5, C.brown)}/>${[-80, 90].map((x) => `<path d="M${x} 0 L${x} -80" ${ln(8, C.brown)}/><ellipse cx="${x}" cy="-90" rx="34" ry="24" ${o(C.green, 4)}/>`).join("")}`,
  n_paddlesteamer: (o, ln, C) => `${sea(o, ln, C, 50)}<path d="M-110 30 L110 30 L96 60 L-96 60 Z" ${o(C.white)}/><rect x="-80" y="-20" width="140" height="50" ${o(C.cream)}/><rect x="-60" y="-50" width="90" height="30" ${o(C.white)}/>
    ${[-64, -40, -16, 8, 32].map((x) => `<rect x="${x}" y="-10" width="16" height="16" ${o(C.sky, 2)}/>`).join("")}<rect x="40" y="-100" width="16" height="50" ${o(C.dark)}/><path d="M48 -104 q-14 -14 0 -24 q14 -10 0 -24" ${ln(4, C.grey)}/>
    <circle cx="80" cy="20" r="30" ${o(C.red)}/>${[0, 45, 90, 135].map((a) => `<path d="M${80 + Math.cos(a * Math.PI / 180) * 30} ${20 + Math.sin(a * Math.PI / 180) * 30} L${80 - Math.cos(a * Math.PI / 180) * 30} ${20 - Math.sin(a * Math.PI / 180) * 30}" ${ln(3)}/>`).join("")}`,
  n_snowpeak: (o, ln, C) => `<path d="M-130 90 L-50 -30 L-20 10 L30 -90 L130 90 Z" ${o(C.grey)}/><path d="M30 -90 L54 -46 L40 -50 L28 -36 L16 -52 L4 -44 Z M-50 -30 L-36 -8 L-50 -14 L-60 -16 Z" ${o(C.white, 4)}/>
    ${[[-100, 90], [-80, 90], [80, 90], [104, 90]].map(([x, y]) => `<path d="M${x} ${y} L${x} ${y - 16} M${x - 12} ${y - 10} L${x} ${y - 34} L${x + 12} ${y - 10} Z" ${o(C.green, 3)}/>`).join("")}${T(30, -100, 26, C.dark, "?")}`,
  n_saltlake: (o, ln, C) => `<path d="M-130 70 Q0 50 130 70 L130 110 L-130 110 Z" ${o(C.orange)}/><ellipse cx="0" cy="10" rx="120" ry="50" ${o(C.white)}/>${[[-60, 0], [-20, 20], [30, -10], [70, 16], [0, -20]].map(([x, y]) => `<path d="M${x - 14} ${y} l10 -6 l14 4 l8 10" ${ln(2.5, C.grey)}/>`).join("")}
    ${[[-40, -70], [-10, -80], [20, -66]].map(([x, y]) => `<path d="M${x - 10} ${y + 6} L${x} ${y} L${x + 10} ${y + 6}" ${ln(3, C.pink)}/>`).join("")}<circle cx="90" cy="-70" r="20" ${o(C.yellow)}/>`,
  n_sandisland: (o, ln, C) => oval("sandisland", ln, `${sea(o, ln, C, -130)}<path d="M-20 -110 Q30 -100 40 -40 Q50 20 30 80 Q10 110 -10 100 Q-30 40 -30 -20 Q-40 -80 -20 -110 Z" ${o(C.yellow)}/>
    <path d="M-10 -60 Q10 -50 16 -20 Q10 10 -4 0 Q-16 -30 -10 -60 Z" ${o(C.green, 4)}/><ellipse cx="6" cy="40" rx="10" ry="16" ${o(C.sky, 3)}/>${T(-80, 0, 50, C.white, "?")}`),
  n_citytram: (o, ln, C) => `<path d="M-130 90 L130 90" ${ln(6)}/><path d="M-130 -100 L130 -100" ${ln(3)}/><rect x="-110" y="-40" width="220" height="110" rx="16" ${o(C.green)}/><rect x="-110" y="30" width="220" height="14" ${o(C.yellow, 3)}/>
    ${[-94, -54, -14, 26, 66].map((x) => `<rect x="${x}" y="-26" width="30" height="40" rx="4" ${o(C.sky, 3)}/>`).join("")}<path d="M0 -40 L0 -70 L-30 -100 M0 -70 L30 -100" ${ln(4)}/>${[-70, 70].map((x) => `<circle cx="${x}" cy="76" r="12" ${o(C.dark, 3)}/>`).join("")}`,
  n_flagpole: (o, ln, C) => `<path d="M-120 90 Q0 30 120 90 Z" ${o(C.green)}/><path d="M-90 90 L-90 60 L90 60 L90 90" ${o(C.white)}/><path d="M0 60 L-60 -60 M0 60 L60 -60 M0 60 L-20 -80 M0 60 L20 -80" ${ln(4, C.grey)}/>
    <path d="M0 -40 L0 -110" ${ln(4)}/><path d="M0 -110 L50 -100 L50 -76 L0 -86 Z" ${o(C.blue, 4)}/>`,
  n_seagap: (o, ln, C) => oval("seagap", ln, `${sea(o, ln, C, -130)}<path d="M-130 -60 Q-90 -40 -80 0 Q-70 40 -100 70 L-130 80 Z" ${o(C.yellow)}/><path d="M60 -90 Q80 -60 70 -30 Q100 -10 90 20 L110 0 Q120 -50 90 -90 Z M60 30 Q90 40 80 80 Q60 100 40 90 Q60 60 60 30 Z" ${o(C.green)}/>
    <path d="M-60 0 Q0 -20 50 0" fill="none" stroke="${C.white}" stroke-width="4" stroke-dasharray="8 8"/>${T(0, 60, 54, C.white, "?")}`),
  n_gulfmap: (o, ln, C) => oval("gulfmap", ln, `${sea(o, ln, C, -130)}<path d="M-130 -110 L-40 -110 Q-30 -60 -50 -30 Q-20 20 30 10 Q50 -20 40 -60 L50 -110 L130 -110 L130 110 L-130 110 Z" ${o(C.orange)}/>
    <path d="M-40 -40 Q0 -60 40 -40" ${ln(10, C.white)}/><path d="M-40 -40 Q0 -60 40 -40" ${ln(2)}/>${T(0, -10, 34, C.white, "?")}`),
  n_seastacks: (o, ln, C) => `${sea(o, ln, C, 50)}<path d="M80 50 L80 -60 Q100 -80 130 -70 L130 50 Z" ${o(C.orange)}/>${[[-90, 60], [-50, 80], [-10, 66], [30, 90]].map(([x, h]) => `<path d="M${x - 16} 50 L${x - 14} ${50 - h} Q${x} ${50 - h - 14} ${x + 14} ${50 - h} L${x + 16} 50 Z" ${o(C.orange)}/><path d="M${x - 10} ${40 - h * .5} L${x + 10} ${44 - h * .5}" ${ln(2)}/>`).join("")}
    <circle cx="-80" cy="-80" r="16" ${o(C.yellow)}/>`,
  n_beehives: (o, ln, C) => `<path d="M-130 90 L130 90" ${ln(6)}/>${[[-80, 50], [-20, 64], [44, 56], [96, 44]].map(([x, h]) => `<path d="M${x - 34} 90 Q${x - 34} ${90 - h * 1.6} ${x} ${90 - h * 1.6} Q${x + 34} ${90 - h * 1.6} ${x + 34} 90 Z" ${o(C.orange)}/>${[.3, .55, .8].map((t) => `<path d="M${x - 34 + t * 10} ${90 - h * 1.6 * t} Q${x} ${86 - h * 1.6 * t} ${x + 34 - t * 10} ${90 - h * 1.6 * t}" ${ln(4, C.dark)}/>`).join("")}`).join("")}<circle cx="0" cy="-90" r="18" ${o(C.yellow)}/>`,
  n_rockart: (o, ln, C) => oval("rockart", ln, `<path d="M-120 -100 Q0 -120 120 -90 L120 100 Q0 110 -120 100 Z" ${o(C.orange)}/>
    <g transform="translate(-30 0)"><ellipse cx="0" cy="0" rx="50" ry="20" fill="${C.white}" stroke="${C.red}" stroke-width="4"/><path d="M50 0 L80 -16 L80 16 Z" fill="${C.white}" stroke="${C.red}" stroke-width="4"/>${[-30, -10, 10, 30].map((x) => `<path d="M${x} -16 L${x} 16" stroke="${C.red}" stroke-width="3"/>`).join("")}<path d="M-30 0 L40 0" stroke="${C.red}" stroke-width="3"/><circle cx="-36" cy="-4" r="3" fill="${C.red}"/></g>
    ${[[70, -60], [80, 50], [-80, 60]].map(([x, y]) => `<path d="M${x} ${y} l-10 -16 M${x} ${y} l10 -16 M${x} ${y} l0 22" stroke="${C.white}" stroke-width="5" stroke-linecap="round"/>`).join("")}`),
  n_compass: (o, ln, C) => `<circle r="96" ${o(C.cream)}/><circle r="84" ${ln(3)}/><path d="M0 -76 L16 0 L0 76 L-16 0 Z" ${o(C.white)}/><path d="M0 0 L0 76 L-16 0 Z M0 0 L16 0 L0 76" ${o(C.red, 4)}/><path d="M-76 0 L0 -12 L76 0 L0 12 Z" ${o(C.grey, 4)}/>
    ${T(0, -54, 22, C.dark, "N")}${T(0, 68, 22, C.white, "S")}<circle r="8" ${o(C.gold, 3)}/>`,
  n_alps: (o, ln, C) => `<path d="M-130 90 L-80 -10 L-50 30 L0 -90 L50 20 L80 -20 L130 90 Z" ${o(C.blue)}/><path d="M0 -90 L24 -40 L10 -46 L0 -34 L-10 -48 L-24 -40 Z M-80 -10 L-66 16 L-80 10 L-90 12 Z M80 -20 L94 6 L80 2 L70 4 Z" ${o(C.white, 4)}/>
    <path d="M-130 90 Q0 60 130 90" ${ln(8, C.green)}/><path d="M-60 70 L-30 50 L-10 64 L20 44" ${ln(3, C.brown)}/>${T(0, -100, 26, C.dark, "?")}`,
  n_condor: (o, ln, C) => `<path d="M-130 90 L-60 0 L-20 40 L40 -40 L130 90 Z" ${o(C.grey)}/><path d="M40 -40 L60 -12 L40 -18 L24 -10 Z" ${o(C.white, 4)}/>
    <g transform="translate(-10 -70)"><path d="M0 0 Q-60 -30 -120 -10 Q-70 0 -20 14 Z M0 0 Q60 -30 120 -10 Q70 0 20 14 Z" ${o(C.dark)}/><ellipse cx="0" cy="8" rx="16" ry="12" ${o(C.dark)}/><path d="M-12 -2 Q0 -10 12 -2" ${ln(6, C.white)}/><circle cx="0" cy="-10" r="8" ${o(C.pink, 3)}/></g>`,
  n_moose: (o, ln, C) => `<path d="M-130 90 Q0 76 130 90" ${ln(6, C.green)}/><ellipse cx="-20" cy="20" rx="70" ry="40" ${o(C.brown)}/>${[-70, -44, 10, 34].map((x) => `<path d="M${x} 50 L${x} 92" ${ln(8)}/>`).join("")}
    <path d="M40 0 Q60 -30 80 -20 Q110 0 100 30 Q80 40 70 20 Z" ${o(C.brown)}/><path d="M60 -26 Q30 -60 20 -80 M40 -50 L20 -60 M60 -26 Q90 -70 110 -80 M84 -56 L104 -56" ${ln(8, C.cream)}/><path d="M60 -26 Q30 -60 20 -80 M60 -26 Q90 -70 110 -80" ${ln(2)}/><circle cx="80" cy="-6" r="3" fill="#000"/>`,
  n_bridgeriver: (o, ln, C) => `${sea(o, ln, C, 30)}<path d="M-130 30 L-130 -10 L130 -10 L130 30 L100 30 Q70 -16 40 30 L20 30 Q-10 -16 -40 30 L-60 30 Q-90 -16 -120 30 Z" ${o(C.cream)}/><path d="M-130 -10 L130 -10" ${ln(6)}/>
    ${[-110, -50, 10, 70, 120].map((x) => `<path d="M${x} -10 L${x} -30" ${ln(4)}/>`).join("")}<path d="M-130 -30 L130 -30" ${ln(4)}/>`,
  n_wolf: (o, ln, C) => `<path d="M-130 90 Q0 76 130 90" ${ln(6, C.green)}/><path d="M-80 60 Q-80 0 -20 -6 L40 -10 L50 -50 L64 -36 L80 -50 L80 -20 L104 -10 L90 6 L70 4 Q60 40 40 60 Z" ${o(C.grey)}/>${[-70, -40, 20, 40].map((x) => `<path d="M${x} 56 L${x} 92" ${ln(7)}/>`).join("")}
    <circle cx="72" cy="-20" r="3" fill="#000"/><path d="M-80 20 Q-110 0 -120 -30" ${ln(10, C.grey)}/><path d="M-80 20 Q-110 0 -120 -30" ${ln(2.5)}/>${T(-40, -60, 44, C.dark, "?")}`,
  n_palmriver: (o, ln, C) => `<path d="M-130 30 Q-40 10 40 40 Q90 60 130 40 L130 110 L-130 110 Z" ${o(C.blue)}/><path d="M-130 30 Q-40 10 40 40 Q90 60 130 40" ${ln(4)}/>${[-90, -20, 70].map((x) => `<path d="M${x} ${x > 0 ? 40 : 20} Q${x + 10} -30 ${x} -70" ${ln(8, C.brown)}/>${[200, 250, 300, 340, 20].map((r) => `<path d="M${x} -70 q${(Math.cos(r * Math.PI / 180) * 20).toFixed(0)} ${(Math.sin(r * Math.PI / 180) * 20 - 6).toFixed(0)} ${(Math.cos(r * Math.PI / 180) * 38).toFixed(0)} ${(Math.sin(r * Math.PI / 180) * 38 + 8).toFixed(0)}" ${ln(7, C.green)}/>`).join("")}`).join("")}`,
  n_minarets: (o, ln, C) => `<rect x="-90" y="20" width="180" height="70" ${o(C.cream)}/><path d="M-60 20 Q-60 -60 0 -64 Q60 -60 60 20 Z" ${o(C.grey)}/><path d="M0 -64 L0 -84" ${ln(4)}/>${[-1, 1].map((s) => `<rect x="${s * 110 - 8}" y="-80" width="16" height="170" ${o(C.cream, 4)}/><path d="M${s * 110 - 8} -80 L${s * 110} -110 L${s * 110 + 8} -80 Z" ${o(C.grey, 4)}/><path d="M${s * 110 - 12} -30 L${s * 110 + 12} -30" ${ln(4)}/>`).join("")}
    ${[-30, 30].map((x) => `<path d="M${x - 24} 20 Q${x - 24} -10 ${x} -14 Q${x + 24} -10 ${x + 24} 20 Z" ${o(C.grey, 4)}/>`).join("")}${[-60, -20, 20, 60].map((x) => `<path d="M${x - 8} 80 L${x - 8} 50 Q${x} 40 ${x + 8} 50 L${x + 8} 80 Z" ${o(C.dark, 3)}/>`).join("")}`,
  n_clocks: (o, ln, C) => `${[[-70, -40, 44, 2], [40, -60, 36, 7], [60, 40, 40, 11], [-50, 60, 34, 5]].map(([x, y, r, h]) => `<circle cx="${x}" cy="${y}" r="${r}" ${o(C.cream)}/><path d="M${x} ${y} L${x + Math.sin(h * Math.PI / 6) * r * .5} ${y - Math.cos(h * Math.PI / 6) * r * .5} M${x} ${y} L${x} ${y - r * .75}" ${ln(4)}/><circle cx="${x}" cy="${y}" r="4" fill="#111"/>`).join("")}`,
  n_continents: (o, ln, C) => `<circle r="100" ${o(C.blue)}/><path d="M-70 -50 Q-40 -80 -10 -60 Q0 -30 -30 -10 Q-40 20 -60 30 Q-90 0 -70 -50 Z" ${o(C.green)}/><path d="M10 -70 Q60 -80 80 -40 Q60 -20 40 -30 Q20 0 30 30 Q10 60 0 30 Q-10 -20 10 -70 Z" ${o(C.yellow)}/>
    <path d="M40 50 Q70 40 80 60 Q70 80 50 76 Q36 66 40 50 Z" ${o(C.orange)}/>${T(60, 72, 26, C.dark, "?")}`,
  n_dateline: (o, ln, C) => `${cal(o, C, "MON", `${T(0, 40, 60, C.dark, "?")}`, -55, 10, -6)}${cal(o, C, "TUE", `${T(0, 40, 60, C.dark, "?")}`, 55, 10, 6)}<path d="M0 -120 L0 120" stroke="${C.dark}" stroke-width="5" stroke-dasharray="12 8"/>`,
  n_observatory: (o, ln, C) => `<path d="M-130 90 Q0 60 130 90" ${ln(6, C.green)}/><rect x="-60" y="0" width="120" height="80" ${o(C.brown)}/><path d="M-70 0 Q-70 -80 0 -84 Q70 -80 70 0 Z" ${o(C.grey)}/><rect x="-10" y="-84" width="20" height="60" ${o(C.dark, 3)}/>
    <g transform="translate(20 -90) rotate(-40)"><rect x="-8" y="-50" width="16" height="50" ${o(C.gold, 3)}/></g><path d="M-130 80 L130 80" stroke="${C.red}" stroke-width="5" stroke-dasharray="14 8"/>`,
  n_danube: (o, ln, C) => `${sea(o, ln, C, 40)}<path d="M-130 40 L-130 -10 L130 -10 L130 40" fill="none"/><path d="M-130 0 L130 0" ${ln(8)}/>${[-60, 60].map((x) => `<rect x="${x - 14}" y="-80" width="28" height="120" ${o(C.cream)}/><path d="M${x - 14} -80 L${x} -100 L${x + 14} -80" ${o(C.cream, 4)}/>`).join("")}
    <path d="M-130 -20 Q-60 60 -60 -60 M60 -60 Q60 60 130 -20 M-60 -60 Q0 30 60 -60" ${ln(3)}/><path d="M-130 0 L-130 40" ${ln(4)}/>${T(0, 80, 30, C.white, "?")}`,
  n_prayerflags: (o, ln, C) => `<path d="M-130 90 L-60 -40 L-20 10 L40 -90 L130 90 Z" ${o(C.white)}/><path d="M-130 -60 Q0 0 130 -80" ${ln(3)}/>${Array.from({ length: 9 }, (_, i) => { const t = (i + .5) / 9, x = -130 + t * 260, y = (1 - t) ** 2 * -60 + 2 * (1 - t) * t * 0 + t * t * -80; return `<rect x="${(x - 10).toFixed(0)}" y="${(y - 2).toFixed(0)}" width="20" height="26" ${o([C.blue, C.white, C.red, C.green, C.yellow][i % 5], 3)}/>`; }).join("")}`,
  n_floater: (o, ln, C) => oval("floater", ln, `<path d="M-130 -110 L130 -110 L130 110 L-130 110 Z" fill="${C.yellow}"/><path d="M-20 -110 Q-60 -60 -40 0 Q-60 60 -20 100 Q40 110 50 60 Q30 20 60 -20 Q80 -80 40 -110 Z" ${o(C.blue)}/>${[-60, -20, 20, 60].map((y) => `<path d="M-20 ${y} q10 -6 20 0" ${ln(3, C.white)}/>`).join("")}${T(0, 20, 44, C.white, "?")}`),
  n_temple: (o, ln, C) => `<path d="M-130 90 Q0 76 130 90" ${ln(6, C.green)}/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${-60 + i * 8} ${70 - i * 30} L${60 - i * 8} ${70 - i * 30} L${50 - i * 8} ${50 - i * 30} L${-50 + i * 8} ${50 - i * 30} Z" ${o(C.dark, 4)}/>`).join("")}<rect x="-50" y="70" width="100" height="20" ${o(C.grey, 4)}/>
    ${[-100, 100].map((x) => `<path d="M${x} 90 Q${x + 4} 30 ${x} -10" ${ln(6, C.brown)}/>${leaf(o, C, x, -10, -60, 1.2)}${leaf(o, C, x, -10, 220, 1.2)}`).join("")}`,
  n_iceberg: (o, ln, C) => `${sea(o, ln, C, 20)}<path d="M-80 20 L-50 -60 L-10 -40 L20 -100 L60 -30 L90 20 Z" ${o(C.white)}/><path d="M-80 20 L-60 90 L60 100 L90 20 Z" fill="${C.sky}" opacity=".7" stroke="#111" stroke-width="4"/><path d="M20 -100 L10 -30 M-50 -60 L-30 0" ${ln(3, C.sky)}/>`,
  n_llama: (o, ln, C) => `<path d="M-130 90 L-60 -10 L0 50 L80 -60 L130 90 Z" ${o(C.green)}/><ellipse cx="0" cy="40" rx="50" ry="26" ${o(C.white)}/>${[-34, -14, 14, 34].map((x) => `<path d="M${x} 60 L${x} 96" ${ln(7)}/>`).join("")}
    <path d="M36 30 L46 -40 Q50 -56 64 -50 L70 -40 L60 -36 L54 30 Z" ${o(C.white)}/><path d="M50 -50 L46 -66 M60 -52 L62 -68" ${ln(4)}/><circle cx="58" cy="-44" r="3" fill="#000"/><path d="M-20 20 L20 20 L20 30 L-20 30 Z" ${o(C.red, 3)}/>`,
  n_acacia: (o, ln, C) => `<path d="M-130 70 Q0 56 130 70 L130 110 L-130 110 Z" ${o(C.yellow)}/><circle cx="0" cy="-40" r="44" ${o(C.orange)}/><path d="M-10 70 L-6 -10 M-6 0 L-40 -30 M-6 -6 L30 -34" ${ln(8, C.dark)}/><path d="M-90 -40 Q-40 -70 10 -50 Q60 -70 100 -40 Q60 -30 10 -34 Q-40 -30 -90 -40 Z" ${o(C.dark)}/>
    ${[-110, -80, 80, 110].map((x) => `<path d="M${x - 12} 70 l10 -14 l12 0 l6 14" ${ln(4)}/>`).join("")}`,
  n_signpost: (o, ln, C) => `<path d="M-130 90 Q0 76 130 90" ${ln(6, C.green)}/><path d="M0 100 L0 -90" ${ln(10, C.brown)}/><path d="M-110 -70 L0 -70 L0 -30 L-110 -30 L-126 -50 Z" ${o(C.blue)}/>${T(-56, -42, 24, C.white, "EUROPE")}
    <path d="M110 -10 L0 -10 L0 30 L110 30 L126 10 Z" ${o(C.red)}/>${T(56, 18, 24, C.white, "ASIA")}<path d="M-130 70 L-80 30 L-40 60 M60 60 L100 20 L130 50" ${ln(4, C.grey)}/>`,
  n_dunes: (o, ln, C) => `<path d="M-130 20 Q-80 -50 -20 10 Q30 -60 80 0 Q110 -30 130 -10 L130 110 L-130 110 Z" ${o(C.orange)}/><path d="M-130 60 Q-60 10 0 60 Q60 20 130 50 L130 110 L-130 110 Z" ${o(C.yellow)}/>
    <circle cx="80" cy="-70" r="24" ${o(C.yellow)}/>${[-60, 40].map((x) => `<path d="M${x} 80 L${x} 50 M${x} 66 L${x - 10} 56 M${x} 60 L${x + 10} 52" ${ln(5, C.green)}/>`).join("")}`,
  n_climber: (o, ln, C) => `<path d="M-130 100 L0 -90 L130 100 Z" ${o(C.grey)}/><path d="M0 -90 L30 -46 L14 -50 L0 -40 L-14 -52 L-30 -46 Z" ${o(C.white, 4)}/><path d="M0 -90 L0 -120" ${ln(3)}/><path d="M0 -120 L24 -112 L0 -104 Z" ${o(C.red, 3)}/>
    <g transform="translate(-50 10)"><circle cx="0" cy="-30" r="10" ${o(C.orange, 3)}/><path d="M0 -20 L0 10 M0 10 L-10 34 M0 10 L14 30 M0 -10 L18 -24" ${ln(6)}/><rect x="-14" y="-18" width="12" height="22" ${o(C.red, 3)}/></g><path d="M-50 10 Q-20 -40 0 -90" fill="none" stroke="${C.yellow}" stroke-width="3" stroke-dasharray="6 5"/>`,
  n_longriver: (o, ln, C) => oval("longriver", ln, `<path d="M-130 -110 L130 -110 L130 110 L-130 110 Z" fill="${C.green}"/><path d="M-110 -100 Q-40 -60 -60 -10 Q-80 40 0 40 Q80 40 60 80 Q50 100 90 110" ${ln(20, C.blue)}/><path d="M-110 -100 Q-40 -60 -60 -10 Q-80 40 0 40 Q80 40 60 80 Q50 100 90 110" ${ln(3, C.sky)}/>${[[-90, 40], [80, -40], [40, -80]].map(([x, y]) => `<rect x="${x - 10}" y="${y - 8}" width="20" height="16" ${o(C.red, 3)}/>`).join("")}`),
  n_africamap: (o, ln, C) => `<path d="M-50 -100 Q0 -110 40 -90 Q60 -60 90 -50 Q100 -20 80 0 Q60 30 50 60 Q30 100 10 100 Q0 70 -10 40 Q-20 10 -50 0 Q-90 -10 -100 -40 Q-90 -80 -50 -100 Z" ${o(C.yellow)}/>
    <path d="M-80 -60 L-20 -60 L-10 -20 L-60 -20 Z" ${o(C.orange, 4)}/>${T(-38, -30, 28, C.dark, "?")}<path d="M100 60 Q110 80 104 100" ${ln(8, C.green)}/>`,
  n_windsock: (o, ln, C) => `<path d="M-100 100 L-100 -80" ${ln(8, C.grey)}/><path d="M-100 -76 L60 -60 L60 -20 L-100 -40 Z" ${o(C.orange)}/>${[-60, -20, 20].map((x) => `<path d="M${x} ${-72 + (x + 100) * .1} L${x} ${-36 + (x + 100) * .05}" ${ln(12, C.white)}/>`).join("")}<path d="M-100 -76 L60 -60 L60 -20 L-100 -40 Z" ${ln(5)}/>
    ${[[0, 30], [40, 60], [-40, 70]].map(([x, y]) => `<path d="M${x - 30} ${y} Q${x} ${y - 14} ${x + 40} ${y} Q${x + 56} ${y + 6} ${x + 44} ${y + 14}" ${ln(4, C.sky)}/>`).join("")}`,
  n_suspension: (o, ln, C) => `${sea(o, ln, C, 60)}${[-70, 70].map((x) => `<rect x="${x - 10}" y="-100" width="20" height="170" ${o(C.red)}/><path d="M${x - 10} -60 L${x + 10} -60 M${x - 10} -20 L${x + 10} -20" ${ln(3)}/>`).join("")}<path d="M-130 20 L130 20" ${ln(10, C.red)}/>
    <path d="M-130 -10 Q-100 10 -70 -96 Q0 30 70 -96 Q100 10 130 -10" ${ln(5, C.red)}/>${[-40, -20, 0, 20, 40].map((x) => `<path d="M${x} 20 L${x} ${-96 + 110 * (1 - (x / 70) ** 2) * .9 + 4}" ${ln(2)}/>`).join("")}${cloud(o, 40, -60, 18, C)}`,
  n_fjord: (o, ln, C) => oval("fjord", ln, `<path d="M-130 -110 L130 -110 L130 110 L-130 110 Z" fill="${C.sky}"/><path d="M-130 110 L-130 -60 L-60 -100 L-20 0 L-30 110 Z M130 110 L130 -80 L60 -100 L20 0 L30 110 Z" ${o(C.green)}/><path d="M-30 110 L-20 0 L20 0 L30 110 Z" ${o(C.blue)}/>
    ${ship(o, ln, C, 0, 70, .25)}<path d="M-60 -100 L-50 -80 L-70 -84 Z M60 -100 L70 -80 L50 -84 Z" ${o(C.white, 3)}/>`),
  n_baobab: (o, ln, C) => `<path d="M-130 80 Q0 66 130 80 L130 110 L-130 110 Z" ${o(C.orange)}/><circle cx="0" cy="-40" r="50" ${o(C.yellow)}/>${[[-60, 1], [50, .8]].map(([x, s]) => `<g transform="translate(${x} 80) scale(${s})"><path d="M-24 0 Q-30 -80 -16 -110 L16 -110 Q30 -80 24 0 Z" ${o(C.brown)}/>${[-30, -10, 10, 30].map((d) => `<path d="M${d * .4} -110 L${d} -140" ${ln(6, C.brown)}/><ellipse cx="${d}" cy="-144" rx="12" ry="8" ${o(C.green, 3)}/>`).join("")}</g>`).join("")}`,
  n_strait: (o, ln, C) => oval("strait", ln, `${sea(o, ln, C, -130)}<path d="M-130 30 L-40 30 Q-20 60 -40 110 L-130 110 Z" ${o(C.yellow)}/><path d="M-130 -110 L130 -110 L130 -30 Q40 -50 0 -40 Q-60 -40 -130 -60 Z" ${o(C.green)}/>
    ${[[-10, 0], [20, 10], [50, -6], [-20, 20]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="5" ${o(C.green, 3)}/>`).join("")}${T(60, 80, 44, C.white, "?")}`),
  n_penguin: (o, ln, C) => `<path d="M-130 90 L-80 50 L80 60 L130 90 Z" ${o(C.white)}/><path d="M0 -90 Q50 -80 50 0 Q50 70 0 80 Q-50 70 -50 0 Q-50 -80 0 -90 Z" ${o(C.dark)}/><path d="M0 -50 Q30 -40 30 10 Q30 60 0 70 Q-30 60 -30 10 Q-30 -40 0 -50 Z" ${o(C.white, 4)}/>
    <circle cx="-14" cy="-64" r="4" fill="#fff"/><circle cx="14" cy="-64" r="4" fill="#fff"/><path d="M-8 -52 L8 -52 L0 -40 Z" ${o(C.orange, 3)}/><path d="M-20 80 L-34 90 L-10 90 Z M20 80 L34 90 L10 90 Z" ${o(C.orange, 3)}/><path d="M-50 0 L-70 40 M50 0 L70 40" ${ln(10, C.dark)}/>`,
  n_strip: (o, ln, C) => oval("strip", ln, `${sea(o, ln, C, -130)}<path d="M80 -110 L130 -110 L130 110 L60 110 Q40 40 60 -20 Q60 -80 80 -110 Z" ${o(C.green)}/><path d="M40 -110 L76 -110 Q56 -80 56 -20 Q36 40 54 110 L30 110 Q16 40 34 -20 Q36 -80 40 -110 Z" ${o(C.red)}/>${T(-50, 20, 64, C.white, "?")}`),
  n_coral: (o, ln, C) => `${oval("coral", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.blue}"/><path d="M-140 80 Q0 60 140 80 L140 120 L-140 120 Z" fill="${C.yellow}"/>
    ${[[-70, 80, C.pink], [0, 80, C.orange], [70, 80, C.purple]].map(([x, y, c]) => `<path d="M${x} ${y} L${x} ${y - 40} M${x} ${y - 30} L${x - 20} ${y - 60} M${x} ${y - 40} L${x + 20} ${y - 70} M${x} ${y - 20} L${x + 24} ${y - 40}" stroke="#111" stroke-width="14" stroke-linecap="round"/><path d="M${x} ${y} L${x} ${y - 40} M${x} ${y - 30} L${x - 20} ${y - 60} M${x} ${y - 40} L${x + 20} ${y - 70} M${x} ${y - 20} L${x + 24} ${y - 40}" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`).join("")}
    ${[[-40, -40, C.yellow], [50, -60, C.orange]].map(([x, y, c]) => `<path d="M${x - 20} ${y} Q${x} ${y - 16} ${x + 16} ${y} Q${x} ${y + 16} ${x - 20} ${y} Z M${x - 20} ${y} L${x - 32} ${y - 10} L${x - 32} ${y + 10} Z" ${o(c, 3)}/>`).join("")}`)}`,
  n_canalship: (o, ln, C) => oval("canalship", ln, `<path d="M-130 -110 L130 -110 L130 110 L-130 110 Z" fill="${C.yellow}"/><path d="M-40 -110 L40 -110 L40 110 L-40 110 Z" ${o(C.blue)}/>
    <path d="M-26 -60 L26 -60 L26 60 L0 84 L-26 60 Z" ${o(C.dark)}/>${[-44, -20, 4, 28].map((y, i) => `<rect x="-20" y="${y}" width="40" height="20" ${o([C.red, C.green, C.orange, C.sky][i], 2)}/>`).join("")}<rect x="-14" y="54" width="28" height="12" ${o(C.white, 2)}/>`),
  n_pyramids: (o, ln, C) => `<path d="M-130 90 Q0 76 130 90" ${ln(6, C.orange)}/>${[[-80, 50], [-30, 80], [30, 64], [86, 46], [0, 40]].map(([x, h]) => `<path d="M${x - h * .32} 90 L${x} ${90 - h * 1.4} L${x + h * .32} 90 Z" ${o(C.yellow)}/><path d="M${x} ${90 - h * 1.4} L${x + h * .32} 90" ${ln(3)}/>`).join("")}<circle cx="90" cy="-80" r="20" ${o(C.orange)}/>${T(-90, -70, 40, C.dark, "?")}`,
  n_orchid: (o, ln, C) => `${[[-40, -30, -20], [30, -40, 20], [0, 40, 0]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-26" rx="14" ry="28" transform="rotate(${a})" ${o(C.purple, 4)}/>`).join("")}<path d="M-12 4 Q0 30 12 4 Z" ${o(C.pink, 3)}/><circle r="6" ${o(C.yellow, 2)}/></g>`).join("")}<path d="M100 -110 Q60 0 60 110" ${ln(5, C.green)}/>`,
  n_sails: (o, ln, C) => `${sea(o, ln, C, 50)}${[[-70, 1], [0, .8], [70, 1.1]].map(([x, s]) => `<g transform="translate(${x} 50) scale(${s})"><path d="M-30 0 L30 0 L22 14 L-22 14 Z" ${o(C.white, 4)}/><path d="M0 0 L0 -90" ${ln(4)}/><path d="M2 -86 L34 -4 L2 -4 Z" ${o([C.red, C.yellow, C.blue][Math.round(s * 10) % 3], 4)}/><path d="M-2 -70 L-26 -4 L-2 -4 Z" ${o(C.white, 4)}/></g>`).join("")}<path d="M-130 30 L-100 -20 L-70 10 L-40 -30 L0 30" ${o(C.green, 4)}/>`,
  n_nzislands: (o, ln, C) => oval("nzislands", ln, `${sea(o, ln, C, -130)}<path d="M20 -110 Q50 -80 60 -60 Q90 -40 80 -10 Q60 0 40 -20 Q30 -50 10 -70 Z" ${o(C.green)}/><path d="M20 0 Q0 30 -30 60 Q-60 90 -80 100 Q-90 80 -60 50 Q-30 20 0 -6 Z" ${o(C.green)}/>
    ${T(70, -70, 30, C.dark, "?")}${T(-10, 70, 30, C.dark, "?")}`),
  n_ball: (o, ln, C) => `<path d="M-130 90 Q0 76 130 90" ${ln(6, C.green)}/><circle cx="-20" cy="20" r="56" ${o(C.white)}/><path d="${Array.from({ length: 5 }, (_, i) => { const a = (i * 72 - 90) * Math.PI / 180; return `${i ? "L" : "M"}${(-20 + Math.cos(a) * 20).toFixed(1)} ${(20 + Math.sin(a) * 20).toFixed(1)}`; }).join(" ")} Z" fill="#111"/>
    <path d="M30 -70 L120 -70 Q130 -70 130 -60 L130 -20 Q130 -10 120 -10 L70 -10 L50 10 L54 -10 L30 -10 Q20 -10 20 -20 L20 -60 Q20 -70 30 -70 Z" ${o(C.yellow)}/>${T(75, -28, 38, C.dark, "?")}`,
  n_unionjack: (o, ln, C) => `<rect x="-110" y="-70" width="220" height="140" ${o(C.blue)}/><path d="M-110 -70 L110 70 M110 -70 L-110 70" ${ln(22, C.white)}/><path d="M-110 -70 L110 70 M110 -70 L-110 70" ${ln(8, C.red)}/>
    <path d="M0 -70 L0 70 M-110 0 L110 0" ${ln(36, C.white)}/><path d="M0 -70 L0 70 M-110 0 L110 0" ${ln(20, C.red)}/><rect x="-110" y="-70" width="220" height="140" ${ln(6)}/>`,
  n_enclave: (o, ln, C) => `<path d="M-120 -60 Q-60 -110 40 -100 Q120 -80 110 0 Q100 80 20 100 Q-80 110 -110 40 Q-130 -10 -120 -60 Z" ${o(C.green)}/><path d="M0 -40 Q40 -40 44 0 Q40 40 0 40 Q-40 36 -40 0 Q-40 -40 0 -40 Z" ${o(C.orange)}/>
    ${T(4, 16, 40, C.dark, "?")}<path d="M-60 60 l14 -20 l14 20 Z M50 -70 l12 -18 l12 18 Z" ${o(C.grey, 3)}/>`,
  n_skyscraper: (o, ln, C) => `<path d="M-130 100 L130 100" ${ln(6)}/><path d="M-20 100 L-20 -20 L-10 -20 L-10 -70 L-4 -70 L-4 -120 L4 -120 L4 -70 L10 -70 L10 -20 L20 -20 L20 100 Z" ${o(C.grey)}/><path d="M0 -120 L0 -140" ${ln(3)}/>
    ${[-90, -60, 50, 80].map((x, i) => `<rect x="${x}" y="${30 - i * 6}" width="${24 + i * 2}" height="${70 + i * 6}" ${o(C.sky, 4)}/>`).join("")}<path d="M-130 100 Q-90 80 -60 100" ${ln(4, C.yellow)}/><circle cx="90" cy="-70" r="18" ${o(C.yellow)}/>`,
  n_rockstrait: (o, ln, C) => `${sea(o, ln, C, 0)}<path d="M-130 0 L-60 0 Q-70 -60 -110 -90 L-130 -90 Z" ${o(C.grey)}/><path d="M-110 -90 Q-90 -40 -60 0" ${ln(3)}/><path d="M60 110 L60 40 Q90 20 130 30 L130 110 Z" ${o(C.yellow)}/>
    ${ship(o, ln, C, 0, 20, .35)}<path d="M-80 -96 l6 -14 l10 6" ${ln(4, C.brown)}/>`,
  n_people: (o, ln, C) => `${[[-80, 10, C.red], [-40, -10, C.blue], [0, 20, C.green], [40, -6, C.yellow], [80, 14, C.purple], [-60, 60, C.orange], [20, 64, C.teal], [60, 60, C.pink]].map(([x, y, c]) => `<circle cx="${x}" cy="${y - 26}" r="14" ${o(C.cream, 3)}/><path d="M${x - 18} ${y + 20} Q${x - 18} ${y - 10} ${x} ${y - 10} Q${x + 18} ${y - 10} ${x + 18} ${y + 20} Z" ${o(c, 3)}/>`).join("")}`,
  n_outback: (o, ln, C) => oval("outback", ln, `<path d="M-130 40 Q0 20 130 40 L130 110 L-130 110 Z" ${o(C.red)}/><path d="M-130 -110 L130 -110 L130 40 Q0 20 -130 40 Z" fill="${C.sky}"/><circle cx="70" cy="-50" r="24" ${o(C.yellow)}/>
    <path d="M0 110 L0 40" stroke="${C.dark}" stroke-width="0"/><path d="M-20 110 L-4 36 L4 36 L20 110 Z" ${o(C.dark, 3)}/><path d="M0 100 L0 90 M0 76 L0 68 M0 56 L0 50" ${ln(3, C.yellow)}/>
    <path d="M-80 80 L-80 40 M-80 50 Q-100 40 -96 26 M-80 46 Q-60 36 -64 24" ${ln(4, C.green)}/><path d="M80 70 l0 -14 l-8 -6 l16 0 l-8 6" ${ln(4, C.green)}/>`),
  n_angkor: (o, ln, C) => `${sea(o, ln, C, 70)}<rect x="-110" y="40" width="220" height="30" ${o(C.grey)}/>${[[-80, .7], [80, .7], [-40, .85], [40, .85], [0, 1.1]].map(([x, s]) => `<path d="M${x - 20 * s} 40 Q${x - 22 * s} ${40 - 80 * s} ${x} ${40 - 110 * s} Q${x + 22 * s} ${40 - 80 * s} ${x + 20 * s} 40 Z" ${o(C.grey)}/>${[.3, .55, .8].map((t) => `<path d="M${x - 20 * s * (1 - t * .6)} ${40 - 110 * s * t} L${x + 20 * s * (1 - t * .6)} ${40 - 110 * s * t}" ${ln(2)}/>`).join("")}`).join("")}`,
  n_triangle: (o, ln, C) => oval("triangle", ln, `${sea(o, ln, C, -130)}<path d="M-90 -70 L90 -70 L0 90 Z" fill="none" stroke="${C.yellow}" stroke-width="6" stroke-dasharray="14 10"/>${[[-90, -70], [90, -70], [0, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" ${o(C.green, 3)}/>`).join("")}
    ${T(0, 4, 56, C.white, "?")}`),
  n_borderriver: (o, ln, C) => oval("borderriver", ln, `<path d="M-130 -110 L130 -110 L130 110 L-130 110 Z" fill="${C.yellow}"/><path d="M-130 -60 Q-60 -40 -20 0 Q20 40 60 30 Q100 20 130 60" ${ln(20, C.blue)}/><path d="M-130 -60 Q-60 -40 -20 0 Q20 40 60 30 Q100 20 130 60" ${ln(3, C.sky)}/>
    ${[[-70, -80], [60, -40]].map(([x, y]) => `<path d="M${x} ${y + 30} L${x} ${y - 10}" ${ln(6, C.green)}/><path d="M${x} ${y + 10} L${x - 14} ${y}" ${ln(5, C.green)}/>`).join("")}<path d="M-60 80 l14 -20 l14 20 Z M40 90 l10 -14 l10 14 Z" ${o(C.orange, 3)}/>`),
  /* ---------- sport ---------- */
  n_origin: (o, ln, C) => `<g transform="rotate(-20)"><ellipse rx="96" ry="58" ${o(C.brown)}/><path d="M-60 -30 Q0 -50 60 -30 M-60 30 Q0 50 60 30" ${ln(3)}/><path d="M-20 0 L20 0" ${ln(5, C.white)}/>${[-12, -4, 4, 12].map((x) => `<path d="M${x} -6 L${x} 6" ${ln(3, C.white)}/>`).join("")}</g>
    ${["I", "II", "III"].map((t, i) => `<circle cx="${-70 + i * 70}" cy="86" r="20" ${o(C.cream, 4)}/>${T(-70 + i * 70, 94, 18, C.dark, t)}`).join("")}`,
  n_medal: (o, ln, C) => `<path d="M-50 -110 L-10 -10 L10 -10 L-20 -110 Z" ${o(C.red)}/><path d="M50 -110 L10 -10 L-10 -10 L20 -110 Z" ${o(C.blue)}/><circle cx="0" cy="40" r="58" ${o(C.gold)}/><circle cx="0" cy="40" r="44" ${ln(3)}/>
    <g transform="translate(0 40) rotate(-30)"><ellipse rx="28" ry="17" ${o(C.brown, 4)}/><path d="M-20 0 L20 0" ${ln(2.5, C.white)}/></g>`,
  n_medal2: (o, ln, C) => `<path d="M-40 -110 L0 -10 L40 -110 Z" ${o(C.green)}/><path d="M-20 -110 L0 -60 L20 -110" ${ln(4, C.yellow)}/><circle cx="0" cy="40" r="58" ${o(C.grey)}/><circle cx="0" cy="40" r="44" ${ln(3)}/>
    <g transform="translate(0 40) rotate(20)"><ellipse rx="28" ry="17" ${o(C.brown, 4)}/><path d="M-20 -6 Q0 -10 20 -6" ${ln(2.5)}/></g>`,
  n_stadium: (o, ln, C) => `<ellipse cx="0" cy="20" rx="124" ry="80" ${o(C.grey)}/><ellipse cx="0" cy="26" rx="94" ry="54" ${o(C.green)}/><ellipse cx="0" cy="26" rx="40" ry="22" ${ln(3, C.white)}/><rect x="-8" y="16" width="16" height="20" ${o(C.cream, 2)}/>
    ${[-100, -50, 50, 100].map((x) => `<path d="M${x} ${-40 + Math.abs(x) * .3} L${x} ${-100 + Math.abs(x) * .3}" ${ln(4)}/><rect x="${x - 14}" y="${-114 + Math.abs(x) * .3}" width="28" height="14" ${o(C.yellow, 3)}/>`).join("")}`,
  n_racehat: (o, ln, C) => `<ellipse cx="0" cy="30" rx="120" ry="30" ${o(C.pink)}/><path d="M-56 30 Q-56 -50 0 -54 Q56 -50 56 30 Z" ${o(C.pink)}/><path d="M-56 0 Q0 14 56 0 L56 18 Q0 32 -56 18 Z" ${o(C.white, 4)}/>
    ${[[50, -30, C.red], [70, -40, C.yellow], [64, -14, C.purple]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="16" ${o(c, 4)}/>`).join("")}<path d="M-30 -50 Q-60 -110 -20 -120" ${ln(4, C.dark)}/>`,
  n_horseshoe: (o, ln, C) => `<path d="M-70 90 L-80 0 Q-80 -90 0 -90 Q80 -90 80 0 L70 90 L40 90 L46 0 Q46 -56 0 -56 Q-46 -56 -46 0 L-40 90 Z" ${o(C.grey)}/>${[[-62, 60], [-64, 20], [-58, -30], [62, 60], [64, 20], [58, -30]].map(([x, y]) => `<rect x="${x - 5}" y="${y - 6}" width="10" height="12" rx="2" fill="#111"/>`).join("")}
    ${[[-100, -90], [100, -80], [0, 40]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4)}/>`).join("")}`,
  n_heartjar: (o, ln, C) => `<path d="M-60 -70 L60 -70 L60 90 Q60 100 50 100 L-50 100 Q-60 100 -60 90 Z" ${o(C.sky)}/><rect x="-70" y="-90" width="140" height="24" rx="4" ${o(C.grey)}/>
    <path d="M0 70 Q-60 30 -50 -10 Q-40 -40 -10 -30 Q0 -26 0 -14 Q0 -26 10 -30 Q40 -40 50 -10 Q60 30 0 70 Z" ${o(C.red)}/><path d="M-6 -30 L-10 -52 M10 -28 L16 -50" ${ln(8, C.red)}/><path d="M-6 -30 L-10 -52 M10 -28 L16 -50" ${ln(2)}/>`,
  n_f1car: (o, ln, C) => `<path d="M-120 40 L-120 10 L-90 10 L-60 -10 L40 -10 L60 10 L120 20 L120 40 Z" ${o(C.red)}/><rect x="-130" y="-20" width="30" height="40" ${o(C.dark)}/><rect x="110" y="24" width="20" height="24" ${o(C.dark)}/>
    <path d="M-30 -10 Q-20 -36 0 -36 Q20 -36 20 -10" ${o(C.yellow, 4)}/>${[-80, 70].map((x) => `<circle cx="${x}" cy="40" r="28" ${o(C.dark)}/><circle cx="${x}" cy="40" r="10" ${o(C.grey, 3)}/>`).join("")}<path d="M-120 80 L120 80" stroke="${C.dark}" stroke-width="4" stroke-dasharray="20 10"/>`,
  n_helmet: (o, ln, C) => `<path d="M-90 40 Q-100 -80 0 -90 Q90 -90 96 0 L96 40 Q60 60 0 60 Q-60 60 -90 40 Z" ${o(C.green)}/><path d="M-10 -20 L96 -20 L96 30 L-10 30 Q-30 4 -10 -20 Z" ${o(C.dark)}/><path d="M10 -10 L80 -10" ${ln(4, C.sky)}/>
    <path d="M-80 -30 Q-40 -60 0 -70" ${ln(10, C.yellow)}/>${T(-50, 40, 22, C.yellow, "3×")}`,
  n_track: (o, ln, C) => oval("track", ln, `<path d="M-130 90 Q-80 -20 -20 -60 Q40 -100 80 -60 Q110 -30 90 10 Q60 60 0 50 Q-60 40 -130 90" fill="none" stroke="#111" stroke-width="30" stroke-linejoin="round"/><path d="M-130 90 Q-80 -20 -20 -60 Q40 -100 80 -60 Q110 -30 90 10 Q60 60 0 50 Q-60 40 -130 90" fill="none" stroke="${C.grey}" stroke-width="22"/>
    <path d="M-100 40 Q-60 -40 0 -60" fill="none" stroke="${C.white}" stroke-width="3" stroke-dasharray="10 10"/><path d="M-130 110 L-60 40 L0 80 L60 30 L130 100" ${o(C.green, 4)}/>`),
  n_bike: (o, ln, C) => `${[-60, 60].map((x) => `<circle cx="${x}" cy="40" r="44" ${ln(7)}/><circle cx="${x}" cy="40" r="5" fill="#111"/>`).join("")}<path d="M-60 40 L-20 -30 L50 -30 L60 40 M-20 -30 L0 40 L50 -30 M0 40 L-60 40" ${ln(7, C.yellow)}/>
    <path d="M-30 -40 L-6 -40" ${ln(8)}/><path d="M50 -30 L46 -54 L70 -50" ${ln(6)}/>`,
  n_swimlanes: (o, ln, C) => oval("swimlanes", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/>${[-80, -40, 0, 40, 80].map((y, i) => `<path d="M-140 ${y} L140 ${y}" stroke="${i % 2 ? C.red : C.yellow}" stroke-width="7" stroke-dasharray="14 8"/>`).join("")}
    <g transform="translate(-10 -20)"><circle cx="40" cy="0" r="12" ${o(C.yellow, 3)}/><path d="M28 0 L-30 4" ${ln(14, C.orange)}/><path d="M40 -6 Q70 -30 90 -10" ${ln(8, C.orange)}/><path d="M-40 -10 q10 10 0 20" ${ln(4, C.white)}/></g>`),
  n_racquet: (o, ln, C) => `<g transform="rotate(30)"><ellipse cx="0" cy="-40" rx="56" ry="70" ${o(C.white)}/>${[-40, -20, 0, 20, 40].map((x) => `<path d="M${x} ${-40 - Math.sqrt(1 - (x / 56) ** 2) * 68} L${x} ${-40 + Math.sqrt(1 - (x / 56) ** 2) * 68}" ${ln(2)}/>`).join("")}${[-90, -70, -50, -30, -10, 10].map((y) => `<path d="M${-Math.sqrt(1 - ((y + 40) / 70) ** 2) * 54} ${y} L${Math.sqrt(1 - ((y + 40) / 70) ** 2) * 54} ${y}" ${ln(2)}/>`).join("")}
    <ellipse cx="0" cy="-40" rx="56" ry="70" fill="none" stroke="#111" stroke-width="12"/><ellipse cx="0" cy="-40" rx="56" ry="70" fill="none" stroke="${C.green}" stroke-width="6"/><rect x="-10" y="30" width="20" height="80" rx="6" ${o(C.dark)}/></g><circle cx="-80" cy="70" r="20" ${o(C.yellow)}/>`,
  n_fourballs: (o, ln, C) => `${[[-60, -50], [60, -50], [-60, 50], [60, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="40" ${o(C.yellow)}/><path d="M${x - 36} ${y - 14} Q${x} ${y} ${x - 12} ${y + 38} M${x + 36} ${y + 14} Q${x} ${y} ${x + 12} ${y - 38}" ${ln(4, C.white)}/>`).join("")}`,
  n_yacht: (o, ln, C) => `${sea(o, ln, C, 60)}<path d="M-70 60 L70 60 L50 84 L-60 84 Z" ${o(C.white)}/><path d="M0 60 L0 -110" ${ln(5)}/><path d="M4 -104 L80 50 L4 50 Z" ${o(C.white)}/><path d="M-4 -90 L-70 50 L-4 50 Z" ${o(C.red)}/>${T(40, 30, 20, C.dark, "?")}`,
  n_scoreboard: (o, ln, C) => `<rect x="-110" y="-80" width="220" height="150" rx="6" ${o(C.dark)}/>${[[-50, "BAT"], [50, "RUNS"]].map(([x, t]) => T(x, -50, 18, C.yellow, t)).join("")}
    <rect x="-90" y="-36" width="80" height="80" ${o(C.white, 3)}/><rect x="10" y="-36" width="80" height="80" ${o(C.white, 3)}/>${T(-50, 26, 60, C.dark, "7")}${T(50, 26, 60, C.dark, "0")}<path d="M-60 70 L-60 110 M60 70 L60 110" ${ln(8, C.grey)}/>`,
  n_pads: (o, ln, C) => `${[-40, 40].map((x) => `<rect x="${x - 34}" y="-90" width="68" height="190" rx="24" ${o(C.white)}/>${[-60, -30, 0, 30, 60].map((y) => `<path d="M${x - 24} ${y} L${x + 24} ${y}" ${ln(3)}/>`).join("")}<path d="M${x - 20} -90 L${x - 20} 100 M${x + 20} -90 L${x + 20} 100" ${ln(2)}/>`).join("")}<circle cx="100" cy="40" r="18" ${o(C.red)}/>`,
  n_tophat2: (o, ln, C) => `<rect x="-60" y="-110" width="120" height="110" rx="6" ${o(C.dark)}/><rect x="-60" y="-40" width="120" height="18" ${o(C.red, 3)}/><ellipse cx="0" cy="4" rx="100" ry="18" ${o(C.dark)}/>
    ${[-50, 0, 50].map((x) => `<circle cx="${x}" cy="70" r="20" ${o(C.red)}/><path d="M${x - 18} 62 Q${x} 72 ${x + 18} 62" ${ln(2.5, C.white)}/>`).join("")}`,
  n_spinball: (o, ln, C) => `<circle r="56" ${o(C.red)}/><path d="M-30 -46 Q-10 0 -30 46 M-20 -52 Q0 0 -20 52" ${ln(3, C.white)}/>${[-1, 1].map((s) => `<path d="M${s * 76} ${-s * 30} A80 80 0 0 ${s > 0 ? 1 : 1} ${s * 30} ${s * 76}" ${ln(6, C.gold)}/>`).join("")}<path d="M80 -20 l4 16 l-14 -6" ${ln(5, C.gold)}/>
    <path d="M-110 90 L-40 80" ${ln(3)}/>${T(90, 90, 26, C.dark, "708")}`,
  n_batraise: (o, ln, C) => `<g transform="rotate(-20)"><rect x="-22" y="-110" width="44" height="140" rx="10" ${o(C.cream)}/><rect x="-8" y="30" width="16" height="60" rx="4" ${o(C.dark)}/><path d="M0 -100 L0 20" ${ln(2)}/></g>
    ${[[-90, -60], [90, -80], [80, 60], [-80, 70]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4, C.gold)}/>`).join("")}${T(-80, 20, 40, C.dark, "?")}`,
  n_trophy: (o, ln, C) => `<path d="M-50 -90 L50 -90 Q50 0 0 10 Q-50 0 -50 -90 Z" ${o(C.gold)}/><path d="M-50 -76 Q-90 -76 -80 -40 Q-70 -16 -40 -20 M50 -76 Q90 -76 80 -40 Q70 -16 40 -20" ${ln(6)}/>
    <path d="M-10 10 L10 10 L14 50 L-14 50 Z" ${o(C.gold, 4)}/><rect x="-50" y="50" width="100" height="40" ${o(C.brown)}/>${[-30, 0, 30].map((x) => `<circle cx="${x}" cy="70" r="8" ${o(C.red, 3)}/>`).join("")}`,
  n_bigcup: (o, ln, C) => `<path d="M-70 -80 L70 -80 Q70 10 0 20 Q-70 10 -70 -80 Z" ${o(C.grey)}/><path d="M-70 -60 Q-110 -40 -90 0 L-60 -10 M70 -60 Q110 -40 90 0 L60 -10" ${ln(8)}/><ellipse cx="0" cy="-80" rx="70" ry="12" ${o(C.white, 4)}/>
    <path d="M-10 20 L10 20 L20 70 L-20 70 Z" ${o(C.grey, 4)}/><rect x="-46" y="70" width="92" height="30" ${o(C.dark)}/>`,
  n_rugbyball: (o, ln, C) => `<g transform="rotate(-30)"><ellipse rx="100" ry="60" ${o(C.white)}/><path d="M-70 -40 Q0 -64 70 -40 M-70 40 Q0 64 70 40" ${ln(3)}/><path d="M-30 -10 L30 -10 M-30 10 L30 10" ${ln(6, C.gold)}/></g>
    <path d="M-110 90 L-110 20 L-60 60 Z" ${o(C.gold, 4)}/>${T(90, 90, 40, C.dark, "?")}`,
  n_soccerball: (o, ln, C) => `<circle r="80" ${o(C.white)}/><path d="${Array.from({ length: 5 }, (_, i) => { const a = (i * 72 - 90) * Math.PI / 180; return `${i ? "L" : "M"}${(Math.cos(a) * 28).toFixed(1)} ${(Math.sin(a) * 28).toFixed(1)}`; }).join(" ")} Z" fill="#111"/>
    ${Array.from({ length: 5 }, (_, i) => { const a = (i * 72 - 90) * Math.PI / 180; return `<path d="M${(Math.cos(a) * 28).toFixed(1)} ${(Math.sin(a) * 28).toFixed(1)} L${(Math.cos(a) * 54).toFixed(1)} ${(Math.sin(a) * 54).toFixed(1)}" ${ln(3)}/><circle cx="${(Math.cos(a) * 70).toFixed(1)}" cy="${(Math.sin(a) * 70).toFixed(1)}" r="12" fill="#111"/>`; }).join("")}<path d="M-110 100 Q0 80 110 100" ${ln(6, C.green)}/>`,
  n_goalnet: (o, ln, C) => `<path d="M-110 80 L-110 -60 L110 -60 L110 80" ${ln(10, C.white)}/><path d="M-110 80 L-110 -60 L110 -60 L110 80" ${ln(3)}/>${Array.from({ length: 10 }, (_, i) => `<path d="M${-100 + i * 22} -56 L${-96 + i * 20} 80" ${ln(1.5, C.grey)}/>`).join("")}${Array.from({ length: 6 }, (_, i) => `<path d="M-106 ${-40 + i * 22} L106 ${-40 + i * 22}" ${ln(1.5, C.grey)}/>`).join("")}
    <circle cx="40" cy="20" r="24" ${o(C.white)}/><path d="M30 12 l10 -6 l10 6 l-4 12 l-12 0 Z" fill="#111"/><path d="M-130 90 L130 90" ${ln(6, C.green)}/>`,
  n_netballhoop: (o, ln, C) => `<path d="M0 110 L0 -40" ${ln(8, C.grey)}/><path d="M0 -40 L40 -40" ${ln(6)}/><ellipse cx="66" cy="-40" rx="28" ry="8" ${ln(5, C.orange)}/>${[46, 58, 70, 82].map((x) => `<path d="M${x} -36 L${x + 4} 0" ${ln(2)}/>`).join("")}
    <circle cx="-50" cy="-60" r="30" ${o(C.white)}/><path d="M-80 -60 Q-50 -40 -20 -60 M-50 -90 Q-30 -60 -50 -30" ${ln(3)}/>`,
  n_basketball: (o, ln, C) => `<circle r="80" ${o(C.orange)}/><path d="M-80 0 L80 0 M0 -80 L0 80" ${ln(4)}/><path d="M-56 -56 Q-20 0 -56 56 M56 -56 Q20 0 56 56" ${ln(4)}/><path d="M-110 100 L110 100" ${ln(6, C.brown)}/>`,
  n_twoflags: (o, ln, C) => `<path d="M-30 100 L30 100 L20 60 L-20 60 Z" ${o(C.gold)}/><path d="M-20 60 Q-60 20 -40 -30 Q-20 -70 0 -40 Q20 -70 40 -30 Q60 20 20 60 Z" ${o(C.gold)}/><circle cx="0" cy="-50" r="34" ${o(C.white)}/><path d="M-10 -60 l10 -6 l10 6 l-4 12 l-12 0 Z" fill="#111"/>${T(0, 40, 22, C.dark, "2023")}`,
  n_lineout: (o, ln, C) => `<path d="M-130 90 Q0 76 130 90" ${ln(6, C.green)}/>${[-60, 0, 60].map((x, i) => `<g transform="translate(${x} ${i === 1 ? -20 : 10})"><circle cx="0" cy="-50" r="12" ${o(C.cream, 3)}/><path d="M-16 -36 L16 -36 L14 10 L-14 10 Z" ${o(i % 2 ? C.gold : C.green, 3)}/><path d="M-6 10 L-8 60 M6 10 L8 60" ${ln(6)}/>${i === 1 ? `<path d="M-14 -36 L-20 -80 M14 -36 L20 -80" ${ln(6)}/>` : ""}</g>`).join("")}
    <g transform="translate(0 -110) rotate(-20)"><ellipse rx="20" ry="12" ${o(C.white, 3)}/></g>`,
  n_tackle: (o, ln, C) => `<path d="M-130 90 Q0 76 130 90" ${ln(6, C.green)}/>${["1", "2", "3", "4", "5", "6"].map((t, i) => `<circle cx="${-100 + i * 40}" cy="-60" r="16" ${o(i < 4 ? C.yellow : C.cream, 3)}/>${T(-100 + i * 40, -53, 18, C.dark, t)}`).join("")}
    <g transform="translate(0 30) rotate(-20)"><ellipse rx="70" ry="40" ${o(C.brown)}/><path d="M-50 -24 Q0 -40 50 -24 M-50 24 Q0 40 50 24" ${ln(3)}/></g>`,
  n_golfflag: (o, ln, C) => `<ellipse cx="0" cy="70" rx="120" ry="34" ${o(C.green)}/><ellipse cx="20" cy="70" rx="14" ry="5" fill="#111"/><path d="M20 70 L20 -100" ${ln(5)}/><path d="M22 -100 L90 -80 L22 -60 Z" ${o(C.red)}/>
    <circle cx="-50" cy="56" r="10" ${o(C.white, 3)}/>${T(-70, -40, 36, C.dark, "−3")}`,
  n_sharkfin: (o, ln, C) => `<path d="M-130 90 Q0 70 130 90" ${ln(6, C.green)}/><path d="M-10 30 L10 30 L4 90 L-4 90 Z" ${o(C.white, 4)}/><circle cx="0" cy="0" r="30" ${o(C.white)}/>${[[-10, -10], [10, -6], [0, 10], [-14, 8], [14, 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${C.grey}"/>`).join("")}
    <g transform="rotate(-40)"><rect x="-6" y="-140" width="12" height="100" rx="3" ${o(C.grey)}/><path d="M-6 -44 L-40 -36 L-40 -26 L6 -34 Z" ${o(C.grey, 4)}/></g>${T(80, -40, 50, C.dark, "?")}`,
  n_court: (o, ln, C) => `<path d="M-90 -100 L90 -100 L120 100 L-120 100 Z" ${o(C.blue)}/><path d="M-90 -100 L90 -100 L120 100 L-120 100 Z M-70 -100 L-94 100 M70 -100 L94 100 M-108 0 L108 0 M-80 -40 L80 -40 M-84 40 L84 40 M0 -40 L0 40" ${ln(4, C.white)}/>
    <path d="M-104 0 L104 0" ${ln(8)}/><path d="M-118 96 L118 96" ${ln(8, C.yellow)}/>${T(0, 80, 26, C.yellow, "?")}`,
  n_tennisball: (o, ln, C) => `<circle cx="-20" cy="10" r="70" ${o(C.yellow)}/><path d="M-84 -20 Q-30 10 -60 70 M44 40 Q-10 10 20 -50" ${ln(5, C.white)}/>${T(80, -50, 34, C.dark, "1")}${T(100, 10, 34, C.dark, "2")}${T(80, 70, 34, C.dark, "?")}`,
  n_trophyplate: (o, ln, C) => `<path d="M-50 -100 L50 -100 Q50 -20 0 -10 Q-50 -20 -50 -100 Z" ${o(C.gold)}/><path d="M-10 -10 L10 -10 L16 30 L-16 30 Z" ${o(C.gold, 4)}/><rect x="-60" y="30" width="120" height="70" ${o(C.dark)}/>
    ${[44, 56, 68, 80, 92].map((y) => `<path d="M-46 ${y} L46 ${y}" ${ln(3, C.gold)}/>`).join("")}${[[-90, -70], [90, -60]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4)}/>`).join("")}`,
  n_claycourt: (o, ln, C) => `<path d="M-90 -80 L90 -80 L120 100 L-120 100 Z" ${o(C.orange)}/><path d="M-90 -80 L90 -80 L120 100 L-120 100 Z M-104 10 L104 10 M-80 -30 L80 -30 M0 -30 L0 50 M-84 50 L84 50" ${ln(4, C.white)}/><path d="M-104 10 L104 10" ${ln(8)}/>
    <circle cx="50" cy="-50" r="12" ${o(C.yellow, 3)}/><path d="M50 -38 Q60 0 40 40" fill="none" stroke="${C.brown}" stroke-width="3" stroke-dasharray="4 5"/>`,
  n_penalty: (o, ln, C) => oval("penalty", ln, `<path d="M-130 110 L-130 -30 L130 -30 L130 110 Z" ${o(C.green)}/><path d="M-80 -30 L-80 -100 L80 -100 L80 -30" ${ln(8, C.white)}/><path d="M-80 -30 L-80 -100 L80 -100 L80 -30" ${ln(2)}/><path d="M-130 -30 L130 -30" ${ln(4, C.white)}/>
    <circle cx="0" cy="60" r="6" fill="${C.white}"/><circle cx="0" cy="50" r="18" ${o(C.white, 3)}/><path d="M0 -26 L0 40" stroke="${C.yellow}" stroke-width="3" stroke-dasharray="6 6"/>${T(40, 14, 30, C.yellow, "?")}`),
  n_desertgoal: (o, ln, C) => oval("desertgoal", ln, `<path d="M-130 60 Q-40 20 40 50 Q100 70 130 40 L130 110 L-130 110 Z" ${o(C.yellow)}/><circle cx="80" cy="-70" r="24" ${o(C.orange)}/><path d="M-90 50 L-90 -30 L30 -30 L30 50" ${ln(8, C.white)}/><path d="M-90 50 L-90 -30 L30 -30 L30 50" ${ln(2)}/>
    <circle cx="70" cy="60" r="18" ${o(C.white, 3)}/><path d="M64 54 l6 -4 l6 4 l-2 8 l-8 0 Z" fill="#111"/>`),
  n_pitchfork: (o, ln, C) => `<path d="M0 110 L0 -40" ${ln(10, C.red)}/><path d="M0 110 L0 -40" ${ln(2.5)}/><path d="M-50 -40 Q-50 -10 0 -10 Q50 -10 50 -40" ${ln(8, C.red)}/>${[-50, 0, 50].map((x) => `<path d="M${x} -40 L${x} -90" ${ln(8, C.red)}/><path d="M${x - 10} -86 L${x} -110 L${x + 10} -86 Z" ${o(C.red, 4)}/>`).join("")}`,
  n_shirt7: (o, ln, C) => `<path d="M-40 -90 Q0 -70 40 -90 L100 -60 L80 -20 L60 -30 L60 100 L-60 100 L-60 -30 L-80 -20 L-100 -60 Z" ${o(C.white)}/><path d="M-40 -90 Q0 -70 40 -90" ${ln(6, C.red)}/>${T(0, 60, 110, C.red, "7")}`,
  n_goldball: (o, ln, C) => `<path d="M-30 100 L30 100 L20 70 L-20 70 Z" ${o(C.dark)}/><circle cx="0" cy="0" r="70" ${o(C.gold)}/>${Array.from({ length: 5 }, (_, i) => { const a = (i * 72 - 90) * Math.PI / 180; return `<path d="M${(Math.cos(a) * 24).toFixed(1)} ${(Math.sin(a) * 24).toFixed(1)} L${(Math.cos(a) * 60).toFixed(1)} ${(Math.sin(a) * 60).toFixed(1)}" ${ln(3)}/>`; }).join("")}
    <path d="${Array.from({ length: 5 }, (_, i) => { const a = (i * 72 - 90) * Math.PI / 180; return `${i ? "L" : "M"}${(Math.cos(a) * 24).toFixed(1)} ${(Math.sin(a) * 24).toFixed(1)}`; }).join(" ")} Z" ${o(C.yellow, 3)}/>${[[-90, -60], [90, -70]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4)}/>`).join("")}`,
  n_dunk: (o, ln, C) => `<rect x="20" y="-110" width="90" height="60" ${o(C.white)}/><rect x="50" y="-90" width="30" height="24" ${ln(3, C.red)}/><ellipse cx="60" cy="-46" rx="28" ry="6" ${ln(5, C.orange)}/>${[40, 52, 64, 76].map((x) => `<path d="M${x} -42 L${x + 4} -14" ${ln(2)}/>`).join("")}
    <circle cx="40" cy="-70" r="16" ${o(C.orange, 3)}/><g transform="translate(-40 10)"><circle cx="0" cy="-50" r="12" ${o(C.brown, 3)}/><path d="M0 -38 L0 10 M0 -30 L40 -70 M0 -28 L-30 -50 M0 10 L-20 50 M0 10 L24 40" ${ln(8)}/><rect x="-10" y="-38" width="20" height="30" ${o(C.red, 3)}/></g>`,
  n_arc: (o, ln, C) => oval("arc", ln, `<path d="M-120 -100 L120 -100 L120 110 L-120 110 Z" ${o(C.brown)}/><path d="M-90 -100 L-90 -30 Q0 100 90 -30 L90 -100" ${ln(5, C.white)}/><path d="M-30 -100 L-30 -10 L30 -10 L30 -100" ${ln(4, C.white)}/>
    <circle cx="0" cy="70" r="20" ${o(C.orange, 4)}/><path d="M0 50 Q-10 -20 0 -86" fill="none" stroke="${C.yellow}" stroke-width="3" stroke-dasharray="6 6"/>`),
  n_stopwatch: (o, ln, C) => `<rect x="-14" y="-110" width="28" height="20" rx="4" ${o(C.grey)}/><path d="M50 -80 L66 -96" ${ln(8)}/><circle cx="0" cy="10" r="90" ${o(C.grey)}/><circle cx="0" cy="10" r="74" ${o(C.white)}/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M${(Math.sin(i * Math.PI / 6) * 62).toFixed(1)} ${(10 - Math.cos(i * Math.PI / 6) * 62).toFixed(1)} L${(Math.sin(i * Math.PI / 6) * 70).toFixed(1)} ${(10 - Math.cos(i * Math.PI / 6) * 70).toFixed(1)}" ${ln(3)}/>`).join("")}<path d="M0 10 L36 -40" ${ln(5, C.red)}/><circle cx="0" cy="10" r="7" fill="#111"/>${T(0, 60, 20, C.dark, "1936")}`,
  n_hurdles: (o, ln, C) => `<path d="M-130 90 L130 90" ${ln(6, C.red)}/>${[-80, 0, 80].map((x) => `<path d="M${x - 24} 90 L${x - 24} 30 M${x + 24} 90 L${x + 24} 30" ${ln(5)}/><rect x="${x - 30}" y="20" width="60" height="14" ${o(C.white, 3)}/><path d="M${x - 10} 20 L${x - 10} 34 M${x + 10} 20 L${x + 10} 34" ${ln(6, C.red)}/>`).join("")}
    <g transform="translate(0 -50)"><circle cx="0" cy="-30" r="12" ${o(C.cream, 3)}/><path d="M0 -18 L-6 14 M-4 -8 L30 -24 M-4 -6 L-36 6 M-6 14 L40 10 M-6 14 L-40 30" ${ln(7)}/></g>`,
  n_javelin: (o, ln, C) => `<path d="M-130 90 Q0 76 130 90" ${ln(6, C.green)}/><path d="M-110 70 L110 -90" ${ln(6, C.grey)}/><path d="M100 -82 L118 -96 L106 -76 Z" ${o(C.dark, 3)}/><rect x="-40" y="-2" width="30" height="10" transform="rotate(-36 -25 3)" ${o(C.dark, 2)}/>
    ${T(-60, -50, 50, C.dark, "?")}`,
  n_runtrack: (o, ln, C) => `<rect x="-120" y="-80" width="240" height="160" rx="80" ${o(C.red)}/><rect x="-70" y="-40" width="140" height="80" rx="40" ${o(C.green)}/>${[-70, -60, -50].map((d) => `<rect x="${d - 50}" y="${d - 10 + 10}" width="${-2 * d + 100 - 40 + 40}" height="${-2 * d - 20 + 20}" rx="${-d + 10}" fill="none" stroke="${C.white}" stroke-width="2"/>`).join("")}
    <path d="M30 -80 L30 -40" ${ln(4, C.white)}/>`,
  n_torchrelay: (o, ln, C) => `<path d="M-14 110 L-24 0 L24 0 L14 110 Z" ${o(C.gold)}/><path d="M-36 0 L36 0 L28 -20 L-28 -20 Z" ${o(C.gold)}/><path d="M0 -20 Q-46 -60 -20 -110 Q-6 -70 0 -120 Q20 -76 30 -100 Q50 -56 0 -20 Z" ${o(C.orange)}/><path d="M0 -26 Q-14 -52 0 -82 Q12 -52 0 -26 Z" ${o(C.yellow, 3)}/>
    ${T(80, 70, 26, C.dark, "2032")}`,
  n_rings: (o, ln, C) => `${[[-70, -20, C.blue], [0, -20, C.dark], [70, -20, C.red], [-35, 20, C.yellow], [35, 20, C.green]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="34" fill="none" stroke="#111" stroke-width="14"/><circle cx="${x}" cy="${y}" r="34" fill="none" stroke="${c}" stroke-width="8"/>`).join("")}${T(0, 100, 28, C.dark, "2024")}`,
  n_laurel: (o, ln, C) => `${[-1, 1].map((s) => `<path d="M${s * 10} 90 Q${s * 100} 40 ${s * 70} -80" ${ln(5, C.brown)}/>${Array.from({ length: 7 }, (_, i) => { const t = i / 6, x = s * (10 + 90 * Math.sin(t * 2.4)), y = 90 - t * 170; return leaf(o, C, x.toFixed(0), y.toFixed(0), s > 0 ? -60 - t * 50 : 240 + t * 50, 1.1); }).join("")}`).join("")}
    ${T(0, 20, 40, C.dark, "?")}`,
  n_swimmer: (o, ln, C) => `${sea(o, ln, C, 10)}<path d="M-120 50 L120 50" stroke="${C.red}" stroke-width="7" stroke-dasharray="14 8"/><circle cx="0" cy="4" r="26" ${o(C.yellow)}/><path d="M-20 -2 L20 -2" ${ln(7, C.dark)}/><path d="M-60 -14 q10 10 0 20 M60 -14 q-10 10 0 20" ${ln(4, C.white)}/>${T(0, -50, 50, C.dark, "?")}`,
  n_frog: (o, ln, C) => `<path d="M-110 0 Q-110 -30 -80 -30 L80 -30 Q110 -30 110 0" ${ln(8, C.dark)}/>${[-50, 50].map((x) => `<ellipse cx="${x}" cy="0" rx="40" ry="30" ${o(C.blue)}/><ellipse cx="${x - 10}" cy="-8" rx="14" ry="8" fill="${C.sky}"/>`).join("")}<path d="M-10 0 Q0 -10 10 0" ${ln(6)}/>
    <path d="M-110 70 q20 -14 40 0 q20 14 40 0 q20 -14 40 0 q20 14 40 0 q20 -14 40 0" ${ln(5, C.blue)}/>${T(0, -60, 34, C.dark, "?")}`,
  n_gloves: (o, ln, C) => `${[[-50, -10, -20], [50, 10, 20]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-40 40 L-44 -20 Q-44 -70 0 -70 Q44 -70 44 -20 L40 40 Z" ${o(C.red)}/><path d="M44 -20 Q66 -24 60 10 Q54 26 40 24" ${o(C.red, 5)}/><rect x="-44" y="40" width="88" height="40" rx="6" ${o(C.white)}/></g>`).join("")}`,
  n_jersey: (o, ln, C) => `<path d="M-130 110 L130 -40 L130 110 Z" ${o(C.green)}/><g transform="translate(-10 10) rotate(-30)">${[-40, 40].map((x) => `<circle cx="${x}" cy="20" r="28" ${ln(5)}/>`).join("")}<path d="M-40 20 L-14 -20 L30 -20 L40 20 M-14 -20 L0 20 L30 -20" ${ln(5)}/>
    <circle cx="0" cy="-64" r="10" ${o(C.cream, 3)}/><path d="M-20 -52 L16 -52 L14 -26 L-16 -26 Z" ${o(C.white, 3)}/>${T(0, -32, 20, C.dark, "?")}</g>`,
  n_nightcar: (o, ln, C) => `<rect x="-130" y="-110" width="260" height="220" rx="110" ${o(C.dark)}/><path d="M60 -80 a24 24 0 1 0 20 36 a18 18 0 1 1 -20 -36 Z" ${o(C.cream, 3)}/>
    <path d="M-100 30 L-100 10 L-70 0 L-40 -20 L30 -20 L60 0 L100 10 L100 30 Z" ${o(C.blue)}/>${[-60, 60].map((x) => `<circle cx="${x}" cy="32" r="16" ${o(C.dark)}/>`).join("")}<path d="M100 14 L130 4 L130 30 Z" fill="${C.yellow}" opacity=".7"/>${T(-60, -50, 30, C.yellow, "24h")}`,
  n_roses: (o, ln, C) => `<path d="M-130 90 Q0 76 130 90" ${ln(6, C.green)}/><path d="M-80 30 Q-50 -10 20 -10 L50 -40 Q60 -50 74 -44 L80 -30 L64 -24 L56 0 Q56 30 30 36 L-40 36 Q-70 40 -80 30 Z" ${o(C.brown)}/>${[-60, -30, 20, 40].map((x, i) => `<path d="M${x} 34 L${x + (i % 2 ? 16 : -14)} 84" ${ln(6)}/>`).join("")}
    <path d="M-10 -14 L-4 -50 L20 -50 L18 -16" ${o(C.yellow, 4)}/><circle cx="8" cy="-60" r="10" ${o(C.cream, 3)}/><path d="M-4 -68 L20 -68 L22 -60 L-6 -60 Z" ${o(C.red, 3)}/><path d="M-80 20 Q-110 20 -120 50" ${ln(6)}/>`,
  n_dartboard: (o, ln, C) => `<circle r="100" ${o(C.dark)}/>${Array.from({ length: 20 }, (_, i) => `<path d="M0 0 L${(Math.sin(i * Math.PI / 10) * 84).toFixed(1)} ${(-Math.cos(i * Math.PI / 10) * 84).toFixed(1)} A84 84 0 0 1 ${(Math.sin((i + 1) * Math.PI / 10) * 84).toFixed(1)} ${(-Math.cos((i + 1) * Math.PI / 10) * 84).toFixed(1)} Z" fill="${i % 2 ? C.cream : C.dark}"/>`).join("")}
    <circle r="84" fill="none" stroke="${C.red}" stroke-width="8"/><circle r="50" fill="none" stroke="${C.green}" stroke-width="8"/><circle r="14" ${o(C.green, 3)}/><circle r="6" fill="${C.red}"/><path d="M40 -60 L10 -10" ${ln(5)}/><path d="M40 -60 L56 -76 M40 -60 L52 -54" ${ln(5, C.red)}/>`,
  n_cue: (o, ln, C) => `<rect x="-120" y="-80" width="240" height="160" rx="16" ${o(C.brown)}/><rect x="-104" y="-64" width="208" height="128" rx="6" ${o(C.green)}/><path d="M-20 -40 L40 -40 L10 10 Z" fill="none" stroke="${C.brown}" stroke-width="5"/>${T(10, -16, 24, C.white, "?")}
    <circle cx="-50" cy="30" r="12" ${o(C.white, 3)}/><path d="M-70 40 L-130 70" ${ln(8, C.cream)}/>`,
  n_bowls: (o, ln, C) => oval("bowls", ln, `<path d="M-130 30 Q0 10 130 30 L130 110 L-130 110 Z" ${o(C.green)}/>${[[-60, 60], [30, 70], [60, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="24" ${o(C.dark)}/><circle cx="${x}" cy="${y}" r="8" ${o(C.red, 2)}/>`).join("")}<circle cx="0" cy="40" r="10" ${o(C.white, 3)}/>
    <path d="M-120 90 Q-60 0 -10 34" fill="none" stroke="${C.white}" stroke-width="3" stroke-dasharray="6 6"/>`),
  n_surfboard: (o, ln, C) => `${sea(o, ln, C, 40)}<path d="M-30 40 Q-110 -20 -100 -60 Q-40 -40 0 30 Z" ${o(C.white, 4)}/><g transform="rotate(-70)"><ellipse rx="110" ry="24" ${o(C.yellow)}/><path d="M-100 0 L100 0" ${ln(3, C.red)}/></g>${T(80, -50, 40, C.dark, "8?")}`,
  n_waves: (o, ln, C) => `${oval("waves", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-140 40 Q-80 -80 0 -40 Q-40 -40 -40 0 Q-20 30 40 20 L140 40 L140 120 L-140 120 Z" ${o(C.blue)}/><path d="M-60 -40 Q0 -60 20 -30" ${ln(5, C.white)}/>
    <path d="M-140 80 Q0 60 140 80 L140 120 L-140 120 Z" ${o(C.yellow)}/>`)}`,
  n_bib: (o, ln, C) => `<path d="M-60 -90 L-30 -90 Q0 -70 30 -90 L60 -90 L70 100 L-70 100 Z" ${o(C.red)}/><circle cx="0" cy="10" r="46" ${o(C.white)}/>${T(0, 26, 44, C.dark, "GA")}`,
  n_oars: (o, ln, C) => `${sea(o, ln, C, 40)}<path d="M-120 30 L120 30 L110 42 L-110 42 Z" ${o(C.yellow)}/>${[-75, -25, 25, 75].map((x) => `<path d="M${x} 30 L${x - 40} 90" ${ln(4)}/><path d="M${x - 46} 80 L${x - 34} 100 L${x - 50} 106 Z" ${o(C.green, 3)}/><circle cx="${x}" cy="10" r="9" ${o(C.cream, 3)}/><path d="M${x} 18 L${x + 6} 30" ${ln(6, C.green)}/>`).join("")}`,
  n_skate: (o, ln, C) => `<path d="M-90 60 L80 60 Q110 60 110 40" ${ln(8, C.grey)}/><path d="M-60 60 L-60 0 Q-60 -40 -20 -40 L20 -40 L40 0 L60 10 Q80 20 80 40 L-60 40" ${o(C.dark)}/><path d="M-40 -20 L20 -20 M-40 0 L30 0" ${ln(3, C.white)}/>
    <path d="M-120 90 Q0 76 120 90" ${ln(5, C.sky)}/>${[[-100, -60], [90, -70]].map(([x, y]) => `<path d="M${x} ${y - 14} l0 28 M${x - 14} ${y} l28 0 M${x - 10} ${y - 10} l20 20 M${x + 10} ${y - 10} l-20 20" ${ln(3, C.sky)}/>`).join("")}`,
  n_gridball: (o, ln, C) => `<path d="M-130 -110 L130 -110 L130 110 L-130 110 Z" fill="none"/><g transform="rotate(-30)"><ellipse rx="96" ry="54" ${o(C.brown)}/><path d="M-60 -36 Q0 -54 60 -36 M-60 36 Q0 54 60 36" ${ln(3)}/><path d="M-30 0 L30 0" ${ln(4, C.white)}/>${[-20, -10, 0, 10, 20].map((x) => `<path d="M${x} -8 L${x} 8" ${ln(3, C.white)}/>`).join("")}</g>
    ${[-100, 100].map((x) => `<path d="M${x} 110 L${x} 40 M${x - 20} 40 L${x + 20} 40 M${x - 20} 40 L${x - 20} -10 M${x + 20} 40 L${x + 20} -10" ${ln(5, C.yellow)}/>`).join("")}`,
  n_baseball: (o, ln, C) => `<circle cx="20" cy="10" r="70" ${o(C.white)}/><path d="M-30 -40 Q0 10 -30 60 M70 -40 Q40 10 70 60" ${ln(3, C.red)}/>${[-30, -14, 0, 14, 30].map((y) => `<path d="M${-26 + Math.abs(y) * .1} ${y + 10} l8 -4 M${66 - Math.abs(y) * .1} ${y + 10} l-8 -4" ${ln(2, C.red)}/>`).join("")}
    <g transform="rotate(40)"><rect x="-130" y="-14" width="110" height="20" rx="10" ${o(C.brown)}/></g>`,
  n_stumpsball: (o, ln, C) => `${[-30, -6, 18].map((x) => `<rect x="${x}" y="-60" width="12" height="150" rx="4" ${o(C.cream)}/>`).join("")}<rect x="-32" y="-70" width="62" height="9" rx="4" ${o(C.brown, 4)}/>
    <path d="M-110 90 L120 90" ${ln(6, C.green)}/><circle cx="-60" cy="80" r="14" ${o(C.red)}/><path d="M-120 -40 Q-90 20 -60 70" fill="none" stroke="${C.dark}" stroke-width="3" stroke-dasharray="6 6"/>${[-40, -16].map((x) => `<path d="M${x} 90 l-6 -14 l12 0 Z" ${o(C.white, 3)}/>`).join("")}`,
  n_gymbeam: (o, ln, C) => `<rect x="-120" y="40" width="240" height="16" rx="4" ${o(C.brown)}/><path d="M-90 56 L-100 110 M-80 56 L-70 110 M90 56 L100 110 M80 56 L70 110" ${ln(6, C.grey)}/>
    <g transform="translate(0 -20)"><circle cx="0" cy="-60" r="12" ${o(C.cream, 3)}/><path d="M0 -48 L0 0 M0 -40 L-50 -70 M0 -40 L50 -70 M0 0 L-20 60 M0 0 L40 30" ${ln(7)}/><path d="M-10 -40 L10 -40 L8 0 L-8 0 Z" ${o(C.pink, 3)}/></g>${T(80, -60, 40, C.dark, "10")}`,
  n_finishline: (o, ln, C) => `<path d="M-130 90 L130 90" ${ln(6)}/>${[-100, 100].map((x) => `<path d="M${x} 90 L${x} -40" ${ln(6)}/>`).join("")}<rect x="-100" y="-60" width="200" height="30" ${o(C.white)}/>${Array.from({ length: 10 }, (_, i) => `<rect x="${-100 + i * 20}" y="${-60 + (i % 2) * 15}" width="20" height="15" fill="#111"/>`).join("")}
    <path d="M-100 30 L100 30" ${ln(5, C.red)}/>${T(0, 70, 30, C.dark, "1:59")}`,
  n_footy: (o, ln, C) => `<g transform="rotate(-30)"><ellipse rx="96" ry="58" ${o(C.red)}/><path d="M-60 -36 Q0 -56 60 -36 M-60 36 Q0 56 60 36" ${ln(3)}/><path d="M-20 0 L20 0" ${ln(5, C.white)}/>${[-12, -4, 4, 12].map((x) => `<path d="M${x} -6 L${x} 6" ${ln(3, C.white)}/>`).join("")}</g>
    ${[[-100, 70], [100, 70]].map(([x, y]) => `<path d="M${x} 110 L${x} ${y - 60}" ${ln(6, C.white)}/><path d="M${x} 110 L${x} ${y - 60}" ${ln(2)}/>`).join("")}`,
  n_magpie: (o, ln, C) => `<path d="M-130 90 Q0 76 130 90" ${ln(6, C.green)}/>${[-60, -20, 20, 60].map((x, i) => `<path d="M${x} 90 L${x} ${i % 3 ? -110 : -60}" ${ln(7, C.white)}/><path d="M${x} 90 L${x} ${i % 3 ? -110 : -60}" ${ln(2)}/>`).join("")}
    <g transform="translate(0 -20) rotate(-20)"><ellipse rx="34" ry="20" ${o(C.red, 4)}/><path d="M-8 0 L8 0" ${ln(3, C.white)}/></g>${T(-90, -30, 44, C.dark, "?")}`,
  n_rabbit: (o, ln, C) => `<g transform="rotate(20)"><ellipse rx="96" ry="58" ${o(C.white)}/><path d="M-60 -36 Q0 -56 60 -36 M-60 36 Q0 56 60 36" ${ln(3)}/><path d="M-20 0 L20 0" ${ln(5, C.grey)}/>${[-12, -4, 4, 12].map((x) => `<path d="M${x} -6 L${x} 6" ${ln(3, C.grey)}/>`).join("")}</g>${T(-90, -70, 44, C.dark, "?")}${T(90, 100, 44, C.dark, "?")}`,
  n_shield: (o, ln, C) => oval("shield", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.green}"/><rect x="-40" y="-120" width="80" height="240" ${o(C.yellow, 4)}/>${[-90, 90].map((y) => `${[-16, -4, 8].map((x) => `<rect x="${x}" y="${y - 22}" width="8" height="40" rx="2" ${o(C.cream, 2.5)}/>`).join("")}`).join("")}<circle cx="10" cy="20" r="12" ${o(C.red, 3)}/>${T(-90, 10, 50, C.white, "?")}`),
  /* ---------- music ---------- */
  n_kombi: (o, ln, C) => `<path d="M-110 50 L-110 -40 Q-110 -80 -70 -80 L90 -80 Q110 -80 110 -50 L110 50 Z" ${o(C.sky)}/><path d="M-110 -10 L110 -10 L110 50 L-110 50 Z" ${o(C.white)}/><path d="M60 -10 Q0 -40 -60 -10" ${ln(5, C.sky)}/><circle cx="0" cy="-6" r="16" ${o(C.white, 4)}/><path d="M-10 -14 L0 4 L10 -14" ${ln(3)}/>
    ${[-90, -50, -10, 30].map((x) => `<rect x="${x}" y="-66" width="32" height="34" rx="6" ${o(C.cream, 3)}/>`).join("")}${[-64, 64].map((x) => `<circle cx="${x}" cy="54" r="24" ${o(C.dark)}/><circle cx="${x}" cy="54" r="9" ${o(C.grey, 3)}/>`).join("")}<path d="M-120 90 L120 90" ${ln(5, C.yellow)}/>`,
  n_bigmic: (o, ln, C) => `<path d="M0 110 L0 -10 M-50 110 L50 110" ${ln(7, C.grey)}/><rect x="-26" y="-110" width="52" height="80" rx="26" ${o(C.grey)}/>${[-90, -74, -58].map((y) => `<path d="M-22 ${y} L22 ${y}" ${ln(2)}/>`).join("")}<rect x="-30" y="-36" width="60" height="22" rx="6" ${o(C.dark)}/>${T(80, 0, 60, C.dark, "?")}${[[-80, -60], [-90, 30]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4, C.gold)}/>`).join("")}`,
  n_helo: (o, ln, C) => `<path d="M-110 -70 L110 -70" ${ln(6)}/><path d="M0 -70 L0 -50" ${ln(6)}/><path d="M-70 -10 Q-70 -50 -20 -50 L40 -50 Q70 -50 70 -10 Q70 20 30 20 L-40 20 Q-70 20 -70 -10 Z" ${o(C.green)}/><path d="M20 -44 Q60 -44 62 -12 L20 -12 Z" ${o(C.sky, 3)}/>
    <path d="M-70 -14 L-130 -24" ${ln(10, C.green)}/><path d="M-70 -14 L-130 -24" ${ln(2)}/><path d="M-130 -44 L-130 -4" ${ln(5)}/><path d="M-40 20 L-50 44 M30 20 L40 44 M-70 44 L60 44" ${ln(5)}/><path d="M-120 90 Q-60 60 0 80 Q60 100 120 70" ${o(C.green, 4)}/>`,
  n_rockhorse: (o, ln, C) => `<path d="M-110 70 Q0 120 110 70" ${ln(10, C.brown)}/><path d="M-110 70 Q0 120 110 70" ${ln(3)}/><path d="M-60 20 Q-60 -20 -20 -20 L40 -20 L50 -60 Q56 -80 76 -76 L96 -60 L86 -46 L74 -50 L68 -10 Q66 20 40 20 Z" ${o(C.cream)}/>
    ${[[-50, 20, -70, 80], [-20, 20, -24, 92], [20, 20, 24, 92], [44, 20, 70, 80]].map(([a, b, c, d]) => `<path d="M${a} ${b} L${c} ${d}" ${ln(8)}/>`).join("")}<path d="M50 -64 Q30 -40 40 -20" ${ln(8, C.red)}/><path d="M-60 0 Q-90 -10 -96 20" ${ln(8, C.red)}/><circle cx="74" cy="-64" r="4" fill="#111"/><rect x="-20" y="-30" width="40" height="14" rx="4" ${o(C.red, 3)}/>`,
  n_friday: (o, ln, C) => `${cal(o, C, "FRI", "?")}${[[-100, 70, C.dark], [100, -60, C.dark]].map(([x, y, c]) => `<path d="M${x} ${y} l0 -40 l20 -6 l0 34" ${ln(5, c)}/><ellipse cx="${x - 6}" cy="${y}" rx="9" ry="7" fill="${c}"/><ellipse cx="${x + 14}" cy="${y - 6}" rx="9" ry="7" fill="${c}"/>`).join("")}`,
  n_folkguitar: (o, ln, C) => `<g transform="rotate(-30)"><path d="M-30 20 Q-70 20 -70 60 Q-70 110 0 110 Q70 110 70 60 Q70 20 30 20 Q50 -10 30 -30 Q0 -50 -30 -30 Q-50 -10 -30 20 Z" ${o(C.orange)}/><circle cx="0" cy="40" r="20" fill="#111"/><rect x="-10" y="-130" width="20" height="110" ${o(C.brown, 4)}/><rect x="-16" y="-150" width="32" height="26" rx="4" ${o(C.dark, 4)}/><rect x="-20" y="76" width="40" height="8" ${o(C.dark, 2)}/></g>
    <path d="M70 -60 l0 -40 l20 -6 l0 34" ${ln(5)}/><ellipse cx="64" cy="-60" rx="9" ry="7" fill="#111"/><ellipse cx="84" cy="-66" rx="9" ry="7" fill="#111"/>`,
  n_threemics: (o, ln, C) => `${[-70, 0, 70].map((x) => `<path d="M${x} 110 L${x} -10" ${ln(6, C.grey)}/><ellipse cx="${x}" cy="-50" rx="22" ry="34" ${o(C.grey)}/><path d="M${x - 18} -60 L${x + 18} -60 M${x - 20} -46 L${x + 20} -46" ${ln(2)}/><rect x="${x - 10}" y="-18" width="20" height="14" rx="3" ${o(C.dark, 3)}/>`).join("")}
    ${[[-110, -90], [110, -96], [0, -110]].map(([x, y]) => `<path d="${twinkle(x, y, 9)}" ${ln(4, C.gold)}/>`).join("")}`,
  n_tornpaper: (o, ln, C) => `<path d="M-8 90 Q-90 30 -86 -30 Q-80 -80 -30 -76 Q-10 -74 -4 -56 L-20 -30 L6 -10 L-14 20 L10 50 Z" ${o(C.red)}/><path d="M12 92 L30 52 L6 22 L26 -8 L2 -28 L16 -56 Q26 -76 50 -76 Q96 -76 92 -24 Q88 40 12 92 Z" ${o(C.red)}/><path d="M-60 -40 Q-50 -56 -36 -56" ${ln(4, C.pink)}/>`,
  n_eyes: (o, ln, C) => `${[-56, 56].map((x) => `<path d="M${x - 50} 0 Q${x} -50 ${x + 50} 0 Q${x} 50 ${x - 50} 0 Z" ${o(C.white)}/><circle cx="${x}" cy="0" r="22" ${o(C.blue, 3)}/><circle cx="${x}" cy="0" r="10" fill="#111"/><circle cx="${x + 7}" cy="-7" r="5" fill="#fff"/><path d="M${x - 46} -20 Q${x} -60 ${x + 46} -20" ${ln(4)}/>${[-30, -10, 10, 30].map((d) => `<path d="M${x + d} ${-40 + Math.abs(d) * .4} L${x + d * 1.3} ${-56 + Math.abs(d) * .4}" ${ln(3)}/>`).join("")}`).join("")}
    <path d="M-40 70 Q0 90 40 70" ${ln(4, C.pink)}/>`,
  n_spotlight: (o, ln, C) => `<path d="M-30 -80 L-120 100 L120 100 L30 -80 Z" fill="${C.yellow}" opacity=".45"/><ellipse cx="0" cy="96" rx="120" ry="16" ${o(C.yellow, 4)}/><rect x="-40" y="-120" width="80" height="44" rx="8" ${o(C.dark)}/><ellipse cx="0" cy="-76" rx="34" ry="8" ${o(C.cream, 3)}/>${T(0, 60, 70, C.dark, "?")}`,
  n_eagle: (o, ln, C) => `<path d="M0 -10 Q-40 -60 -120 -50 Q-90 -30 -96 -20 Q-70 -16 -76 -4 Q-50 0 -40 10 Q-20 20 0 20 Q20 20 40 10 Q50 0 76 -4 Q70 -16 96 -20 Q90 -30 120 -50 Q40 -60 0 -10 Z" ${o(C.brown)}/><circle cx="0" cy="-20" r="16" ${o(C.white)}/><path d="M8 -20 L22 -14 L8 -10 Z" ${o(C.yellow, 3)}/><circle cx="4" cy="-24" r="3" fill="#111"/>
    <path d="M-14 20 L-20 60 L20 60 L14 20" ${o(C.white, 4)}/><path d="M-60 90 l0 -30 l16 -4 l0 26 M50 100 l0 -30 l16 -4 l0 26" ${ln(5)}/>`,
  n_hug: (o, ln, C) => `<path d="M0 60 Q-60 20 -50 -20 Q-40 -50 -10 -40 Q0 -36 0 -24 Q0 -36 10 -40 Q40 -50 50 -20 Q60 20 0 60 Z" ${o(C.red)}/><path d="M-110 -40 Q-120 60 -30 70 Q0 74 20 50" ${ln(22, C.orange)}/><path d="M-110 -40 Q-120 60 -30 70 Q0 74 20 50" fill="none" stroke="${C.dark}" stroke-width="2"/><path d="M110 -40 Q120 60 30 70 Q0 74 -20 50" ${ln(22, C.sky)}/><path d="M110 -40 Q120 60 30 70 Q0 74 -20 50" fill="none" stroke="${C.dark}" stroke-width="2"/>`,
  n_gravyboat: (o, ln, C) => `<ellipse cx="0" cy="80" rx="110" ry="20" ${o(C.white)}/><path d="M-80 0 L60 -10 L110 -40 L90 0 Q80 60 0 64 Q-70 60 -80 0 Z" ${o(C.cream)}/><path d="M-80 10 Q-120 0 -110 40 Q-100 60 -70 40" ${ln(7)}/><ellipse cx="-6" cy="-4" rx="70" ry="10" ${o(C.brown, 3)}/>
    ${[[-30, -40], [0, -60], [30, -40]].map(([x, y]) => `<path d="M${x} ${y + 20} q-10 -10 0 -20 q10 -10 0 -20" ${ln(4, C.grey)}/>`).join("")}${[[-100, -80], [100, -90]].map(([x, y]) => `<path d="${star(x, y, 12)}" ${o(C.gold, 3)}/>`).join("")}`,
  n_southland: (o, ln, C) => `<circle r="110" ${o(C.dark)}/>${[[0, -70, 16], [0, 60, 18], [-56, -4, 14], [50, -20, 12], [24, 20, 8]].map(([x, y, r]) => `<path d="${star(x, y, r)}" ${o(C.white, 3)}/>`).join("")}${[[-80, 60], [80, 70], [70, -80], [-70, -70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="${C.cream}"/>`).join("")}`,
  n_paintpot: (o, ln, C) => `<path d="M-60 0 L-50 90 L50 90 L60 0 Z" ${o(C.grey)}/><ellipse cx="0" cy="0" rx="60" ry="14" ${o(C.orange)}/><path d="M-60 0 Q-64 40 -56 50 Q-48 40 -46 12" ${o(C.orange, 3)}/><g transform="rotate(30)"><rect x="40" y="-140" width="14" height="90" rx="4" ${o(C.brown)}/><path d="M36 -52 L58 -52 L62 -20 L32 -20 Z" ${o(C.orange, 4)}/></g>
    ${[[-100, -60, C.red], [-80, -100, C.blue], [100, 60, C.green], [-110, 30, C.yellow]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="14" ${o(c, 3)}/>`).join("")}`,
  n_lavalamp: (o, ln, C) => `<path d="M-30 -110 L30 -110 L56 40 L-56 40 Z" ${o(C.purple)}/><ellipse cx="-6" cy="-60" rx="12" ry="18" fill="${C.orange}"/><ellipse cx="14" cy="-10" rx="18" ry="24" fill="${C.orange}"/><ellipse cx="-20" cy="20" rx="20" ry="14" fill="${C.orange}"/>
    <path d="M-56 40 L56 40 L30 110 L-30 110 Z" ${o(C.grey)}/><path d="M-40 -120 L40 -120 L30 -108 L-30 -108 Z" ${o(C.grey, 4)}/><path d="${twinkle(-90, -40, 10)} ${twinkle(90, -80, 10)}" ${ln(4, C.gold)}/>`,
  n_awardsmall: (o, ln, C) => `<rect x="-60" y="60" width="120" height="40" ${o(C.dark)}/><path d="M-14 60 L-20 -20 L20 -20 L14 60 Z" ${o(C.gold)}/>${`<path d="${star(0, -60, 50)}" ${o(C.gold, 3)}/>`}${[[-90, -80], [90, -70], [100, 30]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4)}/>`).join("")}${T(0, 88, 20, C.gold, "?")}`,
  n_goldguitar: (o, ln, C) => `<g transform="rotate(-20)"><path d="M-30 20 Q-70 20 -70 60 Q-70 110 0 110 Q70 110 70 60 Q70 20 30 20 Q50 -10 30 -30 Q0 -50 -30 -30 Q-50 -10 -30 20 Z" ${o(C.gold)}/><circle cx="0" cy="40" r="18" fill="#111"/><rect x="-10" y="-130" width="20" height="110" ${o(C.gold, 4)}/><rect x="-16" y="-150" width="32" height="26" rx="4" ${o(C.gold, 4)}/>${[-4, 4].map((x) => `<path d="M${x} -140 L${x} 90" ${ln(1.5)}/>`).join("")}</g>${[[-100, -70], [100, -40], [90, 90]].map(([x, y]) => `<path d="${twinkle(x, y, 12)}" ${ln(4)}/>`).join("")}`,
  n_quiff: (o, ln, C) => `<path d="M-100 -10 L100 -10" ${ln(6, C.gold)}/>${[-50, 50].map((x) => `<path d="M${x - 44} -14 L${x + 44} -14 L${x + 38} 30 Q${x} 50 ${x - 38} 30 Z" ${o(C.gold)}/><path d="M${x - 34} -6 L${x + 34} -6 L${x + 30} 26 Q${x} 40 ${x - 30} 26 Z" fill="${C.dark}"/><path d="M${x - 20} 0 L${x - 6} 0" ${ln(4, C.white)}/>`).join("")}
    <path d="M0 110 L0 70 M-30 110 L30 110" ${ln(5, C.grey)}/>${[[-100, -70], [100, -80], [0, -80]].map(([x, y]) => `<path d="${twinkle(x, y, 12)}" ${ln(4)}/>`).join("")}`,
  n_veil: (o, ln, C) => `<path d="M-50 -80 Q0 -110 50 -80 Q110 20 90 110 L-90 110 Q-110 20 -50 -80 Z" fill="${C.white}" stroke="#111" stroke-width="5" opacity=".9"/>${[-60, -20, 20, 60].map((x) => `<path d="M${x * .5} -80 Q${x} 10 ${x * 1.4} 106" ${ln(2, C.grey)}/>`).join("")}<path d="M-56 -84 Q0 -116 56 -84" ${ln(10, C.pink)}/>${[-40, 0, 40].map((x) => `<circle cx="${x}" cy="${-94 + Math.abs(x) * .3}" r="8" ${o(C.white, 3)}/>`).join("")}`,
  n_heartmic: (o, ln, C) => `<path d="M0 110 L0 40" ${ln(7, C.grey)}/><path d="M-50 110 L50 110" ${ln(7, C.grey)}/><rect x="-22" y="-40" width="44" height="70" rx="22" ${o(C.grey)}/><rect x="-26" y="22" width="52" height="18" rx="5" ${o(C.dark)}/>
    <path d="M0 -60 Q-40 -86 -36 -110 Q-30 -126 -12 -122 Q-4 -120 0 -110 Q4 -120 12 -122 Q30 -126 36 -110 Q40 -86 0 -60 Z" ${o(C.red)}/>${[[-90, -40], [90, -20]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4, C.gold)}/>`).join("")}`,
  n_reggaedrum: (o, ln, C) => `<ellipse cx="0" cy="-50" rx="80" ry="24" ${o(C.cream)}/><path d="M-80 -50 L-70 90 L70 90 L80 -50" ${o(C.brown)}/><path d="M-78 -20 L78 -20 L76 10 L-76 10 Z" fill="${C.red}"/><path d="M-76 10 L76 10 L74 40 L-74 40 Z" fill="${C.yellow}"/><path d="M-74 40 L74 40 L72 70 L-72 70 Z" fill="${C.green}"/><path d="M-80 -50 L-70 90 L70 90 L80 -50" ${ln(5)}/>
    <ellipse cx="0" cy="-50" rx="80" ry="24" ${o(C.cream)}/>${[-60, -20, 20, 60].map((x) => `<path d="M${x} -30 L${x * .9} 88" ${ln(3)}/>`).join("")}`,
  n_zebra: (o, ln, C) => oval("zebra", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.grey}"/>${[-90, -45, 0, 45, 90].map((x) => `<rect x="${x - 16}" y="-120" width="32" height="240" fill="${C.white}"/>`).join("")}${T(0, 30, 90, C.dark, "?")}`),
  n_sun: (o, ln, C) => `<path d="M-130 70 Q0 50 130 70 L130 110 L-130 110 Z" ${o(C.green)}/><circle cx="0" cy="40" r="60" ${o(C.yellow)}/>${Array.from({ length: 9 }, (_, i) => { const a = Math.PI + i * Math.PI / 8; return `<path d="M${(Math.cos(a) * 76).toFixed(0)} ${(40 + Math.sin(a) * 76).toFixed(0)} L${(Math.cos(a) * 106).toFixed(0)} ${(40 + Math.sin(a) * 106).toFixed(0)}" ${ln(7, C.orange)}/>`; }).join("")}<path d="M-130 70 Q0 50 130 70 L130 110 L-130 110 Z" ${o(C.green)}/>`,
  n_lips: (o, ln, C) => `<path d="M-100 0 Q-60 -60 -20 -40 Q0 -30 20 -40 Q60 -60 100 0 Q60 70 0 70 Q-60 70 -100 0 Z" ${o(C.red)}/><path d="M-100 0 Q-50 14 0 6 Q50 14 100 0 Q50 30 0 26 Q-50 30 -100 0 Z" fill="#111"/><path d="M-30 30 Q-10 60 10 40 Q10 80 -20 80 Q-40 70 -30 30 Z" ${o(C.pink, 4)}/><path d="M-60 -30 Q-40 -40 -26 -32" ${ln(4, C.white)}/>`,
  n_computer: (o, ln, C) => `<rect x="-90" y="-100" width="180" height="140" rx="12" ${o(C.cream)}/><rect x="-70" y="-82" width="140" height="100" rx="8" ${o(C.dark)}/>${T(0, -10, 50, C.green, "?")}<path d="M-30 40 L-40 70 L40 70 L30 40" ${o(C.cream, 4)}/><rect x="-110" y="74" width="220" height="30" rx="6" ${o(C.grey)}/>${[-90, -60, -30, 0, 30, 60].map((x) => `<rect x="${x}" y="82" width="24" height="12" rx="2" ${o(C.white, 2)}/>`).join("")}`,
  n_nightstars: (o, ln, C) => `<circle r="110" ${o(C.dark)}/>${[[-50, -40, 22], [40, -60, 16], [60, 20, 26], [-30, 50, 14], [-70, 10, 10], [10, 0, 10]].map(([x, y, r]) => `<path d="${star(x, y, r)}" ${o(C.yellow, 3)}/>`).join("")}`,
  n_headlights: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><path d="M-40 0 L-130 -30 L-130 40 Z M40 0 L130 -30 L130 40 Z" fill="${C.yellow}" opacity=".5"/><path d="M-80 60 L-80 20 Q-80 -20 -40 -30 L40 -30 Q80 -20 80 20 L80 60 Z" ${o(C.red)}/><path d="M-50 -20 L50 -20 L56 10 L-56 10 Z" ${o(C.sky, 3)}/>
    ${[-56, 56].map((x) => `<circle cx="${x}" cy="30" r="14" ${o(C.yellow, 4)}/>`).join("")}<rect x="-30" y="40" width="60" height="12" ${o(C.grey, 3)}/>`,
  n_headphones: (o, ln, C) => `<path d="M-80 20 Q-80 -90 0 -90 Q80 -90 80 20" ${ln(14)}/><path d="M-80 20 Q-80 -90 0 -90 Q80 -90 80 20" ${ln(8, C.green)}/>${[-1, 1].map((s) => `<rect x="${s * 80 - 26}" y="0" width="52" height="80" rx="20" ${o(C.green)}/><rect x="${s * 80 - 16}" y="12" width="32" height="56" rx="12" ${o(C.dark, 3)}/>`).join("")}${T(0, 40, 50, C.dark, "?")}`,
  n_crown: (o, ln, C) => `<path d="M-90 60 L-100 -50 L-50 0 L0 -80 L50 0 L100 -50 L90 60 Z" ${o(C.gold)}/><rect x="-94" y="56" width="188" height="30" rx="6" ${o(C.gold)}/>${[[-100, -50], [0, -80], [100, -50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" ${o(C.white, 3)}/>`).join("")}${[-50, 0, 50].map((x, i) => `<circle cx="${x}" cy="71" r="9" ${o([C.red, C.green, C.blue][i], 3)}/>`).join("")}`,
  n_glove: (o, ln, C) => `<path d="M-40 100 L-46 20 L-70 -40 Q-74 -54 -60 -54 Q-50 -54 -44 -36 L-30 -10 L-34 -90 Q-34 -104 -22 -104 Q-10 -104 -10 -90 L-6 -24 L-4 -110 Q-4 -124 8 -124 Q20 -124 20 -110 L18 -24 L28 -96 Q30 -108 42 -106 Q52 -104 50 -90 L40 -16 L56 -70 Q60 -82 70 -78 Q80 -74 76 -62 L56 20 L50 100 Z" ${o(C.white)}/>
    ${[[-20, -60], [10, -80], [36, -50], [0, 0], [-24, 30], [24, 40], [60, -40], [-50, -20]].map(([x, y]) => `<path d="${twinkle(x, y, 6)}" ${ln(2.5, C.grey)}/>`).join("")}`,
  n_vinyl: (o, ln, C) => `<circle r="100" ${o(C.dark)}/>${[86, 72, 58].map((r) => `<circle r="${r}" ${ln(2, C.grey)}/>`).join("")}<circle r="36" ${o(C.orange, 4)}/><circle r="5" fill="#111"/><path d="M-60 -50 Q-40 -70 -10 -76" ${ln(4, C.white)}/>${T(0, 12, 28, C.dark, "?")}`,
  n_carfactory: (o, ln, C) => `<path d="M-120 100 L-120 -20 L-80 -50 L-80 -20 L-40 -50 L-40 -20 L0 -50 L0 -20 L120 -20 L120 100 Z" ${o(C.brown)}/><rect x="80" y="-100" width="24" height="80" ${o(C.grey)}/>${[-90, -50, -10, 30, 70].map((x) => `<rect x="${x}" y="10" width="26" height="26" ${o(C.yellow, 3)}/>`).join("")}<rect x="-20" y="50" width="50" height="50" ${o(C.dark, 4)}/>
    <path d="M70 -110 l0 -40 l20 -6 l0 34" ${ln(5)}/><ellipse cx="64" cy="-110" rx="9" ry="7" fill="#111"/><ellipse cx="84" cy="-116" rx="9" ry="7" fill="#111"/>`,
  n_drumkit: (o, ln, C) => `<circle cx="0" cy="40" r="56" ${o(C.red)}/><circle cx="0" cy="40" r="40" ${o(C.cream, 3)}/>${T(0, 54, 40, C.dark, "?")}<ellipse cx="-90" cy="20" rx="30" ry="12" ${o(C.red)}/><path d="M-120 20 L-120 70 L-60 70 L-60 20" ${o(C.red)}/><ellipse cx="-90" cy="20" rx="30" ry="12" ${o(C.cream, 4)}/>
    ${[[-100, -60], [100, -50]].map(([x, y]) => `<path d="M${x} ${y} L${x} 100" ${ln(4, C.grey)}/><ellipse cx="${x}" cy="${y}" rx="40" ry="8" ${o(C.gold, 4)}/>`).join("")}<ellipse cx="60" cy="-10" rx="26" ry="10" ${o(C.cream, 4)}/><path d="M34 -10 L34 20 L86 20 L86 -10" ${ln(4)}/>`,
  n_flannel: (o, ln, C) => `<path d="M-40 -90 L-10 -70 L10 -70 L40 -90 L100 -60 L80 -20 L60 -30 L60 100 L-60 100 L-60 -30 L-80 -20 L-100 -60 Z" ${o(C.red)}/>${[-40, -10, 20, 50].map((x) => `<path d="M${x} -76 L${x} 100" ${ln(6, C.dark)}/>`).join("")}${[-40, -10, 20, 50, 80].map((y) => `<path d="M-60 ${y} L60 ${y}" ${ln(6, C.dark)}/>`).join("")}
    <path d="M-40 -90 L-10 -70 L10 -70 L40 -90 L100 -60 L80 -20 L60 -30 L60 100 L-60 100 L-60 -30 L-80 -20 L-100 -60 Z" fill="none" stroke="#111" stroke-width="5"/><path d="M-10 -70 L0 -40 L10 -70 M0 -40 L0 100" ${ln(4)}/>`,
  n_bow: (o, ln, C) => `<g transform="rotate(-30)"><path d="M-120 0 Q0 -14 120 -4" ${ln(7, C.brown)}/><path d="M-110 10 L114 10" ${ln(3, C.cream)}/><path d="M-110 10 L114 10" stroke="#111" stroke-width="1"/><rect x="-124" y="-8" width="24" height="22" rx="3" ${o(C.dark, 3)}/><path d="M114 -4 L120 10" ${ln(5)}/></g>${T(60, 80, 70, C.dark, "?")}`,
  n_violin: (o, ln, C) => `<g transform="rotate(-25)"><path d="M0 -60 Q-50 -64 -46 -30 Q-44 -10 -30 -4 Q-44 4 -50 30 Q-56 80 0 80 Q56 80 50 30 Q44 4 30 -4 Q44 -10 46 -30 Q50 -64 0 -60 Z" ${o(C.orange)}/><path d="M-18 0 q-6 14 0 28 M18 0 q6 14 0 28" ${ln(3)}/><rect x="-8" y="-130" width="16" height="74" ${o(C.dark, 3)}/><circle cx="0" cy="-138" r="10" ${o(C.brown, 3)}/><rect x="-14" y="44" width="28" height="8" ${o(C.dark, 2)}/></g>${T(80, 80, 60, C.dark, "?")}`,
  n_airnotes: (o, ln, C) => `${[[-80, 40, C.blue], [-20, -10, C.red], [50, -50, C.green], [90, 30, C.purple]].map(([x, y, c]) => `<path d="M${x} ${y} l0 -50 l26 -8 l0 42" ${ln(6, c)}/><ellipse cx="${x - 8}" cy="${y}" rx="12" ry="9" fill="${c}" stroke="#111" stroke-width="3"/><ellipse cx="${x + 18}" cy="${y - 8}" rx="12" ry="9" fill="${c}" stroke="#111" stroke-width="3"/>`).join("")}
    <path d="M-120 90 Q-60 60 0 90 T120 90" ${ln(4, C.grey)}/>${T(0, 100, 50, C.dark, "?")}`,
  n_patent: (o, ln, C) => `<path d="M-90 -90 L90 -90 L90 90 L-90 90 Z" ${o(C.cream)}/><path d="M-90 -90 Q-110 -90 -110 -70 Q-110 -50 -90 -50" ${o(C.cream, 4)}/><path d="M90 90 Q110 90 110 70 Q110 50 90 50" ${o(C.cream, 4)}/>${[-60, -40, -20, 0].map((y) => `<path d="M-60 ${y} L60 ${y}" ${ln(3, C.grey)}/>`).join("")}${T(0, -64, 26, C.dark, "1846")}
    <circle cx="40" cy="50" r="26" ${o(C.red)}/><path d="${twinkle(40, 50, 12)}" ${ln(3, C.gold)}/><path d="M30 74 L24 104 L40 94 L56 104 L50 74" ${o(C.red, 3)}/>`,
  n_metronome: (o, ln, C) => `<path d="M-30 -100 L30 -100 L80 100 L-80 100 Z" ${o(C.brown)}/><path d="M-18 -80 L18 -80 L50 60 L-50 60 Z" ${o(C.cream, 3)}/>${[-60, -40, -20, 0, 20, 40].map((y) => `<path d="M-6 ${y} L6 ${y}" ${ln(2)}/>`).join("")}<path d="M0 60 L40 -90" ${ln(5, C.dark)}/><rect x="16" y="-50" width="18" height="16" transform="rotate(20 25 -42)" ${o(C.gold, 3)}/><path d="M-100 -60 q-10 20 0 40 M100 -60 q10 20 0 40" ${ln(4, C.grey)}/>`,
  n_staff: (o, ln, C) => `${[-40, -20, 0, 20, 40].map((y) => `<path d="M-120 ${y} L120 ${y}" ${ln(3)}/>`).join("")}<path d="M-120 -40 L-120 40 M120 -40 L120 40" ${ln(4)}/>${T(-80, 24, 80, C.red, "?")}${[[0, 30], [40, 10], [80, -10]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="9" fill="#111" transform="rotate(-20 ${x} ${y})"/><path d="M${x + 11} ${y} L${x + 11} ${y - 50}" ${ln(3)}/>`).join("")}`,
  n_keys: (o, ln, C) => `<rect x="-120" y="-60" width="240" height="140" rx="10" ${o(C.white)}/>${Array.from({ length: 7 }, (_, i) => `<path d="M${-120 + (i + 1) * 34.3} -60 L${-120 + (i + 1) * 34.3} 80" ${ln(3)}/>`).join("")}${[0, 1, 3, 4, 5].map((i) => `<rect x="${-120 + (i + 1) * 34.3 - 11}" y="-60" width="22" height="84" rx="3" fill="#111"/>`).join("")}
    ${T(-35, -80, 40, C.dark, "?")}`,
  n_river: (o, ln, C) => oval("river", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.green}"/><path d="M-140 -60 Q-60 -80 -20 -20 Q20 40 80 20 Q120 10 140 30 L140 80 Q100 60 70 70 Q0 100 -40 30 Q-80 -30 -140 -10 Z" ${o(C.blue)}/>
    ${[[-70, 60], [40, -50]].map(([x, y]) => `<path d="M${x} ${y} l0 -36 l20 -6 l0 30" ${ln(5)}/><ellipse cx="${x - 6}" cy="${y}" rx="9" ry="7" fill="#111"/><ellipse cx="${x + 14}" cy="${y - 6}" rx="9" ry="7" fill="#111"/>`).join("")}`),
  n_planets: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><circle cx="-50" cy="-30" r="32" ${o(C.orange)}/><circle cx="40" cy="40" r="26" ${o(C.yellow)}/><ellipse cx="40" cy="40" rx="46" ry="10" fill="none" stroke="${C.cream}" stroke-width="5"/><circle cx="60" cy="-50" r="14" ${o(C.red, 3)}/><circle cx="-40" cy="60" r="12" ${o(C.sky, 3)}/>${T(0, 10, 50, C.white, "?")}`,
  n_snaredrum: (o, ln, C) => `<path d="M-90 -20 L-90 50 Q0 80 90 50 L90 -20" ${o(C.white)}/><ellipse cx="0" cy="-20" rx="90" ry="26" ${o(C.cream)}/>${[-70, -35, 0, 35, 70].map((x) => `<path d="M${x} ${-4 + Math.abs(x) * -.1} L${x} ${60 - Math.abs(x) * .14}" ${ln(4, C.grey)}/>`).join("")}<path d="M-90 -6 Q0 22 90 -6 M-90 40 Q0 68 90 40" ${ln(5, C.red)}/>
    <path d="M-80 -110 L-10 -30 M80 -110 L10 -30" ${ln(8, C.brown)}/><path d="M-80 -110 L-10 -30 M80 -110 L10 -30" ${ln(2)}/>`,
  n_fan: (o, ln, C) => `<path d="M0 80 L-110 -20 A146 146 0 0 1 110 -20 Z" ${o(C.red)}/>${Array.from({ length: 9 }, (_, i) => { const a = Math.PI + 0.74 + i * 0.205; return `<path d="M0 80 L${(Math.cos(a) * 146).toFixed(0)} ${(80 + Math.sin(a) * 146).toFixed(0)}" ${ln(3)}/>`; }).join("")}<path d="M-70 -40 A100 100 0 0 1 70 -40" ${ln(4, C.gold)}/><circle cx="0" cy="80" r="10" ${o(C.gold, 3)}/><path d="M0 90 Q-10 110 10 110" ${ln(3, C.gold)}/>`,
  n_baton: (o, ln, C) => `<path d="M-80 80 L80 -80" ${ln(5)}/><path d="M-80 80 L80 -80" ${ln(3, C.white)}/><ellipse cx="-84" cy="84" rx="16" ry="10" transform="rotate(-45 -84 84)" ${o(C.cream)}/>
    ${[[30, 40], [80, 0], [-40, -40]].map(([x, y]) => `<path d="M${x} ${y} l0 -40 l20 -6 l0 34" ${ln(5)}/><ellipse cx="${x - 6}" cy="${y}" rx="9" ry="7" fill="#111"/><ellipse cx="${x + 14}" cy="${y - 6}" rx="9" ry="7" fill="#111"/>`).join("")}${[[90, -80], [-90, 0]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4, C.gold)}/>`).join("")}`,
  n_cape: (o, ln, C) => `<path d="M0 110 L0 -40 M-40 110 L40 110" ${ln(6, C.grey)}/><rect x="-18" y="-100" width="36" height="56" rx="18" ${o(C.grey)}/><path d="M-30 -40 Q-90 20 -110 100 L110 100 Q90 20 30 -40 Z" ${o(C.purple)}/><path d="M-30 -40 Q0 -30 30 -40" ${ln(8, C.gold)}/><path d="M-110 100 L110 100" ${ln(6, C.gold)}/>`,
  n_peace: (o, ln, C) => `<circle r="90" fill="none" stroke="#111" stroke-width="30"/><circle r="90" fill="none" stroke="${C.sky}" stroke-width="22"/><path d="M0 -90 L0 90 M0 10 L-64 64 M0 10 L64 64" ${ln(26)}/><path d="M0 -90 L0 90 M0 10 L-64 64 M0 10 L64 64" ${ln(18, C.sky)}/>`,
  n_clavinet: (o, ln, C) => `<path d="M-120 -30 L120 -30 L120 50 L-120 50 Z" ${o(C.brown)}/><rect x="-110" y="0" width="220" height="44" ${o(C.white, 3)}/>${Array.from({ length: 13 }, (_, i) => `<path d="M${-110 + (i + 1) * 15.7} 0 L${-110 + (i + 1) * 15.7} 44" ${ln(2)}/>`).join("")}${[0, 1, 3, 4, 5, 7, 8, 10, 11, 12].map((i) => `<rect x="${-110 + (i + 1) * 15.7 - 5}" y="0" width="10" height="26" fill="#111"/>`).join("")}
    <path d="M-100 50 L-100 110 M100 50 L100 110 M-100 90 L100 90" ${ln(6, C.grey)}/>${[[-60, -70], [0, -90], [60, -70]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4, C.gold)}/>`).join("")}`,
  n_hill: (o, ln, C) => `<path d="M-130 110 Q-40 -110 40 -70 Q100 -40 130 110 Z" ${o(C.green)}/><path d="M-80 100 Q-50 40 -20 10 Q0 -20 30 -50" fill="none" stroke="${C.cream}" stroke-width="6" stroke-dasharray="10 8"/><path d="M30 -50 L30 -100 M30 -100 L70 -88 L30 -76" ${o(C.red, 4)}/>${[[-100, -80], [100, -70]].map(([x, y]) => cloud(o, x, y, 16, C)).join("")}`,
  n_neon: (o, ln, C) => `<rect x="-110" y="-90" width="220" height="180" rx="30" ${o(C.dark)}/><path d="M0 50 Q-60 10 -50 -30 Q-40 -60 -10 -50 Q0 -46 0 -34 Q0 -46 10 -50 Q40 -60 50 -30 Q60 10 0 50 Z" fill="none" stroke="${C.pink}" stroke-width="14" opacity=".35"/><path d="M0 50 Q-60 10 -50 -30 Q-40 -60 -10 -50 Q0 -46 0 -34 Q0 -46 10 -50 Q40 -60 50 -30 Q60 10 0 50 Z" fill="none" stroke="${C.pink}" stroke-width="5"/>
    <path d="M-20 -10 L-6 -24 L10 -4 L24 -20" ${ln(3, C.white)}/>`,
  n_streetlamp: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><path d="M70 -70 a26 26 0 1 0 22 38 a20 20 0 1 1 -22 -38 Z" ${o(C.cream, 3)}/><path d="M-30 110 L-30 -60" ${ln(8, C.grey)}/><path d="M-50 -60 L-10 -60 L-20 -90 L-40 -90 Z" ${o(C.yellow)}/><path d="M-30 -60 L-110 60 L50 60 Z" fill="${C.yellow}" opacity=".2"/>
    ${[[30, 20], [80, 40]].map(([x, y]) => `<path d="${star(x, y, 6)}" ${o(C.white, 3)}/>`).join("")}<path d="M-60 104 Q-30 90 0 104" ${ln(5, C.grey)}/>`,
  n_barricade: (o, ln, C) => `<path d="M-120 100 L-90 40 L-50 60 L-20 20 L30 50 L70 30 L120 100 Z" ${o(C.brown)}/>${[[-80, 70], [0, 60], [60, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" ${o(C.grey, 3)}/>`).join("")}<path d="M0 30 L0 -110" ${ln(6)}/><path d="M4 -106 L104 -96 L100 -40 L4 -50 Z" ${o(C.white)}/><path d="M4 -106 L36 -103 L36 -47 L4 -50 Z" ${o(C.blue, 3)}/><path d="M70 -99 L104 -96 L100 -40 L68 -43 Z" ${o(C.red, 3)}/>`,
  n_maracas: (o, ln, C) => `${[[-40, -20, -20, C.red], [40, -10, 20, C.yellow]].map(([x, y, r, c]) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse cx="0" cy="-30" rx="40" ry="54" ${o(c)}/><path d="M-36 -40 Q0 -20 36 -40 M-30 -10 Q0 10 30 -10" ${ln(4, C.green)}/><rect x="-8" y="20" width="16" height="90" rx="5" ${o(C.brown)}/></g>`).join("")}${[[-110, -70], [110, -80]].map(([x, y]) => `<path d="M${x} ${y} q8 -8 0 -16 M${x + 8} ${y + 4} q8 -8 0 -16" ${ln(3)}/>`).join("")}`,
  n_umbrella: (o, ln, C) => `<path d="M-110 0 Q-110 -100 0 -100 Q110 -100 110 0 Q92 -16 74 0 Q56 -16 37 0 Q18 -16 0 0 Q-18 -16 -37 0 Q-56 -16 -74 0 Q-92 -16 -110 0 Z" ${o(C.purple)}/><path d="M0 -100 Q-30 -50 -37 0 M0 -100 Q30 -50 37 0 M0 -100 L0 0" ${ln(3)}/><path d="M0 0 L0 90 Q0 110 -20 110 Q-36 110 -36 94" ${ln(7)}/>
    ${[[-80, 40], [-40, 70], [50, 50], [90, 80]].map(([x, y]) => `<path d="M${x} ${y} q-8 14 0 18 q8 -4 0 -18 Z" ${o(C.sky, 3)}/>`).join("")}`,
  n_spice: (o, ln, C) => `${[[-70, C.red], [0, C.orange], [70, C.yellow]].map(([x, c]) => `<rect x="${x - 28}" y="-50" width="56" height="130" rx="10" ${o(C.white)}/><rect x="${x - 24}" y="0" width="48" height="76" rx="6" fill="${c}"/><rect x="${x - 30}" y="-80" width="60" height="32" rx="6" ${o(C.dark)}/>${[-10, 0, 10].map((d) => `<circle cx="${x + d}" cy="-72" r="3" fill="${C.grey}"/>`).join("")}`).join("")}`,
  n_xstage: (o, ln, C) => `<ellipse cx="0" cy="80" rx="120" ry="24" ${o(C.dark)}/><path d="M-60 -90 L60 40 M60 -90 L-60 40" stroke="#111" stroke-width="38" stroke-linecap="round"/><path d="M-60 -90 L60 40 M60 -90 L-60 40" stroke="${C.red}" stroke-width="28" stroke-linecap="round"/>${[[-100, -40], [100, -40]].map(([x, y]) => `<path d="M${x} ${y} L${x * .4} 80" stroke="${C.yellow}" stroke-width="14" opacity=".4"/>`).join("")}`,
  n_riverboat: (o, ln, C) => `${sea(o, ln, C, 50)}<path d="M-100 50 L100 50 L90 70 L-90 70 Z" ${o(C.white)}/><rect x="-80" y="10" width="140" height="40" ${o(C.white)}/><rect x="-60" y="-20" width="100" height="30" ${o(C.white)}/>${[-60, -30, 0, 30].map((x) => `<rect x="${x}" y="22" width="16" height="14" ${o(C.sky, 2)}/>`).join("")}
    ${[-40, 10].map((x) => `<rect x="${x}" y="-80" width="16" height="60" ${o(C.dark)}/><path d="M${x - 4} -80 L${x + 20} -80" ${ln(6, C.dark)}/>`).join("")}<circle cx="80" cy="40" r="26" ${o(C.red)}/>${[0, 45, 90, 135].map((a) => `<path d="M${80 + Math.cos(a * Math.PI / 180) * 24} ${40 + Math.sin(a * Math.PI / 180) * 24} L${80 - Math.cos(a * Math.PI / 180) * 24} ${40 - Math.sin(a * Math.PI / 180) * 24}" ${ln(3)}/>`).join("")}`,
  n_cowboyhat: (o, ln, C) => `<path d="M-120 20 Q-120 60 -60 50 Q0 40 60 50 Q120 60 120 20 Q100 40 60 30 L60 -40 Q50 -80 20 -70 Q0 -50 -20 -70 Q-50 -80 -60 -40 L-60 30 Q-100 40 -120 20 Z" ${o(C.brown)}/><path d="M-60 10 Q0 24 60 10 L60 26 Q0 40 -60 26 Z" ${o(C.dark, 3)}/>${`<path d="${star(0, 20, 9)}" ${o(C.gold, 3)}/>`}`,
  n_tangoshoes: (o, ln, C) => `${[[-50, 0, C.red], [50, 10, C.dark]].map(([x, y, c], i) => `<g transform="translate(${x} ${y}) ${i ? "scale(-1 1)" : ""}"><path d="M-60 40 Q-60 0 -30 -10 L30 10 Q60 20 60 40 Z" ${o(c)}/><path d="M-60 40 L-60 80 L-50 80 L-46 44" ${o(c, 4)}/><path d="M-30 -10 Q0 -20 10 0" ${ln(4, C.gold)}/></g>`).join("")}<path d="M-20 -80 Q0 -100 20 -80 Q40 -60 0 -40 Q-40 -60 -20 -80 Z" ${o(C.red, 4)}/><path d="M0 -40 L-10 -10" ${ln(4, C.green)}/>`,
  n_castanets: (o, ln, C) => `${[[-50, -10], [50, 20]].map(([x, r]) => `<g transform="translate(${x} 0) rotate(${r})"><ellipse cx="0" cy="10" rx="44" ry="54" ${o(C.brown)}/><ellipse cx="0" cy="4" rx="40" ry="50" ${o(C.orange, 4)}/><path d="M-10 -46 Q0 -70 10 -46" ${ln(5, C.red)}/><path d="M-30 -10 Q-10 -30 10 -24" ${ln(3, C.cream)}/></g>`).join("")}<path d="M-100 80 q-10 -20 6 -30 M110 70 q14 -16 0 -32" ${ln(3)}/>`,
  n_beachsun: (o, ln, C) => oval("beachsun", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><circle cx="60" cy="-50" r="34" ${o(C.yellow)}/>${sea(o, ln, C, 20)}<path d="M-140 70 Q0 40 140 70 L140 120 L-140 120 Z" ${o(C.yellow)}/><path d="M-80 70 L-80 -10" ${ln(5)}/><path d="M-130 -10 Q-80 -50 -30 -10 Z" ${o(C.red)}/>`),
  n_tear: (o, ln, C) => `<path d="M0 -110 Q-70 0 -70 40 Q-70 100 0 100 Q70 100 70 40 Q70 0 0 -110 Z" ${o(C.sky)}/><path d="M-36 30 Q-40 60 -16 74" ${ln(6, C.white)}/>`,
  n_volcano: (o, ln, C) => `<path d="M-130 110 L-40 -40 L40 -40 L130 110 Z" ${o(C.brown)}/><path d="M-40 -40 L-20 -10 L0 -30 L20 -6 L40 -40 Z" ${o(C.orange, 4)}/>${[[-30, -80, 22], [10, -100, 28], [40, -70, 18]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${o(C.grey, 4)}/>`).join("")}<path d="M-100 110 L-50 40 L0 110" ${o(C.white, 4)}/>`,
  n_pillbox: (o, ln, C) => `<rect x="-110" y="-30" width="220" height="90" rx="14" ${o(C.white)}/>${[-66, -22, 22, 66].map((x) => `<path d="M${x + 22} -30 L${x + 22} 60" ${ln(3)}/>`).join("").replace(/M88 -30 L88 60/, "")}${["M", "T", "W", "T", "F"].map((t, i) => T(-88 + i * 44, -40, 22, C.dark, t)).join("").slice(0, 0)}
    <g transform="translate(0 10) rotate(-30)"><rect x="-40" y="-16" width="80" height="32" rx="16" ${o(C.yellow)}/><path d="M0 -16 L0 16" ${ln(3)}/><rect x="0" y="-16" width="40" height="32" rx="16" ${o(C.blue, 3)}/></g>${T(80, -60, 50, C.dark, "?")}`,
  n_hardhat: (o, ln, C) => `<path d="M-90 40 Q-90 -70 0 -70 Q90 -70 90 40 Z" ${o(C.yellow)}/><path d="M-14 -70 L-14 40 M14 -70 L14 40" ${ln(4)}/><path d="M-120 40 L120 40 Q120 60 100 60 L-100 60 Q-120 60 -120 40 Z" ${o(C.yellow)}/>${[[-100, -80], [100, -70]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4)}/>`).join("")}<path d="M-60 100 L60 100" ${ln(5, C.grey)}/>`,
  n_radio: (o, ln, C) => `<path d="M-60 -50 L40 -110" ${ln(5, C.grey)}/><rect x="-110" y="-50" width="220" height="140" rx="16" ${o(C.red)}/><circle cx="-46" cy="20" r="44" ${o(C.dark)}/>${[34, 22, 10].map((r) => `<circle cx="-46" cy="20" r="${r}" ${ln(2, C.grey)}/>`).join("")}<rect x="20" y="-30" width="70" height="40" rx="6" ${o(C.cream, 3)}/><path d="M30 -10 L80 -10" ${ln(2)}/><path d="M56 -26 L56 6" ${ln(3, C.red)}/>
    <circle cx="36" cy="50" r="14" ${o(C.grey, 3)}/><circle cx="74" cy="50" r="14" ${o(C.grey, 3)}/>`,
  n_skivvy: (o, ln, C) => `<path d="M-30 -90 L30 -90 L30 -70 L100 -50 L110 40 L80 44 L66 -10 L60 100 L-60 100 L-66 -10 L-80 44 L-110 40 L-100 -50 L-30 -70 Z" ${o(C.yellow)}/>${[-82, -74].map((y) => `<path d="M-30 ${y} L30 ${y}" ${ln(2)}/>`).join("")}<path d="M-60 92 L60 92 M-108 32 L-78 36 M108 32 L78 36" ${ln(2)}/>${[[-110, -100, C.red], [110, -100, C.blue], [-120, 90, C.purple]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="10" ${o(c, 3)}/>`).join("")}`,
  n_clapsticks: (o, ln, C) => `${[[-20, -30], [20, 30]].map(([x, r]) => `<g transform="translate(${x} 0) rotate(${r})"><rect x="-12" y="-100" width="24" height="200" rx="12" ${o(C.brown)}/>${[-70, -40, -10, 20, 50, 80].map((y, i) => `<circle cx="0" cy="${y}" r="4" fill="${i % 2 ? C.white : C.yellow}"/>`).join("")}</g>`).join("")}<path d="M-100 -60 q-10 10 0 20 M100 -60 q10 10 0 20 M-110 -80 q-16 20 0 40 M110 -80 q16 20 0 40" ${ln(3)}/>`,
  n_guitar: (o, ln, C) => `<g transform="rotate(150)"><path d="M-30 20 Q-70 20 -70 60 Q-70 110 0 110 Q70 110 70 60 Q70 20 30 20 Q50 -10 30 -30 Q0 -50 -30 -30 Q-50 -10 -30 20 Z" ${o(C.cream)}/><circle cx="0" cy="40" r="18" fill="#111"/><rect x="-10" y="-130" width="20" height="110" ${o(C.brown, 4)}/><rect x="-16" y="-150" width="32" height="26" rx="4" ${o(C.dark, 4)}/><rect x="-20" y="76" width="40" height="8" ${o(C.dark, 2)}/></g>
    ${[[-90, 70], [90, -90], [100, 60]].map(([x, y]) => `<path d="${star(x, y, 10)}" ${o(C.gold, 3)}/>`).join("")}`,
  n_gumtree: (o, ln, C) => `<path d="M-130 90 Q0 70 130 90 L130 110 L-130 110 Z" ${o(C.yellow)}/><path d="M-10 90 Q-6 20 -30 -20 M-14 40 Q10 0 30 -30 M-20 10 Q-50 -10 -70 -10" ${ln(14, C.cream)}/><path d="M-10 90 Q-6 20 -30 -20 M-14 40 Q10 0 30 -30 M-20 10 Q-50 -10 -70 -10" fill="none" stroke="#111" stroke-width="2"/>
    ${[[-40, -50, 40], [30, -60, 44], [-80, -20, 28], [60, -20, 26]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .6}" ${o(C.green, 4)}/>`).join("")}${`<path d="${star(90, -90, 10)}" ${o(C.gold, 3)}/>`}`,
  n_seedling: (o, ln, C) => `<path d="M-130 70 Q0 50 130 70 L130 110 L-130 110 Z" ${o(C.brown)}/><path d="M-60 66 L-60 40" ${ln(4, C.green)}/>${leaf(o, C, -66, 40, 220, .6)}${leaf(o, C, -54, 40, -40, .6)}<path d="M40 66 Q40 0 50 -60" ${ln(10, C.brown)}/><path d="M40 66 Q40 0 50 -60" fill="none" stroke="#111" stroke-width="2"/>
    ${[[50, -80, 46], [10, -50, 30], [86, -50, 30]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${o(C.green, 4)}/>`).join("")}<path d="M-30 30 L10 30 M2 22 L12 30 L2 38" ${ln(4, C.gold)}/>`,
  /* ---------- screen ---------- */
  n_policecap: (o, ln, C) => `<path d="M-90 10 Q-100 -70 0 -80 Q100 -70 90 10 Z" ${o(C.blue)}/><rect x="-92" y="0" width="184" height="30" ${o(C.white, 4)}/>${Array.from({ length: 8 }, (_, i) => `<rect x="${-92 + i * 23}" y="${i % 2 ? 15 : 0}" width="23" height="15" fill="${C.blue}"/>`).join("")}<rect x="-92" y="0" width="184" height="30" fill="none" stroke="#111" stroke-width="4"/>
    <path d="M-90 30 Q0 90 90 30 Q60 50 0 52 Q-60 50 -90 30 Z" ${o(C.dark)}/><path d="M0 -60 L14 -40 L0 -20 L-14 -40 Z" ${o(C.gold, 3)}/>`,
  n_fountain: (o, ln, C) => `<ellipse cx="0" cy="80" rx="110" ry="24" ${o(C.grey)}/><ellipse cx="0" cy="74" rx="90" ry="16" ${o(C.sky, 3)}/><rect x="-10" y="-20" width="20" height="94" ${o(C.grey, 4)}/><ellipse cx="0" cy="-20" rx="50" ry="12" ${o(C.grey)}/>
    ${[-1, 1].map((s) => `<path d="M0 -40 Q${s * 50} -110 ${s * 70} 60" fill="none" stroke="${C.sky}" stroke-width="6"/><path d="M0 -40 Q${s * 30} -90 ${s * 40} -20" fill="none" stroke="${C.sky}" stroke-width="5"/>`).join("")}<path d="M0 -40 L0 -110" stroke="${C.sky}" stroke-width="8"/>`,
  n_house: (o, ln, C) => `<path d="M-130 110 Q0 90 130 110" ${ln(6, C.green)}/><path d="M-80 100 L-80 0 L80 0 L80 100 Z" ${o(C.cream)}/><path d="M-100 4 L0 -70 L100 4 Z" ${o(C.red)}/><rect x="-20" y="40" width="40" height="60" ${o(C.brown, 4)}/>${[-56, 34].map((x) => `<rect x="${x}" y="20" width="24" height="24" ${o(C.sky, 3)}/>`).join("")}
    ${plane(o, ln, C, 60, -94, .5, -10)}`,
  n_bouquet: (o, ln, C) => `<path d="M-30 20 L0 110 L30 20" ${o(C.white)}/><path d="M-20 60 Q0 50 20 60" ${ln(6, C.pink)}/>${[[-40, -20, C.pink], [0, -40, C.white], [40, -20, C.pink], [-20, 10, C.white], [20, 10, C.white], [-56, -60, C.white], [56, -60, C.white], [0, -80, C.pink]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="24" ${o(c, 4)}/><circle cx="${x}" cy="${y}" r="8" ${o(C.yellow, 2)}/>`).join("")}`,
  n_mirrorball: (o, ln, C) => `<path d="M0 -120 L0 -80" ${ln(4)}/><circle cx="0" cy="0" r="80" ${o(C.grey)}/>${[-60, -40, -20, 0, 20, 40, 60].map((y) => `<path d="M${-Math.sqrt(6400 - y * y)} ${y} L${Math.sqrt(6400 - y * y)} ${y}" ${ln(2)}/>`).join("")}${[-60, -40, -20, 0, 20, 40, 60].map((x) => `<path d="M${x} -${Math.sqrt(6400 - x * x)} Q${x * 1.3} 0 ${x} ${Math.sqrt(6400 - x * x)}" ${ln(2)}/>`).join("")}
    ${[[-30, -30], [20, -50], [40, 10]].map(([x, y]) => `<rect x="${x}" y="${y}" width="16" height="16" fill="${C.white}"/>`).join("")}${[[-110, -60], [110, -40], [-100, 70], [100, 80]].map(([x, y]) => `<path d="${twinkle(x, y, 12)}" ${ln(4, C.gold)}/>`).join("")}`,
  n_dish: (o, ln, C) => `<path d="M-130 110 Q0 80 130 110" ${o(C.green, 5)}/><path d="M-30 100 L0 20 L30 100 Z" ${o(C.white)}/><g transform="rotate(-25)"><path d="M-100 -30 Q0 70 100 -30 Z" ${o(C.white)}/><path d="M0 18 L0 -80" ${ln(4)}/><circle cx="0" cy="-84" r="8" ${o(C.grey, 3)}/></g>${[[-90, -90], [90, -100]].map(([x, y]) => `<path d="M${x - 10} ${y} q10 -10 20 0 M${x - 18} ${y + 8} q18 -18 36 0" ${ln(3)}/>`).join("")}`,
  n_slouchhat: (o, ln, C) => `<path d="M-120 20 Q-120 50 0 46 Q120 50 120 20 Q60 30 50 10 L40 -50 Q0 -80 -40 -50 L-50 10 Q-60 30 -120 20 Z" ${o(C.brown)}/><path d="M-48 0 Q0 14 48 0 L50 16 Q0 30 -50 16 Z" ${o(C.dark, 3)}/><path d="M-120 20 Q-130 -40 -60 -20 L-50 10" ${o(C.brown, 5)}/><circle cx="-80" cy="-10" r="16" ${o(C.gold, 3)}/>`,
  n_picnicbasket: (o, ln, C) => `<path d="M-130 70 L130 70 L110 110 L-110 110 Z" ${o(C.red)}/>${[-90, -50, -10, 30, 70].map((x) => `<path d="M${x} 70 L${x - 6} 110" ${ln(8, C.white)}/>`).join("")}<path d="M-70 60 L-60 -10 L60 -10 L70 60 Z" ${o(C.yellow)}/>${[-30, 0, 30].map((x) => `<path d="M${x} -10 L${x} 60" ${ln(3, C.brown)}/>`).join("")}${[10, 34].map((y) => `<path d="M-66 ${y} L66 ${y}" ${ln(3, C.brown)}/>`).join("")}
    <path d="M-50 -10 Q0 -80 50 -10" ${ln(8, C.brown)}/><path d="M-130 -110 L130 -110" fill="none"/><path d="M-120 -40 Q-80 -110 -20 -100 Q40 -120 120 -50" fill="none" stroke="${C.grey}" stroke-width="3" stroke-dasharray="8 8"/>`,
  n_wanted: (o, ln, C) => `<rect x="-80" y="-110" width="160" height="210" rx="4" ${o(C.cream)}/>${T(0, -70, 30, C.dark, "WANTED")}<rect x="-50" y="-50" width="100" height="90" ${o(C.white, 3)}/>${T(0, 20, 70, C.dark, "?")}${T(0, 80, 22, C.red, "REWARD")}<circle cx="-70" cy="-100" r="5" fill="#111"/><circle cx="70" cy="-100" r="5" fill="#111"/>`,
  n_balloon: (o, ln, C) => `<ellipse cx="0" cy="-30" rx="60" ry="72" ${o(C.red)}/><path d="M-8 40 L8 40 L0 50 Z" ${o(C.red, 3)}/><path d="M0 50 Q-20 80 0 110" ${ln(3)}/><path d="M-30 -70 Q-20 -86 0 -88" ${ln(5, C.white)}/><path d="M-110 100 Q0 80 110 100" ${ln(5, C.green)}/>${T(90, -60, 50, C.dark, "?")}`,
  n_oldtv: (o, ln, C) => `<path d="M-40 -110 L0 -80 L40 -110" ${ln(5)}/><rect x="-110" y="-80" width="220" height="160" rx="16" ${o(C.brown)}/><rect x="-90" y="-62" width="140" height="124" rx="20" ${o(C.dark)}/>${T(-20, 18, 50, C.white, "?")}${[-40, 0].map((y) => `<circle cx="80" cy="${y}" r="10" ${o(C.gold, 3)}/>`).join("")}<path d="M-80 80 L-90 110 M80 80 L90 110" ${ln(6)}/>`,
  n_phone: (o, ln, C) => `<path d="M-90 -40 Q-90 -80 -50 -80 L50 -80 Q90 -80 90 -40 L70 -40 L60 -60 L-60 -60 L-70 -40 Z" ${o(C.red)}/><path d="M-60 -20 L60 -20 L90 90 L-90 90 Z" ${o(C.red)}/><circle cx="0" cy="40" r="36" ${o(C.cream)}/>${Array.from({ length: 10 }, (_, i) => `<circle cx="${(Math.cos(i * .55 - 2.4) * 24).toFixed(0)}" cy="${(40 + Math.sin(i * .55 - 2.4) * 24).toFixed(0)}" r="5" fill="#111"/>`).join("")}<path d="M-90 -40 Q-110 -110 0 -110 Q110 -110 90 -40" ${ln(4)}/>${T(100, -80, 30, C.dark, "?")}`,
  n_planefog: (o, ln, C) => oval("planefog", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.grey}"/>${plane(o, ln, C, 20, -20, 1.1, 0, C.white)}${[[-80, 60, 30], [40, 80, 34], [-40, -80, 24], [100, 40, 20]].map(([x, y, r]) => cloud(o, x, y, r, C)).join("")}<path d="M-140 100 L140 100" ${ln(6, C.dark)}/>`),
  n_snowglobe: (o, ln, C) => `<path d="M-70 60 L70 60 L90 110 L-90 110 Z" ${o(C.brown)}/><circle cx="0" cy="-10" r="86" fill="${C.sky}" stroke="#111" stroke-width="5" opacity=".9"/><path d="M-40 50 L-40 0 L0 -36 L40 0 L40 50 Z" ${o(C.cream)}/><path d="M-50 4 L0 -44 L50 4" ${ln(6, C.red)}/><rect x="-10" y="20" width="20" height="30" ${o(C.brown, 3)}/>
    ${[[-50, -60], [30, -70], [60, -20], [-60, -20], [0, -80], [50, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#111" stroke-width="1.5"/>`).join("")}`,
  n_mansion: (o, ln, C) => `<path d="M-130 110 Q0 90 130 110" ${ln(6, C.green)}/><rect x="-110" y="-10" width="220" height="110" ${o(C.white)}/><path d="M-120 -10 L0 -80 L120 -10 Z" ${o(C.grey)}/>${[-80, -40, 0, 40, 80].map((x) => `<rect x="${x - 8}" y="-6" width="16" height="106" ${o(C.cream, 3)}/>`).join("")}<rect x="-16" y="50" width="32" height="50" ${o(C.brown, 3)}/>
    ${[[-100, -90], [100, -90]].map(([x, y]) => `<path d="M${x} 110 L${x} ${y + 40}" ${ln(8, C.brown)}/><circle cx="${x}" cy="${y + 20}" r="28" ${o(C.green, 4)}/>`).join("")}`,
  n_cropduster: (o, ln, C) => `<path d="M-130 110 L-130 60 Q0 40 130 60 L130 110 Z" ${o(C.yellow)}/>${[-100, -60, -20, 20, 60, 100].map((x) => `<path d="M${x} 110 L${x * .7} 60" ${ln(3, C.brown)}/>`).join("")}${plane(o, ln, C, 0, -40, 1.2, -10, C.yellow)}<path d="M-60 -20 Q-90 20 -120 30" fill="none" stroke="${C.grey}" stroke-width="10" opacity=".6"/>`,
  n_amber: (o, ln, C) => `<path d="M-60 -70 Q0 -110 60 -70 Q100 0 60 70 Q0 110 -60 70 Q-100 0 -60 -70 Z" fill="${C.orange}" stroke="#111" stroke-width="5" opacity=".95"/><ellipse cx="0" cy="0" rx="10" ry="24" fill="#111"/><circle cx="0" cy="-28" r="8" fill="#111"/>${[-1, 1].map((s) => `<ellipse cx="${s * 20}" cy="-10" rx="18" ry="8" transform="rotate(${s * -20} ${s * 20} -10)" fill="${C.white}" opacity=".8" stroke="#111" stroke-width="2"/><path d="M${s * 6} 0 L${s * 30} 20 M${s * 6} 10 L${s * 26} 34" ${ln(2)}/>`).join("")}<path d="M-40 -60 Q-30 -76 -10 -78" ${ln(5, C.yellow)}/>`,
  n_atom: (o, ln, C) => `${[0, 60, 120].map((r) => `<ellipse rx="100" ry="34" transform="rotate(${r})" fill="none" stroke="#111" stroke-width="8"/><ellipse rx="100" ry="34" transform="rotate(${r})" fill="none" stroke="${C.orange}" stroke-width="4"/>`).join("")}<circle r="20" ${o(C.red)}/>${[[100, 0], [-50, 87], [-50, -87]].map(([x, y]) => `<circle cx="${x}" cy="${y * .34}" r="9" ${o(C.yellow, 3)}/>`).join("")}`,
  n_googlyeye: (o, ln, C) => `${[[-50, -10, 50], [56, 10, 38]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${o(C.white)}/><circle cx="${x + r * .3}" cy="${y + r * .3}" r="${r * .5}" fill="#111"/><circle cx="${x + r * .4}" cy="${y + r * .15}" r="${r * .12}" fill="#fff"/>`).join("")}${[[-100, 80], [100, -80], [0, 90]].map(([x, y]) => `<path d="M${x - 14} ${y} q7 -14 14 0 q7 14 14 0" ${ln(4, C.purple)}/>`).join("")}`,
  n_pen: (o, ln, C) => `<path d="M-90 110 L90 110" ${ln(4, C.grey)}/><rect x="-100" y="40" width="140" height="60" rx="4" ${o(C.cream)}/>${[56, 70, 84].map((y) => `<path d="M-86 ${y} Q-50 ${y - 6} 20 ${y}" ${ln(2, C.dark)}/>`).join("")}<path d="M90 -110 Q20 -80 0 40 Q60 -10 90 -110 Z" ${o(C.white)}/><path d="M80 -100 L4 36" ${ln(3)}/><path d="M0 40 L-6 60" ${ln(4)}/>`,
  n_sword: (o, ln, C) => `<g transform="rotate(-40)"><path d="M-10 -120 L0 -136 L10 -120 L10 40 L-10 40 Z" ${o(C.grey)}/><path d="M0 -120 L0 36" ${ln(2)}/><rect x="-46" y="40" width="92" height="16" rx="6" ${o(C.gold)}/><rect x="-8" y="56" width="16" height="50" ${o(C.brown, 4)}/><circle cx="0" cy="114" r="12" ${o(C.gold, 4)}/></g><path d="M-120 100 Q0 80 120 100" ${ln(6, C.yellow)}/>`,
  n_fist: (o, ln, C) => `<path d="M-60 110 L-60 30 L60 30 L60 110" ${o(C.purple)}/><path d="M-70 40 L-70 -40 Q-70 -70 -40 -70 L50 -70 Q80 -70 80 -40 L80 20 Q80 44 56 44 L-50 44 Q-70 44 -70 40 Z" ${o(C.green)}/>${[-40, -6, 28].map((x) => `<path d="M${x + 22} -70 L${x + 22} -20" ${ln(4)}/>`).join("")}<path d="M-70 0 Q-20 -10 20 10" ${ln(4)}/>${[[-110, -80], [110, -90], [-110, 60]].map(([x, y]) => `<path d="M${x} ${y - 16} l6 12 l14 -4 l-8 12 l10 10 l-14 0 l-4 14 l-6 -12 l-14 4 l8 -12 l-10 -10 l14 0 Z" ${o(C.yellow, 3)}/>`).join("")}`,
  n_jungleleaf: (o, ln, C) => `<circle r="110" ${o(C.dark)}/>${[[-40, 40, -40, C.green], [40, 30, 30, C.teal], [0, -30, 0, C.green], [-70, -30, -70, C.teal], [70, -40, 60, C.green]].map(([x, y, r, c]) => `<path d="M0 0 Q-24 -50 0 -100 Q24 -50 0 0 Z" transform="translate(${x} ${y + 60}) rotate(${r})" ${o(c, 4)}/>`).join("")}${[[-60, -70], [50, -80], [80, 20], [-80, 30], [10, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${C.sky}"/>`).join("")}`,
  n_steeringwheel: (o, ln, C) => oval("steeringwheel", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.orange}"/><path d="M-140 40 Q-60 20 0 40 Q60 60 140 30 L140 120 L-140 120 Z" ${o(C.yellow)}/><circle cx="0" cy="0" r="74" fill="none" stroke="#111" stroke-width="22"/><circle cx="0" cy="0" r="74" fill="none" stroke="${C.dark}" stroke-width="14"/><circle r="22" ${o(C.grey)}/><path d="M-70 0 L-22 0 M22 0 L70 0 M0 22 L0 72" ${ln(14)}/>`),
  n_goldrecord: (o, ln, C) => `<rect x="-110" y="-100" width="220" height="200" rx="6" ${o(C.brown)}/><rect x="-96" y="-86" width="192" height="172" ${o(C.dark, 3)}/><circle cx="0" cy="-6" r="66" ${o(C.gold)}/>${[54, 42].map((r) => `<circle cx="0" cy="-6" r="${r}" ${ln(2)}/>`).join("")}<circle cx="0" cy="-6" r="20" ${o(C.cream, 3)}/><rect x="-50" y="66" width="100" height="14" ${o(C.gold, 2)}/>`,
  n_mindbrain: (o, ln, C) => `<path d="M-90 20 Q-110 -40 -60 -70 Q-30 -100 10 -86 Q60 -100 86 -60 Q116 -20 90 30 Q80 70 30 70 L-50 70 Q-90 60 -90 20 Z" ${o(C.pink)}/><path d="M0 -86 Q-10 -20 0 70 M-60 -40 Q-30 -30 -40 0 Q-50 30 -20 40 M50 -50 Q30 -20 50 0 Q70 30 40 50" ${ln(4)}/>${[[-50, -110, C.yellow], [0, -120, C.sky], [50, -110, C.red], [-90, -90, C.green], [90, -90, C.purple]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="12" ${o(c, 3)}/>`).join("")}`,
  n_balloonhouse: (o, ln, C) => `${[[-50, -80, C.red], [-20, -100, C.yellow], [10, -86, C.blue], [40, -100, C.green], [60, -70, C.purple], [-30, -60, C.orange], [20, -60, C.pink], [-60, -50, C.sky]].map(([x, y, c]) => `<path d="M${x} ${y + 20} L0 10" ${ln(1.5)}/><ellipse cx="${x}" cy="${y}" rx="18" ry="22" ${o(c, 3)}/>`).join("")}
    <path d="M-50 100 L-50 40 L50 40 L50 100 Z" ${o(C.cream)}/><path d="M-62 44 L0 4 L62 44 Z" ${o(C.blue)}/><rect x="-10" y="64" width="20" height="36" ${o(C.brown, 3)}/><rect x="16" y="54" width="20" height="18" ${o(C.yellow, 3)}/>`,
  n_marigold: (o, ln, C) => `${[[-60, -30, 40], [40, -40, 46], [0, 50, 44]].map(([x, y, r]) => `${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<circle cx="${(x + Math.cos(a) * r * .6).toFixed(0)}" cy="${(y + Math.sin(a) * r * .6).toFixed(0)}" r="${r * .4}" ${o(C.orange, 3)}/>`; }).join("")}<circle cx="${x}" cy="${y}" r="${r * .4}" ${o(C.yellow, 3)}/>`).join("")}${[[-100, 60], [100, 50], [90, -90], [-100, -90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" ${o(C.orange, 2)}/>`).join("")}`,
  n_trashcube: (o, ln, C) => `<path d="M-130 110 Q0 90 130 110" ${ln(6, C.brown)}/>${[[-70, 50], [0, 50], [70, 50], [-35, -10], [35, -10], [0, -70]].map(([x, y]) => `<rect x="${x - 30}" y="${y - 30}" width="60" height="60" ${o(C.grey, 4)}/><path d="M${x - 24} ${y - 10} L${x + 20} ${y - 16} M${x - 20} ${y + 10} L${x + 24} ${y + 6}" ${ln(3, C.brown)}/><circle cx="${x + 10}" cy="${y + 18}" r="5" fill="${C.red}"/>`).join("")}`,
  n_canoe: (o, ln, C) => `${sea(o, ln, C, 40)}<path d="M-120 30 Q0 60 120 30 Q100 54 0 60 Q-100 54 -120 30 Z" ${o(C.brown)}/><path d="M-80 30 L-80 20 L80 20 L80 30" ${ln(4)}/><path d="M0 26 L0 -100" ${ln(5)}/><path d="M4 -96 Q70 -40 4 10 Z" ${o(C.cream)}/><path d="M-60 60 L-60 90 M60 60 L60 90" ${ln(5, C.brown)}/><path d="M-60 88 L60 88" ${ln(5, C.brown)}/>`,
  n_candle: (o, ln, C) => `<path d="M-60 100 L60 100 L50 80 L-50 80 Z" ${o(C.gold)}/><rect x="-24" y="-30" width="48" height="110" ${o(C.cream)}/><path d="M-24 -30 Q-10 -20 0 -30 Q10 -20 24 -30 L24 -16 Q14 -6 6 -16 L4 10 Q0 14 -4 10 L-6 -16" ${o(C.cream, 3)}/><path d="M0 -30 L0 -46" ${ln(3)}/><path d="M0 -50 Q-20 -76 0 -110 Q20 -76 0 -50 Z" ${o(C.orange, 4)}/><path d="M0 -56 Q-8 -70 0 -86 Q8 -70 0 -56 Z" fill="${C.yellow}"/>
    ${[[-90, -70], [90, -80], [-100, 40], [100, 30]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4, C.gold)}/>`).join("")}`,
  n_dumplings: (o, ln, C) => `<ellipse cx="0" cy="50" rx="120" ry="40" ${o(C.brown)}/><ellipse cx="0" cy="40" rx="104" ry="28" ${o(C.yellow, 3)}/>${[[-50, 20], [0, 10], [50, 20], [-24, 40], [26, 40]].map(([x, y]) => `<path d="M${x - 26} ${y} Q${x - 26} ${y - 40} ${x} ${y - 40} Q${x + 26} ${y - 40} ${x + 26} ${y} Z" ${o(C.white, 4)}/><path d="M${x - 10} ${y - 38} q4 10 0 20 M${x + 6} ${y - 38} q4 10 0 20" ${ln(2)}/>`).join("")}
    ${[-30, 0, 30].map((x) => `<path d="M${x} -40 q-10 -14 0 -28 q10 -14 0 -28" ${ln(4, C.grey)}/>`).join("")}`,
  n_bathhouse: (o, ln, C) => `<path d="M-130 110 L130 110" ${ln(6, C.blue)}/><rect x="-80" y="0" width="160" height="100" ${o(C.red)}/><path d="M-110 4 Q0 -20 110 4 L90 -14 Q0 -36 -90 -14 Z" ${o(C.green)}/><rect x="-50" y="-60" width="100" height="56" ${o(C.red)}/><path d="M-80 -56 Q0 -80 80 -56 L60 -76 Q0 -96 -60 -76 Z" ${o(C.green)}/>
    <rect x="-16" y="50" width="32" height="50" ${o(C.dark, 3)}/>${[-60, 30].map((x) => `<rect x="${x}" y="20" width="30" height="20" ${o(C.yellow, 3)}/>`).join("")}<path d="M60 -80 L60 -110" ${ln(8, C.grey)}/><path d="M60 -110 q-10 -10 0 -20" ${ln(3, C.grey)}/>`,
  n_briefcase: (o, ln, C) => `<path d="M-30 -60 L-30 -80 Q-30 -90 -20 -90 L20 -90 Q30 -90 30 -80 L30 -60" ${ln(8)}/><rect x="-110" y="-60" width="220" height="140" rx="12" ${o(C.brown)}/><path d="M-110 0 L110 0" ${ln(4)}/>${[-60, 60].map((x) => `<rect x="${x - 12}" y="-8" width="24" height="16" rx="3" ${o(C.gold, 3)}/>`).join("")}${T(0, 60, 40, C.gold, "?")}`,
  n_parkbench: (o, ln, C) => `<path d="M-130 100 Q0 86 130 100" ${ln(6, C.green)}/>${[-50, -30].map((y) => `<rect x="-100" y="${y}" width="200" height="14" rx="3" ${o(C.brown, 4)}/>`).join("")}<rect x="-104" y="10" width="208" height="14" rx="3" ${o(C.brown, 4)}/><path d="M-80 -60 L-80 96 M80 -60 L80 96 M-90 24 L-96 96 M90 24 L96 96" ${ln(6, C.dark)}/>
    <path d="M30 -80 L30 -110 L70 -100 L30 -90" ${o(C.red, 3)}/><path d="M30 -110 L30 -20" ${ln(3)}/>`,
  n_policebadge: (o, ln, C) => `<path d="M0 -110 L80 -80 Q90 20 0 100 Q-90 20 -80 -80 Z" ${o(C.gold)}/><path d="M0 -90 L64 -66 Q70 14 0 80 Q-70 14 -64 -66 Z" ${ln(3)}/>${`<path d="${star(0, -6, 40)}" ${o(C.gold, 4)}/>`}${T(0, 8, 30, C.dark, "?")}`,
  n_hotelbell: (o, ln, C) => `<rect x="-110" y="70" width="220" height="30" rx="6" ${o(C.brown)}/><path d="M-80 70 Q-80 -30 0 -30 Q80 -30 80 70 Z" ${o(C.gold)}/><rect x="-6" y="-50" width="12" height="20" ${o(C.grey, 3)}/><ellipse cx="0" cy="-54" rx="16" ry="6" ${o(C.grey, 3)}/><path d="M-50 20 Q-40 -10 -20 -16" ${ln(5, C.white)}/>
    ${[[-100, -40], [100, -50]].map(([x, y]) => `<path d="M${x} ${y} q${x > 0 ? 10 : -10} 10 0 20 M${x + (x > 0 ? 14 : -14)} ${y - 6} q${x > 0 ? 14 : -14} 16 0 32" ${ln(3)}/>`).join("")}`,
  n_reliant: (o, ln, C) => `<path d="M-130 90 L130 90" ${ln(5, C.grey)}/><path d="M-100 70 L-100 -40 Q-100 -60 -80 -60 L40 -60 Q60 -60 70 -40 L100 10 L100 70 Z" ${o(C.yellow)}/><path d="M50 -50 L84 6 L50 6 Z" ${o(C.sky, 3)}/><rect x="-80" y="-44" width="60" height="40" ${o(C.sky, 3)}/>${T(-20, 40, 18, C.dark, "?")}<circle cx="-60" cy="76" r="18" ${o(C.dark)}/><circle cx="70" cy="76" r="18" ${o(C.dark)}/>`,
  n_teddy: (o, ln, C) => `${[[-50, -70], [50, -70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="22" ${o(C.brown)}/>`).join("")}<circle cx="0" cy="-30" r="56" ${o(C.brown)}/><ellipse cx="0" cy="-10" rx="24" ry="18" ${o(C.cream, 3)}/><circle cx="0" cy="-18" r="6" fill="#111"/>${[-20, 20].map((x) => `<path d="M${x - 6} -44 L${x + 6} -38 M${x + 6} -44 L${x - 6} -38" ${ln(4)}/>`).join("")}
    <ellipse cx="0" cy="70" rx="50" ry="44" ${o(C.brown)}/>${[[-56, 50], [56, 50], [-40, 104], [40, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="18" ${o(C.brown, 4)}/>`).join("")}`,
  n_clock: (o, ln, C) => `<circle r="100" ${o(C.dark)}/><circle r="84" ${o(C.cream)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M${(Math.sin(i * Math.PI / 6) * 70).toFixed(0)} ${(-Math.cos(i * Math.PI / 6) * 70).toFixed(0)} L${(Math.sin(i * Math.PI / 6) * 80).toFixed(0)} ${(-Math.cos(i * Math.PI / 6) * 80).toFixed(0)}" ${ln(4)}/>`).join("")}<path d="M0 0 L-30 -40 M0 0 L50 10" ${ln(7)}/><circle r="7" fill="#111"/>
    ${[0, 1, 2].map((i) => `<circle r="${100 + i * 10}" fill="none" stroke="${C.blue}" stroke-width="3" stroke-dasharray="${8 + i * 6} 12" opacity="${.9 - i * .25}"/>`).join("")}`,
  n_lostisland: (o, ln, C) => oval("lostisland", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/>${sea(o, ln, C, 30)}<ellipse cx="0" cy="40" rx="80" ry="22" ${o(C.yellow)}/><path d="M10 40 Q0 -20 20 -70" ${ln(8, C.brown)}/>${[-60, -20, 20, 60].map((r) => leaf(o, C, 20, -70, r - 90, 2.4)).join("")}
    <path d="M-120 -60 L-70 -70 L-60 -50 L-110 -40 Z" ${o(C.white, 3)}/><path d="M-70 -66 L-40 -90 M-62 -54 L-30 -66" ${ln(4)}/>`),
  n_roadsign: (o, ln, C) => `<path d="M0 110 L0 -20" ${ln(8, C.grey)}/><path d="M0 -110 L80 -40 L0 30 L-80 -40 Z" ${o(C.yellow)}/>${T(0, -20, 60, C.dark, "!")}<path d="M-130 110 Q0 90 130 110" ${ln(6, C.brown)}/>${[[-90, 70], [90, 60]].map(([x, y]) => `<path d="M${x} ${y} l-8 30 M${x} ${y} l10 30 M${x - 14} ${y + 10} l28 0" ${ln(3, C.brown)}/>`).join("")}`,
  n_mushroom: (o, ln, C) => `<path d="M-130 100 Q0 80 130 100" ${ln(6, C.green)}/>${[[-40, 0, 1, C.orange], [50, 40, .6, C.cream]].map(([x, y, s, c]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-20 0 L-24 90 L24 90 L20 0 Z" ${o(C.cream)}/><path d="M-90 0 Q-90 -90 0 -90 Q90 -90 90 0 Z" ${o(c)}/>${[[-40, -40], [20, -60], [40, -20]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="10" ${o(C.white, 3)}/>`).join("")}</g>`).join("")}${[[90, -60], [-110, -50], [100, -100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${C.green}"/>`).join("")}`,
  n_dalgona: (o, ln, C) => `<circle r="100" ${o(C.orange)}/><circle r="86" ${ln(3, C.brown)}/><path d="M-30 -10 L0 -60 L30 -10 Z" fill="none" stroke="${C.brown}" stroke-width="6"/><circle cx="-40" cy="40" r="18" fill="none" stroke="${C.brown}" stroke-width="6"/><path d="${star(40, 40, 22)}" fill="none" stroke="${C.brown}" stroke-width="6"/><path d="M60 -60 L90 -96" ${ln(5)}/>`,
  n_whiskey: (o, ln, C) => `<path d="M-60 -60 L60 -60 L50 90 L-50 90 Z" fill="${C.white}" stroke="#111" stroke-width="5" opacity=".9"/><path d="M-56 0 L56 0 L50 86 L-50 86 Z" fill="${C.orange}"/>${[[-20, -10], [16, 10]].map(([x, y]) => `<rect x="${x - 16}" y="${y - 16}" width="32" height="32" rx="4" transform="rotate(20 ${x} ${y})" fill="${C.sky}" stroke="#111" stroke-width="3" opacity=".8"/>`).join("")}<path d="M-60 -60 L60 -60 L50 90 L-50 90 Z" fill="none" stroke="#111" stroke-width="5"/>
    <path d="M-40 -40 L-36 70" ${ln(5, C.white)}/>`,
  n_couch: (o, ln, C) => `<rect x="-110" y="-60" width="220" height="90" rx="20" ${o(C.brown)}/><rect x="-120" y="10" width="240" height="50" rx="16" ${o(C.brown)}/><rect x="-130" y="-20" width="40" height="80" rx="16" ${o(C.brown)}/><rect x="90" y="-20" width="40" height="80" rx="16" ${o(C.brown)}/><path d="M0 -56 L0 10" ${ln(3)}/><path d="M-110 60 L-110 90 M110 60 L110 90" ${ln(8)}/>${[-60, 0, 60].map((x) => `<circle cx="${x}" cy="-30" r="4" fill="#111"/>`).join("")}`,
  n_servicebell: (o, ln, C) => `<rect x="-110" y="-110" width="220" height="200" rx="8" ${o(C.brown)}/>${[-70, 0, 70].map((x, i) => [-50, 30].map((y, j) => `<circle cx="${x}" cy="${y}" r="22" ${o(C.gold, 4)}/><rect x="${x - 26}" y="${y + 28}" width="52" height="16" ${o(C.cream, 2)}/>`).join("")).join("")}<path d="M44 -50 q10 -10 0 -20 M100 -50 q10 -10 0 -20" ${ln(3)}/>`,
  n_teacup: (o, ln, C) => `<ellipse cx="0" cy="80" rx="110" ry="22" ${o(C.white)}/><ellipse cx="0" cy="74" rx="60" ry="10" ${ln(3, C.pink)}/><path d="M-80 -20 L80 -20 Q76 70 0 72 Q-76 70 -80 -20 Z" ${o(C.white)}/><path d="M80 -6 Q120 -6 116 24 Q110 50 66 44" ${ln(8)}/><ellipse cx="0" cy="-20" rx="80" ry="14" ${o(C.orange, 4)}/>
    ${[[-40, 20], [0, 30], [40, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" ${o(C.pink, 3)}/>`).join("")}${[-20, 20].map((x) => `<path d="M${x} -40 q-10 -14 0 -28 q10 -14 0 -28" ${ln(4, C.grey)}/>`).join("")}`,
  n_tribetorch: (o, ln, C) => `<path d="M-6 110 L-14 0 L14 0 L6 110 Z" ${o(C.brown)}/>${[-10, 10, 30].map((y) => `<path d="M-14 ${y} L14 ${y + 10}" ${ln(3, C.yellow)}/>`).join("")}<path d="M-30 0 L30 0 L20 -20 L-20 -20 Z" ${o(C.brown, 4)}/><path d="M0 -20 Q-46 -60 -20 -110 Q-6 -70 0 -120 Q20 -76 30 -100 Q50 -56 0 -20 Z" ${o(C.orange)}/><path d="M0 -26 Q-14 -52 0 -82 Q12 -52 0 -26 Z" ${o(C.yellow, 3)}/>
    ${[[-90, 40], [90, 20], [-80, -60]].map(([x, y]) => `<path d="M${x} ${y} l0 40 M${x - 6} ${y + 6} l12 0" ${ln(5, C.brown)}/>`).join("")}`,
  n_camera: (o, ln, C) => `<path d="M-120 -90 L-60 -90 L-60 -60" ${ln(8, C.grey)}/><g transform="rotate(15)"><rect x="-80" y="-60" width="160" height="70" rx="10" ${o(C.white)}/><rect x="80" y="-50" width="30" height="50" ${o(C.dark)}/><circle cx="96" cy="-24" r="12" ${o(C.blue, 3)}/><circle cx="-60" cy="-44" r="6" fill="${C.red}"/></g>
    ${[60, 90].map((r) => `<path d="M${r * .7} ${50 + r * .2} A${r} ${r} 0 0 0 ${r * 1.1} ${10 + r * .3}" ${ln(4, C.red)}/>`).join("")}${T(-40, 80, 40, C.red, "REC")}`,
  n_paintroller: (o, ln, C) => oval("paintroller", ln, `<path d="M-130 90 L130 90 L130 110 L-130 110 Z" fill="none"/><path d="M-120 -110 L60 -110 L60 100 L-120 100 Z" ${o(C.cream)}/><path d="M-120 -110 L-20 -110 L-20 100 L-120 100 Z" ${o(C.sky)}/><g transform="translate(-20 -20)"><rect x="-20" y="-50" width="40" height="100" rx="10" ${o(C.sky)}/><path d="M20 0 L60 0 L60 60 L40 60 L40 120" ${ln(6)}/><rect x="30" y="100" width="20" height="50" rx="5" ${o(C.yellow, 4)}/></g>`),
  n_chefhat: (o, ln, C) => `<rect x="-60" y="20" width="120" height="60" rx="6" ${o(C.white)}/><path d="M-60 30 Q-120 20 -100 -40 Q-80 -80 -40 -60 Q-30 -110 20 -100 Q60 -100 60 -60 Q110 -70 110 -20 Q110 20 60 30 Z" ${o(C.white)}/>${[-30, 0, 30].map((x) => `<path d="M${x} 26 L${x} -20" ${ln(3, C.grey)}/>`).join("")}<path d="M-120 100 L120 100" ${ln(6, C.grey)}/>${T(0, 70, 26, C.dark, "?")}`,
  n_cake: (o, ln, C) => `<ellipse cx="0" cy="90" rx="110" ry="16" ${o(C.white)}/><path d="M-80 0 L-80 80 Q0 100 80 80 L80 0" ${o(C.pink)}/><ellipse cx="0" cy="0" rx="80" ry="20" ${o(C.cream)}/><path d="M-80 0 Q-70 30 -56 10 Q-40 34 -24 14 Q-8 36 8 14 Q24 36 40 14 Q56 34 70 10 Q76 26 80 0" ${o(C.cream, 3)}/><path d="M-78 50 Q0 70 78 50" ${ln(5, C.white)}/>
    <circle cx="0" cy="-16" r="14" ${o(C.red)}/><path d="M0 -30 Q6 -44 16 -46" ${ln(3, C.green)}/>${[[-100, -60], [100, -60], [0, -90]].map(([x, y]) => `<path d="M${x} ${y - 14} l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 Z" ${o(C.gold, 2)}/>`).join("")}`,
  n_pricetag: (o, ln, C) => `<g transform="rotate(-20)"><path d="M-90 -50 L60 -50 L110 0 L60 50 L-90 50 Z" ${o(C.yellow)}/><circle cx="70" cy="0" r="10" ${o(C.white, 3)}/>${T(-14, 20, 56, C.dark, "$?")}</g><path d="M70 -30 Q110 -110 60 -110" ${ln(4)}/>`,
  n_letterboard: (o, ln, C) => `<rect x="-120" y="-70" width="240" height="140" rx="10" ${o(C.dark)}/>${[-1, 0, 1].map((r) => Array.from({ length: 6 }, (_, i) => `<rect x="${-100 + i * 34}" y="${-48 + (r + 1) * 34}" width="28" height="28" ${o((i + r) % 3 ? C.white : C.green, 2)}/>`).join("")).join("")}${T(-52, -26, 22, C.dark, "?")}${T(16, 8, 22, C.dark, "E")}${T(50, 42, 22, C.dark, "?")}<path d="M-120 90 L120 90" ${ln(6, C.gold)}/>`,
  n_tambourine: (o, ln, C) => `<circle r="86" ${o(C.cream)}/><circle r="86" fill="none" stroke="${C.red}" stroke-width="18"/><circle r="86" fill="none" stroke="#111" stroke-width="3"/><circle r="95" fill="none" stroke="#111" stroke-width="3"/>${Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3; return `<ellipse cx="${(Math.cos(a) * 86).toFixed(0)}" cy="${(Math.sin(a) * 86).toFixed(0)}" rx="14" ry="6" transform="rotate(${i * 60 + 90} ${(Math.cos(a) * 86).toFixed(0)} ${(Math.sin(a) * 86).toFixed(0)})" ${o(C.gold, 3)}/>`; }).join("")}${T(0, 20, 50, C.dark, "?")}`,
  n_buzzer: (o, ln, C) => `<ellipse cx="0" cy="80" rx="100" ry="24" ${o(C.dark)}/><path d="M-100 80 L-100 40 L100 40 L100 80" ${o(C.dark)}/><ellipse cx="0" cy="40" rx="100" ry="24" ${o(C.grey)}/><path d="M-70 36 Q-70 -40 0 -40 Q70 -40 70 36 Z" ${o(C.red)}/><path d="M-40 -10 Q-30 -30 -10 -32" ${ln(5, C.white)}/>${[[-110, -60], [110, -60], [0, -100]].map(([x, y]) => `<path d="M${x} ${y} l${x ? -x / 10 : 0} 16" ${ln(5, C.gold)}/>`).join("")}`,
  n_billboard: (o, ln, C) => `<path d="M-60 110 L-60 40 M60 110 L60 40" ${ln(8, C.grey)}/><rect x="-120" y="-90" width="240" height="130" ${o(C.white)}/><rect x="-108" y="-78" width="216" height="106" ${o(C.yellow, 3)}/>${T(-40, -10, 40, C.dark, "BUY!")}<circle cx="70" cy="-26" r="30" ${o(C.red, 4)}/>${T(70, -14, 30, C.white, "?")}<path d="M-120 60 L120 60" ${ln(5, C.grey)}/>`,
  n_lighthouse: (o, ln, C) => `${sea(o, ln, C, 70)}<path d="M-40 80 L-26 -50 L26 -50 L40 80 Z" ${o(C.white)}/>${[0, 50].map((y) => `<path d="M${-36 + y * .1} ${y} L${36 - y * .1} ${y} L${38 - y * .1} ${y + 22} L${-38 + y * .1} ${y + 22} Z" fill="${C.red}"/>`).join("")}<path d="M-40 80 L-26 -50 L26 -50 L40 80 Z" fill="none" stroke="#111" stroke-width="5"/><rect x="-22" y="-84" width="44" height="34" ${o(C.yellow)}/><path d="M-30 -84 L0 -110 L30 -84 Z" ${o(C.red)}/><path d="M22 -70 L130 -100 L130 -40 Z" fill="${C.yellow}" opacity=".4"/>`,
  n_rangerhat: (o, ln, C) => `<path d="M-120 40 Q0 70 120 40 Q100 20 60 20 L50 -40 Q30 -70 0 -60 Q-30 -70 -50 -40 L-60 20 Q-100 20 -120 40 Z" ${o(C.brown)}/><path d="M-56 0 L56 0 L58 20 L-58 20 Z" ${o(C.green, 3)}/><path d="M0 -60 L0 -30 M-20 -46 L0 -30 L20 -46" ${ln(4)}/>${`<path d="M-90 80 L-60 100 L-30 80 M30 90 L60 110 L90 90" ${ln(4, C.green)}/>`}`,
  n_martini: (o, ln, C) => `<path d="M-80 -80 L80 -80 L0 10 Z" fill="${C.sky}" stroke="#111" stroke-width="5" opacity=".9"/><path d="M0 10 L0 90 M-50 100 L50 100" ${ln(7)}/><path d="M-50 100 Q0 86 50 100" ${ln(7)}/><path d="M60 -110 L-10 -30" ${ln(4, C.brown)}/><circle cx="10" cy="-50" r="14" ${o(C.green, 3)}/><circle cx="10" cy="-50" r="5" fill="${C.red}"/>`,
  n_glasses: (o, ln, C) => `<path d="M-120 -10 L-90 -10 M90 -10 L120 -10" ${ln(6)}/>${[-50, 50].map((x) => `<circle cx="${x}" cy="0" r="40" fill="${C.sky}" stroke="#111" stroke-width="9" opacity=".9"/><path d="M${x - 20} -16 Q${x - 10} -26 ${x + 4} -24" ${ln(4, C.white)}/>`).join("")}<path d="M-10 -6 Q0 -16 10 -6" ${ln(6)}/>${[[-90, -80], [90, -70], [0, 80]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4, C.gold)}/>`).join("")}`,
  n_spellbook: (o, ln, C) => `<path d="M0 -60 Q-60 -80 -110 -60 L-110 80 Q-60 60 0 80 Q60 60 110 80 L110 -60 Q60 -80 0 -60 Z" ${o(C.cream)}/><path d="M0 -60 L0 80" ${ln(4)}/>${[-30, -10, 10, 30].map((y) => `<path d="M-90 ${y} Q-50 ${y - 8} -16 ${y} M16 ${y} Q50 ${y - 8} 90 ${y}" ${ln(2, C.grey)}/>`).join("")}<path d="M-110 80 Q-60 60 0 80 Q60 60 110 80 L110 96 Q60 76 0 96 Q-60 76 -110 96 Z" ${o(C.purple, 4)}/>
    ${[[-50, -100], [10, -110], [60, -96]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4, C.gold)}/>`).join("")}`,
  n_crystal: (o, ln, C) => `<path d="M-130 100 Q0 80 130 100" ${ln(6, C.grey)}/>${[[-50, 100, -15, 90], [0, 100, 0, 150], [50, 100, 15, 100]].map(([x, y, r, h]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-20 0 L-20 ${-h + 30} L0 ${-h} L20 ${-h + 30} L20 0 Z" ${o(C.green)}/><path d="M0 0 L0 ${-h}" ${ln(2, C.white)}/></g>`).join("")}${[[-100, -60], [100, -80]].map(([x, y]) => `<path d="${twinkle(x, y, 12)}" ${ln(4, C.green)}/>`).join("")}`,
  n_spiderweb: (o, ln, C) => `${Array.from({ length: 8 }, (_, i) => `<path d="M0 0 L${(Math.cos(i * Math.PI / 4) * 110).toFixed(0)} ${(Math.sin(i * Math.PI / 4) * 110).toFixed(0)}" ${ln(3)}/>`).join("")}${[30, 55, 80, 105].map((r) => `<path d="${Array.from({ length: 9 }, (_, i) => `${i ? "L" : "M"}${(Math.cos(i * Math.PI / 4) * r).toFixed(0)} ${(Math.sin(i * Math.PI / 4) * r).toFixed(0)}`).join(" ")}" ${ln(2.5)}/>`).join("")}${T(0, 22, 60, C.red, "?")}`,
  n_gems: (o, ln, C) => `${[[C.blue, -80, -40], [C.yellow, 0, -70], [C.red, 80, -40], [C.purple, -80, 50], [C.green, 0, 80], [C.orange, 80, 50]].map(([c, x, y]) => `<path d="M${x - 26} ${y - 8} L${x - 14} ${y - 26} L${x + 14} ${y - 26} L${x + 26} ${y - 8} L${x} ${y + 26} Z" ${o(c, 4)}/><path d="M${x - 26} ${y - 8} L${x + 26} ${y - 8} M${x - 8} ${y - 26} L${x} ${y + 26} L${x + 8} ${y - 26}" ${ln(2)}/>`).join("")}${T(0, 20, 50, C.dark, "?")}`,
  n_familyphoto: (o, ln, C) => `${[[-60, -10, -8], [60, 0, 8]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-56" y="-70" width="112" height="140" ${o(C.gold)}/><rect x="-44" y="-58" width="88" height="116" ${o(C.sky, 3)}/>${[-20, 0, 20].map((d, i) => `<circle cx="${d}" cy="${-10 + (i % 2) * 10}" r="9" ${o(C.cream, 2)}/><path d="M${d - 10} ${10 + (i % 2) * 10} L${d - 10} 50 L${d + 10} 50 L${d + 10} ${10 + (i % 2) * 10} Z" ${o([C.red, C.green, C.purple][i], 2)}/>`).join("")}</g>`).join("")}`,
  n_cereal: (o, ln, C) => `${bowl(o, ln, C, C.white, 0, 0, 100)}<ellipse cx="0" cy="0" rx="100" ry="18" ${o(C.white, 4)}/>${[[-60, -4], [-30, 4], [0, -6], [30, 2], [60, -4], [-10, 8], [44, 8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" ${o(C.yellow, 3)}/><circle cx="${x}" cy="${y}" r="3" fill="${C.cream}"/>`).join("")}<path d="M60 -10 L110 -100" ${ln(8, C.grey)}/><ellipse cx="54" cy="-4" rx="14" ry="8" ${o(C.grey, 3)}/>`,
  n_beertap: (o, ln, C) => `<rect x="-110" y="-30" width="220" height="30" ${o(C.brown)}/>${[-50, 50].map((x) => `<path d="M${x} -30 L${x} -60" ${ln(8, C.gold)}/><rect x="${x - 10}" y="-110" width="20" height="50" rx="6" ${o(C.red, 4)}/><path d="M${x} 0 L${x} 20" ${ln(8, C.gold)}/>`).join("")}<path d="M10 30 L90 30 L84 110 L16 110 Z" fill="${C.yellow}" stroke="#111" stroke-width="5"/><path d="M10 30 L90 30 L88 46 L12 46 Z" ${o(C.white, 3)}/>`,
  n_evidencetape: (o, ln, C) => `<g transform="rotate(-14)"><rect x="-140" y="-30" width="280" height="40" ${o(C.yellow)}/>${[-100, -30, 40, 110].map((x) => `<path d="M${x - 20} -20 L${x + 20} -20 L${x} 0 Z" fill="#111"/>`).join("")}</g><g transform="rotate(16)"><rect x="-140" y="40" width="280" height="40" ${o(C.yellow)}/>${[-100, -30, 40, 110].map((x) => `<path d="M${x - 20} 50 L${x + 20} 50 L${x} 70 Z" fill="#111"/>`).join("")}</g>${T(0, -70, 40, C.dark, "?")}`,
  n_cellkeys: (o, ln, C) => `<circle cx="0" cy="-60" r="40" fill="none" stroke="#111" stroke-width="12"/><circle cx="0" cy="-60" r="40" fill="none" stroke="${C.grey}" stroke-width="6"/>${[[-30, -20, -20], [0, -20, 0], [30, -20, 20]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><circle cx="0" cy="10" r="14" ${o(C.gold, 4)}/><rect x="-5" y="24" width="10" height="80" ${o(C.gold, 3)}/><path d="M5 80 L20 80 L20 92 L5 92 M5 96 L16 96 L16 104 L5 104" ${o(C.gold, 3)}/></g>`).join("")}`,
  n_wig: (o, ln, C) => `<path d="M-60 -40 Q-60 -100 0 -100 Q60 -100 60 -40 L70 60 L-70 60 Z" ${o(C.white)}/>${[-50, -26, 0, 26, 50].map((x) => `<path d="M${x} -90 Q${x + 10} -60 ${x} -30" ${ln(3, C.grey)}/>`).join("")}${[-1, 1].map((s) => [0, 24, 48].map((y) => `<ellipse cx="${s * 76}" cy="${y}" rx="16" ry="12" ${o(C.white, 4)}/>`).join("")).join("")}<path d="M-30 60 L-20 110 M30 60 L20 110" ${ln(8, C.white)}/><path d="M-30 60 L-20 110 M30 60 L20 110" ${ln(2)}/>`,
  n_popcorn: (o, ln, C) => `<path d="M-70 -20 L70 -20 L50 110 L-50 110 Z" ${o(C.white)}/>${[-50, -20, 10, 40].map((x) => `<path d="M${x} -20 L${x * .7 + 2} 110 L${x * .7 + 14} 110 L${x + 15} -20 Z" fill="${C.red}"/>`).join("")}<path d="M-70 -20 L70 -20 L50 110 L-50 110 Z" fill="none" stroke="#111" stroke-width="5"/>${[[-50, -30], [-20, -50], [10, -40], [40, -30], [-36, -70], [0, -80], [30, -66], [56, -50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" ${o(C.cream, 4)}/>`).join("")}${T(0, 60, 30, C.yellow, "?")}`,
  /* ---------- general, second 500 ---------- */
  n_chocbar: (o, ln, C) => `<g transform="rotate(-15)"><rect x="-100" y="-50" width="200" height="100" rx="6" ${o(C.brown)}/>${[-50, 0, 50].map((x) => `<path d="M${x} -50 L${x} 50" ${ln(3)}/>`).join("")}<path d="M-100 0 L100 0" ${ln(3)}/><path d="M20 -56 L104 -56 L104 56 L-10 56 L10 30 L-6 10 L14 -16 L-4 -34 Z" ${o(C.gold)}/><path d="M30 -40 L90 -40" ${ln(3, C.white)}/></g>${[[-110, -80], [110, 80]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4, C.gold)}/>`).join("")}`,
  n_stripehat: (o, ln, C) => `<ellipse cx="0" cy="90" rx="90" ry="18" ${o(C.red)}/><path d="M-50 86 L-46 -100 L46 -100 L50 86 Z" ${o(C.white)}/>${[-70, -30, 10, 50].map((y) => `<path d="M-49 ${y} L49 ${y} L49 ${y + 20} L-49 ${y + 20} Z" fill="${C.red}"/>`).join("")}<path d="M-50 86 L-46 -100 L46 -100 L50 86" fill="none" stroke="#111" stroke-width="5"/>`,
  n_possum: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><path d="M60 -70 a24 24 0 1 0 20 36 a18 18 0 1 1 -20 -36 Z" ${o(C.cream, 3)}/><path d="M-120 40 Q0 10 120 50" ${ln(10, C.brown)}/><ellipse cx="-10" cy="10" rx="50" ry="30" ${o(C.grey)}/><circle cx="-60" cy="-10" r="24" ${o(C.grey)}/>${[-74, -50].map((x) => `<circle cx="${x}" cy="-32" r="10" ${o(C.pink, 3)}/>`).join("")}<circle cx="-66" cy="-10" r="6" fill="#111"/><circle cx="-52" cy="-10" r="6" fill="#111"/>
    <path d="M40 20 Q80 30 80 70 Q80 90 60 84" ${ln(10, C.dark)}/><path d="M40 20 Q80 30 80 70 Q80 90 60 84" ${ln(4, C.grey)}/>`,
  n_gumnut: (o, ln, C) => `<path d="M-100 -100 Q0 -60 40 0" ${ln(6, C.brown)}/>${[[-40, -40, -30], [10, -10, 0], [40, 30, 20]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-26 -10 Q-26 40 0 40 Q26 40 26 -10 Z" ${o(C.green)}/><ellipse cx="0" cy="-10" rx="26" ry="10" ${o(C.brown, 4)}/><path d="M-8 -10 L8 -10 M0 -18 L0 -2" ${ln(3)}/></g>`).join("")}${[[-70, 30, 200], [80, -60, 40]].map(([x, y, r]) => leaf(o, C, x, y, r, 2.6)).join("")}`,
  n_alphabet: (o, ln, C) => `${[[-60, 40, "A", C.red], [20, 40, "B", C.blue], [-20, -40, "C", C.yellow], [80, -30, "?", C.green]].map(([x, y, t, c]) => `<rect x="${x - 36}" y="${y - 36}" width="72" height="72" rx="6" ${o(c)}/><rect x="${x - 26}" y="${y - 26}" width="52" height="52" rx="4" ${o(C.cream, 3)}/>${T(x, y + 16, 44, C.dark, t)}`).join("")}`,
  n_goldring: (o, ln, C) => `<ellipse cx="0" cy="10" rx="80" ry="64" fill="none" stroke="#111" stroke-width="30"/><ellipse cx="0" cy="10" rx="80" ry="64" fill="none" stroke="${C.gold}" stroke-width="22"/><path d="M-60 -20 Q-40 -50 -10 -54" ${ln(5, C.white)}/>${[[-100, -90], [100, -80], [90, 100]].map(([x, y]) => `<path d="${twinkle(x, y, 12)}" ${ln(4)}/>`).join("")}`,
  n_wardrobe: (o, ln, C) => `<rect x="-80" y="-110" width="160" height="210" rx="6" ${o(C.brown)}/><path d="M0 -100 L0 92" ${ln(4)}/><path d="M0 -100 L60 -90 L60 84 L0 92 Z" ${o(C.brown, 4)}/><circle cx="-12" cy="0" r="6" ${o(C.gold, 2)}/><path d="M-80 100 L-80 110 M80 100 L80 110" ${ln(8)}/>
    ${[[30, -40], [80, 0], [40, 50], [90, -70]].map(([x, y]) => `<path d="M${x} ${y - 10} l0 20 M${x - 10} ${y} l20 0 M${x - 7} ${y - 7} l14 14 M${x + 7} ${y - 7} l-14 14" ${ln(3, C.sky)}/>`).join("")}`,
  n_pocketwatch: (o, ln, C) => `<path d="M0 -110 Q60 -110 70 -60" ${ln(4, C.gold)}/><circle cx="0" cy="-90" r="10" ${o(C.gold, 4)}/><circle cx="0" cy="10" r="86" ${o(C.gold)}/><circle cx="0" cy="10" r="70" ${o(C.cream)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M${(Math.sin(i * Math.PI / 6) * 58).toFixed(0)} ${(10 - Math.cos(i * Math.PI / 6) * 58).toFixed(0)} L${(Math.sin(i * Math.PI / 6) * 66).toFixed(0)} ${(10 - Math.cos(i * Math.PI / 6) * 66).toFixed(0)}" ${ln(3)}/>`).join("")}<path d="M0 10 L0 -40 M0 10 L30 20" ${ln(5)}/>`,
  n_hook: (o, ln, C) => `<rect x="-30" y="40" width="60" height="70" rx="8" ${o(C.red)}/><path d="M0 40 L0 -20 Q0 -100 -50 -90 Q-90 -80 -70 -40" ${ln(16)}/><path d="M0 40 L0 -20 Q0 -100 -50 -90 Q-90 -80 -70 -40" ${ln(10, C.grey)}/><path d="M-76 -50 L-70 -30 L-58 -46 Z" ${o(C.grey, 3)}/><ellipse cx="0" cy="40" rx="40" ry="10" ${o(C.gold)}/>`,
  n_honeypot: (o, ln, C) => `<path d="M-70 -40 Q-90 40 -60 90 L60 90 Q90 40 70 -40 Z" ${o(C.brown)}/><rect x="-74" y="-60" width="148" height="24" rx="8" ${o(C.brown)}/><path d="M-70 -40 Q-60 -10 -40 -20 Q-30 10 -10 -14 Q0 20 20 -16 Q40 6 50 -20 Q66 -6 70 -40" ${o(C.yellow, 4)}/>${T(0, 60, 40, C.yellow, "?")}<path d="M60 -70 L110 -110" ${ln(6, C.brown)}/><ellipse cx="54" cy="-64" rx="14" ry="10" ${o(C.yellow, 3)}/>`,
  n_carrot: (o, ln, C) => `<g transform="rotate(30)"><path d="M-30 -60 Q0 -70 30 -60 L4 110 Q0 116 -4 110 Z" ${o(C.orange)}/>${[-30, 0, 30, 60].map((y) => `<path d="M${-20 + y * .14} ${y} L${-6 + y * .1} ${y - 4}" ${ln(3)}/>`).join("")}${[-20, 0, 20].map((x) => `<path d="M${x * .6} -64 Q${x * 2} -110 ${x * 1.6} -130" ${ln(8, C.green)}/>`).join("")}</g>`,
  n_greenlight: (o, ln, C) => `<circle r="110" ${o(C.dark)}/>${sea(o, ln, C, 40)}<path d="M40 40 L40 -40" ${ln(6, C.grey)}/><circle cx="40" cy="-50" r="14" ${o(C.green, 3)}/><circle cx="40" cy="-50" r="28" fill="${C.green}" opacity=".3"/><path d="M-110 40 L0 40 L0 30 L-110 30" ${o(C.brown, 3)}/>${[[-60, -60], [-20, -80], [80, -80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${C.cream}"/>`).join("")}`,
  n_oaktree: (o, ln, C) => `<path d="M-130 100 Q0 80 130 100" ${ln(6, C.green)}/><path d="M-20 100 Q-14 40 -20 0 L20 0 Q14 40 20 100 Z" ${o(C.brown)}/><ellipse cx="2" cy="40" rx="6" ry="10" fill="#111"/>${[[-50, -40, 50], [40, -50, 50], [0, -80, 46], [-70, 0, 36], [70, 0, 36]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${o(C.green, 4)}/>`).join("")}<path d="M90 -60 L104 -80 L118 -60" ${o(C.dark, 3)}/>`,
  n_harpoon: (o, ln, C) => `${sea(o, ln, C, 50)}<path d="M-120 -100 L80 30" ${ln(7, C.brown)}/><path d="M80 30 L110 50 L84 50 Z M80 30 L66 52 L100 40" ${o(C.grey, 4)}/><path d="M-120 -100 Q-140 -40 -110 0" ${ln(3)}/>${[-60, 40].map((x) => `<path d="M${x} 50 q10 -20 20 0" ${ln(4, C.white)}/>`).join("")}`,
  n_lightning: (o, ln, C) => `${cloud(o, 0, -60, 48, C)}<path d="M-10 -10 L-40 50 L-6 50 L-30 110 L40 30 L6 30 L30 -10 Z" ${o(C.yellow)}/>${[[-90, 60], [90, 40]].map(([x, y]) => `<path d="${twinkle(x, y, 12)}" ${ln(4, C.yellow)}/>`).join("")}`,
  n_bat: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><circle cx="50" cy="-50" r="30" ${o(C.cream, 3)}/><path d="M0 20 Q-20 -10 -50 -6 Q-60 -30 -100 -20 Q-90 10 -96 30 Q-70 20 -60 40 Q-40 20 0 34 Q40 20 60 40 Q70 20 96 30 Q90 10 100 -20 Q60 -30 50 -6 Q20 -10 0 20 Z" ${o(C.purple)}/><path d="M-8 0 L-12 -12 L-2 -4 M8 0 L12 -12 L2 -4" ${o(C.purple, 3)}/><circle cx="-5" cy="10" r="3" fill="${C.yellow}"/><circle cx="5" cy="10" r="3" fill="${C.yellow}"/>`,
  n_xmaspud: (o, ln, C) => `<ellipse cx="0" cy="80" rx="100" ry="18" ${o(C.white)}/><path d="M-80 76 Q-90 -60 0 -60 Q90 -60 80 76 Z" ${o(C.brown)}/>${[[-40, 0], [10, 30], [40, -20], [-20, 50], [50, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#111"/>`).join("")}<path d="M-60 -36 Q-40 -20 -30 -40 Q-10 -16 0 -40 Q20 -16 30 -40 Q46 -20 60 -36 Q40 -70 0 -66 Q-40 -70 -60 -36 Z" ${o(C.cream, 4)}/>${leaf(o, C, 0, -66, 200, 1.6)}${leaf(o, C, 0, -66, -20, 1.6)}<circle cx="0" cy="-70" r="8" ${o(C.red, 3)}/>`,
  n_moor: (o, ln, C) => oval("moor", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.grey}"/>${cloud(o, -60, -60, 30, C)}<path d="M-140 0 Q-60 -40 0 -10 Q60 20 140 -20 L140 120 L-140 120 Z" ${o(C.purple)}/><path d="M-140 50 Q0 20 140 60 L140 120 L-140 120 Z" ${o(C.green)}/><path d="M60 50 L80 -40 M60 0 L90 -10 M66 20 L40 0" ${ln(5, C.dark)}/>`),
  n_rosethorn: (o, ln, C) => `<path d="M0 110 Q-10 40 0 -20" ${ln(8, C.green)}/>${[[-4, 60, -1], [-2, 20, 1], [-6, 80, 1]].map(([x, y, s]) => `<path d="M${x} ${y} l${s * 18} -8 l${-s * 14} -6 Z" ${o(C.green, 3)}/>`).join("")}<circle cx="0" cy="-50" r="44" ${o(C.red)}/><path d="M-20 -60 Q0 -80 20 -60 Q10 -40 -10 -44 M-30 -40 Q0 -20 30 -40" ${ln(3)}/>${leaf(o, C, -4, 30, 200, 2)}`,
  n_typewriter: (o, ln, C) => `<rect x="-60" y="-110" width="120" height="70" ${o(C.white)}/>${[-90, -76, -62].map((y) => `<path d="M-44 ${y} L44 ${y}" ${ln(2, C.grey)}/>`).join("")}<rect x="-110" y="-50" width="220" height="30" rx="10" ${o(C.dark)}/><path d="M-120 -20 L120 -20 L130 90 L-130 90 Z" ${o(C.green)}/>${[-10, 20, 50].map((y, r) => Array.from({ length: 8 - r }, (_, i) => `<circle cx="${-84 + r * 12 + i * 24}" cy="${y}" r="9" ${o(C.cream, 2)}/>`).join("")).join("")}`,
  n_waterlily: (o, ln, C) => oval("waterlily", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.blue}"/>${[[-70, -40, 40], [60, 50, 50], [-40, 70, 30], [80, -60, 30]].map(([x, y, r]) => `<path d="M${x} ${y} L${x + r} ${y - 6} A${r} ${r} 0 1 1 ${x + r} ${y + 6} Z" ${o(C.green, 4)}/>`).join("")}${[[-70, -40], [60, 50]].map(([x, y]) => `${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="${x + Math.cos(a * Math.PI / 180) * 12}" cy="${y + Math.sin(a * Math.PI / 180) * 12}" rx="12" ry="7" transform="rotate(${a} ${x + Math.cos(a * Math.PI / 180) * 12} ${y + Math.sin(a * Math.PI / 180) * 12})" ${o(C.pink, 2)}/>`).join("")}<circle cx="${x}" cy="${y}" r="7" ${o(C.yellow, 2)}/>`).join("")}`),
  n_soupcan: (o, ln, C) => `<path d="M-60 -90 L-60 90 Q0 106 60 90 L60 -90" ${o(C.white)}/><path d="M-60 -90 L-60 -10 Q0 6 60 -10 L60 -90" ${o(C.red)}/><ellipse cx="0" cy="-90" rx="60" ry="14" ${o(C.grey)}/>${T(0, -40, 30, C.white, "SOUP")}<circle cx="0" cy="30" r="20" ${o(C.gold, 3)}/>${T(0, 76, 18, C.red, "?")}`,
  n_paintdrips: (o, ln, C) => oval("paintdrips", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.cream}"/>${[[C.dark, 5, "M-120 -80 Q-40 -20 -80 40 Q-100 80 0 60 Q100 40 60 -40 Q40 -100 120 -60"], [C.blue, 4, "M-100 60 Q-20 -60 40 20 Q80 80 120 20"], [C.yellow, 4, "M-120 0 Q-60 100 20 -40 Q60 -100 100 80"], [C.red, 3, "M-40 -100 Q20 0 -30 100"]].map(([c, w, d]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`).join("")}${[[-60, 20, C.dark], [40, -60, C.red], [80, 40, C.blue], [-20, 80, C.yellow]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}"/>`).join("")}`),
  n_paintbrush: (o, ln, C) => `<g transform="rotate(35)"><rect x="-10" y="-20" width="20" height="130" rx="8" ${o(C.red)}/><rect x="-14" y="-50" width="28" height="34" ${o(C.grey, 4)}/><path d="M-14 -50 Q-16 -90 0 -110 Q16 -90 14 -50 Z" ${o(C.dark)}/></g>${[[-80, 50, C.blue], [-40, 80, C.yellow], [-90, 0, C.red]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="16" ${o(c, 3)}/>`).join("")}`,
  n_ghostgum: (o, ln, C) => oval("ghostgum", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-140 30 Q-80 -30 -20 10 Q40 -40 140 20 L140 120 L-140 120 Z" ${o(C.purple)}/><path d="M-140 70 Q0 50 140 70 L140 120 L-140 120 Z" ${o(C.orange)}/><path d="M30 90 Q20 20 40 -40 M34 20 Q60 -10 80 -30 M30 0 Q0 -20 -10 -40" ${ln(12, C.white)}/><path d="M30 90 Q20 20 40 -40 M34 20 Q60 -10 80 -30 M30 0 Q0 -20 -10 -40" fill="none" stroke="#111" stroke-width="2"/>${[[40, -60, 30], [80, -40, 22], [-10, -50, 22]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .6}" ${o(C.green, 3)}/>`).join("")}`),
  n_musket: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><path d="M-100 60 L100 -60" ${ln(10, C.brown)}/><path d="M-100 60 L-60 36 L-56 50 L-96 74 Z" ${o(C.brown, 4)}/><path d="M20 -12 L100 -60" ${ln(5, C.grey)}/><path d="M-60 -40 L-50 -80 L-30 -80 L-20 -40 Z" ${o(C.yellow, 3)}/><path d="M-50 -40 L-90 60 L20 60 Z" fill="${C.yellow}" opacity=".25"/>`,
  n_flowercrown: (o, ln, C) => `<ellipse cx="0" cy="20" rx="100" ry="40" fill="none" stroke="${C.green}" stroke-width="10"/>${[[-90, 10, C.red], [-60, -14, C.orange], [-20, -22, C.pink], [20, -22, C.red], [60, -14, C.yellow], [90, 10, C.orange], [-50, 52, C.pink], [50, 52, C.red], [0, 60, C.yellow]].map(([x, y, c]) => `${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + Math.cos(a * Math.PI / 180) * 10).toFixed(0)}" cy="${(y + Math.sin(a * Math.PI / 180) * 10).toFixed(0)}" r="9" ${o(c, 2.5)}/>`).join("")}<circle cx="${x}" cy="${y}" r="6" ${o(C.yellow, 2)}/>`).join("")}`,
  n_frame: (o, ln, C) => `<rect x="-100" y="-110" width="200" height="220" rx="6" ${o(C.gold)}/><rect x="-80" y="-90" width="160" height="180" ${o(C.brown, 4)}/><rect x="-66" y="-76" width="132" height="152" ${o(C.cream, 3)}/>${T(0, 26, 80, C.dark, "?")}${[[-100, -110], [100, -110], [-100, 110], [100, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" ${o(C.gold, 3)}/>`).join("")}`,
  n_tablet: (o, ln, C) => `<path d="M-80 100 L-80 -60 Q-80 -110 0 -110 Q80 -110 80 -60 L80 100 Z" ${o(C.grey)}/>${[-60, -30, 0, 30, 60].map((y) => `<path d="M-56 ${y} L56 ${y}" ${ln(3, C.dark)}/>`).join("")}${T(0, 90, 40, C.dark, "?")}<path d="M-110 106 L110 106" ${ln(6, C.brown)}/>`,
  n_heptagon: (o, ln, C) => `<circle r="96" ${o(C.grey)}/><circle r="80" ${ln(3)}/>${T(0, 26, 80, C.dark, "?")}${[[-100, -90], [100, -90]].map(([x, y]) => `<path d="${twinkle(x, y, 12)}" ${ln(4)}/>`).join("")}`,
  n_coin50: (o, ln, C) => `<circle r="100" ${o(C.grey)}/><circle r="84" ${ln(3)}/>${T(0, -30, 30, C.dark, "50c")}${T(0, 50, 70, C.dark, "?")}`,
  n_banknote: (o, ln, C) => `<g transform="rotate(-10)"><rect x="-120" y="-60" width="240" height="120" rx="8" ${o(C.blue)}/><rect x="-104" y="-44" width="208" height="88" rx="4" ${ln(3, C.white)}/><circle cx="-60" cy="0" r="30" ${o(C.sky, 3)}/>${T(-60, 12, 30, C.dark, "?")}${T(60, 14, 40, C.white, "$10")}<path d="M70 -44 L90 -44 L90 -20 L70 -20 Z" fill="${C.white}" opacity=".6"/></g>`,
  n_coin20: (o, ln, C) => `<circle r="100" ${o(C.grey)}/><circle r="84" ${ln(3)}/>${T(0, 30, 90, C.dark, "?")}<path d="M-60 60 Q0 80 60 60" ${ln(4, C.blue)}/>`,
  n_gosquare: (o, ln, C) => `<rect x="-100" y="-100" width="200" height="200" ${o(C.cream)}/>${T(0, 20, 90, C.red, "GO")}<path d="M60 70 L-60 70 M-40 50 L-60 70 L-40 90" ${ln(10, C.red)}/><path d="M-90 -86 L90 -86" ${ln(3)}/>${T(0, -56, 18, C.dark, "COLLECT ?")}`,
  n_grid: (o, ln, C) => `<path d="M-30 -100 L-30 100 M30 -100 L30 100 M-100 -30 L100 -30 M-100 30 L100 30" ${ln(8)}/>${[[-65, -65], [0, 0], [65, 65]].map(([x, y]) => `<path d="M${x - 20} ${y - 20} L${x + 20} ${y + 20} M${x + 20} ${y - 20} L${x - 20} ${y + 20}" ${ln(9, C.red)}/>`).join("")}${[[65, -65], [-65, 65]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" ${ln(9, C.blue)}/>`).join("")}`,
  n_flipboard: (o, ln, C) => `<path d="M-120 100 L-100 -40 L100 -40 L120 100 Z" ${o(C.red)}/>${[0, 1].map((r) => Array.from({ length: 5 }, (_, i) => `<rect x="${-94 + i * 38}" y="${-30 + r * 64}" width="30" height="50" rx="3" ${o(i % 2 === r ? C.white : C.yellow, 3)}/>${i % 2 === r ? `<circle cx="${-79 + i * 38}" cy="${-10 + r * 64}" r="8" ${o(C.cream, 2)}/>` : ""}`).join("")).join("")}${T(0, -60, 40, C.dark, "?")}`,
  n_blocktower: (o, ln, C) => `<path d="M-120 106 L120 106" ${ln(6, C.grey)}/>${Array.from({ length: 9 }, (_, i) => `<rect x="-45" y="${86 - i * 22}" width="90" height="20" rx="2" ${o(C.cream, 3)}/>${i % 2 ? "" : `<path d="M-15 ${86 - i * 22} L-15 ${106 - i * 22} M15 ${86 - i * 22} L15 ${106 - i * 22}" ${ln(2)}/>`}`).join("")}<rect x="40" y="20" width="70" height="20" rx="2" transform="rotate(10 75 30)" ${o(C.yellow, 3)}/>`,
  n_campfire: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><path d="M-70 70 L70 40 M-70 40 L70 70" ${ln(14, C.brown)}/><path d="M0 50 Q-50 0 -20 -60 Q-6 -20 0 -80 Q20 -30 30 -50 Q50 10 0 50 Z" ${o(C.orange)}/><path d="M0 44 Q-16 10 0 -30 Q14 10 0 44 Z" ${o(C.yellow, 3)}/>${[[-60, -60], [50, -80], [70, -30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${C.yellow}"/>`).join("")}`,
  n_cheesecube: (o, ln, C) => `<ellipse cx="0" cy="60" rx="110" ry="30" ${o(C.white)}/><ellipse cx="0" cy="54" rx="90" ry="20" ${o(C.yellow, 3)}/>${[[-40, 30], [0, 20], [40, 30], [-20, 0], [20, 0]].map(([x, y]) => `<path d="M${x - 18} ${y} L${x - 8} ${y - 14} L${x + 22} ${y - 14} L${x + 22} ${y + 16} L${x + 12} ${y + 26} L${x - 18} ${y + 26} Z" ${o(C.white, 3)}/>`).join("")}${[[-70, 20], [70, 26], [60, -10]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="14" ${o(C.dark, 3)}/>`).join("")}`,
  n_coffeecup: (o, ln, C) => `<ellipse cx="0" cy="80" rx="100" ry="20" ${o(C.white)}/><path d="M-70 -20 L70 -20 Q66 70 0 72 Q-66 70 -70 -20 Z" ${o(C.white)}/><path d="M70 -6 Q110 -6 106 24 Q100 50 60 44" ${ln(8)}/><ellipse cx="0" cy="-20" rx="70" ry="14" ${o(C.brown, 4)}/>${[-20, 20].map((x) => `<path d="M${x} -40 q-10 -14 0 -28 q10 -14 0 -28" ${ln(4, C.grey)}/>`).join("")}`,
  n_raisinbox: (o, ln, C) => `<path d="M-60 -80 L60 -80 L60 100 L-60 100 Z" ${o(C.red)}/><path d="M-60 -80 L-40 -110 L80 -110 L60 -80 Z" ${o(C.red, 4)}/><path d="M60 -80 L80 -110 L80 70 L60 100 Z" ${o(C.red, 4)}/><circle cx="0" cy="10" r="40" ${o(C.yellow, 4)}/>${T(0, 26, 44, C.dark, "?")}${[[-100, 80], [100, 90], [-90, 40]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="8" ${o(C.purple, 3)}/>`).join("")}`,
  n_marzipan: (o, ln, C) => `<ellipse cx="0" cy="70" rx="120" ry="24" ${o(C.white)}/><circle cx="-60" cy="30" r="30" ${o(C.orange)}/><path d="M-64 0 L-60 -10" ${ln(4, C.green)}/><path d="M0 50 Q-20 0 10 -10 Q40 0 30 50 Z" ${o(C.yellow)}/><circle cx="60" cy="30" r="28" ${o(C.red)}/>${leaf(o, C, 60, 2, -60, 1)}${[[-70, 20], [-52, 36], [64, 30], [52, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#111"/>`).join("")}`,
  n_spreadjar: (o, ln, C) => `<rect x="-60" y="-60" width="120" height="160" rx="16" ${o(C.white)}/><rect x="-56" y="-30" width="112" height="126" rx="12" fill="${C.brown}"/><rect x="-66" y="-90" width="132" height="34" rx="8" ${o(C.white)}/><rect x="-50" y="0" width="100" height="60" rx="8" ${o(C.white, 3)}/>${T(0, 44, 40, C.red, "?")}<path d="M70 20 L120 -40" ${ln(8, C.grey)}/>`,
  n_macadamia: (o, ln, C) => `${[[-50, 10, 44], [50, 30, 40]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${o(C.brown)}/><path d="M${x - r * .5} ${y - r * .6} Q${x - r * .2} ${y - r * .8} ${x} ${y - r * .7}" ${ln(4, C.cream)}/>`).join("")}<path d="M30 -60 L-20 -60 L-10 -40 Z" ${o(C.cream, 3)}/><circle cx="20" cy="-80" r="26" ${o(C.cream)}/><path d="M60 -100 L100 -60 L90 -50 L50 -90 Z" ${o(C.grey, 4)}/>`,
  n_spicespoon: (o, ln, C) => `<g transform="rotate(-20)"><ellipse cx="-30" cy="0" rx="60" ry="36" ${o(C.brown)}/><ellipse cx="-30" cy="-4" rx="46" ry="24" ${o(C.yellow, 3)}/><rect x="26" y="-10" width="100" height="20" rx="8" ${o(C.brown)}/></g>${[[-70, 60], [-40, 76], [-10, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${C.yellow}"/>`).join("")}`,
  n_apple: (o, ln, C) => `<path d="M0 -50 Q-50 -80 -80 -40 Q-110 20 -60 80 Q-30 110 0 90 Q30 110 60 80 Q110 20 80 -40 Q50 -80 0 -50 Z" ${o(C.red)}/><path d="M0 -50 Q4 -80 20 -100" ${ln(6, C.brown)}/>${leaf(o, C, 6, -76, -40, 2)}<path d="M-50 -30 Q-60 0 -54 20" ${ln(6, C.white)}/>`,
  n_agave: (o, ln, C) => `<path d="M-130 100 Q0 80 130 100" ${ln(6, C.brown)}/>${[-70, -40, -15, 0, 15, 40, 70].map((a) => `<path d="M0 90 Q${a * .4} 0 ${(Math.sin(a * Math.PI / 180) * 120).toFixed(0)} ${(90 - Math.cos(a * Math.PI / 180) * 160).toFixed(0)} Q${a * .6 + 10} 20 14 90 Z" ${o(C.teal, 4)}/>`).join("")}`,
  n_juniper: (o, ln, C) => `<path d="M-100 100 Q-20 0 80 -100" ${ln(5, C.brown)}/>${Array.from({ length: 8 }, (_, i) => `<path d="M${-80 + i * 22} ${80 - i * 22} l-20 -6 M${-80 + i * 22} ${80 - i * 22} l6 -20" ${ln(3, C.green)}/>`).join("")}${[[-40, 20], [-10, 0], [20, -30], [30, 20], [0, 40], [60, -50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" ${o(C.purple, 4)}/><circle cx="${x - 5}" cy="${y - 5}" r="4" fill="${C.sky}"/>`).join("")}`,
  n_backyard: (o, ln, C) => oval("backyard", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-140 40 Q0 20 140 40 L140 120 L-140 120 Z" ${o(C.green)}/><path d="M-140 0 L140 0" ${ln(6, C.brown)}/>${[-120, -80, -40, 0, 40, 80, 120].map((x) => `<path d="M${x} -40 L${x} 30" ${ln(8, C.brown)}/>`).join("")}${T(0, -40, 70, C.dark, "?")}`),
  n_speech: (o, ln, C) => `<path d="M-110 -80 Q-110 -110 -80 -110 L80 -110 Q110 -110 110 -80 L110 20 Q110 50 80 50 L-20 50 L-60 100 L-50 50 L-80 50 Q-110 50 -110 20 Z" ${o(C.white)}/>${T(0, -12, 54, C.dark, "arvo?")}`,
  n_beachday: (o, ln, C) => oval("beachday", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/>${sea(o, ln, C, -10)}<path d="M-140 40 Q0 20 140 40 L140 120 L-140 120 Z" ${o(C.yellow)}/><rect x="-60" y="40" width="80" height="50" rx="8" ${o(C.blue)}/><rect x="-66" y="30" width="92" height="16" rx="6" ${o(C.white, 4)}/>${T(-20, 78, 30, C.white, "?")}<path d="M60 90 L60 -20" ${ln(5)}/><path d="M10 -20 Q60 -70 110 -20 Z" ${o(C.red)}/>`),
  n_envelope: (o, ln, C) => `<rect x="-110" y="-70" width="220" height="140" rx="6" ${o(C.cream)}/><path d="M-110 -70 L0 20 L110 -70" ${ln(5)}/><path d="M-110 70 L-30 0 M110 70 L30 0" ${ln(3)}/><circle cx="0" cy="20" r="22" ${o(C.red)}/>${T(0, 30, 24, C.gold, "?")}`,
  n_pointer: (o, ln, C) => `<path d="M-100 20 L-20 20 L80 20 Q100 20 100 0 Q100 -20 80 -20 L-10 -20 Q-10 -50 -30 -60 Q-50 -40 -60 -20 L-100 -20 Z" ${o(C.cream)}/>${[0, 24, 48].map((y) => `<path d="M-60 ${20 + y * .5} L10 ${20 + y * .5} Q24 ${28 + y * .5} 10 ${36 + y * .5}" ${o(C.cream, 3)}/>`).join("")}<rect x="-130" y="-30" width="34" height="66" rx="4" ${o(C.blue)}/><path d="M110 -60 L110 -10 M110 10 L110 60" ${ln(4, C.gold)}/>`,
  n_lifebuoy: (o, ln, C) => `${sea(o, ln, C, 40)}<circle cx="0" cy="0" r="80" ${o(C.white)}/><circle cx="0" cy="0" r="40" ${o(C.blue)}/>${[45, 135, 225, 315].map((a) => `<path d="M${(Math.cos(a * Math.PI / 180) * 42).toFixed(0)} ${(Math.sin(a * Math.PI / 180) * 42).toFixed(0)} L${(Math.cos(a * Math.PI / 180) * 78).toFixed(0)} ${(Math.sin(a * Math.PI / 180) * 78).toFixed(0)}" stroke="${C.red}" stroke-width="40"/>`).join("")}<circle r="80" ${ln(5)}/><circle r="40" ${ln(5)}/>`,
  n_traffic: (o, ln, C) => `<path d="M0 110 L0 80" ${ln(10, C.grey)}/><rect x="-44" y="-110" width="88" height="190" rx="14" ${o(C.dark)}/>${[-70, -15, 40].map((y) => `<circle cx="0" cy="${y}" r="22" ${o(C.grey, 4)}/>`).join("")}${T(80, -50, 50, C.dark, "?")}`,
  n_keyhash: (o, ln, C) => `<rect x="-80" y="-80" width="160" height="150" rx="20" ${o(C.dark)}/><rect x="-66" y="-80" width="132" height="130" rx="16" ${o(C.grey)}/>${T(0, 10, 90, C.dark, "#")}<path d="M-100 100 L100 100" ${ln(5, C.grey)}/>`,
  n_keyamp: (o, ln, C) => `<rect x="-80" y="-80" width="160" height="150" rx="20" ${o(C.dark)}/><rect x="-66" y="-80" width="132" height="130" rx="16" ${o(C.grey)}/>${T(0, 10, 90, C.dark, "&amp;")}<path d="M-100 100 L100 100" ${ln(5, C.grey)}/>`,
  n_bee: (o, ln, C) => `${[-1, 1].map((s) => `<ellipse cx="${s * 30}" cy="-40" rx="30" ry="40" transform="rotate(${s * 30} ${s * 30} -40)" fill="${C.white}" stroke="#111" stroke-width="4" opacity=".9"/>`).join("")}<ellipse cx="0" cy="20" rx="70" ry="46" ${o(C.yellow)}/>${[-20, 10, 40].map((x) => `<path d="M${x} -24 Q${x + 10} 20 ${x} 64" ${ln(12)}/>`).join("")}<circle cx="-62" cy="10" r="24" ${o(C.dark)}/><path d="M70 20 L90 24 L70 30" ${o(C.dark, 3)}/>${[[90, -60], [110, -80]].map(([x, y]) => `<path d="M${x} ${y} q8 -8 16 0" ${ln(3)}/>`).join("")}`,
  n_boxingbox: (o, ln, C) => `<rect x="-80" y="-20" width="160" height="120" ${o(C.red)}/><rect x="-90" y="-50" width="180" height="34" ${o(C.red)}/><path d="M-14 -50 L-14 100 M14 -50 L14 100" ${ln(18, C.gold)}/><path d="M-14 -50 L-14 100 M14 -50 L14 100" fill="none"/><path d="M0 -50 Q-60 -110 -50 -70 Q-40 -50 0 -50 Q40 -50 50 -70 Q60 -110 0 -50 Z" ${o(C.gold)}/>`,
  n_pancake: (o, ln, C) => `<ellipse cx="0" cy="80" rx="110" ry="20" ${o(C.white)}/>${[60, 40, 20, 0].map((y) => `<ellipse cx="0" cy="${y}" rx="80" ry="20" ${o(C.orange, 4)}/>`).join("")}<path d="M-30 -20 Q0 -30 30 -20 Q20 20 0 10 Q-14 40 -20 0 Z" ${o(C.brown, 3)}/><rect x="-20" y="-40" width="40" height="22" rx="4" ${o(C.yellow, 3)}/>`,
  n_lantern: (o, ln, C) => `<path d="M0 -120 L0 -96" ${ln(4)}/><rect x="-30" y="-100" width="60" height="16" rx="4" ${o(C.gold)}/><ellipse cx="0" cy="0" rx="80" ry="86" ${o(C.red)}/>${[-50, -20, 20, 50].map((x) => `<path d="M${x} -82 Q${x * 1.4} 0 ${x} 82" ${ln(3)}/>`).join("")}<rect x="-30" y="84" width="60" height="16" rx="4" ${o(C.gold)}/>${[-16, 0, 16].map((x) => `<path d="M${x} 100 L${x} 124" ${ln(3, C.gold)}/>`).join("")}`,
  n_ringbox: (o, ln, C) => `<path d="M-90 -10 L-90 -60 Q-90 -100 0 -100 Q90 -100 90 -60 L90 -10 Z" ${o(C.dark)}/><path d="M-90 -10 L-90 70 Q-90 90 -70 90 L70 90 Q90 90 90 70 L90 -10 Z" ${o(C.dark)}/><path d="M-70 -10 L70 -10 L70 30 L-70 30 Z" ${o(C.white, 3)}/><ellipse cx="0" cy="10" rx="30" ry="20" fill="none" stroke="${C.gold}" stroke-width="8"/><path d="M-16 -16 L-10 -34 L10 -34 L16 -16 L0 0 Z" ${o(C.white, 3)}/>${T(0, -20, 20, C.dark, "?")}`,
  n_mineshaft: (o, ln, C) => oval("mineshaft", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-140 40 Q0 20 140 40 L140 120 L-140 120 Z" ${o(C.orange)}/>${[[-90, 40, 40], [80, 40, 50]].map(([x, y, r]) => `<path d="M${x - r} ${y} Q${x} ${y - r * 1.4} ${x + r} ${y} Z" ${o(C.cream, 4)}/>`).join("")}<path d="M-30 40 L-10 -40 L10 -40 L30 40" ${ln(6, C.brown)}/><path d="M-20 -30 L20 -30" ${ln(6, C.brown)}/><circle cx="0" cy="-40" r="14" ${o(C.grey, 3)}/><path d="M0 -26 L0 60" ${ln(2)}/><ellipse cx="0" cy="66" rx="20" ry="8" fill="#111"/>`),
  n_bignum: (o, ln, C) => `<rect x="-120" y="-60" width="240" height="90" rx="10" ${o(C.cream)}/>${T(-40, 4, 60, C.dark, "10")}${T(30, -20, 40, C.red, "?")}<circle cx="60" cy="60" r="40" ${o(C.sky)}/><path d="M88 88 L120 120" ${ln(14)}/>`,
  n_wallclock: (o, ln, C) => `<circle r="100" ${o(C.white)}/>${Array.from({ length: 60 }, (_, i) => `<path d="M${(Math.sin(i * Math.PI / 30) * (i % 5 ? 84 : 76)).toFixed(0)} ${(-Math.cos(i * Math.PI / 30) * (i % 5 ? 84 : 76)).toFixed(0)} L${(Math.sin(i * Math.PI / 30) * 90).toFixed(0)} ${(-Math.cos(i * Math.PI / 30) * 90).toFixed(0)}" ${ln(i % 5 ? 2 : 4)}/>`).join("")}<path d="M0 0 L0 -60 M0 0 L40 0" ${ln(6)}/><path d="M0 10 L-20 70" ${ln(3, C.red)}/><circle r="6" fill="#111"/>`,
  n_parcel: (o, ln, C) => `<path d="M-90 -30 L0 -70 L90 -30 L0 10 Z" ${o(C.orange)}/><path d="M-90 -30 L-90 70 L0 110 L0 10 Z" ${o(C.brown)}/><path d="M90 -30 L90 70 L0 110 L0 10 Z" ${o(C.orange)}/><path d="M-45 -50 L45 -10 L45 90" ${ln(8, C.cream)}/><path d="M-40 70 Q0 90 40 80" ${ln(4, C.dark)}/>`,
  n_thumbsup: (o, ln, C) => `<rect x="-100" y="-10" width="40" height="110" rx="6" ${o(C.blue)}/><path d="M-60 0 L-30 -10 L0 -80 Q10 -100 24 -90 Q34 -80 26 -40 L80 -40 Q100 -40 96 -20 Q92 -6 80 -4 Q96 2 90 20 Q86 34 74 36 Q88 44 80 60 Q74 72 62 72 Q72 84 62 96 Q54 104 40 104 L-60 100 Z" ${o(C.cream)}/>`,
  n_searchbar: (o, ln, C) => `<rect x="-120" y="-30" width="240" height="60" rx="30" ${o(C.white)}/><circle cx="-86" cy="0" r="12" ${ln(4)}/><path d="M-78 8 L-70 16" ${ln(4)}/>${T(0, 12, 34, C.dark, "?")}${[[-60, -80, C.blue], [-20, -80, C.red], [20, -80, C.yellow], [60, -80, C.green]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="14" ${o(c, 3)}/>`).join("")}`,
  n_palette: (o, ln, C) => `<path d="M0 -90 Q100 -90 110 0 Q116 80 40 84 Q10 86 10 60 Q10 30 -20 40 Q-60 56 -90 30 Q-120 -10 -80 -60 Q-50 -90 0 -90 Z" ${o(C.cream)}/><circle cx="-40" cy="10" r="14" fill="${C.dark}"/>${[[-60, -40, C.red], [-10, -60, C.yellow], [40, -50, C.green], [70, 0, C.blue], [60, 50, C.purple]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="16" ${o(c, 3)}/>`).join("")}`,
  n_hammock: (o, ln, C) => `<path d="M-130 110 Q0 90 130 110" ${ln(6, C.green)}/>${[-100, 100].map((x) => `<path d="M${x} 110 L${x} -60" ${ln(12, C.brown)}/>${leaf(o, C, x, -70, x > 0 ? -60 : 240, 3)}`).join("")}<path d="M-100 -20 Q0 70 100 -20" ${ln(14)}/><path d="M-100 -20 Q0 70 100 -20" ${ln(8, C.orange)}/><circle cx="-50" cy="0" r="14" ${o(C.cream, 3)}/>${T(40, -60, 30, C.dark, "z z z")}`,
  n_sausage: (o, ln, C) => `<path d="M-100 60 L100 60 Q110 80 90 90 L-90 90 Q-110 80 -100 60 Z" ${o(C.grey)}/><g transform="rotate(-10)"><rect x="-90" y="-10" width="180" height="40" rx="20" ${o(C.brown)}/><path d="M-60 0 L-40 20 M-20 0 L0 20 M20 0 L40 20" ${ln(3)}/></g><path d="M-80 -20 Q0 -40 80 -30" ${ln(6, C.red)}/>${T(0, -60, 50, C.dark, "?")}`,
  n_ballot2: (o, ln, C) => `<path d="M-90 -20 L90 -20 L90 100 L-90 100 Z" ${o(C.white)}/><path d="M-90 -20 L-60 -50 L120 -50 L90 -20 Z" ${o(C.cream)}/><path d="M90 -20 L120 -50 L120 70 L90 100 Z" ${o(C.cream)}/><rect x="-10" y="-46" width="70" height="10" fill="#111"/><g transform="rotate(10)"><rect x="-10" y="-120" width="70" height="90" ${o(C.white, 4)}/><path d="M0 -100 L20 -80 L50 -110" ${ln(5, C.green)}/></g>${T(0, 60, 40, C.dark, "?")}`,
  n_flagsun: (o, ln, C) => `<path d="M-70 110 L-70 -110" ${ln(8, C.grey)}/><path d="M-66 -104 Q0 -120 60 -100 Q110 -86 120 -100 L120 -10 Q110 4 60 -10 Q0 -30 -66 -14 Z" ${o(C.white)}/>${T(30, -40, 50, C.dark, "?")}<path d="M-110 110 L-30 110" ${ln(8, C.grey)}/>`,
  /* ---------- history, second 500 ---------- */
  n_stele: (o, ln, C) => `<path d="M-60 110 L-60 -70 Q-60 -110 0 -110 Q60 -110 60 -70 L60 110 Z" ${o(C.dark)}/><path d="M-44 -50 Q0 -100 44 -50 Z" ${o(C.grey, 3)}/>${Array.from({ length: 8 }, (_, i) => `<path d="M-44 ${-30 + i * 17} L44 ${-30 + i * 17}" stroke="${C.grey}" stroke-width="3" stroke-dasharray="4 3"/>`).join("")}<path d="M-120 110 L120 110" ${ln(6, C.brown)}/>`,
  n_claytablet: (o, ln, C) => `<g transform="rotate(-8)"><rect x="-80" y="-100" width="160" height="200" rx="16" ${o(C.orange)}/>${Array.from({ length: 7 }, (_, r) => Array.from({ length: 6 }, (_, i) => `<path d="M${-60 + i * 22 + (r % 2) * 6} ${-76 + r * 26} l8 6 l-8 6 M${-58 + i * 22 + (r % 2) * 6} ${-70 + r * 26} l10 0" ${ln(2.5, C.brown)}/>`).join("")).join("")}</g><path d="M90 60 L130 -40" ${ln(6, C.cream)}/>`,
  n_persgate: (o, ln, C) => `<path d="M-130 110 L130 110" ${ln(6, C.brown)}/>${[-80, 80].map((x) => `<rect x="${x - 30}" y="-80" width="60" height="190" ${o(C.cream)}/><path d="M${x - 24} -40 L${x + 24} -40 M${x - 24} 0 L${x + 24} 0" ${ln(3, C.brown)}/>`).join("")}<rect x="-110" y="-110" width="220" height="34" ${o(C.cream)}/><circle cx="0" cy="-93" r="12" ${o(C.gold, 3)}/><path d="M-40 -93 Q-20 -104 -12 -93 M40 -93 Q20 -104 12 -93" ${ln(5, C.gold)}/>${T(0, 40, 60, C.dark, "?")}`,
  n_olivewreath: (o, ln, C) => `${[-1, 1].map((s) => `<path d="M${s * 6} 80 Q${s * 100} 30 ${s * 60} -80" ${ln(5, C.brown)}/>${Array.from({ length: 7 }, (_, i) => { const t = i / 6, x = s * (6 + 84 * Math.sin(t * 2.6)), y = 80 - t * 160; return leaf(o, C, x.toFixed(0), y.toFixed(0), s > 0 ? -50 - t * 60 : 230 + t * 60, 1.2); }).join("")}${[0.3, 0.7].map((t) => `<ellipse cx="${(s * (6 + 84 * Math.sin(t * 2.6)) * .8).toFixed(0)}" cy="${(80 - t * 160).toFixed(0)}" rx="7" ry="10" ${o(C.dark, 2)}/>`).join("")}`).join("")}`,
  n_goblet: (o, ln, C) => `<path d="M-60 -90 L60 -90 Q60 0 0 10 Q-60 0 -60 -90 Z" ${o(C.grey)}/><ellipse cx="0" cy="-90" rx="60" ry="12" ${o(C.green, 4)}/><path d="M-6 10 L6 10 L10 80 L-10 80 Z" ${o(C.grey, 4)}/><ellipse cx="0" cy="86" rx="50" ry="14" ${o(C.grey)}/>${leaf(o, C, 70, -40, -30, 2)}${leaf(o, C, -70, 30, 210, 2)}`,
  n_bathtub: (o, ln, C) => `<path d="M-120 -10 L120 -10 Q120 70 70 80 L-70 80 Q-120 70 -120 -10 Z" ${o(C.white)}/><path d="M-80 80 L-90 106 M80 80 L90 106" ${ln(8)}/>${[[-60, -26], [-20, -34], [20, -24], [60, -32], [-90, -40], [90, -44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" ${o(C.sky, 3)}/>`).join("")}<path d="M100 -10 L100 -90 L70 -90" ${ln(6, C.grey)}/>${[[0, -80], [40, -100]].map(([x, y]) => `<path d="${twinkle(x, y, 12)}" ${ln(4, C.gold)}/>`).join("")}`,
  n_chainsnap: (o, ln, C) => `${[[-100, 10], [-60, 0], [-20, -10]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="22" ry="14" transform="rotate(${i % 2 ? 0 : -10} ${x} ${y})" fill="none" stroke="#111" stroke-width="12"/><ellipse cx="${x}" cy="${y}" rx="22" ry="14" transform="rotate(${i % 2 ? 0 : -10} ${x} ${y})" fill="none" stroke="${C.grey}" stroke-width="6"/>`).join("")}${[[30, 20], [70, 30], [104, 40]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="22" ry="14" fill="none" stroke="#111" stroke-width="12"/><ellipse cx="${x}" cy="${y}" rx="22" ry="14" fill="none" stroke="${C.grey}" stroke-width="6"/>`).join("")}${[[6, -40], [10, 60], [-6, 10]].map(([x, y]) => `<path d="${twinkle(x, y, 12)}" ${ln(4, C.gold)}/>`).join("")}`,
  n_lyre: (o, ln, C) => `<path d="M-50 90 Q-90 0 -60 -60 Q-50 -100 -80 -110 M50 90 Q90 0 60 -60 Q50 -100 80 -110" ${ln(14)}/><path d="M-50 90 Q-90 0 -60 -60 Q-50 -100 -80 -110 M50 90 Q90 0 60 -60 Q50 -100 80 -110" ${ln(8, C.gold)}/><rect x="-66" y="-60" width="132" height="14" rx="4" ${o(C.brown, 3)}/><rect x="-56" y="80" width="112" height="24" rx="6" ${o(C.brown)}/>${[-36, -18, 0, 18, 36].map((x) => `<path d="M${x} -46 L${x} 80" ${ln(2)}/>`).join("")}`,
  n_ironcrown: (o, ln, C) => `<path d="M-80 50 L-80 -30 L-40 0 L0 -60 L40 0 L80 -30 L80 50 Z" ${o(C.gold)}/><rect x="-86" y="40" width="172" height="34" rx="4" ${o(C.gold)}/>${[-60, -20, 20, 60].map((x, i) => `<rect x="${x - 10}" y="47" width="20" height="20" rx="3" ${o([C.red, C.blue, C.green, C.red][i], 3)}/>`).join("")}<path d="M0 -60 L0 -100 M-16 -84 L16 -84" ${ln(8, C.gold)}/><path d="M0 -60 L0 -100 M-16 -84 L16 -84" ${ln(2)}/>`,
  n_scimitar: (o, ln, C) => `<g transform="rotate(-30)"><path d="M-10 60 L-10 -40 Q-10 -110 60 -140 Q20 -90 14 -40 L14 60 Z" ${o(C.grey)}/><rect x="-40" y="56" width="80" height="14" rx="6" ${o(C.gold)}/><rect x="-8" y="70" width="16" height="50" ${o(C.brown, 4)}/><circle cx="0" cy="126" r="10" ${o(C.gold, 3)}/></g><path d="M60 -80 a24 24 0 1 0 20 36 a18 18 0 1 1 -20 -36 Z" ${o(C.gold, 3)}/>`,
  n_lionshield: (o, ln, C) => `<path d="M-80 -90 L80 -90 L80 0 Q80 80 0 106 Q-80 80 -80 0 Z" ${o(C.red)}/>${[-50, 0, 50].map((y) => `<g transform="translate(0 ${y})"><path d="M-40 6 L30 6 L44 -6 L40 -14 L30 -6 L-30 -6 L-44 -16 Z" ${o(C.gold, 3)}/><circle cx="40" cy="-12" r="8" ${o(C.gold, 3)}/></g>`).join("")}`,
  n_citywall: (o, ln, C) => `<path d="M-130 110 L130 110" ${ln(6, C.brown)}/><rect x="-120" y="-10" width="240" height="120" ${o(C.cream)}/>${Array.from({ length: 8 }, (_, i) => `<rect x="${-120 + i * 32}" y="-26" width="18" height="18" ${o(C.cream, 3)}/>`).join("")}${[-80, 80].map((x) => `<rect x="${x - 24}" y="-70" width="48" height="180" ${o(C.cream)}/><path d="M${x - 30} -70 L${x} -110 L${x + 30} -70 Z" ${o(C.red)}/>`).join("")}<path d="M-20 110 L-20 50 Q0 30 20 50 L20 110 Z" ${o(C.brown)}/>${[-60, 0, 60].map((x) => `<path d="M${x} 20 l0 20" ${ln(4)}/>`).join("")}`,
  n_pagoda: (o, ln, C) => `<path d="M-130 110 L130 110" ${ln(6, C.grey)}/><rect x="-90" y="20" width="180" height="90" ${o(C.red)}/>${[-60, -20, 20, 60].map((x) => `<rect x="${x - 8}" y="20" width="16" height="90" ${o(C.red, 3)}/>`).join("")}<path d="M-130 30 Q-100 0 -90 -10 L90 -10 Q100 0 130 30 Q0 10 -130 30 Z" ${o(C.yellow)}/><rect x="-60" y="-50" width="120" height="40" ${o(C.red)}/><path d="M-100 -40 Q-80 -66 -70 -76 L70 -76 Q80 -66 100 -40 Q0 -56 -100 -40 Z" ${o(C.yellow)}/>`,
  n_blossom: (o, ln, C) => `<circle r="110" ${o(C.sky)}/><path d="M-110 60 Q-40 40 0 -10 Q40 -50 100 -40" ${ln(10, C.brown)}/><path d="M-20 20 Q-10 60 20 80" ${ln(6, C.brown)}/>${[[-60, 30], [-20, -10], [30, -40], [70, -50], [10, 60], [-90, 70], [40, -10]].map(([x, y]) => `${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + Math.cos(a * Math.PI / 180) * 9).toFixed(0)}" cy="${(y + Math.sin(a * Math.PI / 180) * 9).toFixed(0)}" r="8" ${o(C.pink, 2)}/>`).join("")}<circle cx="${x}" cy="${y}" r="4" fill="${C.red}"/>`).join("")}`,
  n_dome: (o, ln, C) => `<path d="M-130 110 L130 110" ${ln(6, C.blue)}/><rect x="-90" y="20" width="180" height="90" ${o(C.white)}/><path d="M-26 110 L-26 50 Q0 20 26 50 L26 110 Z" ${o(C.cream, 3)}/><path d="M-60 20 Q-70 -60 0 -80 Q70 -60 60 20 Z" ${o(C.white)}/><path d="M0 -80 L0 -110" ${ln(4, C.gold)}/>${[-110, 110].map((x) => `<rect x="${x - 8}" y="-60" width="16" height="170" ${o(C.white, 3)}/><path d="M${x - 10} -60 Q${x} -80 ${x + 10} -60" ${o(C.white, 3)}/>`).join("")}`,
  n_galleon: (o, ln, C) => `${sea(o, ln, C, 60)}<path d="M-100 40 L100 40 L80 74 L-84 74 Z" ${o(C.brown)}/><path d="M60 40 L60 10 L110 10 L100 40" ${o(C.brown, 4)}/><path d="M-100 40 L-100 20 L-70 20 L-70 40" ${o(C.brown, 4)}/>${[-40, 20].map((x, i) => `<path d="M${x} 40 L${x} -100" ${ln(5)}/><path d="M${x - 40} -86 Q${x} -96 ${x + 40} -86 L${x + 36} -40 Q${x} -50 ${x - 36} -40 Z" ${o(C.cream, 4)}/><path d="M${x - 34} -30 Q${x} -40 ${x + 34} -30 L${x + 30} 16 Q${x} 6 ${x - 30} 16 Z" ${o(C.cream, 4)}/><path d="M${x - 10} -64 L${x + 10} -64 M${x} -74 L${x} -54" ${ln(5, C.red)}/>`).join("")}`,
  n_goldroom: (o, ln, C) => `<path d="M-110 110 L-110 -60 L110 -60 L110 110 Z" ${o(C.cream)}/><path d="M-110 -10 L110 -10" stroke="${C.red}" stroke-width="5" stroke-dasharray="14 8"/>${[[-70, 80], [-20, 84], [30, 80], [80, 84], [-50, 40], [0, 44], [50, 40], [-26, 8], [26, 8]].map(([x, y]) => `<path d="M${x - 26} ${y + 16} L${x - 18} ${y - 10} L${x + 18} ${y - 10} L${x + 26} ${y + 16} Z" ${o(C.gold, 3)}/>`).join("")}<path d="M-110 -60 L0 -110 L110 -60" ${ln(6, C.brown)}/>`,
  n_galscope: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><g transform="rotate(-30)"><rect x="-90" y="-14" width="160" height="28" rx="6" ${o(C.brown)}/><rect x="70" y="-18" width="20" height="36" ${o(C.gold, 3)}/>${[-40, 0, 40].map((x) => `<rect x="${x - 4}" y="-16" width="8" height="32" fill="${C.gold}"/>`).join("")}</g><path d="M-20 60 L-50 110 M-20 60 L10 110 M-20 60 L-20 110" ${ln(5, C.grey)}/>${[[70, -70, 20], [20, -86, 5], [100, -40, 5], [50, -100, 5], [94, -86, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${o(r > 10 ? C.orange : C.cream, 2)}/>`).join("")}`,
  n_crownfall: (o, ln, C) => `<path d="M-130 100 L130 100" ${ln(6, C.brown)}/><g transform="translate(10 40) rotate(30)"><path d="M-60 30 L-70 -40 L-30 -10 L0 -60 L30 -10 L70 -40 L60 30 Z" ${o(C.gold)}/><rect x="-64" y="26" width="128" height="22" rx="4" ${o(C.gold)}/>${[-30, 0, 30].map((x, i) => `<circle cx="${x}" cy="37" r="7" ${o([C.red, C.blue, C.red][i], 2)}/>`).join("")}</g>${[[-80, -40], [-60, -80], [90, -60]].map(([x, y]) => `<path d="M${x} ${y} q10 6 0 14" ${ln(4)}/>`).join("")}`,
  n_sunface: (o, ln, C) => `${Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return `<path d="M${(Math.cos(a) * 64).toFixed(0)} ${(Math.sin(a) * 64).toFixed(0)} L${(Math.cos(a + .1) * 108).toFixed(0)} ${(Math.sin(a + .1) * 108).toFixed(0)} L${(Math.cos(a + .2) * 64).toFixed(0)} ${(Math.sin(a + .2) * 64).toFixed(0)}" ${o(C.gold, 3)}/>`; }).join("")}<circle r="64" ${o(C.gold)}/>${[-22, 22].map((x) => `<path d="M${x - 12} -10 Q${x} -20 ${x + 12} -10" ${ln(4)}/>`).join("")}<path d="M0 -6 L-6 14 L4 14" ${ln(3)}/><path d="M-20 30 Q0 42 20 30" ${ln(4)}/>`,
  n_doubleeagle: (o, ln, C) => `${[-1, 1].map((s) => `<path d="M0 0 Q${s * 40} -60 ${s * 110} -50 Q${s * 90} -30 ${s * 96} -16 Q${s * 70} -16 ${s * 76} 0 Q${s * 50} 0 ${s * 40} 14 L0 40 Z" ${o(C.gold)}/><path d="M${s * 6} -20 Q${s * 30} -60 ${s * 40} -80 Q${s * 50} -76 ${s * 46} -64 L${s * 54} -60 L${s * 40} -56 Q${s * 30} -40 ${s * 14} -14" ${o(C.gold, 4)}/>`).join("")}<path d="M-20 40 L20 40 L10 90 L-10 90 Z" ${o(C.gold)}/><path d="M-30 -96 L-20 -116 L-10 -96 Z M10 -96 L20 -116 L30 -96 Z" ${o(C.red, 3)}/><rect x="-14" y="0" width="28" height="34" rx="4" ${o(C.red, 3)}/>`,
  n_libertybell: (o, ln, C) => `<rect x="-90" y="-110" width="180" height="20" rx="6" ${o(C.brown)}/><path d="M-10 -90 L10 -90 L10 -70 L-10 -70 Z" ${o(C.dark, 3)}/><path d="M-50 -70 Q-60 20 -90 70 L90 70 Q60 20 50 -70 Q0 -84 -50 -70 Z" ${o(C.brown)}/><path d="M-90 70 Q0 90 90 70" ${ln(5)}/><path d="M-80 50 L80 50" ${ln(3, C.cream)}/><path d="M10 -40 L0 0 L14 30 L4 60" ${ln(4)}/><circle cx="0" cy="84" r="10" ${o(C.dark, 3)}/>`,
  n_crownsplit: (o, ln, C) => `<g transform="translate(-14 0) rotate(-8)"><path d="M-70 40 L-80 -40 L-40 -10 L-10 -60 L4 -20 L-10 10 L0 40 Z" ${o(C.gold)}/></g><g transform="translate(14 0) rotate(8)"><path d="M70 40 L80 -40 L40 -10 L10 -60 L4 -20 L16 10 L4 40 Z" ${o(C.gold)}/></g><path d="M-120 90 Q0 70 120 90" ${ln(6, C.blue)}/>${sea(o, ln, C, 70).slice(0, 0)}${ship(o, ln, C, 80, 70, .4)}`,
  n_spikehelmet: (o, ln, C) => `<path d="M-80 40 Q-90 -60 0 -64 Q90 -60 80 40 Z" ${o(C.dark)}/><path d="M-100 40 Q0 60 100 40 L90 56 Q0 74 -90 56 Z" ${o(C.dark)}/><path d="M-8 -64 L0 -116 L8 -64 Z" ${o(C.gold, 4)}/><rect x="-20" y="-70" width="40" height="12" ${o(C.gold, 3)}/><path d="M-30 -20 L0 -40 L30 -20 L20 10 L-20 10 Z" ${o(C.gold, 3)}/>`,
  n_redshirt: (o, ln, C) => `<path d="M-40 -90 Q0 -70 40 -90 L100 -60 L80 -20 L60 -30 L60 100 L-60 100 L-60 -30 L-80 -20 L-100 -60 Z" ${o(C.red)}/><path d="M-40 -90 L0 -40 L40 -90" ${ln(5)}/>${[-20, 10, 40].map((y) => `<circle cx="0" cy="${y}" r="5" ${o(C.white, 2)}/>`).join("")}<path d="M-20 -60 L-60 -10 L20 -50" ${o(C.white, 3)}/>`,
  n_poppy: (o, ln, C) => `<path d="M0 110 Q-10 60 0 20" ${ln(6, C.green)}/>${leaf(o, C, -4, 70, 200, 2)}${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(Math.cos((a - 90) * Math.PI / 180) * 34).toFixed(0)}" cy="${(-30 + Math.sin((a - 90) * Math.PI / 180) * 34).toFixed(0)}" r="40" ${o(C.red)}/>`).join("")}<circle cx="0" cy="-30" r="22" ${o(C.dark)}/>${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="${(Math.cos(a * Math.PI / 180) * 12).toFixed(0)}" cy="${(-30 + Math.sin(a * Math.PI / 180) * 12).toFixed(0)}" r="3" fill="${C.green}"/>`).join("")}`,
  n_peacedove: (o, ln, C) => `<path d="M-90 10 Q-60 -30 -10 -20 Q30 -80 90 -90 Q60 -40 40 -10 Q80 0 100 30 Q40 30 10 40 Q-40 50 -70 30 L-110 40 Z" ${o(C.white)}/><circle cx="-60" cy="-6" r="4" fill="#111"/><path d="M-90 10 L-112 4 L-92 18" ${o(C.orange, 3)}/><path d="M-110 6 Q-130 -10 -120 -30" ${ln(4, C.green)}/>${leaf(o, C, -122, -26, 230, 1.4)}${leaf(o, C, -118, -10, 160, 1.4)}`,
  n_mask: (o, ln, C) => `<path d="M-80 -30 Q0 -60 80 -30 L80 40 Q0 90 -80 40 Z" ${o(C.white)}/>${[-10, 10, 30].map((y) => `<path d="M-70 ${y} Q0 ${y - 20} 70 ${y}" ${ln(3, C.grey)}/>`).join("")}<path d="M-80 -20 Q-120 -10 -110 30 Q-100 50 -80 30 M80 -20 Q120 -10 110 30 Q100 50 80 30" ${ln(4)}/>${T(0, -76, 34, C.dark, "1918")}`,
  n_barrel: (o, ln, C) => `<path d="M-60 -90 Q-90 0 -60 90 L60 90 Q90 0 60 -90 Z" ${o(C.brown)}/>${[-60, 60].map((y) => `<path d="M${-70 + Math.abs(y) * .1} ${y} Q0 ${y + 10} ${70 - Math.abs(y) * .1} ${y}" ${ln(8, C.grey)}/>`).join("")}<ellipse cx="0" cy="-90" rx="60" ry="14" ${o(C.brown)}/>${[-30, 0, 30].map((x) => `<path d="M${x} -76 Q${x * 1.3} 0 ${x} 88" ${ln(2)}/>`).join("")}<path d="M-100 -100 L100 100 M100 -100 L-100 100" ${ln(10, C.red)}/>`,
  n_chancellery: (o, ln, C) => `<path d="M-130 110 L130 110" ${ln(6, C.grey)}/><rect x="-110" y="0" width="220" height="110" ${o(C.cream)}/>${[-80, -50, -20, 10, 40, 70].map((x) => `<rect x="${x}" y="20" width="16" height="30" ${o(C.dark, 2)}/><rect x="${x}" y="64" width="16" height="30" ${o(C.dark, 2)}/>`).join("")}<path d="M-120 0 L0 -50 L120 0 Z" ${o(C.grey)}/><path d="M-40 -34 Q0 -100 40 -34" ${o(C.sky, 4)}/>${T(0, -10, 30, C.dark, "?")}`,
  n_littleboat: (o, ln, C) => `${sea(o, ln, C, 40)}${[[-70, 30, .6], [10, 50, .8], [80, 34, .55]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 0 L60 0 L46 30 L-50 30 Z" ${o([C.red, C.white, C.yellow][Math.round(s * 10) % 3])}/><rect x="-20" y="-30" width="40" height="30" ${o(C.cream, 4)}/><path d="M0 -30 L0 -60" ${ln(4)}/></g>`).join("")}<path d="M-130 -30 Q-60 -50 0 -40 Q60 -30 130 -50" fill="none" stroke="${C.grey}" stroke-width="10" opacity=".5"/>`,
  n_spitfire: (o, ln, C) => `${[[-80, -70, 24], [70, 60, 30]].map(([x, y, r]) => cloud(o, x, y, r, C)).join("")}<g transform="rotate(-10)"><ellipse cx="0" cy="0" rx="100" ry="16" ${o(C.green)}/><path d="M-30 0 Q-40 -60 -10 -70 Q30 -60 40 0 Q30 60 -10 70 Q-40 60 -30 0 Z" ${o(C.green)}/><circle cx="0" cy="-40" r="10" ${o(C.blue, 3)}/><circle cx="0" cy="-40" r="4" fill="${C.red}"/><path d="M100 -20 L100 20" ${ln(5)}/><path d="M-90 0 L-110 -24 L-100 0 Z" ${o(C.green, 3)}/></g>`,
  n_snowcity: (o, ln, C) => oval("snowcity", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.grey}"/>${[[-100, 20, 40, 60], [-50, -10, 50, 90], [10, 10, 40, 70], [60, -30, 50, 110]].map(([x, y, w, h]) => `<path d="M${x} ${y + h} L${x} ${y + 10} L${x + 10} ${y} L${x + 20} ${y + 14} L${x + w} ${y + 4} L${x + w} ${y + h} Z" ${o(C.dark, 4)}/>${[1, 2].map((r) => `<rect x="${x + 8}" y="${y + r * 24}" width="10" height="12" fill="${C.grey}"/>`).join("")}`).join("")}<path d="M-140 80 Q0 60 140 80 L140 120 L-140 120 Z" ${o(C.white)}/>${Array.from({ length: 14 }, (_, i) => `<circle cx="${-120 + (i * 37) % 240}" cy="${-100 + (i * 53) % 160}" r="3" fill="#fff"/>`).join("")}`),
  n_carrier: (o, ln, C) => `${sea(o, ln, C, 40)}<path d="M-120 20 L110 20 L90 50 L-100 50 Z" ${o(C.grey)}/><rect x="-120" y="10" width="240" height="12" ${o(C.grey, 3)}/><path d="M-110 16 L100 16" stroke="${C.white}" stroke-width="2" stroke-dasharray="10 8"/><rect x="40" y="-30" width="30" height="40" ${o(C.grey, 4)}/><path d="M55 -30 L55 -50" ${ln(4)}/>${plane(o, ln, C, -50, -60, .4, -10)}${plane(o, ln, C, 0, -90, .35, -10)}`,
  n_bunting: (o, ln, C) => `${[-60, 0].map((y, r) => `<path d="M-130 ${y - 20} Q0 ${y + 30} 130 ${y - 20}" ${ln(3)}/>${Array.from({ length: 7 }, (_, i) => { const x = -105 + i * 35, yy = y - 20 + 50 * (1 - ((x / 130) ** 2)) * .5; return `<path d="M${x - 14} ${yy.toFixed(0)} L${x + 14} ${yy.toFixed(0)} L${x} ${(yy + 30).toFixed(0)} Z" ${o([C.red, C.white, C.blue][(i + r) % 3], 3)}/>`; }).join("")}`).join("")}${T(0, 90, 50, C.dark, "?")}`,
  n_gavel: (o, ln, C) => `<ellipse cx="20" cy="90" rx="70" ry="16" ${o(C.brown)}/><g transform="rotate(-35)"><rect x="-50" y="-70" width="100" height="44" rx="10" ${o(C.brown)}/><rect x="-54" y="-66" width="14" height="36" rx="4" ${o(C.gold, 3)}/><rect x="40" y="-66" width="14" height="36" rx="4" ${o(C.gold, 3)}/><rect x="-8" y="-26" width="16" height="130" rx="6" ${o(C.brown)}/></g>`,
  n_aidcrate: (o, ln, C) => `${[[-60, 40], [50, 40], [-5, -40]].map(([x, y]) => `<rect x="${x - 50}" y="${y - 40}" width="100" height="80" ${o(C.brown)}/><path d="M${x - 50} ${y - 40} L${x + 50} ${y + 40} M${x - 50} ${y + 40} L${x + 50} ${y - 40}" ${ln(4)}/><rect x="${x - 26}" y="${y - 12}" width="52" height="24" ${o(C.cream, 3)}/>`).join("")}${T(-5, -32, 18, C.dark, "AID")}`,
  n_spinningwheel: (o, ln, C) => `<path d="M-120 110 L120 110" ${ln(6, C.brown)}/><circle cx="-30" cy="-10" r="70" fill="none" stroke="#111" stroke-width="12"/><circle cx="-30" cy="-10" r="70" fill="none" stroke="${C.brown}" stroke-width="6"/>${Array.from({ length: 8 }, (_, i) => `<path d="M-30 -10 L${(-30 + Math.cos(i * Math.PI / 4) * 66).toFixed(0)} ${(-10 + Math.sin(i * Math.PI / 4) * 66).toFixed(0)}" ${ln(3, C.brown)}/>`).join("")}<path d="M-30 60 L-60 110 M-30 60 L0 110 M40 -10 L100 40 L100 110" ${ln(6, C.brown)}/><path d="M40 -10 Q80 -30 100 40" fill="none" stroke="${C.cream}" stroke-width="3"/>`,
  n_rosebud: (o, ln, C) => `<path d="M0 110 Q-10 40 0 -10" ${ln(7, C.green)}/>${leaf(o, C, -4, 60, 200, 2)}${leaf(o, C, 0, 30, -30, 1.8)}<path d="M0 -10 Q-40 -30 -30 -70 Q-10 -100 0 -110 Q10 -100 30 -70 Q40 -30 0 -10 Z" ${o(C.red)}/><path d="M-20 -60 Q0 -40 20 -60" ${ln(3)}/><path d="M-30 -20 L-10 -36 M30 -20 L10 -36" ${ln(4, C.green)}/>`,
  n_dividedmap: (o, ln, C) => oval("dividedmap", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.blue}"/><path d="M-40 -120 L60 -120 L50 -60 L70 -20 L40 30 L50 80 L10 110 L-30 90 L-20 40 L-50 0 L-30 -50 Z" ${o(C.green)}/><path d="M-50 -10 L66 -26" stroke="${C.red}" stroke-width="6" stroke-dasharray="10 6"/>${T(10, 70, 40, C.dark, "?")}`),
  n_busseat: (o, ln, C) => `<path d="M-130 90 L130 90" ${ln(5, C.grey)}/><rect x="-120" y="-60" width="240" height="130" rx="20" ${o(C.yellow)}/>${[-90, -40, 10].map((x) => `<rect x="${x}" y="-44" width="40" height="40" rx="6" ${o(C.sky, 3)}/>`).join("")}<rect x="66" y="-44" width="40" height="100" rx="4" ${o(C.sky, 3)}/><path d="M-120 20 L120 20" ${ln(4, C.dark)}/>${[-70, 70].map((x) => `<circle cx="${x}" cy="76" r="20" ${o(C.dark)}/>`).join("")}${T(-50, 54, 24, C.dark, "1955")}`,
  n_skyline: (o, ln, C) => oval("skyline", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.dark}"/>${[[-120, -20, 30], [-90, -60, 26], [-60, -10, 30], [-30, -90, 28], [0, -40, 30], [30, -70, 24], [56, -30, 28], [86, -50, 30]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${70 - y}" ${o(C.grey, 3)}/>${Array.from({ length: 4 }, (_, i) => `<rect x="${x + 6}" y="${y + 8 + i * 16}" width="6" height="6" fill="${C.yellow}"/>`).join("")}`).join("")}${sea(o, ln, C, 70)}${ship(o, ln, C, 60, 80, .35, C.red)}`),
  n_eurocoin: (o, ln, C) => `<circle cx="-30" cy="10" r="80" ${o(C.gold)}/><circle cx="-30" cy="10" r="60" ${o(C.grey, 3)}/>${T(-30, 34, 70, C.dark, "€")}<circle cx="70" cy="-50" r="44" ${o(C.grey)}/><circle cx="70" cy="-50" r="32" ${o(C.gold, 3)}/>${T(70, 50, 40, C.dark, "?")}`,
  n_clocktower: (o, ln, C) => `<rect x="-36" y="-50" width="72" height="160" ${o(C.cream)}/><rect x="-44" y="-90" width="88" height="70" ${o(C.cream)}/><circle cx="0" cy="-56" r="26" ${o(C.white, 4)}/><path d="M0 -56 L0 -74 M0 -56 L12 -50" ${ln(3)}/><path d="M-44 -90 L0 -130 L44 -90 Z" ${o(C.dark)}/>${[-20, 0, 20].map((x) => `<path d="M${x} -10 L${x} 100" ${ln(2, C.brown)}/>`).join("")}${T(90, 20, 60, C.dark, "?")}`,
  n_opendoor: (o, ln, C) => `<rect x="-80" y="-110" width="160" height="220" ${o(C.brown)}/><rect x="-66" y="-96" width="132" height="206" ${o(C.yellow)}/><path d="M-66 -96 L10 -80 L10 96 L-66 110 Z" ${o(C.red)}/><circle cx="0" cy="10" r="6" ${o(C.gold, 2)}/>${[[40, -40], [50, 30]].map(([x, y]) => `<path d="${twinkle(x, y, 12)}" ${ln(4, C.white)}/>`).join("")}`,
  n_longboat: (o, ln, C) => `${sea(o, ln, C, 40)}<path d="M-100 30 Q0 60 100 30 Q90 50 0 56 Q-90 50 -100 30 Z" ${o(C.brown)}/>${[-60, -20, 20, 60].map((x) => `<circle cx="${x}" cy="10" r="9" ${o(C.cream, 3)}/><path d="M${x} 18 L${x} 30" ${ln(8, C.red)}/><path d="M${x} 24 L${x - 30} 70" ${ln(4)}/>`).join("")}<path d="M100 30 L110 -60" ${ln(4)}/><path d="M112 -58 L150 -48 L112 -38" ${o(C.red, 3)}/>`,
  n_mountains: (o, ln, C) => oval("mountains", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-140 40 L-80 -40 L-40 0 L20 -70 L80 -10 L140 -50 L140 120 L-140 120 Z" ${o(C.blue)}/><path d="M-140 80 L-60 20 L0 60 L70 10 L140 60 L140 120 L-140 120 Z" ${o(C.teal)}/><path d="M-100 100 Q-40 40 20 30 Q80 20 120 -20" fill="none" stroke="${C.cream}" stroke-width="4" stroke-dasharray="8 8"/>`),
  n_shipcat: (o, ln, C) => `${sea(o, ln, C, 60)}<path d="M-110 50 L110 50 L90 76 L-94 76 Z" ${o(C.brown)}/><path d="M0 50 L0 -110" ${ln(5)}/><path d="M6 -100 Q80 -60 6 -10 Z" ${o(C.cream)}/><ellipse cx="-60" cy="30" rx="30" ry="18" ${o(C.dark)}/><circle cx="-90" cy="14" r="16" ${o(C.dark)}/><path d="M-100 2 L-98 -12 L-90 0 M-84 0 L-80 -12 L-76 2" ${o(C.dark, 3)}/><path d="M-30 30 Q-10 10 -20 -10" ${ln(8, C.dark)}/><circle cx="-94" cy="12" r="3" fill="${C.yellow}"/><circle cx="-84" cy="12" r="3" fill="${C.yellow}"/><path d="M-80 30 L-80 46 M-46 34 L-46 46" ${ln(3, C.white)}/>`,
  n_bootprints: (o, ln, C) => `<path d="M-130 110 Q0 90 130 110" ${ln(6, C.green)}/>${[[-90, 80, -20], [-60, 50, -10], [-30, 30, 0], [0, 0, 10], [30, -20, 20], [60, -50, 30]].map(([x, y, r], i) => `<g transform="translate(${x + (i % 2 ? 12 : -12)} ${y}) rotate(${r})"><ellipse cx="0" cy="-6" rx="10" ry="14" ${o(C.brown, 3)}/><ellipse cx="0" cy="14" rx="8" ry="7" ${o(C.brown, 3)}/></g>`).join("")}${T(90, -70, 50, C.dark, "?")}`,
  n_prisonbars: (o, ln, C) => `<rect x="-100" y="-100" width="200" height="200" rx="10" ${o(C.cream)}/><path d="M-80 -80 L80 -80 L80 80 L-80 80 Z" ${o(C.dark, 4)}/><circle cx="40" cy="-40" r="20" ${o(C.cream, 3)}/>${[-50, -20, 10, 40].map((x) => `<path d="M${x + 5} -80 L${x + 5} 80" ${ln(9, C.grey)}/>`).join("")}<path d="M-80 -20 L80 -20" ${ln(9, C.grey)}/>`,
  n_sash: (o, ln, C) => `<path d="M-90 -110 L-40 -110 L110 70 L60 110 Z" ${o(C.purple)}/><path d="M-73 -110 L-57 -110 L93 80 L77 93 Z" fill="${C.white}"/><path d="M-90 -110 L-40 -110 L110 70 L60 110 Z" fill="none" stroke="#111" stroke-width="5"/><path d="M-66 -110 L-62 -110 L88 86 L84 90 Z" fill="${C.green}"/>${T(-50, 60, 50, C.dark, "?")}`,
  n_telegraph: (o, ln, C) => oval("telegraph", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-140 50 Q0 30 140 50 L140 120 L-140 120 Z" ${o(C.orange)}/>${[[-90, 1], [0, .8], [80, .6]].map(([x, s]) => `<path d="M${x} 60 L${x} ${60 - 140 * s}" ${ln(7 * s + 2, C.brown)}/><path d="M${x - 30 * s} ${60 - 120 * s} L${x + 30 * s} ${60 - 120 * s}" ${ln(5 * s + 1, C.brown)}/>`).join("")}<path d="M-140 -64 Q-90 -54 -60 -60 Q-20 -40 24 -36 Q60 -24 104 -12 Q130 -8 140 -6" ${ln(2)}/>`),
  n_stagecoach: (o, ln, C) => `<path d="M-130 100 L130 100" ${ln(5, C.brown)}/><path d="M-40 60 L-50 -40 Q-50 -60 -30 -60 L60 -60 Q80 -60 80 -40 L70 60 Z" ${o(C.red)}/><rect x="-30" y="-44" width="40" height="34" ${o(C.cream, 3)}/><rect x="20" y="-44" width="40" height="34" ${o(C.cream, 3)}/><rect x="-40" y="-80" width="110" height="20" ${o(C.brown, 4)}/>${[-30, 60].map((x) => `<circle cx="${x}" cy="70" r="28" ${o(C.yellow)}/>${[0, 45, 90, 135].map((a) => `<path d="M${x + Math.cos(a * Math.PI / 180) * 26} ${70 + Math.sin(a * Math.PI / 180) * 26} L${x - Math.cos(a * Math.PI / 180) * 26} ${70 - Math.sin(a * Math.PI / 180) * 26}" ${ln(3)}/>`).join("")}`).join("")}<path d="M-50 40 L-120 40" ${ln(5, C.brown)}/>`,
  n_dam: (o, ln, C) => oval("dam", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-140 -10 L-60 -60 L60 -60 L140 -10 L140 120 L-140 120 Z" ${o(C.green)}/><path d="M-60 -40 L60 -40 L40 100 L-40 100 Z" ${o(C.grey)}/>${[-30, 0, 30].map((x) => `<path d="M${x} -40 L${x * .7} 100" ${ln(2)}/>`).join("")}<path d="M-140 -60 L-60 -50 L60 -50 L140 -60 L140 -120 L-140 -120 Z" fill="${C.blue}"/><path d="M-20 100 Q0 80 20 100 L40 120 L-40 120 Z" fill="${C.sky}"/>`),
  n_coinjar: (o, ln, C) => `<rect x="-60" y="-50" width="120" height="150" rx="16" fill="${C.white}" stroke="#111" stroke-width="5" opacity=".9"/>${[[-30, 80], [10, 84], [40, 76], [-20, 50], [20, 54], [-40, 20], [0, 26], [36, 30]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="18" ry="8" ${o(C.gold, 3)}/>`).join("")}<rect x="-66" y="-70" width="132" height="24" rx="6" ${o(C.grey)}/><rect x="-20" y="-64" width="40" height="8" fill="#111"/><circle cx="60" cy="-100" r="18" ${o(C.grey, 3)}/>${T(60, -92, 18, C.dark, "?")}`,
  n_cyclone: (o, ln, C) => `<circle r="110" ${o(C.dark)}/>${[90, 66, 42, 20].map((r, i) => `<path d="M${r} 0 A${r} ${r} 0 1 1 ${-r * .3} ${r * .95}" fill="none" stroke="${i % 2 ? C.grey : C.white}" stroke-width="10"/>`).join("")}<circle r="10" ${o(C.blue, 3)}/>`,
  n_bigrock: (o, ln, C) => oval("bigrock", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-140 50 Q0 36 140 50 L140 120 L-140 120 Z" ${o(C.orange)}/><path d="M-110 50 Q-110 -40 -40 -46 Q40 -50 100 -20 Q120 0 120 50 Z" ${o(C.red)}/>${[-60, -10, 40].map((x) => `<path d="M${x} -40 Q${x + 4} 0 ${x - 4} 50" ${ln(3, C.brown)}/>`).join("")}${T(0, 100, 30, C.dark, "?")}`),
  n_cricketball: (o, ln, C) => `<circle r="80" ${o(C.red)}/><path d="M-30 -74 Q-10 0 -30 74 M-14 -78 Q6 0 -14 78" ${ln(3, C.white)}/><path d="M80 -90 L110 -110 M86 -70 L120 -80 M90 -50 L120 -50" ${ln(4, C.grey)}/>${T(70, 100, 40, C.dark, "?")}`,
  n_gangplank: (o, ln, C) => `${sea(o, ln, C, 60)}<path d="M-120 50 L40 50 L30 80 L-110 80 Z" ${o(C.grey)}/><rect x="-100" y="-10" width="120" height="60" ${o(C.white)}/>${[-80, -50, -20].map((x) => `<circle cx="${x}" cy="20" r="8" ${o(C.sky, 3)}/>`).join("")}<path d="M40 40 L130 90" ${ln(10, C.brown)}/><path d="M-40 -10 L-40 -50" ${ln(14, C.red)}/>${T(90, -40, 50, C.dark, "?")}`,
  n_suitcase: (o, ln, C) => `<path d="M-30 -60 L-30 -80 L30 -80 L30 -60" ${ln(8)}/><rect x="-100" y="-60" width="200" height="140" rx="12" ${o(C.brown)}/><path d="M-100 0 L100 0" ${ln(4)}/>${[-60, 60].map((x) => `<rect x="${x - 8}" y="-60" width="16" height="140" ${o(C.dark, 2)}/>`).join("")}<rect x="-30" y="16" width="70" height="40" rx="4" ${o(C.cream, 3)}/>${T(5, 46, 26, C.red, "£10")}`,
  n_fire: (o, ln, C) => `<path d="M-130 100 Q0 80 130 100" ${ln(6, C.dark)}/>${[[-60, .8], [10, 1.1], [80, .7]].map(([x, s]) => `<g transform="translate(${x} 90) scale(${s})"><path d="M0 0 Q-60 -40 -30 -110 Q-10 -70 0 -140 Q20 -80 40 -100 Q60 -30 0 0 Z" ${o(C.orange)}/><path d="M0 -6 Q-20 -40 0 -80 Q16 -40 0 -6 Z" ${o(C.yellow, 3)}/></g>`).join("")}${[-100, -30, 50].map((x) => `<path d="M${x} 100 L${x} 50" ${ln(6, C.dark)}/>`).join("")}`,
  n_woodenhorse: (o, ln, C) => `<path d="M-130 110 L130 110" ${ln(6, C.brown)}/><rect x="-90" y="70" width="170" height="16" rx="4" ${o(C.brown)}/>${[-70, 60].map((x) => `<circle cx="${x}" cy="94" r="14" ${o(C.brown, 4)}/>`).join("")}<path d="M-70 60 L-70 0 Q-70 -20 -50 -20 L30 -20 L50 -80 Q60 -110 90 -100 L110 -80 L96 -66 L76 -74 L66 -20 Q60 0 40 0 L40 60 Z" ${o(C.orange)}/>${[-60, -20, 20].map((x) => `<path d="M${x} -10 L${x} 50" ${ln(2, C.brown)}/>`).join("")}<rect x="-30" y="10" width="40" height="30" ${o(C.brown, 3)}/><path d="M50 -80 Q30 -60 40 -30" ${ln(8, C.brown)}/>`,
  n_pyramid: (o, ln, C) => oval("pyramid", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><circle cx="80" cy="-70" r="22" ${o(C.yellow)}/><path d="M-140 70 Q0 56 140 70 L140 120 L-140 120 Z" ${o(C.yellow)}/><path d="M-110 70 L-10 -80 L90 70 Z" ${o(C.orange)}/><path d="M-10 -80 L30 70 L90 70 Z" fill="${C.brown}" opacity=".4"/>${[-40, -10, 20, 50].map((y) => `<path d="M${-10 - (y + 80) * .66} ${y} L${-10 + (y + 80) * .66} ${y}" ${ln(2, C.brown)}/>`).join("")}<path d="M90 70 L120 30 L140 70" ${o(C.orange, 3)}/>`),
  n_bamboo: (o, ln, C) => `<path d="M-110 -60 L110 -60 L110 60 L-110 60 Z" fill="none"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${-104 + i * 23}" y="-70" width="20" height="140" rx="4" ${o(C.yellow, 3)}/>${[-40, -10, 20, 46].map((y) => `<path d="M${-100 + i * 23} ${y} l12 0" ${ln(3, C.dark)}/>`).join("")}`).join("")}<path d="M-110 -50 L110 -50 M-110 50 L110 50" ${ln(3, C.brown)}/>`,
  n_inkbrush: (o, ln, C) => `<rect x="-110" y="40" width="120" height="60" rx="8" ${o(C.dark)}/><ellipse cx="-50" cy="60" rx="40" ry="10" fill="${C.grey}"/><g transform="rotate(30)"><rect x="40" y="-120" width="16" height="140" rx="5" ${o(C.brown)}/><path d="M40 20 Q48 60 48 70 Q48 60 56 20 Z" ${o(C.dark, 3)}/></g><path d="M20 -80 Q60 -110 90 -70 Q110 -40 80 -20" ${ln(10)}/>`,
  n_chakra: (o, ln, C) => `<circle r="96" fill="none" stroke="#111" stroke-width="18"/><circle r="96" fill="none" stroke="${C.blue}" stroke-width="10"/>${Array.from({ length: 24 }, (_, i) => `<path d="M0 0 L${(Math.cos(i * Math.PI / 12) * 90).toFixed(0)} ${(Math.sin(i * Math.PI / 12) * 90).toFixed(0)}" ${ln(3, C.blue)}/>`).join("")}<circle r="16" ${o(C.blue, 4)}/>`,
  n_burntcakes: (o, ln, C) => `<path d="M-120 80 L120 80" ${ln(6, C.brown)}/><circle cx="0" cy="70" r="0"/><path d="M-100 80 L-80 30 L80 30 L100 80 Z" ${o(C.dark)}/>${[-50, 0, 50].map((x) => `<ellipse cx="${x}" cy="20" rx="26" ry="12" ${o(C.dark, 4)}/><ellipse cx="${x}" cy="16" rx="20" ry="7" fill="${C.brown}"/>`).join("")}${[-60, -10, 40].map((x) => `<path d="M${x} -10 q-10 -20 0 -40 q10 -20 0 -40" ${ln(6, C.grey)}/>`).join("")}${[[-90, 90], [0, 96], [90, 90]].map(([x, y]) => `<path d="M${x - 12} ${y} Q${x} ${y - 30} ${x + 12} ${y}" ${o(C.orange, 3)}/>`).join("")}`,
  n_tide: (o, ln, C) => oval("tide", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-140 60 Q0 40 140 60 L140 120 L-140 120 Z" ${o(C.yellow)}/>${sea(o, ln, C, 10).replace(/Z"/, 'Z" opacity=".95"')}<rect x="-40" y="-10" width="70" height="80" rx="6" ${o(C.red)}/><rect x="-46" y="-50" width="82" height="50" rx="8" ${o(C.red)}/><path d="M-46 -50 L-36 -70 L-20 -54 L-6 -74 L8 -54 L22 -70 L36 -50" ${o(C.gold, 3)}/>`),
  n_tapestry: (o, ln, C) => `<rect x="-130" y="-70" width="260" height="140" ${o(C.cream)}/><path d="M-130 -50 L130 -50 M-130 50 L130 50" ${ln(3, C.brown)}/>${[-70, 40].map((x) => `<g transform="translate(${x} 10) scale(.6)"><path d="M-60 0 Q0 30 60 0 L50 20 Q0 40 -50 20 Z" ${o(C.blue)}/><path d="M0 4 L0 -70" ${ln(4)}/><path d="M-40 -60 L40 -60 L36 -10 L-36 -10 Z" ${o(C.red, 3)}/></g>`).join("")}${T(110, 30, 40, C.dark, "?")}${[-110, -80, -50, -20, 10, 40, 70, 100].map((x) => `<circle cx="${x}" cy="-60" r="4" fill="${C.green}"/>`).join("")}`,
  n_vostok: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><circle cx="-10" cy="10" r="50" ${o(C.grey)}/><circle cx="-10" cy="10" r="16" ${o(C.sky, 4)}/><path d="M40 10 L90 -10 L90 30 Z" ${o(C.grey, 4)}/>${[[-80, -70], [60, -80], [80, 70], [-70, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join("")}<path d="M60 -50 a30 30 0 0 1 0 60" fill="none" stroke="${C.blue}" stroke-width="3" stroke-dasharray="6 6"/>${T(0, -60, 30, C.red, "1963")}`,
  n_rosecrown: (o, ln, C) => `<path d="M-60 -60 L-66 -110 L-36 -86 L0 -120 L36 -86 L66 -110 L60 -60 Z" ${o(C.gold)}/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(Math.cos((a - 90) * Math.PI / 180) * 44).toFixed(0)}" cy="${(30 + Math.sin((a - 90) * Math.PI / 180) * 44).toFixed(0)}" r="40" ${o(C.red)}/>`).join("")}${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(Math.cos((a - 90) * Math.PI / 180) * 22).toFixed(0)}" cy="${(30 + Math.sin((a - 90) * Math.PI / 180) * 22).toFixed(0)}" r="20" ${o(C.white, 3)}/>`).join("")}<circle cx="0" cy="30" r="12" ${o(C.yellow, 3)}/>`,
  n_redbench: (o, ln, C) => `<rect x="-120" y="-40" width="240" height="70" rx="16" ${o(C.red)}/><rect x="-130" y="20" width="260" height="40" rx="12" ${o(C.red)}/>${[-80, -40, 0, 40, 80].map((x) => `<circle cx="${x}" cy="-10" r="4" fill="#111"/>`).join("")}<path d="M-110 60 L-110 100 M110 60 L110 100" ${ln(8, C.brown)}/>${T(0, -70, 40, C.dark, "?")}`,
  n_galley: (o, ln, C) => `${sea(o, ln, C, 50)}<path d="M-110 30 Q0 60 100 30 L120 10 L110 40 Q0 76 -100 46 Z" ${o(C.brown)}/>${[-70, -40, -10, 20, 50].map((x) => `<path d="M${x} 46 L${x - 20} 90" ${ln(3)}/>`).join("")}<path d="M0 30 L0 -90" ${ln(5)}/><path d="M-50 -80 L50 -80 L46 10 L-46 10 Z" ${o(C.red)}/><path d="M-110 30 Q-130 10 -120 -10" ${ln(6, C.brown)}/>${T(0, -20, 30, C.gold, "SPQR").slice(0, 0)}`,
  /* ---------- science, second 500 ---------- */
  n_copperpipe: (o, ln, C) => `<path d="M-110 60 L-20 60 Q20 60 20 20 L20 -40 Q20 -80 60 -80 L110 -80" ${ln(36)}/><path d="M-110 60 L-20 60 Q20 60 20 20 L20 -40 Q20 -80 60 -80 L110 -80" ${ln(28, C.orange)}/><path d="M-110 52 L-24 52" ${ln(5, C.yellow)}/>${[[-60, 60], [20, 0], [70, -80]].map(([x, y]) => `<rect x="${x - 10}" y="${y - 22}" width="20" height="44" rx="4" ${o(C.brown, 3)}/>`).join("")}${T(-60, -40, 50, C.dark, "?")}`,
  n_tincan: (o, ln, C) => `<path d="M-60 -80 L-60 80 Q0 100 60 80 L60 -80" ${o(C.grey)}/>${[-50, -20, 10, 40, 70].map((y) => `<path d="M-60 ${y} Q0 ${y + 14} 60 ${y}" ${ln(3)}/>`).join("")}<ellipse cx="0" cy="-80" rx="60" ry="16" ${o(C.grey)}/><ellipse cx="0" cy="-80" rx="44" ry="10" ${ln(3)}/>${T(90, -20, 50, C.dark, "?")}`,
  n_droplet: (o, ln, C) => `${[[-40, 20, 40], [40, -10, 26], [50, 60, 18], [-70, -60, 14]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .8}" ${o(C.grey)}/><ellipse cx="${x - r * .3}" cy="${y - r * .3}" rx="${r * .3}" ry="${r * .2}" fill="#fff"/>`).join("")}<path d="M-120 90 L120 90" ${ln(5, C.brown)}/>${T(80, -70, 40, C.dark, "?")}`,
  n_bulbfilament: (o, ln, C) => `<circle cx="0" cy="-30" r="70" fill="${C.yellow}" opacity=".35"/><circle cx="0" cy="-30" r="70" ${ln(5)}/><path d="M-30 30 L-26 60 L26 60 L30 30" ${o(C.cream, 4)}/><rect x="-26" y="60" width="52" height="40" ${o(C.grey)}/>${[70, 80, 90].map((y) => `<path d="M-26 ${y} L26 ${y}" ${ln(3)}/>`).join("")}<path d="M-14 30 L-14 -30 L-8 -40 L-2 -30 L4 -40 L10 -30 L14 -30 L14 30" ${ln(4, C.orange)}/>`,
  n_sodabottle: (o, ln, C) => `<path d="M-20 -110 L20 -110 L20 -80 Q50 -60 50 -20 L50 100 L-50 100 L-50 -20 Q-50 -60 -20 -80 Z" fill="${C.green}" stroke="#111" stroke-width="5" opacity=".9"/><rect x="-24" y="-120" width="48" height="16" rx="3" ${o(C.red, 4)}/><rect x="-50" y="10" width="100" height="40" ${o(C.white, 3)}/>${[[-20, 80], [10, 60], [-10, -10], [20, -30], [0, -60], [-30, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#111" stroke-width="1.5"/>`).join("")}`,
  n_rustynail: (o, ln, C) => `<g transform="rotate(30)"><rect x="-8" y="-90" width="16" height="170" ${o(C.grey)}/><path d="M-8 80 L0 110 L8 80 Z" ${o(C.grey, 4)}/><rect x="-30" y="-104" width="60" height="16" rx="4" ${o(C.grey)}/>${[[-4, -40], [2, 0], [-2, 40], [0, -70]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="14" fill="${C.orange}" opacity=".85"/>`).join("")}</g>${[[-90, 80], [-70, 100], [90, -60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${C.orange}"/>`).join("")}`,
  n_crustlayer: (o, ln, C) => `<circle r="100" ${o(C.orange)}/><circle r="70" ${o(C.red, 4)}/><circle r="36" ${o(C.yellow, 4)}/><path d="M0 0 L100 0 A100 100 0 0 1 0 100 Z" fill="${C.cream}"/><path d="M0 0 L100 0 A100 100 0 0 1 0 100 Z" fill="none" stroke="#111" stroke-width="4"/><circle r="100" fill="none" stroke="${C.brown}" stroke-width="10"/>${T(50, 60, 40, C.dark, "?")}`,
  n_acidstomach: (o, ln, C) => `<path d="M-30 -110 L-30 -60 Q-90 -40 -80 30 Q-70 100 0 100 Q80 100 80 40 Q80 0 40 -10 Q10 -16 10 -60 L10 -110" ${o(C.pink)}/><path d="M-60 40 Q-30 20 0 40 Q30 60 60 40 Q60 90 0 90 Q-56 90 -60 40 Z" fill="${C.yellow}" opacity=".8"/>${[[-30, 60], [10, 70], [30, 54]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#111" stroke-width="1.5"/>`).join("")}`,
  n_chalkboard: (o, ln, C) => `<rect x="-120" y="-90" width="240" height="160" rx="6" ${o(C.brown)}/><rect x="-106" y="-76" width="212" height="132" ${o(C.green, 3)}/><path d="M-80 -40 Q-60 -60 -40 -40 M-20 -50 L20 -50 M-80 10 L40 10" ${ln(4, C.white)}/>${T(70, 30, 50, C.white, "?")}<rect x="-40" y="76" width="80" height="12" ${o(C.white, 3)}/>`,
  n_graphpencil: (o, ln, C) => `<g transform="rotate(-35)"><rect x="-100" y="-16" width="160" height="32" ${o(C.yellow)}/><path d="M60 -16 L100 0 L60 16 Z" ${o(C.cream)}/><path d="M86 -6 L100 0 L86 6 Z" fill="#111"/><rect x="-120" y="-16" width="22" height="32" ${o(C.pink, 4)}/><rect x="-102" y="-16" width="8" height="32" ${o(C.grey, 3)}/></g><path d="M40 90 Q70 60 100 90" ${ln(5, C.dark)}/>${T(-70, 80, 40, C.dark, "?")}`,
  n_phscale: (o, ln, C) => `${[C.red, C.orange, C.yellow, C.green, C.teal, C.blue, C.purple].map((c, i) => `<rect x="${-112 + i * 32}" y="-30" width="32" height="60" fill="${c}"/>`).join("")}<rect x="-112" y="-30" width="224" height="60" fill="none" stroke="#111" stroke-width="5"/>${["1", "", "", "7", "", "", "14"].map((t, i) => t ? T(-96 + i * 32, 66, 22, C.dark, t) : "").join("")}<path d="M-60 -50 L-60 -90" ${ln(5)}/><path d="M-70 -60 L-60 -44 L-50 -60" ${ln(5)}/>${T(-60, -96, 30, C.dark, "?")}`,
  n_feather: (o, ln, C) => `<g transform="rotate(-30)"><path d="M0 -110 Q60 -40 20 80 L0 110 L-20 80 Q-60 -40 0 -110 Z" ${o(C.white)}/><path d="M0 -100 L0 110" ${ln(4)}/>${[-60, -30, 0, 30, 60].map((y) => `<path d="M0 ${y} L-30 ${y - 20} M0 ${y} L30 ${y - 20}" ${ln(2, C.grey)}/>`).join("")}</g>${T(80, 80, 40, C.dark, "?")}`,
  n_flame: (o, ln, C) => `<path d="M0 100 Q-80 40 -40 -40 Q-20 0 -10 -110 Q30 -40 50 -60 Q80 30 0 100 Z" ${o(C.orange)}/><path d="M0 90 Q-30 50 -10 0 Q10 40 20 20 Q30 60 0 90 Z" ${o(C.yellow, 3)}/><path d="M-6 84 Q-14 64 0 44 Q12 64 -6 84 Z" fill="${C.sky}"/>`,
  n_wire: (o, ln, C) => `<path d="M-120 40 Q-60 -40 0 20 Q60 80 120 0" ${ln(16)}/><path d="M-120 40 Q-60 -40 0 20 Q60 80 120 0" ${ln(10, C.red)}/><path d="M120 0 L136 -8" ${ln(6, C.orange)}/>${[[-50, -60], [40, -40], [80, 80]].map(([x, y]) => `<path d="M${x} ${y - 16} L${x - 8} ${y} L${x + 4} ${y} L${x - 4} ${y + 16}" ${ln(4, C.yellow)}/>`).join("")}`,
  n_plugsocket: (o, ln, C) => `<rect x="-90" y="-90" width="180" height="180" rx="20" ${o(C.white)}/><rect x="-60" y="-60" width="120" height="120" rx="14" ${ln(3, C.grey)}/>${[[-24, -16, -30], [24, -16, 30]].map(([x, y, r]) => `<rect x="${x - 5}" y="${y - 14}" width="10" height="28" transform="rotate(${r} ${x} ${y})" fill="#111"/>`).join("")}<rect x="-5" y="16" width="10" height="26" fill="#111"/><rect x="50" y="-80" width="24" height="14" rx="3" ${o(C.red, 2)}/>`,
  n_prism: (o, ln, C) => `<path d="M-130 20 L-30 0" ${ln(6, C.white)}/><path d="M-130 20 L-30 0" ${ln(1.5)}/><path d="M0 -80 L70 60 L-70 60 Z" fill="${C.sky}" stroke="#111" stroke-width="5" opacity=".85"/>${[C.red, C.orange, C.yellow, C.green, C.blue, C.purple].map((c, i) => `<path d="M30 0 L130 ${-40 + i * 16}" ${ln(6, c)}/>`).join("")}${T(110, 90, 40, C.dark, "?")}`,
  n_rainbow: (o, ln, C) => `${[C.red, C.orange, C.yellow, C.green, C.blue, C.purple].map((c, i) => `<path d="M${-110 + i * 12} 60 A${110 - i * 12} ${110 - i * 12} 0 0 1 ${110 - i * 12} 60" fill="none" stroke="${c}" stroke-width="12"/>`).join("")}${cloud(o, -100, 70, 22, C)}${cloud(o, 100, 70, 22, C)}${T(0, 50, 40, C.dark, "?")}`,
  n_plugcable: (o, ln, C) => `<path d="M-120 60 Q-40 100 20 40" ${ln(18)}/><path d="M-120 60 Q-40 100 20 40" ${ln(12, C.dark)}/><path d="M10 0 L90 -40 L110 0 L30 40 Z" ${o(C.dark)}/>${[[90, -20], [100, 0]].map(([x, y]) => `<path d="M${x} ${y - 10} L${x + 30} ${y - 26}" ${ln(7, C.gold)}/>`).join("")}${T(-60, -40, 50, C.dark, "?")}`,
  n_magnet: (o, ln, C) => `<path d="M-60 -100 L-60 20 Q-60 80 0 80 Q60 80 60 20 L60 -100 L20 -100 L20 20 Q20 40 0 40 Q-20 40 -20 20 L-20 -100 Z" ${o(C.red)}/><rect x="-60" y="-100" width="40" height="30" ${o(C.grey, 4)}/><rect x="20" y="-100" width="40" height="30" ${o(C.grey, 4)}/>${[[-90, -130], [0, -126], [90, -130]].map(([x, y]) => `<path d="M${x} ${y + 10} q6 -8 12 0" ${ln(3)}/>`).join("")}${T(0, 110, 30, C.dark, "?")}`,
  n_globeweb: (o, ln, C) => `<circle r="90" ${o(C.blue)}/><ellipse rx="40" ry="90" ${ln(3, C.white)}/><path d="M-90 0 L90 0 M-78 -45 L78 -45 M-78 45 L78 45" ${ln(3, C.white)}/>${T(0, 20, 40, C.white, "www")}`,
  n_satellite: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><rect x="-20" y="-20" width="40" height="40" ${o(C.gold)}/>${[-1, 1].map((s) => `<rect x="${s > 0 ? 26 : -86}" y="-14" width="60" height="28" ${o(C.blue, 3)}/><path d="M${s * 20} 0 L${s * 26} 0" ${ln(4)}/>${[1, 2].map((i) => `<path d="M${s > 0 ? 26 + i * 20 : -86 + i * 20} -14 L${s > 0 ? 26 + i * 20 : -86 + i * 20} 14" ${ln(2)}/>`).join("")}`).join("")}<path d="M0 20 L0 40 M-10 50 Q0 30 10 50" ${ln(3, C.grey)}/>${[50, 70].map((r) => `<path d="M${-r * .5} ${60 + r * .4} Q0 ${60 + r * .7} ${r * .5} ${60 + r * .4}" ${ln(3, C.green)}/>`).join("")}`,
  n_led: (o, ln, C) => `<path d="M-40 20 L-40 -40 Q-40 -90 0 -90 Q40 -90 40 -40 L40 20 Z" fill="${C.red}" stroke="#111" stroke-width="5" opacity=".9"/><rect x="-48" y="20" width="96" height="14" ${o(C.red, 4)}/><path d="M-20 34 L-20 110 M20 34 L20 90" ${ln(5, C.grey)}/>${[[-80, -80], [80, -70], [-90, 0], [90, 10]].map(([x, y]) => `<path d="M${x * .6} ${y * .6} L${x} ${y}" ${ln(4, C.yellow)}/>`).join("")}`,
  n_xrayhand: (o, ln, C) => `<rect x="-90" y="-110" width="180" height="220" rx="8" ${o(C.dark)}/>${[-36, -12, 12, 36].map((x, i) => `<path d="M${x} 30 L${x} ${-60 - (i === 1 || i === 2 ? 20 : 0)}" ${ln(10, C.white)}/>`).join("")}<path d="M-50 40 L-80 -10" ${ln(10, C.white)}/><path d="M-40 30 L40 30 L30 100 L-30 100 Z" ${o(C.white, 3)}/><circle cx="12" cy="-20" r="10" fill="none" stroke="${C.gold}" stroke-width="6"/>`,
  n_cathode: (o, ln, C) => `<path d="M-110 -20 L-30 -20 Q60 -80 100 -60 Q120 0 100 60 Q60 80 -30 20 L-110 20 Z" fill="${C.sky}" stroke="#111" stroke-width="5" opacity=".85"/><rect x="-130" y="-14" width="24" height="28" ${o(C.grey, 4)}/><path d="M-100 0 L96 0" stroke="${C.green}" stroke-width="5" stroke-dasharray="10 6"/><path d="M96 -40 L96 40" ${ln(6, C.green)}/>${T(0, -80, 30, C.dark, "?")}`,
  n_goldfoil: (o, ln, C) => `<rect x="30" y="-80" width="16" height="160" ${o(C.gold)}/>${[-60, -30, 0, 30, 60].map((y) => `<path d="M-120 ${y} L26 ${y}" stroke="${C.red}" stroke-width="3" stroke-dasharray="8 6"/>`).join("")}<path d="M46 -30 L120 -30 M46 0 L120 0 M38 30 L-20 90" stroke="${C.red}" stroke-width="3" stroke-dasharray="8 6"/><path d="M-20 90 l-4 -14 l12 4 Z" ${o(C.red, 2)}/><circle cx="-110" cy="-90" r="14" ${o(C.grey, 3)}/>`,
  n_bookstars: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><path d="M0 -40 Q-50 -56 -90 -40 L-90 60 Q-50 46 0 60 Q50 46 90 60 L90 -40 Q50 -56 0 -40 Z" ${o(C.cream)}/><path d="M0 -40 L0 60" ${ln(3)}/><circle cx="-44" cy="10" r="20" fill="#111"/><circle cx="-44" cy="10" r="28" fill="none" stroke="${C.orange}" stroke-width="3"/>${[[40, 0], [60, 30], [30, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${C.blue}"/>`).join("")}${[[-80, -80], [70, -86], [90, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join("")}`,
  n_binoculars: (o, ln, C) => `${[-44, 44].map((x) => `<rect x="${x - 34}" y="-60" width="68" height="110" rx="20" ${o(C.dark)}/><circle cx="${x}" cy="60" r="36" ${o(C.dark)}/><circle cx="${x}" cy="60" r="24" ${o(C.sky, 3)}/><path d="M${x - 10} 50 Q${x - 4} 42 ${x + 6} 44" ${ln(4, C.white)}/>`).join("")}<rect x="-14" y="-40" width="28" height="40" ${o(C.grey, 3)}/>${leaf(o, C, -100, -70, 220, 2.4)}${leaf(o, C, 100, -80, -40, 2.4)}`,
  n_chromosome: (o, ln, C) => `${[-30, 30].map((s) => `<g transform="rotate(${s > 0 ? 20 : -20})"><rect x="${s * .2 - 18}" y="-100" width="36" height="200" rx="18" ${o(C.purple)}/>${[-80, -60, -20, 20, 60].map((y) => `<path d="M${s * .2 - 16} ${y} L${s * .2 + 16} ${y}" ${ln(4, C.pink)}/>`).join("")}</g>`).join("")}${[-1, 1].map((s) => `<circle cx="${s * 18}" cy="-104" r="10" ${o(C.yellow, 3)}/><circle cx="${s * 18}" cy="104" r="10" ${o(C.yellow, 3)}/>`).join("")}`,
  n_syringe: (o, ln, C) => `<g transform="rotate(-40)"><rect x="-80" y="-20" width="140" height="40" rx="6" fill="${C.white}" stroke="#111" stroke-width="5" opacity=".9"/><rect x="-10" y="-16" width="66" height="32" fill="${C.sky}"/>${[-60, -40, -20, 0, 20, 40].map((x) => `<path d="M${x} -20 L${x} -8" ${ln(2)}/>`).join("")}<path d="M60 0 L130 0" ${ln(4, C.grey)}/><rect x="-110" y="-6" width="30" height="12" ${o(C.grey, 3)}/><rect x="-120" y="-24" width="12" height="48" ${o(C.grey, 3)}/></g>`,
  n_spraybottle: (o, ln, C) => `<path d="M-50 -20 L50 -20 L56 100 L-56 100 Z" ${o(C.white)}/><path d="M-20 -60 L20 -60 L20 -20 L-20 -20 Z" ${o(C.blue)}/><path d="M-30 -90 L30 -90 L40 -60 L-30 -60 Z" ${o(C.blue)}/><path d="M30 -84 L50 -84" ${ln(6)}/><path d="M-10 -60 L-30 -30" ${ln(6, C.blue)}/>${[[80, -110], [96, -84], [84, -60], [110, -96], [110, -70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${C.sky}"/>`).join("")}<rect x="-40" y="20" width="80" height="50" rx="6" ${o(C.cream, 3)}/>${T(0, 56, 26, C.dark, "?")}`,
  n_petridish: (o, ln, C) => `<ellipse cx="0" cy="20" rx="110" ry="50" ${o(C.white)}/><ellipse cx="0" cy="14" rx="96" ry="40" ${o(C.yellow, 3)}/>${[[-40, 10, 16, C.green], [30, 20, 22, C.teal], [-6, -6, 8, C.green], [60, 0, 10, C.green]].map(([x, y, r, c]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .5}" fill="${c}"/>`).join("")}<ellipse cx="-40" cy="10" rx="30" ry="16" fill="none" stroke="${C.cream}" stroke-width="4"/><path d="M-110 20 L-110 40 Q0 100 110 40 L110 20" fill="none" stroke="#111" stroke-width="5"/>`,
  n_whaletail: (o, ln, C) => `${sea(o, ln, C, 40)}<path d="M0 50 Q-10 0 0 -20 Q-40 -50 -100 -50 Q-70 -30 -50 -10 Q-20 0 0 -20 Q20 0 50 -10 Q70 -30 100 -50 Q40 -50 0 -20" ${o(C.dark)}/>${[[-60, 30], [60, 30]].map(([x, y]) => `<path d="M${x} ${y} q6 -10 12 0" ${ln(3, C.white)}/>`).join("")}`,
  n_deepsea: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><ellipse cx="0" cy="0" rx="60" ry="46" ${o(C.white)}/><circle cx="0" cy="0" r="34" ${o(C.blue)}/><circle cx="0" cy="0" r="16" fill="#111"/><circle cx="8" cy="-8" r="6" fill="#fff"/>${[[-80, 60], [70, -70], [80, 60], [-70, -60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${C.sky}"/>`).join("")}`,
  n_koala: (o, ln, C) => `<path d="M50 110 L60 -110" ${ln(20, C.brown)}/>${[-50, 50].map((x) => `<circle cx="${x - 20}" cy="-70" r="28" ${o(C.grey)}/><circle cx="${x - 20}" cy="-70" r="14" ${o(C.white, 2)}/>`).join("")}<circle cx="-20" cy="-30" r="54" ${o(C.grey)}/><ellipse cx="-20" cy="-20" rx="14" ry="20" ${o(C.dark)}/>${[-42, 2].map((x) => `<circle cx="${x}" cy="-40" r="6" fill="#111"/>`).join("")}<ellipse cx="-10" cy="60" rx="50" ry="50" ${o(C.grey)}/><path d="M30 40 Q60 30 60 10" ${ln(12, C.grey)}/>${T(-100, 90, 40, C.dark, "?")}`,
  n_kangaroos: (o, ln, C) => oval("kangaroos", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-140 40 Q0 20 140 40 L140 120 L-140 120 Z" ${o(C.orange)}/>${[[-70, 40, 1], [10, 50, .8], [80, 46, .6]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-20 0 Q-30 -60 0 -80 L10 -100 L14 -84 Q24 -80 20 -66 L6 -60 Q20 -30 10 0 Z" ${o(C.brown, 4)}/><path d="M-20 0 Q-60 0 -80 20" ${ln(8, C.brown)}/><path d="M-10 0 L20 4" ${ln(6, C.brown)}/></g>`).join("")}`),
  n_bigfeet: (o, ln, C) => `<path d="M-130 100 Q0 86 130 100" ${ln(6, C.orange)}/>${[[-50, 0], [50, -20]].map(([x, r]) => `<g transform="translate(${x} 60) rotate(${r})"><path d="M0 -120 L0 0" ${ln(12, C.grey)}/><path d="M0 0 L-30 30 M0 0 L0 40 M0 0 L30 30" ${ln(10, C.grey)}/><path d="M0 -120 L0 0" fill="none" stroke="#111" stroke-width="2"/></g>`).join("")}<path d="M-120 -100 L-120 80 M-130 -100 L-110 -100 M-130 80 L-110 80" ${ln(4)}/>${T(0, -60, 60, C.dark, "?")}`,
  n_chainsaw: (o, ln, C) => `<rect x="-100" y="-30" width="80" height="60" rx="10" ${o(C.orange)}/><path d="M-90 -30 Q-60 -70 -30 -30" ${ln(8)}/><path d="M-20 -14 L110 -14 Q126 0 110 14 L-20 14 Z" ${o(C.grey)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M${-16 + i * 11} -14 l4 -6 l4 6" ${ln(2)}/>`).join("")}${[[60, -70], [90, -90], [30, -90]].map(([x, y]) => `<path d="M${x} ${y} q8 -8 16 0" ${ln(3)}/>`).join("")}<path d="M-120 80 Q-60 60 0 80" ${ln(4, C.green)}/>`,
  n_fin: (o, ln, C) => `${sea(o, ln, C, 30)}<path d="M-30 34 Q-10 -60 50 -90 Q30 -40 40 34 Z" ${o(C.grey)}/><path d="M-60 40 q10 -10 20 0 M50 40 q10 -10 20 0" ${ln(3, C.white)}/>${T(-80, -40, 50, C.dark, "?")}`,
  n_bananas: (o, ln, C) => `${[-30, 0, 30].map((r) => `<g transform="rotate(${r})"><path d="M0 -100 Q60 -60 50 40 Q40 90 0 100 Q30 40 20 -10 Q10 -60 -10 -96 Z" ${o(C.yellow)}/></g>`).join("")}<rect x="-14" y="-120" width="22" height="30" rx="4" ${o(C.brown, 3)}/>`,
  n_cow: (o, ln, C) => `<path d="M-130 100 Q0 86 130 100" ${ln(6, C.green)}/><rect x="-80" y="-30" width="140" height="80" rx="30" ${o(C.white)}/>${[[-40, -10, 20], [20, 20, 16], [40, -14, 12]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .7}" fill="#111"/>`).join("")}${[-60, -30, 30, 50].map((x) => `<path d="M${x} 50 L${x} 92" ${ln(10)}/>`).join("")}<rect x="50" y="-60" width="60" height="50" rx="18" ${o(C.white)}/><ellipse cx="92" cy="-20" rx="20" ry="14" ${o(C.pink, 3)}/><path d="M60 -60 L54 -80 M100 -60 L106 -80" ${ln(5)}/><circle cx="74" cy="-44" r="4" fill="#111"/>`,
  n_owl: (o, ln, C) => `<path d="M-130 70 L130 70" ${ln(10, C.brown)}/><ellipse cx="-30" cy="0" rx="56" ry="66" ${o(C.brown)}/>${[-52, -8].map((x) => `<circle cx="${x}" cy="-20" r="20" ${o(C.cream, 3)}/><circle cx="${x}" cy="-20" r="9" fill="#111"/>`).join("")}<path d="M-36 -2 L-30 10 L-24 -2 Z" ${o(C.orange, 2)}/><path d="M-66 -60 L-60 -80 L-48 -64 M-12 -64 L0 -80 L6 -60" ${o(C.brown, 3)}/><ellipse cx="60" cy="30" rx="30" ry="36" ${o(C.cream)}/>${[48, 72].map((x) => `<circle cx="${x}" cy="20" r="10" ${o(C.white, 2)}/><circle cx="${x}" cy="20" r="4" fill="#111"/>`).join("")}${T(60, -30, 30, C.dark, "?")}`,
  n_dive: (o, ln, C) => `<path d="M-130 110 L-60 30 L0 80 L60 10 L130 110 Z" ${o(C.green)}/><g transform="translate(20 -20) rotate(60)"><path d="M-50 0 Q0 -14 50 0 Q0 14 -50 0 Z" ${o(C.grey)}/><path d="M-10 -6 L-40 -40 L10 -6 M-10 6 L-40 40 L10 6" ${o(C.grey, 4)}/><circle cx="44" cy="0" r="10" ${o(C.dark, 3)}/><path d="M54 0 L62 4 L54 6" ${o(C.yellow, 2)}/></g>${[-80, -60, -40].map((x, i) => `<path d="M${x} ${-100 + i * 14} L${x + 40} ${-60 + i * 14}" ${ln(3, C.grey)}/>`).join("")}`,
  n_albatross: (o, ln, C) => `<circle r="110" ${o(C.sky)}/><path d="M-90 0 L90 0" ${ln(6)}/><path d="M-90 0 l18 -12 M-90 0 l18 12 M90 0 l-18 -12 M90 0 l-18 12" ${ln(6)}/>${T(0, -26, 60, C.dark, "?")}${cloud(o, -40, 60, 18, C)}${cloud(o, 50, 70, 14, C)}`,
  n_bloodbag: (o, ln, C) => `<path d="M0 -110 L0 -80" ${ln(4)}/><rect x="-50" y="-80" width="100" height="130" rx="20" ${o(C.red)}/><rect x="-30" y="-50" width="60" height="40" rx="6" ${o(C.white, 3)}/>${T(0, -20, 26, C.dark, "?")}<path d="M0 50 Q0 80 40 100" ${ln(4, C.red)}/><path d="M0 50 Q0 80 40 100" fill="none" stroke="#111" stroke-width="1.5"/>`,
  n_pearorgan: (o, ln, C) => `<path d="M-20 -80 Q-60 -40 -60 20 Q-60 90 0 90 Q60 90 60 20 Q60 -40 20 -80 Q0 -100 -20 -80 Z" ${o(C.green)}/><path d="M0 -94 Q10 -120 30 -116" ${ln(6, C.green)}/><path d="M-30 20 Q-30 -10 -10 -20" ${ln(5, C.yellow)}/>${T(0, 50, 40, C.dark, "?")}`,
  n_elbow: (o, ln, C) => `<path d="M-120 -40 L0 20 L60 -90" ${ln(40)}/><path d="M-120 -40 L0 20 L60 -90" ${ln(32, C.cream)}/><circle cx="0" cy="20" r="10" ${o(C.yellow, 3)}/>${[[30, 60], [-30, 70], [20, 90]].map(([x, y]) => `<path d="M${x} ${y - 14} L${x - 8} ${y} L${x + 4} ${y} L${x - 4} ${y + 14}" ${ln(4, C.yellow)}/>`).join("")}`,
  n_snail: (o, ln, C) => `<path d="M-130 90 Q0 80 130 90" ${ln(6, C.green)}/><path d="M-100 80 Q-100 60 -60 60 L80 60 Q110 60 110 80 Z" ${o(C.cream)}/><circle cx="0" cy="10" r="56" ${o(C.orange)}/><path d="M0 10 m0 -40 a40 40 0 1 1 -2 0 m2 14 a26 26 0 1 0 2 0 m-2 12 a14 14 0 1 1 -2 0" ${ln(4)}/><path d="M90 60 L100 20 M106 60 L120 24" ${ln(4)}/>`,
  n_airsacs: (o, ln, C) => `<path d="M0 -110 L0 -50 M0 -50 L-40 -10 M0 -50 L40 -10" ${ln(8, C.pink)}/>${[[-60, 10], [-40, 40], [-70, 50], [-50, 80], [-20, 70], [60, 10], [40, 40], [70, 50], [50, 80], [20, 70], [-30, 10], [30, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="18" ${o(C.pink, 3)}/>`).join("")}`,
  n_leafygreens: (o, ln, C) => `<ellipse cx="0" cy="80" rx="110" ry="20" ${o(C.white)}/>${[[-50, 20, -30], [0, 0, 0], [50, 20, 30], [-20, 40, -10], [30, 46, 20]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 40 Q-40 0 0 -60 Q40 0 0 40 Z" ${o(C.green, 4)}/><path d="M0 40 L0 -50" ${ln(2, C.teal)}/></g>`).join("")}`,
  n_leafdrops: (o, ln, C) => `<path d="M-100 90 Q-20 -60 100 -90 Q60 40 -100 90 Z" ${o(C.green)}/><path d="M-100 90 Q0 0 100 -90" ${ln(3, C.teal)}/>${[[-40, 40], [20, -20], [50, -50]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="4" fill="#111"/>`).join("")}${[[-30, -40], [10, -80], [60, -110], [80, 0]].map(([x, y]) => `<path d="M${x} ${y} q-8 14 0 18 q8 -4 0 -18 Z" ${o(C.sky, 3)}/>`).join("")}`,
  n_flowerpot: (o, ln, C) => `<path d="M-60 30 L60 30 L46 110 L-46 110 Z" ${o(C.orange)}/><rect x="-70" y="20" width="140" height="20" ${o(C.orange)}/><path d="M0 20 L0 -40" ${ln(6, C.green)}/>${leaf(o, C, 0, -10, 210, 2)}${leaf(o, C, 0, 0, -30, 2)}${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(Math.cos(a * Math.PI / 180) * 20).toFixed(0)}" cy="${(-60 + Math.sin(a * Math.PI / 180) * 20).toFixed(0)}" r="16" ${o(C.purple, 3)}/>`).join("")}<circle cx="0" cy="-60" r="10" ${o(C.yellow, 3)}/>${T(90, -60, 40, C.dark, "?")}`,
  n_redwood: (o, ln, C) => oval("redwood", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-140 90 Q0 80 140 90 L140 120 L-140 120 Z" ${o(C.green)}/><path d="M-14 100 L-10 -100 L10 -100 L14 100 Z" ${o(C.brown)}/>${[-90, -60, -30, 0, 30].map((y) => `<path d="M0 ${y - 20} L-40 ${y + 14} L40 ${y + 14} Z" ${o(C.green, 3)}/>`).join("")}<path d="M60 100 L60 70" ${ln(4)}/><circle cx="60" cy="62" r="6" ${o(C.cream, 2)}/>`),
  n_flytrap: (o, ln, C) => `<path d="M0 110 Q-10 40 0 0" ${ln(6, C.green)}/><g transform="translate(0 -10)"><path d="M0 0 Q-80 -10 -80 -60 Q-40 -50 0 0 Z" ${o(C.green)}/><path d="M0 0 Q-80 -10 -80 -60" fill="none" stroke="${C.red}" stroke-width="10" opacity=".6"/><path d="M0 0 Q70 -30 50 -90 Q20 -50 0 0 Z" ${o(C.green)}/>${[-80, -66, -50, -30].map((x, i) => `<path d="M${x} ${-60 + i * 12} l-8 -10" ${ln(3)}/>`).join("")}</g><path d="M60 -100 l20 -8 M70 -110 l6 20" ${ln(3)}/>`,
  n_dwarfplanet: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><circle cx="-10" cy="10" r="44" ${o(C.cream)}/><path d="M-30 20 Q-10 0 10 20 Q20 40 -10 40 Q-30 40 -30 20 Z" fill="${C.white}"/><circle cx="60" cy="-60" r="14" ${o(C.grey, 3)}/>${T(-10, -60, 40, C.white, "?")}`,
  n_spinplanet: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><circle r="56" ${o(C.yellow)}/><path d="M-50 -20 Q0 -10 50 -24 M-54 10 Q0 20 54 6" ${ln(3, C.orange)}/><path d="M80 -40 A90 90 0 0 0 -80 -40" fill="none" stroke="${C.white}" stroke-width="4" stroke-dasharray="8 6"/><path d="M-80 -40 l-4 16 l14 -6" ${ln(4, C.white)}/>${T(0, 100, 30, C.white, "?")}`,
  n_shootingstar: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><path d="M-90 80 L40 -40" stroke="${C.yellow}" stroke-width="14" stroke-linecap="round" opacity=".4"/><path d="M-60 54 L40 -40" ${ln(5, C.yellow)}/><path d="${star(48, -48, 20)}" ${o(C.yellow, 3)}/>${[[-60, -60], [70, 50], [-30, -90], [90, -10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join("")}`,
  n_probe: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><path d="M-40 0 Q0 -50 40 0 Z" ${o(C.white)}/><rect x="-14" y="0" width="28" height="26" ${o(C.gold, 3)}/><path d="M0 26 L0 60 M14 14 L80 50 M-14 14 L-70 40" ${ln(3, C.grey)}/><circle cx="0" cy="13" r="8" ${o(C.gold, 2)}/>${[[-80, -70], [70, -80], [80, 80], [-60, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join("")}`,
  n_twostars: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><path d="${star(-30, -10, 30)}" ${o(C.yellow, 3)}/><path d="${star(30, 10, 22)}" ${o(C.orange, 3)}/><circle cx="70" cy="60" r="6" ${o(C.red, 2)}/>${[[-80, 60], [60, -70], [-70, -70], [90, -10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#fff"/>`).join("")}`,
  n_starhot: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><circle r="60" fill="${C.grey}" opacity=".3"/><path d="${star(0, 0, 50)}" ${o(C.white, 4)}/>${T(0, 18, 40, C.dark, "?")}${[[-80, 60], [70, -70], [80, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join("")}`,
  n_blackhole2: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><ellipse rx="100" ry="30" fill="none" stroke="${C.orange}" stroke-width="16"/><circle r="40" fill="#000" stroke="${C.yellow}" stroke-width="4"/><path d="M-100 0 A100 30 0 0 0 100 0" fill="none" stroke="${C.yellow}" stroke-width="6"/>`,
  n_moonwave: (o, ln, C) => oval("moonwave", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.dark}"/>${T(50, -40, 60, C.white, "?")}${sea(o, ln, C, 20)}<path d="M-140 70 Q0 50 140 70 L140 120 L-140 120 Z" ${o(C.yellow)}/><path d="M-90 -10 L-90 20 M-100 10 L-90 22 L-80 10" ${ln(4, C.white)}/>`),
  n_shortday: (o, ln, C) => oval("shortday", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><circle cx="60" cy="40" r="26" ${o(C.orange)}/><path d="M-140 60 Q0 40 140 60 L140 120 L-140 120 Z" ${o(C.green)}/><path d="M-120 40 Q-20 -20 120 40" stroke="${C.yellow}" stroke-width="3" stroke-dasharray="8 8" fill="none"/>${T(-50, -40, 50, C.dark, "?")}`),
  n_marble: (o, ln, C) => `<path d="M-90 -60 L60 -80 L100 40 L-40 90 L-110 30 Z" ${o(C.white)}/><path d="M-70 -40 Q-20 0 20 -30 Q50 -50 80 0 M-90 20 Q-40 30 0 60 M10 0 Q30 30 60 40" ${ln(3, C.grey)}/>${T(-10, 40, 40, C.dark, "?")}`,
  n_gemcut: (o, ln, C) => `<path d="M-80 -30 L-50 -70 L50 -70 L80 -30 L0 80 Z" ${o(C.red)}/><path d="M-80 -30 L80 -30 M-50 -70 L-20 -30 L0 80 L20 -30 L50 -70 M-20 -30 L0 -70 L20 -30" ${ln(3)}/>${[[-100, -90], [100, -90], [90, 60]].map(([x, y]) => `<path d="${twinkle(x, y, 12)}" ${ln(4)}/>`).join("")}`,
  n_sharkskeleton: (o, ln, C) => `<path d="M-120 0 Q-60 -40 40 -20 Q90 -10 120 10 Q90 30 40 30 Q-60 40 -120 0 Z" fill="none" stroke="${C.grey}" stroke-width="5" stroke-dasharray="10 6"/><path d="M-120 0 L-140 -30 M-120 0 L-140 30" ${ln(5, C.grey)}/>${T(0, 20, 50, C.dark, "?")}`,
  n_darkbat: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><path d="M0 10 Q-20 -14 -50 -10 Q-60 -30 -100 -20 Q-90 10 -96 30 Q-70 20 -60 40 Q-40 20 0 34 Q40 20 60 40 Q70 20 96 30 Q90 10 100 -20 Q60 -30 50 -10 Q20 -14 0 10 Z" ${o(C.brown)}/>${T(0, -50, 40, C.white, "?")}<circle cx="70" cy="70" r="6" ${o(C.green, 2)}/>`,
  n_whaleclick: (o, ln, C) => `<circle r="110" ${o(C.dark)}/>${[30, 55, 80].map((r) => `<path d="M${r * .5} ${-r * .8} Q${r} 0 ${r * .5} ${r * .8}" ${ln(6, C.gold)}/><path d="M${-r * .5} ${-r * .8} Q${-r} 0 ${-r * .5} ${r * .8}" ${ln(6, C.gold)}/>`).join("")}${T(0, 20, 50, C.white, "?")}`,
  n_eyeball: (o, ln, C) => `<circle r="90" ${o(C.white)}/><circle cx="50" cy="0" r="30" ${o(C.blue)}/><circle cx="56" cy="0" r="14" fill="#111"/><path d="M-80 -30 Q-60 -20 -50 -40 M-80 30 Q-60 40 -40 30" ${ln(3, C.red)}/>${T(-20, 20, 50, C.sky, "?")}`,
  n_uvlamp: (o, ln, C) => `<circle r="110" ${o(C.dark)}/><path d="M-60 -100 L60 -100 L40 -70 L-40 -70 Z" ${o(C.purple)}/><path d="M-40 -70 L-100 60 L100 60 L40 -70 Z" fill="${C.purple}" opacity=".35"/>${T(0, 40, 70, C.teal, "?")}`,
  n_speaker2: (o, ln, C) => `<rect x="-90" y="-50" width="60" height="100" rx="6" ${o(C.dark)}/><path d="M-30 -50 L40 -100 L40 100 L-30 50 Z" ${o(C.grey)}/>${[40, 70, 100].map((r) => `<path d="M${40 + r * .5} ${-r * .6} Q${40 + r} 0 ${40 + r * .5} ${r * .6}" ${ln(6, C.red)}/>`).join("")}`,
  n_forkleaf: (o, ln, C) => `<g transform="rotate(-20)"><rect x="-8" y="-20" width="16" height="130" rx="6" ${o(C.grey)}/><path d="M-30 -100 L-30 -40 Q-30 -20 0 -20 Q30 -20 30 -40 L30 -100" ${ln(8, C.grey)}/><path d="M-10 -100 L-10 -40 M10 -100 L10 -40" ${ln(8, C.grey)}/></g>${leaf(o, C, 50, 0, -60, 3)}<ellipse cx="-70" cy="40" rx="30" ry="20" ${o(C.red)}/>${T(70, 90, 40, C.dark, "?")}`,
  n_neckgland: (o, ln, C) => `<path d="M-50 -110 L-50 110 M50 -110 L50 110" ${ln(6, C.cream)}/><rect x="-14" y="-110" width="28" height="220" rx="8" ${o(C.pink)}/>${[-80, -50, -20, 10, 40, 70].map((y) => `<path d="M-14 ${y} L14 ${y}" ${ln(3)}/>`).join("")}<path d="M-14 10 Q-60 -30 -60 20 Q-60 60 -14 40 Z M14 10 Q60 -30 60 20 Q60 60 14 40 Z" ${o(C.red)}/>`,
  n_jellyfish: (o, ln, C) => oval("jellyfish", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.blue}"/><path d="M-60 -10 Q-60 -80 0 -80 Q60 -80 60 -10 Q40 0 20 -10 Q0 0 -20 -10 Q-40 0 -60 -10 Z" fill="${C.pink}" stroke="#111" stroke-width="5" opacity=".9"/>${[-40, -20, 0, 20, 40].map((x) => `<path d="M${x} -6 Q${x - 10} 30 ${x} 60 Q${x + 10} 90 ${x} 110" fill="none" stroke="${C.pink}" stroke-width="4"/>`).join("")}`),
};

export const Q2 = {
  "What is the name for a baby swan?": "n_swanbaby",
  "What is a group of geese on the ground called?": "n_geese",
  "Which wedding anniversary is the 'ruby' anniversary?": "n_rubyring",
  "What does a lepidopterist study?": "n_pinboard",
  "How many sides does a dodecagon have?": "n_geoset",
  "Which Roman numeral stands for 50?": "n_romanclock",
  "How many years are in a 'score', as in 'four score and seven years ago'?": "n_tophat",
  "What is the fear of clowns called?": "n_clownface",
  "A word formed from initials and said as a word, like 'Qantas' or 'scuba', is called what?": "n_initials",
  "Who wrote 'The Adventures of Tom Sawyer'?": "n_raftriver",
  "Which author wrote the 'Harry Potter' books?": "n_wandbook",
  "Which Australian author wrote the novel 'Cloudstreet'?": "n_perthhouse",
  "Who wrote and illustrated 'The Magic Pudding'?": "n_pudding",
  "Which poet wrote 'My Country', with the line 'I love a sunburnt country'?": "n_sunburnt",
  "Who wrote the poem 'The Man from Snowy River'?": "n_horseridge",
  "Who painted 'The Scream'?": "n_bridgesky",
  "Who painted 'The Birth of Venus'?": "n_shellsea",
  "Which artist is famous for a painting of melting clocks?": "n_meltclock",
  "Who painted 'Girl with a Pearl Earring'?": "n_pearl",
  "What is the currency of India?": "n_tajcoin",
  "The baht is the currency of which country?": "n_tuktuk",
  "What is the currency of Switzerland?": "n_alpcoin",
  "What is 7 multiplied by 8?": "n_timestable",
  "What is the next prime number after 7?": "n_primes",
  "The three angles inside any triangle add up to how many degrees?": "n_protractor",
  "What is the value of pi, to two decimal places?": "n_piepi",
  "How many millilitres are in a litre?": "n_jug",
  "The crisp base of a pavlova is mainly made from what?": "n_pavlova",
  "A lamington is sponge cake coated in chocolate and what?": "n_lamington",
  "The noodle soup 'pho' comes from which country?": "n_noodlebowl",
  "What are traditional Italian gnocchi?": "n_cloche",
  "Greek tzatziki is made from yoghurt, garlic and which vegetable?": "n_dipbowl",
  "Which cheese is used on a classic margherita pizza?": "n_pizzaslice",
  "Prunes are dried versions of which fruit?": "n_fruitdry",
  "Vegemite is mainly made from what?": "n_toastjar",
  "What is the national flower of Australia?": "n_vasebud",
  "What colour are a plane's 'black box' flight recorders actually painted?": "n_planebox",
  "How many cards are in each suit of a standard deck?": "n_cardfan",
  "In poker, which hand ranks highest of all?": "n_pokerhand",
  "How many tiles does each player hold at a time in Scrabble?": "n_tilerack",
  "How many dominoes are in a standard double-six set?": "n_dominoes",
  "How many weapons are there in the classic game of Cluedo?": "n_magnifier",
  "Which chess piece can only ever move diagonally?": "n_chesspath",
  "What is a male duck called?": "n_duckpond",
  "What is a female fox called?": "n_foxden",
  "What is the name for a baby goat?": "n_goatkid",
  "What does 'USB' stand for?": "n_usbplug",
  "Who co-founded Microsoft with Paul Allen?": "n_oldpc",
  "Which company makes the iPhone?": "n_phonebox",
  "What does 'PDF' stand for?": "n_docpage",
  "Which six letters start the top row of letters on a standard English keyboard?": "n_keyboard",
  "Which day of the week is named after the Norse god Thor?": "n_hammerbolt",
  "Saturday is named after which planet?": "n_weekscope",
  "What is the traditional birthstone for April?": "n_gemcal",
  "In which month is Australia Day held?": "n_flagcal",
  "How many squares are there on a standard Scrabble board?": "n_gridboard",
  "What is the traditional gift for a 10th wedding anniversary?": "n_giftbox",
  "Which nursery rhyme character sat on a wall and had a great fall?": "n_brickwall",
  "In the fairy tale, what did Jack swap for the magic beans?": "n_beanstalk",
  "In 'Goldilocks and the Three Bears', whose porridge was 'just right'?": "n_porridge",
  "In London, the name 'Big Ben' strictly belongs to what?": "n_bigbell",
  "What is a 'sesquicentenary'?": "n_cakecandles",
  "What does a cartographer make?": "n_quillink",
  "What does a sommelier specialise in?": "n_tablemenu",
  "What is the opposite of 'nocturnal'?": "n_daynight",
  "A word with the same meaning as another, like 'big' and 'large', is called what?": "n_twobubbles",
  "In the NATO phonetic alphabet, which word stands for the letter A?": "n_radiohead",
  "Which Australian bird is famous for a call that sounds like laughter?": "n_gumhaha",
  "What colour is a giraffe's tongue?": "n_giraffehead",
  "What does a cobbler traditionally repair?": "n_cobbler",
  "What is a person who studies and forecasts the weather called?": "n_weathermap",
  "In 'The Very Hungry Caterpillar', what does the caterpillar become at the end?": "n_bitapple",
  "Which famous Australian chocolate biscuit is used for a 'Slam'?": "n_biscuitcup",
  "The ancient lighthouse called the Pharos stood at which city?": "n_pharos",
  "How many ships sailed in the First Fleet to Australia?": "n_fleet",
  "Who commanded the First Fleet and became the first Governor of New South Wales?": "n_governorhat",
  "Which explorers died on an 1860s expedition across Australia, from Melbourne to the Gulf of Carpentaria?": "n_camels",
  "What did Francis de Groot do at the opening of the Sydney Harbour Bridge in 1932?": "n_archbridge",
  "Which Prime Minister was dismissed by the Governor-General in 1975?": "n_letterseal",
  "Roughly what share of voters said 'Yes' in Australia's 1967 referendum on Aboriginal people?": "n_ballotbox",
  "Which Prime Minister made the 2008 National Apology to the Stolen Generations?": "n_lectern",
  "What did the High Court's 1992 Mabo decision overturn?": "n_gavelmap",
  "Where did Edward Hargraves announce Australia's first payable gold find in 1851?": "n_goldpan",
  "Which city was Australia's seat of government from 1901 until 1927?": "n_parliamentdome",
  "Who was the first woman elected to Australia's House of Representatives, in 1943?": "n_rosette",
  "On which ship did the crew mutiny against Captain William Bligh in 1789?": "n_mutiny",
  "Which Dutch sailor left an inscribed pewter plate on an island off Western Australia in 1616?": "n_dutchship",
  "Who led the first recorded European landing on Australian soil, in 1606?": "n_duyfken",
  "Australia's Battle of Long Tan in 1966 was part of which war?": "n_rubbertrees",
  "Which Australian city was bombed by Japanese aircraft on 19 February 1942?": "n_siren",
  "Which 1942 Australian campaign was fought along a jungle trail in Papua?": "n_junglepath",
  "Who was known as 'the Lady with the Lamp' in the Crimean War?": "n_oillamp",
  "In which year did the American Civil War end?": "n_capflags",
  "Which US President issued the Emancipation Proclamation?": "n_brokenchain",
  "Which Egyptian queen ruled as pharaoh and was often shown with a false beard?": "n_pharaohbeard",
  "What is the name of the picture writing used in ancient Egypt?": "n_glyphwall",
  "Which stone helped scholars decode Egyptian hieroglyphs?": "n_stoneslab",
  "What was Rome's Colosseum mainly used for?": "n_arena",
  "Which Roman general crossed the Rubicon river in 49 BC?": "n_riverhelm",
  "Which Carthaginian general crossed the Alps with war elephants?": "n_alpelephant",
  "Which Greek city-state sent 300 soldiers to fight at Thermopylae?": "n_greekshield",
  "Which ancient Greek philosopher wrote 'The Republic'?": "n_columnscroll",
  "Who was Alexander the Great's tutor?": "n_teachscroll",
  "Which Norse explorer is believed to have reached North America around 1000 AD?": "n_longship",
  "What was the network of trade routes linking China and the Mediterranean called?": "n_caravan",
  "Which Venetian merchant became famous for his travels to China in the 1200s?": "n_gondola",
  "What was the name of Christopher Columbus's flagship on his 1492 voyage?": "n_threeships",
  "Which English queen was on the throne when the Spanish Armada was defeated in 1588?": "n_armada",
  "What was the name of the 1605 plot to blow up England's Parliament?": "n_barrels",
  "In which London street did the Great Fire of 1666 begin?": "n_flames",
  "Which famous book did Johannes Gutenberg print in the 1450s?": "n_press",
  "Which Florentine banking family were great patrons of the Renaissance?": "n_florence",
  "Who is said to have nailed his 95 Theses to a church door in 1517?": "n_churchdoor",
  "Which French leader was defeated at the Battle of Waterloo in 1815?": "n_cannon",
  "On which remote island did Napoleon die in exile?": "n_island",
  "Which British admiral was killed at the Battle of Trafalgar in 1805?": "n_flagship",
  "Who wrote most of the first draft of the US Declaration of Independence?": "n_quill",
  "In which city did the 1773 'Tea Party' protest against British taxes take place?": "n_teachests",
  "What was the name of the German airship that burst into flames in New Jersey in 1937?": "n_airship",
  "Who made the first powered aeroplane flights, in 1903?": "n_biplane",
  "Which engineer designed the iron framework inside the Statue of Liberty?": "n_torch",
  "Who was the British monarch during World War I?": "n_crownwar",
  "In which year did World War I begin?": "n_trench",
  "What was the name of Germany's air force in World War II?": "n_warplanes",
  "What was the code name for the Allied invasion of Normandy in 1944?": "n_beach",
  "Which city was the first to have an atomic bomb dropped on it?": "n_papercrane",
  "Who was the first Secretary-General of the United Nations?": "n_unflag",
  "Which country launched Sputnik 1, the first artificial satellite, in 1957?": "n_sputnik",
  "Which Apollo mission made the first crewed Moon landing?": "n_lander",
  "Which space shuttle broke apart shortly after launch in January 1986?": "n_shuttle",
  "Who became South Africa's first Black president, in 1994?": "n_votequeue",
  "Who proclaimed the People's Republic of China in 1949?": "n_redgate",
  "Which revolutionary led Cuba from 1959?": "n_cigar",
  "What did Winston Churchill call the Cold War divide across Europe?": "n_wiremap",
  "Which US President resigned over the Watergate scandal?": "n_tapereel",
  "In which year did the Soviet Union break up?": "n_hammerstar",
  "Who was the first woman to be Australia's Governor-General?": "n_govhouse",
  "Which Aboriginal activist led the 1965 Freedom Ride through country New South Wales?": "n_bus",
  "Which bushranger was known as 'Captain Thunderbolt'?": "n_bushranger",
  "What did the Romans call their province covering most of Britain?": "n_romanwall",
  "Which Russian ruler founded the city of St Petersburg?": "n_onion",
  "Which Tudor queen was nicknamed 'Bloody Mary'?": "n_tudorrose",
  "What was the first permanent English settlement in America, founded in 1607?": "n_fort",
  "Which civilisation built the city of Chichén Itzá in Mexico?": "n_steppyramid",
  "In which year did the Wall Street Crash help trigger the Great Depression?": "n_tickertape",
  "Which Australian Prime Minister led the country through most of World War II, until his death in 1945?": "n_wireless",
  "What is the chemical symbol for potassium?": "n_banana",
  "What is the chemical symbol for lead?": "n_pencil",
  "Which gas glows red-orange in classic advertising signs?": "n_neonsign",
  "Which element is the second lightest, after hydrogen?": "n_ptiles",
  "What is 'dry ice' made of?": "n_fogbox",
  "What is the main gas in natural gas?": "n_gasflame",
  "What is the chemical name for bicarb soda?": "n_volcanomodel",
  "Which element is found in every organic compound?": "n_molecule",
  "What kind of energy does a moving object have because of its motion?": "n_rollercoaster",
  "What is the SI unit of force?": "n_pushbox",
  "What is the SI unit of power?": "n_lightbulb",
  "Which instrument measures air pressure?": "n_dial",
  "Who discovered penicillin in 1928?": "n_petri",
  "Which two Australians won a Nobel Prize for showing that bacteria cause most stomach ulcers?": "n_stomach",
  "Which hearing device did Australian Graeme Clark pioneer in the 1970s?": "n_earwaves",
  "What are mammals that carry their young in a pouch called?": "n_pouch",
  "Which Australian animal is famous for its cube-shaped poo?": "n_cubes",
  "How many legs does a spider have?": "n_web",
  "What is a recognised group of stars forming a pattern in the sky called?": "n_stars",
  "Which constellation appears on the Australian flag?": "n_flagstars",
  "Which planet takes the shortest time to go around the Sun?": "n_orbits",
  "What is the name of the giant volcano on Mars?": "n_redvolcano",
  "Which planet spins on its side, almost rolling around the Sun?": "n_tiltplanet",
  "What is the name of the force that resists motion between two surfaces?": "n_ramp",
  "Which Italian scientist spotted four of Jupiter's moons with his telescope in 1610?": "n_telescope",
  "Who argued in 1543 that the Earth goes around the Sun?": "n_orrery",
  "Who drew up the first widely used periodic table of the elements, in 1869?": "n_periodic",
  "Which monk discovered the basic laws of inheritance using pea plants?": "n_peapod",
  "Which protein in red blood cells carries oxygen?": "n_bloodcells",
  "Which organ makes insulin?": "n_sugarcubes",
  "What is the largest organ inside the human body?": "n_jar",
  "Which part of the brain mainly controls balance and coordination?": "n_brain",
  "Which teeth are usually the last to come through, often in the late teens or twenties?": "n_tooth",
  "What is the clear, curved front window of the eye called?": "n_eye",
  "Which tiny blood cells help blood to clot?": "n_bandaid",
  "What is the medical name for the kneecap?": "n_knee",
  "Which mineral, found in milk, is vital for strong bones and teeth?": "n_milk",
  "Roughly how long is a full-term human pregnancy?": "n_cradle",
  "What is the change from caterpillar to butterfly called?": "n_chrysalis",
  "What is the largest land animal alive today?": "n_footprint",
  "Which animal is the tallest in the world?": "n_measure",
  "Which bird can hover and even fly backwards?": "n_flower",
  "Which tree-dwelling mammal is famous for moving extremely slowly?": "n_branchhang",
  "Which sea creature in northern Australian waters is one of the most venomous animals on Earth?": "n_warnsign",
  "What is a baby echidna called?": "n_spines",
  "Which Australian snake is said to have the most toxic venom of any land snake?": "n_snake",
  "What is the largest living reptile?": "n_scales",
  "Which pigment gives plants their green colour?": "n_leaves",
  "What is the tube that carries food from the mouth to the stomach?": "n_sandwich",
  "Which part of a flower produces pollen?": "n_bloom",
  "What is the study of fungi called?": "n_mushrooms",
  "Which layer in the atmosphere protects Earth from much of the Sun's UV rays?": "n_sunearth",
  "What is the very centre of the Earth called?": "n_layers",
  "Which type of rock forms from layers of sediment pressed together?": "n_strata",
  "Which scale is used to compare the hardness of minerals?": "n_scratch",
  "Uluru is mostly made of which kind of rock?": "n_redrock",
  "What do you call a scientist who studies fossils?": "n_fossil",
  "What was the name of the supercontinent that broke apart about 200 million years ago?": "n_jigsaw",
  "Which kind of storm is rated on the Fujita scale?": "n_fscale",
  "Which towering cloud type brings thunderstorms?": "n_stormcloud",
  "What colour does blue litmus paper turn in an acid?": "n_testtube",
  "Which gas makes up about 21% of the air we breathe?": "n_lungs",
  "What is the chemical formula for carbon dioxide?": "n_fizz",
  "Which is the nearest large spiral galaxy to the Milky Way?": "n_spiral",
  "What does a light-year measure?": "n_beam",
  "Which space telescope, launched in 2021, mainly looks at infrared light?": "n_mirror",
  "Who was the first Australian-born person to go into space, in 1984?": "n_astronaut",
  "Which planet has a giant storm called the Great Red Spot?": "n_bandplanet",
  "What are the names of Mars's two moons?": "n_marsmoons",
  "What does a Geiger counter detect?": "n_geiger",
  "What is a substance that speeds up a chemical reaction without being used up called?": "n_flask",
  "Which temperature scale starts at absolute zero?": "n_thermometer",
  "Which Australian research organisation's work led to a key Wi-Fi patent?": "n_wifi",
  "What is the capital of Greece?": "n_column",
  "What is the capital of Portugal?": "n_tram",
  "What is the capital of Sweden?": "n_islands",
  "What is the capital of Poland?": "n_mermaid",
  "What is the capital of Switzerland?": "n_bear",
  "What is the capital of the Netherlands?": "n_canalhouses",
  "What is the capital of Malaysia?": "n_hibiscus",
  "What is the capital of the Philippines?": "n_jeepney",
  "What is the capital of Fiji?": "n_palms",
  "What is the capital of India?": "n_lotus",
  "What is the capital of China?": "n_lanterns",
  "What is the capital of Mexico?": "n_sombrero",
  "What is the capital of Austria?": "n_waltz",
  "What is the capital of Queensland?": "n_sunqld",
  "Which river flows through the centre of Adelaide?": "n_rowboat",
  "What is Australia's longest river?": "n_paddlesteamer",
  "Mount Kosciuszko is in which mountain range?": "n_snowpeak",
  "Which is Australia's largest lake when it fills with water?": "n_saltlake",
  "Which Queensland island is the world's largest sand island?": "n_sandisland",
  "Melbourne is the capital of which Australian state?": "n_citytram",
  "Canberra lies within which Australian state or territory?": "n_flagpole",
  "Which sea lies between Australia and New Zealand?": "n_seagap",
  "Which large gulf lies at the top of Queensland and the Northern Territory?": "n_gulfmap",
  "The Twelve Apostles rock stacks stand along which famous Victorian road?": "n_seastacks",
  "In which state are the beehive-shaped Bungle Bungle Range domes?": "n_beehives",
  "Kakadu National Park is in which part of Australia?": "n_rockart",
  "Which is the southernmost Australian capital city?": "n_compass",
  "Which is the highest mountain in the Alps?": "n_alps",
  "Which is the highest mountain in South America?": "n_condor",
  "Which is the highest mountain in North America?": "n_moose",
  "Which river flows through Paris?": "n_bridgeriver",
  "Which river flows through Rome?": "n_wolf",
  "Which river flows through Baghdad?": "n_palmriver",
  "Which city is home to the Hagia Sophia and the Blue Mosque?": "n_minarets",
  "Counting its overseas territories, which country covers the most time zones?": "n_clocks",
  "Which is the smallest continent?": "n_continents",
  "What is the line near 180° longitude where the date changes called?": "n_dateline",
  "Which London district gives its name to the time at 0° longitude?": "n_observatory",
  "Budapest is the capital of which country?": "n_danube",
  "Kathmandu is the capital of which country?": "n_prayerflags",
  "Which is the world's largest inland body of water?": "n_floater",
  "The holiday island of Bali belongs to which country?": "n_temple",
  "Greenland is part of which country's kingdom?": "n_iceberg",
  "In which country is Machu Picchu?": "n_llama",
  "In which country is most of the Serengeti?": "n_acacia",
  "Which mountain range is usually taken as the boundary between Europe and Asia?": "n_signpost",
  "Which desert covers much of Botswana?": "n_dunes",
  "Mount Everest is part of which mountain range?": "n_climber",
  "What is the longest river in Europe?": "n_longriver",
  "Which is the largest country in Africa by area?": "n_africamap",
  "Which US city is nicknamed 'the Windy City'?": "n_windsock",
  "Which city is home to the Golden Gate Bridge?": "n_suspension",
  "In which country would you find fjords and the city of Bergen?": "n_fjord",
  "Which large island country lies off the south-east coast of Africa?": "n_baobab",
  "Which country lies just north of Australia across the Torres Strait?": "n_strait",
  "Which ocean surrounds Antarctica?": "n_penguin",
  "Which country is a long, thin strip down the west coast of South America?": "n_strip",
  "Which sea lies between Saudi Arabia and north-east Africa?": "n_coral",
  "Which canal links the Mediterranean Sea and the Red Sea?": "n_canalship",
  "Which country has the most ancient pyramids?": "n_pyramids",
  "Which island city-state sits at the southern tip of the Malay Peninsula?": "n_orchid",
  "What is the largest city in New Zealand?": "n_sails",
  "Which of New Zealand's two main islands is bigger?": "n_nzislands",
  "What is the official language of Brazil?": "n_ball",
  "How many countries make up the United Kingdom?": "n_unionjack",
  "Which country is completely surrounded by South Africa?": "n_enclave",
  "The city of Dubai is in which country?": "n_skyscraper",
  "Which strait separates Spain from Morocco?": "n_rockstrait",
  "Which Australian state has the most people?": "n_people",
  "Which is Australia's largest state by area?": "n_outback",
  "In which country is the temple complex of Angkor Wat?": "n_angkor",
  "In which ocean is the Bermuda Triangle?": "n_triangle",
  "Which river forms much of the border between the United States and Mexico?": "n_borderriver",
  "Which two states contest rugby league's State of Origin series?": "n_origin",
  "Which medal goes to the AFL's best and fairest player each season?": "n_medal",
  "Which medal is the NRL's award for its player of the year?": "n_medal2",
  "Which stadium do Australians call 'the G'?": "n_stadium",
  "Which mare won the Melbourne Cup three years in a row, from 2003 to 2005?": "n_racehat",
  "Which mare won Australia's Cox Plate four years in a row, from 2015 to 2018?": "n_horseshoe",
  "Which famous racehorse's heart is kept at the National Museum of Australia in Canberra?": "n_heartjar",
  "Which Australian won the Formula One World Championship in 1980?": "n_f1car",
  "Which Australian won the Formula One World Championship three times?": "n_helmet",
  "Which hilly NSW circuit hosts the Bathurst 1000 motor race?": "n_track",
  "Who was the first Australian to win the Tour de France, in 2011?": "n_bike",
  "Which Australian swimmer won the 100 m freestyle at three Olympics in a row?": "n_swimlanes",
  "Which Wiradjuri tennis player won seven Grand Slam singles titles?": "n_racquet",
  "Which Australian tennis player won all four Grand Slam singles titles in the same year, twice?": "n_fourballs",
  "On which day does the Sydney to Hobart yacht race start?": "n_yacht",
  "In cricket, what is it called when a batter is out without scoring?": "n_scoreboard",
  "In cricket, what does 'LBW' stand for?": "n_pads",
  "In cricket, what is a 'hat-trick'?": "n_tophat2",
  "Which Australian leg-spinner took 708 Test wickets?": "n_spinball",
  "In cricket, what is a score of 100 runs by one batter called?": "n_batraise",
  "Which trophy do Australia and India play for in Test cricket?": "n_trophy",
  "What is the trophy contested in rugby union between Australia and New Zealand?": "n_bigcup",
  "What is the nickname of Australia's men's rugby union team?": "n_rugbyball",
  "What is the nickname of Australia's women's soccer team?": "n_soccerball",
  "What is the nickname of Australia's men's soccer team?": "n_goalnet",
  "What is the nickname of Australia's national netball team?": "n_netballhoop",
  "What is the nickname of Australia's men's basketball team?": "n_basketball",
  "Which country co-hosted the 2023 FIFA Women's World Cup with Australia?": "n_twoflags",
  "How many players are on a rugby union team on the field?": "n_lineout",
  "How many players are on a rugby league team on the field?": "n_tackle",
  "In golf, what is a score of three under par on a hole called?": "n_golfflag",
  "Which Australian golfer is nicknamed 'the Great White Shark'?": "n_sharkfin",
  "What is the line at the back of a tennis court called?": "n_court",
  "How many sets must a man win to take a Grand Slam singles match?": "n_tennisball",
  "Which man has won the most Australian Open singles titles?": "n_trophyplate",
  "Which player has won the most French Open men's singles titles?": "n_claycourt",
  "How far is the penalty spot from the goal line in soccer?": "n_penalty",
  "Which country hosted the 2022 FIFA men's World Cup?": "n_desertgoal",
  "Which English football club is nicknamed 'the Red Devils'?": "n_pitchfork",
  "Which footballer is known by the initials 'CR7'?": "n_shirt7",
  "Which footballer has won the most Ballon d'Or awards?": "n_goldball",
  "Which NBA star was nicknamed 'His Airness'?": "n_dunk",
  "In basketball, how many points is a shot from beyond the arc worth?": "n_arc",
  "Which American won four athletics gold medals at the 1936 Berlin Olympics?": "n_stopwatch",
  "How many hurdles are there in a men's 110 m hurdles race?": "n_hurdles",
  "How many events are there in a heptathlon?": "n_javelin",
  "How long is one lap of a standard outdoor running track?": "n_runtrack",
  "Which city will host the 2032 Summer Olympics?": "n_torchrelay",
  "Which city hosted the 2024 Summer Olympics?": "n_rings",
  "What is the official Olympic motto?": "n_laurel",
  "Which stroke is swum first in an individual medley race?": "n_swimmer",
  "Which competitive swimming stroke is the slowest?": "n_frog",
  "How many rounds are in a modern men's world title professional boxing fight?": "n_gloves",
  "What does the 'King of the Mountains' jersey look like at the Tour de France?": "n_jersey",
  "Which French town hosts the world's most famous 24-hour car race?": "n_nightcar",
  "Which race is the first leg of the US Triple Crown of horse racing?": "n_roses",
  "How many points is the bullseye worth in darts?": "n_dartboard",
  "How many red balls are on the table at the start of a frame of snooker?": "n_cue",
  "In lawn bowls, what is the small white target ball called?": "n_bowls",
  "Which Australian has won a record eight women's world surfing titles?": "n_surfboard",
  "Which Victorian beach hosts the famous Rip Curl Pro surfing contest?": "n_waves",
  "In netball, which position wears the letters 'GA'?": "n_bib",
  "What nickname was given to Australia's famous coxless four rowing crew of the 1990s?": "n_oars",
  "In which sport did Steven Bradbury win Australia's first Winter Olympic gold medal?": "n_skate",
  "How many points is a touchdown worth in American football?": "n_gridball",
  "In baseball, what is it called when a batter hits the ball out of the park?": "n_baseball",
  "Which cricket delivery is aimed to land right at the batter's feet?": "n_stumpsball",
  "Who scored the first perfect 10 in Olympic gymnastics, in 1976?": "n_gymbeam",
  "Which runner was the first to run a marathon distance in under two hours, in 2019?": "n_finishline",
  "How many quarters are there in an AFL match?": "n_footy",
  "Which AFL club is nicknamed 'the Magpies'?": "n_magpie",
  "Which NRL club is nicknamed 'the Rabbitohs'?": "n_rabbit",
  "What is the name of Australia's main domestic first-class cricket competition?": "n_shield",
  "Which Australian band recorded 'Down Under' in 1981?": "n_kombi",
  "Which Australian band was fronted by Peter Garrett?": "n_bigmic",
  "Which band recorded 'Khe Sanh' in 1978?": "n_helo",
  "Who sang the Australian hit 'The Horses', released in 1990?": "n_rockhorse",
  "Which Australian band recorded 'Friday on My Mind' in 1966?": "n_friday",
  "Which Australian group had a 1965 hit with 'I'll Never Find Another You'?": "n_folkguitar",
  "Which brothers formed the Bee Gees?": "n_threemics",
  "Which Australian singer had a hit with 'Torn' in 1997?": "n_tornpaper",
  "Which Australian singer released the album 'Innocent Eyes' in 2003?": "n_eyes",
  "Who won the first series of 'Australian Idol' in 2003?": "n_spotlight",
  "Which band released 'Eagle Rock' in 1971?": "n_eagle",
  "Which band recorded 'Throw Your Arms Around Me'?": "n_hug",
  "Which Paul Kelly song is about a Christmas recipe?": "n_gravyboat",
  "Which Australian band recorded 'Great Southern Land' in 1982?": "n_southland",
  "Which Gotye song featuring Kimbra topped the US charts in 2012?": "n_paintpot",
  "Which Perth band is led by Kevin Parker?": "n_lavalamp",
  "What are Australia's main music industry awards called?": "n_awardsmall",
  "Which NSW city holds Australia's biggest country music festival every January?": "n_goldguitar",
  "Which NSW town holds a big Elvis festival every January?": "n_quiff",
  "Which singer had a 1984 hit with 'Like a Virgin'?": "n_veil",
  "Who sang 'I Will Always Love You' in the 1992 film 'The Bodyguard'?": "n_heartmic",
  "Which reggae singer recorded 'No Woman, No Cry'?": "n_reggaedrum",
  "Which Beatles album cover shows the band walking across a zebra crossing?": "n_zebra",
  "Which Beatle wrote and sang 'Here Comes the Sun'?": "n_sun",
  "Who is the lead singer of the Rolling Stones?": "n_lips",
  "Which British band released the album 'OK Computer' in 1997?": "n_computer",
  "Which band had a hit with 'Yellow' in 2000?": "n_nightstars",
  "Which singer had a huge hit with 'Blinding Lights' in 2020?": "n_headlights",
  "Who released the 2019 hit 'Bad Guy'?": "n_headphones",
  "Which New Zealand singer released 'Royals' in 2013?": "n_crown",
  "Which Michael Jackson album is the best-selling album of all time?": "n_glove",
  "Which family group did a young Michael Jackson sing in?": "n_vinyl",
  "Which Detroit record label was nicknamed 'Hitsville USA'?": "n_carfactory",
  "Which band did Nirvana's drummer Dave Grohl go on to front?": "n_drumkit",
  "Which Seattle band released the album 'Ten' in 1991?": "n_flannel",
  "Which is the largest instrument in the string family that is played with a bow?": "n_bow",
  "How many strings does a standard violin have?": "n_violin",
  "Which woodwind instrument is held sideways to play?": "n_airnotes",
  "Which instrument did Adolphe Sax invent?": "n_patent",
  "Which tempo marking means 'fast and lively'?": "n_metronome",
  "Which clef is also known as the G clef?": "n_staff",
  "What does a sharp sign do to a note?": "n_keys",
  "Which composer wrote 'The Blue Danube' waltz?": "n_river",
  "Which English composer wrote 'The Planets' suite?": "n_planets",
  "Which composer wrote 'Boléro', which builds in one long crescendo?": "n_snaredrum",
  "Which composer wrote the opera 'Carmen'?": "n_fan",
  "Which composer wrote the music for 'Star Wars' and 'Jaws'?": "n_baton",
  "Which singer was known as 'the Godfather of Soul'?": "n_cape",
  "Who recorded the 1971 album 'What's Going On'?": "n_peace",
  "Which Motown star had a 1972 hit with 'Superstition'?": "n_clavinet",
  "Which singer had a 1985 hit with 'Running Up That Hill'?": "n_hill",
  "Which band was fronted by Debbie Harry?": "n_neon",
  "Which musical features the song 'Memory'?": "n_streetlamp",
  "Which musical, set in France, features 'I Dreamed a Dream'?": "n_barricade",
  "Which Colombian singer sang 'Hips Don't Lie'?": "n_maracas",
  "Which Barbadian singer released 'Umbrella' in 2007?": "n_umbrella",
  "Which Spice Girl was known as 'Posh Spice'?": "n_spice",
  "Which boy band was Harry Styles part of?": "n_xstage",
  "Which city is often called the birthplace of jazz?": "n_riverboat",
  "Which US city is nicknamed 'Music City'?": "n_cowboyhat",
  "In which country did the tango begin?": "n_tangoshoes",
  "Which Spanish region is the home of flamenco?": "n_castanets",
  "Which style of Brazilian music is 'The Girl from Ipanema'?": "n_beachsun",
  "Which Irish singer had a 1990 hit with 'Nothing Compares 2 U'?": "n_tear",
  "Which Icelandic singer released the album 'Debut' in 1993?": "n_volcano",
  "Which Canadian singer released the album 'Jagged Little Pill' in 1995?": "n_pillbox",
  "Which Australian rock singer is known as 'Barnesy'?": "n_hardhat",
  "Which Australian radio station runs the 'Hottest 100' countdown?": "n_radio",
  "Which children's music group is famous for wearing coloured skivvies?": "n_skivvy",
  "Which band recorded 'Treaty' in 1991?": "n_clapsticks",
  "Which blind Yolŋu singer released the album 'Gurrumul' in 2008?": "n_guitar",
  "Which Archie Roach song tells the story of the Stolen Generations?": "n_gumtree",
  "Which Paul Kelly and Kev Carmody song tells of the Wave Hill walk-off?": "n_seedling",
  "Which Australian police drama ran on Seven from 1994 to 2006?": "n_policecap",
  "Which Australian comedy follows Kath Day-Knight and her daughter Kim?": "n_fountain",
  "Which 1997 Australian film follows the Kerrigan family fighting to save their home?": "n_house",
  "Which 1994 Australian film follows a woman from Porpoise Spit who dreams of a wedding?": "n_bouquet",
  "Which 1992 Baz Luhrmann film is set in the world of ballroom dancing?": "n_mirrorball",
  "Which 2000 Australian film is about the Parkes radio telescope and the Moon landing?": "n_dish",
  "Which 1981 Peter Weir film follows two young Australian soldiers in World War I?": "n_slouchhat",
  "Which 1975 film is about schoolgirls who vanish on Valentine's Day 1900?": "n_picnicbasket",
  "Which Australian outlaw has been played by both Mick Jagger and Heath Ledger?": "n_wanted",
  "What is the name of Bluey's little sister?": "n_balloon",
  "Which Australian TV awards are named after television pioneer John Logie Baird?": "n_oldtv",
  "Which quiz show has 'Phone a Friend' as a lifeline?": "n_phone",
  "Which film features the line 'Here's looking at you, kid'?": "n_planefog",
  "In which 1941 film is the mysterious last word 'Rosebud'?": "n_snowglobe",
  "Which 1939 film follows Scarlett O'Hara during the American Civil War?": "n_mansion",
  "Which Hitchcock film has a famous chase with a crop-dusting plane?": "n_cropduster",
  "Which 1993 film brings dinosaurs back to life using DNA?": "n_amber",
  "Which film won Best Picture at the 2024 Academy Awards?": "n_atom",
  "Who won Best Actress for 'Everything Everywhere All at Once'?": "n_googlyeye",
  "For which film did Nicole Kidman win the Best Actress Oscar?": "n_pen",
  "Which actor played Maximus in 'Gladiator' (2000)?": "n_sword",
  "Which Australian actor played the Hulk in the 2003 film 'Hulk'?": "n_fist",
  "Which Australian actor played Jake Sully in 'Avatar'?": "n_jungleleaf",
  "Which Australian director made 'Mad Max: Fury Road'?": "n_steeringwheel",
  "Which 2022 Baz Luhrmann film is about a rock-and-roll legend?": "n_goldrecord",
  "Which Pixar film is set inside the mind of a girl called Riley?": "n_mindbrain",
  "Which Pixar film features a house lifted into the sky by balloons?": "n_balloonhouse",
  "Which Pixar film is set during Mexico's Day of the Dead?": "n_marigold",
  "Which Pixar robot is left to clean up an abandoned Earth?": "n_trashcube",
  "Which Disney film is set on the island of Motunui?": "n_canoe",
  "Which Disney film is about the magical Madrigal family in Colombia?": "n_candle",
  "Which animated film series features Po, the Dragon Warrior?": "n_dumplings",
  "Which was the first Studio Ghibli film to win the Oscar for Best Animated Feature?": "n_bathhouse",
  "Which TV series follows the lawyer Jimmy McGill?": "n_briefcase",
  "Which TV comedy is set in the parks department of Pawnee, Indiana?": "n_parkbench",
  "Which sitcom follows detectives at New York's 99th Precinct?": "n_policebadge",
  "Which British sitcom is set in a Torquay hotel run by Basil?": "n_hotelbell",
  "Which British sitcom follows the Trotter brothers of Peckham?": "n_reliant",
  "Which British comedian played Mr Bean?": "n_teddy",
  "Which TV series follows a time-travelling Time Lord?": "n_clock",
  "Which TV series follows survivors of Oceanic Flight 815?": "n_lostisland",
  "Which TV series about a zombie apocalypse starred Andrew Lincoln as Rick Grimes?": "n_roadsign",
  "Which HBO series is based on a 2013 video game about a fungal pandemic?": "n_mushroom",
  "Which Netflix series is about a deadly contest built on children's games in South Korea?": "n_dalgona",
  "Which TV series follows the Shelby crime family in Birmingham?": "n_whiskey",
  "Which TV drama follows a New Jersey mob boss who sees a therapist?": "n_couch",
  "Which drama follows the aristocratic Crawley family and their servants?": "n_servicebell",
  "Which Netflix period drama is based on Julia Quinn's novels?": "n_teacup",
  "Which reality show has contestants split into tribes and voted out?": "n_tribetorch",
  "Which reality show watches housemates around the clock and evicts them one by one?": "n_camera",
  "Which Australian reality show has couples renovating houses for auction?": "n_paintroller",
  "Which Australian cooking show is known for its 'pressure test'?": "n_chefhat",
  "Which baking show names a 'Star Baker' each week?": "n_cake",
  "Which game show's host tells contestants to 'Come on down!'?": "n_pricetag",
  "On which game show do contestants buy vowels?": "n_letterboard",
  "Which ABC music quiz show was hosted by Adam Hills?": "n_tambourine",
  "Which ABC quiz show is hosted by Tom Gleeson?": "n_buzzer",
  "Which ABC show about advertising is hosted by Wil Anderson?": "n_billboard",
  "Which Australian kids' series based on Paul Jennings stories is set in a lighthouse?": "n_lighthouse",
  "In 'Skippy the Bush Kangaroo', what was the name of the national park?": "n_rangerhat",
  "Which British intelligence service does James Bond work for?": "n_martini",
  "Which actor played Harry Potter in the films?": "n_glasses",
  "Which actress played Hermione Granger in the 'Harry Potter' films?": "n_spellbook",
  "Which superhero comes from the planet Krypton?": "n_crystal",
  "Who played Spider-Man in 'Spider-Man: Homecoming' (2017)?": "n_spiderweb",
  "Which Marvel villain hunts for the six Infinity Stones?": "n_gems",
  "Which sitcom follows the Pritchett, Dunphy and Tucker-Pritchett households?": "n_familyphoto",
  "Which sitcom follows Jerry, George, Elaine and Kramer?": "n_cereal",
  "Which sitcom is set in a Boston bar 'where everybody knows your name'?": "n_beertap",
  "Which Australian crime drama about Melbourne's gangland war first aired in 2008?": "n_evidencetape",
  "Which Australian prison drama is a reboot of 'Prisoner'?": "n_cellkeys",
  "Which ABC drama stars Richard Roxburgh as a chaotic Sydney barrister?": "n_wig",
  "Which streaming service makes 'Stranger Things'?": "n_popcorn",
  "Which author wrote 'Charlie and the Chocolate Factory'?": "n_chocbar",
  "Who wrote 'The Cat in the Hat'?": "n_stripehat",
  "Which Australian author wrote 'Possum Magic'?": "n_possum",
  "Who created the gumnut babies Snugglepot and Cuddlepie?": "n_gumnut",
  "Which Australian author and illustrator created the alphabet book 'Animalia'?": "n_alphabet",
  "Who wrote 'The Lord of the Rings'?": "n_goldring",
  "Who wrote 'The Lion, the Witch and the Wardrobe'?": "n_wardrobe",
  "Who wrote 'Alice's Adventures in Wonderland'?": "n_pocketwatch",
  "Who wrote 'Peter Pan'?": "n_hook",
  "Who created Winnie-the-Pooh?": "n_honeypot",
  "Who wrote 'The Tale of Peter Rabbit'?": "n_carrot",
  "Who wrote 'The Great Gatsby'?": "n_greenlight",
  "Who wrote 'To Kill a Mockingbird'?": "n_oaktree",
  "Who wrote 'Moby-Dick'?": "n_harpoon",
  "Who wrote 'Frankenstein'?": "n_lightning",
  "Who wrote 'Dracula'?": "n_bat",
  "Who wrote 'A Christmas Carol'?": "n_xmaspud",
  "Who wrote the novel 'Wuthering Heights'?": "n_moor",
  "Which Australian author wrote 'The Thorn Birds'?": "n_rosethorn",
  "Which Australian author wrote 'Schindler's Ark'?": "n_typewriter",
  "Which French artist painted water lilies in his garden at Giverny?": "n_waterlily",
  "Which American pop artist painted Campbell's soup cans?": "n_soupcan",
  "Which American artist was famous for dripping paint onto canvases on the floor?": "n_paintdrips",
  "Which Australian artist painted a famous series about Ned Kelly?": "n_paintbrush",
  "Which Arrernte artist is famous for watercolours of Central Australia?": "n_ghostgum",
  "Which Dutch artist painted 'The Night Watch'?": "n_musket",
  "Which Mexican artist is famous for her bold self-portraits?": "n_flowercrown",
  "Which Paris museum displays the 'Mona Lisa'?": "n_frame",
  "Which year is written MMXXVI in Roman numerals?": "n_tablet",
  "How many sides does a heptagon have?": "n_heptagon",
  "How many sides does the Australian 50-cent coin have?": "n_coin50",
  "In 1988, which country issued the world's first polymer banknote?": "n_banknote",
  "Which Australian coin shows a platypus?": "n_coin20",
  "In classic Monopoly, how much money do you collect for passing GO?": "n_gosquare",
  "What is another name for noughts and crosses?": "n_grid",
  "Which game has players ask questions like 'Is your person wearing glasses?'": "n_flipboard",
  "Which game has players pull wooden blocks from a tower without knocking it over?": "n_blocktower",
  "What is the main ingredient in a traditional bush damper?": "n_campfire",
  "Which country does feta cheese come from?": "n_cheesecube",
  "Which Italian dessert is made with coffee-soaked sponge fingers and mascarpone?": "n_coffeecup",
  "Which fruit is dried to make raisins?": "n_raisinbox",
  "Which nut is the main ingredient of marzipan?": "n_marzipan",
  "Which nut is the main flavour in Nutella?": "n_spreadjar",
  "The macadamia nut is native to which country?": "n_macadamia",
  "Which yellow spice gives many curries their colour?": "n_spicespoon",
  "Which drink is made by fermenting apple juice?": "n_apple",
  "Which spirit is made from the blue agave plant?": "n_agave",
  "Which spirit gets its main flavour from juniper berries?": "n_juniper",
  "What is a Hills Hoist?": "n_backyard",
  "In Australian slang, what is the 'arvo'?": "n_speech",
  "What is an 'Esky'?": "n_beachday",
  "What does 'RSVP' on an invitation stand for?": "n_envelope",
  "What does 'e.g.' stand for?": "n_pointer",
  "What is the international Morse code distress signal?": "n_lifebuoy",
  "Which colour is at the top of a standard vertical traffic light?": "n_traffic",
  "What is the '#' symbol called?": "n_keyhash",
  "What is the '&' symbol called?": "n_keyamp",
  "What is the word for a word that sounds like what it describes, such as 'buzz'?": "n_bee",
  "On which date is Boxing Day?": "n_boxingbox",
  "What is Pancake Day also called?": "n_pancake",
  "How many animals are in the Chinese zodiac?": "n_lantern",
  "What is the birthstone for May?": "n_ringbox",
  "What is Australia's national gemstone?": "n_mineshaft",
  "What is a 'googol'?": "n_bignum",
  "How many seconds are in an hour?": "n_wallclock",
  "Who founded Amazon?": "n_parcel",
  "Who co-founded Facebook in 2004?": "n_thumbsup",
  "Which company was founded by Larry Page and Sergey Brin?": "n_searchbar",
  "Which Australian design website was co-founded by Melanie Perkins?": "n_palette",
  "In Australian slang, what is a 'bludger'?": "n_hammock",
  "What is a sausage sizzle sausage traditionally served on?": "n_sausage",
  "On which day of the week are Australian federal elections held?": "n_ballot2",
  "Who designed the Aboriginal flag?": "n_flagsun",
  "Which Babylonian king created one of the earliest written law codes?": "n_stele",
  "Which ancient people developed cuneiform, one of the first writing systems?": "n_claytablet",
  "Which Persian king founded the Achaemenid Empire?": "n_persgate",
  "In which Greek place were the ancient Olympic Games held?": "n_olivewreath",
  "Which Greek philosopher was sentenced to death by drinking hemlock?": "n_goblet",
  "Which Greek mathematician reportedly shouted 'Eureka!' in his bath?": "n_bathtub",
  "Which gladiator led a great slave revolt against Rome in 73 BC?": "n_chainsnap",
  "Which Roman emperor is said to have 'fiddled while Rome burned'?": "n_lyre",
  "Which Frankish king was crowned Emperor of the Romans on Christmas Day 800?": "n_ironcrown",
  "Which Muslim leader recaptured Jerusalem from the Crusaders in 1187?": "n_scimitar",
  "Which English king was known as 'the Lionheart'?": "n_lionshield",
  "Which Ottoman sultan conquered Constantinople in 1453?": "n_citywall",
  "Which Chinese dynasty built Beijing's Forbidden City?": "n_pagoda",
  "What were Japan's hereditary warrior class called?": "n_blossom",
  "Which Mughal emperor built the Taj Mahal?": "n_dome",
  "Which Spanish conquistador conquered the Aztec Empire?": "n_galleon",
  "Which Spanish conquistador conquered the Inca Empire?": "n_goldroom",
  "Which Italian astronomer was put on trial in 1633 for saying the Earth moves round the Sun?": "n_galscope",
  "Which English king was executed in 1649?": "n_crownfall",
  "Which French king was known as 'the Sun King'?": "n_sunface",
  "Which German-born empress ruled Russia from 1762 to 1796?": "n_doubleeagle",
  "In which year did the American colonies declare independence?": "n_libertybell",
  "Which British king reigned when the American colonies were lost?": "n_crownsplit",
  "Which Prussian statesman led the unification of Germany in 1871?": "n_spikehelmet",
  "Which Italian general led the 'Redshirts' in the fight to unify Italy?": "n_redshirt",
  "At which World War I battle did Britain suffer about 57,000 casualties on the first day?": "n_poppy",
  "At what time on 11 November 1918 did the World War I armistice take effect?": "n_peacedove",
  "Which flu pandemic began in 1918?": "n_mask",
  "What was the 1920 to 1933 ban on alcohol in the US called?": "n_barrel",
  "In which year did Adolf Hitler become Chancellor of Germany?": "n_chancellery",
  "From which French beach were over 300,000 Allied troops rescued in 1940?": "n_littleboat",
  "Which 1940 air campaign saw the RAF fight off the German air force?": "n_spitfire",
  "Which 1942 to 1943 battle on the Volga River was a turning point against Germany?": "n_snowcity",
  "At which 1942 naval battle did the US sink four Japanese aircraft carriers?": "n_carrier",
  "On which date is VE Day, marking victory in Europe?": "n_bunting",
  "In which German city were leading Nazis put on trial after World War II?": "n_gavel",
  "What was the US plan to rebuild Western Europe after World War II called?": "n_aidcrate",
  "In which year did India gain independence from Britain?": "n_spinningwheel",
  "Who became India's first Prime Minister in 1947?": "n_rosebud",
  "Which war was fought from 1950 to 1953 on a divided peninsula in East Asia?": "n_dividedmap",
  "Whose refusal to give up a bus seat in 1955 sparked the Montgomery bus boycott?": "n_busseat",
  "In which year did Britain hand Hong Kong back to China?": "n_skyline",
  "In which year did euro notes and coins come into circulation?": "n_eurocoin",
  "In which year did the UK vote in a referendum to leave the European Union?": "n_clocktower",
  "Which Soviet leader introduced 'glasnost' and 'perestroika'?": "n_opendoor",
  "On which date did the First Fleet land at Sydney Cove?": "n_longboat",
  "Which three explorers crossed the Blue Mountains in 1813?": "n_mountains",
  "Which navigator first sailed right around Australia and popularised its name?": "n_shipcat",
  "Which two explorers walked from Sydney to Port Phillip Bay in 1824?": "n_bootprints",
  "Which Tasmanian site was a notorious convict prison from 1830 to 1877?": "n_prisonbars",
  "In which year did South Australian women win the vote and the right to stand for parliament?": "n_sash",
  "Which line, finished in 1872, linked Adelaide and Darwin by telegraph?": "n_telegraph",
  "Which company's coaches carried mail and passengers across Australia's goldfields?": "n_stagecoach",
  "Which huge hydro-electric project was built in NSW from 1949 to 1974?": "n_dam",
  "On which date did Australia switch to decimal currency?": "n_coinjar",
  "Which cyclone destroyed much of Darwin on Christmas Day 1974?": "n_cyclone",
  "In which year was Uluru handed back to its Traditional Owners?": "n_bigrock",
  "Which 1932 to 1933 cricket tour caused a row between England and Australia?": "n_cricketball",
  "Which policy restricted non-European migration to Australia from 1901?": "n_gangplank",
  "What were British migrants who paid £10 to move to Australia nicknamed?": "n_suitcase",
  "Which 1983 bushfires struck Victoria and South Australia on one day?": "n_fire",
  "Which ancient city did the Greeks capture using a wooden horse?": "n_woodenhorse",
  "For which pharaoh was the Great Pyramid of Giza built?": "n_pyramid",
  "Who wrote the ancient Chinese book 'The Art of War'?": "n_bamboo",
  "Which Chinese philosopher taught respect for family, elders and rulers?": "n_inkbrush",
  "Which Indian emperor turned to Buddhism after the bloody Kalinga war?": "n_chakra",
  "Which English king is said to have burned some cakes while hiding from the Vikings?": "n_burntcakes",
  "Which king is said to have ordered the tide to stop, to show the limits of his power?": "n_tide",
  "Which English king was killed at the Battle of Hastings?": "n_tapestry",
  "Who was the first woman to travel into space?": "n_vostok",
  "Who was the mother of Queen Elizabeth I?": "n_rosecrown",
  "Who became the first Aboriginal member of the Australian Parliament, in 1971?": "n_redbench",
  "What did the ancient Romans call the Mediterranean Sea?": "n_galley",
  "What is the chemical symbol for copper?": "n_copperpipe",
  "What is the chemical symbol for tin?": "n_tincan",
  "What is the chemical symbol for mercury?": "n_droplet",
  "Which element has the chemical symbol W?": "n_bulbfilament",
  "Which gas makes fizzy drinks fizzy?": "n_sodabottle",
  "What is rust, chemically?": "n_rustynail",
  "What is the most abundant metal in the Earth's crust?": "n_crustlayer",
  "Which acid is found in your stomach?": "n_acidstomach",
  "Chalk is mainly made of which compound?": "n_chalkboard",
  "What is the 'lead' in a pencil actually made of?": "n_graphpencil",
  "What does a pH below 7 mean?": "n_phscale",
  "Which is the lightest metal?": "n_feather",
  "What is the SI unit of energy?": "n_flame",
  "What is the SI unit of electric current?": "n_wire",
  "Which unit measures electrical voltage?": "n_plugsocket",
  "Which colour of visible light has the longest wavelength?": "n_prism",
  "What can split white light into the colours of the rainbow?": "n_rainbow",
  "What is a material that does not let electricity flow easily called?": "n_plugcable",
  "Which of these metals is strongly attracted to a magnet?": "n_magnet",
  "Who is credited with inventing the World Wide Web?": "n_globeweb",
  "What does 'GPS' stand for?": "n_satellite",
  "What does 'LED' stand for?": "n_led",
  "Who discovered X-rays in 1895?": "n_xrayhand",
  "Which scientist discovered the electron in 1897?": "n_cathode",
  "Which New Zealand-born scientist discovered the atomic nucleus?": "n_goldfoil",
  "Who wrote the bestselling science book 'A Brief History of Time'?": "n_bookstars",
  "Which naturalist presented the 1979 TV series 'Life on Earth'?": "n_binoculars",
  "Which Hobart-born scientist shared a Nobel Prize in 2009 for work on telomeres?": "n_chromosome",
  "Which Australian scientist co-developed the vaccine against cervical cancer?": "n_syringe",
  "Which Australian surgeon helped invent 'spray-on skin' for burns?": "n_spraybottle",
  "Which Adelaide-born scientist helped turn penicillin into a usable medicine?": "n_petridish",
  "What is a group of whales called?": "n_whaletail",
  "Which animal has the largest eyes in the animal kingdom?": "n_deepsea",
  "What do koalas mainly eat?": "n_koala",
  "What is a group of kangaroos called?": "n_kangaroos",
  "Which is Australia's tallest native bird?": "n_bigfeet",
  "Which Australian bird is famous for mimicking sounds like chainsaws and camera shutters?": "n_chainsaw",
  "Which is the largest predatory fish in the sea?": "n_fin",
  "Which animals are the closest living relatives of humans?": "n_bananas",
  "How many chambers does a cow's stomach have?": "n_cow",
  "What is a baby owl called?": "n_owl",
  "Which bird is the fastest in a dive?": "n_dive",
  "Which bird has the largest wingspan?": "n_albatross",
  "Roughly how much blood is in an adult human body?": "n_bloodbag",
  "Which organ stores bile?": "n_pearorgan",
  "What is your 'funny bone' actually?": "n_elbow",
  "In which part of the body is the cochlea?": "n_snail",
  "What are the tiny air sacs in the lungs called?": "n_airsacs",
  "Which vitamin helps blood to clot?": "n_leafygreens",
  "What is the loss of water vapour through a plant's leaves called?": "n_leafdrops",
  "What are plants that live for more than two years called?": "n_flowerpot",
  "Which kind of tree is the tallest in the world?": "n_redwood",
  "What kind of plant is a Venus flytrap?": "n_flytrap",
  "Which former planet was reclassified as a dwarf planet in 2006?": "n_dwarfplanet",
  "Which planet has a day that is longer than its year?": "n_spinplanet",
  "What are 'shooting stars' really?": "n_shootingstar",
  "Which space probe was the first to leave the Sun's bubble of influence, the heliosphere?": "n_probe",
  "What is the name of the star system closest to the Sun?": "n_twostars",
  "What colour are the hottest stars?": "n_starhot",
  "What is the boundary around a black hole, beyond which nothing can escape, called?": "n_blackhole2",
  "What mainly causes the ocean's tides?": "n_moonwave",
  "What is the day with the fewest hours of daylight called?": "n_shortday",
  "What are rocks changed by great heat and pressure called?": "n_marble",
  "A ruby is a red form of which mineral?": "n_gemcut",
  "How many bones are in a shark's skeleton?": "n_sharkskeleton",
  "What do bats use to find their way in the dark?": "n_darkbat",
  "Which animal is thought to make the loudest sound of any?": "n_whaleclick",
  "What is the clear jelly that fills most of the eyeball called?": "n_eyeball",
  "Which Australian animal has a fluorescent glow under UV light?": "n_uvlamp",
  "What is the unit of measurement for the loudness of sound?": "n_speaker2",
  "What are animals that eat both plants and meat called?": "n_forkleaf",
  "Which butterfly-shaped gland in the neck helps control the body's metabolism?": "n_neckgland",
  "Which of these does a jellyfish not have?": "n_jellyfish",
};
