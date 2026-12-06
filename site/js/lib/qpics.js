/* One drawing per question (Kevin, 2026-12-06: "When a new question is added, it has to have an image done for it").
   Keyed by the exact text the game shows (q.q, a Lie Detector statement, an Odd One Out set joined with spaces, or
   "record " + a decade clue). Each drawing shows what the question is about, never the answer.
   Same conventions as comic.js motifs: centred on 0,0 at about ±110, colours by key so the casino looks can recolour
   them. tests/pictures.mjs fails when a question has no drawing and isn't on the backlog (tests/pictures-todo.json). */

const BASE = { red: "#e0402f", yellow: "#ffd23f", blue: "#3d7fd1", sky: "#9fd3f0", cream: "#fff6d8", green: "#3fae6a", orange: "#f28c28",
  purple: "#8a5cc7", pink: "#f27fb2", grey: "#b9b9be", dark: "#2a2a30", brown: "#9a6234", white: "#ffffff", gold: "#f2c23a", teal: "#2fb3a0" };
const ring = (cx, cy, r) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
const star = (cx, cy, r, k = 5, inner = .45) => "M" + Array.from({ length: k * 2 }, (_, i) => { const a = Math.PI * i / k - Math.PI / 2, rr = i % 2 ? r * inner : r; return `${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`; }).join(" L") + " Z";
const twinkle = (x, y, k) => `M${x} ${y - k} l0 ${2 * k} M${x - k} ${y} l${2 * k} 0`;
const T = (x, y, s, fill, txt, extra = "") => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${s}" fill="${fill}" ${extra}>${txt}</text>`;

/* Shared little pieces */
const leaf = (o, C, x, y, r, s = 1) => `<path d="M0 0 Q10 -12 24 0 Q10 12 0 0 Z" transform="translate(${x} ${y}) rotate(${r}) scale(${s})" ${o(C.green, 3)}/>`;
const crow = (o, C, x, y, s = 1, f = 1) => `<g transform="translate(${x} ${y}) scale(${s * f} ${s})"><path d="M-24 4 L-56 20 L-52 8 L-58 2 Z" ${o(C.dark, 4)}/><ellipse cx="-4" cy="0" rx="26" ry="16" ${o(C.dark, 4)}/><path d="M-22 -4 Q0 -16 16 -4 Q4 10 -30 10 Z" ${o(C.grey, 3)}/>
  <circle cx="20" cy="-12" r="11" ${o(C.dark, 4)}/><path d="M29 -14 L42 -9 L29 -6 Z" ${o(C.gold, 3)}/><circle cx="23" cy="-14" r="2.6" fill="#fff"/><path d="M-6 16 L-8 28 M4 16 L4 28" ${o("none", 4)}/></g>`;

