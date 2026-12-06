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
};