const D = {
  /* ---------- examples Kevin saw (2026-12-06) ---------- */
  rings: (o, ln, C) => `<path fill-rule="evenodd" d="${ring(-30, 24, 54)} ${ring(-30, 24, 40)}" ${o(C.gold)}/>
    <path fill-rule="evenodd" d="${ring(32, 24, 54)} ${ring(32, 24, 40)}" ${o(C.gold)}/>
    <path d="M-22 -28 A54 54 0 0 1 4 -18 L-2 -6 A40 40 0 0 0 -22 -14 Z" ${o(C.gold, 4)}/>
    <path d="M14 -66 L50 -66 L62 -52 L32 -20 L2 -52 Z" ${o(C.white)}/><path d="M2 -52 L62 -52 M24 -66 L18 -52 L32 -20 L46 -52 L40 -66" ${ln(3)}/>
    <path d="M-80 -60 l0 -16 M-88 -68 l16 0 M84 -10 l0 -14 M77 -17 l14 0" ${ln(4)}/>`,
  helmet: (o, ln, C) => `<path d="M-62 -40 Q0 -150 62 -40 L46 -40 Q0 -114 -46 -40 Z" ${o(C.red)}/>${[-0.8, -0.5, -0.2, 0.2, 0.5, 0.8].map((t) => `<path d="M${(t * 46).toFixed(1)} ${(-40 - (1 - t * t) * 37).toFixed(1)} L${(t * 62).toFixed(1)} ${(-40 - (1 - t * t) * 55).toFixed(1)}" ${ln(3)}/>`).join("")}
    <rect x="-10" y="-62" width="20" height="16" ${o(C.gold, 4)}/>
    <path d="M-64 20 Q-66 -56 0 -58 Q66 -56 64 20 Z" ${o(C.gold)}/><path d="M0 -58 L0 14" ${ln(5)}/>
    <rect x="-74" y="12" width="148" height="18" rx="6" ${o(C.gold)}/>
    <path d="M-58 30 L-26 30 L-30 90 L-56 80 Z" ${o(C.gold)}/><path d="M58 30 L26 30 L30 90 L56 80 Z" ${o(C.gold)}/>
    <circle cx="-42" cy="52" r="5" fill="#000"/><circle cx="42" cy="52" r="5" fill="#000"/>`,
  charter: (o, ln, C) => `<rect x="-62" y="-84" width="124" height="150" rx="4" ${o(C.cream)}/>
    <rect x="-74" y="-98" width="148" height="24" rx="12" ${o(C.cream)}/><rect x="-74" y="58" width="148" height="24" rx="12" ${o(C.cream)}/>
    ${[-56, -40, -24, -8, 8, 24].map((y, i) => `<path d="M-44 ${y} L${i % 2 ? 30 : 44} ${y}" ${ln(4)}/>`).join("")}
    <path d="M-2 82 L-14 112 M6 82 L20 110" ${ln(6)}/><circle cx="4" cy="98" r="20" ${o(C.red)}/><path d="M-6 96 L4 88 L14 96 L4 106 Z" ${ln(3)}/>
    <path d="M48 -40 Q90 -100 120 -126 Q110 -86 60 -30 Z" ${o(C.white)}/><path d="M38 -20 L116 -120" ${ln(4)}/>`,
  wall: (o, ln, C) => `<path d="M-120 90 L-120 70 Q-70 10 -10 28 Q50 46 120 -6 L120 90 Z" ${o(C.green)}/>
    <path d="M-120 62 Q-70 2 -10 20 Q50 38 120 -14" ${ln(30)}/><path d="M-120 62 Q-70 2 -10 20 Q50 38 120 -14" fill="none" stroke="${C.gold}" stroke-width="22" stroke-linecap="round"/>
    ${[[[-120, 62], [-70, 2], [-10, 20]], [[-10, 20], [50, 38], [120, -14]]].flatMap(([p0, p1, p2]) => [.15, .35, .55, .75, .95].map((t) => [(1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1] - 6])).filter(([x]) => x < -34 || x > 32).map(([x, y]) => `<rect x="${(x - 5).toFixed(1)}" y="${(y - 12).toFixed(1)}" width="10" height="10" ${o(C.gold, 3)}/>`).join("")}
    <rect x="-28" y="-54" width="54" height="66" ${o(C.gold)}/>${[-28, -10, 8].map((x) => `<rect x="${x}" y="-68" width="12" height="14" ${o(C.gold, 4)}/>`).join("")}
    <path d="M-10 12 L-10 -10 Q-1 -24 8 -10 L8 12 Z" fill="#000"/>`,
  warp: (o, ln, C) => `${[[120, 34, 30], [92, 26, 40], [66, 18, 50], [42, 11, 58], [22, 6, 64]].map(([rx, ry, cy]) => `<ellipse cx="0" cy="${cy}" rx="${rx}" ry="${ry}" ${ln(3)}/>`).join("")}
    ${[-120, -60, 0, 60, 120].map((x) => `<path d="M${x} 30 Q${x * .3} 44 ${x * .12} 66" ${ln(3)}/>`).join("")}
    <ellipse cx="0" cy="-20" rx="100" ry="22" fill="none" stroke="${C.gold}" stroke-width="4" stroke-dasharray="10 8"/>
    <circle cx="0" cy="-26" r="40" ${o(C.orange)}/><path d="M-28 -40 Q0 -30 28 -42" ${ln(4)}/><circle cx="88" cy="-30" r="13" ${o(C.cream)}/>`,
  goldbars: (o, ln, C) => { const bar = (x, y) => `<path d="M${x} ${y} L${x + 72} ${y} L${x + 62} ${y - 26} L${x + 10} ${y - 26} Z" ${o(C.gold)}/><path d="M${x + 14} ${y - 20} L${x + 58} ${y - 20}" ${ln(3, C.white)}/>`;
    return bar(-114, 70) + bar(-36, 70) + bar(42, 70) + bar(-75, 40) + bar(3, 40) + bar(-36, 10) +
      `<path d="M-90 -40 l0 -22 M-101 -51 l22 0 M70 -30 l0 -18 M61 -39 l18 0 M10 -60 l0 -14 M3 -67 l14 0" ${ln(4)}/>`; },
  kilimanjaro: (o, ln, C) => `<circle cx="64" cy="-56" r="26" ${o(C.yellow)}/>
    <path d="M-120 76 L-36 -40 Q0 -54 36 -40 L120 76 Z" ${o(C.brown)}/>
    <path d="M-36 -40 Q0 -54 36 -40 L50 -20 L30 -28 L16 -14 L2 -28 L-12 -14 L-26 -28 L-50 -20 Z" ${o(C.white)}/>
    <path d="M-120 78 L120 78" ${ln(6)}/><path d="M-96 78 L-96 44 M-96 54 L-110 40 M-96 50 L-82 38" ${ln(6)}/>
    <ellipse cx="-96" cy="36" rx="34" ry="9" ${o(C.green)}/>`,
  lake: (o, ln, C) => `<path d="M-120 -20 L-92 -60 L-66 -20 Z M62 -20 L92 -70 L120 -20 Z" ${o(C.green)}/>
    <path d="M-112 -20 L112 -20 Q104 100 0 104 Q-104 100 -112 -20 Z" ${o(C.blue)}/>
    <path d="M-104 -6 Q-80 -14 -56 -6 T-8 -6 T40 -6 T88 -6" ${ln(3, C.white)}/>
    <path d="M-58 -20 L-14 -20 L-22 -8 L-50 -8 Z" ${o(C.red)}/><path d="M-36 -20 L-36 -50 L-16 -26 Z" ${o(C.cream)}/>
    <path d="M-30 -8 L-30 72" stroke="${C.white}" stroke-width="3" stroke-dasharray="6 5"/>
    <path d="M-30 70 L-30 92 M-44 84 Q-30 98 -16 84 M-38 74 L-22 74" ${ln(5)}/><circle cx="-30" cy="68" r="5" ${o(C.grey, 3)}/>
    ${[10, 34, 58, 82].map((y) => `<path d="M80 ${y} L96 ${y}" ${ln(3, C.white)}/>`).join("")}`,
  stumps: (o, ln, C) => `${[-30, -6, 18].map((x) => `<rect x="${x}" y="-50" width="12" height="140" rx="4" ${o(C.cream)}/>`).join("")}
    <rect x="-42" y="-78" width="30" height="9" rx="4" transform="rotate(-28 -27 -74)" ${o(C.brown, 4)}/><rect x="10" y="-92" width="30" height="9" rx="4" transform="rotate(22 25 -88)" ${o(C.brown, 4)}/>
    <path d="M-120 -16 L-86 -16 M-116 0 L-84 0 M-112 16 L-86 16" ${ln(4)}/>
    <circle cx="-62" cy="0" r="20" ${o(C.red)}/><path d="M-70 -17 Q-58 0 -70 17 M-64 -19 Q-52 0 -64 19" ${ln(2.5, C.white)}/>
    <path d="M-38 -26 l-6 -14 M-30 -30 l2 -16 M-24 -22 l12 -10" ${ln(4)}/>`,
  seasons: (o, ln, C) => `<g transform="translate(0 16) scale(1.1) rotate(-24)"><rect x="-5" y="-112" width="10" height="70" ${o(C.dark, 4)}/><circle cx="0" cy="-116" r="9" ${o(C.brown, 4)}/>
    <path d="M0 -40 C30 -40 34 -20 24 -6 C40 4 44 40 0 46 C-44 40 -40 4 -24 -6 C-34 -20 -30 -40 0 -40 Z" ${o(C.brown)}/>
    <path d="M-14 0 q-4 10 0 20 M14 0 q4 10 0 20" ${ln(3)}/><rect x="-12" y="22" width="24" height="5" ${o(C.cream, 3)}/>
    <path d="M-4 -106 L-4 40 M4 -106 L4 40" ${ln(1.6, C.cream)}/></g>
    <g transform="translate(-84 -70)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-11" rx="8" ry="12" transform="rotate(${a})" ${o(C.pink, 3)}/>`).join("")}<circle r="6" ${o(C.yellow, 3)}/></g>
    <g transform="translate(86 -72)">${Array.from({ length: 8 }, (_, i) => `<path d="M0 -24 L0 -32" transform="rotate(${i * 45})" ${ln(4)}/>`).join("")}<circle r="16" ${o(C.yellow)}/></g>
    <g transform="translate(86 72) rotate(30)"><path d="M0 -22 Q20 -6 0 22 Q-20 -6 0 -22 Z" ${o(C.orange)}/><path d="M0 -18 L0 26" ${ln(3)}/></g>
    <g transform="translate(-86 72)">${[0, 60, 120].map((a) => `<path d="M0 -20 L0 20 M-6 -14 L0 -8 L6 -14 M-6 14 L0 8 L6 14" transform="rotate(${a})" ${ln(4, C.sky)}/>`).join("")}</g>`,

  /* ---------- batch 1: general knowledge ---------- */
  leapday: (o, ln, C) => `<rect x="-78" y="-92" width="132" height="150" rx="10" ${o(C.cream)}/><path d="M-78 -82 Q-78 -92 -68 -92 L44 -92 Q54 -92 54 -82 L54 -54 L-78 -54 Z" ${o(C.red)}/>
    ${[-50, -12, 26].map((x) => `<rect x="${x - 4}" y="-104" width="8" height="22" rx="4" ${o(C.grey, 3)}/>`).join("")}
    ${T(-12, -64, 24, C.white, "FEB")}${T(-12, 30, 64, C.dark, "29")}
    <g transform="translate(70 52) rotate(-24)"><path d="M-34 4 Q-58 24 -40 34 L-20 18" ${o(C.green, 4)}/><ellipse cx="0" cy="0" rx="34" ry="22" ${o(C.green)}/>
    <circle cx="16" cy="-20" r="10" ${o(C.green, 4)}/><circle cx="16" cy="-20" r="5" ${o(C.white, 2)}/><circle cx="18" cy="-20" r="2.4" fill="#000"/>
    <path d="M24 4 Q34 10 26 14" ${ln(3)}/><path d="M10 18 L20 34 L30 34" ${ln(5)}/></g>
    <path d="M90 -20 Q110 -40 112 -70 M100 -6 Q124 -20 132 -40" stroke="${C.white}" stroke-width="3" stroke-dasharray="5 6" fill="none" stroke-linecap="round"/>`,
  paints: (o, ln, C) => { const tube = (c, tx, r) => `<g transform="translate(${tx} -36) rotate(${r})"><path d="M-22 -56 L22 -56 L16 20 L-16 20 Z" ${o(C.grey)}/><rect x="-24" y="-64" width="48" height="10" rx="3" ${o(C.grey, 4)}/>
      <rect x="-15" y="-36" width="30" height="34" rx="3" ${o(c, 4)}/><rect x="-9" y="20" width="18" height="14" rx="3" ${o(C.dark, 4)}/></g>`;
    return `${tube(C.blue, -64, -32)}${tube(C.yellow, 64, 32)}
    <path d="M-56 40 Q-80 30 -72 56 Q-64 80 -38 70 Q-20 62 -30 46 Q-40 34 -56 40 Z" ${o(C.blue)}/>
    <path d="M56 40 Q80 30 72 56 Q64 80 38 70 Q20 62 30 46 Q40 34 56 40 Z" ${o(C.yellow)}/>
    <path d="M-8 58 L8 58 M0 50 L0 66" ${ln(5)}/>
    <path d="${star(0, 104, 24, 7, .6)}" ${o(C.cream, 4)}/>${T(0, 114, 26, C.dark, "?")}`; },
  geometry: (o, ln, C) => `<path d="M-110 60 A80 80 0 0 1 50 60 Z" ${o(C.sky)}/><path d="M-80 60 A50 50 0 0 1 20 60 Z" ${o(C.cream, 4)}/>
    ${Array.from({ length: 11 }, (_, i) => { const a = Math.PI - i * Math.PI / 10, x = -30 + Math.cos(a) * 80, y = 60 - Math.sin(a) * 80, x2 = -30 + Math.cos(a) * 68, y2 = 60 - Math.sin(a) * 68; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" ${ln(3)}/>`; }).join("")}
    <path d="M28 -96 L112 66 L28 66 Z M48 -30 L48 46 L86 46 Z" fill-rule="evenodd" ${o(C.yellow)}/>
    <g transform="translate(-40 -40) rotate(-35)"><rect x="-70" y="-10" width="120" height="20" ${o(C.orange)}/><path d="M50 -10 L76 0 L50 10 Z" ${o(C.cream, 4)}/><path d="M68 -3 L76 0 L68 3 Z" fill="${C.dark}"/><rect x="-86" y="-10" width="16" height="20" rx="4" ${o(C.pink, 4)}/></g>`,
  ocean: (o, ln, C) => `<circle cx="-70" cy="-64" r="26" ${o(C.yellow)}/>
    <path d="M10 10 Q4 -36 28 -66 Q36 -40 60 -60 Q56 -30 40 -12 Q34 4 34 14 Z" ${o(C.dark)}/>
    <path d="M-120 20 Q-100 0 -80 20 T-40 20 T0 20 T40 20 T80 20 T120 20 L120 100 L-120 100 Z" ${o(C.blue)}/>
    <path d="M-120 56 Q-100 36 -80 56 T-40 56 T0 56 T40 56 T80 56 T120 56 L120 100 L-120 100 Z" ${o(C.teal)}/>
    <path d="M-100 34 q10 -8 20 0 M30 72 q10 -8 20 0 M-60 80 q10 -8 20 0" ${ln(3, C.white)}/>
    <path d="M28 -66 q-6 -12 -2 -24 M60 -60 q6 -12 2 -24" ${ln(3, C.sky)}/>`,
  dip: (o, ln, C) => `<path d="M-30 -30 L-6 -104 L10 -30 Z" ${o(C.yellow)}/><path d="M12 -30 L56 -96 L44 -26 Z" ${o(C.yellow)}/><path d="M-60 -24 L-84 -88 L-38 -34 Z" ${o(C.yellow)}/>
    <path d="M-96 -30 Q-80 -60 -40 -46 Q0 -66 40 -48 Q84 -60 96 -30 Z" ${o(C.green)}/>
    <circle cx="-30" cy="-40" r="4" fill="${C.red}"/><circle cx="20" cy="-44" r="4" fill="${C.red}"/><circle cx="50" cy="-38" r="3" fill="${C.cream}"/>
    <path d="M-110 -30 L110 -30 Q100 50 60 70 L-60 70 Q-100 50 -110 -30 Z" ${o(C.orange)}/><path d="M-60 70 L-50 90 L50 90 L60 70" ${o(C.brown, 5)}/>
    <path d="M-96 0 L96 0 M-80 30 L80 30" ${ln(4, C.cream)}/>`,
  castle: (o, ln, C) => `<path d="M-60 -50 L-60 -110 L-20 -90 L-60 -80" ${o(C.red, 4)}/><path d="M-60 -50 L-60 -112" ${ln(4)}/>
    <path d="M-100 90 L-100 -40 L-80 -40 L-80 -54 L-66 -54 L-66 -40 L-54 -40 L-54 -54 L-40 -54 L-40 -40 L-20 -40 L-20 -10 L20 -10 L20 -40 L40 -40 L40 -54 L54 -54 L54 -40 L66 -40 L66 -54 L80 -54 L80 -40 L100 -40 L100 90 Z" ${o(C.grey)}/>
    <path d="M-24 90 L-24 40 Q0 10 24 40 L24 90 Z" ${o(C.brown)}/><path d="M-24 60 L24 60 M-24 76 L24 76 M-8 30 L-8 90 M8 30 L8 90" ${ln(3)}/>
    <rect x="-74" y="0" width="16" height="26" rx="8" fill="#000"/><rect x="58" y="0" width="16" height="26" rx="8" fill="#000"/>
    <path d="M-100 34 L-80 34 M-90 50 L-70 50 M70 40 L96 40" ${ln(3)}/>`,
  dayclock: (o, ln, C) => `<path d="M-120 0 A120 120 0 0 1 0 -120 L0 0 Z" ${o(C.sky)}/><path d="M0 -120 A120 120 0 0 1 120 0 L0 0 Z" ${o(C.blue)}/>
    <circle cx="-86" cy="-50" r="14" ${o(C.yellow, 4)}/><path d="M78 -70 a16 16 0 1 0 18 20 a12 12 0 1 1 -18 -20 Z" ${o(C.cream, 4)}/>
    <circle r="82" ${o(C.cream)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 -70 L0 ${i % 3 ? -62 : -56}" transform="rotate(${i * 30})" ${ln(i % 3 ? 3 : 5)}/>`).join("")}
    <path d="M0 0 L0 -50" ${ln(7)}/><path d="M0 0 L36 22" ${ln(7)}/><path d="M0 0 L-28 52" ${ln(3, C.red)}/><circle r="7" ${o(C.red, 3)}/>`,
  browser: (o, ln, C) => `<rect x="-112" y="-90" width="224" height="146" rx="12" ${o(C.dark)}/><rect x="-100" y="-78" width="200" height="122" rx="4" ${o(C.cream, 4)}/>
    <path d="M-100 -54 L100 -54" ${ln(4)}/>${[-88, -76, -64].map((x, i) => `<circle cx="${x}" cy="-66" r="4" fill="${[C.red, C.yellow, C.green][i]}"/>`).join("")}
    <rect x="-50" y="-74" width="140" height="16" rx="8" ${o(C.white, 3)}/>${T(-6, -61, 13, C.dark, "• • • .", 'letter-spacing="3"')}
    <circle cx="-48" cy="-6" r="32" ${o(C.blue)}/><path d="M-80 -6 L-16 -6 M-48 -38 Q-66 -6 -48 26 Q-30 -6 -48 -38" ${ln(3, C.white)}/>
    <path d="M0 -26 L80 -26 M0 -8 L64 -8 M0 10 L74 10 M0 28 L50 28" ${ln(5, C.grey)}/>
    <path d="M-20 58 L20 58 L28 84 L-28 84 Z" ${o(C.grey, 4)}/><path d="M-50 86 L50 86" ${ln(6)}/>
    <path d="M58 22 L58 60 L68 50 L76 66 L82 62 L74 46 L88 46 Z" ${o(C.white, 4)}/>`,
  speech: (o, ln, C) => `<path d="M-110 -80 Q-110 -104 -86 -104 L-6 -104 Q18 -104 18 -80 L18 -40 Q18 -16 -6 -16 L-60 -16 L-84 6 L-80 -16 L-86 -16 Q-110 -16 -110 -40 Z" ${o(C.red)}/>
    <path d="M110 -40 Q110 -64 86 -64 L36 -64 Q12 -64 12 -40 L12 0 Q12 24 36 24 L70 24 L92 46 L88 24 Q110 24 110 0 Z" ${o(C.yellow)}/>
    <path d="M-90 30 Q-90 10 -70 10 L4 10 Q24 10 24 30 L24 64 Q24 84 4 84 L-40 84 L-62 104 L-58 84 L-70 84 Q-90 84 -90 64 Z" ${o(C.teal)}/>
    <path d="M-90 -76 L-6 -76 M-90 -56 L-30 -56 M30 -36 L92 -36 M30 -16 L70 -16" ${ln(5, C.white)}/>
    ${T(-34, 66, 46, C.white, "?")}`,
  hammer: (o, ln, C) => `<path d="M-110 90 L-90 10 L-50 -20 L10 -10 L60 20 L80 90 Z" ${o(C.grey)}/><path d="M-90 10 L-40 30 L10 -10 M-40 30 L-30 90 M10 -10 L20 40 L60 20" ${ln(3)}/>
    <path d="M-6 -12 L-14 8 L-2 18 L-12 40" ${ln(4, C.dark)}/>
    <g transform="translate(46 -46) rotate(40)"><rect x="-8" y="-20" width="16" height="110" rx="5" ${o(C.brown)}/><path d="M-40 -40 L34 -40 L40 -24 L34 -8 L-40 -8 Z" ${o(C.dark)}/></g>
    <path d="M-20 -30 L-40 -54 M0 -38 L0 -66 M-36 -16 L-64 -26" ${ln(5, C.yellow)}/><path d="${star(-50, -70, 12, 4, .35)}" ${o(C.white, 3)}/>`,
  chessmen: (o, ln, C) => `<path d="M-120 92 L120 92 L104 66 L-104 66 Z" ${o(C.brown)}/>${[-80, -40, 0, 40, 80].map((x, i) => `<path d="M${x - 20} 66 L${x + 20} 66 L${x + 22} 92 L${x - 22} 92 Z" fill="${i % 2 ? C.cream : C.dark}" opacity=".5"/>`).join("")}
    <g transform="translate(-40 0)"><path d="M-36 66 L36 66 L30 50 L-30 50 Z" ${o(C.cream)}/><path d="M-22 50 Q-14 0 -26 -30 L26 -30 Q14 0 22 50 Z" ${o(C.cream)}/>
    <path d="M-30 -30 L30 -30 L22 -46 L-22 -46 Z" ${o(C.cream)}/><path d="M0 -46 L0 -92 M-14 -76 L14 -76" ${ln(9)}/><path d="M0 -46 L0 -92 M-14 -76 L14 -76" stroke="${C.cream}" stroke-width="4" stroke-linecap="round"/></g>
    <g transform="translate(60 0)"><path d="M-28 66 L28 66 L22 50 L-22 50 Z" ${o(C.dark)}/><path d="M-16 50 Q-8 20 -14 0 L14 0 Q8 20 16 50 Z" ${o(C.dark)}/>
    <path d="M-20 4 L20 4 L14 -6 L-14 -6 Z" ${o(C.dark)}/><circle cy="-22" r="18" ${o(C.dark)}/><path d="M-8 -30 Q-4 -36 4 -34" ${ln(3, C.white)}/></g>`,
  crows: (o, ln, C) => `<path d="M-130 30 Q0 50 130 26" ${ln(4)}/><path d="M-120 -96 L-120 120 M120 -96 L120 120" ${ln(8, C.brown)}/>
    ${crow(o, C, -66, -6, 1.35, 1)}${crow(o, C, 8, 6, 1.2, -1)}${crow(o, C, 76, -8, 1.4, 1)}
    <path d="M-30 -70 q8 -8 16 0 q8 -8 16 0 M40 -90 q6 -6 12 0 q6 -6 12 0" ${ln(4)}/>`,
  blocks: (o, ln, C) => { const b = (x, y, c, l, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-34 -34 L-20 -48 L48 -48 L34 -34 Z" ${o(C.cream, 4)}/><path d="M34 -34 L48 -48 L48 20 L34 34 Z" ${o(C.grey, 4)}/>
      <rect x="-34" y="-34" width="68" height="68" rx="4" ${o(c)}/><rect x="-24" y="-24" width="48" height="48" rx="3" ${o(C.cream, 3)}/>${T(0, 16, 42, c, l)}</g>`;
    return `${b(-70, 60, C.red, "U")}${b(10, 60, C.blue, "S")}${b(-28, -12, C.yellow, "A", -8)}
    <path d="${star(76, -60, 18)}" ${o(C.white, 4)}/><path d="${star(100, -18, 11)}" ${o(C.red, 3)}/><path d="${star(-96, -70, 12)}" ${o(C.blue, 3)}/>`; },
  laurel: (o, ln, C) => `<rect x="-48" y="-56" width="96" height="104" rx="8" ${o(C.cream)}/><rect x="-48" y="-56" width="96" height="28" rx="8" ${o(C.red)}/><path d="M-48 -36 L48 -36" ${ln(4)}/>
    ${T(0, 30, 54, C.dark, "?")}
    <path d="M-30 96 Q-110 60 -86 -50" ${ln(5, C.brown)}/><path d="M30 96 Q110 60 86 -50" ${ln(5, C.brown)}/>
    ${[[-58, 86, 150], [-82, 64, 130], [-96, 34, 110], [-100, 2, 95], [-96, -28, 80]].map(([x, y, r]) => leaf(o, C, x, y, r) + leaf(o, C, x + 6, y - 6, r - 70, .9)).join("")}
    ${[[58, 86, 30], [82, 64, 50], [96, 34, 70], [100, 2, 85], [96, -28, 100]].map(([x, y, r]) => leaf(o, C, x, y, r) + leaf(o, C, x - 6, y - 6, r + 70, .9)).join("")}
    <path d="M-30 96 L30 96 L20 108 L0 98 L-20 108 Z" ${o(C.red, 4)}/>`,
  spider: (o, ln, C) => `<path d="M-130 -110 L-40 -110 M-130 -110 L-130 -20 M-130 -110 L-60 -40 M-130 -110 L-90 -30 M-130 -110 L-50 -76" ${ln(2, C.white)}/>
    ${[[-112, -110, -130, -92], [-94, -110, -130, -74], [-76, -110, -130, -56], [-58, -110, -130, -38]].map(([a, b, c, d]) => `<path d="M${a} ${b} Q${(a + c) / 2 + 8} ${(b + d) / 2 + 8} ${c} ${d}" ${ln(2, C.white)}/>`).join("")}
    <path d="M20 -130 L20 -20" ${ln(3, C.white)}/>
    ${[-1, 1].map((s) => [-14, -4, 6, 16].map((y, i) => `<path d="M${20 + s * 18} ${y} Q${20 + s * 50} ${y - 30 + i * 8} ${20 + s * (62 + i * 4)} ${y + 20 + i * 10}" ${ln(5)}/>`).join("")).join("")}
    <ellipse cx="20" cy="30" rx="30" ry="34" ${o(C.dark)}/><circle cx="20" cy="-14" r="20" ${o(C.dark)}/>
    <circle cx="12" cy="-16" r="6" fill="#fff"/><circle cx="28" cy="-16" r="6" fill="#fff"/><circle cx="13" cy="-15" r="3" fill="#000"/><circle cx="27" cy="-15" r="3" fill="#000"/>
    <path d="M8 34 L20 22 L32 34 L20 46 Z" ${o(C.red, 3)}/>`,
  kingsword: (o, ln, C) => `<g transform="rotate(-8)"><rect x="-62" y="-90" width="124" height="176" rx="12" ${o(C.cream)}/><rect x="-50" y="-78" width="100" height="152" rx="6" fill="none" stroke="${C.red}" stroke-width="3"/>
    <path d="M-36 -10 L-42 -56 L-18 -32 L0 -66 L18 -32 L42 -56 L36 -10 Z" ${o(C.gold)}/><rect x="-38" y="-14" width="76" height="14" rx="4" ${o(C.gold, 4)}/>
    <circle cx="0" cy="-34" r="6" ${o(C.red, 3)}/><circle cx="-24" cy="-26" r="4" fill="${C.blue}"/><circle cx="24" cy="-26" r="4" fill="${C.blue}"/>
    ${T(-42, -56, 18, C.red, "K")}${T(42, 70, 18, C.red, "K", 'transform="rotate(180 42 64)"')}</g>
    <g transform="rotate(-50)"><rect x="-6" y="-118" width="12" height="150" ${o(C.grey)}/><path d="M-6 -118 L0 -132 L6 -118 Z" ${o(C.grey, 4)}/><rect x="-28" y="32" width="56" height="12" rx="4" ${o(C.gold, 4)}/><rect x="-6" y="44" width="12" height="34" ${o(C.brown, 4)}/><circle cy="84" r="9" ${o(C.gold, 4)}/></g>`,
  board: (o, ln, C) => { let s = ""; const rows = 5, cols = 6, y0 = -30, y1 = 96, xt = 70, xb = 130;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const ya = y0 + (y1 - y0) * (r / rows) ** 1.1, yb = y0 + (y1 - y0) * ((r + 1) / rows) ** 1.1;
      const wa = xt + (xb - xt) * (r / rows), wb = xt + (xb - xt) * ((r + 1) / rows);
      const xa = (k, w) => (-w + 2 * w * k / cols).toFixed(1);
      s += `<path d="M${xa(c, wa)} ${ya.toFixed(1)} L${xa(c + 1, wa)} ${ya.toFixed(1)} L${xa(c + 1, wb)} ${yb.toFixed(1)} L${xa(c, wb)} ${yb.toFixed(1)} Z" fill="${(r + c) % 2 ? C.dark : C.cream}"/>`; }
    return `<path d="M-${xt + 6} ${y0 - 4} L${xt + 6} ${y0 - 4} L${xb + 8} ${y1 + 4} L-${xb + 8} ${y1 + 4} Z" ${o(C.brown)}/>${s}<path d="M-${xt} ${y0} L${xt} ${y0} L${xb} ${y1} L-${xb} ${y1} Z" ${ln(4)}/>
    <g transform="translate(-4 -6)"><path d="M-26 40 L26 40 L20 26 L-20 26 Z" ${o(C.cream)}/><path d="M-16 26 L-12 -30 Q-30 -50 -10 -86 Q14 -96 26 -70 L30 -40 L14 -46 L16 26 Z" ${o(C.cream)}/>
    <circle cx="2" cy="-74" r="3" fill="#000"/><path d="M-10 -86 L-4 -100 L4 -88" ${o(C.cream, 4)}/></g>`; },
  octopus: (o, ln, C) => `${[-84, -58, -32, -8, 16, 40, 64, 88].map((x, i) => `<path d="M${x * .5} 10 Q${x} ${50 + (i % 2) * 14} ${x * 1.1} 80 Q${x * 1.2 + (i % 2 ? 14 : -14)} 100 ${x * 1.1 + (i % 2 ? 20 : -20)} 86" ${ln(16)}/><path d="M${x * .5} 10 Q${x} ${50 + (i % 2) * 14} ${x * 1.1} 80 Q${x * 1.2 + (i % 2 ? 14 : -14)} 100 ${x * 1.1 + (i % 2 ? 20 : -20)} 86" fill="none" stroke="${C.purple}" stroke-width="10" stroke-linecap="round"/>`).join("")}
    <path d="M-58 20 Q-74 -96 0 -100 Q74 -96 58 20 Q0 36 -58 20 Z" ${o(C.purple)}/><circle cx="-22" cy="-14" r="14" ${o(C.white, 4)}/><circle cx="22" cy="-14" r="14" ${o(C.white, 4)}/>
    <circle cx="-18" cy="-12" r="6" fill="#000"/><circle cx="26" cy="-12" r="6" fill="#000"/><path d="M-10 8 Q0 16 10 8" ${ln(4)}/>
    <circle cx="-30" cy="-60" r="8" ${o(C.pink, 3)}/><circle cx="20" cy="-72" r="6" ${o(C.pink, 3)}/>`,
  level: (o, ln, C) => `<rect x="-116" y="-36" width="232" height="72" rx="14" ${o(C.cream)}/>${T(0, 20, 52, C.red, "LEVEL", 'letter-spacing="6"')}
    <path d="M-90 -52 Q0 -110 90 -52" ${ln(6)}/><path d="M76 -68 L92 -50 L68 -44" ${ln(6)}/>
    <path d="M90 52 Q0 110 -90 52" ${ln(6)}/><path d="M-76 68 L-92 50 L-68 44" ${ln(6)}/>
    <path d="M0 -36 L0 36" stroke="${C.blue}" stroke-width="3" stroke-dasharray="6 5"/>`,
  kangaroo: (o, ln, C) => `<path d="M-60 40 Q-110 60 -130 100" ${ln(22)}/><path d="M-60 40 Q-110 60 -130 100" fill="none" stroke="${C.orange}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-40 80 L30 84 Q40 96 20 98 L-44 96 Z" ${o(C.orange)}/>
    <path d="M-60 60 Q-80 -10 -10 -40 Q40 -60 50 -20 Q56 20 30 60 Q0 90 -60 60 Z" ${o(C.orange)}/>
    <path d="M-12 20 Q20 10 36 30 Q30 60 0 64 Q-20 56 -12 20 Z" ${o(C.cream)}/><circle cx="12" cy="20" r="12" ${o(C.orange, 4)}/><circle cx="16" cy="16" r="2.6" fill="#000"/><path d="M6 6 L4 -6 L12 4" ${o(C.orange, 3)}/>
    <path d="M30 -30 Q60 -60 90 -54 Q104 -46 96 -36 Q80 -30 56 -16 Z" ${o(C.orange)}/><path d="M40 -44 L30 -84 L50 -54 M54 -50 L56 -90 L64 -54" ${o(C.orange, 4)}/>
    <circle cx="70" cy="-48" r="3.6" fill="#000"/><circle cx="96" cy="-42" r="4" fill="#000"/>
    <path d="M40 0 Q60 10 70 0 M30 24 Q56 34 64 22" ${ln(8)}/><path d="M40 0 Q60 10 70 0 M30 24 Q56 34 64 22" fill="none" stroke="${C.orange}" stroke-width="3" stroke-linecap="round"/>`,
  gift: (o, ln, C) => `<rect x="-80" y="-20" width="160" height="110" rx="6" ${o(C.cream)}/><rect x="-92" y="-50" width="184" height="34" rx="6" ${o(C.cream)}/>
    <path d="M-80 10 L80 10 M-80 50 L80 50 M-40 -20 L-40 90 M40 -20 L40 90" stroke="${C.grey}" stroke-width="2" stroke-dasharray="4 5"/>
    <rect x="-14" y="-50" width="28" height="140" ${o(C.red)}/>
    <path d="M0 -50 Q-60 -110 -70 -70 Q-70 -50 0 -50 Z M0 -50 Q60 -110 70 -70 Q70 -50 0 -50 Z" ${o(C.red)}/><circle cy="-52" r="12" ${o(C.red, 4)}/>
    <path d="M-110 -90 l14 -10 l4 16 Z M100 -100 l14 8 l-14 10 Z M110 30 l12 -4 l-2 14 Z M-120 40 l10 12 l-14 4 Z" ${o(C.yellow, 3)}/>`,
  morse: (o, ln, C) => `<rect x="-110" y="40" width="220" height="40" rx="8" ${o(C.brown)}/><path d="M-90 40 L-90 30 L-60 30 L-60 40" ${o(C.grey, 4)}/>
    <path d="M-80 28 L76 2" ${ln(16)}/><path d="M-80 28 L76 2" stroke="${C.gold}" stroke-width="9" stroke-linecap="round"/>
    <rect x="-30" y="14" width="16" height="26" ${o(C.grey, 4)}/><path d="M40 20 Q40 40 50 40" ${ln(4)}/>
    <ellipse cx="80" cy="-10" rx="22" ry="10" ${o(C.dark)}/><rect x="72" y="-6" width="16" height="12" ${o(C.dark, 4)}/>
    <g fill="${C.yellow}" stroke="${C.dark}" stroke-width="4"><circle cx="-92" cy="-70" r="9"/><rect x="-74" y="-78" width="36" height="16" rx="8"/><circle cx="-22" cy="-70" r="9"/><circle cx="2" cy="-70" r="9"/><rect x="20" y="-78" width="36" height="16" rx="8"/><rect x="64" y="-78" width="36" height="16" rx="8"/></g>
    <path d="M92 -30 q14 -8 20 -24 M100 -24 q22 -6 30 -28" ${ln(3, C.white)}/>`,
  blood: (o, ln, C) => `<path d="M-40 -110 Q-100 -20 -100 20 Q-100 74 -40 74 Q20 74 20 20 Q20 -20 -40 -110 Z" ${o(C.red)}/><path d="M-76 6 Q-76 -20 -60 -40" ${ln(6, C.white)}/>
    <rect x="30" y="20" width="96" height="16" rx="4" ${o(C.grey)}/><rect x="30" y="70" width="96" height="16" rx="4" ${o(C.grey)}/>
    ${[46, 78, 110].map((x, i) => `<path d="M${x - 9} -30 L${x - 9} 66 Q${x} 78 ${x + 9} 66 L${x + 9} -30" ${o(C.white, 4)}/><path d="M${x - 9} ${10 + i * 10} L${x - 9} 66 Q${x} 78 ${x + 9} 66 L${x + 9} ${10 + i * 10} Z" ${o(C.red, 3)}/><rect x="${x - 12}" y="-38" width="24" height="10" rx="3" ${o([C.blue, C.yellow, C.green][i], 3)}/>`).join("")}
    <rect x="30" y="20" width="96" height="16" rx="4" ${o(C.grey)}/>`,

  /* ---------- batch 1: history ---------- */
  liner: (o, ln, C) => `<path d="M70 -10 L96 -70 L112 -50 L130 -4 Z" ${o(C.white)}/><path d="M96 -70 L104 -30 L112 -50" ${ln(3, C.sky)}/>
    <g transform="rotate(-5)"><path d="M-120 0 L80 0 L64 44 L-100 44 Z" ${o(C.dark)}/><path d="M-110 28 L72 28 L64 44 L-100 44 Z" ${o(C.red, 4)}/>
    <rect x="-96" y="-20" width="160" height="20" ${o(C.white)}/><rect x="-80" y="-34" width="120" height="14" ${o(C.white, 4)}/>
    ${[-70, -38, -6, 26].map((x) => `<path d="M${x} -34 L${x + 4} -80 L${x + 26} -80 L${x + 24} -34 Z" ${o(C.orange, 4)}/><path d="M${x + 4} -80 L${x + 26} -80 L${x + 25.4} -66 L${x + 2.8} -66 Z" fill="${C.dark}"/>`).join("")}
    ${[-84, -64, -44, -24, -4, 16, 36].map((x) => `<circle cx="${x}" cy="12" r="3" fill="${C.yellow}"/>`).join("")}</g>
    <path d="M-130 56 Q-110 44 -90 56 T-50 56 T-10 56 T30 56 T70 56 T110 56 T150 56 L150 100 L-130 100 Z" ${o(C.blue)}/>
    <path d="${star(-100, -90, 6, 4, .3)}" fill="${C.white}"/><path d="${star(-40, -110, 4, 4, .3)}" fill="${C.white}"/><path d="${star(40, -104, 5, 4, .3)}" fill="${C.white}"/>`,
  moonstep: (o, ln, C) => `<circle cx="74" cy="-70" r="34" ${o(C.blue)}/><path d="M56 -86 Q70 -94 82 -82 Q92 -66 76 -60 Q62 -64 56 -86 Z M84 -50 Q96 -56 102 -66" ${o(C.green, 3)}/>
    <path d="M-130 20 Q0 -10 130 20 L130 100 L-130 100 Z" ${o(C.grey)}/><ellipse cx="-90" cy="70" rx="20" ry="6" ${o(C.cream, 3)}/><ellipse cx="96" cy="50" rx="14" ry="4" ${o(C.cream, 3)}/>
    <g transform="translate(10 56) rotate(-12)"><path d="M-26 -14 Q-28 -36 0 -36 Q26 -36 24 -14 L22 30 Q0 40 -22 30 Z" ${o(C.dark, 4)}/>${[-24, -12, 0, 12, 24].map((y) => `<path d="M-16 ${y} L16 ${y}" ${ln(4, C.grey)}/>`).join("")}</g>
    <path d="M-70 30 L-70 -100" ${ln(5)}/><path d="M-70 -100 L-10 -100 L-10 -60 L-70 -60" ${o(C.white)}/><path d="M-70 -100 L-10 -100" ${ln(5)}/>`,
  galley: (o, ln, C) => `<circle cx="-80" cy="-70" r="26" ${o(C.yellow)}/>
    <path d="M60 100 L60 -10 L120 -10 L120 100 Z" ${o(C.cream)}/><path d="M56 -10 L124 -10 L124 -24 L56 -24 Z" ${o(C.cream, 4)}/>${[70, 90, 110].map((x) => `<path d="M${x} -10 L${x} 100" ${ln(3)}/>`).join("")}
    <path d="M-40 -100 L-40 20" ${ln(6)}/><path d="M-90 -86 Q-40 -60 10 -86 L10 -10 Q-40 6 -90 -10 Z" ${o(C.white)}/><path d="M-60 -76 L-60 -4 M-20 -76 L-20 -4" ${ln(3, C.red)}/>
    <path d="M-120 20 L50 20 L30 52 L-96 52 Q-116 40 -120 20 Z" ${o(C.brown)}/><path d="M50 20 Q66 6 62 -10" ${ln(6)}/><circle cx="-80" cy="34" r="6" ${o(C.white, 3)}/>
    ${[-60, -36, -12, 12].map((x) => `<path d="M${x} 44 L${x - 14} 78" ${ln(4)}/>`).join("")}
    <path d="M-130 70 Q-110 58 -90 70 T-50 70 T-10 70 T30 70 L60 70 L60 100 L-130 100 Z" ${o(C.blue)}/>`,
  dove: (o, ln, C) => `<g transform="translate(0 36)"><path d="M-80 40 Q-80 -30 0 -36 Q80 -30 80 40 Z" ${o(C.green)}/><rect x="-96" y="34" width="192" height="16" rx="8" ${o(C.green)}/><path d="M-40 -20 Q0 -30 40 -20" ${ln(3, C.dark)}/></g>
    <g transform="translate(6 -46)"><path d="M-20 0 Q-60 -70 -110 -60 Q-80 -30 -40 14 Z" ${o(C.white)}/><path d="M-80 -50 Q-60 -30 -50 -10 M-96 -56 Q-74 -40 -64 -20" ${ln(3, C.grey)}/>
    <path d="M-60 14 Q-20 -14 30 -10 Q58 -20 70 -6 Q60 6 40 8 Q20 30 -20 30 L-70 40 Q-60 24 -60 14 Z" ${o(C.white)}/>
    <path d="M10 -24 Q30 -70 80 -80 Q60 -40 30 -10 Z" ${o(C.white)}/><circle cx="56" cy="-8" r="3" fill="#000"/><path d="M70 -6 L84 -2 L70 2 Z" ${o(C.orange, 3)}/>
    <path d="M82 0 Q100 10 118 4" ${ln(4, C.brown)}/>${leaf(o, C, 92, 4, -50, .8)}${leaf(o, C, 104, 8, 40, .8)}${leaf(o, C, 112, 0, -30, .7)}</g>`,
  medal: (o, ln, C) => `<path d="M-50 -110 L-14 -24 L14 -24 L-22 -110 Z" ${o(C.blue)}/><path d="M50 -110 L14 -24 L-14 -24 L22 -110 Z" ${o(C.red)}/>
    <circle cy="30" r="72" ${o(C.gold)}/><circle cy="30" r="58" fill="none" stroke="${C.cream}" stroke-width="3"/>
    <path d="M-14 72 Q-34 62 -30 40 Q-40 34 -32 28 Q-38 10 -26 -2 Q-10 -18 14 -10 Q30 -2 28 22 Q30 46 16 60 L22 74 Z" ${o(C.yellow, 4)}/>
    ${[[-60, 66, 120], [-70, 40, 100], [-70, 12, 80], [60, 66, 60], [70, 40, 80], [70, 12, 100]].map(([x, y, r]) => leaf(o, C, x, y, r, .8)).join("")}
    <path d="${twinkle(-60, -40, 10)} ${twinkle(70, -20, 8)}" ${ln(3, C.white)}/>`,
  bricks: (o, ln, C) => `${[[-120, 50, 0], [-120, 20, 1], [-120, -10, 0], [-120, -40, 1], [-120, -70, 0]].map(([x, y, s]) => Array.from({ length: 5 }, (_, i) => { const bx = x + i * 50 - s * 25; return bx > 40 && y < 40 ? "" : bx < -130 ? "" : `<rect x="${bx}" y="${y}" width="48" height="28" ${o([C.grey, C.cream, C.grey, C.pink, C.sky][(i + s) % 5], 3)}/>`; }).join("")).join("")}
    <path d="M-100 -12 Q-80 -40 -60 -10 T-20 -14" fill="none" stroke="${C.red}" stroke-width="6" stroke-linecap="round"/><path d="M-110 46 Q-90 30 -70 50 T-30 40" fill="none" stroke="${C.blue}" stroke-width="6" stroke-linecap="round"/>
    <rect x="66" y="56" width="40" height="22" transform="rotate(20 86 67)" ${o(C.grey, 3)}/><rect x="96" y="20" width="30" height="18" transform="rotate(-30 111 29)" ${o(C.cream, 3)}/><rect x="60" y="0" width="24" height="14" transform="rotate(40 72 7)" ${o(C.pink, 3)}/>
    <g transform="translate(90 -60) rotate(-30)"><rect x="-6" y="-20" width="12" height="96" rx="4" ${o(C.brown)}/><path d="M-34 -36 L30 -36 L30 -10 L-34 -10 Z" ${o(C.dark)}/></g>
    <path d="M44 -30 L60 -44 M50 -4 L70 -6 M36 -50 L40 -70" ${ln(4, C.yellow)}/>
    <path d="M-130 80 L130 80" ${ln(5)}/>`,
  cross: (o, ln, C) => `<circle r="104" ${o(C.blue)}/>
    ${[[0, -60, 18], [-44, -8, 16], [44, -18, 16], [0, 54, 20], [24, 14, 10]].map(([x, y, r]) => `<path d="${star(x, y, r, 7, .45)}" ${o(C.white, 3)}/>`).join("")}
`,
  federation: (o, ln, C) => `<path d="${star(0, 6, 62, 7, .5)}" ${o(C.gold)}/>
    ${[0, 1, 2, 3, 4, 5].map((i) => { const a = Math.PI * 2 * i / 6 - Math.PI / 2, x = Math.cos(a) * 112, y = 6 + Math.sin(a) * 96;
      return `<path d="M${(x * .72).toFixed(1)} ${(6 + (y - 6) * .72).toFixed(1)} L${(x * .56).toFixed(1)} ${(6 + (y - 6) * .56).toFixed(1)}" ${ln(4, C.white)}/><path d="${star(x, y, 16, 5, .45)}" ${o([C.red, C.blue, C.green, C.orange, C.teal, C.purple][i], 3)}/>`; }).join("")}
    <circle cy="6" r="16" ${o(C.cream, 3)}/>`,
  terraces: (o, ln, C) => `<path d="M-130 90 L-60 -50 L-30 -20 L0 -100 L50 -10 L70 -30 L130 90 Z" ${o(C.green)}/><path d="M0 -100 L-10 -60 L10 -70 Z" ${o(C.white, 3)}/>
    ${[0, 1, 2, 3].map((i) => `<path d="M${-86 + i * 8} ${66 - i * 22} L${86 - i * 8} ${66 - i * 22}" ${ln(4, C.brown)}/>`).join("")}
    ${[[-50, 20, 24], [-10, 20, 30], [34, 20, 20], [-30, -4, 22], [12, -4, 22]].map(([x, y, w]) => `<path d="M${x} ${y} L${x} ${y - 16} L${x + w / 2} ${y - 26} L${x + w} ${y - 16} L${x + w} ${y} Z" ${o(C.grey, 3)}/>`).join("")}
    <g transform="translate(88 56)"><ellipse cx="0" cy="0" rx="22" ry="14" ${o(C.cream, 4)}/><path d="M14 -6 L18 -40 L28 -40 L26 -6" ${o(C.cream, 4)}/><path d="M18 -40 L16 -52 M26 -40 L28 -52" ${ln(4)}/><circle cx="25" cy="-36" r="2" fill="#000"/>
    <path d="M-14 10 L-14 30 M-4 12 L-4 30 M8 12 L8 30 M16 10 L16 30" ${ln(5)}/></g>
    <path d="M-110 -80 q10 -14 24 -10 q14 -10 26 4 q10 2 6 10 L-110 -76 Z" ${o(C.white, 3)}/>`,
  throne: (o, ln, C) => `<path d="M-60 100 L-60 -60 Q-60 -110 0 -112 Q60 -110 60 -60 L60 100 Z" ${o(C.red)}/><path d="M-44 20 L-44 -60 Q-44 -94 0 -96 Q44 -94 44 -60 L44 20 Z" ${o(C.purple)}/>
    <circle cx="-60" cy="-70" r="10" ${o(C.gold, 4)}/><circle cx="60" cy="-70" r="10" ${o(C.gold, 4)}/>
    <rect x="-86" y="20" width="172" height="24" rx="8" ${o(C.gold)}/><path d="M-80 44 L-80 100 M80 44 L80 100" ${ln(12)}/><path d="M-80 44 L-80 100 M80 44 L80 100" stroke="${C.gold}" stroke-width="6"/>
    <path d="M-50 20 Q-56 -4 -30 -6 L30 -6 Q56 -4 50 20 Z" ${o(C.purple)}/>
    <path d="M-30 -10 L-36 -50 L-16 -32 L0 -60 L16 -32 L36 -50 L30 -10 Z" ${o(C.gold)}/><circle cx="0" cy="-30" r="5" ${o(C.red, 3)}/>`,
  domes: (o, ln, C) => `<circle cx="80" cy="-80" r="20" ${o(C.yellow)}/>
    <path d="M-60 40 L-60 0 Q-60 -86 0 -96 Q60 -86 60 0 L60 40 Z" ${o(C.gold)}/><path d="M0 -96 L0 -120" ${ln(5)}/><circle cy="-122" r="6" ${o(C.gold, 3)}/>
    <path d="M-30 -60 Q0 -70 30 -60" ${ln(3)}/>
    ${[-100, 100].map((x) => `<rect x="${x - 9}" y="-70" width="18" height="160" ${o(C.cream, 4)}/><path d="M${x - 9} -70 L${x} -100 L${x + 9} -70 Z" ${o(C.gold, 4)}/><rect x="${x - 13}" y="-20" width="26" height="8" ${o(C.cream, 3)}/><rect x="${x - 13}" y="30" width="26" height="8" ${o(C.cream, 3)}/>`).join("")}
    <rect x="-90" y="40" width="180" height="50" ${o(C.cream)}/>${[-60, -20, 20, 60].map((x) => `<path d="M${x - 10} 90 L${x - 10} 64 Q${x} 50 ${x + 10} 64 L${x + 10} 90 Z" ${o(C.teal, 3)}/>`).join("")}
    <path d="M-120 92 L120 92" ${ln(5)}/>`,
  fresco: (o, ln, C) => `<path d="M-120 100 L-120 -40 Q0 -140 120 -40 L120 100 Z" ${o(C.sky)}/><path d="M-120 -40 Q0 -140 120 -40" ${ln(10)}/><path d="M-120 -40 Q0 -140 120 -40" fill="none" stroke="${C.gold}" stroke-width="5"/>
    <path d="M-70 -30 q8 -18 26 -12 q10 -14 26 -2 q16 -2 14 14 Z" ${o(C.white, 3)}/><path d="M30 -60 q8 -18 26 -12 q10 -14 26 -2 q16 -2 14 14 Z" ${o(C.white, 3)}/>
    ${[-90, -40, 10, 60].map((x) => `<path d="M${x} 100 L${x} 20 M${x + 40} 100 L${x + 40} 20" ${ln(4, C.brown)}/>`).join("")}<path d="M-100 20 L110 20 M-100 60 L110 60" ${ln(6, C.brown)}/>
    <g transform="translate(-20 -6) rotate(30)"><rect x="-4" y="-10" width="8" height="70" rx="3" ${o(C.brown, 3)}/><path d="M-6 -10 L6 -10 L4 -28 Q0 -38 -4 -28 Z" ${o(C.red, 3)}/></g>
    <g transform="translate(60 0)"><path d="M0 -20 Q34 -22 36 4 Q38 22 18 20 Q8 20 10 30 Q10 40 -4 38 Q-34 34 -32 6 Q-30 -18 0 -20 Z" ${o(C.cream, 4)}/>
    <circle cx="-14" cy="-2" r="5" fill="${C.red}"/><circle cx="4" cy="-8" r="5" fill="${C.blue}"/><circle cx="20" cy="2" r="5" fill="${C.yellow}"/><circle cx="-14" cy="18" r="5" fill="${C.green}"/></g>`,
  pilgrim: (o, ln, C) => `<path d="M-20 -110 L-20 20" ${ln(6)}/><path d="M30 -96 L30 20" ${ln(5)}/>
    <path d="M-80 -96 Q-20 -76 30 -96 L30 -50 Q-20 -34 -76 -50 Z" ${o(C.cream)}/><path d="M-76 -40 Q-20 -24 30 -40 L30 0 Q-20 14 -70 0 Z" ${o(C.cream)}/><path d="M34 -84 Q70 -70 90 -86 L86 -20 Q60 -10 34 -24 Z" ${o(C.cream)}/>
    <path d="M-20 -110 L-4 -118 L-20 -124" ${o(C.red, 3)}/>
    <path d="M-110 16 L100 16 Q100 40 80 56 L-90 56 Q-110 40 -110 16 Z" ${o(C.brown)}/><rect x="-110" y="0" width="40" height="16" ${o(C.brown, 4)}/>${[-60, -30, 0, 30, 60].map((x) => `<circle cx="${x}" cy="30" r="4" fill="${C.dark}"/>`).join("")}
    <path d="M-130 70 Q-110 58 -90 70 T-50 70 T-10 70 T30 70 T70 70 T110 70 T150 70 L150 100 L-130 100 Z" ${o(C.blue)}/>
    <g transform="translate(92 -4) scale(.7)"><path d="M-50 40 L50 40 Q40 30 30 30 L26 -30 L-26 -30 L-30 30 Q-40 30 -50 40 Z" ${o(C.dark)}/><rect x="-28" y="10" width="56" height="14" ${o(C.dark, 3)}/><rect x="-10" y="8" width="20" height="18" ${o(C.gold, 3)}/></g>`,
  factory: (o, ln, C) => `<path d="M-74 -80 q-14 -16 4 -26 q4 -18 24 -12 q16 -10 26 6 q14 2 8 16 Z" ${o(C.grey, 3)}/><path d="M6 -94 q-14 -12 2 -22 q6 -14 22 -8 q14 -4 18 10 Z" ${o(C.grey, 3)}/>
    <rect x="-68" y="-70" width="20" height="120" ${o(C.red)}/><rect x="10" y="-80" width="18" height="130" ${o(C.red)}/>${[-50, -20, 10].map((y) => `<path d="M-68 ${y} L-48 ${y} M10 ${y - 10} L28 ${y - 10}" ${ln(3)}/>`).join("")}
    <path d="M-120 90 L-120 20 L-90 -10 L-90 20 L-60 -10 L-60 20 L-30 -10 L-30 20 L0 -10 L0 20 L30 -10 L30 90 Z" ${o(C.brown)}/>
    ${[-100, -70, -40, -10].map((x) => `<rect x="${x}" y="40" width="18" height="22" ${o(C.yellow, 3)}/>`).join("")}
    <g transform="translate(78 40)"><circle r="44" ${o(C.grey)}/>${Array.from({ length: 10 }, (_, i) => `<rect x="-9" y="-56" width="18" height="16" rx="3" transform="rotate(${i * 36})" ${o(C.grey, 4)}/>`).join("")}<circle r="44" fill="${C.grey}"/><circle r="40" fill="none" stroke="${C.dark}" stroke-width="0"/><circle r="16" ${o(C.dark, 4)}/>
    <path d="M-44 0 a44 44 0 1 0 88 0 a44 44 0 1 0 -88 0" ${ln(5)}/></g>`,
  tomb: (o, ln, C) => `<path d="M-130 100 L-130 -110 L130 -110 L130 100 Z" ${o(C.yellow)}/>
    ${[-80, -40, 0, 40, 80].map((y, i) => `<path d="M-130 ${y} L130 ${y}" ${ln(2, C.brown)}/>`).join("")}
    <path d="M-60 100 L-50 -60 L50 -60 L60 100 Z" ${o(C.dark)}/><path d="M-70 -60 L70 -60 L70 -80 L-70 -80 Z" ${o(C.orange, 4)}/>
    <g stroke="${C.brown}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-112 -96 q10 -8 20 0 q-10 8 -20 0 M-102 -96 l0 10"/><path d="M-110 -50 l10 -10 l10 10 l-10 6 Z M-100 -44 l0 14"/>
    <path d="M-112 10 a8 8 0 1 1 16 0 M-104 18 l0 22 M-112 26 l16 0"/><path d="M94 -96 q6 -10 14 -4 l6 12 l-20 0 M98 -84 l-4 10 M106 -84 l4 10"/><path d="M92 -40 l20 0 M102 -50 l0 20"/><path d="M94 10 q8 -14 16 0 q-8 14 -16 0"/></g>
    <g transform="translate(-10 40)"><path d="M-6 0 L6 0 L4 50 L-4 50 Z" ${o(C.brown, 3)}/><path d="M0 0 Q-16 -20 0 -44 Q4 -28 12 -20 Q14 -6 0 0 Z" ${o(C.orange, 3)}/><path d="M0 -6 Q-6 -16 0 -26 Q6 -16 0 -6 Z" fill="${C.yellow}"/></g>
    <path d="M-50 -60 L-40 -20 M50 -60 L40 -20" ${ln(2, C.grey)}/>`,
  hastings: (o, ln, C) => `<g transform="rotate(30)"><path d="M0 -120 L0 110" ${ln(5)}/><path d="M-8 -120 L0 -136 L8 -120" ${o(C.grey, 3)}/><path d="M0 100 L-10 120 M0 92 L-10 112 M0 100 L10 120 M0 92 L10 112" ${ln(4, C.white)}/></g>
    <g transform="rotate(-30)"><path d="M0 -120 L0 110" ${ln(5)}/><path d="M-8 -120 L0 -136 L8 -120" ${o(C.grey, 3)}/><path d="M0 100 L-10 120 M0 92 L-10 112 M0 100 L10 120 M0 92 L10 112" ${ln(4, C.white)}/></g>
    <path d="M-60 -70 Q0 -90 60 -70 Q60 30 0 100 Q-60 30 -60 -70 Z" ${o(C.cream)}/><path d="M-50 -64 Q0 -80 50 -64" ${ln(3)}/>
    <path d="M0 -80 L0 96 M-56 -20 L56 -20" ${ln(12)}/><path d="M0 -80 L0 96 M-56 -20 L56 -20" stroke="${C.red}" stroke-width="7"/><circle cy="-20" r="12" ${o(C.gold, 4)}/>`,
  polar: (o, ln, C) => `<path d="M-130 40 Q-60 20 0 34 Q70 18 130 36 L130 100 L-130 100 Z" ${o(C.white)}/>
    <path d="M-110 40 L-60 -40 L-10 40 Z" ${o(C.orange)}/><path d="M-60 -40 L-40 40" ${ln(4)}/><path d="M-60 -40 L-66 -54 M-60 -40 L-52 -54" ${ln(4)}/><path d="M-60 40 L-52 10 L-44 40" ${o(C.dark, 3)}/>
    <path d="M40 56 L40 -90" ${ln(6)}/><path d="M40 -90 L100 -78 L40 -56" ${o(C.red)}/><circle cx="40" cy="-92" r="6" ${o(C.gold, 3)}/>
    <g transform="translate(26 76)"><path d="M-70 0 L30 0 Q46 0 46 -12" ${ln(5)}/><rect x="-66" y="-22" width="80" height="16" rx="3" ${o(C.brown, 4)}/><path d="M-56 -6 L-56 0 M0 -6 L0 0" ${ln(4)}/></g>
    ${[[-100, -90], [90, -40], [-10, -100], [110, -100], [-30, -60]].map(([x, y]) => `<path d="M${x - 7} ${y} L${x + 7} ${y} M${x} ${y - 7} L${x} ${y + 7} M${x - 5} ${y - 5} L${x + 5} ${y + 5} M${x - 5} ${y + 5} L${x + 5} ${y - 5}" ${ln(2.5, C.white)}/>`).join("")}`,
};

/** Which drawing each question gets: the exact text the game passes to the picture code -> drawing id. */
export const QPICS = {
  // general knowledge
  "How many days are there in a leap year?": "leapday",
  "What colour do you get by mixing blue and yellow?": "paints",
  "How many sides does a hexagon have?": "geometry",
  "Which is the largest ocean on Earth?": "ocean",
  "What is the main ingredient in guacamole?": "dip",
  "In which game would you 'castle'?": "castle",
  "How many minutes are in a full day?": "dayclock",
  "What does the 'www' in a web address stand for?": "browser",
  "Which language has the most native speakers in the world?": "speech",
  "What is the hardest natural substance?": "hammer",
  "Which wedding anniversary is celebrated with gold?": "rings",
  "How many pieces does each player start with in chess?": "chessmen",
  "What is a group of crows called?": "crows",
  "Which Roman numeral stands for 500?": "helmet",
  "What is the only letter that doesn't appear in any US state name?": "blocks",
  "Which month was named after Julius Caesar?": "laurel",
  "What is the fear of spiders called?": "spider",
  "Which playing card is nicknamed 'the suicide king'?": "kingsword",
  "How many squares are on a chessboard?": "board",
  "What is the plural of 'octopus' most commonly used in English?": "octopus",
  "Which word describes a word that reads the same backwards, like 'level'?": "level",
  "What is the name for a baby kangaroo?": "kangaroo",
  "Which wedding anniversary is the 'paper' anniversary?": "gift",
  "In Morse code, which letter is a single dot?": "morse",
  "What is the most common blood type in the world?": "blood",
  // history
  "In which year did the Titanic sink?": "liner",
  "Who was the first person to walk on the Moon?": "moonstep",
  "Which ancient wonder stood in the harbour of Rhodes?": "galley",
  "In which year did World War II end?": "dove",
  "Who was the first woman to win a Nobel Prize?": "medal",
  "Which wall fell in 1989?": "bricks",
  "Who was the first Prime Minister of Australia?": "cross",
  "In which year did Australia's colonies federate into one nation?": "federation",
  "Which civilisation built Machu Picchu?": "terraces",
  "Who was the British monarch for most of the 1800s?": "throne",
  "The Magna Carta was sealed in which year?": "charter",
  "Which empire was ruled by Suleiman the Magnificent?": "domes",
  "Who painted the ceiling of the Sistine Chapel?": "fresco",
  "Which ship carried the Pilgrims to America in 1620?": "pilgrim",
  "In which country did the Industrial Revolution begin?": "factory",
  "Which Egyptian pharaoh's tomb was found almost intact in 1922?": "tomb",
  "Who was the first emperor of a unified China?": "wall",
  "Which battle in 1066 changed the course of English history?": "hastings",
  "Which explorer led the first expedition to reach the South Pole?": "polar",
  // science, geography, sport, music (examples Kevin saw)
  "What is the chemical symbol for gold?": "goldbars",
  "Which scientist proposed the theory of general relativity?": "warp",
  "What is the highest mountain in Africa?": "kilimanjaro",
  "Which is the deepest lake in the world?": "lake",
  "In cricket, how many balls are in a standard over?": "stumps",
  "Who composed 'The Four Seasons'?": "seasons",
};
export const DRAWINGS = Object.keys(D);

/** The question's own drawing as a draw({ ink, w, colors }) function, or null when it hasn't been drawn yet. */
export function qpic(text) {
  const id = QPICS[String(text).trim()];
  return id && D[id] ? (opts) => pic(id, opts) : null;
}
export function pic(id, { ink = "#111", w = 1, colors } = {}) {
  const C = {}; for (const k of Object.keys(BASE)) C[k] = typeof colors === "function" ? colors(k, BASE[k]) : (colors?.[k] ?? BASE[k]);
  const o = (fill, sw = 6) => `fill="${fill}" stroke="${ink}" stroke-width="${sw * w}" stroke-linejoin="round" stroke-linecap="round"`;
  const ln = (sw = 6, c = ink) => `fill="none" stroke="${c}" stroke-width="${sw * (c === ink ? w : 1)}" stroke-linejoin="round" stroke-linecap="round"`;
  return D[id](o, ln, C);
}
