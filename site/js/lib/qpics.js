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

/* Scenes that fill a rectangle get cut to a soft oval instead (Kevin: no square edges). */
const oval = (id, ln, body, rx = 128, ry = 106) => `<clipPath id="qo-${id}"><ellipse rx="${rx}" ry="${ry}"/></clipPath><g clip-path="url(#qo-${id})">${body}</g><ellipse rx="${rx}" ry="${ry}" ${ln(6)}/>`;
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
  tomb: (o, ln, C) => oval("tomb", ln, `<path d="M-130 100 L-130 -110 L130 -110 L130 100 Z" ${o(C.yellow)}/>
    ${[-80, -40, 0, 40, 80].map((y, i) => `<path d="M-130 ${y} L130 ${y}" ${ln(2, C.brown)}/>`).join("")}
    <path d="M-60 100 L-50 -60 L50 -60 L60 100 Z" ${o(C.dark)}/><path d="M-70 -60 L70 -60 L70 -80 L-70 -80 Z" ${o(C.orange, 4)}/>
    <g stroke="${C.brown}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-112 -96 q10 -8 20 0 q-10 8 -20 0 M-102 -96 l0 10"/><path d="M-110 -50 l10 -10 l10 10 l-10 6 Z M-100 -44 l0 14"/>
    <path d="M-112 10 a8 8 0 1 1 16 0 M-104 18 l0 22 M-112 26 l16 0"/><path d="M94 -96 q6 -10 14 -4 l6 12 l-20 0 M98 -84 l-4 10 M106 -84 l4 10"/><path d="M92 -40 l20 0 M102 -50 l0 20"/><path d="M94 10 q8 -14 16 0 q-8 14 -16 0"/></g>
    <g transform="translate(-10 40)"><path d="M-6 0 L6 0 L4 50 L-4 50 Z" ${o(C.brown, 3)}/><path d="M0 0 Q-16 -20 0 -44 Q4 -28 12 -20 Q14 -6 0 0 Z" ${o(C.orange, 3)}/><path d="M0 -6 Q-6 -16 0 -26 Q6 -16 0 -6 Z" fill="${C.yellow}"/></g>
    <path d="M-50 -60 L-40 -20 M50 -60 L40 -20" ${ln(2, C.grey)}/>`),
  hastings: (o, ln, C) => `<g transform="rotate(30)"><path d="M0 -120 L0 110" ${ln(5)}/><path d="M-8 -120 L0 -136 L8 -120" ${o(C.grey, 3)}/><path d="M0 100 L-10 120 M0 92 L-10 112 M0 100 L10 120 M0 92 L10 112" ${ln(4, C.white)}/></g>
    <g transform="rotate(-30)"><path d="M0 -120 L0 110" ${ln(5)}/><path d="M-8 -120 L0 -136 L8 -120" ${o(C.grey, 3)}/><path d="M0 100 L-10 120 M0 92 L-10 112 M0 100 L10 120 M0 92 L10 112" ${ln(4, C.white)}/></g>
    <path d="M-60 -70 Q0 -90 60 -70 Q60 30 0 100 Q-60 30 -60 -70 Z" ${o(C.cream)}/><path d="M-50 -64 Q0 -80 50 -64" ${ln(3)}/>
    <path d="M0 -80 L0 96 M-56 -20 L56 -20" ${ln(12)}/><path d="M0 -80 L0 96 M-56 -20 L56 -20" stroke="${C.red}" stroke-width="7"/><circle cy="-20" r="12" ${o(C.gold, 4)}/>`,
  polar: (o, ln, C) => `<path d="M-130 40 Q-60 20 0 34 Q70 18 130 36 L130 100 L-130 100 Z" ${o(C.white)}/>
    <path d="M-110 40 L-60 -40 L-10 40 Z" ${o(C.orange)}/><path d="M-60 -40 L-40 40" ${ln(4)}/><path d="M-60 -40 L-66 -54 M-60 -40 L-52 -54" ${ln(4)}/><path d="M-60 40 L-52 10 L-44 40" ${o(C.dark, 3)}/>
    <path d="M40 56 L40 -90" ${ln(6)}/><path d="M40 -90 L100 -78 L40 -56" ${o(C.red)}/><circle cx="40" cy="-92" r="6" ${o(C.gold, 3)}/>
    <g transform="translate(26 76)"><path d="M-70 0 L30 0 Q46 0 46 -12" ${ln(5)}/><rect x="-66" y="-22" width="80" height="16" rx="3" ${o(C.brown, 4)}/><path d="M-56 -6 L-56 0 M0 -6 L0 0" ${ln(4)}/></g>
    ${[[-100, -90], [90, -40], [-10, -100], [110, -100], [-30, -60]].map(([x, y]) => `<path d="M${x - 7} ${y} L${x + 7} ${y} M${x} ${y - 7} L${x} ${y + 7} M${x - 5} ${y - 5} L${x + 5} ${y + 5} M${x - 5} ${y + 5} L${x + 5} ${y - 5}" ${ln(2.5, C.white)}/>`).join("")}`,
  /* ---------- batch 2: history ---------- */
  ballot: (o, ln, C) => `<path d="M-80 0 L80 0 L80 96 L-80 96 Z" ${o(C.brown)}/><path d="M-90 -14 L90 -14 L80 0 L-80 0 Z" ${o(C.brown, 5)}/><rect x="-40" y="-12" width="80" height="8" rx="3" fill="#000"/>
    <path d="M-56 30 L56 30 L56 70 L-56 70 Z" ${o(C.cream, 4)}/>${T(0, 60, 26, C.dark, "VOTE", 'letter-spacing="4"')}
    <g transform="translate(10 -60) rotate(-10)"><rect x="-34" y="-46" width="68" height="62" rx="3" ${o(C.white)}/><path d="M-22 -30 L4 -30 M-22 -16 L12 -16" ${ln(4, C.grey)}/><path d="M10 -6 L16 2 L28 -14" ${ln(5, C.red)}/></g>
    <g transform="translate(-92 -66)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-13" rx="10" ry="14" transform="rotate(${a})" ${o(C.white, 3)}/>`).join("")}<circle r="7" ${o(C.yellow, 3)}/></g>`,
  manifesto: (o, ln, C) => `<path d="M-110 70 L110 70 L110 92 L-110 92 Z" ${o(C.brown)}/>
    <g transform="rotate(-6)"><path d="M-80 60 L-80 -80 L70 -80 L70 60 Z" ${o(C.red)}/><rect x="-62" y="-62" width="114" height="104" ${o(C.cream, 4)}/>
    <path d="M-48 -40 L38 -40 M-48 -22 L20 -22 M-48 -4 L38 -4 M-48 14 L10 14" ${ln(5, C.grey)}/><path d="M-80 -80 L-92 -70 L-92 70 L-80 60" ${o(C.red, 4)}/></g>
    <g transform="translate(92 10)"><rect x="-12" y="0" width="24" height="60" ${o(C.cream)}/><path d="M0 0 L0 -8" ${ln(3)}/><path d="M0 -10 Q-14 -28 0 -50 Q14 -28 0 -10 Z" ${o(C.orange, 3)}/><path d="M0 -14 Q-5 -24 0 -32 Q5 -24 0 -14 Z" fill="${C.yellow}"/></g>`,
  vesuvius: (o, ln, C) => `<path d="M-40 -60 q-30 -14 -14 -38 q10 -24 36 -14 q20 -20 40 2 q24 -4 20 22 q12 20 -14 28 Z" ${o(C.grey)}/>
    <path d="M-130 70 L-30 -40 L30 -40 L130 70 Z" ${o(C.brown)}/><path d="M-30 -40 Q-14 -20 -24 6 Q0 -10 10 20 Q20 -14 30 -40 Z" ${o(C.orange, 4)}/>
    ${[[-50, -90], [56, -100], [10, -120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" ${o(C.red, 3)}/>`).join("")}
    <rect x="-120" y="70" width="240" height="22" ${o(C.cream)}/>${[-90, -50, 50, 90].map((x) => `<rect x="${x - 9}" y="10" width="18" height="60" ${o(C.cream, 4)}/><rect x="${x - 14}" y="2" width="28" height="10" ${o(C.cream, 3)}/>`).join("")}`,
  treaty: (o, ln, C) => `<rect x="-100" y="-90" width="150" height="190" rx="4" transform="rotate(-6)" ${o(C.cream)}/>
    <g transform="rotate(-6)">${[-64, -48, -32, -16, 0, 16].map((y, i) => `<path d="M-82 ${y} L${i % 2 ? 10 : 30} ${y}" ${ln(4, C.grey)}/>`).join("")}<path d="M-82 54 Q-60 40 -40 56 T0 52" ${ln(4)}/>
    <circle cx="20" cy="70" r="16" ${o(C.red, 4)}/><circle cx="-50" cy="76" r="14" ${o(C.red, 4)}/></g>
    <g transform="translate(70 -20) rotate(35)"><rect x="-10" y="-70" width="20" height="100" rx="8" ${o(C.dark)}/><rect x="-10" y="-20" width="20" height="10" ${o(C.gold, 3)}/><path d="M-10 30 L0 62 L10 30 Z" ${o(C.gold, 4)}/></g>`,
  hotline: (o, ln, C) => `<path d="M-100 90 L-80 20 L80 20 L100 90 Z" ${o(C.red)}/><rect x="-46" y="34" width="92" height="40" rx="10" ${o(C.dark, 4)}/>
    ${[-30, -10, 10, 30].map((x) => `<circle cx="${x}" cy="54" r="6" ${o(C.cream, 3)}/>`).join("")}
    <path d="M-96 -4 Q-100 -40 -70 -40 L70 -40 Q100 -40 96 -4 L70 6 L60 -14 L-60 -14 L-70 6 Z" ${o(C.red)}/>
    <path d="M-70 6 Q-90 40 -70 60" ${ln(4)}/><path d="M-110 -70 l-14 -14 M-96 -82 l-4 -20 M110 -70 l14 -14 M96 -82 l4 -20" ${ln(5, C.yellow)}/>`,
  longbow: (o, ln, C) => `<path d="M-130 96 Q-60 40 0 60 Q60 40 130 96 Z" ${o(C.green)}/>
    <path d="M-60 -110 Q20 0 -60 110" ${ln(12)}/><path d="M-60 -110 Q20 0 -60 110" fill="none" stroke="${C.brown}" stroke-width="7" stroke-linecap="round"/><path d="M-60 -110 L-60 110" ${ln(2.5, C.cream)}/>
    ${[-40, 0, 40].map((y, i) => `<g transform="translate(40 ${y}) rotate(${-10 + i * 10})"><path d="M-70 0 L60 0" ${ln(5)}/><path d="M60 -8 L80 0 L60 8 Z" ${o(C.grey, 3)}/><path d="M-70 0 L-84 -10 M-64 0 L-78 -10 M-70 0 L-84 10 M-64 0 L-78 10" ${ln(4, C.white)}/></g>`).join("")}`,
  plague: (o, ln, C) => `<path d="M-90 -40 Q-90 -110 0 -110 Q90 -110 90 -40 L110 -40 L110 -28 L-110 -28 L-110 -40 Z" ${o(C.dark)}/>
    <path d="M-70 -28 Q-80 40 -40 60 L40 60 Q80 40 70 -28 Z" ${o(C.cream)}/>
    <circle cx="-30" cy="0" r="18" ${o(C.dark, 4)}/><circle cx="30" cy="0" r="18" ${o(C.dark, 4)}/><circle cx="-30" cy="0" r="10" ${o(C.yellow, 3)}/><circle cx="30" cy="0" r="10" ${o(C.yellow, 3)}/>
    <path d="M-20 24 Q0 20 20 24 Q40 70 0 110 Q-10 70 -20 24 Z" ${o(C.cream)}/><path d="M0 30 Q8 70 0 100" ${ln(3)}/>
    <path d="M-40 60 L-80 100 L80 100 L40 60" ${o(C.dark)}/>`,

  /* ---------- batch 2: science ---------- */
  telescope: (o, ln, C) => `${[[-90, -80, 8], [40, -100, 6], [100, -40, 10], [-20, -60, 5], [90, -110, 5]].map(([x, y, r]) => `<path d="${star(x, y, r, 4, .3)}" fill="${C.white}"/>`).join("")}
    <g transform="rotate(-32)"><rect x="-70" y="-18" width="120" height="36" rx="6" ${o(C.blue)}/><rect x="50" y="-24" width="30" height="48" rx="6" ${o(C.blue)}/><rect x="-96" y="-10" width="28" height="20" rx="4" ${o(C.gold, 4)}/><rect x="-20" y="-20" width="12" height="40" ${o(C.gold, 4)}/></g>
    <path d="M-10 10 L-60 100 M-10 10 L40 100 M-10 10 L-10 100" ${ln(7)}/>`,
  plantair: (o, ln, C) => `<path d="M-50 40 L50 40 L40 100 L-40 100 Z" ${o(C.orange)}/><rect x="-58" y="28" width="116" height="16" rx="4" ${o(C.orange, 4)}/>
    <path d="M0 28 L0 -50" ${ln(6, C.green)}/>${leaf(o, C, 0, -10, -150, 2.4)}${leaf(o, C, 0, -30, -30, 2.4)}${leaf(o, C, 0, -50, -90, 2)}
    ${[[-100, -70], [100, -50], [-96, 10], [100, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" ${o(C.white, 3)}/><path d="M${x + (x < 0 ? 18 : -18)} ${y} L${x + (x < 0 ? 46 : -46)} ${y + 10}" ${ln(4, C.sky)}/><path d="M${x + (x < 0 ? 46 : -46)} ${y + 10} l${x < 0 ? -12 : 12} -10 M${x + (x < 0 ? 46 : -46)} ${y + 10} l${x < 0 ? -14 : 14} 6" ${ln(4, C.sky)}/>`).join("")}`,
  xray: (o, ln, C) => `<rect x="-90" y="-100" width="180" height="200" rx="8" ${o(C.dark)}/><rect x="-78" y="-88" width="156" height="176" rx="4" fill="${C.blue}" opacity=".5"/>
    <g fill="${C.white}" stroke="${C.dark}" stroke-width="2"><rect x="-26" y="40" width="52" height="40" rx="14"/>
    ${[-30, -12, 6, 24].map((x, i) => `<rect x="${x - 6}" y="${-50 + Math.abs(i - 1.5) * 8}" width="13" height="38" rx="6"/><rect x="${x - 5}" y="${-6 + Math.abs(i - 1.5) * 6}" width="11" height="34" rx="5"/>`).join("")}
    <rect x="34" y="-6" width="12" height="34" rx="5" transform="rotate(40 40 10)"/><rect x="56" y="-20" width="11" height="30" rx="5" transform="rotate(40 60 -6)"/></g>
    <rect x="-40" y="-112" width="80" height="18" rx="4" ${o(C.grey, 4)}/>`,
  rocket2: (o, ln, C) => `${[[-100, -90], [90, -100], [110, 40], [-110, 60], [-40, -110], [40, 90]].map(([x, y]) => `<path d="${star(x, y, 7, 4, .3)}" fill="${C.white}"/>`).join("")}
    <circle cx="-80" cy="50" r="24" ${o(C.teal)}/><circle cx="84" cy="-40" r="16" ${o(C.pink)}/><circle cx="-70" cy="-50" r="10" ${o(C.yellow, 4)}/>
    <g transform="rotate(35)"><path d="M0 -100 Q30 -60 26 30 L-26 30 Q-30 -60 0 -100 Z" ${o(C.white)}/><circle cy="-30" r="14" ${o(C.sky, 4)}/>
    <path d="M-26 0 L-50 40 L-24 30 Z M26 0 L50 40 L24 30 Z" ${o(C.red)}/><path d="M-16 30 Q0 90 16 30 Z" ${o(C.orange)}/><path d="M-8 30 Q0 60 8 30 Z" fill="${C.yellow}"/></g>`,
  molecule: (o, ln, C) => `<path d="M0 -20 L-70 40 M0 -20 L70 40" ${ln(14)}/><path d="M0 -20 L-70 40 M0 -20 L70 40" stroke="${C.grey}" stroke-width="8"/>
    <circle cx="0" cy="-20" r="56" ${o(C.red)}/><circle cx="-76" cy="46" r="34" ${o(C.white)}/><circle cx="76" cy="46" r="34" ${o(C.white)}/>
    <path d="M-20 -50 Q-6 -62 10 -58 M-90 30 Q-82 22 -72 22 M62 30 Q70 22 80 22" ${ln(5, C.white)}/>${T(0, -6, 36, C.white, "O")}${T(-76, 58, 30, C.dark, "H")}${T(76, 58, 30, C.dark, "H")}`,
  stethoscope: (o, ln, C) => `<path d="M-60 -90 Q-70 -10 -20 20 Q20 40 20 70" ${ln(12)}/><path d="M60 -90 Q70 -10 20 20" ${ln(12)}/>
    <path d="M-60 -90 Q-70 -10 -20 20 Q20 40 20 70 M60 -90 Q70 -10 20 20" fill="none" stroke="${C.dark}" stroke-width="7"/>
    <circle cx="-60" cy="-94" r="9" ${o(C.grey, 4)}/><circle cx="60" cy="-94" r="9" ${o(C.grey, 4)}/>
    <path d="M20 70 Q20 100 50 100 Q80 100 80 70" ${ln(8)}/><circle cx="80" cy="60" r="26" ${o(C.grey)}/><circle cx="80" cy="60" r="16" ${o(C.white, 4)}/>
    <path d="M-110 60 L-90 60 L-80 40 L-66 84 L-54 50 L-46 60 L-24 60" ${ln(5, C.red)}/>`,
  kettle: (o, ln, C) => `<path d="M-30 -70 q-14 -14 0 -26 q14 -12 4 -26 M0 -80 q-14 -14 0 -26 q14 -12 4 -26" ${ln(5, C.white)}/>
    <path d="M-70 80 Q-90 -20 -30 -50 L30 -50 Q90 -20 70 80 Z" ${o(C.red)}/><rect x="-80" y="76" width="160" height="16" rx="6" ${o(C.dark, 4)}/>
    <path d="M-30 -50 Q0 -110 30 -50" ${ln(10)}/><path d="M-30 -50 Q0 -110 30 -50" fill="none" stroke="${C.dark}" stroke-width="5"/>
    <path d="M70 20 L110 -30 L116 -24 L84 40 Z" ${o(C.red)}/><path d="M-50 0 Q-40 40 -20 50" ${ln(5, C.white)}/>
    <g transform="translate(-112 0)"><rect x="-8" y="-60" width="16" height="96" rx="8" ${o(C.white, 4)}/><circle cy="44" r="16" ${o(C.red, 4)}/><rect x="-3" y="-30" width="6" height="70" fill="${C.red}"/></g>`,
  earthstar: (o, ln, C) => `<circle cx="-60" cy="30" r="50" ${o(C.blue)}/><path d="M-90 10 Q-70 -10 -50 6 Q-40 30 -66 40 Q-90 40 -90 10 Z M-40 50 Q-24 40 -16 56 Q-28 74 -44 66 Z" ${o(C.green, 4)}/>
    <path d="M-4 0 L90 -60" stroke="${C.white}" stroke-width="4" stroke-dasharray="10 9" fill="none"/>
    <path d="${star(100, -66, 26, 4, .3)}" ${o(C.white, 3)}/>${T(40, -50, 34, C.white, "?")}
    ${[[100, 60], [-110, -80], [30, -110], [110, 0]].map(([x, y]) => `<path d="${star(x, y, 6, 4, .3)}" fill="${C.white}"/>`).join("")}`,
  ptable: (o, ln, C) => { const cell = (x, y, c, t) => `<rect x="${x}" y="${y}" width="44" height="44" rx="4" ${o(c, 4)}/>${t ? T(x + 22, y + 32, 26, C.dark, t) : ""}`;
    return cell(-110, -90, C.yellow, "?") + cell(-110, -42, C.pink) + cell(-62, -42, C.pink) + cell(-110, 6, C.orange) + cell(-62, 6, C.orange) + cell(66, -90, C.sky) + cell(66, -42, C.teal) + cell(18, -42, C.teal) + cell(-30, -42, C.teal) + cell(-30, 6, C.green) + cell(18, 6, C.green) + cell(66, 6, C.green) + cell(-110, 54, C.purple) + cell(-62, 54, C.purple) + cell(-14, 54, C.grey) + cell(34, 54, C.grey); },
  cell: (o, ln, C) => `<ellipse rx="120" ry="84" ${o(C.green)}/><ellipse rx="108" ry="72" fill="${C.sky}" opacity=".6"/>
    <circle cx="-30" cy="-6" r="30" ${o(C.purple)}/><circle cx="-34" cy="-10" r="10" ${o(C.pink, 3)}/>
    <g transform="translate(50 30) rotate(-20)"><ellipse rx="34" ry="16" ${o(C.orange)}/><path d="M-24 0 Q-16 -10 -8 0 T8 0 T24 0" ${ln(3)}/></g>
    <g transform="translate(46 -40) rotate(30)"><ellipse rx="22" ry="11" ${o(C.orange, 4)}/><path d="M-14 0 Q-8 -6 -2 0 T10 0" ${ln(3)}/></g>
    ${[[-70, 40], [-60, -50], [10, 50], [80, -10], [0, -56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${C.dark}"/>`).join("")}`,
  torch: (o, ln, C) => `<path d="M-40 -20 L120 -80 L120 80 L-40 20 Z" fill="${C.yellow}" opacity=".55"/>
    <g transform="translate(-70 0)"><rect x="-56" y="-16" width="70" height="32" rx="8" ${o(C.dark)}/><path d="M14 -16 L34 -28 L34 28 L14 16 Z" ${o(C.grey)}/><rect x="-36" y="-22" width="14" height="8" rx="2" ${o(C.red, 3)}/></g>
    ${[-50, -20, 10, 40].map((y, i) => `<path d="M${10 + i * 12} ${y * .9} L${70 + i * 12} ${y * 1.4}" ${ln(4, C.white)}/>`).join("")}
    <path d="M60 -110 l-20 40 l20 0 l-16 40" ${ln(6, C.yellow)}/>`,
  atmosphere: (o, ln, C) => `<circle r="108" fill="${C.sky}" opacity=".45"/><circle r="92" fill="${C.sky}" opacity=".6"/><circle r="74" ${o(C.blue)}/>
    <path d="M-50 -30 Q-30 -60 0 -46 Q20 -20 -10 0 Q-40 10 -50 -30 Z M20 20 Q50 0 60 30 Q40 60 16 50 Z" ${o(C.green, 4)}/>
    <path d="M-100 -60 Q-60 -110 0 -104 M60 -90 Q100 -60 104 -10 M80 80 Q40 110 -10 104" ${ln(5, C.white)}/><path d="M-6 -112 l10 8 l-12 6 M98 -20 l6 14 l-14 -2" ${ln(5, C.white)}/>`,
  germs: (o, ln, C) => `${[[-80, -60, 22, C.green], [80, -70, 18, C.purple], [-90, 60, 18, C.purple], [90, 60, 22, C.green]].map(([x, y, r, c]) => `<g transform="translate(${x} ${y})">${Array.from({ length: 8 }, (_, i) => `<path d="M0 0 L0 ${-r - 10}" transform="rotate(${i * 45})" ${ln(4)}/><circle cy="${-r - 12}" r="4" transform="rotate(${i * 45})" ${o(c, 2)}/>`).join("")}<circle r="${r}" ${o(c)}/><circle cx="-6" cy="-4" r="3" fill="#000"/><circle cx="6" cy="-4" r="3" fill="#000"/><path d="M-6 6 Q0 2 6 6" ${ln(3)}/></g>`).join("")}
    <path d="M0 -76 Q40 -66 54 -56 Q54 30 0 80 Q-54 30 -54 -56 Q-40 -66 0 -76 Z" ${o(C.cream)}/><path d="M0 -50 L0 50 M-30 -10 L30 -10" ${ln(10, C.red)}/>`,
  anvil: (o, ln, C) => `<path d="M-90 -20 L80 -20 Q110 -20 120 -40 Q110 0 60 0 L40 0 L30 40 L60 70 L-60 70 L-30 40 L-40 0 L-70 0 Z" ${o(C.dark)}/><path d="M-80 -14 L60 -14" ${ln(3, C.grey)}/>
    <rect x="-70" y="70" width="140" height="20" ${o(C.brown)}/>
    <g transform="translate(-40 -60) rotate(-30)"><rect x="-6" y="-10" width="12" height="80" rx="4" ${o(C.brown)}/><rect x="-26" y="-30" width="52" height="24" rx="4" ${o(C.grey)}/></g>
    <path d="M10 -40 l10 -20 M30 -36 l24 -12 M-6 -44 l-4 -20" ${ln(4, C.orange)}/><circle cx="40" cy="-60" r="4" fill="${C.yellow}"/><circle cx="64" cy="-46" r="3" fill="${C.yellow}"/>`,
  wholeplant: (o, ln, C) => `<circle cx="80" cy="-84" r="22" ${o(C.yellow)}/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 -30 L0 -38" transform="translate(80 -84) rotate(${a})" ${ln(4)}/>`).join("")}
    <rect x="-120" y="30" width="240" height="70" ${o(C.brown)}/><path d="M0 30 Q-10 60 -40 80 M0 30 Q6 70 20 90 M0 40 Q30 50 50 70" ${ln(4, C.cream)}/>
    <path d="M0 30 L0 -70" ${ln(6, C.green)}/>${leaf(o, C, 0, 0, -160, 2)}${leaf(o, C, 0, -24, -20, 2)}${leaf(o, C, 0, -46, -150, 1.6)}
    <g transform="translate(0 -80)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-12" rx="8" ry="12" transform="rotate(${a})" ${o(C.pink, 3)}/>`).join("")}<circle r="6" ${o(C.yellow, 3)}/></g>`,
  octoheart: (o, ln, C) => `<g transform="translate(-30 10) scale(.78)">${D.octopus(o, ln, C)}</g>
    <g transform="translate(78 -60)"><path d="M0 34 C-40 6 -40 -30 -16 -30 C-6 -30 0 -22 0 -16 C0 -22 6 -30 16 -30 C40 -30 40 6 0 34 Z" ${o(C.red)}/>${T(0, 10, 32, C.white, "?")}</g>`,
  seismo: (o, ln, C) => `<rect x="-110" y="-60" width="220" height="120" rx="8" ${o(C.cream)}/>
    <path d="M-110 0 L-70 0 L-60 -10 L-50 10 L-40 -30 L-26 44 L-12 -50 L2 40 L14 -20 L26 16 L36 -8 L50 0 L110 0" ${ln(4, C.red)}/>
    <path d="M110 0 L96 -4" ${ln(3)}/><rect x="-120" y="-80" width="30" height="160" rx="6" ${o(C.grey)}/><rect x="90" y="-80" width="30" height="160" rx="6" ${o(C.grey)}/>
    <path d="M-80 80 L-60 100 L-40 80 L-20 100 M20 100 L40 80 L60 100 L80 80" ${ln(5, C.brown)}/>`,
  sunpills: (o, ln, C) => `<g transform="translate(-60 -40)">${Array.from({ length: 10 }, (_, i) => `<path d="M0 -44 L0 -60" transform="rotate(${i * 36})" ${ln(6)}/>`).join("")}<circle r="36" ${o(C.yellow)}/></g>
    <g transform="translate(50 20)"><rect x="-40" y="-40" width="80" height="100" rx="10" ${o(C.orange)}/><rect x="-46" y="-62" width="92" height="26" rx="6" ${o(C.white)}/><rect x="-30" y="-10" width="60" height="40" rx="4" ${o(C.cream, 4)}/>${T(0, 20, 26, C.dark, "?")}</g>
    <g transform="translate(-70 70) rotate(-30)"><rect x="-26" y="-10" width="52" height="20" rx="10" ${o(C.white, 4)}/><path d="M-26 -10 L0 -10 L0 10 L-16 10 Q-26 10 -26 0 Z" fill="${C.red}"/></g>`,
  hotplanet: (o, ln, C) => `<g transform="translate(-50 10)"><circle r="56" ${o(C.orange)}/><path d="M-50 -10 Q-20 -24 10 -10 T56 -6 M-46 24 Q-10 10 30 26" ${ln(4, C.red)}/>
    <path d="M-30 -60 Q-20 -86 -4 -70 Q4 -100 24 -76 Q40 -96 46 -64" ${ln(5, C.red)}/></g>
    <g transform="translate(80 -10)"><rect x="-12" y="-80" width="24" height="120" rx="12" ${o(C.white)}/><circle cy="52" r="24" ${o(C.red)}/><rect x="-5" y="-70" width="10" height="110" fill="${C.red}"/>${[-60, -40, -20, 0, 20].map((y) => `<path d="M12 ${y} L22 ${y}" ${ln(3)}/>`).join("")}</g>`,
  helix: (o, ln, C) => { let s = ""; for (let i = 0; i <= 12; i++) { const y = -110 + i * 18, x = Math.sin(i * .6) * 60; s += `<path d="M${x.toFixed(1)} ${y} L${(-x).toFixed(1)} ${y}" ${ln(6, [C.red, C.blue, C.yellow, C.green][i % 4])}/>`; }
    const strand = (k) => "M" + Array.from({ length: 25 }, (_, i) => `${(k * Math.sin(i * .3) * 60).toFixed(1)} ${-110 + i * 9}`).join(" L");
    return s + `<path d="${strand(1)}" ${ln(12)}/><path d="${strand(1)}" fill="none" stroke="${C.purple}" stroke-width="7"/><path d="${strand(-1)}" ${ln(12)}/><path d="${strand(-1)}" fill="none" stroke="${C.teal}" stroke-width="7"/>`; },
  atom2: (o, ln, C) => `${[0, 60, 120].map((a) => `<ellipse rx="110" ry="36" transform="rotate(${a})" ${ln(5)}/>`).join("")}
    <circle cx="-14" cy="-10" r="18" ${o(C.red, 4)}/><circle cx="14" cy="-8" r="18" ${o(C.grey, 4)}/><circle cx="-4" cy="14" r="18" ${o(C.red, 4)}/><circle cx="18" cy="16" r="18" ${o(C.grey, 4)}/>
    ${[[110, 0], [-55, -95], [-55, 95]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" ${o(C.blue, 3)}/>`).join("")}`,
  circuit: (o, ln, C) => `<path d="M-100 -60 L100 -60 L100 70 L-100 70 Z" ${ln(6)}/>
    <rect x="-130" y="-10" width="60" height="40" fill="${C.white}" stroke="none"/><g transform="translate(-100 10) rotate(90)"><rect x="-30" y="-16" width="60" height="32" rx="4" ${o(C.dark)}/><rect x="30" y="-8" width="8" height="16" ${o(C.grey, 3)}/><rect x="-30" y="-16" width="20" height="32" fill="${C.orange}"/></g>
    <g transform="translate(0 -60)"><rect x="-36" y="-14" width="72" height="28" rx="12" ${o(C.cream)}/>${[-18, -2, 14].map((x, i) => `<rect x="${x - 4}" y="-14" width="8" height="28" fill="${[C.red, C.purple, C.gold][i]}"/>`).join("")}</g>
    <g transform="translate(100 0)"><circle cy="-6" r="26" ${o(C.yellow)}/><rect x="-14" y="18" width="28" height="22" ${o(C.grey, 4)}/><path d="M-8 -6 L-4 8 M8 -6 L4 8 M-8 -6 Q0 -16 8 -6" ${ln(3)}/></g>
    <path d="M128 -40 l12 -8 M132 -10 l16 0 M128 20 l12 8" ${ln(4, C.yellow)}/>`,
  nighttree: (o, ln, C) => `<path d="M60 -90 a40 40 0 1 0 30 60 a32 32 0 1 1 -30 -60 Z" ${o(C.cream)}/>
    ${[[-100, -100], [0, -110], [110, 20], [-30, -70]].map(([x, y]) => `<path d="${star(x, y, 6, 4, .3)}" fill="${C.white}"/>`).join("")}
    <path d="M-80 100 L-70 0 Q-60 -30 -90 -60 M-70 10 Q-40 -20 -10 -30 M-74 -20 Q-110 -40 -120 -30 M-10 -30 Q0 -50 20 -56" ${ln(16)}/><path d="M-80 100 L-70 0 Q-60 -30 -90 -60 M-70 10 Q-40 -20 -10 -30 M-74 -20 Q-110 -40 -120 -30 M-10 -30 Q0 -50 20 -56" fill="none" stroke="${C.brown}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-130 100 Q0 70 130 100" ${o(C.green)}/>${T(40, 40, 54, C.white, "?")}`,
  frozen: (o, ln, C) => `<g transform="translate(-40 0)"><rect x="-16" y="-100" width="32" height="160" rx="16" ${o(C.white)}/><circle cy="70" r="30" ${o(C.sky)}/><rect x="-7" y="30" width="14" height="40" fill="${C.sky}"/>
    ${[-80, -60, -40, -20, 0, 20].map((y) => `<path d="M16 ${y} L28 ${y}" ${ln(3)}/>`).join("")}</g>
    ${[[60, -60, 30], [80, 50, 22], [-100, -80, 16]].map(([x, y, r]) => `<g transform="translate(${x} ${y})">${[0, 60, 120].map((a) => `<path d="M0 ${-r} L0 ${r} M-${r * .3} ${-r * .7} L0 ${-r * .45} L${r * .3} ${-r * .7} M-${r * .3} ${r * .7} L0 ${r * .45} L${r * .3} ${r * .7}" transform="rotate(${a})" ${ln(4, C.sky)}/>`).join("")}</g>`).join("")}
    <path d="M-120 100 L-100 80 L-80 96 L-50 76 L-20 98 L20 80 L50 96 L80 78 L120 100 Z" ${o(C.white)}/>`,

  /* ---------- batch 2: geography ---------- */
  boomerang: (o, ln, C) => `<path d="M-100 -20 Q-40 -110 60 -60 Q20 -64 -20 -40 Q-60 -14 -80 20 Z" ${o(C.brown)}/>${[[-70, -40], [-40, -64], [0, -70], [30, -66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${C.cream}"/>`).join("")}
    <path d="M-110 -40 q-10 -10 -4 -20 M70 -80 q10 -10 4 -22" ${ln(4, C.white)}/>
    <g transform="translate(40 30)"><path d="M0 70 Q-46 10 -46 -14 A46 46 0 1 1 46 -14 Q46 10 0 70 Z" ${o(C.red)}/><circle cy="-14" r="18" ${o(C.white, 4)}/></g>`,
  nile: (o, ln, C) => oval("nile", ln, `<rect x="-130" y="-110" width="260" height="220" fill="${C.sky}"/><circle cx="80" cy="-70" r="24" ${o(C.yellow)}/><path d="M-130 100 L-130 -30 Q0 -50 130 -30 L130 100 Z" ${o(C.yellow)}/>
    <path d="M-40 100 Q-10 50 -40 10 Q-60 -20 -20 -40 L20 -40 Q-20 -20 0 10 Q30 50 30 100 Z" ${o(C.blue)}/>
    <g transform="translate(-6 60) rotate(-70)"><path d="M-40 0 Q-20 -12 20 -8 Q40 -6 46 0 Q40 6 20 8 Q-20 12 -40 0 Z" ${o(C.green, 4)}/><circle cx="30" cy="-6" r="3" fill="#000"/></g>
    <g transform="translate(-90 20)"><path d="M0 60 Q4 20 0 -20" ${ln(8, C.brown)}/>${[-60, -20, 20, 60, 100].map((a) => leaf(o, C, 0, -20, a + 180, 1.8)).join("")}</g>
    <g transform="translate(90 40)"><path d="M0 60 Q-4 20 0 -10" ${ln(8, C.brown)}/>${[-60, -20, 20, 60, 100].map((a) => leaf(o, C, 0, -10, a + 180, 1.5)).join("")}</g>`),
  maple: (o, ln, C) => `<path d="M0 -100 L14 -60 L36 -70 L30 -30 L70 -50 L60 -20 L90 -10 L50 20 L60 40 L10 30 L6 80 L-6 80 L-10 30 L-60 40 L-50 20 L-90 -10 L-60 -20 L-70 -50 L-30 -30 L-36 -70 L-14 -60 Z" ${o(C.red)}/>
    <path d="M0 80 L0 -60 M0 0 L40 -26 M0 0 L-40 -26" ${ln(3)}/>
    <g transform="translate(80 50)"><path d="M0 50 Q-30 10 -30 -6 A30 30 0 1 1 30 -6 Q30 10 0 50 Z" ${o(C.gold)}/><circle cy="-6" r="11" ${o(C.white, 4)}/></g>`,
  crowd: (o, ln, C) => { const p = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 40 Q-22 4 0 4 Q22 4 22 40 Z" ${o(c, 5)}/><circle cy="-12" r="14" ${o(C.cream, 5)}/></g>`;
    return [[-90, -50, .8, C.teal], [-40, -56, .8, C.purple], [10, -52, .8, C.orange], [60, -56, .8, C.blue], [100, -50, .8, C.pink], [-110, 0, 1, C.red], [-60, -4, 1, C.yellow], [-10, 0, 1, C.green], [40, -4, 1, C.red], [90, 0, 1, C.teal], [-80, 50, 1.2, C.blue], [-20, 54, 1.2, C.orange], [40, 50, 1.2, C.purple], [96, 54, 1.2, C.yellow]].map((a) => p(...a)).join(""); },
  everest: (o, ln, C) => `<path d="M-130 90 L-30 -100 L10 -40 L40 -70 L130 90 Z" ${o(C.grey)}/><path d="M-30 -100 L-56 -50 L-40 -56 L-30 -40 L-16 -60 L10 -40 Z M40 -70 L24 -40 L40 -46 L54 -40 Z" ${o(C.white, 4)}/>
    <path d="M-30 -100 L-30 -124" ${ln(4)}/><path d="M-30 -124 L-8 -118 L-30 -112" ${o(C.red, 3)}/>
    <path d="M-120 40 Q-60 10 20 30" ${ln(3)}/>${[-104, -84, -64, -44, -24, -4].map((x, i) => `<path d="M${x} ${32 - i * 4} l8 0 l-2 14 l-8 0 Z" ${o([C.blue, C.white, C.red, C.green, C.yellow, C.blue][i], 2)}/>`).join("")}`,
  desert: (o, ln, C) => oval("desert", ln, `<rect x="-130" y="-110" width="260" height="220" fill="${C.sky}"/>
    <circle cx="-80" cy="-70" r="22" ${o(C.yellow)}/><path d="M-130 70 Q-80 20 -20 50 L-130 110 Z" ${o(C.yellow)}/>
    <g transform="translate(-70 40)"><rect x="-8" y="-50" width="16" height="70" rx="8" ${o(C.green, 4)}/><path d="M-8 -20 L-24 -20 L-24 -40 M8 -10 L22 -10 L22 -34" ${ln(10)}/><path d="M-8 -20 L-24 -20 L-24 -40 M8 -10 L22 -10 L22 -34" fill="none" stroke="${C.green}" stroke-width="5" stroke-linecap="round"/></g>
    <path d="M130 110 L-130 110 L20 30 Q70 0 130 30 Z" ${o(C.white)}/><g transform="translate(70 -40)">${[0, 60, 120].map((a) => `<path d="M0 -24 L0 24 M-7 -17 L0 -10 L7 -17 M-7 17 L0 10 L7 17" transform="rotate(${a})" ${ln(4, C.sky)}/>`).join("")}</g>
    <g transform="translate(60 56)"><ellipse cx="0" cy="10" rx="14" ry="20" ${o(C.dark, 4)}/><ellipse cx="0" cy="14" rx="8" ry="13" fill="${C.white}"/><circle cy="-14" r="10" ${o(C.dark, 4)}/><path d="M-3 -12 L0 -8 L3 -12 Z" fill="${C.orange}"/></g>`),
  isle: (o, ln, C) => `<path d="M-130 30 Q-110 18 -90 30 T-50 30 T-10 30 T30 30 T70 30 T110 30 T150 30 L150 100 L-130 100 Z" ${o(C.blue)}/>
    <path d="M-100 40 Q-80 -20 -20 -30 Q40 -50 90 -10 Q110 20 80 40 Z" ${o(C.green)}/><path d="M-40 -28 L-20 -60 L0 -30 M0 -34 L20 -70 L40 -38" ${o(C.grey, 4)}/>
    <g transform="translate(64 -40)"><path d="M-12 30 L-8 -40 L8 -40 L12 30 Z" ${o(C.white)}/><path d="M-10 -10 L10 -10 M-11 10 L11 10" ${ln(8, C.red)}/><rect x="-12" y="-56" width="24" height="16" ${o(C.yellow, 4)}/><path d="M-14 -56 L0 -70 L14 -56 Z" ${o(C.red, 4)}/>
    <path d="M14 -50 L60 -66 L60 -34 Z" fill="${C.yellow}" opacity=".5"/></g>`,
  magnify: (o, ln, C) => `<path d="M-120 -60 Q-60 -90 0 -60 Q60 -30 120 -60 L120 80 Q60 110 0 80 Q-60 50 -120 80 Z" ${o(C.cream)}/>
    <path d="M-100 -20 Q-60 -40 -30 -10 Q-10 20 -50 40 Q-90 50 -100 -20 Z M40 0 Q70 -20 90 10 Q90 50 50 40 Z" ${o(C.green, 3)}/>
    <g transform="translate(-10 -10)"><circle r="50" ${o(C.sky)}/><circle r="50" fill="${C.white}" opacity=".3"/><circle cx="4" cy="6" r="4" fill="${C.red}"/><path d="M-30 -20 Q-20 -36 0 -40" ${ln(5, C.white)}/>
    <path d="M36 36 L84 84" ${ln(18)}/><path d="M40 40 L84 84" stroke="${C.brown}" stroke-width="10" stroke-linecap="round"/></g>`,
  souk: (o, ln, C) => `<path d="M-120 -30 L0 -90 L120 -30 Z" ${o(C.red)}/><path d="M-80 -50 L-60 -30 M-40 -70 L-20 -30 M0 -90 L20 -30 M40 -70 L60 -30" ${ln(3, C.yellow)}/>
    <path d="M-110 -30 L-110 60 M110 -30 L110 60" ${ln(6, C.brown)}/>
    ${[[-70, C.orange], [0, C.red], [70, C.yellow]].map(([x, c]) => `<path d="M${x - 34} 40 L${x + 34} 40 L${x + 26} 80 L${x - 26} 80 Z" ${o(C.brown, 4)}/><path d="M${x - 30} 40 Q${x} 0 ${x + 30} 40 Z" ${o(c)}/>`).join("")}
    <rect x="-130" y="80" width="260" height="16" ${o(C.brown, 4)}/>`,
  bridge: (o, ln, C) => `<path d="M-130 50 Q-110 40 -90 50 T-50 50 T-10 50 T30 50 T70 50 T110 50 T150 50 L150 100 L-130 100 Z" ${o(C.blue)}/>
    <path d="M-130 10 L130 10 L130 26 L-130 26 Z" ${o(C.grey)}/>${[-90, -30, 30, 90].map((x) => `<path d="M${x - 24} 26 Q${x} 0 ${x + 24} 26 L${x + 24} 60 L${x - 24} 60 Z" fill="none"/><rect x="${x - 6}" y="26" width="12" height="34" ${o(C.grey, 4)}/>`).join("")}
    ${[-90, -30, 30, 90].map((x, i) => i < 3 ? `<path d="M${x + 6} 26 Q${x + 30} 50 ${x + 54} 26" ${ln(4)}/>` : "").join("")}
    <path d="M-120 10 L-120 -40 M120 10 L120 -40" ${ln(5)}/><path d="M-120 -40 Q0 20 120 -40" ${ln(4)}/>
    <g transform="translate(40 74)"><path d="M-40 -10 L40 -10 L30 10 L-30 10 Z" ${o(C.red, 4)}/><rect x="-16" y="-26" width="32" height="16" ${o(C.white, 3)}/></g>`,
  monolith: (o, ln, C) => `<circle cx="80" cy="-70" r="22" ${o(C.yellow)}/><path d="M-130 70 L130 70 L130 100 L-130 100 Z" ${o(C.yellow)}/>
    <path d="M-110 70 Q-110 -20 -60 -30 Q0 -40 60 -30 Q110 -20 110 70 Z" ${o(C.orange)}/><path d="M-60 -20 Q-56 20 -66 60 M-20 -26 Q-14 20 -24 66 M30 -24 Q36 20 26 66 M76 -16 Q80 20 74 60" ${ln(3, C.red)}/>
    <g transform="translate(-110 60)"><path d="M0 0 L0 -26" ${ln(5, C.brown)}/><ellipse cy="-30" rx="16" ry="10" ${o(C.green, 3)}/></g>`,
  flags: (o, ln, C) => `<circle r="82" ${o(C.blue)}/><path d="M-50 -50 Q-20 -70 10 -50 Q30 -10 0 20 Q-30 30 -50 0 Z M20 30 Q50 20 60 50 Q40 70 20 60 Z" ${o(C.green, 4)}/>
    ${[[-100, -70, C.red], [100, -60, C.yellow], [-96, 70, C.green], [96, 70, C.purple], [0, -110, C.orange]].map(([x, y, c]) => `<path d="M${x} ${y + 26} L${x} ${y - 20}" ${ln(4)}/><path d="M${x} ${y - 20} L${x + 30} ${y - 12} L${x} ${y - 2} Z" ${o(c, 3)}/>`).join("")}`,
  canoe: (o, ln, C) => `<path d="M-130 20 L130 20 L130 100 L-130 100 Z" ${o(C.blue)}/>${[-110, -80, 80, 110].map((x, i) => `<path d="M${x} 24 L${x - 18} 24 L${x} -40 L${x + 18} 24 Z" ${o(C.green, 4)}/>`).join("")}
    <path d="M-130 20 Q-90 -10 -50 20 M50 20 Q90 -20 130 20" ${o(C.green, 4)}/>
    <path d="M-70 50 Q0 80 70 50 Q0 60 -70 50 Z" ${o(C.red)}/><circle cx="-10" cy="30" r="10" ${o(C.cream, 4)}/><path d="M-10 40 L-10 54" ${ln(8)}/>
    <path d="M-40 20 L30 70" ${ln(5, C.brown)}/><path d="M24 64 L40 80 L46 70 Z" ${o(C.brown, 3)}/>
    <path d="M-90 80 q10 -6 20 0 M60 84 q10 -6 20 0" ${ln(3, C.white)}/>`,
  passport: (o, ln, C) => `<g transform="rotate(-8)"><rect x="-70" y="-90" width="140" height="180" rx="10" ${o(C.blue)}/><circle cy="-10" r="34" fill="none" stroke="${C.gold}" stroke-width="4"/><path d="M-34 -10 L34 -10 M0 -44 Q-20 -10 0 24 Q20 -10 0 -44" stroke="${C.gold}" stroke-width="3" fill="none"/>
    ${T(0, 60, 18, C.gold, "PASSPORT", 'letter-spacing="2"')}</g>
    ${[[-90, -70, C.red, 0], [86, -40, C.green, 20], [80, 70, C.purple, -14], [-86, 70, C.orange, 10]].map(([x, y, c, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-28" y="-18" width="56" height="36" rx="6" fill="none" stroke="${c}" stroke-width="4"/><path d="M-16 0 L16 0" stroke="${c}" stroke-width="4"/></g>`).join("")}`,
  ferry: (o, ln, C) => oval("ferry", ln, `<path d="M-130 100 L-130 -110 L-40 -110 Q-30 -60 -60 -20 Q-90 30 -70 100 Z" ${o(C.green)}/><path d="M130 100 L130 -110 L70 -110 Q50 -40 80 10 Q100 60 80 100 Z" ${o(C.green)}/>
    <path d="M-68 -110 L72 -110 L80 100 L-68 100 Z" fill="${C.blue}" opacity="0"/><path d="M-40 -110 Q-30 -60 -60 -20 Q-90 30 -70 100 L80 100 Q100 60 80 10 Q50 -40 70 -110 Z" ${o(C.blue)}/>
    <g transform="translate(4 -6)"><path d="M-36 0 L36 0 L28 20 L-28 20 Z" ${o(C.red, 4)}/><rect x="-22" y="-16" width="44" height="16" ${o(C.white, 4)}/><rect x="-6" y="-30" width="12" height="14" ${o(C.yellow, 3)}/></g>
    <path d="M-4 34 q8 -6 16 0 M20 60 q8 -6 16 0 M-30 70 q8 -6 16 0" ${ln(3, C.white)}/>`),
  range: (o, ln, C) => `<path d="M-130 90 L-90 -10 L-60 30 L-20 -80 L20 0 L50 -50 L90 20 L110 -10 L130 30 L130 90 Z" ${o(C.brown)}/>
    <path d="M-20 -80 L-36 -44 L-20 -50 L-6 -46 Z M50 -50 L40 -30 L52 -34 L62 -28 Z M-90 -10 L-98 8 L-84 4 Z" ${o(C.white, 3)}/>
    <g transform="translate(90 -80)"><circle r="26" ${o(C.cream)}/><path d="M0 -20 L6 0 L0 20 L-6 0 Z" ${o(C.red, 3)}/><path d="M0 -6 L0 6" ${ln(3)}/>${T(0, -30, 14, C.white, "N")}</g>`,
  coast: (o, ln, C) => oval("coast", ln, `<path d="M-130 -110 L130 -110 L130 100 L-130 100 Z" fill="none"/><path d="M-130 100 L-130 -110 L-30 -110 Q-60 -80 -40 -50 Q-10 -30 -40 0 Q-70 30 -30 60 Q0 80 -20 100 Z" ${o(C.yellow)}/>
    <path d="M-30 -110 Q-60 -80 -40 -50 Q-10 -30 -40 0 Q-70 30 -30 60 Q0 80 -20 100 L130 100 L130 -110 Z" ${o(C.blue)}/>
    <path d="M-20 -100 Q-46 -80 -30 -50 Q0 -30 -30 0 Q-56 30 -20 60 Q8 80 -6 100" fill="none" stroke="${C.white}" stroke-width="4" stroke-dasharray="10 8"/>
    <g transform="translate(-80 -10)"><path d="M-12 40 L-8 -30 L8 -30 L12 40 Z" ${o(C.white)}/><path d="M-10 0 L10 0 M-11 20 L11 20" ${ln(7, C.red)}/><rect x="-12" y="-46" width="24" height="16" ${o(C.yellow, 4)}/><path d="M-14 -46 L0 -60 L14 -46 Z" ${o(C.red, 4)}/></g>
    <path d="M40 -40 L80 -40 L70 -24 L48 -24 Z M60 -40 L60 -70 L76 -44" ${o(C.white, 3)}/>`),
  sunnies: (o, ln, C) => `${Array.from({ length: 12 }, (_, i) => `<path d="M0 -80 L0 -104" transform="rotate(${i * 30})" ${ln(8)}/>`).join("")}<circle r="70" ${o(C.yellow)}/>
    <path d="M-60 -16 L60 -16" ${ln(6)}/><path d="M-56 -16 Q-56 24 -28 24 Q-6 24 -6 -16 Z M56 -16 Q56 24 28 24 Q6 24 6 -16 Z" ${o(C.dark)}/><path d="M-46 -8 L-36 -8 M16 -8 L26 -8" ${ln(3, C.white)}/>
    <path d="M-26 40 Q0 60 26 40" ${ln(6)}/>`,
  oldmap: (o, ln, C) => `<path d="M-120 -80 Q-120 -100 -100 -100 L100 -100 Q120 -100 120 -80 L120 80 Q120 100 100 100 L-100 100 Q-120 100 -120 80 Z" ${o(C.cream)}/>
    <path d="M-80 -60 Q-40 -80 -10 -50 Q20 -20 -10 20 Q-30 60 -70 40 Q-100 0 -80 -60 Z" ${o(C.yellow, 4)}/><path d="M-40 30 L60 -20" stroke="${C.red}" stroke-width="4" stroke-dasharray="8 7" fill="none"/>
    <path d="M52 -28 l16 16 M68 -28 l-16 16" ${ln(6, C.red)}/>
    <g transform="translate(70 60)"><circle r="26" ${o(C.white, 4)}/><path d="M0 -22 L6 0 L0 22 L-6 0 Z" ${o(C.red, 3)}/><path d="M-22 0 L0 -6 L22 0 L0 6 Z" ${o(C.grey, 3)}/></g>`,
  torii: (o, ln, C) => `<path d="M-120 100 Q0 80 120 100" ${o(C.green)}/>
    <path d="M-120 -76 Q0 -60 120 -76 L110 -94 Q0 -80 -110 -94 Z" ${o(C.red)}/><rect x="-96" y="-50" width="192" height="16" ${o(C.red)}/>
    <rect x="-80" y="-74" width="20" height="170" ${o(C.red)}/><rect x="60" y="-74" width="20" height="170" ${o(C.red)}/><rect x="-8" y="-62" width="16" height="12" ${o(C.dark, 3)}/>
    ${[[-30, 40], [40, 20], [0, 70], [90, -110], [-100, -110]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-6" rx="5" ry="7" transform="rotate(${a})" ${o(C.pink, 2)}/>`).join("")}</g>`).join("")}`,
  kiwi: (o, ln, C) => `<path d="M-130 80 Q0 60 130 80 L130 100 L-130 100 Z" ${o(C.green)}/>
    <ellipse cx="-20" cy="10" rx="70" ry="54" ${o(C.brown)}/><path d="M-60 -10 q6 6 0 12 M-30 -30 q6 6 0 12 M0 -20 q6 6 0 12 M-40 20 q6 6 0 12 M-10 30 q6 6 0 12" ${ln(3, C.cream)}/>
    <circle cx="46" cy="-24" r="26" ${o(C.brown)}/><circle cx="54" cy="-30" r="4" fill="#000"/><path d="M68 -22 Q110 -10 128 20" ${ln(8)}/><path d="M68 -22 Q110 -10 128 20" fill="none" stroke="${C.cream}" stroke-width="4" stroke-linecap="round"/>
    <path d="M-30 60 L-36 84 L-48 88 M0 60 L4 84 L-8 88" ${ln(6)}/>`,
  toucan: (o, ln, C) => `<path d="M-120 60 Q0 40 120 70" ${ln(12, C.brown)}/><path d="M-120 60 Q0 40 120 70" fill="none" stroke="${C.brown}" stroke-width="8"/>${leaf(o, C, -90, 50, -60, 2)}${leaf(o, C, 100, 66, -120, 2)}
    <path d="M-60 50 Q-80 -30 -30 -60 Q10 -76 20 -40 Q24 10 -10 50 Z" ${o(C.dark)}/><path d="M-60 50 L-80 100 L-50 60 Z" ${o(C.dark, 4)}/>
    <path d="M-20 -40 Q4 -50 14 -30 Q14 -10 -10 -4 Q-24 -16 -20 -40 Z" ${o(C.white, 4)}/><circle cx="-4" cy="-46" r="7" ${o(C.sky, 3)}/><circle cx="-4" cy="-46" r="3" fill="#000"/>
    <path d="M12 -56 Q90 -60 120 -26 Q80 -24 14 -26 Z" ${o(C.orange)}/><path d="M14 -30 Q70 -30 116 -28" ${ln(3)}/><path d="M100 -40 Q112 -34 120 -26 L104 -28 Z" fill="${C.dark}"/>`,
  tulip: (o, ln, C) => `<g transform="translate(-50 0)"><path d="M0 100 L0 0" ${ln(6, C.green)}/>${leaf(o, C, 0, 70, -130, 2.6)}${leaf(o, C, 0, 50, -50, 2.2)}
    <path d="M-30 -60 L-16 -30 L0 -64 L16 -30 L30 -60 Q36 0 0 6 Q-36 0 -30 -60 Z" ${o(C.red)}/></g>
    <g transform="translate(60 30)"><path d="M-24 -50 Q-34 -10 -22 20 L22 20 Q34 -10 24 -50 Z" ${o(C.white)}/><path d="M-30 -26 Q0 -32 30 -26 Q36 10 22 20 L-22 20 Q-36 10 -30 -26 Z" ${o(C.orange, 4)}/><path d="M-40 20 L40 20 L36 34 L-36 34 Z" ${o(C.red, 4)}/>
    <path d="M-10 -66 q-8 -10 0 -20 M10 -66 q-8 -10 0 -20" ${ln(4, C.white)}/></g>`,
  geyser: (o, ln, C) => `<path d="M-120 -110 Q-60 -60 0 -100 Q60 -70 120 -110" fill="none" stroke="${C.green}" stroke-width="10" stroke-linecap="round" opacity=".9"/><path d="M-110 -80 Q-50 -40 10 -70 Q70 -40 120 -80" fill="none" stroke="${C.teal}" stroke-width="8" stroke-linecap="round" opacity=".8"/>
    <path d="M-130 80 L-80 60 L-40 70 L40 64 L90 56 L130 74 L130 100 L-130 100 Z" ${o(C.dark)}/><ellipse cx="0" cy="66" rx="34" ry="8" ${o(C.sky, 4)}/>
    <path d="M-14 62 Q-20 0 -8 -50 Q0 -70 8 -50 Q20 0 14 62 Z" ${o(C.white)}/><path d="M-8 -50 q-30 -10 -24 -30 q20 -10 32 6 q12 -16 32 -6 q6 20 -24 30" ${o(C.white, 4)}/>`,
  /* ---------- batch 3: sport ---------- */
  goalnet: (o, ln, C) => `<path d="M-110 70 L-110 -60 L110 -60 L110 70" ${ln(10, C.white)}/><path d="M-110 70 L-110 -60 L110 -60 L110 70" ${ln(3)}/>
    ${[-80, -50, -20, 10, 40, 70, 100].map((x) => `<path d="M${x} -56 L${x - 10} 64" ${ln(2, C.grey)}/>`).join("")}${[-30, 0, 30].map((y) => `<path d="M-106 ${y} L106 ${y}" ${ln(2, C.grey)}/>`).join("")}
    <path d="M-130 70 Q0 60 130 70 L130 100 L-130 100 Z" ${o(C.green)}/>
    <g transform="translate(20 50)"><circle r="30" ${o(C.white)}/><path d="M0 -12 L11 -4 L7 10 L-7 10 L-11 -4 Z" fill="${C.dark}"/><path d="M0 -12 L0 -30 M11 -4 L28 -10 M7 10 L18 24 M-7 10 L-18 24 M-11 -4 L-28 -10" ${ln(3)}/></g>`,
  racket: (o, ln, C) => `<g transform="rotate(-30)"><ellipse cy="-40" rx="52" ry="66" ${o(C.red)}/><ellipse cy="-40" rx="40" ry="54" ${o(C.cream, 4)}/>
    ${[-24, -8, 8, 24].map((x) => `<path d="M${x} -90 L${x} 10" ${ln(2, C.grey)}/>`).join("")}${[-70, -50, -30, -10].map((y) => `<path d="M-36 ${y} L36 ${y}" ${ln(2, C.grey)}/>`).join("")}
    <rect x="-9" y="26" width="18" height="80" rx="6" ${o(C.dark)}/></g>
    <circle cx="70" cy="40" r="22" ${o(C.yellow)}/><path d="M52 28 Q70 40 52 54 M88 28 Q70 40 88 54" ${ln(3, C.white)}/>`,
  olytorch: (o, ln, C) => `<g transform="translate(-50 0) rotate(-10)"><path d="M-14 0 L14 0 L6 100 L-6 100 Z" ${o(C.gold)}/><path d="M-24 -10 L24 -10 L14 6 L-14 6 Z" ${o(C.gold)}/>
    <path d="M0 -14 Q-36 -50 -6 -110 Q4 -74 20 -70 Q34 -50 0 -14 Z" ${o(C.orange)}/><path d="M0 -20 Q-14 -40 0 -72 Q12 -44 0 -20 Z" fill="${C.yellow}"/></g>
    ${[[50, -60, C.cream], [64, -44, C.cream], [78, -28, C.cream]].map(([x, y, c]) => `<rect x="${x - 30}" y="${y - 20}" width="60" height="70" rx="6" ${o(c, 4)}/><rect x="${x - 30}" y="${y - 20}" width="60" height="16" rx="6" ${o(C.red, 4)}/>`).join("")}${T(78, 32, 28, C.dark, "?")}`,
  rugbycup: (o, ln, C) => `<path d="M10 -90 Q60 -90 50 -30 Q40 10 10 10 Q-20 10 -30 -30 Q-40 -90 10 -90 Z" ${o(C.gold)}/><path d="M-30 -70 Q-70 -70 -60 -40 Q-50 -20 -26 -26 M50 -70 Q90 -70 80 -40 Q70 -20 46 -26" ${ln(8)}/><path d="M-30 -70 Q-70 -70 -60 -40 Q-50 -20 -26 -26 M50 -70 Q90 -70 80 -40 Q70 -20 46 -26" fill="none" stroke="${C.gold}" stroke-width="4"/>
    <rect x="0" y="10" width="20" height="40" ${o(C.gold, 4)}/><rect x="-30" y="50" width="80" height="20" rx="4" ${o(C.brown)}/>
    <g transform="translate(-80 60) rotate(-30)"><ellipse rx="40" ry="24" ${o(C.white)}/><path d="M-14 0 L14 0 M-8 -5 L-8 5 M0 -5 L0 5 M8 -5 L8 5" ${ln(3)}/></g>`,
  snooker: (o, ln, C) => `<path d="M-130 100 Q0 60 130 100 Z" ${o(C.green)}/>
    ${[[0, 0], [-14, 24], [14, 24], [-28, 48], [0, 48], [28, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y - 10}" r="13" ${o(C.red, 4)}/>`).join("")}
    ${[[-80, 20, C.yellow], [-56, -40, C.pink], [70, -30, C.blue], [90, 30, C.dark], [56, 60, C.green]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="13" ${o(c, 4)}/>`).join("")}
    <circle cx="-30" cy="80" r="13" ${o(C.white, 4)}/><path d="M-40 92 L-120 140" ${ln(14)}/><path d="M-40 92 L-120 140" stroke="${C.brown}" stroke-width="8" stroke-linecap="round"/>`,
  sneaker: (o, ln, C) => `<path d="M-90 20 L-70 -40 L-20 -40 Q0 0 60 10 Q100 16 100 40 L100 50 L-90 50 Z" ${o(C.white)}/><path d="M-90 50 L100 50 L100 64 L-90 64 Z" ${o(C.red)}/>
    <path d="M-50 -30 L-20 0 M-60 -16 L-30 10 M-40 -40 L-10 -14" ${ln(4)}/><path d="M-10 10 Q40 20 90 26" ${ln(4, C.red)}/>
    <path d="M-120 80 L-80 80 M-130 100 L-60 100 M120 -40 L120 -100 M100 -60 L100 -110" ${ln(5, C.sky)}/><path d="M40 -60 L60 -100 L80 -60" ${ln(5)}/>`,
  rosette: (o, ln, C) => `<path d="M-20 30 L-50 110 L-30 100 L-20 120 L0 40 Z M20 30 L50 110 L30 100 L20 120 L0 40 Z" ${o(C.blue)}/>
    <circle cy="-10" r="62" ${o(C.red)}/>${Array.from({ length: 16 }, (_, i) => `<path d="M0 -70 L0 -60" transform="translate(0 -10) rotate(${i * 22.5})" ${ln(5, C.white)}/>`).join("")}<circle cy="-10" r="40" ${o(C.gold)}/>
    <g transform="translate(0 -10)"><path d="M-22 -20 A28 28 0 1 1 22 -20 L14 -12 A18 18 0 1 0 -14 -12 Z" ${o(C.grey, 3)}/>${[-14, 0, 14].map((x) => `<circle cx="${x}" cy="${x === 0 ? -6 : 0}" r="2" fill="#000"/>`).join("")}</g>`,
  golfflag: (o, ln, C) => `<ellipse cy="60" rx="120" ry="34" ${o(C.green)}/><ellipse cx="10" cy="62" rx="14" ry="5" fill="#000"/>
    <path d="M10 62 L10 -100" ${ln(5)}/><path d="M10 -100 L80 -84 L10 -66 Z" ${o(C.red)}/>
    <circle cx="-60" cy="50" r="12" ${o(C.white, 4)}/><path d="M-90 40 l-6 -14 M-80 30 l2 -16" ${ln(3, C.white)}/>`,
  bicycle: (o, ln, C) => `<circle cx="-62" cy="30" r="46" ${ln(7)}/><circle cx="62" cy="30" r="46" ${ln(7)}/><circle cx="-62" cy="30" r="5" fill="${C.dark}"/><circle cx="62" cy="30" r="5" fill="${C.dark}"/>
    <path d="M-62 30 L-14 30 L30 -30 L-30 -30 Z M30 -30 L62 30 M-30 -30 L-38 -50 M30 -30 L36 -54 Q50 -60 54 -48" ${ln(9)}/><path d="M-62 30 L-14 30 L30 -30 L-30 -30 Z M30 -30 L62 30" fill="none" stroke="${C.red}" stroke-width="5"/>
    <path d="M-52 -52 L-24 -52" ${ln(8)}/><circle cx="-14" cy="30" r="12" ${o(C.grey, 4)}/>
    <path d="M-120 96 L120 96" ${ln(4)}/><path d="M80 -100 l20 0 M90 -84 l26 0 M70 -68 l18 0" ${ln(4, C.white)}/>`,
  tryline: (o, ln, C) => `<path d="M-130 60 Q0 40 130 60 L130 100 L-130 100 Z" ${o(C.green)}/><path d="M-120 64 Q0 44 120 64" ${ln(4, C.white)}/>
    <path d="M-40 60 L-40 -110 M40 60 L40 -110 M-40 -20 L40 -20" ${ln(12)}/><path d="M-40 60 L-40 -110 M40 60 L40 -110 M-40 -20 L40 -20" stroke="${C.white}" stroke-width="7"/>
    <g transform="translate(0 50) rotate(-20)"><ellipse rx="34" ry="20" ${o(C.brown)}/><path d="M-12 0 L12 0 M-6 -4 L-6 4 M0 -4 L0 4 M6 -4 L6 4" ${ln(3, C.white)}/></g>
    <g transform="translate(-90 20)"><path d="M0 -40 L0 40" ${ln(4)}/><path d="M0 -40 L24 -32 L0 -24 Z" ${o(C.red, 3)}/></g>`,
  stadium: (o, ln, C) => `${[[-80, -70, C.red], [0, -96, C.yellow], [80, -70, C.teal]].map(([x, y, c]) => `<g transform="translate(${x} ${y})">${Array.from({ length: 10 }, (_, i) => `<path d="M0 -8 L0 -24" transform="rotate(${i * 36})" ${ln(4, c)}/>`).join("")}<circle r="5" fill="${c}"/></g>`).join("")}
    <path d="M-120 90 L-110 -10 Q0 -40 110 -10 L120 90 Z" ${o(C.grey)}/><path d="M-100 0 Q0 -26 100 0 L96 30 Q0 4 -96 30 Z" ${o(C.blue, 4)}/>
    ${[-80, -40, 0, 40, 80].map((x) => `<rect x="${x - 10}" y="50" width="20" height="40" rx="10" fill="#000"/>`).join("")}
    <path d="M-110 -10 L-110 -40 M110 -10 L110 -40" ${ln(5)}/><circle cx="-110" cy="-44" r="6" ${o(C.yellow, 3)}/><circle cx="110" cy="-44" r="6" ${o(C.yellow, 3)}/>`,
  dartboard: (o, ln, C) => `<circle r="100" ${o(C.dark)}/>${Array.from({ length: 20 }, (_, i) => `<path d="M0 0 L${(Math.cos((i * 18 - 9) * Math.PI / 180) * 86).toFixed(1)} ${(Math.sin((i * 18 - 9) * Math.PI / 180) * 86).toFixed(1)} A86 86 0 0 1 ${(Math.cos((i * 18 + 9) * Math.PI / 180) * 86).toFixed(1)} ${(Math.sin((i * 18 + 9) * Math.PI / 180) * 86).toFixed(1)} Z" fill="${i % 2 ? C.cream : C.dark}"/>`).join("")}
    <circle r="86" fill="none" stroke="${C.red}" stroke-width="8"/><circle r="52" fill="none" stroke="${C.green}" stroke-width="7"/><circle r="12" ${o(C.green, 3)}/><circle r="5" fill="${C.red}"/>
    ${[[-6, -66, 30], [8, -70, 10], [20, -62, -10]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r - 40})"><path d="M0 0 L60 0" ${ln(5)}/><path d="M50 0 L74 -12 L66 0 L74 12 Z" ${o(C.yellow, 3)}/></g>`).join("")}`,
  tennistrophy: (o, ln, C) => `<path d="M-50 -90 L50 -90 Q50 -20 0 0 Q-50 -20 -50 -90 Z" ${o(C.gold)}/><path d="M-50 -76 Q-90 -76 -80 -50 Q-70 -30 -42 -36 M50 -76 Q90 -76 80 -50 Q70 -30 42 -36" ${ln(8)}/><path d="M-50 -76 Q-90 -76 -80 -50 Q-70 -30 -42 -36 M50 -76 Q90 -76 80 -50 Q70 -30 42 -36" fill="none" stroke="${C.gold}" stroke-width="4"/>
    <rect x="-10" y="0" width="20" height="36" ${o(C.gold, 4)}/><rect x="-46" y="36" width="92" height="24" rx="4" ${o(C.brown)}/>
    ${[[-90, 70], [-60, 84], [80, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" ${o(C.yellow, 4)}/><path d="M${x - 12} ${y - 8} Q${x} ${y} ${x - 12} ${y + 8}" ${ln(2.5, C.white)}/>`).join("")}`,
  aflposts: (o, ln, C) => `<path d="M-130 80 Q0 60 130 80 L130 100 L-130 100 Z" ${o(C.green)}/>
    ${[[-90, -40], [-30, -100], [30, -100], [90, -40]].map(([x, y]) => `<path d="M${x} 76 L${x} ${y}" ${ln(12)}/><path d="M${x} 76 L${x} ${y}" stroke="${C.white}" stroke-width="7"/>`).join("")}
    <g transform="translate(0 -20) rotate(-40)"><ellipse rx="36" ry="22" ${o(C.red)}/><path d="M-14 0 L14 0 M-8 -5 L-8 5 M0 -5 L0 5 M8 -5 L8 5" ${ln(3, C.white)}/></g>
    <path d="M-30 30 q10 -20 20 -30 M-50 50 q14 -24 26 -36" ${ln(3, C.white)}/>`,
  golfbag: (o, ln, C) => `${[[-30, -100, -10], [-10, -110, 0], [10, -104, 8], [30, -96, 16]].map(([x, y, r]) => `<g transform="translate(${x} -40) rotate(${r})"><path d="M0 0 L0 ${y + 40}" ${ln(5)}/><path d="M-4 ${y + 40} L16 ${y + 34} L18 ${y + 48} L0 ${y + 52} Z" ${o(C.grey, 3)}/></g>`).join("")}
    <path d="M-44 -40 L44 -40 L40 100 L-40 100 Z" ${o(C.red)}/><rect x="-50" y="-50" width="100" height="16" rx="6" ${o(C.dark)}/><rect x="-40" y="10" width="40" height="50" rx="6" ${o(C.white, 4)}/>
    <path d="M44 -20 Q80 30 40 80" ${ln(6, C.dark)}/><circle cx="-90" cy="80" r="12" ${o(C.white, 4)}/>`,
  puns: (o, ln, C) => `<g transform="translate(-76 40)"><path d="M-36 20 Q-44 -20 -10 -30 Q30 -36 40 0 Q44 26 0 30 Q-30 32 -36 20 Z" ${o(C.grey)}/><path d="M-20 -10 Q0 -20 16 -14" ${ln(3, C.white)}/></g>
    <g transform="translate(4 -40) rotate(-6)"><rect x="-40" y="-50" width="80" height="100" rx="3" ${o(C.white)}/><path d="M-28 -30 L28 -30 M-28 -14 L20 -14 M-28 2 L28 2 M-28 18 L10 18" ${ln(3, C.grey)}/></g>
    <g transform="translate(84 40)"><path d="M-36 -10 L0 -44 L36 -10 L36 36 L-36 36 Z" ${o(C.red)}/><path d="M-44 -6 L0 -50 L44 -6" ${ln(8)}/><rect x="-10" y="10" width="20" height="26" ${o(C.brown, 4)}/><rect x="14" y="-6" width="14" height="14" ${o(C.sky, 3)}/></g>
    ${T(-36, 0, 30, C.white, "+")}${T(46, 0, 30, C.white, "+")}`,
  finishline: (o, ln, C) => `<path d="M-60 100 L-20 -40 L20 -40 L60 100 Z" ${o(C.grey)}/><path d="M0 -36 L0 -10 M0 10 L0 40 M0 60 L0 96" ${ln(4, C.white)}/>
    <path d="M-110 -60 L-110 100 M110 -60 L110 100" ${ln(6)}/><path d="M-110 -50 Q0 -30 110 -50" ${ln(8)}/><path d="M-110 -50 Q0 -30 110 -50" fill="none" stroke="${C.red}" stroke-width="4"/>
    <path d="M-110 -100 L110 -100 L110 -70 L-110 -70 Z" ${o(C.white)}/>${Array.from({ length: 11 }, (_, i) => `<rect x="${-110 + i * 20}" y="${i % 2 ? -100 : -85}" width="20" height="15" fill="${C.dark}"/>`).join("")}
    <g transform="translate(70 70) rotate(-10)"><path d="M-30 0 L-24 -26 L0 -26 Q8 -10 30 -8 Q40 -6 40 6 L-30 6 Z" ${o(C.orange, 4)}/><path d="M-30 6 L40 6 L40 12 L-30 12 Z" ${o(C.white, 3)}/></g>`,
  worldball: (o, ln, C) => `${[-60, -30, 0, 30, 60].map((x, i) => `<path d="${star(x, -96 + Math.abs(i - 2) * 10, 12)}" ${o(C.gold, 3)}/>`).join("")}
    <circle cy="20" r="70" ${o(C.white)}/><path d="M0 -6 L25 12 L16 42 L-16 42 L-25 12 Z" fill="${C.dark}"/>
    <path d="M0 -6 L0 -48 M25 12 L64 0 M16 42 L36 74 M-16 42 L-36 74 M-25 12 L-64 0" ${ln(4)}/><path d="M-30 -30 Q-40 -10 -50 -14" ${ln(5, C.grey)}/>`,
  urn: (o, ln, C) => `<path d="M-20 -80 L20 -80 L16 -66 L-16 -66 Z" ${o(C.brown, 4)}/><circle cy="-88" r="10" ${o(C.brown, 4)}/>
    <path d="M-16 -66 Q-50 -40 -40 10 Q-30 50 -20 60 L20 60 Q30 50 40 10 Q50 -40 16 -66 Z" ${o(C.brown)}/><path d="M-36 -10 Q0 0 36 -10" ${ln(3, C.cream)}/>
    <path d="M-20 60 L-30 80 L30 80 L20 60" ${o(C.brown, 4)}/><rect x="-50" y="80" width="100" height="16" rx="4" ${o(C.dark)}/>
    <path d="M60 -40 q12 -10 20 0 M70 -60 q12 -10 20 0 M-80 -30 q10 -10 20 0" ${ln(3, C.grey)}/>`,
  baseball: (o, ln, C) => `<g transform="rotate(-40)"><path d="M-8 100 L-12 -10 Q-16 -100 0 -110 Q16 -100 12 -10 L8 100 Z" ${o(C.brown)}/><rect x="-10" y="86" width="20" height="22" rx="4" ${o(C.dark, 4)}/></g>
    <circle cx="60" cy="-40" r="34" ${o(C.white)}/><path d="M40 -66 Q56 -40 40 -14 M80 -66 Q64 -40 80 -14" ${ln(3, C.red)}/>
    ${T(-70, -50, 60, C.red, "K")}<path d="M10 0 l-14 6 M14 10 l-16 14" ${ln(4, C.grey)}/>`,
  netring: (o, ln, C) => `<path d="M0 100 L0 -40" ${ln(12)}/><path d="M0 100 L0 -40" stroke="${C.grey}" stroke-width="7"/><path d="M0 -40 L0 -60 L20 -60" ${ln(6)}/>
    <ellipse cx="48" cy="-60" rx="30" ry="9" fill="none" stroke="${C.red}" stroke-width="6"/><path d="M20 -58 L28 -10 L68 -10 L76 -58 M34 -56 L40 -10 M62 -56 L56 -10" ${ln(2.5, C.white)}/>
    <circle cx="-56" cy="-10" r="30" ${o(C.yellow)}/><path d="M-86 -10 Q-56 -26 -26 -10 M-56 -40 Q-70 -10 -56 20" ${ln(3)}/>
    <ellipse cy="100" rx="60" ry="8" ${o(C.dark, 3)}/>`,
  hoopmeasure: (o, ln, C) => `<rect x="-60" y="-100" width="120" height="76" rx="6" ${o(C.white)}/><rect x="-26" y="-70" width="52" height="36" ${ln(4, C.red)}/>
    <ellipse cy="-20" rx="44" ry="12" fill="none" stroke="${C.orange}" stroke-width="7"/><path d="M-42 -16 L-30 40 L30 40 L42 -16 M-20 -10 L-12 40 M20 -10 L12 40 M0 -8 L0 40" ${ln(2.5, C.white)}/>
    <g transform="translate(0 76)"><rect x="-110" y="-12" width="220" height="24" rx="3" ${o(C.yellow, 4)}/>${Array.from({ length: 22 }, (_, i) => `<path d="M${-104 + i * 10} -12 L${-104 + i * 10} ${i % 5 ? -4 : 2}" ${ln(2)}/>`).join("")}</g>
    <path d="M-44 50 L-44 64 M44 50 L44 64" ${ln(3)}/><path d="M-40 56 L40 56" ${ln(2)}/>${T(0, 50, 18, C.white, "?")}`,
  medals3: (o, ln, C) => `${[-70, 0, 70].map((x, i) => `<path d="M${x - 20} -110 L${x - 6} -30 L${x + 6} -30 L${x + 20} -110 Z" ${o([C.red, C.blue, C.green][i], 4)}/><circle cx="${x}" cy="${i === 1 ? 20 : 10}" r="34" ${o(C.gold)}/><path d="${star(x, i === 1 ? 20 : 10, 16)}" ${o(C.yellow, 3)}/>`).join("")}
    <path d="M-110 80 L110 80" ${ln(5)}/>`,
  athletics: (o, ln, C) => `<path d="M-130 90 L130 90" ${ln(5)}/>${[-90, -30].map((x) => `<path d="M${x - 20} 90 L${x - 20} 40 M${x + 20} 90 L${x + 20} 40" ${ln(5)}/><rect x="${x - 26}" y="34" width="52" height="12" rx="3" ${o(C.white, 4)}/><path d="M${x - 22} 40 L${x + 22} 40" ${ln(6, C.red)}/>`).join("")}
    <path d="M-120 -60 L110 -110" ${ln(7)}/><path d="M-120 -60 L110 -110" stroke="${C.grey}" stroke-width="3"/><path d="M110 -110 L90 -100 L96 -112 Z" ${o(C.grey, 3)}/>
    <circle cx="60" cy="50" r="28" ${o(C.dark)}/><path d="M44 36 Q54 30 62 32" ${ln(4, C.grey)}/>
    <path d="M0 -40 l40 -10 M10 -24 l30 -8" ${ln(3, C.white)}/>`,

  /* ---------- batch 3: music ---------- */
  keys: (o, ln, C) => `<g transform="skewY(-8)"><rect x="-120" y="-50" width="240" height="110" rx="6" ${o(C.white)}/>${Array.from({ length: 11 }, (_, i) => `<path d="M${-120 + (i + 1) * 21.8} -50 L${-120 + (i + 1) * 21.8} 60" ${ln(3)}/>`).join("")}
    ${[0, 1, 3, 4, 5, 7, 8, 10].map((i) => `<rect x="${-120 + (i + 1) * 21.8 - 7}" y="-50" width="14" height="64" rx="2" fill="${C.dark}"/>`).join("")}<rect x="-126" y="-70" width="252" height="24" rx="6" ${o(C.dark)}/></g>
    <path d="M-40 -100 L-40 -130 L-10 -136 L-10 -106" ${ln(5)}/><circle cx="-48" cy="-100" r="8" fill="${C.dark}"/><circle cx="-18" cy="-106" r="8" fill="${C.dark}"/>`,
  bandstage: (o, ln, C) => `<path d="M-130 80 L130 80 L120 100 L-120 100 Z" ${o(C.brown)}/>
    ${[[-90, C.red], [-36, C.yellow], [36, C.teal]].map(([x, c]) => `<g transform="translate(${x} 20) rotate(${x < 0 ? -20 : 20})"><path d="M0 -70 L0 0" ${ln(6)}/><rect x="-6" y="-84" width="12" height="16" rx="3" ${o(C.dark, 3)}/><path d="M-20 0 Q-30 30 0 44 Q30 30 20 0 Q10 -8 0 -4 Q-10 -8 -20 0 Z" ${o(c, 4)}/><circle cy="18" r="5" fill="#000"/></g>`).join("")}
    <g transform="translate(96 40)"><ellipse cy="0" rx="28" ry="10" ${o(C.white, 4)}/><path d="M-28 0 L-28 34 Q0 46 28 34 L28 0" ${o(C.red, 4)}/><path d="M30 -30 L54 -24" ${ln(4)}/><ellipse cx="54" cy="-30" rx="18" ry="5" ${o(C.gold, 3)}/></g>
    <path d="M-60 -90 l0 -20 l14 4 M20 -100 l0 -20 l14 4" ${ln(4, C.white)}/><circle cx="-64" cy="-90" r="6" fill="${C.white}"/><circle cx="16" cy="-100" r="6" fill="${C.white}"/>`,
  headstock: (o, ln, C) => `<g transform="rotate(-20)"><path d="M-30 -110 L30 -110 L26 -20 L-26 -20 Z" ${o(C.brown)}/><rect x="-16" y="-20" width="32" height="140" ${o(C.dark)}/>
    ${[-90, -64, -38].map((y) => `<circle cx="-40" cy="${y}" r="10" ${o(C.grey, 4)}/><circle cx="40" cy="${y}" r="10" ${o(C.grey, 4)}/>`).join("")}
    ${[-10, -4, 2, 8].map((x) => `<path d="M${x} -100 L${x} 120" ${ln(1.6, C.cream)}/>`).join("")}${[20, 50, 80].map((y) => `<path d="M-16 ${y} L16 ${y}" ${ln(2, C.grey)}/>`).join("")}</g>
    ${T(70, 40, 50, C.white, "?")}`,
  eartrumpet: (o, ln, C) => `<rect x="-120" y="20" width="130" height="80" rx="4" transform="rotate(-6)" ${o(C.cream)}/>${[34, 46, 58, 70, 82].map((y) => `<path d="M-110 ${y + 6} L0 ${y - 6}" ${ln(1.5, C.grey)}/>`).join("")}
    ${[[-90, 50], [-60, 60], [-30, 42]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="5" fill="${C.dark}"/><path d="M${x + 6} ${y} L${x + 6} ${y - 24}" ${ln(2.5)}/>`).join("")}
    <path d="M30 -10 Q40 -60 100 -90 L120 -50 Q70 -40 50 0 Z" ${o(C.gold)}/><path d="M30 -10 L20 10" ${ln(10)}/><path d="M30 -10 L20 10" stroke="${C.gold}" stroke-width="5"/>
    <path d="M-60 -60 q10 -14 20 0 M-90 -80 q10 -14 20 0 M-30 -90 q10 -14 20 0" ${ln(4, C.white)}/>`,
  discocrown: (o, ln, C) => `<path d="M-40 -60 L-50 -110 L-24 -84 L0 -120 L24 -84 L50 -110 L40 -60 Z" ${o(C.gold)}/>
    <circle cy="10" r="60" ${o(C.grey)}/>${[-40, -20, 0, 20, 40].map((y) => `<path d="M${-Math.sqrt(3600 - y * y)} ${10 + y} L${Math.sqrt(3600 - y * y)} ${10 + y}" ${ln(2)}/>`).join("")}${[-40, -20, 0, 20, 40].map((x) => `<path d="M${x} ${10 - Math.sqrt(3600 - x * x)} Q${x * 1.3} 10 ${x} ${10 + Math.sqrt(3600 - x * x)}" ${ln(2)}/>`).join("")}
    <path d="M-30 -20 L-14 -20 L-14 -4 L-30 -4 Z" fill="${C.white}"/><path d="${twinkle(80, -40, 12)} ${twinkle(-86, 60, 10)} ${twinkle(90, 70, 8)}" ${ln(4, C.yellow)}/>`,
  jukecrown: (o, ln, C) => `<path d="M-24 -84 L-30 -112 L-14 -98 L0 -118 L14 -98 L30 -112 L24 -84 Z" ${o(C.gold, 4)}/>
    <path d="M-70 100 L-70 -10 Q-70 -80 0 -80 Q70 -80 70 -10 L70 100 Z" ${o(C.red)}/><path d="M-50 100 L-50 -6 Q-50 -60 0 -60 Q50 -60 50 -6 L50 100" ${o(C.yellow, 4)}/>
    <rect x="-40" y="-10" width="80" height="40" rx="6" ${o(C.dark, 4)}/>${[-24, -8, 8, 24].map((x) => `<circle cx="${x}" cy="10" r="5" fill="${C.gold}"/>`).join("")}
    ${[44, 60, 76].map((y) => `<path d="M-40 ${y} L40 ${y}" ${ln(4, C.orange)}/>`).join("")}`,
  amp: (o, ln, C) => `<rect x="-90" y="-50" width="180" height="140" rx="10" ${o(C.dark)}/><rect x="-80" y="-40" width="160" height="22" rx="4" ${o(C.gold, 3)}/>${[-60, -40, -20, 0].map((x) => `<circle cx="${x}" cy="-29" r="5" ${o(C.dark, 2)}/>`).join("")}
    <circle cy="40" r="40" ${o(C.grey)}/><circle cy="40" r="14" ${o(C.dark, 4)}/>
    <path d="M70 -120 L40 -70 L64 -70 L36 -20" ${ln(10)}/><path d="M70 -120 L40 -70 L64 -70 L36 -20" fill="none" stroke="${C.yellow}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M-110 0 q-16 20 0 40 M-124 -10 q-22 30 0 60" ${ln(4, C.white)}/>`,
  dynamics: (o, ln, C) => `<path d="M0 100 L0 -10 M-40 100 L0 60 L40 100" ${ln(6)}/><path d="M-100 -80 L100 -80 L90 -10 L-90 -10 Z" ${o(C.dark)}/>
    <rect x="-80" y="-110" width="160" height="84" rx="3" ${o(C.white)}/>${[-96, -84, -72, -60, -48].map((y) => `<path d="M-70 ${y + 10} L70 ${y + 10}" ${ln(1.5, C.grey)}/>`).join("")}
    ${T(-40, -50, 40, C.red, "f", 'font-style="italic"')}<path d="M0 -60 L60 -50 L0 -40" ${ln(4)}/>`,
  spotlight: (o, ln, C) => `<path d="M-20 -110 L20 -110 L110 90 L-110 90 Z" fill="${C.yellow}" opacity=".35"/><ellipse cy="90" rx="110" ry="16" ${o(C.yellow, 3)}/>
    <rect x="-26" y="-130" width="52" height="30" rx="8" ${o(C.dark)}/>${T(0, 40, 90, C.white, "?")}
    <path d="M-110 -40 l0 -30 l20 6 M90 -60 l0 -30 l20 6" ${ln(4, C.white)}/><circle cx="-116" cy="-40" r="7" fill="${C.white}"/><circle cx="84" cy="-60" r="7" fill="${C.white}"/>`,
  tiaramic: (o, ln, C) => `<path d="M-70 -40 Q0 -110 70 -40 L56 -36 Q0 -86 -56 -36 Z" ${o(C.gold)}/>${[-40, 0, 40].map((x) => `<circle cx="${x}" cy="${x === 0 ? -82 : -64}" r="8" ${o(C.pink, 3)}/>`).join("")}
    <g transform="translate(0 20) rotate(14)"><rect x="-12" y="10" width="24" height="80" rx="8" ${o(C.dark)}/><rect x="-26" y="-50" width="52" height="64" rx="26" ${o(C.grey)}/>${[-36, -22, -8].map((y) => `<path d="M-22 ${y} L22 ${y}" ${ln(2)}/>`).join("")}</g>
    <path d="M60 30 q12 -12 24 0 M70 60 q12 -12 24 0" ${ln(4, C.white)}/><path d="M-80 20 l0 -26 l14 4 M-100 60 l0 -26 l14 4" ${ln(4, C.white)}/>`,
  strings2: (o, ln, C) => { const vio = (s, x, r) => `<g transform="translate(${x} 10) rotate(${r}) scale(${s})"><rect x="-5" y="-112" width="10" height="70" ${o(C.dark, 4)}/><circle cy="-116" r="9" ${o(C.brown, 4)}/>
      <path d="M0 -40 C30 -40 34 -20 24 -6 C40 4 44 40 0 46 C-44 40 -40 4 -24 -6 C-34 -20 -30 -40 0 -40 Z" ${o(C.brown)}/><path d="M-14 0 q-4 10 0 20 M14 0 q4 10 0 20" ${ln(3)}/><path d="M-4 -106 L-4 40 M4 -106 L4 40" ${ln(1.6, C.cream)}/></g>`;
    return vio(1.25, -50, -10) + vio(.85, 60, 16) + `<path d="M-120 -60 L20 20" ${ln(4, C.brown)}/>`; },
  magicflute: (o, ln, C) => `<g transform="rotate(-30)"><rect x="-120" y="-10" width="240" height="20" rx="10" ${o(C.grey)}/>${[-60, -30, 0, 30, 60].map((x) => `<circle cx="${x}" cy="0" r="5" fill="${C.dark}"/>`).join("")}<rect x="-90" y="-12" width="10" height="24" ${o(C.gold, 3)}/></g>
    ${[[60, -80, 16], [100, -30, 10], [-80, 60, 12], [-20, 80, 8], [20, -100, 8]].map(([x, y, r]) => `<path d="${star(x, y, r, 4, .3)}" ${o(C.yellow, 3)}/>`).join("")}
    <path d="M80 -10 q14 -20 30 -10 M-100 20 q-10 -20 -24 -10" ${ln(3, C.pink)}/>`,
  lighters: (o, ln, C) => `${[[-90, 0, -10], [-40, -20, 6], [10, 0, -4], [60, -24, 10], [100, 4, -8]].map(([x, y, r]) => `<g transform="translate(${x} ${y + 60}) rotate(${r})"><path d="M-14 0 L14 0 L12 50 L-12 50 Z" ${o(C.cream, 4)}/><rect x="-10" y="-14" width="20" height="16" rx="3" ${o(C.grey, 4)}/>
      <path d="M0 -16 Q-12 -34 0 -56 Q12 -34 0 -16 Z" ${o(C.orange, 3)}/><path d="M0 -20 Q-5 -30 0 -40 Q5 -30 0 -20 Z" fill="${C.yellow}"/></g>`).join("")}
    ${[[-110, -90], [-20, -110], [80, -100], [40, -70]].map(([x, y]) => `<path d="${star(x, y, 8, 4, .3)}" fill="${C.white}"/>`).join("")}`,
  oboe: (o, ln, C) => `<g transform="rotate(-50)"><path d="M-6 -110 L6 -110 L12 80 Q20 100 0 110 Q-20 100 -12 80 Z" ${o(C.dark)}/><path d="M-3 -130 L3 -130 L4 -110 L-4 -110 Z" ${o(C.yellow, 3)}/>
    ${[-80, -60, -40, -10, 10, 30, 50].map((y) => `<circle cx="0" cy="${y}" r="4" ${o(C.grey, 2)}/><path d="M-10 ${y} L8 ${y + 4}" ${ln(2, C.grey)}/>`).join("")}</g>
    <path d="M60 -40 q10 -20 0 -40 M80 -30 q16 -30 0 -60" ${ln(4, C.white)}/><ellipse cx="70" cy="60" rx="10" ry="8" fill="${C.white}"/><path d="M80 60 L80 20" ${ln(3, C.white)}/>`,
  discoball: (o, ln, C) => `<path d="M0 -130 L0 -80" ${ln(4)}/><circle cy="-30" r="50" ${o(C.grey)}/>${[-30, -10, 10, 30].map((y) => `<path d="M${-Math.sqrt(2500 - y * y)} ${y - 30} L${Math.sqrt(2500 - y * y)} ${y - 30}" ${ln(2)}/>`).join("")}${[-30, -10, 10, 30].map((x) => `<path d="M${x} ${-30 - Math.sqrt(2500 - x * x)} Q${x * 1.3} -30 ${x} ${-30 + Math.sqrt(2500 - x * x)}" ${ln(2)}/>`).join("")}
    <path d="M-20 -60 L-6 -60 L-6 -46 L-20 -46 Z" fill="${C.white}"/>
    <g transform="translate(-50 70)"><path d="M-14 -50 L14 -50 L16 10 L40 14 L40 34 L-14 34 Z" ${o(C.purple)}/><rect x="-14" y="24" width="54" height="14" ${o(C.gold, 3)}/></g>
    <g transform="translate(40 70) scale(-1 1)"><path d="M-14 -50 L14 -50 L16 10 L40 14 L40 34 L-14 34 Z" ${o(C.purple)}/><rect x="-14" y="24" width="54" height="14" ${o(C.gold, 3)}/></g>
    <path d="M-60 -60 L-110 -90 M60 -50 L110 -70 M70 -10 L120 0" ${ln(3, C.yellow)}/>`,
  farmfest: (o, ln, C) => `<path d="M-130 60 Q0 30 130 60 L130 100 L-130 100 Z" ${o(C.green)}/>
    <g transform="translate(-50 30)"><rect x="-40" y="-30" width="80" height="44" rx="18" ${o(C.white)}/><path d="M-20 -26 Q-6 -16 -16 -4 Q-30 -8 -20 -26 Z M14 -6 Q30 -2 24 10 Q10 12 14 -6 Z" fill="${C.dark}"/>
    <path d="M-30 14 L-30 40 M-14 14 L-14 40 M14 14 L14 40 M30 14 L30 40" ${ln(6)}/><rect x="34" y="-50" width="34" height="34" rx="12" ${o(C.white)}/><circle cx="58" cy="-36" r="3" fill="#000"/><path d="M36 -48 L30 -60 M62 -48 L68 -60" ${ln(4)}/><ellipse cx="58" cy="-20" rx="10" ry="6" ${o(C.pink, 3)}/></g>
    <g transform="translate(70 0) rotate(20)"><path d="M0 -90 L0 -20" ${ln(6)}/><path d="M-20 -20 Q-30 10 0 24 Q30 10 20 -20 Q10 -28 0 -24 Q-10 -28 -20 -20 Z" ${o(C.orange, 4)}/><circle cy="-2" r="5" fill="#000"/></g>
    ${[[-100, -60], [20, -90], [110, -80]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-9" rx="6" ry="9" transform="rotate(${a})" ${o(C.pink, 2)}/>`).join("")}<circle r="5" ${o(C.yellow, 2)}/></g>`).join("")}`,
  highnote: (o, ln, C) => `${[-60, -40, -20, 0, 20].map((y) => `<path d="M-120 ${y} L120 ${y}" ${ln(2, C.white)}/>`).join("")}
    ${[[-80, 20], [-40, 0], [0, -30], [40, -60], [80, -96]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="8" transform="rotate(-20 ${x} ${y})" fill="${C.yellow}" stroke="${C.dark}" stroke-width="3"/><path d="M${x + 10} ${y - 2} L${x + 10} ${y - 40}" ${ln(4)}/>`).join("")}
    <path d="M60 -130 l0 20 M50 -120 l20 0" ${ln(3, C.yellow)}/>
    <g transform="translate(-60 80)"><circle r="24" ${o(C.cream)}/><ellipse cx="0" cy="8" rx="8" ry="10" fill="${C.dark}"/><circle cx="-8" cy="-6" r="3" fill="#000"/><circle cx="8" cy="-6" r="3" fill="#000"/></g>`,
  palmspeaker: (o, ln, C) => `<circle cx="80" cy="-80" r="24" ${o(C.yellow)}/>
    <g transform="translate(-70 0)"><path d="M0 100 Q10 30 0 -40" ${ln(10, C.brown)}/>${[-40, -10, 20, 50, 80, 110, 140].map((a) => leaf(o, C, 0, -40, a + 180, 2.4)).join("")}</g>
    <rect x="10" y="-20" width="90" height="120" rx="10" ${o(C.dark)}/><circle cx="55" cy="10" r="16" ${o(C.grey, 4)}/><circle cx="55" cy="64" r="28" ${o(C.grey, 4)}/><circle cx="55" cy="64" r="10" ${o(C.dark, 3)}/>
    <path d="M110 30 q14 14 0 28 M120 20 q24 24 0 48" ${ln(4, C.white)}/>${[C.green, C.yellow, C.red].map((c, i) => `<rect x="${10 + i * 30}" y="-34" width="30" height="10" fill="${c}"/>`).join("")}`,
  clef: (o, ln, C) => `<path d="M10 100 Q-14 100 -12 80 Q-10 66 4 68 Q16 72 12 84 M8 90 L-2 -100 Q-4 -126 14 -126 Q34 -110 6 -70 Q-60 -20 -40 30 Q-24 60 20 50 Q50 40 40 10 Q30 -10 6 -4 Q-14 4 -6 26" ${ln(14)}/>
    <path d="M10 100 Q-14 100 -12 80 Q-10 66 4 68 Q16 72 12 84 M8 90 L-2 -100 Q-4 -126 14 -126 Q34 -110 6 -70 Q-60 -20 -40 30 Q-24 60 20 50 Q50 40 40 10 Q30 -10 6 -4 Q-14 4 -6 26" fill="none" stroke="${C.gold}" stroke-width="7" stroke-linecap="round"/>
    <path d="M70 -40 l0 -40 l24 8 l0 40" ${ln(5, C.white)}/><circle cx="64" cy="-40" r="8" fill="${C.white}"/><circle cx="88" cy="-32" r="8" fill="${C.white}"/>`,
  starname: (o, ln, C) => `<rect x="-120" y="-80" width="240" height="160" rx="6" ${o(C.pink)}/><rect x="-108" y="-68" width="216" height="136" rx="4" fill="none" stroke="${C.grey}" stroke-width="3"/>
    <path d="${star(0, -6, 56)}" ${o(C.gold)}/><path d="${star(0, -6, 40)}" fill="none" stroke="${C.dark}" stroke-width="2"/>${T(0, 6, 30, C.dark, "?")}
    <path d="M-80 50 L80 50" ${ln(4, C.dark)}/><path d="M-60 60 L60 60" ${ln(3, C.dark)}/>`,
  bell: (o, ln, C) => `<g transform="rotate(-12)"><path d="M-120 -8 L10 -8 Q60 -12 96 -70 L96 70 Q60 12 10 8 L-120 8 Z" ${o(C.gold)}/><ellipse cx="96" rx="14" ry="70" ${o(C.gold)}/><ellipse cx="98" rx="7" ry="54" fill="${C.dark}"/>
    <path d="M-110 -2 L20 -2" ${ln(3, C.cream)}/><rect x="-128" y="-6" width="14" height="12" rx="3" ${o(C.grey, 3)}/></g>
    ${[[-40, -70], [0, -96], [40, -110]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="${C.white}"/><path d="M${x + 8} ${y} L${x + 8} ${y - 26}" ${ln(3, C.white)}/>`).join("")}`,
  lucky: (o, ln, C) => `<path d="M-60 60 Q-80 -60 0 -70 Q80 -60 60 60 L36 60 Q50 -40 0 -44 Q-50 -40 -36 60 Z" ${o(C.grey)}/>${[[-60, 20], [-58, -20], [-36, -54], [58, -20], [60, 20], [36, -54]].map(([x, y]) => `<circle cx="${x * .82}" cy="${y}" r="4" fill="${C.dark}"/>`).join("")}
    <g transform="translate(70 -60)">${[0, 90, 180, 270].map((a) => `<path d="M0 0 C-20 -10 -20 -34 0 -28 C20 -34 20 -10 0 0 Z" transform="rotate(${a})" ${o(C.green, 3)}/>`).join("")}<path d="M0 0 Q10 30 4 50" ${ln(4, C.green)}/></g>
    ${[[-90, -80], [-100, 60], [96, 60]].map(([x, y]) => `<path d="${star(x, y, 10, 4, .3)}" ${o(C.yellow, 2)}/>`).join("")}`,
  metronome: (o, ln, C) => `<path d="M-50 90 L-20 -100 L20 -100 L50 90 Z" ${o(C.brown)}/><rect x="-60" y="80" width="120" height="20" rx="4" ${o(C.dark)}/><path d="M-30 30 L30 30" ${ln(3)}/>
    ${[-80, -60, -40, -20, 0, 20].map((y) => `<path d="M-6 ${y} L6 ${y}" ${ln(2, C.cream)}/>`).join("")}
    <path d="M0 60 L40 -90" ${ln(5)}/><rect x="16" y="-44" width="20" height="14" rx="3" transform="rotate(15 26 -37)" ${o(C.gold, 3)}/>
    <path d="M-80 -60 Q-100 -30 -80 0 M80 -60 Q100 -30 80 0" ${ln(4, C.white)}/><path d="M-30 -120 Q0 -140 30 -120" ${ln(4, C.white)}/>`,
  jazzclub: (o, ln, C) => `<ellipse cy="80" rx="100" ry="20" ${o(C.brown)}/>
    <g transform="translate(0 -20)"><ellipse cy="40" rx="90" ry="16" ${o(C.dark)}/><path d="M-50 40 Q-50 -40 0 -44 Q50 -40 50 40 Z" ${o(C.dark)}/><path d="M-50 20 Q0 10 50 20 L50 32 Q0 22 -50 32 Z" ${o(C.red, 3)}/></g>
    ${[[-100, -80], [-70, -110], [90, -90], [110, -40]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="${[C.yellow, C.white, C.yellow, C.white][i]}"/><path d="M${x + 8} ${y} L${x + 8} ${y - 26}${i % 2 ? ` l14 6` : ""}" ${ln(3, C.white)}/>`).join("")}
    <path d="M-110 70 L-110 100 M110 70 L110 100" ${ln(4)}/>`,
  moonvinyl: (o, ln, C) => `<circle cx="20" cy="10" r="90" ${o(C.dark)}/>${[70, 56, 42].map((r) => `<circle cx="20" cy="10" r="${r}" fill="none" stroke="${C.grey}" stroke-width="2"/>`).join("")}<circle cx="20" cy="10" r="26" ${o(C.purple, 4)}/><circle cx="20" cy="10" r="4" fill="#000"/>
    <path d="M-70 -100 a44 44 0 1 0 40 70 a34 34 0 1 1 -40 -70 Z" ${o(C.cream)}/>${[[-110, 60], [100, -100], [-10, -110]].map(([x, y]) => `<path d="${star(x, y, 7, 4, .3)}" fill="${C.white}"/>`).join("")}`,
  boombox: (o, ln, C) => `<path d="M-60 -50 Q-60 -90 0 -90 Q60 -90 60 -50" ${ln(8)}/><rect x="-120" y="-50" width="240" height="120" rx="14" ${o(C.grey)}/>
    <circle cx="-70" cy="16" r="36" ${o(C.dark)}/><circle cx="70" cy="16" r="36" ${o(C.dark)}/><circle cx="-70" cy="16" r="14" ${o(C.grey, 3)}/><circle cx="70" cy="16" r="14" ${o(C.grey, 3)}/>
    <rect x="-28" y="-30" width="56" height="30" rx="4" ${o(C.dark, 4)}/><circle cx="-12" cy="-15" r="7" ${o(C.white, 2)}/><circle cx="12" cy="-15" r="7" ${o(C.white, 2)}/>${[-20, -6, 8, 22].map((x) => `<rect x="${x - 5}" y="20" width="10" height="10" rx="2" ${o(C.red, 2)}/>`).join("")}
    <path d="M-130 -80 l0 -20 l14 4 M110 -90 l0 -20 l14 4" ${ln(4, C.white)}/>`,
  tuningfork: (o, ln, C) => `<path d="M-20 -110 L-20 0 Q-20 30 0 30 Q20 30 20 0 L20 -110" ${ln(14)}/><path d="M-20 -110 L-20 0 Q-20 30 0 30 Q20 30 20 0 L20 -110" fill="none" stroke="${C.grey}" stroke-width="8"/>
    <path d="M0 30 L0 100" ${ln(14)}/><path d="M0 30 L0 100" stroke="${C.grey}" stroke-width="8"/>
    <path d="M-44 -90 q-12 20 0 40 M-62 -100 q-20 30 0 60 M44 -90 q12 20 0 40 M62 -100 q20 30 0 60" ${ln(4, C.white)}/>
    ${[[-90, 40], [90, 20]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="8" fill="${C.yellow}" stroke="${C.dark}" stroke-width="3"/><path d="M${x + 9} ${y} L${x + 9} ${y - 30}" ${ln(4)}/>`).join("")}`,
  phonemusic: (o, ln, C) => `<path d="M-80 0 Q-80 -100 0 -100 Q80 -100 80 0" ${ln(10)}/><rect x="-100" y="-10" width="30" height="60" rx="12" ${o(C.dark)}/><rect x="70" y="-10" width="30" height="60" rx="12" ${o(C.dark)}/>
    <rect x="-40" y="-50" width="80" height="150" rx="12" ${o(C.dark)}/><rect x="-32" y="-40" width="64" height="124" rx="6" ${o(C.green, 3)}/>
    <circle cy="10" r="22" ${o(C.white, 3)}/><path d="M-6 0 L12 10 L-6 20 Z" fill="${C.dark}"/><path d="M-22 50 L22 50" ${ln(4, C.white)}/><circle cx="-8" cy="50" r="5" fill="${C.white}"/>`,
  ballet: (o, ln, C) => `<g transform="translate(40 -10)"><path d="M-40 30 Q-60 0 -40 -30 Q-20 -50 10 -40 Q40 -20 60 -10 Q20 0 20 20 Q10 40 -40 30 Z" ${o(C.white)}/><path d="M10 -40 Q0 -80 20 -100 Q30 -110 40 -100" ${ln(12)}/><path d="M10 -40 Q0 -80 20 -100 Q30 -110 40 -100" fill="none" stroke="${C.white}" stroke-width="7" stroke-linecap="round"/><path d="M40 -104 L56 -98 L40 -94 Z" ${o(C.orange, 3)}/><circle cx="30" cy="-102" r="2.5" fill="#000"/></g>
    <path d="M-130 70 Q-110 58 -90 70 T-50 70 T-10 70 T30 70 T70 70 T110 70 T150 70" ${ln(4, C.sky)}/>
    <g transform="translate(-70 50) rotate(-20)"><path d="M-30 0 Q-30 -20 0 -20 L30 -10 Q40 0 30 10 L-20 14 Q-30 12 -30 0 Z" ${o(C.pink)}/><path d="M-10 -18 L-40 -60 M10 -16 L-10 -70" ${ln(3, C.pink)}/></g>`,
  smashedguitar: (o, ln, C) => `<g transform="rotate(30)"><path d="M0 -40 L0 -110" ${ln(10)}/><rect x="-10" y="-130" width="20" height="24" rx="3" ${o(C.dark, 3)}/>
    <path d="M-34 -30 Q-50 0 -40 30 L-10 10 L-20 50 Q0 60 30 50 L10 20 L44 20 Q50 -10 30 -30 Q14 -40 0 -36 Q-16 -40 -34 -30 Z" ${o(C.red)}/></g>
    <path d="M60 60 L90 50 L84 80 Z M-70 70 L-50 60 L-56 86 Z M80 -40 L100 -50 L96 -28 Z" ${o(C.red, 3)}/><path d="${star(70, 20, 18, 6, .4)}" ${o(C.yellow, 3)}/><path d="M-90 -20 l-20 -10 M-86 0 l-24 4" ${ln(4, C.yellow)}/>`,
  choir: (o, ln, C) => `${[[-80, 10, C.red], [-27, 0, C.purple], [27, 0, C.blue], [80, 10, C.teal]].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><path d="M-30 100 Q-30 30 0 30 Q30 30 30 100 Z" ${o(c, 5)}/><path d="M-10 30 L0 48 L10 30" ${o(C.white, 3)}/><circle cy="2" r="24" ${o(C.cream, 5)}/><ellipse cy="12" rx="6" ry="8" fill="${C.dark}"/><path d="M-10 -4 q4 -4 8 0 M2 -4 q4 -4 8 0" ${ln(2.5)}/></g>`).join("")}
    ${[[-60, -60], [0, -90], [60, -60]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="${C.yellow}"/><path d="M${x + 8} ${y} L${x + 8} ${y - 26}" ${ln(3, C.yellow)}/>`).join("")}`,
  /* ---------- batch 4: film & TV ---------- */
  reeliceberg: (o, ln, C) => `<path d="M10 40 L50 -60 L70 -40 L90 -90 L130 40 Z" ${o(C.white)}/><path d="M50 -60 L60 0 L70 -40 M90 -90 L96 -20" ${ln(3, C.sky)}/>
    <g transform="translate(-50 -10)"><circle r="56" ${o(C.dark)}/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-32" r="12" transform="rotate(${a})" ${o(C.grey, 3)}/>`).join("")}<circle r="8" ${o(C.grey, 3)}/></g>
    <path d="M-130 50 Q-110 38 -90 50 T-50 50 T-10 50 T30 50 T70 50 T110 50 T150 50 L150 100 L-130 100 Z" ${o(C.blue)}/>`,
  director: (o, ln, C) => `<path d="M-60 -20 L60 -20 M-50 -20 L-50 -90 L50 -90 L50 -20" ${ln(8)}/><rect x="-50" y="-90" width="100" height="40" ${o(C.red)}/>${T(0, -62, 20, C.white, "DIRECTOR", 'letter-spacing="2"')}
    <rect x="-60" y="-20" width="120" height="20" ${o(C.red)}/><path d="M-50 0 L50 100 M50 0 L-50 100" ${ln(8, C.brown)}/>
    <g transform="translate(90 30) rotate(-20)"><path d="M-30 -10 L30 -30 L30 30 L-30 10 Z" ${o(C.white)}/><rect x="-44" y="-10" width="16" height="20" rx="4" ${o(C.dark, 4)}/></g>`,
  couch: (o, ln, C) => `<rect x="-110" y="-40" width="220" height="70" rx="20" ${o(C.orange)}/><rect x="-130" y="-10" width="40" height="80" rx="14" ${o(C.orange)}/><rect x="90" y="-10" width="40" height="80" rx="14" ${o(C.orange)}/>
    <rect x="-90" y="20" width="180" height="40" rx="10" ${o(C.orange)}/><path d="M0 20 L0 60" ${ln(4)}/><path d="M-110 70 L-110 90 M110 70 L110 90" ${ln(8)}/>
    <g transform="translate(-20 -80)"><path d="M-16 -20 L16 -20 L12 20 L-12 20 Z" ${o(C.white, 4)}/><path d="M16 -10 Q30 -6 14 8" ${ln(4)}/><path d="M-6 -30 q-6 -10 0 -18 M6 -30 q-6 -10 0 -18" ${ln(3, C.white)}/></g>`,
  wizardhat: (o, ln, C) => `<path d="M-90 60 Q0 40 90 60 Q0 90 -90 60 Z" ${o(C.purple)}/><path d="M-50 56 Q-20 -40 30 -110 Q20 -60 50 56 Z" ${o(C.purple)}/><path d="M-46 40 Q0 30 46 40 L48 54 Q0 44 -48 54 Z" ${o(C.gold, 4)}/>
    ${[[-10, -20], [20, -60], [0, 20]].map(([x, y]) => `<path d="${star(x, y, 8)}" ${o(C.yellow, 2)}/>`).join("")}
    <g transform="translate(80 -40) rotate(30)"><rect x="-5" y="-50" width="10" height="100" rx="4" ${o(C.brown, 4)}/></g><path d="${twinkle(100, -96, 12)}" ${ln(4, C.yellow)}/>`,
  animtrophy: (o, ln, C) => `<g transform="translate(-50 0)"><path d="${star(0, -40, 50)}" ${o(C.gold)}/><rect x="-8" y="10" width="16" height="50" ${o(C.gold, 4)}/><rect x="-36" y="60" width="72" height="22" rx="4" ${o(C.dark)}/></g>
    <g transform="translate(70 0) rotate(10)"><rect x="-34" y="-100" width="68" height="200" ${o(C.dark)}/>${[-90, -60, -30, 0, 30, 60].map((y) => `<rect x="-30" y="${y}" width="8" height="10" fill="${C.white}"/><rect x="22" y="${y}" width="8" height="10" fill="${C.white}"/>`).join("")}
    ${[-60, 10].map((y) => `<rect x="-18" y="${y - 24}" width="36" height="48" ${o(C.cream, 3)}/><circle cx="0" cy="${y}" r="10" fill="none" stroke="${C.grey}" stroke-width="3"/>`).join("")}</g>`,
  jestercard: (o, ln, C) => `<g transform="rotate(-8)"><rect x="-70" y="-100" width="140" height="196" rx="12" ${o(C.cream)}/><rect x="-58" y="-88" width="116" height="172" rx="6" fill="none" stroke="${C.purple}" stroke-width="3"/>
    <path d="M-40 10 Q-50 -50 -10 -40 Q0 -80 10 -40 Q50 -50 40 10 Z" ${o(C.green)}/><path d="M-10 -40 Q0 -80 10 -40 Z" ${o(C.purple, 4)}/><circle cx="-50" cy="-50" r="8" ${o(C.yellow, 3)}/><circle cx="50" cy="-50" r="8" ${o(C.yellow, 3)}/><circle cy="-82" r="8" ${o(C.yellow, 3)}/>
    <path d="M-36 10 L36 10 L30 50 L-30 50 Z" ${o(C.purple)}/>${T(-46, -64, 16, C.purple, "★")}${T(46, 80, 16, C.purple, "★")}</g>`,
  pig: (o, ln, C) => `<ellipse cx="-20" cy="30" rx="80" ry="56" ${o(C.pink)}/><circle cx="50" cy="0" r="40" ${o(C.pink)}/><ellipse cx="80" cy="10" rx="16" ry="12" ${o(C.pink, 4)}/><circle cx="76" cy="10" r="3" fill="#000"/><circle cx="86" cy="10" r="3" fill="#000"/>
    <circle cx="50" cy="-10" r="4" fill="#000"/><path d="M30 -36 L20 -60 L46 -40 Z M60 -40 L70 -64 L76 -36 Z" ${o(C.pink, 4)}/>
    ${[-70, -40, 0, 30].map((x) => `<path d="M${x} 80 L${x} 100" ${ln(10)}/>`).join("")}<path d="M-100 20 q-20 -10 -10 -24 q14 0 6 12" ${ln(4)}/>
    <path d="M60 -110 Q120 -110 120 -80 Q120 -56 80 -56 L70 -40 L66 -56 Q30 -60 30 -80 Q30 -110 60 -110 Z" ${o(C.white, 4)}/>${T(76, -72, 22, C.dark, "...")}`,
  chalkflask: (o, ln, C) => `<rect x="-120" y="-100" width="170" height="120" rx="4" ${o(C.green)}/><rect x="-120" y="-100" width="170" height="120" rx="4" fill="none" stroke="${C.brown}" stroke-width="8"/>
    <path d="M-100 -70 q10 -14 20 0 t20 0 M-100 -40 L-40 -40 M-30 -70 L20 -70 M-90 -10 L0 -10" ${ln(3, C.white)}/>${T(10, -26, 26, C.white, "?")}
    <g transform="translate(80 40)"><path d="M-12 -70 L12 -70 L12 -20 L44 50 Q46 60 36 60 L-36 60 Q-46 60 -44 50 L-12 -20 Z" ${o(C.white)}/><path d="M-30 20 L30 20 L44 50 Q46 60 36 60 L-36 60 Q-46 60 -44 50 Z" ${o(C.blue, 4)}/>
    <circle cx="-6" cy="0" r="5" ${o(C.sky, 2)}/><circle cx="8" cy="-16" r="4" ${o(C.sky, 2)}/></g>`,
  crystal: (o, ln, C) => `<circle r="100" fill="${C.purple}" opacity=".25"/><path d="M0 -100 L40 -30 L20 80 L-20 80 L-40 -30 Z" ${o(C.purple)}/><path d="M0 -100 L0 80 M-40 -30 L40 -30" ${ln(3, C.pink)}/>
    <path d="M-70 -10 L-50 -40 L-40 20 L-60 60 Z M70 -10 L50 -40 L40 20 L60 60 Z" ${o(C.purple, 4)}/>
    <path d="M-110 90 L110 90" ${ln(6)}/><path d="${twinkle(-80, -70, 12)} ${twinkle(90, -60, 10)}" ${ln(4, C.white)}/>`,
  floatmount: (o, ln, C) => `${[[-60, -30, 1], [70, -60, .7], [40, 60, .5]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 0 L60 0 Q40 60 0 80 Q-40 60 -60 0 Z" ${o(C.grey)}/><path d="M-60 0 Q-40 -30 0 -20 Q40 -40 60 0 Z" ${o(C.green)}/>
      <path d="M-20 0 L-20 60 M10 0 Q14 40 4 70" ${ln(3, C.teal)}/><path d="M-30 -20 Q-34 -50 -20 -60 M20 -24 Q30 -50 16 -60" ${ln(4, C.teal)}/></g>`).join("")}
    ${[[-100, 70], [100, 30], [-20, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${C.teal}"/>`).join("")}`,
  street: (o, ln, C) => `<path d="M-130 70 L130 70 L130 100 L-130 100 Z" ${o(C.grey)}/>
    ${[[-90, C.cream], [0, C.yellow], [90, C.sky]].map(([x, c]) => `<path d="M${x - 36} 70 L${x - 36} 0 L${x} -36 L${x + 36} 0 L${x + 36} 70 Z" ${o(c, 5)}/><path d="M${x - 44} 6 L${x} -44 L${x + 44} 6" ${ln(8, C.red)}/><rect x="${x - 10}" y="36" width="20" height="34" ${o(C.brown, 3)}/><rect x="${x - 28}" y="12" width="16" height="16" ${o(C.white, 3)}/>`).join("")}
    <path d="M-120 70 L-120 -60" ${ln(5)}/><rect x="-150" y="-90" width="70" height="26" rx="4" ${o(C.green, 4)}/><path d="M-140 -77 L-90 -77" ${ln(3, C.white)}/>`,
  pulp: (o, ln, C) => `<g transform="rotate(-8) translate(-40 0)"><rect x="-56" y="-80" width="112" height="160" rx="4" ${o(C.yellow)}/><rect x="-46" y="-70" width="92" height="40" ${o(C.red, 4)}/>${T(0, -42, 20, C.white, "PULP")}<path d="M-40 0 L40 0 M-40 20 L30 20 M-40 40 L40 40" ${ln(4, C.dark)}/></g>
    <g transform="translate(70 20) rotate(10)"><rect x="-40" y="-10" width="80" height="60" rx="4" ${o(C.dark)}/><path d="M-40 -10 L-40 -34 L40 -22 L40 -10 Z" ${o(C.white, 4)}/>${[-24, -4, 16].map((x) => `<path d="M${x} -30 L${x + 14} -14" ${ln(6)}/>`).join("")}</g>`,
  ringvolcano: (o, ln, C) => `<path d="M-130 90 L-40 -30 L40 -30 L130 90 Z" ${o(C.dark)}/><path d="M-40 -30 Q-20 -10 -30 20 Q0 0 10 30 Q20 -6 40 -30 Z" ${o(C.orange, 4)}/><path d="M-20 -40 q-10 -20 6 -36 M20 -40 q10 -20 -6 -40" ${ln(4, C.grey)}/>
    <g transform="translate(0 -80)"><ellipse rx="30" ry="12" fill="none" stroke="${C.dark}" stroke-width="12"/><ellipse rx="30" ry="12" fill="none" stroke="${C.gold}" stroke-width="7"/></g><path d="${twinkle(46, -100, 10)}" ${ln(4, C.yellow)}/>`,
  wastelandcar: (o, ln, C) => `<circle cx="80" cy="-70" r="24" ${o(C.orange)}/><path d="M-130 40 L130 40 L130 100 L-130 100 Z" ${o(C.yellow)}/>
    <path d="M-100 30 L-90 -10 L-40 -14 L-20 -40 L40 -40 L60 -10 L110 -6 L110 30 Z" ${o(C.dark)}/><rect x="-14" y="-34" width="24" height="20" ${o(C.sky, 3)}/>
    <circle cx="-60" cy="34" r="20" ${o(C.grey)}/><circle cx="70" cy="34" r="20" ${o(C.grey)}/><path d="M110 -2 L130 4 L110 10 M110 14 L130 20 L110 26" ${o(C.grey, 3)}/>
    <path d="M-110 10 q-14 -10 -28 -4 M-110 20 q-20 -4 -26 8" ${ln(4, C.brown)}/>`,
  coderain: (o, ln, C) => `${Array.from({ length: 9 }, (_, i) => { const x = -112 + i * 28; return Array.from({ length: 6 }, (_, j) => `<text x="${x}" y="${-90 + j * 30 + (i % 3) * 10}" font-family="monospace" font-size="18" font-weight="700" fill="${C.green}" opacity="${(1 - j * .15).toFixed(2)}">${"01ア10イ"[(i + j) % 6]}</text>`).join(""); }).join("")}
    <path d="M-80 0 Q-80 -24 -40 -24 L-10 -24 Q0 -10 10 -24 L40 -24 Q80 -24 80 0 Q80 30 40 30 Q10 30 4 4 L-4 4 Q-10 30 -40 30 Q-80 30 -80 0 Z" ${o(C.dark)}/><path d="M-60 -10 L-40 -10" ${ln(3, C.grey)}/>`,
  dragon: (o, ln, C) => `<path d="M-20 0 Q-90 -100 -120 -40 Q-80 -60 -60 -20 Q-90 -30 -90 0 Q-60 -10 -30 20 Z" ${o(C.red)}/><path d="M20 0 Q90 -100 120 -40 Q80 -60 60 -20 Q90 -30 90 0 Q60 -10 30 20 Z" ${o(C.red)}/>
    <path d="M-30 20 Q0 -20 30 20 Q40 70 0 90 Q-40 70 -30 20 Z" ${o(C.green)}/><path d="M0 90 Q20 110 60 100" ${ln(10)}/><path d="M0 90 Q20 110 60 100" fill="none" stroke="${C.green}" stroke-width="5"/>
    <path d="M-16 4 Q0 -60 16 4" ${o(C.green)}/><circle cx="0" cy="-34" r="20" ${o(C.green)}/><path d="M-12 -50 L-18 -70 L-4 -54 M12 -50 L18 -70 L4 -54" ${o(C.yellow, 3)}/><circle cx="-7" cy="-36" r="3" fill="#000"/><circle cx="7" cy="-36" r="3" fill="#000"/>
    <path d="M-6 -14 Q0 -2 6 -14" ${ln(3)}/><path d="M-6 -6 Q-10 20 0 30 Q10 20 6 -6" fill="${C.orange}" opacity=".0"/>`,
  brickroad: (o, ln, C) => `<path d="M-30 -30 L30 -30 L120 100 L-120 100 Z" ${o(C.yellow)}/>${[0, 20, 44, 72].map((y, i) => `<path d="M${-34 - i * 22} ${y - 10} L${34 + i * 22} ${y - 10}" ${ln(3, C.orange)}/>`).join("")}
    <path d="M-60 -40 Q-90 -60 -70 -80 Q-50 -100 -80 -120 M-60 -40 Q-40 -60 -50 -80" ${ln(5, C.grey)}/>
    <path d="M60 -130 L110 -130 Q90 -110 100 -90 Q70 -80 86 -60 Q70 -50 76 -40" ${ln(6, C.grey)}/>
    <path d="M-130 -30 Q-80 -50 -30 -30 M30 -30 Q80 -50 130 -30" ${ln(5, C.green)}/>`,
  cowboyhat: (o, ln, C) => `<rect x="-90" y="20" width="180" height="80" rx="6" ${o(C.blue)}/><path d="M-90 40 L90 40" ${ln(4)}/>${[-60, -20, 20, 60].map((x, i) => `<circle cx="${x}" cy="70" r="12" ${o([C.yellow, C.red, C.green, C.white][i], 3)}/>`).join("")}
    <path d="M-110 -10 Q-80 10 0 10 Q80 10 110 -10 Q90 20 0 26 Q-90 20 -110 -10 Z" ${o(C.brown)}/><path d="M-50 4 Q-50 -70 -20 -70 Q0 -56 20 -70 Q50 -70 50 4 Z" ${o(C.brown)}/><path d="M-48 -10 Q0 -2 48 -10" ${ln(6, C.dark)}/>`,
  spintop: (o, ln, C) => `<path d="M0 90 L-50 0 Q0 -30 50 0 Z" ${o(C.grey)}/><ellipse cy="0" rx="50" ry="14" ${o(C.grey)}/><rect x="-6" y="-50" width="12" height="40" ${o(C.dark, 4)}/>
    <path d="M-80 -10 Q-90 30 -60 50 M80 -10 Q90 30 60 50" ${ln(4, C.white)}/><path d="M-130 92 L130 92" ${ln(4)}/>
    <g transform="translate(-90 -70)"><circle r="28" ${o(C.cream)}/><path d="M0 0 L0 -18 M0 0 L12 8" ${ln(4)}/></g><g transform="translate(90 -80) rotate(180)"><circle r="20" ${o(C.cream)}/><path d="M0 0 L0 -12 M0 0 L8 6" ${ln(3)}/></g>`,
  ticketstars: (o, ln, C) => `${[[-100, -90], [90, -100], [110, 60], [-110, 70], [0, -120], [40, 100]].map(([x, y]) => `<path d="${star(x, y, 7, 4, .3)}" fill="${C.white}"/>`).join("")}
    <g transform="rotate(-10)"><path d="M-90 -40 L90 -40 L90 -14 Q76 0 90 14 L90 40 L-90 40 L-90 14 Q-76 0 -90 -14 Z" ${o(C.red)}/><path d="M40 -40 L40 40" stroke="${C.cream}" stroke-width="3" stroke-dasharray="6 5"/>
    ${T(-20, 10, 26, C.cream, "ADMIT")}${T(66, 12, 30, C.cream, "?")}</g>`,
  projector: (o, ln, C) => `<path d="M60 -10 L130 -60 L130 60 Z" fill="${C.yellow}" opacity=".45"/>
    <circle cx="-60" cy="-60" r="40" ${o(C.dark)}/><circle cx="20" cy="-60" r="40" ${o(C.dark)}/>${[[-60, -60], [20, -60]].map(([x, y]) => [0, 120, 240].map((a) => `<circle cx="${x}" cy="${y - 20}" r="9" transform="rotate(${a} ${x} ${y})" ${o(C.grey, 3)}/>`).join("")).join("")}
    <rect x="-90" y="-20" width="140" height="70" rx="10" ${o(C.grey)}/><rect x="50" y="0" width="20" height="30" ${o(C.dark, 4)}/><path d="M-60 50 L-80 100 M20 50 L40 100 M-20 50 L-20 100" ${ln(6)}/>`,
  mug: (o, ln, C) => `<path d="M-60 -40 L60 -40 L50 80 Q48 96 30 96 L-30 96 Q-48 96 -50 80 Z" ${o(C.white)}/><path d="M58 -10 Q110 -10 100 30 Q90 60 52 54" ${ln(14)}/><path d="M58 -10 Q110 -10 100 30 Q90 60 52 54" fill="none" stroke="${C.white}" stroke-width="7"/>
    <ellipse cy="-40" rx="60" ry="12" ${o(C.brown, 4)}/><path d="M-50 20 L52 20" ${ln(8, C.red)}/>
    <path d="M-20 -60 q-14 -20 0 -40 q14 -20 0 -40 M20 -60 q-14 -20 0 -40" ${ln(5, C.white)}/>`,
  starawards: (o, ln, C) => `<path d="M-40 -130 L-130 100 L130 100 L40 -130 Z" fill="${C.yellow}" opacity=".25"/>
    ${[-75, -25, 25, 75].map((x, i) => `<g transform="translate(${x} ${i % 3 ? 10 : 30})"><path d="${star(0, -40, 22)}" ${o(C.gold, 4)}/><rect x="-5" y="-18" width="10" height="56" ${o(C.gold, 3)}/><rect x="-18" y="38" width="36" height="14" rx="3" ${o(C.dark, 3)}/></g>`).join("")}`,
  popcorn: (o, ln, C) => `<path d="M-130 20 Q-80 -50 -30 20 Z" ${o(C.red)}/><path d="M-80 -16 L-80 100" ${ln(5)}/><path d="M-130 100 Q-60 86 0 100" ${ln(4, C.yellow)}/>
    <path d="M10 100 L-10 -10 L100 -10 L80 100 Z" ${o(C.white)}/>${[6, 36, 66].map((x) => `<path d="M${x} -10 L${x + 6} 100" ${ln(12, C.red)}/>`).join("")}<path d="M10 100 L-10 -10 L100 -10 L80 100 Z" ${ln(5)}/>
    ${[[0, -24], [26, -30], [54, -26], [84, -20], [14, -48], [42, -52], [70, -46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" ${o(C.cream, 3)}/>`).join("")}`,
  claws: (o, ln, C) => `${[-40, 0, 40].map((x) => `<path d="M${x - 40} -100 Q${x} 0 ${x + 30} 100 Q${x + 18} 0 ${x - 24} -100 Z" ${o(C.grey, 4)}/>`).join("")}
    <path d="M-120 -40 L-80 -20 M110 20 L130 40" ${ln(4, C.yellow)}/><path d="${star(-90, 70, 14)}" ${o(C.white, 3)}/><path d="${star(100, -80, 10)}" ${o(C.white, 3)}/>`,

  /* ---------- batch 4: general knowledge (new questions) ---------- */
  weekclock: (o, ln, C) => `${Array.from({ length: 7 }, (_, i) => `<rect x="${-120 + i * 34}" y="20" width="30" height="40" rx="4" ${o(i === 6 ? C.red : C.cream, 3)}/>${T(-105 + i * 34, 48, 16, C.dark, "MTWTFSS"[i])}`).join("")}
    <circle cy="-50" r="50" ${o(C.white)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 -42 L0 -36" transform="translate(0 -50) rotate(${i * 30})" ${ln(3)}/>`).join("")}<path d="M0 -50 L0 -82 M0 -50 L24 -40" ${ln(5)}/>
    <path d="M60 -80 Q90 -50 60 -20 M66 -22 L58 -18 L56 -28" ${ln(4, C.white)}/>`,
  peacesign: (o, ln, C) => `<circle r="80" ${ln(20)}/><circle r="80" fill="none" stroke="${C.white}" stroke-width="12"/><path d="M0 -80 L0 80 M0 10 L-56 57 M0 10 L56 57" ${ln(20)}/><path d="M0 -80 L0 80 M0 10 L-56 57 M0 10 L56 57" stroke="${C.white}" stroke-width="12"/>
    <path d="M60 -96 Q100 -80 120 -40" ${ln(4, C.brown)}/>${leaf(o, C, 76, -92, 20, 1)}${leaf(o, C, 96, -76, 60, 1)}${leaf(o, C, 110, -56, 80, 1)}`,
  compasstool: (o, ln, C) => `<circle cx="20" cy="30" r="70" fill="none" stroke="${C.white}" stroke-width="3" stroke-dasharray="8 6"/>
    <g transform="translate(20 -60)"><circle r="12" ${o(C.gold, 4)}/><path d="M0 -12 L0 -30" ${ln(6)}/><path d="M-4 8 L-40 90 M4 8 L30 90" ${ln(10)}/><path d="M-4 8 L-40 90 M4 8 L30 90" fill="none" stroke="${C.grey}" stroke-width="5"/><path d="M30 90 L34 104 L24 96 Z" ${o(C.dark, 3)}/><path d="M-40 90 L-42 104" ${ln(3)}/></g>
    <path d="${twinkle(-100, -80, 10)}" ${ln(4, C.yellow)}/>`,
  hotcold: (o, ln, C) => `<g transform="translate(-60 0)"><path d="M0 60 Q-44 40 -30 -10 Q-20 -50 0 -80 Q8 -40 24 -40 Q44 0 30 40 Q20 60 0 60 Z" ${o(C.orange)}/><path d="M0 50 Q-20 30 -10 0 Q0 -20 6 -30 Q20 0 12 30 Z" fill="${C.yellow}"/></g>
    <g transform="translate(70 -6)">${[0, 60, 120].map((a) => `<path d="M0 -50 L0 50 M-14 -36 L0 -24 L14 -36 M-14 36 L0 24 L14 36" transform="rotate(${a})" ${ln(6, C.sky)}/>`).join("")}</g>
    <path d="M-30 90 L40 90 M-20 80 L-34 90 L-20 100 M30 80 L44 90 L30 100" ${ln(5, C.white)}/>`,
  cake: (o, ln, C) => `<rect x="-90" y="10" width="180" height="80" rx="10" ${o(C.cream)}/><path d="M-90 30 Q-70 46 -50 30 T-10 30 T30 30 T70 30 T90 30" ${ln(6, C.pink)}/><rect x="-70" y="-40" width="140" height="50" rx="8" ${o(C.cream)}/><path d="M-70 -24 Q-50 -10 -30 -24 T10 -24 T50 -24 T70 -24" ${ln(6, C.pink)}/>
    ${[-40, 0, 40].map((x) => `<rect x="${x - 5}" y="-80" width="10" height="40" ${o(C.white, 3)}/><path d="M${x} -82 Q${x - 8} -94 ${x} -106 Q${x + 8} -94 ${x} -82 Z" ${o(C.orange, 2)}/>`).join("")}
    <rect x="-110" y="90" width="220" height="10" rx="4" ${o(C.grey, 3)}/>`,
  toast: (o, ln, C) => `${[[-40, -16], [40, 16]].map(([x, r]) => `<g transform="translate(${x} 0) rotate(${r})"><path d="M-26 -90 L26 -90 L18 -10 Q0 4 -18 -10 Z" ${o(C.white)}/><path d="M-22 -60 L22 -60 L18 -10 Q0 4 -18 -10 Z" ${o(C.yellow, 4)}/><path d="M0 -2 L0 70 M-24 74 L24 74" ${ln(6)}/>
      ${[[-6, -40], [6, -26], [-2, -16]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3" fill="${C.white}"/>`).join("")}</g>`).join("")}
    <path d="M0 -110 L0 -130 M-20 -104 L-34 -120 M20 -104 L34 -120" ${ln(5, C.yellow)}/>`,
  cardfan: (o, ln, C) => `<rect x="-120" y="50" width="240" height="50" rx="24" ${o(C.green)}/>
    ${[-30, -15, 0, 15, 30].map((r, i) => `<g transform="translate(0 50) rotate(${r})"><rect x="-30" y="-130" width="60" height="86" rx="6" ${o(C.cream, 4)}/>${T(-16, -108, 16, i % 2 ? C.red : C.dark, "AKQJ10"[i] === "1" ? "10" : "AKQJT"[i])}</g>`).join("")}`,
  column: (o, ln, C) => `<rect x="-60" y="-100" width="120" height="20" ${o(C.cream)}/><path d="M-70 -80 Q-80 -70 -66 -64 L66 -64 Q80 -70 70 -80 Z" ${o(C.cream)}/>
    <rect x="-44" y="-64" width="88" height="150" ${o(C.cream)}/>${[-28, -10, 10, 28].map((x) => `<path d="M${x} -60 L${x} 82" ${ln(3, C.grey)}/>`).join("")}<rect x="-64" y="86" width="128" height="16" ${o(C.cream)}/>
    <g transform="translate(86 20) rotate(10)"><rect x="-26" y="-40" width="52" height="70" ${o(C.cream, 4)}/>${T(0, 6, 30, C.dark, "?")}</g>`,
  colosseum: (o, ln, C) => `<path d="M-120 90 L-120 -40 Q0 -80 120 -40 L120 90 Z" ${o(C.yellow)}/>
    ${[-50, -10, 30, 70].map((y, r) => Array.from({ length: 6 }, (_, i) => `<path d="M${-100 + i * 36} ${y + 22} L${-100 + i * 36} ${y + 4} Q${-90 + i * 36} ${y - 8} ${-80 + i * 36} ${y + 4} L${-80 + i * 36} ${y + 22} Z" fill="#000" opacity="${r === 3 ? 1 : .8}"/>`).join("")).join("")}
    <path d="M-120 -40 Q0 -80 120 -40" ${ln(6)}/><path d="M60 -60 L120 -40 L120 -10 Q90 -30 60 -20 Z" fill="${C.sky}" opacity=".0"/>`,
  lion: (o, ln, C) => `<circle r="96" ${o(C.orange)}/>${Array.from({ length: 16 }, (_, i) => `<path d="M0 -96 Q16 -108 0 -120" transform="rotate(${i * 22.5})" ${o(C.orange, 4)}/>`).join("")}
    <circle r="62" ${o(C.yellow)}/><circle cx="-22" cy="-14" r="6" fill="#000"/><circle cx="22" cy="-14" r="6" fill="#000"/><path d="M-12 10 L12 10 L0 24 Z" ${o(C.brown, 4)}/><path d="M0 24 L0 34 M0 34 Q-12 44 -22 36 M0 34 Q12 44 22 36" ${ln(4)}/>
    <circle cx="-52" cy="-50" r="14" ${o(C.yellow, 4)}/><circle cx="52" cy="-50" r="14" ${o(C.yellow, 4)}/>`,
  owl: (o, ln, C) => `<path d="M-130 80 Q0 60 130 86" ${ln(16)}/><path d="M-130 80 Q0 60 130 86" fill="none" stroke="${C.brown}" stroke-width="10"/>
    <path d="M-50 70 Q-70 -20 -50 -60 L-40 -90 L-20 -66 Q0 -72 20 -66 L40 -90 L50 -60 Q70 -20 50 70 Z" ${o(C.brown)}/><ellipse cy="30" rx="34" ry="40" ${o(C.cream)}/>${[10, 30, 50].map((y) => `<path d="M-14 ${y} q6 6 12 0 M2 ${y} q6 6 12 0" ${ln(2.5, C.brown)}/>`).join("")}
    <circle cx="-22" cy="-34" r="18" ${o(C.white)}/><circle cx="22" cy="-34" r="18" ${o(C.white)}/><circle cx="-22" cy="-34" r="9" fill="${C.yellow}"/><circle cx="22" cy="-34" r="9" fill="${C.yellow}"/><circle cx="-22" cy="-34" r="4" fill="#000"/><circle cx="22" cy="-34" r="4" fill="#000"/>
    <path d="M-6 -16 L6 -16 L0 -4 Z" ${o(C.orange, 3)}/><path d="M60 -100 a20 20 0 1 0 16 32 a16 16 0 1 1 -16 -32 Z" ${o(C.cream, 3)}/>`,
  tweezers: (o, ln, C) => `<path d="M-120 -80 L0 -96 L0 90 L-120 100 Z" ${o(C.blue)}/><path d="M0 -96 L120 -80 L120 100 L0 90 Z" ${o(C.blue)}/><path d="M-108 -66 L-12 -80 L-12 80 L-108 88 Z M12 -80 L108 -66 L108 88 L12 80 Z" ${o(C.cream, 3)}/>
    ${[[-90, -50], [-50, -56], [-90, 0], [-50, -6], [30, -50], [70, -44], [30, 0]].map(([x, y]) => `<rect x="${x}" y="${y}" width="30" height="36" fill="none" stroke="${C.grey}" stroke-width="2" stroke-dasharray="4 3"/>`).join("")}
    <g transform="translate(60 40) rotate(-30)"><path d="M-6 -70 L-2 40 M6 -70 L2 40" ${ln(10)}/><path d="M-6 -70 L-2 40 M6 -70 L2 40" fill="none" stroke="${C.grey}" stroke-width="5"/></g>`,
  cabinet: (o, ln, C) => `<rect x="-90" y="-90" width="180" height="190" rx="8" ${o(C.brown)}/>
    ${[-70, -20, 30].map((y) => [-70, 0].map((x) => `<rect x="${x}" y="${y}" width="60" height="40" rx="4" ${o(C.cream, 4)}/><circle cx="${x + 30}" cy="${y + 20}" r="5" ${o(C.gold, 2)}/>`).join("")).join("")}
    <circle cx="96" cy="70" r="26" ${o(C.sky)}/><path d="M114 88 L134 110" ${ln(10)}/>`,
  die: (o, ln, C) => `<g transform="rotate(-12)"><path d="M-60 -50 L-20 -90 L80 -90 L40 -50 Z" ${o(C.white)}/><path d="M40 -50 L80 -90 L80 10 L40 50 Z" ${o(C.grey)}/><rect x="-60" y="-50" width="100" height="100" rx="10" ${o(C.white)}/>
    ${[[-35, -25], [15, 25], [-10, 0]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${C.red}"/>`).join("")}<ellipse cx="30" cy="-70" rx="9" ry="5" fill="${C.dark}"/><ellipse cx="60" cy="-20" rx="5" ry="9" fill="${C.dark}"/><ellipse cx="60" cy="20" rx="5" ry="9" fill="${C.dark}"/></g>
    ${T(90, 90, 46, C.white, "?")}`,
  colourwheel: (o, ln, C) => { const cols = [C.red, C.orange, C.yellow, C.grey, C.blue, C.purple]; return cols.map((c, i) => { const a0 = (i * 60 - 120) * Math.PI / 180, a1 = ((i + 1) * 60 - 120) * Math.PI / 180;
      return `<path d="M0 0 L${(Math.cos(a0) * 100).toFixed(1)} ${(Math.sin(a0) * 100).toFixed(1)} A100 100 0 0 1 ${(Math.cos(a1) * 100).toFixed(1)} ${(Math.sin(a1) * 100).toFixed(1)} Z" ${o(c, 5)}/>`; }).join("") + `<circle r="26" ${o(C.white, 4)}/>${T(0, 80, 40, C.dark, "?")}`; },
  cliff: (o, ln, C) => `<path d="M-130 100 L-130 -80 L-20 -80 L-10 100 Z" ${o(C.grey)}/><path d="M-130 -80 L-20 -80" ${ln(6, C.green)}/><path d="M-10 100 Q60 90 130 100" ${ln(4, C.blue)}/>
    <g transform="translate(-40 -110)"><circle cy="-10" r="10" ${o(C.cream, 4)}/><path d="M0 0 L0 22 M0 22 L-8 30 M0 22 L8 30 M0 8 L-14 0 M0 8 L14 0" ${ln(5)}/></g>
    <path d="M10 -60 q20 -10 30 0 M20 -30 q20 -10 30 0" ${ln(3, C.white)}/>${T(70, -40, 60, C.white, "!")}`,
  lift: (o, ln, C) => `<rect x="-70" y="-100" width="140" height="200" rx="6" ${o(C.grey)}/><rect x="-56" y="-70" width="112" height="170" ${o(C.dark, 4)}/><path d="M0 -70 L0 100" ${ln(4, C.grey)}/>
    <rect x="-30" y="-96" width="60" height="20" rx="4" ${o(C.dark, 3)}/><path d="M-14 -80 L-8 -90 L-2 -80 Z M2 -90 L8 -80 L14 -90 Z" fill="${C.orange}"/>
    <path d="M-110 -40 L-90 -30 M110 -40 L90 -30 M-110 0 L-90 0 M110 0 L90 0" ${ln(5, C.yellow)}/>`,
  blackcat: (o, ln, C) => `<path d="M40 100 L60 -100 M100 100 L120 -100 M48 40 L108 40 M52 0 L112 0 M56 -40 L116 -40" ${ln(8, C.brown)}/>
    <g transform="translate(-50 20)"><path d="M-40 80 Q-50 0 0 -10 Q50 0 40 80 Z" ${o(C.dark)}/><circle cy="-30" r="30" ${o(C.dark)}/><path d="M-26 -46 L-24 -76 L-6 -56 M26 -46 L24 -76 L6 -56" ${o(C.dark, 4)}/>
    <ellipse cx="-12" cy="-32" rx="6" ry="8" fill="${C.yellow}"/><ellipse cx="12" cy="-32" rx="6" ry="8" fill="${C.yellow}"/><path d="M-12 -38 L-12 -26 M12 -38 L12 -26" ${ln(2)}/><path d="M40 70 Q80 60 70 20" ${ln(10)}/></g>`,
  knightglobe: (o, ln, C) => `<circle cx="40" cy="20" r="70" ${o(C.blue)}/><path d="M0 -20 Q20 -40 50 -30 Q70 0 40 20 Q10 30 0 -20 Z M60 50 Q80 40 90 60 Q70 80 56 70 Z" ${o(C.green, 4)}/>
    <g transform="translate(-60 0)"><path d="M-36 100 L36 100 L30 80 L-30 80 Z" ${o(C.cream)}/><path d="M-22 80 L-18 20 Q-46 0 -20 -50 Q10 -66 26 -30 L32 0 L14 -6 L20 80 Z" ${o(C.cream)}/><circle cx="2" cy="-32" r="3" fill="#000"/><path d="M-20 -50 L-14 -68 L-2 -54" ${o(C.cream, 4)}/></g>`,
  door221: (o, ln, C) => `<rect x="-60" y="-100" width="120" height="200" rx="4" ${o(C.dark)}/><path d="M-60 -100 Q0 -150 60 -100" ${o(C.cream, 4)}/>${[-50, -30, -10, 10, 30, 50].map((x) => `<path d="M0 -100 L${x} -130" ${ln(2, C.grey)}/>`).join("")}
    <rect x="-46" y="-80" width="40" height="70" ${ln(3, C.grey)}/><rect x="6" y="-80" width="40" height="70" ${ln(3, C.grey)}/><rect x="-46" y="10" width="40" height="70" ${ln(3, C.grey)}/><rect x="6" y="10" width="40" height="70" ${ln(3, C.grey)}/>
    <circle cx="40" cy="0" r="6" ${o(C.gold, 3)}/><rect x="-26" y="-6" width="52" height="20" rx="3" ${o(C.gold, 3)}/>${T(0, 10, 16, C.dark, "221B")}
    <g transform="translate(100 0)"><path d="M0 100 L0 -40" ${ln(6)}/><path d="M-14 -40 L14 -40 L10 -70 L-10 -70 Z" ${o(C.yellow, 4)}/></g>`,
  balcony: (o, ln, C) => `<rect x="-90" y="-110" width="180" height="120" ${o(C.cream)}/><path d="M-40 10 L-40 -60 Q0 -100 40 -60 L40 10 Z" ${o(C.dark)}/>
    <rect x="-100" y="10" width="200" height="16" ${o(C.grey)}/>${[-80, -50, -20, 10, 40, 70].map((x) => `<rect x="${x}" y="26" width="10" height="40" ${o(C.grey, 3)}/>`).join("")}<rect x="-100" y="66" width="200" height="12" ${o(C.grey)}/>
    <path d="M-110 100 Q-90 60 -70 10 M-110 100 Q-70 70 -40 80" ${ln(4, C.green)}/>${leaf(o, C, -90, 50, -60, 1.2)}
    <g transform="translate(70 90)"><circle r="14" ${o(C.red)}/><path d="M-6 -4 Q0 -10 6 -4" ${ln(2)}/><path d="M0 14 L-10 40" ${ln(4, C.green)}/></g>`,
  bonnet: (o, ln, C) => `<path d="M-80 20 Q-90 -90 0 -96 Q80 -90 80 20 Q40 -20 0 -20 Q-40 -20 -80 20 Z" ${o(C.cream)}/><path d="M-80 20 Q-40 -20 0 -20 Q40 -20 80 20" ${ln(5, C.pink)}/><path d="M-70 20 Q-80 70 -50 100 M70 20 Q80 70 50 100" ${ln(8, C.pink)}/>
    ${[[-40, -60], [-20, -76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" ${o(C.pink, 3)}/>`).join("")}
    <g transform="translate(90 -40) rotate(30)"><path d="M0 60 Q-20 0 0 -60 Q20 0 0 60 Z" ${o(C.white)}/><path d="M0 60 L0 90" ${ln(4)}/></g>`,
  moustache: (o, ln, C) => `<path d="M0 -10 Q-30 -40 -70 -20 Q-100 -10 -110 -40 Q-110 0 -70 10 Q-30 14 0 0 Q30 14 70 10 Q110 0 110 -40 Q100 -10 70 -20 Q30 -40 0 -10 Z" ${o(C.dark)}/>
    <g transform="translate(-40 50)"><circle r="30" ${o(C.sky)}/><path d="M22 22 L60 60" ${ln(12)}/></g>
    <g transform="translate(60 60)"><path d="M-30 -20 L30 -20 L24 20 Q0 30 -24 20 Z" ${o(C.white)}/><path d="M30 -10 Q50 -6 28 10" ${ln(4)}/><ellipse cy="30" rx="44" ry="8" ${o(C.white, 3)}/></g>`,
  eye: (o, ln, C) => `<rect x="-120" y="-90" width="240" height="160" rx="16" ${o(C.dark)}/><rect x="-104" y="-76" width="208" height="132" rx="6" ${o(C.grey, 3)}/>
    <path d="M-80 -10 Q0 -80 80 -10 Q0 60 -80 -10 Z" ${o(C.white)}/><circle cy="-10" r="30" ${o(C.blue)}/><circle cy="-10" r="12" fill="#000"/><circle cx="8" cy="-18" r="4" fill="${C.white}"/>
    <path d="M-40 70 L-50 100 M40 70 L50 100 M-60 100 L60 100" ${ln(6)}/>`,
  easel: (o, ln, C) => `<path d="M-60 100 L-10 -110 M60 100 L10 -110 M0 -110 L0 100" ${ln(8, C.brown)}/><rect x="-70" y="10" width="140" height="10" ${o(C.brown, 4)}/>
    <rect x="-60" y="-90" width="120" height="100" ${o(C.gold)}/><rect x="-48" y="-78" width="96" height="76" ${o(C.green, 3)}/><path d="M-48 -30 Q-20 -50 0 -30 Q20 -50 48 -40 L48 -2 L-48 -2 Z" ${o(C.blue, 3)}/>${T(0, -26, 30, C.white, "?")}
    <g transform="translate(-100 60)"><path d="M0 -20 Q30 -22 32 0 Q34 18 14 16 Q4 16 6 26 Q6 36 -6 34 Q-30 30 -28 4 Q-26 -18 0 -20 Z" ${o(C.cream, 3)}/><circle cx="-12" cy="0" r="4" fill="${C.red}"/><circle cx="4" cy="-6" r="4" fill="${C.blue}"/></g>`,
  swirlsky: (o, ln, C) => `<circle r="110" fill="${C.blue}" stroke="none"/><path d="M-100 -30 Q-60 -70 -20 -40 Q20 -10 60 -40 Q90 -60 110 -30 M-110 10 Q-70 -20 -30 10 Q10 40 50 10" ${ln(6, C.sky)}/>
    <path d="M-60 -60 a20 20 0 1 1 20 20 a10 10 0 1 0 -10 -10" ${ln(4, C.yellow)}/><circle cx="70" cy="-70" r="18" ${o(C.yellow, 4)}/>${[[0, -80], [-90, -10], [40, 0]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" ${o(C.yellow, 3)}/>`).join("")}
    <path d="M-60 100 Q-80 20 -60 -50 Q-40 20 -50 100 Z" ${o(C.dark)}/><path d="M-110 70 Q0 50 110 70 L110 100 L-110 100 Z" ${o(C.dark)}/>`,
  cubes: (o, ln, C) => `<path d="M-60 -100 L40 -90 L60 0 L20 100 L-70 80 L-90 -10 Z" ${o(C.orange)}/><path d="M-60 -100 L-10 -20 L60 0 M-10 -20 L-70 80 M-10 -20 L20 100 M-90 -10 L-10 -20" ${ln(4)}/>
    <path d="M-40 -60 L-20 -40 L-40 -30 Z" ${o(C.white, 3)}/><circle cx="20" cy="-40" r="12" ${o(C.white, 3)}/><circle cx="20" cy="-40" r="5" fill="#000"/><path d="M-30 30 L0 40 L-20 50" ${o(C.red, 3)}/>
    <path d="M-60 -20 L-30 -50 L-20 0 Z" fill="${C.blue}" opacity=".7"/><path d="M10 20 L50 0 L30 60 Z" fill="${C.yellow}" opacity=".8"/>`,
  banknote: (o, ln, C) => `<g transform="rotate(-6)"><rect x="-110" y="-60" width="220" height="120" rx="8" ${o(C.cream)}/><rect x="-96" y="-46" width="192" height="92" rx="4" fill="none" stroke="${C.green}" stroke-width="3"/>
    <path d="M-80 30 L-40 -24 L0 30 Z" ${o(C.sky, 3)}/><path d="M-50 -10 L-40 -24 L-30 -10 Z" ${o(C.white, 2)}/><circle cx="50" cy="0" r="30" ${o(C.green, 4)}/>${T(50, 12, 32, C.white, "?")}</g>`,
  moneybag: (o, ln, C) => `<path d="M-20 -70 Q-40 -100 -20 -110 L20 -110 Q40 -100 20 -70 Z" ${o(C.brown)}/><path d="M-20 -70 Q-100 -10 -80 60 Q-60 100 0 100 Q60 100 80 60 Q100 -10 20 -70 Z" ${o(C.brown)}/><path d="M-26 -70 L26 -70" ${ln(8, C.gold)}/>
    ${T(0, 40, 70, C.gold, "$")}<path d="M-110 70 l20 0 M100 -20 l20 -6" ${ln(4, C.yellow)}/>`,
  sqrt: (o, ln, C) => `<rect x="-120" y="-80" width="240" height="160" rx="6" ${o(C.green)}/><rect x="-120" y="-80" width="240" height="160" rx="6" fill="none" stroke="${C.brown}" stroke-width="8"/>
    <path d="M-90 10 L-70 0 L-50 50 L-20 -40 L90 -40" ${ln(6, C.white)}/>${T(30, 20, 50, C.white, "144")}<path d="M60 60 L90 60" ${ln(4, C.white)}/>`,
  /* ---------- batch 5: general knowledge (new) ---------- */
  percent: (o, ln, C) => `<circle cx="-30" r="80" ${o(C.cream)}/><path d="M-30 0 L-30 -80 A80 80 0 0 1 46 -24 Z" ${o(C.orange)}/>${T(80, 60, 70, C.white, "%")}`,
  primetiles: (o, ln, C) => `${[["3", -90, -40], ["5", -30, -40], ["7", 30, -40], ["11", 90, -40], ["?", -30, 40], ["13", 30, 40]].map(([t, x, y], i) => `<rect x="${x - 26}" y="${y - 30}" width="52" height="60" rx="8" ${o(t === "?" ? C.yellow : [C.sky, C.pink, C.teal, C.orange, C.purple][i % 5], 4)}/>${T(x, y + 14, t.length > 1 ? 28 : 36, C.dark, t)}`).join("")}`,
  traffic: (o, ln, C) => `<path d="M-130 100 L-40 -10 L40 -10 L130 100 Z" ${o(C.grey)}/><path d="M0 -6 L0 14 M0 34 L0 60 M0 80 L0 100" ${ln(6, C.white)}/>
    <g transform="translate(90 -40)"><path d="M0 60 L0 140" ${ln(8)}/><rect x="-20" y="-60" width="40" height="120" rx="10" ${o(C.dark)}/><circle cy="-34" r="12" fill="${C.red}"/><circle cy="0" r="12" fill="${C.yellow}" opacity=".4"/><circle cy="34" r="12" fill="${C.green}" opacity=".4"/></g>
    <g transform="translate(-90 -60)"><path d="M0 0 L0 100" ${ln(6)}/><rect x="-26" y="-50" width="52" height="52" rx="4" ${o(C.white, 4)}/>${T(0, -14, 34, C.dark, "?")}</g>`,
  soup: (o, ln, C) => `<path d="M-110 -10 L110 -10 Q100 80 0 86 Q-100 80 -110 -10 Z" ${o(C.red)}/><ellipse cy="-10" rx="110" ry="24" ${o(C.orange)}/>
    ${[["A", -70, -14], ["B", -30, -6], ["C", 10, -16], ["X", 50, -8], ["Q", 84, -14], ["R", -50, 2], ["Z", 30, 4]].map(([t, x, y]) => `<text x="${x}" y="${y}" font-family="Georgia,serif" font-weight="700" font-size="20" fill="${C.cream}" stroke="${C.dark}" stroke-width="1" text-anchor="middle">${t}</text>`).join("")}
    <g transform="translate(90 -60) rotate(30)"><ellipse rx="14" ry="20" ${o(C.grey, 4)}/><rect x="-4" y="16" width="8" height="70" ${o(C.grey, 3)}/></g><path d="M-30 -50 q-10 -20 0 -40 M0 -50 q-10 -20 0 -40" ${ln(4, C.white)}/>`,
  typewriter: (o, ln, C) => `<rect x="-60" y="-110" width="120" height="70" ${o(C.white)}/><path d="M-44 -90 L30 -90 M-44 -74 L10 -74" ${ln(3, C.grey)}/>
    <rect x="-110" y="-50" width="220" height="24" rx="12" ${o(C.dark)}/><path d="M-120 -20 L120 -20 L130 90 L-130 90 Z" ${o(C.teal)}/>
    ${[0, 1, 2].map((r) => Array.from({ length: 8 - r }, (_, i) => `<circle cx="${-84 + r * 12 + i * 24}" cy="${10 + r * 26}" r="9" ${o(C.cream, 3)}/>`).join("")).join("")}<rect x="-50" y="76" width="100" height="10" rx="4" ${o(C.cream, 3)}/>`,
  hummus: (o, ln, C) => `<path d="M-100 0 L100 0 Q90 70 0 76 Q-90 70 -100 0 Z" ${o(C.blue)}/><ellipse cy="0" rx="100" ry="24" ${o(C.cream)}/><path d="M-60 0 Q-30 -16 0 0 Q30 16 60 0" ${ln(4, C.yellow)}/><circle cx="-20" cy="-4" r="5" fill="${C.red}"/><circle cx="20" cy="4" r="5" fill="${C.green}"/>
    <path d="M30 -30 Q60 -110 120 -90 Q100 -50 60 -20 Z" ${o(C.yellow)}/><path d="M-30 -30 Q-80 -90 -120 -70 Q-100 -40 -60 -16 Z" ${o(C.yellow)}/>`,
  cocktail: (o, ln, C) => `<path d="M-50 -90 L50 -90 L40 90 L-40 90 Z" ${o(C.white)}/><path d="M-46 -40 L46 -40 L40 90 L-40 90 Z" ${o(C.sky, 4)}/>
    ${[[-20, 0], [10, 30], [-10, 60], [20, -20]].map(([x, y]) => `<rect x="${x - 10}" y="${y - 10}" width="20" height="20" rx="3" ${o(C.white, 2)}/>`).join("")}${leaf(o, C, -30, 20, -40, 1.4)}${leaf(o, C, 0, -30, 10, 1.4)}
    <path d="M20 -90 L50 -130" ${ln(8, C.red)}/><g transform="translate(-60 -86)"><circle r="26" ${o(C.green)}/><circle r="18" ${o(C.yellow, 3)}/>${[0, 60, 120].map((a) => `<path d="M0 -18 L0 18" transform="rotate(${a})" ${ln(2, C.green)}/>`).join("")}</g>`,
  sushi: (o, ln, C) => `<ellipse cy="60" rx="120" ry="24" ${o(C.dark)}/>${[-60, 0, 60].map((x, i) => `<g transform="translate(${x} 30)"><ellipse cy="10" rx="26" ry="10" ${o(C.dark, 4)}/><rect x="-26" y="-20" width="52" height="30" ${o(C.dark, 4)}/><ellipse cy="-20" rx="26" ry="10" ${o(C.white, 4)}/><ellipse cy="-20" rx="12" ry="5" fill="${[C.orange, C.pink, C.green][i]}"/></g>`).join("")}
    <path d="M-60 -100 L90 -40 M-50 -120 L100 -60" ${ln(8, C.brown)}/>`,
  misosoup: (o, ln, C) => `<path d="M-100 -10 L100 -10 Q96 70 0 80 Q-96 70 -100 -10 Z" ${o(C.red)}/><ellipse cy="-10" rx="100" ry="22" ${o(C.yellow)}/>
    ${[[-50, -12], [-14, -6], [24, -14], [56, -8]].map(([x, y]) => `<rect x="${x - 8}" y="${y - 6}" width="16" height="12" ${o(C.white, 2)}/>`).join("")}${leaf(o, C, -30, -20, 10, .8)}${leaf(o, C, 30, -2, 160, .8)}
    <path d="M-20 -40 q-10 -20 0 -40 M14 -40 q-10 -20 0 -40" ${ln(4, C.white)}/><g transform="translate(96 -40) rotate(40)"><ellipse rx="14" ry="22" ${o(C.white, 4)}/><rect x="-5" y="18" width="10" height="50" ${o(C.white, 3)}/></g>`,
  paella: (o, ln, C) => `<path d="M-130 0 L-110 0 M110 0 L130 0" ${ln(12)}/><ellipse rx="110" ry="60" ${o(C.dark)}/><ellipse rx="96" ry="50" ${o(C.yellow)}/>
    ${[[-50, -10], [10, -20], [50, 10], [-20, 20]].map(([x, y]) => `<path d="M${x - 14} ${y} Q${x} ${y - 20} ${x + 14} ${y} Q${x} ${y - 6} ${x - 14} ${y} Z" ${o(C.orange, 3)}/>`).join("")}${[[-70, 20], [30, 26], [70, -20], [-20, -30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${C.green}"/>`).join("")}
    <path d="M70 30 L96 30 Q96 6 70 30 Z" ${o(C.yellow, 3)}/>`,
  thistle: (o, ln, C) => `<path d="M0 100 L0 -10" ${ln(8, C.green)}/><path d="M0 60 Q-50 40 -70 70 Q-40 60 0 70 M0 30 Q50 10 70 40 Q40 30 0 40" ${o(C.green, 4)}/>
    <path d="M-30 -10 Q-34 -40 0 -44 Q34 -40 30 -10 Q0 4 -30 -10 Z" ${o(C.green)}/>${[-20, -8, 8, 20].map((x) => `<path d="M${x} -24 l-4 6 M${x} -24 l4 6" ${ln(2, C.white)}/>`).join("")}
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${-32 + i * 8} -42 L${-48 + i * 12} -96" ${ln(8, C.purple)}/>`).join("")}`,
  boardgame: (o, ln, C) => `<path d="M-120 100 L-120 -40 L-40 -40 L-40 20 L120 20 L120 100 Z" ${o(C.cream)}/>${[-100, -80, -60].map((x, i) => `<rect x="-120" y="${-40 + i * 20}" width="30" height="20" ${o([C.red, C.yellow, C.green][i], 2)}/>`).join("")}${[-20, 20, 60, 100].map((x, i) => `<rect x="${x - 20}" y="20" width="20" height="30" ${o([C.blue, C.pink, C.orange, C.purple][i], 2)}/>`).join("")}
    <g transform="translate(40 -50)"><path d="M-20 0 L0 -20 L20 0 L20 20 L-20 20 Z" ${o(C.green, 4)}/><path d="M30 10 L50 -10 L70 10 L70 30 L30 30 Z" ${o(C.red, 4)}/></g>
    <g transform="translate(-10 70) rotate(15)"><rect x="-16" y="-16" width="32" height="32" rx="6" ${o(C.white, 4)}/><circle r="4" fill="#000"/><circle cx="-8" cy="-8" r="4" fill="#000"/><circle cx="8" cy="8" r="4" fill="#000"/></g>`,
  puzzlecube: (o, ln, C) => { const face = (pts, cols) => cols.map((c, i) => { const r = Math.floor(i / 3), q = i % 3; const P = (u, v) => { const [[ax, ay], [bx, by], [dx, dy]] = pts; return `${(ax + (bx - ax) * u + (dx - ax) * v).toFixed(1)} ${(ay + (by - ay) * u + (dy - ay) * v).toFixed(1)}`; };
      return `<path d="M${P(q / 3, r / 3)} L${P((q + 1) / 3, r / 3)} L${P((q + 1) / 3, (r + 1) / 3)} L${P(q / 3, (r + 1) / 3)} Z" ${o(c, 4)}/>`; }).join("");
    return face([[-80, -40], [0, 0], [-80, 60]], [C.red, C.red, C.blue, C.green, C.red, C.yellow, C.red, C.white, C.red]) + face([[0, 0], [80, -40], [0, 100]], [C.blue, C.blue, C.green, C.blue, C.yellow, C.blue, C.white, C.blue, C.orange]) + face([[-80, -40], [0, -80], [0, 0]], [C.yellow, C.yellow, C.white, C.orange, C.yellow, C.yellow, C.yellow, C.green, C.yellow]); },
  gamepad: (o, ln, C) => `<path d="M-90 -40 Q-130 -40 -120 30 Q-110 90 -70 80 Q-50 70 -40 40 L40 40 Q50 70 70 80 Q110 90 120 30 Q130 -40 90 -40 Z" ${o(C.dark)}/>
    <path d="M-80 -6 L-50 -6 M-65 -21 L-65 9" ${ln(10, C.grey)}/>${[[60, -20, C.green], [80, 0, C.red], [60, 20, C.blue], [40, 0, C.yellow]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="9" ${o(c, 3)}/>`).join("")}
    <circle cx="-26" cy="30" r="14" ${o(C.grey, 4)}/><circle cx="26" cy="30" r="14" ${o(C.grey, 4)}/>`,
  chip: (o, ln, C) => `${[-60, -30, 0, 30, 60].map((p) => `<path d="M${p} -70 L${p} -100 M${p} 70 L${p} 100 M-70 ${p} L-100 ${p} M70 ${p} L100 ${p}" ${ln(8, C.gold)}/>`).join("")}
    <rect x="-74" y="-74" width="148" height="148" rx="10" ${o(C.dark)}/><rect x="-40" y="-40" width="80" height="80" rx="6" ${o(C.grey, 4)}/><path d="M-30 -10 L30 -10 M-30 10 L30 10 M-10 -30 L-10 30 M10 -30 L10 30" ${ln(2, C.dark)}/>`,
  bricks2: (o, ln, C) => { const b = (x, y, w, c) => `<rect x="${x}" y="${y}" width="${w * 30}" height="36" rx="3" ${o(c, 4)}/>${Array.from({ length: w }, (_, i) => `<rect x="${x + 6 + i * 30}" y="${y - 10}" width="18" height="10" rx="2" ${o(c, 3)}/>`).join("")}`;
    return b(-90, 50, 4, C.red) + b(30, 50, 2, C.blue) + b(-60, 4, 3, C.yellow) + b(30, 4, 2, C.green) + b(-30, -42, 2, C.blue) + b(-10, -88, 1, C.red); },
  tiles: (o, ln, C) => `${[["L", -90, -40, -8], ["I", -36, -50, 6], ["S", 18, -40, -4], ["T", 72, -50, 8], ["E", -50, 40, 10], ["N", 20, 46, -10]].map(([t, x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-26" y="-26" width="52" height="52" rx="6" ${o(C.cream, 4)}/>${T(0, 14, 36, C.dark, t)}</g>`).join("")}
    <path d="M90 30 Q110 60 90 90 M84 84 L90 90 L98 82" ${ln(4, C.white)}/>`,
  murmur: (o, ln, C) => `<circle cy="80" r="60" ${o(C.orange)}/><path d="M-130 90 L130 90" ${ln(5)}/>
    ${Array.from({ length: 34 }, (_, i) => { const t = i / 34 * Math.PI * 2, r = 30 + 50 * ((i * 7) % 5) / 5; const x = Math.cos(t) * r * 1.6, y = -40 + Math.sin(t) * r * .6; return `<path d="M${(x-9).toFixed(1)} ${(y-5).toFixed(1)} Q${(x-3).toFixed(1)} ${(y-3).toFixed(1)} ${x.toFixed(1)} ${(y+2).toFixed(1)} Q${(x+3).toFixed(1)} ${(y-3).toFixed(1)} ${(x+9).toFixed(1)} ${(y-5).toFixed(1)}" ${ln(4, C.grey)}/>`; }).join("")}`,
  tricorn: (o, ln, C) => `<path d="M-110 10 Q-60 -40 0 -60 Q60 -40 110 10 Q60 0 0 30 Q-60 0 -110 10 Z" ${o(C.dark)}/><path d="M-110 10 Q-60 0 0 30 Q60 0 110 10" ${ln(5, C.gold)}/><circle cx="40" cy="-10" r="10" ${o(C.white, 3)}/>
    <g transform="translate(60 50) rotate(-20)"><path d="M0 50 Q-20 0 0 -60 Q20 0 0 50 Z" ${o(C.white)}/><path d="M0 50 L0 76" ${ln(4)}/></g>
    <rect x="-100" y="50" width="100" height="56" rx="3" ${o(C.cream, 4)}/><path d="M-90 66 L-20 66 M-90 80 L-30 80 M-90 94 L-40 94" ${ln(3, C.grey)}/>`,
  oldcar: (o, ln, C) => `<path d="M-120 30 L-110 -10 L-60 -16 L-40 -40 L50 -40 L60 -10 L120 0 L120 30 Z" ${o(C.dark)}/><path d="M-40 -40 L-30 -70 M50 -40 L40 -70 M-30 -70 L40 -70" ${ln(4)}/>
    <circle cx="-70" cy="36" r="24" ${o(C.grey)}/><circle cx="70" cy="36" r="24" ${o(C.grey)}/>${[-70, 70].map((x) => [0, 45, 90, 135].map((a) => `<path d="M0 -20 L0 20" transform="translate(${x} 36) rotate(${a})" ${ln(2)}/>`).join("")).join("")}
    <circle cx="116" cy="10" r="8" ${o(C.yellow, 3)}/><path d="M-60 -16 L-60 -50 M-60 -50 L-36 -44 L-60 -38" ${o(C.red, 3)}/><path d="M-130 70 L130 70" ${ln(4)}/>`,
  radio: (o, ln, C) => `<path d="M-90 100 L-90 -20 Q-90 -110 0 -110 Q90 -110 90 -20 L90 100 Z" ${o(C.brown)}/><path d="M-66 30 L-66 -20 Q-66 -86 0 -86 Q66 -86 66 -20 L66 30 Z" ${o(C.cream, 4)}/>
    ${[-40, -20, 0, 20, 40].map((x) => `<path d="M${x} -70 L${x} 26" ${ln(3, C.brown)}/>`).join("")}<circle cx="-36" cy="64" r="14" ${o(C.gold, 4)}/><circle cx="36" cy="64" r="14" ${o(C.gold, 4)}/><rect x="-14" y="54" width="28" height="20" rx="3" ${o(C.yellow, 3)}/>
    <path d="M100 -60 q16 16 0 32 M112 -72 q28 28 0 56" ${ln(4, C.white)}/>`,
  pyramids: (o, ln, C) => `<circle cx="80" cy="-80" r="22" ${o(C.yellow)}/><path d="M-130 80 Q0 64 130 80 L130 100 L-130 100 Z" ${o(C.yellow)}/>
    <path d="M-120 80 L-40 -60 L40 80 Z" ${o(C.yellow)}/><path d="M-40 -60 L-10 80" ${ln(3, C.brown)}/><path d="M10 80 L70 -20 L130 80 Z" ${o(C.yellow)}/><path d="M70 -20 L90 80" ${ln(3, C.brown)}/>
    <path d="M-140 80 L-110 40 L-80 80 Z" ${o(C.yellow, 4)}/>`,
  laurelcrown: (o, ln, C) => `<path d="M-80 60 Q-110 -10 -60 -70" ${ln(5, C.brown)}/><path d="M80 60 Q110 -10 60 -70" ${ln(5, C.brown)}/>
    ${[[-82, 40, 200], [-96, 10, 190], [-92, -24, 170], [-76, -52, 150]].map(([x, y, r]) => leaf(o, C, x, y, r, 1.4) + leaf(o, C, x + 6, y, r - 60, 1.2)).join("")}
    ${[[82, 40, -20], [96, 10, -10], [92, -24, 10], [76, -52, 30]].map(([x, y, r]) => leaf(o, C, x, y, r, 1.4) + leaf(o, C, x - 6, y, r + 60, 1.2)).join("")}
    <circle cy="0" r="40" ${o(C.gold)}/><circle cy="0" r="32" fill="none" stroke="${C.cream}" stroke-width="2"/><path d="M-10 26 Q-24 20 -22 6 Q-28 0 -20 -6 Q-24 -20 -10 -26 Q6 -30 14 -18 Q22 -4 16 10 Q18 24 6 28 Z" ${o(C.yellow, 3)}/>
    <path d="M-30 80 L30 80" ${ln(8, C.red)}/>`,
  skylinepin: (o, ln, C) => `<path d="M-130 90 L-130 20 L-100 20 L-100 -20 L-70 -20 L-70 40 L-40 40 L-40 -50 L-10 -50 L-10 30 L20 30 L20 -10 L50 -10 L50 50 L80 50 L80 0 L110 0 L110 90 Z" ${o(C.grey)}/>
    ${[[-90, 0], [-30, -30], [-30, 0], [30, 10], [90, 20]].map(([x, y]) => `<rect x="${x - 4}" y="${y}" width="8" height="10" fill="${C.yellow}"/>`).join("")}
    <g transform="translate(40 -60)"><path d="M0 60 Q-36 10 -36 -14 A36 36 0 1 1 36 -14 Q36 10 0 60 Z" ${o(C.red)}/><circle cy="-14" r="14" ${o(C.white, 4)}/></g>`,
  fleur: (o, ln, C) => `<path d="M-90 -110 L-90 100" ${ln(6, C.brown)}/><path d="M-90 -100 L60 -90 Q30 -50 60 -10 L-90 -20 Z" ${o(C.white)}/>
    <g transform="translate(-14 -56) scale(.8)"><path d="M0 -40 Q-16 -20 0 20 Q16 -20 0 -40 Z M0 10 Q-30 -10 -36 10 Q-30 30 0 20 M0 10 Q30 -10 36 10 Q30 30 0 20 M-20 24 L20 24" ${o(C.gold, 4)}/></g>
    <g transform="translate(60 20) rotate(15)"><rect x="-6" y="-90" width="12" height="130" ${o(C.grey)}/><rect x="-26" y="40" width="52" height="12" rx="4" ${o(C.gold, 4)}/><rect x="-6" y="52" width="12" height="30" ${o(C.brown, 4)}/></g>`,
  tudorrose: (o, ln, C) => `${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-50" r="40" transform="rotate(${a})" ${o(C.red)}/>`).join("")}${[36, 108, 180, 252, 324].map((a) => `<path d="M0 -96 L10 -76 L-10 -76 Z" transform="rotate(${a})" ${o(C.green, 3)}/>`).join("")}
    ${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-26" r="24" transform="rotate(${a})" ${o(C.white, 4)}/>`).join("")}<circle r="18" ${o(C.yellow, 4)}/>${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="0" cy="-8" r="3" transform="rotate(${a})" fill="${C.green}"/>`).join("")}`,
  tudorcrown: (o, ln, C) => `<path d="M-60 20 L-70 -50 L-36 -20 L0 -70 L36 -20 L70 -50 L60 20 Z" ${o(C.gold)}/><rect x="-66" y="16" width="132" height="22" rx="4" ${o(C.gold)}/>${[-40, 0, 40].map((x) => `<circle cx="${x}" cy="27" r="6" ${o(C.red, 3)}/>`).join("")}
    <path d="M-70 -50 L-70 -64 M0 -70 L0 -96 M-10 -84 L10 -84 M70 -50 L70 -64" ${ln(5)}/>
    <g transform="translate(0 76)"><path fill-rule="evenodd" d="${ring(-18, 0, 20)} ${ring(-18, 0, 14)}" ${o(C.gold, 3)}/><path fill-rule="evenodd" d="${ring(18, 0, 20)} ${ring(18, 0, 14)}" ${o(C.gold, 3)}/></g>`,
  redstar: (o, ln, C) => `<path d="${star(0, -10, 90)}" ${o(C.red)}/><path d="${star(0, -10, 60)}" fill="none" stroke="${C.gold}" stroke-width="4"/>
    <path d="M-120 90 L120 90" ${ln(5)}/><path d="M-100 90 L-90 60 L-40 60 L-30 90" ${o(C.grey, 4)}/><path d="M-70 60 L-70 50 L-20 50" ${ln(6)}/>`,
  yurt: (o, ln, C) => `<path d="M-90 80 L-90 10 Q0 -70 90 10 L90 80 Z" ${o(C.white)}/><path d="M-90 10 Q0 -70 90 10" ${ln(8, C.red)}/><path d="M-90 30 L90 30" ${ln(5, C.red)}/><path d="M-20 80 L-20 40 L20 40 L20 80 Z" ${o(C.orange)}/>
    <path d="M-130 80 L130 80" ${ln(5, C.green)}/><path d="M0 -50 L0 -70" ${ln(5)}/>
    <g transform="translate(100 40)"><ellipse rx="26" ry="14" ${o(C.brown, 4)}/><path d="M20 -6 L30 -30 L40 -26 L30 -2" ${o(C.brown, 3)}/><path d="M-16 10 L-16 36 M-4 12 L-4 36 M8 12 L8 36 M18 10 L18 36" ${ln(4)}/></g>`,
  finches: (o, ln, C) => `${[[-60, -20, C.brown, 1], [40, 30, C.orange, -1]].map(([x, y, c, f]) => `<g transform="translate(${x} ${y}) scale(${f} 1)"><ellipse rx="40" ry="28" ${o(c)}/><circle cx="30" cy="-26" r="20" ${o(c)}/><path d="M48 -30 L66 -22 L48 -16 Z" ${o(C.grey, 3)}/><circle cx="36" cy="-30" r="3" fill="#000"/><path d="M-36 0 L-66 10 L-40 16 Z" ${o(c, 4)}/><path d="M-10 26 L-14 44 M10 26 L10 44" ${ln(4)}/></g>`).join("")}
    <path d="M-130 30 L-10 30 M-20 78 L130 78" ${ln(8, C.brown)}/>${T(80, -60, 46, C.white, "?")}`,
  tallship: (o, ln, C) => `<path d="M-130 70 Q-110 58 -90 70 T-50 70 T-10 70 T30 70 T70 70 T110 70 T150 70 L150 100 L-130 100 Z" ${o(C.blue)}/>
    <path d="M-110 30 L100 30 L80 66 L-90 66 Z" ${o(C.brown)}/><path d="M-80 30 L-80 -100 M0 30 L0 -120 M70 30 L70 -80" ${ln(5)}/>
    ${[[-80, -90, 50], [0, -110, 60], [70, -70, 40]].map(([x, y, w]) => `<path d="M${x - w / 2} ${y} Q${x} ${y + 8} ${x + w / 2} ${y} L${x + w / 2 - 4} ${y + 40} Q${x} ${y + 46} ${x - w / 2 + 4} ${y + 40} Z" ${o(C.cream, 4)}/><path d="M${x - w / 2 + 2} ${y + 54} Q${x} ${y + 62} ${x + w / 2 - 2} ${y + 54} L${x + w / 2 - 6} ${y + 90} Q${x} ${y + 96} ${x - w / 2 + 6} ${y + 90} Z" ${o(C.cream, 4)}/>`).join("")}
    <path d="M0 -120 L20 -114 L0 -108" ${o(C.red, 3)}/>`,
  bigben: (o, ln, C) => `<rect x="-30" y="-50" width="60" height="150" ${o(C.yellow)}/><path d="M-36 -50 L36 -50 L30 -80 L-30 -80 Z" ${o(C.yellow)}/><path d="M-30 -80 L0 -130 L30 -80 Z" ${o(C.dark)}/>
    <circle cy="-20" r="22" ${o(C.white)}/><path d="M0 -20 L0 -34 M0 -20 L10 -14" ${ln(3)}/>${[20, 50, 80].map((y) => `<path d="M-18 ${y} L-18 ${y + 20} M0 ${y} L0 ${y + 20} M18 ${y} L18 ${y + 20}" ${ln(3, C.brown)}/>`).join("")}
    <path d="M-130 100 L130 100" ${ln(4)}/><path d="M-110 100 L-110 50 L-70 50 L-70 100 M70 100 L70 40 L110 40 L110 100" ${o(C.grey, 4)}/>`,
  flagpole: (o, ln, C) => `<path d="M-120 90 Q0 40 120 90 Z" ${o(C.green)}/><path d="M-80 60 L80 60 L80 90 L-80 90 Z" ${o(C.cream, 4)}/>
    <path d="M-40 60 L0 -110 L40 60" ${ln(8, C.grey)}/><path d="M0 -110 L0 -130" ${ln(4)}/><path d="M0 -130 L50 -124 L50 -100 L0 -106 Z" ${o(C.blue, 3)}/><path d="${star(20, -114, 5)}" fill="${C.white}"/>`,
  barbed: (o, ln, C) => `${[[-120, 30], [-60, 30], [0, 30], [60, 30], [-90, 70], [-30, 70], [30, 70], [90, 70]].map(([x, y]) => `<rect x="${x}" y="${y}" width="58" height="38" ${o(C.grey, 3)}/>`).join("")}
    <path d="M-120 30 L-120 -60 M120 30 L120 -60" ${ln(6, C.brown)}/>${[-50, -20, 10].map((y) => `<path d="M-120 ${y} Q-60 ${y + 10} 0 ${y} Q60 ${y - 10} 120 ${y}" ${ln(3)}/>${[-90, -50, -10, 30, 70].map((x) => `<path d="M${x - 6} ${y - 6} L${x + 6} ${y + 6} M${x + 6} ${y - 6} L${x - 6} ${y + 6}" ${ln(3)}/>`).join("")}`).join("")}`,
  laketemple: (o, ln, C) => `<ellipse cy="60" rx="130" ry="40" ${o(C.blue)}/><ellipse cy="50" rx="80" ry="22" ${o(C.green)}/>
    <path d="M-50 50 L-36 -10 L36 -10 L50 50 Z" ${o(C.grey)}/>${[0, 12, 24, 36].map((y) => `<path d="M${-44 + y * .2} ${40 - y} L${44 - y * .2} ${40 - y}" ${ln(2)}/>`).join("")}<path d="M-6 50 L-6 -10 M6 50 L6 -10" ${ln(3, C.cream)}/>
    <rect x="-26" y="-34" width="22" height="24" ${o(C.red, 3)}/><rect x="4" y="-34" width="22" height="24" ${o(C.blue, 3)}/>
    <path d="M-100 70 Q-70 60 -40 70 M40 70 Q70 60 100 70" ${ln(3, C.white)}/><path d="M80 -80 a18 18 0 1 0 0.1 0" ${o(C.yellow, 4)}/>`,
  cobra: (o, ln, C) => `<path d="M0 100 Q-60 90 -50 60 Q-40 30 0 30 Q40 30 30 0 Q20 -30 0 -40" ${ln(28)}/><path d="M0 100 Q-60 90 -50 60 Q-40 30 0 30 Q40 30 30 0 Q20 -30 0 -40" fill="none" stroke="${C.green}" stroke-width="20" stroke-linecap="round"/>
    <path d="M0 -30 Q-46 -50 -30 -96 Q0 -116 30 -96 Q46 -50 0 -30 Z" ${o(C.green)}/><path d="M-10 -60 L10 -60 L0 -40 Z" ${o(C.gold, 3)}/><circle cx="-10" cy="-86" r="4" fill="#000"/><circle cx="10" cy="-86" r="4" fill="#000"/><path d="M0 -100 L0 -110 L-6 -118 M0 -110 L6 -118" ${ln(3, C.red)}/>
    <path d="M60 -40 L90 -90 L120 -40 Z" ${o(C.yellow, 4)}/>`,
  quillscroll: (o, ln, C) => `<rect x="-90" y="-80" width="160" height="170" ${o(C.cream)}/><rect x="-100" y="-96" width="180" height="22" rx="11" ${o(C.cream)}/><rect x="-100" y="84" width="180" height="22" rx="11" ${o(C.cream)}/>
    <path d="M-70 -50 Q-50 -66 -30 -50 Q-10 -34 10 -50" ${ln(5)}/>${[-20, 0, 20, 40, 60].map((y, i) => `<path d="M-70 ${y} L${i % 2 ? 20 : 40} ${y}" ${ln(3, C.grey)}/>`).join("")}
    <g transform="translate(90 -30) rotate(25)"><path d="M0 80 Q-24 0 0 -80 Q24 0 0 80 Z" ${o(C.white)}/><path d="M0 80 L0 110" ${ln(4)}/></g>`,
  podium: (o, ln, C) => `${Array.from({ length: 8 }, (_, i) => `<circle cx="${-112 + i * 32}" cy="${80 + (i % 2) * 8}" r="14" ${o(C.grey, 3)}/>`).join("")}
    <path d="M-40 60 L40 60 L30 -10 L-30 -10 Z" ${o(C.brown)}/><rect x="-44" y="-20" width="88" height="14" rx="4" ${o(C.brown, 4)}/>
    ${[-14, 14].map((x) => `<path d="M${x} -20 L${x * 2} -60" ${ln(4)}/><rect x="${x * 2 - 8}" y="-80" width="16" height="22" rx="8" ${o(C.dark, 3)}/>`).join("")}
    <path d="M-70 -80 q-14 -14 0 -28 M70 -80 q14 -14 0 -28 M-90 -90 q-24 -24 0 -48 M90 -90 q24 -24 0 -48" ${ln(4, C.white)}/>`,
  circumnav: (o, ln, C) => `<circle r="76" ${o(C.blue)}/><path d="M-40 -40 Q-10 -60 20 -40 Q30 -10 0 10 Q-30 10 -40 -40 Z M20 30 Q50 20 60 40 Q40 60 20 50 Z" ${o(C.green, 4)}/>
    <ellipse rx="110" ry="40" transform="rotate(-15)" fill="none" stroke="${C.white}" stroke-width="4" stroke-dasharray="10 8"/><path d="M96 -40 L112 -30 L96 -18" ${ln(5, C.white)}/>
    <g transform="translate(-100 30) scale(.4)"><path d="M-60 0 L60 0 L40 30 L-40 30 Z" ${o(C.brown)}/><path d="M0 0 L0 -80" ${ln(6)}/><path d="M-40 -70 L40 -70 L36 -10 L-36 -10 Z" ${o(C.cream)}/></g>`,
  caravel: (o, ln, C) => `<path d="M-130 70 Q-110 58 -90 70 T-50 70 T-10 70 T30 70 T70 70 T110 70 T150 70 L150 100 L-130 100 Z" ${o(C.blue)}/>
    <path d="M-100 30 L80 30 Q90 50 70 66 L-80 66 Q-110 50 -100 30 Z" ${o(C.brown)}/><path d="M-40 30 L-40 -100 M40 30 L40 -80" ${ln(5)}/>
    <path d="M-80 -90 L0 -90 L-6 10 L-74 10 Z" ${o(C.white)}/><path d="M-50 -60 L-30 -60 M-40 -70 L-40 -40" ${ln(8, C.red)}/><path d="M40 -76 L100 0 L40 0 Z" ${o(C.white)}/>
    ${[[100, -80, C.orange], [116, -60, C.red], [86, -60, C.yellow]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="10" ${o(c, 3)}/>`).join("")}`,
  wanted: (o, ln, C) => `<g transform="rotate(-4)"><rect x="-80" y="-110" width="160" height="210" ${o(C.cream)}/>${T(0, -74, 32, C.dark, "WANTED", 'letter-spacing="2"')}
    <rect x="-50" y="-60" width="100" height="90" ${o(C.white, 3)}/>${T(0, 10, 64, C.dark, "?")}<path d="M-60 54 L60 54 M-50 74 L50 74" ${ln(4, C.grey)}/></g>
    <circle cx="-74" cy="-100" r="5" fill="${C.red}"/><circle cx="74" cy="-104" r="5" fill="${C.red}"/>`,
  goldpan: (o, ln, C) => `<path d="M-60 -110 L-60 60" ${ln(5, C.brown)}/><rect x="-60" y="-110" width="120" height="80" ${o(C.blue)}/><path d="M0 -110 L0 -30 M-60 -70 L60 -70" ${ln(8, C.white)}/>${[[-30, -94], [30, -94], [-30, -46], [30, -46], [0, -70]].map(([x, y]) => `<path d="${star(x, y, 7, 8, .4)}" fill="${C.white}"/>`).join("")}
    <g transform="translate(30 60)"><ellipse rx="70" ry="24" ${o(C.grey)}/><ellipse rx="50" ry="14" ${o(C.dark, 3)}/>${[[-14, -2], [6, 4], [20, -4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${C.gold}"/>`).join("")}</g>`,
  warplane: (o, ln, C) => `<path d="M-130 70 Q-110 58 -90 70 T-50 70 T-10 70 T30 70 T70 70 T110 70 T150 70 L150 100 L-130 100 Z" ${o(C.blue)}/>
    <g transform="translate(0 -30) rotate(-10)"><ellipse rx="90" ry="16" ${o(C.grey)}/><path d="M-20 -10 L-60 -70 L-30 -70 L20 -10 Z M-20 10 L-40 50 L-20 50 L10 10 Z" ${o(C.grey)}/><path d="M-80 -6 L-100 -40 L-84 -40 L-70 -10 Z" ${o(C.grey, 4)}/>
    <ellipse cx="50" cy="-8" rx="16" ry="8" ${o(C.sky, 3)}/><path d="M90 -20 L90 20" ${ln(4)}/></g>${T(-90, 30, 34, C.white, "?")}`,
  landingcraft: (o, ln, C) => `<path d="M-130 30 L130 30 L130 100 L-130 100 Z" ${o(C.blue)}/><path d="M40 100 Q80 20 130 30 L130 100 Z" ${o(C.yellow)}/>
    <path d="M-110 40 L30 40 L40 70 L-100 70 Z" ${o(C.grey)}/><path d="M30 40 L70 60" ${ln(8, C.grey)}/>${[-80, -50, -20].map((x) => `<circle cx="${x}" cy="30" r="10" ${o(C.green, 3)}/>`).join("")}
    <path d="M-110 50 l-20 4 M-110 60 l-24 0" ${ln(3, C.white)}/><path d="M-60 -60 q20 -30 50 -10 q30 -20 50 10" ${o(C.grey, 3)}/>`,
  poppy: (o, ln, C) => `<path d="M-130 60 L130 60" ${ln(4, C.orange)}/><path d="M-80 60 A80 80 0 0 1 80 60 Z" ${o(C.yellow)}/>${[-60, -30, 0, 30, 60].map((a) => `<path d="M0 -30 L0 -60" transform="translate(0 60) rotate(${a})" ${ln(4, C.yellow)}/>`).join("")}
    <path d="M0 100 L0 40" ${ln(6, C.green)}/><g transform="translate(0 20)">${[0, 90, 180, 270].map((a) => `<ellipse cx="0" cy="-20" rx="24" ry="22" transform="rotate(${a})" ${o(C.red, 4)}/>`).join("")}<circle r="12" ${o(C.dark, 3)}/></g>`,
  mosaic: (o, ln, C) => `<path d="M-100 100 L-100 -20 Q-100 -110 0 -110 Q100 -110 100 -20 L100 100 Z" ${o(C.gold)}/>
    ${Array.from({ length: 40 }, (_, i) => { const x = -84 + (i % 8) * 24, y = -60 + Math.floor(i / 8) * 30; return `<rect x="${x}" y="${y}" width="18" height="22" fill="${[C.blue, C.teal, C.red, C.cream][(i * 7) % 4]}" stroke="${C.dark}" stroke-width="1.5"/>`; }).join("")}
    <circle cy="-60" r="30" ${o(C.yellow, 4)}/><path d="M-100 -20 Q-100 -110 0 -110 Q100 -110 100 -20" ${ln(6)}/>`,
  wig: (o, ln, C) => `${[[-40, -60], [0, -80], [40, -60], [-60, -20], [60, -20], [-50, 20], [50, 20], [-20, -30], [20, -30], [0, -110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="30" ${o(C.white, 4)}/>`).join("")}
    <ellipse cx="0" cy="40" rx="40" ry="50" ${o(C.cream)}/><circle cx="-14" cy="34" r="4" fill="#000"/><circle cx="14" cy="34" r="4" fill="#000"/><path d="M-10 64 Q0 70 10 64" ${ln(3, C.red)}/>
    <path d="M30 -130 Q60 -150 80 -120 Q60 -116 50 -100 Z" ${o(C.pink, 3)}/><circle cx="-40" cy="-70" r="6" ${o(C.blue, 2)}/>`,
  fortress: (o, ln, C) => `${[-80, 80].map((x) => `<rect x="${x - 30}" y="-70" width="60" height="170" ${o(C.grey)}/>${[-30, -10, 10].map((d) => `<rect x="${x + d - 1}" y="-86" width="14" height="16" ${o(C.grey, 4)}/>`).join("")}`).join("")}
    <rect x="-50" y="-30" width="100" height="130" ${o(C.grey)}/><path d="M-24 100 L-24 40 Q0 10 24 40 L24 100 Z" ${o(C.dark)}/>${[-10, 6].map((x) => `<path d="M${x} 30 L${x} 100" ${ln(3, C.grey)}/>`).join("")}
    <path d="M-80 -86 L-80 -120 L-50 -112 L-80 -104" ${o(C.white, 3)}/><path d="M80 -86 L80 -120" ${ln(4)}/>`,
  redflag: (o, ln, C) => `<path d="M-60 100 L-60 -110" ${ln(6, C.brown)}/><path d="M-60 -110 Q0 -130 40 -100 Q80 -70 110 -96 L110 -10 Q80 16 40 -14 Q0 -44 -60 -24 Z" ${o(C.red)}/>
    <path d="M-120 100 L120 100" ${ln(5)}/><g transform="translate(60 70)"><rect x="-50" y="-30" width="100" height="40" rx="6" ${o(C.dark)}/><path d="M-50 -30 L-40 -50 L0 -50 L0 -30" ${o(C.dark, 4)}/><circle cx="-30" cy="18" r="12" ${o(C.grey, 3)}/><circle cx="30" cy="18" r="12" ${o(C.grey, 3)}/><path d="M-30 -50 L-30 -70 M-36 -76 q6 -10 12 0" ${ln(4, C.grey)}/></g>`,
  egg: (o, ln, C) => `<path d="M0 -100 Q70 -80 70 10 Q70 80 0 84 Q-70 80 -70 10 Q-70 -80 0 -100 Z" ${o(C.blue)}/>
    <path d="M-66 -20 Q0 -40 66 -20 M-70 20 Q0 0 70 20" ${ln(6, C.gold)}/>${[-50, -25, 0, 25, 50].map((x) => `<circle cx="${x}" cy="${-28 + Math.abs(x) * .1}" r="5" ${o(C.white, 2)}/>`).join("")}<path d="M0 -100 L0 -116 M-10 -112 L10 -112" ${ln(4, C.gold)}/>
    <path d="M-40 84 L40 84 L30 104 L-30 104 Z" ${o(C.gold, 4)}/>`,
  saltmarch: (o, ln, C) => `<path d="M-130 70 Q0 50 130 70 L130 100 L-130 100 Z" ${o(C.yellow)}/>${[[60, 50], [80, 44], [100, 52], [70, 30]].map(([x, y]) => `<rect x="${x}" y="${y}" width="14" height="14" transform="rotate(20 ${x} ${y})" ${o(C.white, 3)}/>`).join("")}
    <path d="M-40 90 L-10 -110" ${ln(8, C.brown)}/><g transform="translate(20 80) rotate(-10)"><path d="M-30 0 Q-30 -14 0 -14 Q30 -14 30 0 Q30 10 0 10 Q-30 10 -30 0 Z" ${o(C.brown, 4)}/><path d="M-10 -14 L0 -4 L10 -14" ${ln(3)}/></g>
    <path d="M-120 60 L-100 50 L-80 60 M-60 54 L-40 44 L-20 54" ${ln(3, C.brown)}/>`,
  bars: (o, ln, C) => `<circle cx="30" cy="60" r="70" ${o(C.yellow)}/>${[0, 30, 60, 90, 120, 150, 180].map((a) => `<path d="M0 -76 L0 -100" transform="translate(30 60) rotate(${a - 90})" ${ln(5, C.yellow)}/>`).join("")}
    <rect x="-110" y="-110" width="220" height="200" fill="none" stroke="${C.dark}" stroke-width="8"/>${[-70, -30, 10].map((x) => `<rect x="${x}" y="-110" width="12" height="200" ${o(C.grey, 4)}/>`).join("")}
    <g transform="rotate(-20 50 -110)">${[50, 90].map((x) => `<rect x="${x}" y="-110" width="12" height="200" ${o(C.grey, 4)}/>`).join("")}</g>`,
  gardens: (o, ln, C) => `${[0, 1, 2, 3].map((i) => `<rect x="${-110 + i * 20}" y="${70 - i * 44}" width="${220 - i * 40}" height="30" ${o(C.yellow, 4)}/>${Array.from({ length: 6 - i }, (_, j) => `<path d="M${-96 + i * 20 + j * 36} ${70 - i * 44} q-6 24 0 40" ${ln(4, C.green)}/>${leaf(o, C, -96 + i * 20 + j * 36, 86 - i * 44, 120, .7)}`).join("")}`).join("")}
    ${[[-80, 40], [60, -4], [-40, -48], [30, -92]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" ${o(C.green, 3)}/>`).join("")}<circle cx="-30" cy="60" r="5" fill="${C.pink}"/><circle cx="40" cy="20" r="5" fill="${C.pink}"/>`,
  hourglass: (o, ln, C) => `<rect x="-60" y="-110" width="120" height="16" rx="4" ${o(C.brown)}/><rect x="-60" y="94" width="120" height="16" rx="4" ${o(C.brown)}/>
    <path d="M-46 -94 Q-46 -20 -6 0 Q-46 20 -46 94 L46 94 Q46 20 6 0 Q46 -20 46 -94 Z" ${o(C.sky)}/><path d="M-30 -60 L30 -60 Q20 -20 0 -4 Q-20 -20 -30 -60 Z" ${o(C.yellow, 3)}/><path d="M0 0 L0 60" ${ln(3, C.yellow)}/><path d="M-40 94 Q0 50 40 94 Z" ${o(C.yellow, 3)}/>
    <path d="M-56 -94 L-56 94 M56 -94 L56 94" ${ln(6, C.brown)}/><path d="M-110 100 L-110 40 L-90 40 L-90 100 M90 100 L90 60 L110 50 L110 100" ${o(C.cream, 3)}/>`,
  chariot: (o, ln, C) => `<g transform="translate(-30 30)"><circle r="56" ${ln(10)}/><circle r="56" fill="none" stroke="${C.brown}" stroke-width="5"/>${[0, 30, 60, 90, 120, 150].map((a) => `<path d="M0 -56 L0 56" transform="rotate(${a})" ${ln(4, C.brown)}/>`).join("")}<circle r="12" ${o(C.grey, 4)}/></g>
    <g transform="translate(60 0) rotate(20)"><path d="M0 100 L0 -110" ${ln(6, C.brown)}/><path d="M-12 -110 L0 -136 L12 -110 Z" ${o(C.grey, 3)}/></g>
    <path d="M-100 -50 A50 40 0 1 1 -20 -50" fill="none" stroke="${C.dark}" stroke-width="16" stroke-linecap="round"/><path d="M-100 -50 A50 40 0 1 1 -20 -50" fill="none" stroke="${C.gold}" stroke-width="10" stroke-linecap="round"/><circle cx="-100" cy="-46" r="11" ${o(C.gold, 4)}/><circle cx="-20" cy="-46" r="11" ${o(C.gold, 4)}/>`,
  /* ---------- batch 6: science, geography (new) ---------- */
  saltshake: (o, ln, C) => `<g transform="translate(-50 10)"><path d="M-36 90 L-30 -30 L30 -30 L36 90 Z" ${o(C.white)}/><path d="M-30 -30 Q-30 -70 0 -70 Q30 -70 30 -30 Z" ${o(C.grey)}/>${[[-10, -56], [6, -60], [-2, -46], [14, -48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${C.dark}"/>`).join("")}<path d="M-26 40 L26 40" ${ln(3, C.sky)}/></g>
    ${[[30, -80], [44, -60], [24, -44]].map(([x, y]) => `<rect x="${x}" y="${y}" width="8" height="8" ${o(C.white, 2)}/>`).join("")}
    <rect x="40" y="-10" width="80" height="90" rx="6" ${o(C.cream)}/>${T(80, 60, 56, C.dark, "?")}<path d="M48 0 L64 0" ${ln(3, C.grey)}/>`,
  silverware: (o, ln, C) => `<g transform="translate(-80 0) rotate(-10)"><rect x="-6" y="-10" width="12" height="110" rx="6" ${o(C.grey)}/><path d="M-22 -100 L-22 -50 Q-22 -16 0 -10 Q22 -16 22 -50 L22 -100" ${o(C.grey)}/><path d="M-8 -100 L-8 -56 M8 -100 L8 -56" ${ln(4)}/></g>
    <g transform="translate(-20 0) rotate(8)"><rect x="-6" y="-10" width="12" height="110" rx="6" ${o(C.grey)}/><ellipse cy="-56" rx="24" ry="44" ${o(C.grey)}/><path d="M-8 -80 Q-14 -56 -8 -34" ${ln(3, C.white)}/></g>
    <rect x="40" y="-60" width="80" height="90" rx="6" ${o(C.cream)}/>${T(80, 10, 56, C.dark, "?")}<path d="M48 -50 L64 -50" ${ln(3, C.grey)}/>${[[-110, -100], [10, -110]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4, C.white)}/>`).join("")}`,
  orbits: (o, ln, C) => `<circle cx="-40" cy="0" r="28" ${o(C.yellow)}/>${[46, 68, 90, 112].map((r) => `<ellipse cx="-40" rx="${r}" ry="${r * .6}" fill="none" stroke="${C.white}" stroke-width="3" stroke-dasharray="8 8"/>`).join("")}
    <circle cx="-4" cy="-17" r="9" ${o(C.orange, 3)}/><circle cx="-20" cy="40" r="12" ${o(C.blue, 3)}/><circle cx="34" cy="-46" r="11" ${o(C.red, 3)}/>${T(110, -70, 50, C.white, "?")}`,
  scope2: (o, ln, C) => `${[[-100, -90], [-30, -110], [40, -80], [110, -100], [-80, -30], [90, -20]].map(([x, y], i) => `<path d="${star(x, y, i % 2 ? 6 : 9)}" fill="${C.white}"/>`).join("")}
    <circle cx="70" cy="-60" r="26" fill="none" stroke="${C.white}" stroke-width="4" stroke-dasharray="6 6"/>${T(70, -46, 36, C.white, "?")}
    <g transform="translate(-30 40) rotate(-35)"><rect x="-70" y="-16" width="120" height="32" rx="6" ${o(C.blue)}/><rect x="50" y="-22" width="20" height="44" rx="4" ${o(C.gold)}/><rect x="-90" y="-10" width="24" height="20" rx="3" ${o(C.dark)}/></g>
    <path d="M-30 50 L-70 110 M-30 50 L-30 110 M-30 50 L10 110" ${ln(6)}/>`,
  bodyoutline: (o, ln, C) => `<circle cy="-86" r="24" ${o(C.cream)}/><path d="M-30 -56 L30 -56 L40 20 L24 20 L20 100 L4 100 L0 30 L-4 100 L-20 100 L-24 20 L-40 20 Z" ${o(C.cream)}/><path d="M-30 -56 L-60 20 M30 -56 L60 20" ${ln(14)}/><path d="M-30 -56 L-60 20 M30 -56 L60 20" ${ln(8, C.cream)}/>
    <g transform="translate(70 -20)"><circle r="30" ${o(C.sky, 5)}/><path d="M22 22 L50 50" ${ln(12, C.brown)}/><path d="M-12 -12 Q-4 -18 6 -14" ${ln(3, C.white)}/></g>`,
  tinybone: (o, ln, C) => `<g transform="translate(-20 -10)"><circle r="70" ${o(C.sky)}/><g transform="scale(1.6)"><path d="M-14 16 L-8 -14 L8 -14 L14 16" fill="none" stroke="${C.dark}" stroke-width="7" stroke-linejoin="round"/><path d="M-14 16 L-8 -14 L8 -14 L14 16" fill="none" stroke="${C.cream}" stroke-width="4" stroke-linejoin="round"/><ellipse cy="-18" rx="12" ry="6" ${o(C.cream, 3)}/><rect x="-20" y="14" width="40" height="8" rx="3" ${o(C.cream, 3)}/></g><path d="M-30 -40 Q-16 -54 4 -50" ${ln(4, C.white)}/></g><path d="M30 40 L100 110" ${ln(18, C.brown)}/>`,
  bonetape: (o, ln, C) => `<g transform="rotate(-20)"><path d="M-90 -14 L90 -14 M-90 14 L90 14" ${ln(10)}/><rect x="-90" y="-12" width="180" height="24" fill="${C.cream}"/>${[[-96, -14], [-96, 14], [96, -14], [96, 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" ${o(C.cream)}/>`).join("")}<rect x="-80" y="-12" width="160" height="24" fill="${C.cream}"/></g>
    <rect x="-120" y="60" width="240" height="30" ${o(C.yellow)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M${-110 + i * 20} 60 L${-110 + i * 20} ${i % 2 ? 70 : 78}" ${ln(3)}/>`).join("")}`,
  icethermo: (o, ln, C) => `<g transform="translate(-50 0)"><rect x="-16" y="-110" width="32" height="170" rx="16" ${o(C.white)}/><circle cy="74" r="30" ${o(C.red)}/><rect x="-6" y="-40" width="12" height="100" fill="${C.red}"/>${[-90, -70, -50, -30, -10, 10, 30].map((y) => `<path d="M16 ${y} L28 ${y}" ${ln(3)}/>`).join("")}</g>
    ${[[50, 40, 0], [90, 10, 15], [60, -30, -10]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-26" y="-26" width="52" height="52" rx="8" ${o(C.sky)}/><path d="M-14 -14 L0 -14" ${ln(4, C.white)}/></g>`).join("")}`,
  orbitarrows: (o, ln, C) => `<circle r="40" ${o(C.yellow)}/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 -50 L0 -62" transform="rotate(${a})" ${ln(5, C.yellow)}/>`).join("")}
    <ellipse rx="116" ry="80" fill="none" stroke="${C.white}" stroke-width="3" stroke-dasharray="8 8"/><circle cx="82" cy="-56" r="18" ${o(C.blue)}/>
    <path d="M66 -44 L30 -20" ${ln(5, C.red)}/><path d="M30 -20 L46 -22 L40 -34 Z" ${o(C.red, 3)}/><path d="M96 -70 L118 -100" ${ln(5, C.green)}/><path d="M118 -100 L104 -96 L114 -86 Z" ${o(C.green, 3)}/>`,
  lifetree: (o, ln, C) => `<path d="M0 100 L0 20 M0 20 L-60 -30 M0 20 L60 -30 M-60 -30 L-90 -80 M-60 -30 L-30 -80 M60 -30 L30 -80 M60 -30 L100 -80 M0 20 L0 -40" ${ln(8, C.brown)}/>
    ${[[-90, -92, C.orange], [-30, -92, C.green], [30, -92, C.blue], [100, -92, C.pink], [0, -54, C.yellow]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="18" ${o(c)}/>`).join("")}
    <g transform="translate(-30 -94) scale(.6)"><path d="M-12 0 L12 0 M0 -12 L0 12" ${ln(4, C.white)}/></g><path d="M-130 100 L130 100" ${ln(5)}/>`,
  appletree: (o, ln, C) => `<path d="M-60 100 L-50 -10" ${ln(18, C.brown)}/><circle cx="-60" cy="-60" r="60" ${o(C.green)}/><circle cx="-100" cy="-20" r="36" ${o(C.green)}/><circle cx="-10" cy="-26" r="40" ${o(C.green)}/>
    ${[[-80, -70], [-40, -40], [-20, -80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" ${o(C.red, 3)}/>`).join("")}
    <g transform="translate(60 0)"><circle r="18" ${o(C.red)}/><path d="M0 -18 L4 -28" ${ln(4, C.brown)}/>${leaf(o, C, 4, -26, -30, .8)}</g><path d="M60 -30 L60 -60 M44 -28 L40 -50 M76 -28 L80 -50" ${ln(3, C.white)}/><path d="M60 26 L60 70" ${ln(4, C.white)} stroke-dasharray="6 6"/><path d="M-130 100 L130 100" ${ln(5)}/>`,
  beeflower: (o, ln, C) => `<path d="M-60 100 L-60 10" ${ln(6, C.green)}/>${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="-60" cy="-14" rx="14" ry="28" transform="rotate(${a} -60 10)" ${o(C.pink, 4)}/>`).join("")}<circle cx="-60" cy="10" r="16" ${o(C.yellow, 4)}/>
    <g transform="translate(40 -40)"><ellipse cx="-8" cy="-22" rx="16" ry="22" ${o(C.white, 3)} opacity=".9"/><ellipse cx="12" cy="-22" rx="16" ry="22" ${o(C.white, 3)} opacity=".9"/><ellipse rx="34" ry="22" ${o(C.yellow)}/><path d="M-10 -20 L-10 20 M8 -20 L8 20" ${ln(8)}/><circle cx="34" cy="-4" r="12" ${o(C.dark, 3)}/></g>
    <path d="M-40 -40 Q-20 -70 10 -60" fill="none" stroke="${C.white}" stroke-width="3" stroke-dasharray="6 6"/>
    <g transform="translate(70 60)"><rect x="-26" y="-20" width="52" height="50" rx="10" ${o(C.orange)}/><rect x="-30" y="-30" width="60" height="14" rx="4" ${o(C.yellow, 4)}/></g>`,
  sizecompare: (o, ln, C) => `<path d="M-130 90 L130 90" ${ln(5)}/><g transform="translate(-100 50)"><circle cy="-22" r="9" ${o(C.cream, 3)}/><path d="M0 -12 L0 14 M0 14 L-8 38 M0 14 L8 38 M-12 -2 L12 -2" ${ln(5)}/></g>
    <rect x="-80" y="30" width="70" height="56" rx="8" ${o(C.red)}/><rect x="-72" y="40" width="22" height="18" ${o(C.sky, 3)}/><rect x="-44" y="40" width="22" height="18" ${o(C.sky, 3)}/><circle cx="-64" cy="88" r="9" ${o(C.dark, 3)}/><circle cx="-24" cy="88" r="9" ${o(C.dark, 3)}/>
    <path d="M0 90 Q-6 -40 70 -100 Q140 -40 130 90 Z" fill="none" stroke="${C.white}" stroke-width="5" stroke-dasharray="12 10"/>${T(66, 30, 90, C.white, "?")}`,
  speedlines: (o, ln, C) => `<path d="M-130 70 L130 70" ${ln(5)}/>${[[-30, 50, 50], [-60, 30, 70], [-20, 10, 40], [-80, -10, 50]].map(([x, y, l]) => `<path d="M${x} ${y} L${x - l} ${y}" ${ln(5, C.white)}/>`).join("")}
    ${[[-10, 56, 22], [16, 50, 16], [-30, 60, 14]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${o(C.cream, 3)}/>`).join("")}
    <g transform="translate(70 -30)"><circle r="50" ${o(C.white)}/><rect x="-10" y="-70" width="20" height="16" rx="4" ${o(C.grey, 3)}/><path d="M0 0 L0 -36 M0 0 L26 14" ${ln(5)}/><path d="M0 0 L30 -30" ${ln(4, C.red)}/><circle r="5" fill="${C.dark}"/></g>`,
  bugcount: (o, ln, C) => `${leaf(o, C, -110, 60, -20, 4)}<g transform="translate(-30 20)"><ellipse rx="54" ry="60" ${o(C.red)}/><path d="M0 -60 L0 60" ${ln(4)}/><circle cy="-62" r="22" ${o(C.dark)}/>${[[-24, -20], [24, -20], [-28, 20], [28, 20], [-14, 42], [14, 42]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${C.dark}"/>`).join("")}<path d="M-10 -82 Q-20 -100 -30 -100 M10 -82 Q20 -100 30 -100" ${ln(4)}/></g>
    <g transform="translate(70 -50)"><circle r="34" ${o(C.sky, 5)}/>${T(0, 16, 44, C.dark, "?")}<path d="M24 24 L54 54" ${ln(12, C.brown)}/></g>`,
  lilypad: (o, ln, C) => oval("lily", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.blue}"/><path d="M-100 60 A60 30 0 1 0 -40 50 L-70 60 Z" ${o(C.green)}/><path d="M40 70 A50 24 0 1 0 90 60 L60 70 Z" ${o(C.green)}/>
    <g transform="translate(0 0)"><ellipse rx="60" ry="40" ${o(C.green)}/><circle cx="-26" cy="-40" r="18" ${o(C.green)}/><circle cx="26" cy="-40" r="18" ${o(C.green)}/><circle cx="-26" cy="-42" r="8" ${o(C.white, 3)}/><circle cx="26" cy="-42" r="8" ${o(C.white, 3)}/><circle cx="-26" cy="-42" r="4" fill="#000"/><circle cx="26" cy="-42" r="4" fill="#000"/><path d="M-30 -6 Q0 14 30 -6" ${ln(4)}/></g>
    <path d="M-110 -60 q20 -10 40 0 M70 -70 q20 -10 40 0" ${ln(3, C.white)}/>`),
  sandship: (o, ln, C) => `<circle cx="80" cy="-70" r="26" ${o(C.yellow)}/><path d="M-140 60 Q-80 20 -20 50 Q40 80 140 30 L140 110 L-140 110 Z" ${o(C.orange)}/><path d="M-140 80 Q-60 60 0 86 Q80 110 140 70" ${ln(4, C.yellow)}/>
    <path d="M-80 40 L40 40 Q30 60 0 64 L-60 64 Q-80 60 -80 40 Z" ${o(C.brown)}/><path d="M-20 40 L-20 -80" ${ln(5)}/><path d="M-18 -78 L50 20 L-18 20 Z" ${o(C.white)}/><path d="M-22 -70 L-70 20 L-22 20 Z" ${o(C.cream)}/>`,
  tracks: (o, ln, C) => oval("trk", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.yellow}"/>${[[-90, 70, -20], [-40, 30, -10], [10, -10, -20], [60, -50, -10]].map(([x, y, r], i) => `<g transform="translate(${x + (i % 2) * 24} ${y}) rotate(${r})"><ellipse rx="14" ry="18" ${o(C.brown, 3)}/>${[-14, -5, 5, 14].map((dx) => `<path d="M${dx} -14 L${dx * 1.4} -34" ${ln(5)}/>`).join("")}</g>`).join("")}
    <path d="M-140 110 Q-100 80 -80 110" ${ln(8, C.green)}/>${T(100, -60, 60, C.dark, "?")}`),
  nestegg: (o, ln, C) => `<ellipse cy="60" rx="110" ry="36" ${o(C.brown)}/>${Array.from({ length: 10 }, (_, i) => `<path d="M${-100 + i * 20} ${50 + (i % 2) * 10} Q${-90 + i * 20} ${36} ${-80 + i * 20} ${56}" ${ln(3, C.yellow)}/>`).join("")}
    <ellipse cx="-10" cy="-10" rx="56" ry="74" ${o(C.cream)}/><circle cx="-20" cy="-30" r="5" fill="${C.grey}"/><circle cx="6" cy="0" r="4" fill="${C.grey}"/><ellipse cx="70" cy="34" rx="16" ry="20" ${o(C.sky, 4)}/><path d="M-36 -60 Q-28 -70 -16 -70" ${ln(4, C.white)}/>`,
  crystals: (o, ln, C) => `<path d="M-120 90 Q-80 20 0 20 Q80 20 120 90 Z" ${o(C.white)}/>${[[-40, -30, 40], [20, -60, 46], [70, -10, 30], [-80, 10, 26]].map(([x, y, s]) => `<g transform="translate(${x} ${y})"><path d="M0 ${-s / 2} L${s * .8} ${-s} L${s * .8} 0 L0 ${s / 2} Z" ${o(C.grey, 3)}/><path d="M0 ${-s / 2} L${-s * .8} ${-s} L${-s * .8} 0 L0 ${s / 2} Z" ${o(C.sky, 3)}/><path d="M0 ${-s / 2} L${s * .8} ${-s} L0 ${-s * 1.5} L${-s * .8} ${-s} Z" ${o(C.white, 3)}/></g>`).join("")}`,
  phstrip: (o, ln, C) => `<path d="M-90 -60 L-10 -60 L-16 100 L-84 100 Z" ${o(C.white)}/><path d="M-88 -20 L-12 -20 L-16 100 L-84 100 Z" ${o(C.sky, 4)}/><path d="M-60 -100 L-60 40" ${ln(14)}/><path d="M-60 -100 L-60 40" ${ln(8, C.cream)}/>
    ${[C.red, C.orange, C.yellow, C.green, C.teal, C.blue, C.purple].map((c, i) => `<rect x="20" y="${-100 + i * 28}" width="80" height="28" fill="${c}" stroke="${C.dark}" stroke-width="3"/>`).join("")}<path d="M10 -100 L10 96" ${ln(3)}/>`,
  twoplanets: (o, ln, C) => `${[[-100, -90], [10, -110], [110, 80], [-120, 80]].map(([x, y]) => `<path d="${star(x, y, 7)}" fill="${C.white}"/>`).join("")}
    <circle cx="-56" r="52" ${o(C.blue)}/><path d="M-80 -30 Q-56 -46 -40 -20 Q-56 0 -76 -6 Z M-40 20 Q-20 10 -10 30 Q-30 44 -44 34 Z" ${o(C.green, 3)}/>
    <circle cx="66" r="52" fill="none" stroke="${C.white}" stroke-width="5" stroke-dasharray="10 8"/>${T(66, 24, 64, C.white, "?")}`,
  spiral: (o, ln, C) => `${[0, 120, 240].map((a) => `<path d="M0 0 Q60 -10 80 40 Q90 90 30 110" transform="rotate(${a}) scale(.9 .6)" fill="none" stroke="${C.purple}" stroke-width="24" stroke-linecap="round" opacity=".9"/><path d="M0 0 Q60 -10 80 40 Q90 90 30 110" transform="rotate(${a}) scale(.9 .6)" fill="none" stroke="${C.white}" stroke-width="5" stroke-dasharray="2 10" stroke-linecap="round"/>`).join("")}<circle r="26" ${o(C.yellow)}/>
    <g transform="translate(50 -46)"><path d="M0 30 Q-20 4 -20 -10 A20 20 0 1 1 20 -10 Q20 4 0 30 Z" ${o(C.red, 4)}/><circle cy="-10" r="7" fill="${C.white}"/></g>`,
  sunclock: (o, ln, C) => `<circle cx="-90" cy="-20" r="40" ${o(C.yellow)}/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 -50 L0 -64" transform="translate(-90 -20) rotate(${a})" ${ln(5, C.yellow)}/>`).join("")}
    <path d="M-40 -20 L60 -20" ${ln(4, C.white)} stroke-dasharray="10 8"/><path d="M60 -20 L46 -30 L46 -10 Z" ${o(C.white, 3)}/><circle cx="96" cy="-20" r="24" ${o(C.blue)}/><path d="M86 -34 Q96 -40 104 -28 Q96 -20 88 -24 Z" ${o(C.green, 3)}/>
    <g transform="translate(0 60)"><circle r="34" ${o(C.white)}/><rect x="-8" y="-48" width="16" height="12" rx="3" ${o(C.grey, 3)}/><path d="M0 0 L0 -22 M0 0 L16 8" ${ln(4)}/></g>`,
  cosmosatom: (o, ln, C) => `${Array.from({ length: 14 }, (_, i) => { const x = Math.cos(i * 2.4) * (60 + i * 5), y = Math.sin(i * 2.4) * (50 + i * 4); return `<path d="${star(Math.round(x), Math.round(y), i % 3 ? 5 : 8)}" fill="${C.white}"/>`; }).join("")}
    ${[0, 60, 120].map((a) => `<ellipse rx="70" ry="24" transform="rotate(${a})" fill="none" stroke="${C.sky}" stroke-width="4"/>`).join("")}<circle r="24" ${o(C.red)}/>${T(0, 10, 28, C.white, "?")}`,
  eyelight: (o, ln, C) => `<path d="M-120 0 Q0 -90 120 0 Q0 90 -120 0 Z" ${o(C.white)}/><circle r="46" ${o(C.teal)}/><circle r="18" fill="${C.dark}"/><circle cx="12" cy="-14" r="7" fill="${C.white}"/>
    ${[-50, -30, -10].map((y, i) => `<path d="M${130 - i * 6} ${-110 + i * 6} L${60 - i * 10} ${y}" ${ln(4, C.yellow)}/>`).join("")}<path d="M-120 0 Q0 -90 120 0" ${ln(6)}/>`,
  filter: (o, ln, C) => `<path d="M-90 -80 L90 -80 L20 10 L20 60 L-20 60 L-20 10 Z" ${o(C.grey)}/>${[[-50, -110], [-10, -100], [30, -114], [64, -102]].map(([x, y]) => `<path d="M${x} ${y - 14} Q${x + 10} ${y} ${x} ${y + 8} Q${x - 10} ${y} ${x} ${y - 14} Z" ${o(C.red, 3)}/>`).join("")}
    <path d="M-70 -60 L70 -60" ${ln(4, C.white)} stroke-dasharray="4 6"/><path d="M0 70 L0 84 M0 96 L0 104" ${ln(6, C.yellow)}/><path d="M-60 110 L60 110" ${ln(4)}/>`,
  toughtest: (o, ln, C) => `<g transform="translate(40 -40) rotate(-35)"><rect x="-8" y="0" width="16" height="110" rx="6" ${o(C.brown)}/><rect x="-44" y="-26" width="88" height="34" rx="6" ${o(C.grey)}/></g>
    <path d="M-110 90 L-60 20 L20 30 L50 90 Z" ${o(C.grey)}/><path d="M-30 26 L-40 50 L-20 60 L-34 86" ${ln(4)}/>${[[-80, -10], [10, -20], [-50, -30]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4, C.yellow)}/>`).join("")}${T(-100, -60, 50, C.white, "?")}`,
  heartbeat: (o, ln, C) => `<path d="M0 30 Q-90 -20 -60 -80 Q-30 -110 0 -70 Q30 -110 60 -80 Q90 -20 0 30 Z" ${o(C.red)}/><path d="M-40 -70 Q-30 -84 -16 -80" ${ln(4, C.white)}/>
    <path d="M-130 80 L-50 80 L-36 50 L-20 110 L-4 30 L10 80 L130 80" fill="none" stroke="${C.dark}" stroke-width="9" stroke-linejoin="round"/><path d="M-130 80 L-50 80 L-36 50 L-20 110 L-4 30 L10 80 L130 80" fill="none" stroke="${C.green}" stroke-width="5" stroke-linejoin="round"/>`,
  citrus: (o, ln, C) => `${[[-50, 0, C.orange, 58], [56, 20, C.yellow, 48]].map(([x, y, c, r]) => `<g transform="translate(${x} ${y})"><circle r="${r}" ${o(c)}/><circle r="${r - 10}" fill="${C.cream}" stroke="${C.dark}" stroke-width="2"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 0 L${r - 14} -10 L${r - 14} 10 Z" transform="rotate(${a})" fill="${c}"/>`).join("")}<circle r="5" fill="${C.cream}"/></g>`).join("")}
    ${leaf(o, C, -40, -70, -60, 1.6)}<path d="M100 -60 L80 -90" ${ln(4, C.brown)}/>`,
  lavaflow: (o, ln, C) => `<path d="M-130 100 L-40 -60 L40 -60 L130 100 Z" ${o(C.brown)}/><path d="M-40 -60 Q0 -40 40 -60 L30 -40 Q20 0 40 40 Q50 80 20 100 L-10 100 Q10 60 -10 20 Q-30 -20 -40 -60 Z" ${o(C.orange)}/><path d="M-6 -50 Q6 0 0 60" ${ln(5, C.yellow)}/>
    ${[[-20, -90, 10], [20, -110, 14], [0, -130, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${o(C.grey, 3)}/>`).join("")}<path d="M-120 100 L-80 80 L-60 100 Z M70 100 L90 70 L120 100 Z" ${o(C.dark, 3)}/>`,
  atomzoom: (o, ln, C) => `${[0, 60, 120].map((a) => `<ellipse rx="100" ry="34" transform="rotate(${a})" fill="none" stroke="${C.sky}" stroke-width="4"/>`).join("")}${[[100, 0], [-50, 87], [-50, -87]].map(([x, y]) => `<circle cx="${(x * .9).toFixed(0)}" cy="${(y * .36).toFixed(0)}" r="9" ${o(C.yellow, 3)}/>`).join("")}
    <circle r="34" ${o(C.white, 5)}/>${T(0, 16, 44, C.dark, "?")}<path d="M24 24 L60 60" ${ln(10, C.brown)}/>`,
  vaccine: (o, ln, C) => `<g transform="rotate(-40)"><rect x="-90" y="-16" width="130" height="32" rx="4" ${o(C.white)}/><rect x="-60" y="-12" width="90" height="24" fill="${C.sky}"/>${[-70, -50, -30, -10, 10].map((x) => `<path d="M${x} -16 L${x} -6" ${ln(3)}/>`).join("")}<path d="M40 0 L110 0" ${ln(4)}/><rect x="-110" y="-22" width="20" height="44" rx="3" ${o(C.grey)}/><path d="M-130 0 L-110 0" ${ln(6)}/></g>
    <g transform="translate(80 60)"><rect x="-24" y="-30" width="48" height="60" rx="8" ${o(C.white)}/><rect x="-24" y="-44" width="48" height="16" rx="4" ${o(C.red)}/><rect x="-24" y="-4" width="48" height="20" fill="${C.yellow}"/></g>`,
  cow: (o, ln, C) => `<g transform="translate(-10 10)"><rect x="-80" y="-30" width="140" height="70" rx="30" ${o(C.white)}/><path d="M-40 -30 Q-20 0 -50 30 Q-70 10 -60 -24 Z M20 -20 Q40 0 20 30 Q0 10 10 -20 Z" fill="${C.dark}"/><path d="M-60 40 L-60 80 M-30 40 L-30 80 M20 40 L20 80 M44 40 L44 80" ${ln(10)}/><path d="M-80 0 Q-100 10 -96 40" ${ln(4)}/>
    <g transform="translate(76 -30)"><ellipse rx="30" ry="36" ${o(C.white)}/><ellipse cy="26" rx="26" ry="16" ${o(C.pink)}/><circle cx="-10" cy="-6" r="4" fill="#000"/><circle cx="10" cy="-6" r="4" fill="#000"/><path d="M-24 -30 L-40 -50 M24 -30 L40 -50" ${ln(6, C.cream)}/></g><ellipse cx="0" cy="44" rx="16" ry="10" ${o(C.pink, 3)}/></g>
    <g transform="translate(-100 70)"><path d="M-20 -20 L20 -20 L16 24 L-16 24 Z" ${o(C.grey)}/><path d="M-20 -20 Q0 -46 20 -20" ${ln(3)}/></g>`,
  metalblobs: (o, ln, C) => `<ellipse cy="60" rx="120" ry="30" ${o(C.white)}/>${[[-40, 46, 34, 16], [30, 50, 24, 12], [70, 40, 14, 8], [-80, 56, 10, 6], [0, 36, 10, 6]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${o(C.grey, 3)}/><ellipse cx="${x - rx / 3}" cy="${y - ry / 3}" rx="${rx / 3}" ry="${ry / 4}" fill="${C.white}"/>`).join("")}
    <g transform="translate(0 -50)"><path d="M-14 -50 L-14 -10 Q-40 30 0 30 Q40 30 14 -10 L14 -50 Z" ${o(C.grey)}/><path d="M0 30 L0 70" fill="none" stroke="${C.grey}" stroke-width="6" stroke-dasharray="4 8"/></g>`,
  giraffe: (o, ln, C) => `<path d="M60 100 L60 -20" ${ln(14, C.brown)}/><ellipse cx="60" cy="-60" rx="70" ry="30" ${o(C.green)}/><ellipse cx="100" cy="-40" rx="40" ry="22" ${o(C.green)}/>
    <g transform="translate(-60 0)"><ellipse cy="50" rx="50" ry="30" ${o(C.yellow)}/><path d="M20 40 L60 -60" ${ln(24)}/><path d="M20 40 L60 -60" ${ln(16, C.yellow)}/><ellipse cx="70" cy="-70" rx="26" ry="14" transform="rotate(20 70 -70)" ${o(C.yellow)}/><path d="M56 -82 L54 -98 M66 -84 L66 -100" ${ln(4)}/><circle cx="66" cy="-74" r="3" fill="#000"/>
    ${[[-20, 44], [10, 56], [-30, 60], [30, 0], [44, -30], [0, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${C.brown}"/>`).join("")}<path d="M-30 74 L-30 100 M30 74 L30 100" ${ln(8)}/></g>${leaf(o, C, 20, -80, 160, 1.2)}`,
  ringmoons: (o, ln, C) => `<g transform="translate(-30 0) rotate(-15)"><ellipse rx="110" ry="26" fill="none" stroke="${C.dark}" stroke-width="16"/><ellipse rx="110" ry="26" fill="none" stroke="${C.cream}" stroke-width="9"/><circle r="56" ${o(C.yellow)}/><path d="M-110 0 A110 26 0 0 0 110 0" fill="none" stroke="${C.dark}" stroke-width="16"/><path d="M-110 0 A110 26 0 0 0 110 0" fill="none" stroke="${C.cream}" stroke-width="9"/></g>
    <circle cx="100" cy="-80" r="10" ${o(C.grey, 3)}/><circle cx="-120" cy="80" r="8" ${o(C.grey, 3)}/><circle cx="90" cy="70" r="26" ${o(C.orange)}/>${T(90, 82, 30, C.white, "?")}`,
  diver: (o, ln, C) => oval("dvr", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.blue}"/><path d="M-140 -20 Q-40 -80 60 -40 Q120 -20 140 -60 L140 60 Q60 100 -40 60 Q-100 40 -140 70 Z" fill="${C.dark}" opacity=".55"/>
    <g transform="translate(-60 60) rotate(-15)"><rect x="-30" y="-10" width="60" height="20" rx="10" ${o(C.orange)}/><circle cx="36" r="12" ${o(C.yellow, 3)}/><path d="M-30 -4 L-60 -14 M-30 4 L-60 14" ${ln(8)}/><rect x="-14" y="-24" width="20" height="14" rx="4" ${o(C.grey, 3)}/></g>
    ${[[0, 20], [10, -10], [20, -40]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${4 + i * 2}" fill="none" stroke="${C.white}" stroke-width="2"/>`).join("")}`),
  rockpool: (o, ln, C) => `<path d="M-130 30 Q-120 -40 -50 -30 Q0 -60 60 -30 Q130 -40 130 30 Q120 90 0 96 Q-120 90 -130 30 Z" ${o(C.grey)}/><path d="M-100 30 Q-90 -14 -40 -10 Q0 -30 50 -10 Q100 -14 100 30 Q90 70 0 74 Q-90 70 -100 30 Z" ${o(C.teal)}/>
    <g transform="translate(-50 30)"><path d="M-14 10 Q0 -30 14 10 Z" ${o(C.pink, 3)}/></g><g transform="translate(46 40) rotate(20)"><path d="M0 0 Q-20 -10 -16 -26 Q0 -34 16 -26 Q20 -10 0 0 Z" ${o(C.cream, 3)}/></g>${leaf(o, C, -10, 50, -60, 1.5)}${T(10, 30, 50, C.white, "?")}`,
  vessels: (o, ln, C) => `<path d="M0 10 Q-60 -20 -40 -60 Q-20 -80 0 -56 Q20 -80 40 -60 Q60 -20 0 10 Z" ${o(C.red)}/>
    <path d="M30 -60 Q60 -110 110 -90" ${ln(16)}/><path d="M30 -60 Q60 -110 110 -90" ${ln(10, C.red)}/><path d="M10 0 Q40 60 110 70" ${ln(16)}/><path d="M10 0 Q40 60 110 70" ${ln(10, C.red)}/>
    <path d="M-20 -60 Q-60 -110 -110 -90" ${ln(16)}/><path d="M-20 -60 Q-60 -110 -110 -90" ${ln(10, C.blue)}/><path d="M-10 0 Q-40 60 -110 70" ${ln(16)}/><path d="M-10 0 Q-40 60 -110 70" ${ln(10, C.blue)}/>
    ${[[96, -110, 20], [100, 90, -20]].map(([x, y, r]) => `<path d="M0 0 L-16 -8 L-16 8 Z" transform="translate(${x} ${y}) rotate(${r})" ${o(C.white, 3)}/>`).join("")}`,
  soundwave: (o, ln, C) => `<rect x="-120" y="-80" width="240" height="160" rx="16" ${o(C.dark)}/><rect x="-104" y="-64" width="208" height="128" rx="6" fill="${C.teal}" opacity=".4" stroke="${C.dark}" stroke-width="3"/>
    <path d="M-104 0 L104 0 M0 -64 L0 64" ${ln(1.5, C.white)}/><path d="${Array.from({ length: 53 }, (_, i) => `${i ? "L" : "M"}${-104 + i * 4} ${(Math.sin(i * .5) * 44).toFixed(1)}`).join(" ")}" fill="none" stroke="${C.green}" stroke-width="5"/>
    <circle cx="-90" cy="96" r="10" ${o(C.grey, 3)}/><circle cx="-60" cy="96" r="10" ${o(C.grey, 3)}/>`,
  coldglass: (o, ln, C) => `<path d="M-60 -90 L60 -90 L48 100 L-48 100 Z" ${o(C.white)}/><path d="M-56 -50 L56 -50 L48 100 L-48 100 Z" ${o(C.sky, 4)}/>${[[-20, -20, 10], [16, 10, -10], [-10, 50, 20]].map(([x, y, r]) => `<rect x="${x - 16}" y="${y - 16}" width="32" height="32" rx="6" transform="rotate(${r} ${x} ${y})" ${o(C.white, 3)}/>`).join("")}
    ${[[-64, -20], [-70, 20], [-60, 60], [64, -30], [70, 30], [58, 70], [0, -70]].map(([x, y]) => `<path d="M${x} ${y - 10} Q${x + 7} ${y} ${x} ${y + 6} Q${x - 7} ${y} ${x} ${y - 10} Z" ${o(C.sky, 2)}/>`).join("")}<path d="M-100 100 L100 100" ${ln(5)}/>`,
  burrow: (o, ln, C) => oval("brw", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.green}"/><path d="M-140 -10 Q0 -40 140 -10 L140 120 L-140 120 Z" fill="${C.brown}"/><path d="M-140 40 Q0 10 140 50 L140 120 L-140 120 Z" fill="${C.blue}"/>
    <ellipse cx="-40" cy="10" rx="26" ry="18" fill="${C.dark}"/><path d="M-120 70 q20 -10 40 0 M40 80 q20 -10 40 0 M-20 96 q20 -10 40 0" ${ln(3, C.white)}/>${T(60, -50, 60, C.white, "?")}
    <path d="M80 30 l0 -40 M96 30 l4 -50" ${ln(5, C.green)}/>`),
  digsite: (o, ln, C) => `<path d="M-130 -10 L130 -10 L130 100 L-130 100 Z" ${o(C.orange)}/><path d="M-130 30 L130 30 M-130 66 L130 66" ${ln(2, C.brown)}/>
    ${[[-60, 20, 40], [0, 14, 26], [40, 30, 34]].map(([x, y, l]) => `<g transform="translate(${x} ${y}) rotate(${l / 3})"><rect x="${-l / 2}" y="-5" width="${l}" height="10" fill="${C.cream}" stroke="${C.dark}" stroke-width="3"/><circle cx="${-l / 2}" cy="-5" r="7" ${o(C.cream, 3)}/><circle cx="${-l / 2}" cy="5" r="7" ${o(C.cream, 3)}/><circle cx="${l / 2}" cy="-5" r="7" ${o(C.cream, 3)}/><circle cx="${l / 2}" cy="5" r="7" ${o(C.cream, 3)}/></g>`).join("")}
    <g transform="translate(70 -60) rotate(30)"><rect x="-6" y="-60" width="12" height="70" rx="4" ${o(C.brown)}/><rect x="-14" y="10" width="28" height="30" rx="4" ${o(C.yellow)}/></g><path d="M-110 -10 L-110 -80 L-60 -80" ${ln(4)}/><path d="M-60 -80 L-60 -10" ${ln(3)} stroke-dasharray="6 6"/>`,
  earthlayers: (o, ln, C) => `<circle r="100" ${o(C.blue)}/><path d="M-60 -60 Q-20 -90 20 -70 Q10 -30 -40 -20 Z M-80 30 Q-60 10 -40 40 Q-60 70 -80 50 Z" ${o(C.green, 3)}/>
    <path d="M0 0 L100 0 A100 100 0 0 1 0 100 Z" ${o(C.brown)}/><path d="M0 0 L84 0 A84 84 0 0 1 0 84 Z" ${o(C.orange, 3)}/><path d="M0 0 L54 0 A54 54 0 0 1 0 54 Z" ${o(C.yellow, 3)}/><path d="M0 0 L26 0 A26 26 0 0 1 0 26 Z" ${o(C.red, 3)}/>`,
  baguette: (o, ln, C) => `<g transform="rotate(-30)"><rect x="-120" y="-20" width="240" height="40" rx="20" ${o(C.orange)}/>${[-80, -40, 0, 40, 80].map((x) => `<path d="M${x - 10} -12 L${x + 10} 12" ${ln(4, C.yellow)}/>`).join("")}</g>
    <g transform="translate(40 60)"><ellipse rx="70" ry="22" ${o(C.dark)}/><path d="M-60 -6 Q-50 -50 0 -50 Q50 -50 60 -6 Z" ${o(C.dark)}/><path d="M0 -50 L4 -66" ${ln(5)}/></g>
    <g transform="translate(-70 -60)"><path d="M0 -40 Q24 -10 0 30 Q-24 -10 0 -40 Z" ${o(C.purple)}/><path d="M0 30 L0 70" ${ln(4, C.green)}/></g>`,
  pasta: (o, ln, C) => `<ellipse cy="40" rx="120" ry="44" ${o(C.white)}/><ellipse cy="36" rx="84" ry="28" ${o(C.cream, 3)}/>
    ${Array.from({ length: 7 }, (_, i) => `<path d="M${-70 + i * 20} 40 Q${-50 + i * 20} ${i % 2 ? 10 : 60} ${-30 + i * 20} 30" ${ln(5, C.yellow)}/>`).join("")}<ellipse cy="20" rx="34" ry="14" ${o(C.red, 3)}/>${leaf(o, C, -10, 14, -20, .8)}${leaf(o, C, 10, 16, 200, .8)}
    <g transform="translate(70 -40) rotate(20)"><path d="M0 -70 L0 30" ${ln(6, C.grey)}/><path d="M-12 -70 L-12 -40 Q0 -30 12 -40 L12 -70 M0 -70 L0 -40" ${ln(4, C.grey)}/></g><path d="M50 10 Q70 0 66 -14" ${ln(5, C.yellow)}/>`,
  flamenco: (o, ln, C) => `${Array.from({ length: 9 }, (_, i) => { const a = -80 + i * 20; return `<path d="M0 60 L${(Math.sin(a * Math.PI / 180) * 120).toFixed(1)} ${(60 - Math.cos(a * Math.PI / 180) * 120).toFixed(1)}" ${ln(4, C.brown)}/>`; }).join("")}
    <path d="M-118 39 A120 120 0 0 1 118 39 L60 52 A62 62 0 0 0 -60 52 Z" ${o(C.red)}/>${[-60, -20, 20, 60].map((a) => `<circle cx="${(Math.sin(a * Math.PI / 180) * 92).toFixed(1)}" cy="${(60 - Math.cos(a * Math.PI / 180) * 92).toFixed(1)}" r="8" ${o(C.white, 2)}/>`).join("")}<circle cy="60" r="10" ${o(C.gold, 3)}/>
    <g transform="translate(-80 80)">${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-12" r="12" transform="rotate(${a})" ${o(C.red, 3)}/>`).join("")}<circle r="8" ${o(C.red, 3)}/></g>`,
  pretzel: (o, ln, C) => `<path d="M-50 70 Q-110 40 -100 -20 Q-90 -80 -30 -70 Q20 -60 20 0 Q20 60 60 60 M50 70 Q110 40 100 -20 Q90 -80 30 -70 Q-20 -60 -20 0 Q-20 60 -60 60" fill="none" stroke="${C.dark}" stroke-width="36" stroke-linecap="round"/>
    <path d="M-50 70 Q-110 40 -100 -20 Q-90 -80 -30 -70 Q20 -60 20 0 Q20 60 60 60 M50 70 Q110 40 100 -20 Q90 -80 30 -70 Q-20 -60 -20 0 Q-20 60 -60 60" fill="none" stroke="${C.brown}" stroke-width="28" stroke-linecap="round"/>
    ${[[-80, -40], [-40, -60], [60, -50], [90, 0], [-90, 20], [0, 40]].map(([x, y]) => `<rect x="${x}" y="${y}" width="6" height="6" fill="${C.white}"/>`).join("")}`,
  felucca: (o, ln, C) => oval("fel", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.orange}"/><circle cx="60" cy="-30" r="36" fill="${C.yellow}"/><rect x="-140" y="40" width="280" height="80" fill="${C.blue}"/>
    <path d="M-120 40 L-110 20 L-90 30 L-70 10 L-50 30 L-130 40 Z M90 40 L100 0 L120 30 L140 40 Z" fill="${C.green}"/><path d="M-60 40 L40 40 L30 56 L-50 56 Z" ${o(C.brown)}/><path d="M-10 40 L-10 -60" ${ln(4)}/><path d="M-60 -10 L40 -90 L20 30 Z" ${o(C.white)}/>
    <path d="M-100 76 q20 -8 40 0 M40 90 q20 -8 40 0" ${ln(3, C.white)}/>`),
  matecup: (o, ln, C) => `<path d="M-50 -30 Q-80 40 -40 90 L40 90 Q80 40 50 -30 Z" ${o(C.brown)}/><ellipse cy="-30" rx="50" ry="14" ${o(C.gold)}/><ellipse cy="-30" rx="40" ry="9" ${o(C.green, 3)}/><path d="M-50 20 Q0 30 50 20" ${ln(5, C.gold)}/>
    <path d="M10 -30 L60 -120" ${ln(10, C.dark)}/><path d="M10 -30 L60 -120" ${ln(6, C.grey)}/><rect x="52" y="-130" width="20" height="10" rx="4" transform="rotate(30 62 -125)" ${o(C.grey, 3)}/>
    <path d="M-20 -50 q-10 -20 0 -40" ${ln(4, C.white)}/>`,
  bibimbap: (o, ln, C) => `<path d="M-110 -10 L110 -10 Q100 80 0 86 Q-100 80 -110 -10 Z" ${o(C.dark)}/><ellipse cy="-10" rx="110" ry="30" ${o(C.white)}/>
    ${[[-60, -12, C.green], [-20, -26, C.orange], [24, -26, C.red], [62, -10, C.brown], [-20, 6, C.purple], [24, 6, C.yellow]].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="24" ry="10" fill="${c}" stroke="${C.dark}" stroke-width="2"/>`).join("")}<circle cx="2" cy="-10" r="18" ${o(C.white, 3)}/><circle cx="2" cy="-10" r="9" fill="${C.yellow}"/>
    <path d="M60 -60 L130 -110 M70 -50 L140 -96" ${ln(6, C.grey)}/>`,
  tuktuk: (o, ln, C) => `<path d="M-100 50 L-100 -40 Q-100 -70 -60 -70 L60 -70 Q90 -70 90 -40 L110 20 L110 50 Z" ${o(C.green)}/><path d="M-100 -70 L90 -70 L96 -84 L-104 -84 Z" ${o(C.yellow)}/>
    <rect x="-80" y="-50" width="70" height="56" rx="6" ${o(C.sky, 4)}/><path d="M10 -50 L70 -50 L86 6 L10 6 Z" ${o(C.sky, 4)}/><path d="M-110 26 L120 26" ${ln(5, C.yellow)}/>
    ${[-60, 80].map((x) => `<circle cx="${x}" cy="56" r="24" ${o(C.dark)}/><circle cx="${x}" cy="56" r="9" ${o(C.grey, 3)}/>`).join("")}<circle cx="110" cy="0" r="8" ${o(C.yellow, 3)}/>`,
  acacia: (o, ln, C) => oval("aca", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.orange}"/><circle cx="0" cy="40" r="70" fill="${C.yellow}"/><rect x="-140" y="60" width="280" height="60" fill="${C.brown}"/>
    <path d="M-20 70 L-20 0 M-20 10 L-60 -30 M-20 0 L20 -40" ${ln(8)}/><path d="M-110 -40 Q-60 -70 0 -60 Q60 -70 90 -40 Q40 -26 -20 -30 Q-80 -26 -110 -40 Z" fill="${C.dark}"/>
    <g fill="${C.dark}"><ellipse cx="80" cy="54" rx="22" ry="10"/><path d="M96 50 L110 30 L114 34 L104 54 Z"/><path d="M66 60 L66 72 M90 60 L90 72" stroke="${C.dark}" stroke-width="4"/></g>`),
  fjord: (o, ln, C) => oval("fjd", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-140 -40 L-90 -110 L-40 -20 L-40 120 L-140 120 Z M140 -60 L100 -100 L40 -10 L50 120 L140 120 Z" fill="${C.green}"/><path d="M-90 -110 L-74 -80 L-100 -90 Z M100 -100 L86 -80 L112 -86 Z" fill="${C.white}"/>
    <path d="M-40 20 L40 0 L50 120 L-40 120 Z" fill="${C.blue}"/><path d="M-30 60 L30 60 Q24 76 0 76 Q-24 76 -30 60 Z" ${o(C.brown, 3)}/><path d="M0 60 L0 20" ${ln(3)}/><path d="M-14 26 L14 26 L14 52 L-14 52 Z" ${o(C.red, 3)}/>
    <path d="M-30 96 q15 -6 30 0 M10 108 q15 -6 30 0" ${ln(2, C.white)}/>`),
  /* ---------- batch 7: geography (new), sport (new) ---------- */
  conehat: (o, ln, C) => oval("cnh", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/>${[0, 1, 2, 3].map((i) => `<path d="M-140 ${10 + i * 30} Q0 ${-4 + i * 30} 140 ${10 + i * 30} L140 120 L-140 120 Z" fill="${[C.green, C.teal, C.green, C.teal][i]}" stroke="${C.dark}" stroke-width="3"/>`).join("")}
    ${[-60, -20, 20, 60].map((x, i) => `<path d="M${x} ${30 + i * 8} l0 -14" ${ln(3, C.green)}/>`).join("")}<path d="M-90 0 L0 -90 L90 0 Q0 16 -90 0 Z" ${o(C.yellow)}/><path d="M-60 -6 L0 -70 M-30 0 L0 -80 M30 0 L0 -80 M60 -6 L0 -70" ${ln(2, C.brown)}/>`),
  llama: (o, ln, C) => `<path d="M-130 90 L-80 -40 L-30 30 L20 -60 L80 20 L130 -20 L130 90 Z" ${o(C.grey)}/><path d="M20 -60 L4 -34 L36 -34 Z M-80 -40 L-92 -12 L-66 -12 Z" ${o(C.white, 3)}/>
    <g transform="translate(-10 40)"><ellipse rx="50" ry="26" ${o(C.cream)}/><path d="M34 -10 L44 -76" ${ln(26)}/><path d="M34 -10 L44 -76" ${ln(18, C.cream)}/><ellipse cx="54" cy="-80" rx="20" ry="13" ${o(C.cream)}/><path d="M40 -90 L36 -108 M50 -92 L50 -110" ${ln(5)}/><circle cx="56" cy="-84" r="3" fill="#000"/><path d="M-36 20 L-36 56 M-14 22 L-14 56 M14 22 L14 56 M36 20 L36 56" ${ln(8)}/><path d="M-20 -24 L20 -24 L20 4 L-20 4 Z" ${o(C.red, 3)}/></g>`,
  horse: (o, ln, C) => `<path d="M-130 80 Q0 60 130 80" ${ln(5, C.green)}/><g transform="translate(-10 10)"><ellipse rx="64" ry="28" ${o(C.brown)}/><path d="M44 -12 L80 -60" ${ln(30)}/><path d="M44 -12 L80 -60" ${ln(22, C.brown)}/><ellipse cx="90" cy="-62" rx="28" ry="13" transform="rotate(30 90 -62)" ${o(C.brown)}/><path d="M76 -74 L74 -90" ${ln(5)}/>
    <path d="M60 -40 Q40 -70 60 -76" ${ln(6, C.dark)}/><path d="M-64 -6 Q-90 10 -84 40" ${ln(8, C.dark)}/><path d="M-44 20 L-54 70 M-24 24 L-20 70 M30 22 L24 70 M48 18 L60 66" ${ln(9)}/><path d="M-20 -30 L20 -30 L14 -6 L-14 -6 Z" ${o(C.red, 3)}/></g>`,
  zuma: (o, ln, C) => `<path d="M-130 90 L130 90" ${ln(5)}/><path d="M-100 90 Q-110 -20 -60 -80 Q0 -110 60 -80 Q110 -20 100 90 Z" ${o(C.grey)}/><path d="M-40 -50 Q-30 -40 -20 -50 M20 -50 Q30 -40 40 -50 M-10 -20 L0 0 L10 -20 M-30 30 Q0 46 30 30" ${ln(5, C.dark)}/>
    ${[[-120, 60], [120, 50]].map(([x, y]) => `<path d="M${x} 90 L${x} ${y}" ${ln(5, C.brown)}/><circle cx="${x}" cy="${y - 10}" r="20" ${o(C.green, 3)}/>`).join("")}`,
  tagine: (o, ln, C) => `<ellipse cy="70" rx="120" ry="24" ${o(C.orange)}/><path d="M-110 66 Q-104 40 -90 36 L90 36 Q104 40 110 66" ${o(C.orange)}/><path d="M-90 40 Q-50 -10 -16 -80 L16 -80 Q50 -10 90 40 Z" ${o(C.red)}/><circle cy="-90" r="14" ${o(C.yellow)}/>
    <path d="M-70 20 L70 20 M-50 -10 L50 -10" ${ln(4, C.yellow)}/>${[-50, -20, 10, 40].map((x) => `<circle cx="${x + 5}" cy="5" r="4" fill="${C.cream}"/>`).join("")}<path d="M-20 -110 q-10 -14 0 -26 M20 -110 q-10 -14 0 -26" ${ln(4, C.white)}/>`,
  amazon: (o, ln, C) => oval("amz", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.green}"/><path d="M-140 -30 Q-40 -60 0 -20 Q40 20 140 -10 L140 50 Q40 80 0 40 Q-40 0 -140 30 Z" fill="${C.teal}" stroke="${C.dark}" stroke-width="4"/>
    ${[[-110, -80], [-60, -96], [60, 80], [110, 90], [-100, 90], [90, -80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26" ${o(C.green, 3)}/><path d="M${x - 10} ${y} q10 -10 20 0" ${ln(3, C.dark)}/>`).join("")}
    <g transform="translate(-10 10) rotate(-10)"><path d="M-40 0 Q0 16 40 0 Q0 8 -40 0 Z" ${o(C.brown, 3)}/><path d="M-10 0 L-4 -20 M4 -18 L30 10" ${ln(3)}/></g>`),
  bigglobe: (o, ln, C) => `<circle r="100" ${o(C.blue)}/><path d="M-100 0 L100 0 M0 -100 L0 100" ${ln(2, C.sky)}/><ellipse rx="40" ry="100" fill="none" stroke="${C.sky}" stroke-width="2"/>
    <path d="M-80 -60 Q-20 -90 70 -70 Q90 -40 60 -30 Q10 -24 -40 -30 Q-90 -30 -80 -60 Z" ${o(C.green)}/><path d="M-30 20 Q0 10 20 30 Q10 60 -20 50 Z" ${o(C.green, 3)}/>${T(0, -36, 36, C.white, "?")}<path d="M-110 -100 L-80 -70 M110 -100 L80 -70" ${ln(4, C.white)}/>`,
  mapruler: (o, ln, C) => `<path d="M-110 -90 L-30 -100 L40 -84 L110 -96 L110 90 L40 100 L-30 86 L-110 96 Z" ${o(C.cream)}/><path d="M-30 -100 L-30 86 M40 -84 L40 100" ${ln(2, C.grey)}/>
    <path d="M-40 -60 Q20 -70 40 -30 Q50 0 20 30 Q0 70 -10 80 Q-30 40 -50 0 Q-60 -40 -40 -60 Z" ${o(C.green)}/>${T(-2, 10, 44, C.white, "?")}
    <g transform="translate(60 20) rotate(70)"><rect x="-80" y="-12" width="160" height="24" ${o(C.yellow)}/>${Array.from({ length: 15 }, (_, i) => `<path d="M${-70 + i * 10} -12 L${-70 + i * 10} ${i % 2 ? -4 : 0}" ${ln(2)}/>`).join("")}</g>`,
  greenland: (o, ln, C) => `<path d="M-140 60 Q-70 50 0 60 T140 60 L140 100 L-140 100 Z" ${o(C.blue)}/><path d="M-80 60 Q-100 -20 -60 -60 Q-10 -100 40 -60 Q90 -30 70 60 Z" ${o(C.white)}/><path d="M-60 -60 L-40 -30 M10 -80 L0 -40 M50 -50 L30 -20" ${ln(3, C.sky)}/>
    <path d="M90 60 L104 20 L120 60 Z" ${o(C.sky, 3)}/><g transform="translate(-100 30)"><path d="M0 10 L30 10 L20 24 L6 24 Z" ${o(C.red, 3)}/></g><path d="M-130 -90 Q-80 -110 -40 -100" ${ln(4, C.green)}/>`,
  boot: (o, ln, C) => `<path d="M-40 -100 L40 -100 L40 30 Q100 30 110 70 L110 90 L-40 90 Z" ${o(C.brown)}/><path d="M-40 -100 L40 -100 L40 -80 L-40 -80 Z" ${o(C.dark, 4)}/>${[-60, -40, -20, 0].map((y) => `<path d="M-10 ${y} L10 ${y + 10} M10 ${y} L-10 ${y + 10}" ${ln(3, C.cream)}/>`).join("")}<path d="M-46 90 L116 90" ${ln(12)}/><path d="M60 50 Q80 46 96 56" ${ln(3, C.cream)}/>`,
  reef: (o, ln, C) => oval("rf", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.teal}"/><path d="M-140 70 Q0 50 140 70 L140 120 L-140 120 Z" fill="${C.yellow}"/>
    <path d="M-90 70 L-90 10 M-90 30 L-110 0 M-90 20 L-70 -10" ${ln(10, C.pink)}/><path d="M60 70 Q50 30 70 10 Q90 30 80 70" ${o(C.orange, 4)}/><circle cx="0" cy="56" r="20" ${o(C.purple, 4)}/>
    ${[[-20, -40, C.orange, 1], [60, -60, C.yellow, -1], [-90, -70, C.blue, 1]].map(([x, y, c, f]) => `<g transform="translate(${x} ${y}) scale(${f} 1)"><ellipse rx="22" ry="13" ${o(c, 3)}/><path d="M-20 0 L-36 -12 L-36 12 Z" ${o(c, 3)}/><circle cx="10" cy="-3" r="3" fill="#000"/></g>`).join("")}`),
  beachsun: (o, ln, C) => oval("bch", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.orange}"/><circle cy="10" r="56" fill="${C.yellow}"/><rect x="-140" y="10" width="280" height="50" fill="${C.blue}"/><path d="M-140 60 Q0 40 140 60 L140 120 L-140 120 Z" fill="${C.cream}"/>
    <path d="M-90 30 q20 -8 40 0 M40 40 q20 -8 40 0" ${ln(3, C.white)}/><path d="M80 110 L90 40" ${ln(6, C.brown)}/><path d="M90 40 Q60 30 40 50 M90 40 Q120 30 130 50 M90 40 Q90 10 70 0" ${ln(8, C.green)}/>`),
  croc: (o, ln, C) => oval("crc", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.teal}"/><path d="M-140 -60 Q0 -80 140 -60 L140 -120 L-140 -120 Z" fill="${C.green}"/>
    <path d="M-120 20 Q-60 0 0 10 L90 0 Q120 6 110 20 Q60 26 0 26 Q-60 34 -120 20 Z" ${o(C.green)}/>${[-80, -50, -20, 10].map((x) => `<path d="M${x} 10 l8 -12 l8 12" ${o(C.green, 3)}/>`).join("")}<circle cx="60" cy="-2" r="8" ${o(C.yellow, 3)}/><circle cx="60" cy="-2" r="3" fill="#000"/>
    <path d="M70 18 l6 6 l6 -6 l6 6 l6 -6" ${ln(2, C.white)}/><path d="M-140 40 q40 -10 80 0 T20 40 T100 40" ${ln(3, C.white)}/>`),
  steeples: (o, ln, C) => `${[[-80, 40, 90], [0, 0, 130], [80, 50, 80]].map(([x, h, s]) => `<g transform="translate(${x} 0)"><rect x="-26" y="${100 - s}" width="52" height="${s}" ${o(C.cream)}/><path d="M-30 ${100 - s} L0 ${40 - s} L30 ${100 - s} Z" ${o(C.grey)}/><path d="M0 ${40 - s} L0 ${20 - s} M-8 ${28 - s} L8 ${28 - s}" ${ln(4)}/><path d="M-10 100 L-10 80 Q0 66 10 80 L10 100" ${o(C.brown, 3)}/><circle cy="${120 - s}" r="9" ${o(C.sky, 3)}/></g>`).join("")}`,
  rangecoast: (o, ln, C) => oval("rng", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.yellow}"/><path d="M60 -120 Q40 0 70 120 L140 120 L140 -120 Z" fill="${C.blue}"/>
    ${[-90, -50, -10, 30, 70].map((y, i) => `<path d="M${-10 + i * 4} ${y + 30} L${10 + i * 4} ${y - 10} L${30 + i * 4} ${y + 30} Z" ${o(C.green, 3)}/>`).join("")}<path d="M90 -60 q14 -6 28 0 M84 40 q14 -6 28 0" ${ln(3, C.white)}/>`),
  bagpipes: (o, ln, C) => `<ellipse cx="-10" cy="30" rx="70" ry="50" transform="rotate(-20 -10 30)" ${o(C.red)}/>${[-40, -10, 20, 50].map((x, i) => `<path d="M${x} 30 L${x} -60" stroke="${C.dark}" stroke-width="2" fill="none"/>`).join("")}
    <path d="M-60 -10 L-60 -110 M-30 -20 L-20 -110 M0 -10 L20 -100" ${ln(12)}/><path d="M-60 -10 L-60 -110 M-30 -20 L-20 -110 M0 -10 L20 -100" ${ln(7, C.brown)}/><path d="M40 60 L70 120" ${ln(10)}/><path d="M40 60 L70 120" ${ln(6, C.brown)}/>
    ${[[-60, -110], [-20, -110], [20, -100]].map(([x, y]) => `<rect x="${x - 7}" y="${y - 6}" width="14" height="10" ${o(C.white, 2)}/>`).join("")}<path d="M-60 20 L40 -10 M-50 50 L50 20 M-40 74 L54 44" ${ln(3, C.green)}/>`,
  shamrock: (o, ln, C) => `<path d="M0 10 Q10 60 40 100" ${ln(8, C.green)}/>${[0, 120, 240].map((a) => `<g transform="rotate(${a}) translate(0 -46)"><circle cx="-18" cy="0" r="24" ${o(C.green)}/><circle cx="18" cy="0" r="24" ${o(C.green)}/><path d="M-30 4 Q0 50 30 4 Z" fill="${C.green}"/></g>`).join("")}<circle r="10" ${o(C.green, 3)}/>
    <g transform="translate(90 50) scale(.6)"><path d="M-40 60 L-40 -60 Q20 -80 40 -20 L40 60 Z" ${o(C.gold)}/>${[-28, -14, 0, 14, 28].map((x) => `<path d="M${x} 56 L${x} ${-40 + Math.abs(x)}" ${ln(2)}/>`).join("")}</g>`,
  twoshores: (o, ln, C) => oval("tws", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.blue}"/><path d="M-140 -120 L-140 120 L-80 120 Q-60 40 -90 0 Q-60 -60 -90 -120 Z" fill="${C.yellow}"/><path d="M140 -120 L140 120 L100 120 Q60 60 90 20 Q70 -40 110 -120 Z" fill="${C.green}"/>
    ${[[-20, -60], [10, 0], [-10, 60]].map(([x, y]) => `<path d="M${x - 20} ${y} q10 -8 20 0 t20 0" ${ln(3, C.white)}/>`).join("")}${T(0, 34, 70, C.white, "?")}`),
  medsail: (o, ln, C) => oval("med", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><circle cx="70" cy="-60" r="26" fill="${C.yellow}"/><rect x="-140" y="10" width="280" height="110" fill="${C.blue}"/><path d="M-140 10 L-110 -20 L-80 0 L-50 -16 L-20 10 Z" fill="${C.cream}"/>${[-110, -80, -50].map((x) => `<rect x="${x}" y="-16" width="14" height="14" fill="${C.white}" stroke="${C.dark}" stroke-width="2"/>`).join("")}
    <path d="M10 40 L90 40 L80 56 L20 56 Z" ${o(C.brown, 3)}/><path d="M50 40 L50 -40" ${ln(3)}/><path d="M52 -36 L90 30 L52 30 Z" ${o(C.white, 3)}/><path d="M-120 80 q20 -8 40 0 M0 90 q20 -8 40 0" ${ln(3, C.white)}/>`),
  lakeboat: (o, ln, C) => oval("lkb", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.orange}"/><rect x="-140" y="-10" width="280" height="130" fill="${C.teal}"/><path d="M-140 -10 Q-100 -30 -60 -10 L-140 -10 Z M140 -10 Q110 -26 80 -10 Z" fill="${C.green}"/>
    <path d="M-60 40 L40 40 L30 56 L-50 56 Z" ${o(C.brown, 3)}/><path d="M-10 40 L-10 -40" ${ln(3)}/><path d="M-10 -36 L30 30 L-10 30 Z" ${o(C.white, 3)}/><g transform="translate(70 70)"><ellipse rx="26" ry="12" ${o(C.grey, 3)}/><circle cx="-14" cy="-10" r="4" ${o(C.grey, 2)}/><circle cx="-2" cy="-10" r="4" ${o(C.grey, 2)}/></g>`),
  crowd2: (o, ln, C) => `${[0, 1, 2].map((r) => Array.from({ length: 7 - r }, (_, i) => { const x = -96 + r * 16 + i * 32, y = 90 - r * 44; const c = [C.red, C.green, C.yellow, C.blue, C.orange, C.purple, C.teal][(i + r * 2) % 7]; return `<path d="M${x - 16} ${y + 20} Q${x - 16} ${y - 4} ${x} ${y - 4} Q${x + 16} ${y - 4} ${x + 16} ${y + 20} Z" ${o(c, 3)}/><circle cx="${x}" cy="${y - 16}" r="12" ${o(C.brown, 3)}/>`; }).reverse().join("")).reverse().join("")}${T(0, -80, 50, C.white, "?")}`,
  vicfalls: (o, ln, C) => oval("vfl", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.green}"/><rect x="-140" y="-40" width="280" height="160" fill="${C.brown}"/>${Array.from({ length: 14 }, (_, i) => `<path d="M${-130 + i * 20} -40 L${-130 + i * 20} 70" ${ln(12, C.sky)}/>`).join("")}
    <path d="M-140 60 Q0 40 140 60 L140 120 L-140 120 Z" fill="${C.white}" stroke="${C.dark}" stroke-width="3"/>${[C.red, C.orange, C.yellow, C.green, C.blue].map((c, i) => `<path d="M-90 80 A${110 - i * 8} ${110 - i * 8} 0 0 1 ${130 - i * 16} 80" fill="none" stroke="${c}" stroke-width="6" opacity=".9"/>`).join("")}`),
  tepui: (o, ln, C) => oval("tpu", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-120 120 L-100 -60 L60 -70 L90 120 Z" fill="${C.brown}" stroke="${C.dark}" stroke-width="4"/><path d="M-100 -60 L60 -70 L56 -80 L-96 -74 Z" fill="${C.green}" stroke="${C.dark}" stroke-width="3"/>
    <path d="M10 -66 L14 90" ${ln(10, C.white)}/><path d="M14 90 m-20 0 a20 10 0 1 0 40 0 a20 10 0 1 0 -40 0" fill="${C.white}" stroke="${C.dark}" stroke-width="3"/><rect x="-140" y="96" width="280" height="30" fill="${C.green}"/>`),
  border: (o, ln, C) => oval("brd", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-140 40 L-80 -40 L-40 10 L20 -60 L80 0 L140 -40 L140 120 L-140 120 Z" fill="${C.green}"/><path d="M-80 -40 L-70 -26 L-90 -26 Z M20 -60 L32 -44 L8 -44 Z" fill="${C.white}"/>
    <path d="M-140 60 L140 60" fill="none" stroke="${C.dark}" stroke-width="5" stroke-dasharray="14 10"/>${[-100, -40, 20, 80].map((x) => `<path d="M${x} 60 L${x} 30" ${ln(5)}/><rect x="${x - 10}" y="24" width="20" height="10" ${o(C.white, 2)}/>`).join("")}`),
  fuji: (o, ln, C) => `<circle cx="80" cy="-60" r="24" ${o(C.red)}/><path d="M-130 90 L-30 -60 Q0 -70 30 -60 L130 90 Z" ${o(C.blue)}/><path d="M-30 -60 Q0 -70 30 -60 L50 -30 L30 -20 L14 -36 L0 -16 L-16 -36 L-34 -20 L-50 -30 Z" ${o(C.white)}/>
    <path d="M-130 60 Q-90 40 -60 56 M60 50 Q100 36 130 50" ${ln(4, C.white)}/><path d="M-120 -40 Q-90 -56 -70 -40" ${ln(3, C.white)}/>`,
  petra: (o, ln, C) => `<path d="M-130 -120 L-130 100 L130 100 L130 -120" fill="${C.orange}" stroke="${C.dark}" stroke-width="5"/><path d="M-80 100 L-80 10 L80 10 L80 100 M-90 10 L0 -20 L90 10 M-60 -20 L-60 -100 L60 -100 L60 -20 M-20 -40 L-20 -110 L20 -110 L20 -40" ${o(C.pink)}/>
    ${[-60, -30, 30, 60].map((x) => `<path d="M${x} 100 L${x} 14" ${ln(5)}/>`).join("")}<path d="M-14 100 L-14 50 L14 50 L14 100 Z" ${o(C.dark, 3)}/><path d="M-50 -100 Q0 -126 50 -100" ${ln(4)}/>`,
  bigapple: (o, ln, C) => `<path d="M-120 100 L-120 40 L-90 40 L-90 0 L-60 0 L-60 60 L60 60 L60 -10 L90 -10 L90 30 L120 30 L120 100 Z" ${o(C.grey)}/><path d="M0 40 Q-80 50 -70 -20 Q-60 -80 0 -60 Q60 -80 70 -20 Q80 50 0 40 Z" ${o(C.red)}/><path d="M0 -60 Q4 -90 16 -100" ${ln(6, C.brown)}/>${leaf(o, C, 10, -84, -30, 1.4)}<path d="M-40 -30 Q-36 -50 -20 -54" ${ln(5, C.white)}/>`,
  tajdome: (o, ln, C) => `<rect x="-130" y="80" width="260" height="20" ${o(C.cream)}/><rect x="-70" y="-10" width="140" height="90" ${o(C.white)}/><path d="M-20 80 L-20 30 Q0 6 20 30 L20 80 Z" ${o(C.sky, 3)}/>
    <path d="M-50 -10 Q-60 -60 0 -90 Q60 -60 50 -10 Z" ${o(C.white)}/><path d="M0 -90 L0 -116" ${ln(4, C.gold)}/>${[-110, 110].map((x) => `<rect x="${x - 7}" y="-60" width="14" height="140" ${o(C.white, 3)}/><path d="M${x - 9} -60 Q${x} -80 ${x + 9} -60" ${o(C.white, 3)}/>`).join("")}${[-60, 60].map((x) => `<path d="M${x - 14} -10 Q${x} -30 ${x + 14} -10" ${o(C.white, 3)}/>`).join("")}`,
  bactrian: (o, ln, C) => `<path d="M-140 80 Q-60 60 0 80 Q60 100 140 70 L140 110 L-140 110 Z" ${o(C.yellow)}/><g transform="translate(-10 10)"><path d="M-70 20 Q-70 -30 -40 -40 Q-24 -10 -10 -40 Q10 -30 20 -40 Q40 -10 50 -10 L80 -50 Q100 -60 104 -40 L60 30 Z" ${o(C.brown)}/><path d="M-60 20 L-60 70 M-36 24 L-36 70 M30 24 L30 70 M50 20 L50 70" ${ln(9)}/><circle cx="96" cy="-46" r="3" fill="#000"/></g><circle cx="80" cy="-80" r="22" ${o(C.yellow)}/>`,
  atacama: (o, ln, C) => `<path d="M-130 30 L130 30 L130 100 L-130 100 Z" ${o(C.orange)}/>${[[-100, 40, -60, 70], [-40, 50, 20, 90], [40, 40, 90, 80], [-80, 80, -20, 96]].map(([a, b, c, d]) => `<path d="M${a} ${b} L${(a + c) / 2} ${(b + d) / 2 + 6} L${c} ${d}" ${ln(3, C.brown)}/>`).join("")}
    <g transform="translate(-70 0)"><rect x="-10" y="-60" width="20" height="90" rx="10" ${o(C.green)}/><path d="M-10 -10 L-30 -10 L-30 -40 M10 0 L30 0 L30 -30" ${ln(10, C.green)}/></g>
    <g transform="translate(70 -10)"><path d="M-34 40 L-34 0 A34 34 0 0 1 34 0 L34 40 Z" ${o(C.white)}/><path d="M-6 -32 L6 -32 L6 0 L-6 0 Z" ${o(C.dark, 3)}/></g>${[[-110, -90], [0, -110], [110, -96], [40, -70]].map(([x, y]) => `<path d="${star(x, y, 7)}" fill="${C.white}"/>`).join("")}`,
  bonjour: (o, ln, C) => `<path d="M-120 -90 L100 -90 Q120 -90 120 -70 L120 0 Q120 20 100 20 L-20 20 L-60 60 L-50 20 L-100 20 Q-120 20 -120 0 L-120 -70 Q-120 -90 -100 -90 Z" ${o(C.white)}/>${T(0, -22, 40, C.dark, "Bonjour!")}
    <g transform="translate(60 80) scale(.5)"><path d="M0 -60 L10 -30 L40 -40 L30 -10 L60 0 L30 10 L36 40 L6 30 L0 60 L-6 30 L-36 40 L-30 10 L-60 0 L-30 -10 L-40 -40 L-10 -30 Z" ${o(C.red)}/></g>`,
  usapins: (o, ln, C) => `<path d="M-120 -60 L-40 -70 L40 -60 L110 -70 L120 -10 L90 30 L100 70 L50 80 L0 70 L-50 80 L-100 60 L-120 20 Z" ${o(C.cream)}/>
    ${[[-80, -30, C.red], [-20, 10, C.blue], [40, -30, C.green], [80, 30, C.orange], [-60, 50, C.purple], [10, 60, C.yellow]].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><path d="M0 0 Q-14 -14 -14 -24 A14 14 0 1 1 14 -24 Q14 -14 0 0 Z" ${o(c, 3)}/><circle cy="-24" r="5" fill="${C.white}"/></g>`).join("")}${T(0, -82, 40, C.white, "?")}`,
  moose: (o, ln, C) => `<path d="M-130 90 L-60 -40 L0 40 L60 -70 L130 90 Z" ${o(C.white)}/><path d="M60 -70 L40 -36 L80 -36 Z" fill="${C.sky}"/>
    <g transform="translate(-20 30)"><ellipse rx="56" ry="28" ${o(C.brown)}/><path d="M40 -10 L60 -40" ${ln(22)}/><path d="M40 -10 L60 -40" ${ln(14, C.brown)}/><path d="M60 -50 L96 -40 L96 -24 L64 -26 Z" ${o(C.brown)}/><path d="M60 -50 Q40 -80 30 -70 Q44 -90 70 -66 Q90 -96 100 -80 Q90 -70 74 -54" ${o(C.cream, 3)}/><path d="M-36 20 L-36 60 M-14 22 L-14 60 M20 22 L20 60 M40 20 L40 60" ${ln(8)}/></g>`,
  islands: (o, ln, C) => oval("isl", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.blue}"/>${[[-90, -60, 30, 12], [-30, -80, 16, 8], [40, -60, 40, 14], [100, -80, 14, 8], [-100, 0, 18, 8], [-40, 0, 44, 14], [40, 10, 20, 8], [100, 0, 30, 12], [-80, 60, 26, 10], [-10, 70, 16, 8], [50, 60, 36, 12], [110, 60, 14, 7], [-20, -40, 10, 5], [70, -20, 10, 5], [10, 40, 10, 5]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${C.green}" stroke="${C.dark}" stroke-width="3"/>`).join("")}`),
  canal: (o, ln, C) => oval("cnl", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.green}"/><rect x="-140" y="-20" width="280" height="80" fill="${C.blue}"/><path d="M-140 -20 L140 -20 M-140 60 L140 60" ${ln(6, C.grey)}/>
    <path d="M-100 0 L60 0 L80 30 L60 50 L-100 50 Z" ${o(C.red)}/>${[-80, -50, -20, 10].map((x, i) => `<rect x="${x}" y="-24" width="26" height="24" fill="${[C.yellow, C.blue, C.orange, C.green][i]}" stroke="${C.dark}" stroke-width="3"/>`).join("")}<path d="M100 -20 L100 60 M120 -20 L120 60" ${ln(8, C.brown)}/>`),
  equator: (o, ln, C) => `<circle r="96" ${o(C.blue)}/><path d="M-60 -60 Q-20 -86 30 -70 Q20 -30 -30 -24 Z M10 20 Q50 10 70 40 Q40 70 20 60 Z" ${o(C.green, 3)}/>${[-60, -30, 30, 60].map((y) => `<ellipse cy="${y}" rx="${Math.sqrt(96 * 96 - y * y).toFixed(0)}" ry="8" fill="none" stroke="${C.sky}" stroke-width="2"/>`).join("")}
    <ellipse rx="96" ry="12" fill="none" stroke="${C.red}" stroke-width="6"/>${[[-110, -90], [110, -80], [-100, 90], [104, 84]].map(([x, y]) => `<path d="${star(x, y, 7)}" fill="${C.white}"/>`).join("")}`,
  bull: (o, ln, C) => `<circle cx="0" cy="-80" r="24" ${o(C.yellow)}/><path d="M0 -112 L0 -124 M30 -80 L42 -80 M-30 -80 L-42 -80" ${ln(4, C.yellow)}/><path d="M-130 90 L130 90" ${ln(5)}/><rect x="-60" y="70" width="120" height="20" ${o(C.grey)}/>
    <g transform="translate(-10 30)"><ellipse rx="60" ry="30" ${o(C.brown)}/><path d="M50 -20 L80 -20 Q100 0 80 20 L50 16 Z" ${o(C.brown)}/><path d="M66 -20 Q60 -44 46 -40 M78 -20 Q90 -44 100 -38" ${ln(6, C.cream)}/><path d="M-40 22 L-40 40 M-14 26 L-14 40 M20 26 L20 40 M40 22 L40 40" ${ln(9)}/><circle cx="76" cy="-6" r="3" fill="#000"/></g>`,
  hoop: (o, ln, C) => `<path d="M-100 100 L-100 -60" ${ln(10, C.grey)}/><rect x="-110" y="-110" width="120" height="80" rx="6" ${o(C.white)}/><rect x="-74" y="-90" width="44" height="34" fill="none" stroke="${C.red}" stroke-width="4"/>
    <ellipse cx="-30" cy="-50" rx="40" ry="10" fill="none" stroke="${C.orange}" stroke-width="6"/><path d="M-66 -48 L-56 0 M-46 -44 L-40 0 M-14 -44 L-20 0 M6 -48 L-4 0 M-56 0 L-4 0" ${ln(2, C.white)}/>
    <g transform="translate(70 50)"><circle r="40" ${o(C.orange)}/><path d="M-40 0 L40 0 M0 -40 L0 40 M-28 -28 Q0 0 -28 28 M28 -28 Q0 0 28 28" ${ln(3)}/></g>`,
  volley: (o, ln, C) => `<path d="M-130 20 L130 20" ${ln(5)}/><rect x="-130" y="20" width="260" height="40" fill="none" stroke="${C.dark}" stroke-width="4"/>${Array.from({ length: 13 }, (_, i) => `<path d="M${-120 + i * 20} 20 L${-120 + i * 20} 60" ${ln(2, C.white)}/>`).join("")}<path d="M-130 40 L130 40" ${ln(2, C.white)}/><path d="M-130 20 L-130 110 M130 20 L130 110" ${ln(8, C.grey)}/>
    <g transform="translate(30 -60)"><circle r="40" ${o(C.white)}/><path d="M-30 -26 Q0 -10 10 38 M-38 10 Q0 6 34 -22 M10 -40 Q0 0 38 14" ${ln(4, C.yellow)}/></g>`,
  oldcricket: (o, ln, C) => `<g transform="translate(-40 0) rotate(-20)"><path d="M-10 -110 L10 -110 L10 -40 Q30 40 20 100 L-20 100 Q-30 40 -10 -40 Z" ${o(C.cream)}/><rect x="-8" y="-110" width="16" height="40" ${o(C.brown, 3)}/></g>
    <circle cx="60" cy="60" r="24" ${o(C.red)}/><path d="M42 44 Q60 60 78 76" ${ln(3, C.white)}/><g transform="translate(70 -50)"><rect x="-30" y="-50" width="60" height="70" ${o(C.dark)}/><ellipse cy="20" rx="50" ry="10" ${o(C.dark)}/><rect x="-30" y="0" width="60" height="10" fill="${C.red}"/></g>`,
  birdiecard: (o, ln, C) => `<rect x="-120" y="-90" width="140" height="180" rx="6" ${o(C.white)}/>${[-60, -30, 0, 30, 60].map((y) => `<path d="M-120 ${y} L20 ${y}" ${ln(2, C.grey)}/>`).join("")}<path d="M-60 -90 L-60 90 M-20 -90 L-20 90" ${ln(2, C.grey)}/>
    ${T(-40, 22, 36, C.red, "?")}<g transform="translate(-50 -60)"><circle r="12" fill="none" stroke="${C.red}" stroke-width="3"/></g>
    <path d="M70 100 L70 -60" ${ln(5)}/><path d="M70 -60 L120 -44 L70 -28 Z" ${o(C.red, 3)}/><ellipse cx="70" cy="100" rx="40" ry="10" ${o(C.green, 3)}/><circle cx="40" cy="80" r="10" ${o(C.white, 3)}/>`,
  eaglecard: (o, ln, C) => `<path d="M-130 90 Q0 60 130 90 L130 110 L-130 110 Z" ${o(C.green)}/><path d="M100 90 L100 -40" ${ln(5)}/><path d="M100 -40 L60 -26 L100 -12 Z" ${o(C.yellow, 3)}/><ellipse cx="100" cy="90" rx="14" ry="5" fill="#000"/>
    <path d="M-110 80 Q-40 -120 90 84" fill="none" stroke="${C.white}" stroke-width="4" stroke-dasharray="8 8"/><circle cx="-110" cy="80" r="10" ${o(C.white, 3)}/>${T(-40, -50, 50, C.white, "?")}`,
  torch56: (o, ln, C) => `<rect x="-110" y="-110" width="140" height="200" rx="4" ${o(C.cream)}/><path d="M-110 50 L30 50" ${ln(3)}/>${T(-40, 80, 30, C.dark, "1956")}
    <g transform="translate(-40 -10)"><path d="M-14 -20 L14 -20 L6 50 L-6 50 Z" ${o(C.gold)}/><path d="M-14 -20 Q-20 -60 0 -80 Q4 -50 14 -60 Q24 -40 14 -20 Z" ${o(C.orange)}/><path d="M-4 -24 Q-8 -46 2 -56 Q6 -38 8 -24 Z" fill="${C.yellow}"/></g>
    <g transform="translate(80 20)"><circle r="40" ${o(C.gold)}/><circle r="30" fill="none" stroke="${C.cream}" stroke-width="2"/><path d="M-20 -60 L-10 -40 M20 -60 L10 -40" ${ln(8, C.red)}/></g>`,
  fireworks: (o, ln, C) => `${[[-70, -60, C.red, 40], [40, -80, C.yellow, 46], [90, -10, C.blue, 30], [-110, 0, C.green, 26]].map(([x, y, c, r]) => Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${(x + Math.cos(a) * r * .3).toFixed(0)} ${(y + Math.sin(a) * r * .3).toFixed(0)} L${(x + Math.cos(a) * r).toFixed(0)} ${(y + Math.sin(a) * r).toFixed(0)}" ${ln(4, c)}/>`; }).join("")).join("")}
    <path d="M-130 100 L-110 40 Q0 10 110 40 L130 100 Z" ${o(C.grey)}/><path d="M-110 40 Q0 70 110 40" ${ln(4)}/>${[-70, -30, 10, 50, 90].map((x) => `<path d="M${x} 60 L${x} 100" ${ln(3)}/>`).join("")}`,
  wcball: (o, ln, C) => `${[[-100, -80, C.yellow], [-60, -110, C.green], [80, -100, C.blue], [110, -60, C.yellow], [-110, -20, C.blue], [100, 0, C.green], [0, -120, C.yellow]].map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="14" height="8" transform="rotate(${i * 30} ${x} ${y})" ${o(c, 2)}/>`).join("")}
    <circle cy="20" r="76" ${o(C.white)}/><path d="${star(0, 20, 26, 5, .8)}" ${o(C.dark, 3)}/>${[0, 72, 144, 216, 288].map((a) => `<path d="M0 -6 L0 -42" transform="translate(0 20) rotate(${a})" ${ln(3)}/><path d="${star(0, -60, 16, 5, .8)}" transform="translate(0 20) rotate(${a})" fill="${C.dark}"/>`).join("")}`,
  wctrophy: (o, ln, C) => `<path d="M-40 100 L40 100 L30 60 L-30 60 Z" ${o(C.green)}/><path d="M-26 60 Q-50 0 -20 -30 Q-50 -60 -30 -100 Q0 -120 30 -100 Q50 -60 20 -30 Q50 0 26 60 Z" ${o(C.gold)}/><circle cy="-80" r="26" ${o(C.yellow, 4)}/>
    <path d="M-10 -20 Q0 0 10 -20 M-16 20 Q0 40 16 20" ${ln(3, C.brown)}/><path d="${star(-90, -80, 16)}" ${o(C.yellow, 3)}/>${T(90, -50, 60, C.white, "?")}`,
  grasscourt: (o, ln, C) => oval("grs", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.green}"/>${[-90, -30, 30, 90].map((x, i) => `<rect x="${x - 30}" y="-120" width="60" height="240" fill="${i % 2 ? C.green : C.teal}" opacity=".5"/>`).join("")}
    <path d="M-110 -80 L110 -80 L110 80 L-110 80 Z M-110 0 L110 0 M0 -50 L0 50 M-110 -50 L110 -50 M-110 50 L110 50" fill="none" stroke="${C.white}" stroke-width="4"/>
    <g transform="translate(60 30)"><path d="M-26 0 L26 0 Q24 30 0 32 Q-24 30 -26 0 Z" ${o(C.white)}/>${[[-10, -6], [8, -8], [0, -14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" ${o(C.red, 3)}/>`).join("")}<ellipse cx="0" cy="0" rx="24" ry="5" fill="${C.cream}"/></g>`),
  hotball: (o, ln, C) => `<circle cx="60" cy="-60" r="40" ${o(C.yellow)}/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 -50 L0 -66" transform="translate(60 -60) rotate(${a})" ${ln(5, C.yellow)}/>`).join("")}
    <g transform="translate(-40 30)"><circle r="56" ${o(C.yellow)}/><path d="M-50 -24 Q0 -10 -10 54 M50 24 Q0 10 10 -54" ${ln(4, C.white)}/></g><path d="M20 90 q-10 -20 0 -40 M50 100 q-10 -20 0 -40" ${ln(4, C.orange)}/>`,
  diamond: (o, ln, C) => `<path d="M0 110 L-120 -10 Q0 -140 120 -10 Z" ${o(C.green)}/><path d="M0 80 L-60 20 L0 -40 L60 20 Z" ${o(C.orange)}/>${[[0, 80], [-60, 20], [0, -40], [60, 20]].map(([x, y]) => `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" transform="rotate(45 ${x} ${y})" ${o(C.white, 3)}/>`).join("")}<circle cy="20" r="10" ${o(C.cream, 3)}/>`,
  furled: (o, ln, C) => `<path d="M-130 100 L130 100" ${ln(5)}/><path d="M-60 100 L-60 -110" ${ln(8, C.grey)}/><circle cx="-60" cy="-114" r="8" ${o(C.gold, 3)}/>
    <path d="M-56 -100 Q-20 -110 0 -90 Q-20 -70 -10 -30 Q-30 -40 -56 -36 Z" ${o(C.white)}/><path d="M-50 -90 Q-30 -80 -24 -50" ${ln(3, C.grey)}/>${T(50, 10, 90, C.white, "?")}`,
  greenjacket: (o, ln, C) => `<path d="M0 -100 Q14 -100 14 -88 Q14 -80 0 -76" ${ln(5, C.grey)}/><path d="M-90 -50 L0 -76 L90 -50" ${ln(6, C.brown)}/>
    <path d="M-70 -56 L-24 -74 L0 -20 L24 -74 L70 -56 L90 90 L-90 90 Z" ${o(C.green)}/><path d="M-24 -74 L0 -20 L24 -74" ${ln(4)}/><path d="M0 -20 L0 90" ${ln(4)}/><circle cx="-10" cy="10" r="5" ${o(C.gold, 2)}/><circle cx="-10" cy="40" r="5" ${o(C.gold, 2)}/><rect x="-60" y="-30" width="26" height="22" ${o(C.yellow, 3)}/>
    ${[[100, 70], [-110, 60], [110, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" ${o(C.pink, 3)}/>`).join("")}`,
  whistle: (o, ln, C) => `<g transform="rotate(-15)"><path d="M-80 -20 L40 -20 L40 -40 L70 -40 L70 -20 Q90 -20 90 10 Q90 50 50 50 Q10 50 10 20 L-80 20 Z" ${o(C.grey)}/><circle cx="50" cy="12" r="18" ${o(C.white, 3)}/><path d="M-80 0 L-130 40" ${ln(5, C.red)}/></g>
    ${[[-60, 70], [10, 90], [80, 80], [-100, -60]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="22" ry="10" fill="${C.brown}"/>`).join("")}<path d="M100 -70 q16 -10 30 0 M96 -100 q24 -16 44 0" ${ln(4, C.white)}/>`,
  scoreboard: (o, ln, C) => `<rect x="-120" y="-90" width="240" height="140" rx="8" ${o(C.dark)}/><rect x="-104" y="-74" width="208" height="50" ${o(C.green, 3)}/>${T(0, -36, 34, C.yellow, "99.94")}${T(0, 20, 22, C.white, "AVERAGE")}
    <g transform="translate(-60 80) rotate(-60)"><rect x="-6" y="-40" width="12" height="30" ${o(C.brown, 3)}/><path d="M-12 -10 L12 -10 L14 50 L-14 50 Z" ${o(C.cream)}/></g><circle cx="80" cy="90" r="14" ${o(C.red)}/>`,
  goldstack: (o, ln, C) => oval("gst", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.blue}"/>${[-60, 0, 60].map((y) => `<path d="M-140 ${y} L140 ${y}" fill="none" stroke="${C.white}" stroke-width="4" stroke-dasharray="10 8"/>`).join("")}
    ${[[-60, -50], [-20, -60], [20, -50], [60, -60], [-40, 0], [0, -10], [40, 0], [-20, 50], [20, 40]].map(([x, y]) => `<path d="M${x - 10} ${y - 26} L${x} ${y - 8} L${x + 10} ${y - 26}" ${ln(4, C.red)}/><circle cx="${x}" cy="${y}" r="16" ${o(C.gold, 3)}/>`).join("")}`),
  torpedo: (o, ln, C) => oval("trp", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.blue}"/>${[-60, 60].map((y) => `<path d="M-140 ${y} L140 ${y}" fill="none" stroke="${C.red}" stroke-width="6" stroke-dasharray="14 8"/>`).join("")}
    <path d="M-140 10 Q-60 -10 0 0 Q-60 20 -140 20 Z" fill="${C.white}" opacity=".8"/><g transform="translate(40 0)"><path d="M-60 0 L40 -6 L50 6 L-60 10 Z" ${o(C.dark)}/><circle cx="56" cy="0" r="14" ${o(C.yellow)}/><path d="M30 -6 L70 -30 M20 8 L-10 30" ${ln(8)}/><rect x="56" y="-8" width="14" height="8" rx="3" ${o(C.sky, 2)}/></g>`),
  /* ---------- batch 8: sport, music (new) ---------- */
  trackrun: (o, ln, C) => oval("trk8", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.green}"/><path d="M-140 -40 Q0 -80 140 -40 L140 120 L-140 120 Z" fill="${C.red}"/>${[-20, 20, 60, 100].map((y) => `<path d="M-140 ${y} Q0 ${y - 40} 140 ${y}" ${ln(3, C.white)}/>`).join("")}
    <g transform="translate(-10 0)"><circle cx="20" cy="-70" r="14" ${o(C.brown, 3)}/><path d="M16 -54 L4 0 M10 -40 L40 -24 M10 -40 L-24 -50 M4 0 L34 30 L30 60 M4 0 L-30 20 L-50 10" ${ln(9)}/><path d="M16 -54 L4 0" ${ln(14, C.green)}/><path d="M16 -54 L4 0" fill="none" stroke="${C.yellow}" stroke-width="6"/></g>`),
  poollanes: (o, ln, C) => `<rect x="-120" y="-70" width="240" height="140" rx="6" ${o(C.sky)}/>${[-35, 0, 35].map((y) => `<path d="M-120 ${y} L120 ${y}" fill="none" stroke="${C.red}" stroke-width="5" stroke-dasharray="10 6"/>`).join("")}
    <path d="M-120 96 L120 96" ${ln(4)}/><path d="M-120 86 L-120 106 M120 86 L120 106" ${ln(4)}/>${T(0, 112, 30, C.white, "?")}<path d="M-100 -50 q10 -6 20 0 M40 20 q10 -6 20 0" ${ln(3, C.white)}/>`,
  tennisscore: (o, ln, C) => `<rect x="-120" y="-80" width="240" height="120" rx="8" ${o(C.dark)}/>${T(-60, 10, 60, C.yellow, "40")}${T(0, 4, 50, C.white, "–")}${T(60, 10, 60, C.yellow, "40")}
    <g transform="translate(-50 80)"><circle r="20" ${o(C.yellow)}/><path d="M-18 -8 Q0 0 -6 18 M18 8 Q0 0 6 -18" ${ln(3, C.white)}/></g><g transform="translate(60 76) rotate(30)"><ellipse rx="20" ry="26" ${o(C.white, 4)}/><rect x="-4" y="24" width="8" height="30" ${o(C.brown, 3)}/></g>`,
  haka: (o, ln, C) => `<path d="M-130 100 L130 100" ${ln(5, C.green)}/><g transform="rotate(-20)"><ellipse rx="70" ry="42" ${o(C.white)}/><path d="M-30 0 L30 0" ${ln(4)}/>${[-20, -10, 0, 10, 20].map((x) => `<path d="M${x} -6 L${x} 6" ${ln(3)}/>`).join("")}<path d="M-50 -26 Q-60 0 -50 26 M50 -26 Q60 0 50 26" ${ln(4, C.red)}/></g>
    ${[[-110, -70, -30], [-120, -30, -10], [110, -70, 30], [120, -30, 10], [-100, -100, -50], [100, -100, 50]].map(([x, y, r]) => `<path d="M0 -14 L0 14" transform="translate(${x} ${y}) rotate(${r})" ${ln(6, C.yellow)}/>`).join("")}
    ${[[-60, 80], [60, 80]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse rx="16" ry="8" ${o(C.brown, 3)}/><path d="M-24 0 L-34 0 M24 0 L34 0" ${ln(4, C.white)}/></g>`).join("")}`,
  stanleycup: (o, ln, C) => `<path d="M-50 100 L50 100 L40 40 L-40 40 Z" ${o(C.grey)}/>${[50, 64, 78].map((y) => `<path d="M-42 ${y} L42 ${y}" ${ln(2)}/>`).join("")}<rect x="-30" y="0" width="60" height="40" ${o(C.grey)}/><rect x="-20" y="-30" width="40" height="30" ${o(C.grey)}/>
    <path d="M-60 -60 L60 -60 Q56 -30 0 -26 Q-56 -30 -60 -60 Z" ${o(C.white)}/><ellipse cy="-60" rx="60" ry="10" ${o(C.grey, 4)}/>${[[-100, -80], [100, -60], [-90, 40], [96, 30]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4, C.white)}/>`).join("")}`,
  gridiron: (o, ln, C) => `<g transform="translate(-30 20) rotate(-30)"><ellipse rx="70" ry="40" ${o(C.brown)}/><path d="M-30 0 L30 0" ${ln(4, C.white)}/>${[-20, -10, 0, 10, 20].map((x) => `<path d="M${x} -6 L${x} 6" ${ln(3, C.white)}/>`).join("")}<path d="M-50 -24 Q-60 0 -50 24 M50 -24 Q60 0 50 24" ${ln(4, C.white)}/></g>
    <g transform="translate(80 -40)"><path d="M-6 60 L6 60 L4 0 L-4 0 Z" ${o(C.grey)}/><ellipse cy="-14" rx="16" ry="24" transform="rotate(30 0 -14)" ${o(C.grey)}/><rect x="-24" y="56" width="48" height="16" ${o(C.dark)}/></g>${T(80, -84, 40, C.white, "?")}`,
  gloves: (o, ln, C) => `${[[-50, 20, -15], [50, 10, 15]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-36 30 L-40 -20 Q-40 -60 0 -60 Q40 -60 40 -20 L36 30 Z" ${o(C.red)}/><path d="M-40 -10 Q-60 -20 -54 10 Q-48 30 -36 20" ${o(C.red)}/><rect x="-36" y="30" width="72" height="34" rx="4" ${o(C.white)}/><path d="M-20 -50 Q0 -56 16 -48" ${ln(4, C.white)}/></g>`).join("")}
    <path d="M-40 -90 L-50 -120 L-24 -104 L0 -124 L24 -104 L50 -120 L40 -90 Z" ${o(C.gold)}/>`,
  matchclock: (o, ln, C) => `<circle cx="-20" cy="-10" r="80" ${o(C.white)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 -70 L0 ${i % 3 ? -62 : -56}" transform="translate(-20 -10) rotate(${i * 30})" ${ln(4)}/>`).join("")}<path d="M-20 -10 L-20 -56 M-20 -10 L20 -10" ${ln(6)}/><circle cx="-20" cy="-10" r="6" fill="${C.dark}"/><rect x="-32" y="-104" width="24" height="16" rx="4" ${o(C.grey, 3)}/>
    <g transform="translate(80 70)"><circle r="34" ${o(C.white)}/><path d="${star(0, 0, 12, 5, .8)}" fill="${C.dark}"/>${[0, 72, 144, 216, 288].map((a) => `<path d="M0 -12 L0 -32" transform="rotate(${a})" ${ln(2)}/>`).join("")}</g>`,
  blackball: (o, ln, C) => oval("bbl", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.green}"/><g transform="translate(-20 -10)"><circle r="44" ${o(C.dark)}/><circle r="18" ${o(C.white, 3)}/>${T(0, 9, 24, C.dark, "?")}<circle cx="-18" cy="-20" r="8" fill="${C.white}" opacity=".6"/></g>
    <path d="M140 110 L40 30" ${ln(10, C.brown)}/><path d="M50 38 L40 30" ${ln(10, C.cream)}/><circle cx="-90" cy="70" r="16" ${o(C.red, 3)}/><circle cx="90" cy="-70" r="16" ${o(C.pink, 3)}/>`),
  spinball: (o, ln, C) => `<path d="M-120 100 L-90 -60 L90 -60 L120 100 Z" ${o(C.yellow)}/><path d="M-70 -60 L70 -60 M-30 60 L30 60" ${ln(3, C.white)}/>
    <g transform="translate(0 -10)"><circle r="26" ${o(C.red)}/><path d="M-22 -14 Q0 0 22 14" ${ln(3, C.white)}/></g><path d="M-80 -110 Q20 -100 0 -40" fill="none" stroke="${C.white}" stroke-width="4" stroke-dasharray="8 6"/><path d="M40 -20 A50 30 0 1 1 30 30" ${ln(4, C.white)}/><path d="M30 30 L28 14 L44 22 Z" ${o(C.white, 3)}/>
    <path d="M-10 64 L-10 100 M0 64 L0 100 M10 64 L10 100" ${ln(5, C.cream)}/>`,
  calendarbike: (o, ln, C) => `<rect x="-110" y="-100" width="150" height="150" rx="8" ${o(C.white)}/><rect x="-110" y="-100" width="150" height="34" rx="8" ${o(C.red)}/>${Array.from({ length: 21 }, (_, i) => `<rect x="${-100 + (i % 7) * 20}" y="${-56 + Math.floor(i / 7) * 34}" width="14" height="24" fill="${C.cream}" stroke="${C.dark}" stroke-width="2"/>`).join("")}
    <g transform="translate(70 60)"><circle r="44" fill="none" stroke="${C.dark}" stroke-width="10"/><circle r="44" fill="none" stroke="${C.grey}" stroke-width="5"/>${[0, 30, 60, 90, 120, 150].map((a) => `<path d="M0 -44 L0 44" transform="rotate(${a})" ${ln(2)}/>`).join("")}<circle r="6" ${o(C.yellow, 3)}/></g>`,
  bowlcup: (o, ln, C) => `<path d="M-110 -40 Q-110 50 0 60 Q110 50 110 -40 Z" ${o(C.grey)}/><ellipse cy="-40" rx="110" ry="20" ${o(C.white)}/><path d="M-80 0 Q0 30 80 0" ${ln(3, C.white)}/>
    <rect x="-24" y="60" width="48" height="16" ${o(C.grey)}/><rect x="-60" y="76" width="120" height="26" rx="4" ${o(C.dark)}/>${[[-70, -100, C.red], [-20, -110, C.blue], [30, -110, C.green], [80, -100, C.yellow]].map(([x, y, c]) => `<path d="M${x} ${y + 40} L${x} ${y}" ${ln(3)}/><path d="M${x} ${y} L${x + 30} ${y + 6} L${x} ${y + 14} Z" ${o(c, 3)}/>`).join("")}`,
  ewer: (o, ln, C) => `<path d="M-30 100 L30 100 L20 70 L-20 70 Z" ${o(C.grey)}/><path d="M-10 70 L-10 50 L10 50 L10 70" ${o(C.grey)}/><path d="M-40 50 Q-60 -20 -30 -60 L-20 -90 Q0 -110 40 -100 L20 -70 Q60 -20 40 50 Z" ${o(C.white)}/>
    <path d="M40 -20 Q90 -40 70 30 Q60 50 40 40" ${ln(6, C.grey)}/>${[-20, 0, 20].map((y) => `<path d="M-46 ${y} Q0 ${y + 10} 46 ${y}" ${ln(3, C.grey)}/>`).join("")}${[[-90, -60], [90, -80], [-80, 50]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4, C.white)}/>`).join("")}`,
  belt: (o, ln, C) => `<rect x="-130" y="50" width="260" height="50" ${o(C.green)}/><path d="M-130 75 L130 75" ${ln(2, C.white)}/>
    <path d="M-110 -10 Q0 -30 110 -10" ${ln(30)}/><path d="M-110 -10 Q0 -30 110 -10" ${ln(22, C.dark)}/><path d="M-20 -30 L20 -30 L24 0 L-24 0 Z" ${o(C.dark)}/><path d="M-10 0 L-40 70 M10 0 L40 70" ${ln(26)}/><path d="M-10 0 L-40 70 M10 0 L40 70" ${ln(18, C.dark)}/><path d="M-36 60 L-44 70 M36 60 L44 70" ${ln(6, C.red)}/>`,
  boardbreak: (o, ln, C) => `<path d="M-110 30 L-10 30 L-20 50 L-110 50 Z M10 30 L110 30 L110 50 L20 50 Z" ${o(C.yellow)}/><path d="M-10 30 L0 40 L-20 50 M10 30 L0 40 L20 50" ${ln(4)}/><path d="M-110 30 L-110 50 M110 30 L110 50" ${ln(5)}/>
    <path d="M-60 -10 L-40 -110 L-10 -110 L-30 -20 Z" ${o(C.white)}/><path d="M-20 -30 L40 -30 L50 -10 L-30 -4 Z" ${o(C.cream)}/>${[[0, 0], [30, 10], [-30, 10]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4, C.yellow)}/>`).join("")}<path d="M-40 -110 L-14 -110" ${ln(6, C.dark)}/>
    <path d="M-50 70 L-40 110 M50 70 L40 110" ${ln(10, C.grey)}/>`,
  behindpost: (o, ln, C) => `<path d="M-130 100 L130 100" ${ln(5, C.green)}/>${[[-90, 60], [-36, 0], [36, 0], [90, 60]].map(([x, h]) => `<path d="M${x} 100 L${x} ${-60 + h}" ${ln(10, C.white)}/>`).join("")}${[[-90, 60], [-36, 0], [36, 0], [90, 60]].map(([x, h]) => `<path d="M${x} 100 L${x} ${-60 + h}" fill="none" stroke="${C.dark}" stroke-width="10" stroke-opacity=".0"/><rect x="${x - 6}" y="${-60 + h}" width="12" height="${160 - h}" fill="${C.white}" stroke="${C.dark}" stroke-width="3"/>`).join("")}
    <g transform="translate(-62 -20) rotate(-30)"><ellipse rx="18" ry="12" ${o(C.red)}/><path d="M-6 0 L6 0" ${ln(2, C.white)}/></g><path d="M-62 60 Q-70 20 -62 -6" fill="none" stroke="${C.white}" stroke-width="3" stroke-dasharray="6 6"/>`,
  afloval: (o, ln, C) => `<ellipse rx="130" ry="96" ${o(C.green)}/><ellipse rx="118" ry="84" fill="none" stroke="${C.white}" stroke-width="3"/><circle r="20" fill="none" stroke="${C.white}" stroke-width="3"/><rect x="-30" y="-30" width="60" height="60" fill="none" stroke="${C.white}" stroke-width="3"/>
    <path d="M-118 -30 A50 50 0 0 1 -118 30 M118 -30 A50 50 0 0 0 118 30" fill="none" stroke="${C.white}" stroke-width="3"/>${T(0, 12, 34, C.white, "?")}<path d="M-130 -10 L-140 -10 M-130 10 L-140 10 M130 -10 L140 10" ${ln(4)}/>`,
  trygrounded: (o, ln, C) => `<path d="M-130 30 L130 30 L130 100 L-130 100 Z" ${o(C.green)}/><path d="M-130 50 L130 50" ${ln(5, C.white)}/>${[-60, 60].map((x) => `<path d="M${x} 50 L${x} -110 M${x} -30 L${-x} -30" ${ln(7, C.white)}/>`).join("")}
    <g transform="translate(0 62) rotate(-10)"><ellipse rx="30" ry="16" ${o(C.white)}/><path d="M-10 0 L10 0" ${ln(3)}/></g><path d="M-30 30 L-10 50 M30 30 L10 50" ${ln(10, C.brown)}/>${T(90, -60, 40, C.white, "+?")}`,
  rosewater: (o, ln, C) => `<circle r="96" ${o(C.grey)}/><circle r="76" fill="none" stroke="${C.white}" stroke-width="3"/><circle r="40" ${o(C.white, 3)}/>${Array.from({ length: 16 }, (_, i) => `<circle cx="0" cy="-86" r="5" transform="rotate(${i * 22.5})" fill="${C.white}"/>`).join("")}${Array.from({ length: 8 }, (_, i) => `<path d="M0 -48 L0 -70" transform="rotate(${i * 45})" ${ln(3)}/>`).join("")}<circle r="20" ${o(C.gold, 3)}/>`,
  pinsfly: (o, ln, C) => `<path d="M-130 100 L130 100" ${ln(5)}/>${[[-60, 20, -40], [-10, 0, -10], [40, 20, 30], [80, 50, 70], [0, 60, -80], [-90, 70, 20]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 -36 Q12 -36 10 -20 Q6 -10 12 10 Q16 30 0 34 Q-16 30 -12 10 Q-6 -10 -10 -20 Q-12 -36 0 -36 Z" ${o(C.white, 3)}/><path d="M-9 -14 L9 -14" ${ln(4, C.red)}/></g>`).join("")}
    <circle cx="-110" cy="10" r="22" ${o(C.purple)}/>${[[-70, -60], [50, -80], [110, -20]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4, C.yellow)}/>`).join("")}`,
  threex: (o, ln, C) => `<rect x="-120" y="-60" width="240" height="100" rx="6" ${o(C.white)}/>${[-80, -40, 0, 40, 80].map((x) => `<path d="M${x + 20} -60 L${x + 20} 40" ${ln(2, C.grey)}/>`).join("")}<path d="M-120 -20 L120 -20" ${ln(2, C.grey)}/>
    ${[-100, -60, -20].map((x) => `<path d="M${x - 12} -54 L${x + 12} -28 M${x + 12} -54 L${x - 12} -28" ${ln(5, C.red)}/>`).join("")}${T(-60, 24, 30, C.dark, "?")}<circle cx="70" cy="80" r="24" ${o(C.blue)}/><circle cx="62" cy="72" r="4" fill="${C.dark}"/><circle cx="76" cy="70" r="4" fill="${C.dark}"/><circle cx="70" cy="84" r="4" fill="${C.dark}"/>`,
  pommel: (o, ln, C) => `<path d="M-100 0 Q-110 -40 -70 -40 L70 -40 Q110 -40 100 0 Z" ${o(C.brown)}/><path d="M-30 -40 Q-30 -70 -14 -70 Q0 -70 0 -40 M14 -40 Q14 -70 30 -70 Q46 -70 46 -40" fill="none" stroke="${C.dark}" stroke-width="12"/><path d="M-30 -40 Q-30 -70 -14 -70 Q0 -70 0 -40 M14 -40 Q14 -70 30 -70 Q46 -70 46 -40" fill="none" stroke="${C.cream}" stroke-width="6"/>
    <path d="M-70 0 L-80 90 M70 0 L80 90 M-60 0 L-30 90 M60 0 L30 90" ${ln(8, C.grey)}/><rect x="-130" y="90" width="260" height="14" ${o(C.blue)}/>`,
  oldball: (o, ln, C) => `<circle r="70" ${o(C.brown)}/>${[-40, 0, 40].map((x) => `<path d="M${x} -64 Q${x * 1.4} 0 ${x} 64" ${ln(3)}/>`).join("")}<path d="M-12 -40 L12 -40 M-12 -30 L12 -30 M-12 -20 L12 -20" ${ln(3, C.cream)}/><path d="M0 -46 L0 -14" ${ln(3)}/>
    <rect x="-60" y="74" width="120" height="34" rx="4" ${o(C.cream)}/>${T(0, 100, 28, C.dark, "1930")}`,
  target: (o, ln, C) => `${[100, 80, 60, 40].map((r, i) => `<circle r="${r}" ${o(i % 2 ? C.white : C.grey, 4)}/>`).join("")}<circle r="20" ${o(C.white, 4)}/>${T(0, 10, 28, C.dark, "?")}
    <g transform="translate(40 -40) rotate(-40)"><path d="M0 0 L0 -110" ${ln(5, C.brown)}/><path d="M-10 -110 L0 -90 L10 -110 M-10 -100 L0 -80 L10 -100" ${ln(4, C.red)}/></g>`,
  steeple: (o, ln, C) => `<path d="M-130 100 L130 100" ${ln(5, C.green)}/><path d="M-60 100 Q-60 40 0 40 Q60 40 60 100 Z" ${o(C.green)}/><rect x="-60" y="80" width="120" height="20" ${o(C.white, 3)}/>
    <g transform="translate(0 -40) rotate(-10)"><ellipse rx="60" ry="24" ${o(C.brown)}/><path d="M46 -10 L80 -50" ${ln(22)}/><path d="M46 -10 L80 -50" ${ln(14, C.brown)}/><ellipse cx="90" cy="-56" rx="22" ry="11" transform="rotate(30 90 -56)" ${o(C.brown)}/><path d="M-50 10 L-90 30 M-40 14 L-80 50 M40 14 L80 30 M50 10 L90 10" ${ln(8)}/><path d="M-10 -24 L0 -50 L20 -46" ${o(C.red, 3)}/><circle cx="4" cy="-58" r="10" ${o(C.yellow, 3)}/></g>`,
  hotelsign: (o, ln, C) => `<path d="M-60 100 L-60 -20 M60 100 L60 -20" ${ln(6, C.grey)}/><rect x="-110" y="-100" width="220" height="80" rx="10" ${o(C.dark)}/>${T(0, -46, 40, C.pink, "HOTEL")}
    ${Array.from({ length: 12 }, (_, i) => `<circle cx="${-100 + i * 18}" cy="-90" r="4" fill="${C.yellow}"/>`).join("")}<path d="M100 100 L104 20" ${ln(6, C.brown)}/><path d="M104 20 Q80 10 70 30 M104 20 Q130 10 140 30 M104 20 Q104 0 90 -10" ${ln(8, C.green)}/><path d="M-130 100 L130 100" ${ln(4)}/>`,
  umbrella: (o, ln, C) => `<path d="M-110 0 Q-110 -90 0 -90 Q110 -90 110 0 Q90 -14 70 0 Q50 -14 30 0 Q10 -14 -10 0 Q-30 -14 -50 0 Q-70 -14 -90 0 Q-100 -10 -110 0 Z" ${o(C.purple)}/><path d="M0 -90 L0 80 Q0 100 -20 100 Q-36 100 -36 84" ${ln(6)}/><path d="M0 -90 L0 -104" ${ln(5)}/>
    ${[[-100, 30], [-60, 50], [60, 40], [100, 60], [-80, 90], [80, 100], [-120, -60], [120, -40]].map(([x, y]) => `<path d="M${x} ${y - 10} Q${x + 6} ${y} ${x} ${y + 6} Q${x - 6} ${y} ${x} ${y - 10} Z" ${o(C.purple, 2)}/>`).join("")}`,
  album21: (o, ln, C) => `<rect x="-110" y="-100" width="150" height="150" rx="4" ${o(C.cream)}/><circle cx="60" cy="-20" r="74" ${o(C.dark)}/>${[60, 48, 36].map((r) => `<circle cx="60" cy="-20" r="${r}" fill="none" stroke="${C.grey}" stroke-width="1.5"/>`).join("")}<circle cx="60" cy="-20" r="22" ${o(C.red, 3)}/>${T(60, -12, 20, C.white, "21")}
    <rect x="-110" y="-100" width="150" height="150" rx="4" ${o(C.cream)}/>${T(-36, 0, 70, C.dark, "21")}<path d="M-120 90 L120 90" ${ln(4)}/>`,
  stairs: (o, ln, C) => `${[[-90, -40, 40], [40, -90, 50], [-20, -110, 30]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${o(C.white, 4)}/><circle cx="${x + r}" cy="${y + 6}" r="${r * .7}" ${o(C.white, 4)}/>`).join("")}
    ${Array.from({ length: 7 }, (_, i) => `<rect x="${-110 + i * 26}" y="${90 - i * 26}" width="${220 - i * 26}" height="26" ${o([C.cream, C.yellow][i % 2], 3)}/>`).join("")}${[[60, -40], [100, 0]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4, C.yellow)}/>`).join("")}`,
  harmonica: (o, ln, C) => `<g transform="translate(-20 -40) rotate(-10)"><rect x="-90" y="-20" width="180" height="40" rx="6" ${o(C.grey)}/><rect x="-80" y="-4" width="160" height="14" ${o(C.dark, 2)}/>${Array.from({ length: 10 }, (_, i) => `<rect x="${-76 + i * 16}" y="-2" width="10" height="10" fill="${C.cream}"/>`).join("")}</g>
    <g transform="translate(40 70)"><ellipse rx="44" ry="30" ${o(C.grey)}/><path d="M-30 -10 Q-10 -24 10 -18" ${ln(4, C.white)}/></g><path d="M-80 80 L-30 80 M-90 60 L-40 60 M-70 100 L-20 100" ${ln(4, C.white)}/>`,
  cello: (o, ln, C) => `<g transform="rotate(-12)"><path d="M0 -130 L0 -60" ${ln(10, C.dark)}/><path d="M-8 -136 Q0 -150 8 -136" ${ln(6)}/><path d="M-40 -60 Q-60 -40 -44 -10 Q-64 0 -60 40 Q-56 100 0 100 Q56 100 60 40 Q64 0 44 -10 Q60 -40 40 -60 Q0 -76 -40 -60 Z" ${o(C.brown)}/>
    <path d="M-20 0 Q-30 10 -20 20 M20 0 Q30 10 20 20" ${ln(4)}/><rect x="-14" y="30" width="28" height="10" ${o(C.cream, 3)}/>${[-6, -2, 2, 6].map((x) => `<path d="M${x} -130 L${x} 80" ${ln(1.5, C.cream)}/>`).join("")}<path d="M0 100 L0 124" ${ln(5, C.grey)}/></g>`,
  sheetp: (o, ln, C) => `<rect x="-120" y="-90" width="240" height="170" rx="4" ${o(C.cream)}/>${[-50, -36, -22, -8, 6].map((y) => `<path d="M-110 ${y} L110 ${y}" ${ln(2, C.dark)}/>`).join("")}
    ${[[-70, -15], [-40, -29], [-10, -8], [20, -22], [50, -36], [80, -15]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="6" transform="rotate(-20 ${x} ${y})" fill="${C.dark}"/><path d="M${x + 7} ${y} L${x + 7} ${y - 34}" ${ln(3)}/>`).join("")}<text x="-60" y="50" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="44" fill="${C.dark}">p</text>${T(40, 50, 40, C.red, "= ?")}`,
  moonpiano: (o, ln, C) => `<path d="M60 -110 A50 50 0 1 0 110 -40 A40 40 0 1 1 60 -110 Z" ${o(C.yellow)}/>${[[-100, -100], [-40, -80], [20, -110]].map(([x, y]) => `<path d="${star(x, y, 7)}" fill="${C.white}"/>`).join("")}
    <rect x="-120" y="0" width="240" height="70" rx="6" ${o(C.dark)}/><rect x="-108" y="20" width="216" height="40" ${o(C.white, 3)}/>${Array.from({ length: 11 }, (_, i) => `<path d="M${-88 + i * 18} 20 L${-88 + i * 18} 60" ${ln(2)}/>`).join("")}${[0, 1, 3, 4, 5, 7, 8].map((i) => `<rect x="${-102 + i * 18 + 10}" y="20" width="10" height="24" fill="${C.dark}"/>`).join("")}<path d="M-110 70 L-110 100 M110 70 L110 100" ${ln(8)}/>`,
  candlepiano: (o, ln, C) => `<rect x="-120" y="20" width="240" height="70" rx="6" ${o(C.dark)}/><rect x="-108" y="40" width="216" height="40" ${o(C.white, 3)}/>${Array.from({ length: 11 }, (_, i) => `<path d="M${-88 + i * 18} 40 L${-88 + i * 18} 80" ${ln(2)}/>`).join("")}${[0, 1, 3, 4, 5, 7, 8].map((i) => `<rect x="${-102 + i * 18 + 10}" y="40" width="10" height="24" fill="${C.dark}"/>`).join("")}
    <g transform="translate(70 -30)"><rect x="-12" y="-20" width="24" height="50" ${o(C.cream)}/><path d="M-30 30 L30 30" ${ln(8, C.gold)}/><path d="M0 -24 Q-12 -44 0 -64 Q12 -44 0 -24 Z" ${o(C.orange, 3)}/><circle r="40" cy="-44" fill="${C.yellow}" opacity=".2"/></g>
    <path d="M-80 -60 q10 -20 0 -40 M-50 -50 L-50 -90 L-30 -96 L-30 -60" ${ln(4, C.white)}/><circle cx="-56" cy="-50" r="7" fill="${C.white}"/><circle cx="-36" cy="-58" r="7" fill="${C.white}"/>`,
  harpsichord: (o, ln, C) => `<path d="M-120 0 L120 0 Q130 -40 60 -60 Q-20 -80 -120 -40 Z" ${o(C.red)}/><path d="M-110 -6 L110 -6 Q116 -36 56 -52 Q-20 -70 -110 -36 Z" ${o(C.gold, 3)}/><rect x="-120" y="0" width="140" height="26" ${o(C.cream)}/>${Array.from({ length: 9 }, (_, i) => `<path d="M${-104 + i * 14} 0 L${-104 + i * 14} 26" ${ln(2)}/>`).join("")}
    <path d="M-110 26 L-110 100 M10 26 L10 100 M110 0 L110 100" ${ln(8, C.brown)}/>${[[-60, -100], [0, -110], [60, -96]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="6" fill="${C.white}"/><path d="M${x + 7} ${y} L${x + 7} ${y - 24}" ${ln(3, C.white)}/>`).join("")}`,
  halo: (o, ln, C) => `<ellipse cy="-90" rx="40" ry="10" fill="none" stroke="${C.dark}" stroke-width="12"/><ellipse cy="-90" rx="40" ry="10" fill="none" stroke="${C.yellow}" stroke-width="6"/>
    <circle cy="-50" r="26" ${o(C.cream)}/><ellipse cx="0" cy="-40" rx="8" ry="10" fill="${C.dark}"/><path d="M-40 -20 L40 -20 L60 100 L-60 100 Z" ${o(C.white)}/>
    <path d="M-40 -10 Q-110 -60 -120 20 Q-90 10 -46 30 Z M40 -10 Q110 -60 120 20 Q90 10 46 30 Z" ${o(C.white)}/>${[[-100, -100], [100, -90]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="6" fill="${C.white}"/><path d="M${x + 7} ${y} L${x + 7} ${y - 24}" ${ln(3, C.white)}/>`).join("")}`,
  operastage: (o, ln, C) => `<rect x="-130" y="-110" width="260" height="210" ${o(C.dark)}/><path d="M-130 -110 Q-90 0 -100 100 L-130 100 Z M130 -110 Q90 0 100 100 L130 100 Z" ${o(C.red)}/><path d="M-130 -110 L130 -110 L130 -80 Q0 -60 -130 -80 Z" ${o(C.red)}/>
    <path d="M-60 80 L0 -20 L60 80 Z" ${o(C.yellow)}/><path d="M0 -20 L14 80" ${ln(3, C.brown)}/><rect x="-100" y="80" width="200" height="20" ${o(C.brown)}/><circle cx="60" cy="-40" r="14" ${o(C.yellow, 3)}/>`,
  nightsing: (o, ln, C) => `${[[-110, -100], [-60, -80], [-10, -110], [50, -90], [100, -110], [120, -60], [-120, -40]].map(([x, y], i) => `<path d="${star(x, y, i % 2 ? 6 : 10)}" fill="${C.white}"/>`).join("")}
    <g transform="translate(-10 20)"><circle cy="-40" r="28" ${o(C.cream)}/><ellipse cy="-30" rx="10" ry="12" fill="${C.dark}"/><path d="M-40 -10 L40 -10 L60 90 L-60 90 Z" ${o(C.dark)}/><path d="M-40 -6 L-90 -50 M40 -6 L90 -50" ${ln(12)}/></g>
    <path d="M40 -30 q14 -10 0 -24 M54 -20 q24 -20 0 -44" ${ln(4, C.yellow)}/>`,
  nightmic: (o, ln, C) => `<path d="M-130 100 L-130 20 L-100 20 L-100 -20 L-70 -20 L-70 40 L60 40 L60 -10 L90 -10 L90 30 L130 30 L130 100 Z" ${o(C.purple)}/>${[[-115, 40], [-85, 0], [70, 10], [110, 50]].map(([x, y]) => `<rect x="${x}" y="${y}" width="8" height="10" fill="${C.yellow}"/>`).join("")}
    <path d="${star(-60, -90, 8)}" fill="${C.white}"/><path d="M70 -90 A26 26 0 1 0 96 -60 A20 20 0 1 1 70 -90 Z" ${o(C.yellow, 3)}/>
    <g transform="translate(0 -10) rotate(15)"><rect x="-8" y="0" width="16" height="70" rx="4" ${o(C.dark)}/><circle cy="-14" r="24" ${o(C.grey)}/><path d="M-20 -18 L20 -18 M-20 -8 L20 -8" ${ln(2)}/></g>`,
  dreamcloud: (o, ln, C) => `<g transform="translate(20 -40)"><path d="M-70 40 Q-100 40 -96 10 Q-100 -30 -60 -30 Q-56 -70 -10 -66 Q20 -96 60 -66 Q100 -60 96 -20 Q120 10 96 40 Z" ${o(C.white)}/>${T(0, 20, 60, C.dark, "?")}</g>
    <circle cx="-70" cy="40" r="12" ${o(C.white, 3)}/><circle cx="-94" cy="70" r="7" ${o(C.white, 3)}/>${[[-110, -90], [110, 80], [-120, 40]].map(([x, y]) => `<path d="${star(x, y, 8)}" fill="${C.white}"/>`).join("")}`,
  chandelier: (o, ln, C) => `<path d="M0 -120 L0 -60" ${ln(5, C.gold)}/><path d="M-90 0 Q0 40 90 0 M-60 -40 Q0 -10 60 -40" ${ln(6, C.gold)}/><ellipse cy="-60" rx="14" ry="10" ${o(C.gold, 3)}/>
    ${[-90, -30, 30, 90].map((x) => `<rect x="${x - 6}" y="-20" width="12" height="24" ${o(C.cream, 3)}/><path d="M${x} -22 Q${x - 6} -32 ${x} -42 Q${x + 6} -32 ${x} -22 Z" ${o(C.orange, 2)}/>`).join("")}${[-80, -50, -20, 10, 40, 70].map((x, i) => `<path d="M${x} ${20 + (i % 2) * 6} L${x - 6} ${40 + (i % 2) * 6} L${x} ${56 + (i % 2) * 6} L${x + 6} ${40 + (i % 2) * 6} Z" ${o(C.sky, 2)}/>`).join("")}`,
  busker: (o, ln, C) => `<path d="M-130 100 L130 100" ${ln(5)}/><rect x="-110" y="20" width="140" height="26" rx="4" ${o(C.dark)}/><rect x="-104" y="24" width="128" height="14" ${o(C.white, 2)}/>${Array.from({ length: 7 }, (_, i) => `<path d="M${-90 + i * 18} 24 L${-90 + i * 18} 38" ${ln(2)}/>`).join("")}<path d="M-90 46 L-100 100 M10 46 L20 100" ${ln(6, C.grey)}/>
    <g transform="translate(80 80)"><ellipse rx="34" ry="10" ${o(C.dark)}/><path d="M-20 0 Q-20 -24 0 -24 Q20 -24 20 0" ${o(C.dark)}/>${[[-10, -8], [8, -4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" ${o(C.gold, 2)}/>`).join("")}</g>${[[-40, -40], [20, -70], [70, -30]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="${C.white}"/><path d="M${x + 8} ${y} L${x + 8} ${y - 26}" ${ln(3, C.white)}/>`).join("")}`,
  wall2: (o, ln, C) => `${Array.from({ length: 5 }, (_, r) => Array.from({ length: 5 }, (_, i) => `<rect x="${-130 + i * 54 + (r % 2) * 27}" y="${-90 + r * 38}" width="52" height="36" fill="${[C.red, C.orange, C.brown][(i + r) % 3]}" stroke="${C.dark}" stroke-width="3"/>`).join("")).join("")}
    ${[[-60, -60], [40, -20], [-10, 40], [90, 50]].map(([x, y]) => `<path d="${star(x, y, 14, 4, .3)}" ${o(C.yellow, 2)}/>`).join("")}`,
  tinted: (o, ln, C) => `<path d="M-110 -30 L-10 -30 L-20 20 Q-60 40 -100 20 Z M10 -30 L110 -30 L100 20 Q60 40 20 20 Z" ${o(C.purple)}/><path d="M-10 -20 Q0 -30 10 -20" ${ln(6)}/><path d="M-110 -30 L-130 -40 M110 -30 L130 -40" ${ln(6)}/><path d="M-90 -14 L-60 -14 M30 -14 L60 -14" ${ln(4, C.white)}/>
    <g transform="translate(0 70)"><rect x="-8" y="0" width="16" height="40" rx="4" ${o(C.dark)}/><circle cy="-10" r="16" ${o(C.grey)}/></g>${T(80, 90, 36, C.green, "☘")}`,
  rocketpiano: (o, ln, C) => `<g transform="translate(30 -30) rotate(30)"><path d="M0 -90 Q30 -60 30 20 L-30 20 Q-30 -60 0 -90 Z" ${o(C.white)}/><circle cy="-30" r="12" ${o(C.sky, 3)}/><path d="M-30 0 L-50 40 L-30 30 Z M30 0 L50 40 L30 30 Z" ${o(C.red, 3)}/><path d="M-16 20 Q0 70 16 20 Z" ${o(C.orange, 3)}/></g>
    <rect x="-130" y="60" width="200" height="40" ${o(C.white)}/>${Array.from({ length: 9 }, (_, i) => `<path d="M${-110 + i * 20} 60 L${-110 + i * 20} 100" ${ln(2)}/>`).join("")}${[0, 1, 3, 4, 5, 7].map((i) => `<rect x="${-124 + i * 20 + 10}" y="60" width="10" height="24" fill="${C.dark}"/>`).join("")}${[[-90, -60], [-50, -100], [100, 60]].map(([x, y]) => `<path d="${star(x, y, 8)}" fill="${C.white}"/>`).join("")}`,
  glamboots: (o, ln, C) => `${[[-40, 0], [40, 0]].map(([x], i) => `<g transform="translate(${x} 0)"><path d="M-24 -90 L24 -90 L24 40 Q24 60 44 60 L44 90 L-24 90 Z" ${o(i ? C.blue : C.red)}/><rect x="-24" y="70" width="40" height="20" ${o(C.dark, 3)}/><path d="M-24 -60 L24 -60 M-24 -30 L24 -30" ${ln(4, C.white)}/></g>`).join("")}
    ${[[-100, -80], [100, -60], [-110, 30], [110, 20], [0, -110]].map(([x, y], i) => `<path d="${star(x, y, i % 2 ? 10 : 14)}" ${o(C.yellow, 2)}/>`).join("")}`,
  lightstick: (o, ln, C) => `<g transform="translate(-40 0) rotate(-15)"><rect x="-10" y="0" width="20" height="100" rx="6" ${o(C.dark)}/><circle cy="-30" r="40" ${o(C.white)}/><circle cy="-30" r="28" fill="${C.pink}" opacity=".7"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 -50 L0 -62" transform="translate(0 -30) rotate(${a})" ${ln(4, C.pink)}/>`).join("")}</g>
    <g transform="translate(70 30)"><rect x="-8" y="0" width="16" height="60" rx="4" ${o(C.dark)}/><circle cy="-12" r="20" ${o(C.grey)}/></g>${T(70, -50, 50, C.white, "?")}`,
  dynamite: (o, ln, C) => `${[-30, 0, 30].map((x) => `<rect x="${x - 14}" y="-40" width="28" height="110" rx="6" ${o(C.red)}/>`).join("")}<rect x="-48" y="0" width="96" height="16" ${o(C.dark, 3)}/><path d="M0 -40 Q10 -70 40 -80" ${ln(4)}/><path d="${star(44, -84, 14, 6, .4)}" ${o(C.yellow, 2)}/>
    <g transform="translate(80 70)"><path d="M-30 0 L20 0 L30 -14 L-20 -14 Z" ${o(C.yellow)}/><rect x="-30" y="0" width="50" height="20" ${o(C.yellow)}/><path d="M20 0 L30 -14 L30 6 L20 20 Z" ${o(C.yellow, 3)}/></g>`,
  polaroid: (o, ln, C) => `<g transform="rotate(-8)"><rect x="-80" y="-100" width="160" height="190" rx="4" ${o(C.white)}/><rect x="-66" y="-86" width="132" height="130" ${o(C.sky, 3)}/><path d="M-66 20 Q-30 -10 0 10 Q30 30 66 0 L66 44 L-66 44 Z" fill="${C.cream}" stroke="${C.dark}" stroke-width="3"/>${[[-30, -60], [30, -40]].map(([x, y]) => `<path d="M${x - 10} ${y} q5 -6 10 0 q5 -6 10 0" ${ln(3, C.white)}/>`).join("")}${T(0, 80, 30, C.dark, "1989")}</g>`,
  gradcap: (o, ln, C) => `<g transform="translate(0 -30) rotate(-20)"><path d="M-80 0 L0 -36 L80 0 L0 36 Z" ${o(C.dark)}/><path d="M-44 16 L-44 50 Q0 70 44 50 L44 16" ${o(C.dark)}/><path d="M0 0 L60 20 L60 60" ${ln(4, C.yellow)}/><rect x="54" y="56" width="12" height="20" ${o(C.yellow, 2)}/></g>
    <path d="M-100 100 Q-70 40 -60 20 M-80 30 L-60 20 L-58 42" ${ln(4, C.white)}/><path d="M-130 100 L130 100" ${ln(4)}/>`,
  lowvoice: (o, ln, C) => `<g transform="translate(-50 0)"><circle cy="-40" r="34" ${o(C.cream)}/><ellipse cy="-26" rx="12" ry="14" fill="${C.dark}"/><path d="M-50 0 L50 0 L60 100 L-60 100 Z" ${o(C.dark)}/><path d="M-10 0 L0 20 L10 0" ${o(C.white, 2)}/></g>
    <path d="M10 -20 Q40 -10 40 20 Q40 50 70 60 Q100 70 120 100" ${ln(5, C.yellow)}/><path d="M120 100 L104 98 L116 86 Z" ${o(C.yellow, 2)}/>${[[40, -50], [80, 0], [110, 40]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="${C.white}"/><path d="M${x + 8} ${y} L${x + 8} ${y - 24}" ${ln(3, C.white)}/>`).join("")}`,
  timesig: (o, ln, C) => `<rect x="-120" y="-80" width="240" height="130" rx="4" ${o(C.cream)}/>${[-50, -36, -22, -8, 6].map((y) => `<path d="M-110 ${y} L110 ${y}" ${ln(2)}/>`).join("")}<path d="M10 -50 L10 6 M110 -50 L110 6" ${ln(3)}/>
    ${T(-86, -24, 30, C.dark, "4")}${T(-86, 4, 30, C.dark, "4")}${[[-40, -15], [-10, -22], [30, -8], [60, -29]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="6" fill="${C.dark}"/><path d="M${x + 7} ${y} L${x + 7} ${y - 30}" ${ln(3)}/>`).join("")}${T(0, 90, 40, C.white, "?")}`,
  crownnotes: (o, ln, C) => `<ellipse cy="80" rx="100" ry="24" ${o(C.red)}/><path d="M-70 60 L-80 -30 L-40 10 L0 -50 L40 10 L80 -30 L70 60 Z" ${o(C.gold)}/>${[-40, 0, 40].map((x) => `<circle cx="${x}" cy="40" r="8" ${o(C.blue, 3)}/>`).join("")}
    ${[[-110, -70], [100, -90], [-20, -100]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="${C.white}"/><path d="M${x + 8} ${y} L${x + 8} ${y - 26}" ${ln(3, C.white)}/>`).join("")}`,
  mallets: (o, ln, C) => `${[[-30, -20], [30, 20]].map(([r, dx], i) => `<g transform="translate(${dx} 0) rotate(${r})"><rect x="-4" y="-60" width="8" height="140" rx="3" ${o(C.brown, 3)}/><circle cy="-70" r="20" ${o(i ? C.red : C.blue)}/></g>`).join("")}
    ${[[-100, -60], [100, -50], [-90, 60], [90, 70]].map(([x, y]) => `<path d="M${x - 14} ${y} L${x + 14} ${y} M${x} ${y - 14} L${x} ${y + 14}" ${ln(4, C.yellow)}/>`).join("")}${T(0, 110, 40, C.white, "?")}`,
  yoyo: (o, ln, C) => `<path d="M-60 -120 L-60 -10" ${ln(3, C.white)}/><path d="M-60 -120 L-70 -130" ${ln(6, C.cream)}/><g transform="translate(-60 30)"><circle r="44" ${o(C.red)}/><circle r="28" ${o(C.yellow, 3)}/><circle r="8" ${o(C.dark, 3)}/></g>
    ${[[50, -70], [90, -20], [40, 40], [100, 70]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="8" fill="${C.white}"/><path d="M${x + 9} ${y} L${x + 9} ${y - 28}" ${ln(3, C.white)}/>`).join("")}`,
  /* ---------- batch 9: music (new), film & TV (new) ---------- */
  gardenia: (o, ln, C) => `<g transform="translate(-50 -20)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-26" rx="20" ry="30" transform="rotate(${a})" ${o(C.white, 4)}/>`).join("")}<circle r="12" ${o(C.yellow, 3)}/>${leaf(o, C, 30, 30, 30, 1.6)}</g>
    <g transform="translate(70 0)"><path d="M0 40 L0 110 M-30 110 L30 110" ${ln(6, C.grey)}/><rect x="-22" y="-60" width="44" height="100" rx="22" ${o(C.grey)}/>${[-40, -26, -12, 2, 16].map((y) => `<path d="M-18 ${y} L18 ${y}" ${ln(2)}/>`).join("")}</g>`,
  doors: (o, ln, C) => `${[-80, 0, 80].map((x, i) => `<rect x="${x - 32}" y="-80" width="64" height="180" rx="4" ${o([C.red, C.blue, C.green][i])}/><rect x="${x - 22}" y="-66" width="44" height="60" ${o(C.white, 3)}/><circle cx="${x + 20}" cy="20" r="5" ${o(C.gold, 2)}/>`).join("")}
    <path d="M-40 -110 L40 -110" ${ln(4, C.white)}/>${T(0, -90, 30, C.white, "?")}`,
  woodstock: (o, ln, C) => `<path d="M-130 100 Q0 60 130 100 Z" ${o(C.green)}/><g transform="translate(-20 0) rotate(-35)"><path d="M-40 30 Q-70 30 -60 0 Q-70 -30 -40 -30 Q-20 -20 0 -24 L0 24 Q-20 20 -40 30 Z" ${o(C.white)}/><rect x="0" y="-6" width="110" height="12" ${o(C.brown)}/><rect x="104" y="-12" width="24" height="24" rx="3" ${o(C.dark)}/><circle cx="-30" cy="0" r="6" ${o(C.dark, 2)}/></g>
    <g transform="translate(70 -60)"><path d="M-30 0 Q-10 -20 10 0 Q20 -10 34 -6 Q20 10 0 10 Q-20 14 -30 0 Z" ${o(C.white)}/><path d="M0 0 L-20 -30 L10 -10" ${o(C.white, 3)}/>${leaf(o, C, 34, -6, 0, .8)}</g>`,
  whisper: (o, ln, C) => `<g transform="translate(10 20)"><path d="M-120 -90 L60 -90 Q80 -90 80 -70 L80 -10 Q80 10 60 10 L-20 10 L-50 50 L-46 10 L-100 10 Q-120 10 -120 -10 Z" ${o(C.white)}/>${T(-20, -26, 40, C.dark, "psst…")}</g><g transform="translate(-60 -90) scale(-.5 .5)"><path d="M-120 -90 L60 -90 Q80 -90 80 -70 L80 -10 Q80 10 60 10 L-20 10 L-50 50 L-46 10 L-100 10 Q-120 10 -120 -10 Z" ${o(C.cream)}/></g>`,
  trio: (o, ln, C) => `${[-80, 0, 80].map((x) => `<g transform="translate(${x} 0)"><circle cy="-60" r="18" ${o(C.brown)}/><path d="M-14 -40 L14 -40 L30 100 L-30 100 Z" ${o(C.sky)}/>${[0, 30, 60].map((y) => `<circle cx="${(y % 20) - 6}" cy="${y - 10}" r="3" fill="${C.white}"/>`).join("")}<path d="M24 -50 L24 100" ${ln(3, C.grey)}/><circle cx="24" cy="-54" r="7" ${o(C.grey, 2)}/></g>`).join("")}`,
  louder: (o, ln, C) => `<g transform="translate(-70 0)"><rect x="-30" y="-30" width="30" height="60" ${o(C.dark)}/><path d="M0 -30 L40 -70 L40 70 L0 30 Z" ${o(C.grey)}/></g>${[30, 60, 90, 120].map((r, i) => `<path d="M${-30 + i * 2} ${-r * .6} A${r} ${r} 0 0 1 ${-30 + i * 2} ${r * .6}" transform="translate(${i * 22} 0)" ${ln(3 + i * 3, C.yellow)}/>`).join("")}`,
  bouncenotes: (o, ln, C) => `<path d="M-130 80 L130 80" ${ln(5)}/>${[[-90, 40], [-40, -20], [10, 40], [60, -20], [110, 40]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="9" transform="rotate(-20 ${x} ${y})" fill="${C.white}" stroke="${C.dark}" stroke-width="3"/><path d="M${x + 11} ${y} L${x + 11} ${y - 40}" ${ln(4, C.white)}/>`).join("")}
    <path d="M-90 60 Q-66 -60 -40 0 Q-16 -60 10 60 Q36 -60 60 0 Q84 -60 110 60" fill="none" stroke="${C.yellow}" stroke-width="3" stroke-dasharray="6 6"/>`,
  maskcat: (o, ln, C) => `<g transform="translate(-40 0)"><path d="M-60 -60 Q0 -80 20 -60 L20 70 Q-20 60 -40 30 Q-70 0 -60 -60 Z" ${o(C.white)}/><ellipse cx="-20" cy="-20" rx="16" ry="10" fill="${C.dark}"/><path d="M-40 40 Q-20 50 0 44" ${ln(3, C.grey)}/></g>
    <g transform="translate(80 -40)">${[-22, 22].map((x) => `<ellipse cx="${x}" cy="0" rx="18" ry="14" ${o(C.yellow, 3)}/><ellipse cx="${x}" cy="0" rx="4" ry="12" fill="#000"/>`).join("")}<path d="M-40 -20 L-30 -50 L-14 -24 M40 -20 L30 -50 L14 -24" ${ln(4, C.white)}/></g><path d="M50 30 Q80 60 110 30" ${ln(5, C.white)}/>`,
  xmastree: (o, ln, C) => `<rect x="-12" y="70" width="24" height="30" ${o(C.brown)}/><path d="M0 -100 L-70 0 L-40 0 L-90 74 L90 74 L40 0 L70 0 Z" ${o(C.green)}/><path d="${star(0, -104, 18)}" ${o(C.yellow, 3)}/>${[[-30, -20, C.red], [20, -40, C.blue], [-50, 50, C.yellow], [40, 40, C.red], [0, 20, C.pink]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="8" ${o(c, 2)}/>`).join("")}
    <rect x="-110" y="70" width="40" height="32" ${o(C.red)}/><path d="M-90 70 L-90 102 M-110 86 L-70 86" ${ln(4, C.yellow)}/><rect x="70" y="76" width="40" height="26" ${o(C.blue)}/><path d="M90 76 L90 102" ${ln(4, C.white)}/>`,
  shipheart: (o, ln, C) => `<path d="M-130 60 Q-110 48 -90 60 T-50 60 T-10 60 T30 60 T70 60 T110 60 T150 60 L150 110 L-130 110 Z" ${o(C.blue)}/><path d="M-130 60 L60 60 L120 -20 L-130 -20 Z" ${o(C.dark)}/><path d="M-130 -20 L120 -20 L110 -6 L-130 -6 Z" ${o(C.white, 3)}/><path d="M60 -20 L60 -60 M60 -60 L120 -20" ${ln(3, C.grey)}/>
    <path d="M-30 -60 Q-60 -90 -40 -110 Q-20 -120 -10 -100 Q0 -120 20 -110 Q40 -90 10 -60 L-10 -44 Z" ${o(C.red)}/>`,
  alarmdj: (o, ln, C) => `<g transform="translate(-50 -30)"><circle r="50" ${o(C.red)}/><circle r="38" ${o(C.white, 3)}/><path d="M0 0 L0 -26 M0 0 L18 10" ${ln(4)}/><circle cx="-38" cy="-44" r="16" ${o(C.yellow, 3)}/><circle cx="38" cy="-44" r="16" ${o(C.yellow, 3)}/><path d="M-30 46 L-40 60 M30 46 L40 60" ${ln(5)}/></g>
    <rect x="0" y="40" width="130" height="60" rx="6" ${o(C.dark)}/><circle cx="36" cy="70" r="22" ${o(C.grey, 3)}/><circle cx="36" cy="70" r="6" fill="${C.dark}"/>${[80, 96, 112].map((x) => `<path d="M${x} 54 L${x} 86" ${ln(3, C.white)}/><rect x="${x - 4}" y="${60 + (x % 3) * 6}" width="8" height="8" fill="${C.yellow}"/>`).join("")}${[[-120, 40], [-100, 70]].map(([x, y]) => `<path d="M${x} ${y} l10 -10 M${x + 6} ${y + 6} l10 -10" ${ln(3, C.white)}/>`).join("")}`,
  bosschair: (o, ln, C) => `<path d="M-60 -110 Q0 -124 60 -110 L56 10 L-56 10 Z" ${o(C.brown)}/><path d="M-40 -90 L-40 -10 M0 -96 L0 -10 M40 -90 L40 -10" ${ln(3, C.dark)}/><rect x="-74" y="10" width="148" height="30" rx="10" ${o(C.brown)}/>
    <path d="M-80 0 L-80 30 M80 0 L80 30" ${ln(10)}/><path d="M0 40 L0 80 M-50 100 L50 100 M0 80 L-50 100 M0 80 L50 100" ${ln(6, C.grey)}/>${[-50, 50, 0].map((x) => `<circle cx="${x}" cy="${x ? 102 : 104}" r="6" ${o(C.dark, 2)}/>`).join("")}${T(100, -70, 50, C.white, "?")}`,
  rainsavanna: (o, ln, C) => oval("rsv", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.orange}"/><rect x="-140" y="50" width="280" height="70" fill="${C.yellow}"/>${[[-70, -70], [20, -84], [90, -60]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="50" ry="24" fill="${C.grey}" stroke="${C.dark}" stroke-width="3"/>`).join("")}
    ${Array.from({ length: 14 }, (_, i) => `<path d="M${-110 + i * 16} ${-40 + (i % 3) * 10} l-6 16" ${ln(3, C.sky)}/>`).join("")}<path d="M60 60 L60 10 M60 20 L30 0 M60 14 L90 -4" ${ln(5)}/><path d="M10 -6 Q60 -24 110 -6 Q60 4 10 -6 Z" fill="${C.dark}"/>`),
  whitepiano: (o, ln, C) => `<path d="M-110 20 L-110 -20 Q-110 -60 -40 -60 L60 -60 Q110 -60 110 0 L110 20 Z" ${o(C.white)}/><rect x="-110" y="20" width="220" height="30" ${o(C.white)}/>${Array.from({ length: 13 }, (_, i) => `<path d="M${-104 + i * 17} 20 L${-104 + i * 17} 50" ${ln(2)}/>`).join("")}<path d="M-90 50 L-90 100 M90 50 L90 100" ${ln(8, C.white)}/>
    ${[[-80, -100], [40, -110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="18" ${o(C.white, 3)}/><circle cx="${x + 20}" cy="${y + 4}" r="14" ${o(C.white, 3)}/>`).join("")}`,
  spacefight: (o, ln, C) => `${[[-110, -90], [-60, 60], [40, -110], [110, 80], [-10, 100], [100, -40]].map(([x, y], i) => `<path d="${star(x, y, i % 2 ? 6 : 9)}" fill="${C.white}"/>`).join("")}
    <g transform="translate(-30 20) rotate(-30)"><path d="M-50 0 L30 -14 L60 0 L30 14 Z" ${o(C.grey)}/><path d="M-20 -8 L-40 -50 L-20 -50 L10 -10 M-20 8 L-40 50 L-20 50 L10 10" ${o(C.grey, 3)}/><path d="M-56 -4 L-80 -4 M-56 4 L-80 4" ${ln(4, C.orange)}/></g><path d="M40 -10 L120 -60" ${ln(5, C.red)}/><path d="M50 10 L130 -40" ${ln(5, C.green)}/>`,
  pirate: (o, ln, C) => `<path d="M-110 0 Q-60 -80 0 -90 Q60 -80 110 0 Q60 -16 0 10 Q-60 -16 -110 0 Z" ${o(C.dark)}/><path d="M-110 0 Q-60 -16 0 10 Q60 -16 110 0" ${ln(5, C.gold)}/>
    <g transform="translate(0 -44)"><circle r="16" ${o(C.white, 3)}/><circle cx="-6" cy="-2" r="3" fill="#000"/><circle cx="6" cy="-2" r="3" fill="#000"/><path d="M-14 22 L14 32 M14 22 L-14 32" ${ln(4, C.white)}/></g>
    <g transform="translate(60 66)"><circle r="30" ${o(C.gold)}/><circle r="22" ${o(C.cream, 3)}/><path d="M0 -16 L5 0 L0 16 L-5 0 Z" ${o(C.red, 2)}/></g>`,
  clownfish: (o, ln, C) => oval("clf", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.blue}"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${-100 + i * 10} 120 Q${-110 + i * 12} 60 ${-90 + i * 14} 30" ${ln(8, C.purple)}/>`).join("")}
    <g transform="translate(20 -20)"><ellipse rx="60" ry="34" ${o(C.orange)}/><path d="M-56 0 L-96 -26 L-96 26 Z" ${o(C.orange)}/>${[-24, 6, 34].map((x) => `<path d="M${x} -32 Q${x + 10} 0 ${x} 32" ${ln(10, C.white)}/>`).join("")}<circle cx="44" cy="-8" r="6" ${o(C.white, 2)}/><circle cx="45" cy="-8" r="3" fill="#000"/></g>
    ${[[100, -80, 6], [110, -100, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${C.white}" stroke-width="2"/>`).join("")}`),
  snowman: (o, ln, C) => `<path d="M-130 100 Q0 80 130 100" ${ln(5, C.white)}/><circle cy="50" r="50" ${o(C.white)}/><circle cy="-30" r="38" ${o(C.white)}/><circle cy="-90" r="26" ${o(C.white)}/>
    <circle cx="-9" cy="-96" r="4" fill="#000"/><circle cx="9" cy="-96" r="4" fill="#000"/><path d="M0 -88 L30 -82 L0 -80 Z" ${o(C.orange, 2)}/>${[-40, -24, 30, 56].map((y) => `<circle cx="0" cy="${y}" r="5" fill="${C.dark}"/>`).join("")}
    <path d="M-36 -36 L-90 -70 M-80 -64 L-90 -84 M36 -36 L90 -70 M80 -64 L96 -80" ${ln(5, C.brown)}/>`,
  bench: (o, ln, C) => `<path d="M-120 20 L120 20 L120 40 L-120 40 Z M-120 -30 L120 -30 L120 -10 L-120 -10 Z" ${o(C.green)}/><path d="M-100 40 L-100 100 M100 40 L100 100 M-100 -10 L-100 20 M100 -10 L100 20" ${ln(8)}/>
    <g transform="translate(40 -10)"><rect x="-30" y="-10" width="60" height="30" rx="4" ${o(C.brown)}/><rect x="-30" y="-18" width="60" height="12" rx="4" ${o(C.yellow, 3)}/></g><g transform="translate(-60 -70) rotate(30)"><path d="M0 40 Q-20 0 0 -40 Q20 0 0 40 Z" ${o(C.white)}/><path d="M0 40 L0 56" ${ln(3)}/></g>`,
  goldstatue: (o, ln, C) => `<rect x="-40" y="70" width="80" height="30" ${o(C.dark)}/><rect x="-24" y="56" width="48" height="16" ${o(C.gold, 3)}/><circle cy="-80" r="16" ${o(C.gold)}/><path d="M-16 -60 L16 -60 L12 0 L18 56 L-18 56 L-12 0 Z" ${o(C.gold)}/><path d="M-12 -40 L0 -20 L12 -40" ${ln(3, C.brown)}/>
    ${[[-90, -80], [90, -60], [-80, 30], [86, 40]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4, C.white)}/>`).join("")}<g transform="translate(-90 -10)"><rect x="-26" y="-20" width="52" height="40" ${o(C.grey, 3)}/><path d="M-26 -20 L26 -20 L20 -36 L-20 -36 Z" ${o(C.dark, 3)}/></g>`,
  shower: (o, ln, C) => `<path d="M-120 -110 L120 -110" ${ln(6, C.grey)}/>${Array.from({ length: 9 }, (_, i) => `<circle cx="${-110 + i * 16}" cy="-110" r="5" ${o(C.white, 2)}/>`).join("")}<path d="M-110 -104 Q-100 0 -110 100 L20 100 Q10 0 20 -104 Z" ${o(C.white)}/>${[-80, -50, -20].map((x) => `<path d="M${x} -100 Q${x + 6} 0 ${x} 96" ${ln(2, C.grey)}/>`).join("")}
    <path d="M100 -110 L100 -70 Q100 -50 80 -50" ${ln(6, C.grey)}/><path d="M60 -60 L96 -60 L90 -40 L66 -40 Z" ${o(C.grey, 3)}/>${[64, 74, 84].map((x) => `<path d="M${x} -30 L${x - 6} 0" ${ln(3, C.sky)}/>`).join("")}`,
  bowtie: (o, ln, C) => `<path d="M-90 -50 L0 -10 L-90 30 Z M90 -50 L0 -10 L90 30 Z" ${o(C.dark)}/><rect x="-14" y="-24" width="28" height="28" rx="4" ${o(C.dark)}/>
    ${[[-70, 70, C.red], [-30, 80, C.white], [10, 74, C.blue], [50, 84, C.red], [90, 70, C.green]].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="22" ry="8" ${o(c, 3)}/><ellipse cx="${x}" cy="${y - 6}" rx="22" ry="8" ${o(c, 3)}/>`).join("")}`,
  snowyowl: (o, ln, C) => `<path d="M-130 70 L130 70" ${ln(8, C.brown)}/><g transform="translate(-20 0)"><ellipse cy="10" rx="50" ry="60" ${o(C.white)}/><circle cx="-18" cy="-20" r="16" ${o(C.white, 3)}/><circle cx="18" cy="-20" r="16" ${o(C.white, 3)}/><circle cx="-18" cy="-20" r="8" fill="${C.yellow}"/><circle cx="18" cy="-20" r="8" fill="${C.yellow}"/><circle cx="-18" cy="-20" r="4" fill="#000"/><circle cx="18" cy="-20" r="4" fill="#000"/><path d="M-6 -6 L0 6 L6 -6 Z" ${o(C.dark, 2)}/>${[[-20, 30], [10, 40], [-6, 56], [24, 16]].map(([x, y]) => `<path d="M${x - 5} ${y} l5 4 l5 -4" ${ln(2, C.grey)}/>`).join("")}</g>
    <g transform="translate(80 -40) rotate(15)"><rect x="-26" y="-18" width="52" height="36" ${o(C.cream)}/><path d="M-26 -18 L0 4 L26 -18" ${ln(3)}/><circle cy="4" r="6" ${o(C.red, 2)}/></g>`,
  fairylights: (o, ln, C) => `<rect x="-130" y="-110" width="260" height="210" fill="${C.cream}" stroke="${C.dark}" stroke-width="5"/>${[-60, 0, 60].map((y) => `<path d="M-120 ${y - 20} Q0 ${y + 10} 120 ${y - 20}" ${ln(2)}/>`).join("")}
    ${Array.from({ length: 21 }, (_, i) => { const r = Math.floor(i / 7), k = i % 7, x = -105 + k * 35, y = -76 + r * 60 + Math.sin(k / 6 * Math.PI) * 12; return `<circle cx="${x}" cy="${y}" r="8" ${o([C.red, C.yellow, C.green, C.blue, C.pink][i % 5], 2)}/><text x="${x}" y="${y + 30}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="18" fill="${C.dark}">${"ABCDEFGHIJKLMNOPQRSTU"[i]}</text>`; }).join("")}`,
  whiteboard: (o, ln, C) => `<rect x="-120" y="-90" width="240" height="150" rx="6" ${o(C.white)}/><path d="M-100 -60 L-20 -60 M-100 -36 L-40 -36 M10 -60 Q30 -80 50 -60 T90 -60 M10 -20 L90 -20 M-100 0 L0 0 M-90 30 L80 30" ${ln(3, C.blue)}/>${T(40, 14, 26, C.red, "E=?")}
    <path d="M-90 60 L-100 100 M90 60 L100 100" ${ln(6, C.grey)}/>`,
  kennel: (o, ln, C) => `<path d="M-80 100 L-80 0 L0 -70 L80 0 L80 100 Z" ${o(C.blue)}/><path d="M-90 6 L0 -80 L90 6" ${ln(14, C.red)}/><path d="M-36 100 L-36 40 Q0 0 36 40 L36 100 Z" ${o(C.dark)}/>
    <g transform="translate(80 80) rotate(-20)"><rect x="-26" y="-6" width="52" height="12" ${o(C.white, 3)}/>${[[-26, -6], [-26, 6], [26, -6], [26, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" ${o(C.white, 3)}/>`).join("")}<rect x="-24" y="-5" width="48" height="10" fill="${C.white}"/></g>${T(0, -16, 34, C.white, "?")}`,
  stepsfist: (o, ln, C) => `${Array.from({ length: 6 }, (_, i) => `<rect x="${-130 + i * 10}" y="${100 - i * 24}" width="${260 - i * 20}" height="24" ${o(C.grey, 3)}/>`).join("")}<rect x="-80" y="-60" width="160" height="40" fill="${C.cream}" stroke="${C.dark}" stroke-width="3"/>${[-60, -20, 20, 60].map((x) => `<rect x="${x - 8}" y="-60" width="16" height="40" fill="${C.cream}" stroke="${C.dark}" stroke-width="2"/>`).join("")}
    ${[[-30, -90, -20], [30, -90, 20]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-14 10 L-16 -10 Q-16 -26 0 -26 Q16 -26 16 -10 L14 10 Z" ${o(C.red, 3)}/><rect x="-14" y="10" width="28" height="12" ${o(C.white, 3)}/></g>`).join("")}`,
  chefhat: (o, ln, C) => `<g transform="translate(-30 -20)"><circle cx="-30" cy="-30" r="34" ${o(C.white)}/><circle cx="30" cy="-30" r="34" ${o(C.white)}/><circle cy="-56" r="36" ${o(C.white)}/><rect x="-50" y="-20" width="100" height="56" ${o(C.white)}/><rect x="-50" y="20" width="100" height="16" fill="${C.cream}" stroke="${C.dark}" stroke-width="3"/></g>
    <g transform="translate(70 50)"><path d="M-40 30 L40 30 L40 -10 Z" ${o(C.yellow)}/>${[[10, 14], [24, 6], [26, 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${C.orange}"/>`).join("")}</g><g transform="translate(-90 60) rotate(-40)"><rect x="-4" y="-50" width="8" height="70" ${o(C.brown, 3)}/><ellipse cy="-56" rx="14" ry="18" ${o(C.brown, 3)}/></g>`,
  priderock: (o, ln, C) => oval("prk", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.orange}"/><circle cx="20" cy="40" r="80" fill="${C.yellow}"/><rect x="-140" y="70" width="280" height="50" fill="${C.brown}"/>
    <path d="M-140 70 L-140 -10 L-60 -20 L40 -30 L60 -40 L30 -20 L-20 0 L-40 70 Z" fill="${C.dark}"/><path d="M60 70 L80 20 L100 30 L120 70 Z" fill="${C.dark}"/><path d="M-110 -80 q10 -6 20 0 q10 -6 20 0 M30 -90 q8 -5 16 0 q8 -5 16 0" ${ln(3)}/>`),
  jasmine: (o, ln, C) => `<path d="M-120 80 Q-40 40 0 -20 Q40 -60 110 -90" ${ln(5, C.green)}/>${[[-80, 50], [-20, 10], [40, -50], [100, -80], [-40, 80]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${i * 20})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-14" rx="8" ry="14" transform="rotate(${a})" ${o(C.blue, 3)}/>`).join("")}<circle r="5" ${o(C.yellow, 2)}/></g>`).join("")}${leaf(o, C, 10, -20, -60, 1.2)}${leaf(o, C, -60, 40, 100, 1.2)}`,
  harlequin: (o, ln, C) => `${Array.from({ length: 16 }, (_, i) => { const r = Math.floor(i / 4), k = i % 4; return `<path d="M${-90 + k * 60} ${-80 + r * 50} l30 -25 l30 25 l-30 25 Z" fill="${(r + k) % 2 ? C.red : C.dark}" stroke="${C.dark}" stroke-width="2"/>`; }).join("")}
    <g transform="translate(20 0) rotate(30)"><path d="M-8 -120 L8 -120 L14 60 Q0 76 -14 60 Z" ${o(C.cream)}/><rect x="-8" y="-120" width="16" height="40" ${o(C.dark, 3)}/></g>`,
  stormhammer: (o, ln, C) => `<path d="M-40 -110 Q-60 -130 -20 -120 Q10 -140 40 -120 Q80 -126 60 -100 Z" ${o(C.grey, 3)}/><path d="M20 -100 L0 -60 L20 -60 L-10 -10" ${ln(5, C.yellow)}/>
    <g transform="translate(-10 20) rotate(-20)"><rect x="-60" y="-40" width="120" height="60" rx="6" ${o(C.grey)}/><rect x="-60" y="-40" width="20" height="60" ${o(C.grey, 3)}/><rect x="40" y="-40" width="20" height="60" ${o(C.grey, 3)}/><rect x="-8" y="20" width="16" height="80" ${o(C.brown)}/><path d="M-8 100 L0 110 L8 100" ${ln(4)}/></g>`,
  dollhouse: (o, ln, C) => `<path d="M-100 100 L-100 -20 L0 -100 L100 -20 L100 100 Z" ${o(C.pink)}/><path d="M-110 -10 L0 -110 L110 -10" ${ln(10, C.purple)}/><path d="M-100 30 L100 30" ${ln(4)}/>
    ${[[-60, -10], [30, -10], [-60, 50], [30, 50]].map(([x, y]) => `<rect x="${x}" y="${y}" width="30" height="24" ${o(C.white, 3)}/>`).join("")}<path d="M-14 100 L-14 60 L14 60 L14 100 Z" ${o(C.white, 3)}/><circle cy="-50" r="14" ${o(C.white, 3)}/><path d="M-120 100 L120 100" ${ln(4)}/>`,
  ringmap: (o, ln, C) => `<path d="M-120 -90 L120 -90 L120 90 L-120 90 Z" ${o(C.cream)}/>${[[-80, -50], [-50, -60], [-20, -50]].map(([x, y]) => `<path d="M${x - 12} ${y + 10} L${x} ${y - 10} L${x + 12} ${y + 10}" ${ln(3, C.brown)}/>`).join("")}<path d="M-100 40 Q-60 0 -20 30 T60 10" fill="none" stroke="${C.red}" stroke-width="3" stroke-dasharray="6 5"/><path d="M60 10 L70 -20 L80 10 Z" ${o(C.dark, 3)}/><path d="M66 -24 q4 -10 10 -14" ${ln(3, C.orange)}/>
    <g transform="translate(-50 60)"><path fill-rule="evenodd" d="${ring(0, 0, 22)} ${ring(0, 0, 15)}" ${o(C.gold, 3)}/></g>`,
  moth: (o, ln, C) => `<g transform="translate(0 -10)"><path d="M0 -20 Q-60 -90 -110 -50 Q-100 0 -10 0 Z M0 -20 Q60 -90 110 -50 Q100 0 10 0 Z" ${o(C.brown)}/><path d="M-10 0 Q-80 20 -70 70 Q-30 60 -4 20 Z M10 0 Q80 20 70 70 Q30 60 4 20 Z" ${o(C.orange)}/><ellipse cy="10" rx="10" ry="40" ${o(C.dark)}/>${[[-60, -40], [60, -40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" ${o(C.cream, 3)}/>`).join("")}<path d="M-4 -30 Q-20 -60 -30 -60 M4 -30 Q20 -60 30 -60" ${ln(3)}/></g>`,
  rv: (o, ln, C) => oval("rvd", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-140 0 L-100 -40 L-80 -20 L-50 -50 L-20 0 Z M60 0 L90 -40 L110 -30 L140 -60 L140 0 Z" fill="${C.orange}"/><rect x="-140" y="0" width="280" height="120" fill="${C.yellow}"/>
    <rect x="-80" y="-10" width="150" height="70" rx="6" ${o(C.white)}/><rect x="-80" y="20" width="150" height="10" fill="${C.brown}"/><rect x="70" y="10" width="30" height="50" rx="4" ${o(C.white)}/><rect x="-60" y="0" width="30" height="20" ${o(C.sky, 3)}/><rect x="74" y="16" width="20" height="20" ${o(C.sky, 3)}/>${[-50, 60].map((x) => `<circle cx="${x}" cy="64" r="14" ${o(C.dark, 3)}/>`).join("")}<g transform="translate(-110 60)"><rect x="-6" y="-40" width="12" height="40" rx="6" ${o(C.green, 3)}/></g>`),
  tower: (o, ln, C) => `<rect x="-40" y="-110" width="80" height="210" ${o(C.grey)}/>${Array.from({ length: 16 }, (_, i) => `<rect x="${-30 + (i % 3) * 22}" y="${-96 + Math.floor(i / 3) * 34}" width="14" height="20" fill="${C.sky}"/>`).join("")}
    ${[[-100, 70, -10], [90, 60, 12]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-34" y="-40" width="68" height="80" ${o(C.white)}/><rect x="-28" y="-34" width="56" height="10" fill="${C.dark}"/>${[-16, -6, 4, 14, 24].map((yy) => `<path d="M-28 ${yy} L28 ${yy}" ${ln(2, C.grey)}/>`).join("")}</g>`).join("")}${T(0, -116, 30, C.gold, "$")}`,
  paperream: (o, ln, C) => `<path d="M-100 20 L20 -20 L120 20 L0 60 Z" ${o(C.white)}/><path d="M-100 20 L-100 70 L0 110 L0 60 Z" ${o(C.cream)}/><path d="M0 60 L0 110 L120 70 L120 20 Z" ${o(C.white)}/>${[30, 40, 50].map((y) => `<path d="M-100 ${y} L0 ${y + 40}" ${ln(1.5, C.grey)}/>`).join("")}<path d="M-50 40 L50 0 L70 8 L-30 48 Z" fill="${C.sky}" stroke="${C.dark}" stroke-width="2"/>
    <g transform="translate(-40 -60) rotate(-10)"><rect x="-50" y="-10" width="100" height="24" rx="6" ${o(C.red)}/><rect x="-50" y="14" width="100" height="12" rx="4" ${o(C.grey)}/></g>`,
  corgi: (o, ln, C) => `<path d="M-130 100 L130 100" ${ln(5)}/><g transform="translate(-10 40)"><ellipse rx="70" ry="32" ${o(C.orange)}/><ellipse cy="14" rx="50" ry="16" fill="${C.white}"/><path d="M-40 26 L-40 56 M40 26 L40 56" ${ln(12)}/><path d="M-40 26 L-40 56 M40 26 L40 56" ${ln(7, C.white)}/>
    <g transform="translate(70 -30)"><ellipse rx="30" ry="24" ${o(C.orange)}/><path d="M-20 -14 L-26 -46 L-4 -22 M10 -20 L20 -50 L26 -14" ${o(C.orange, 3)}/><ellipse cx="18" cy="8" rx="16" ry="10" fill="${C.white}"/><circle cx="32" cy="4" r="5" fill="#000"/><circle cx="4" cy="-6" r="3" fill="#000"/></g></g>
    <g transform="translate(-70 -70)"><path d="M-30 20 L-36 -20 L-16 0 L0 -30 L16 0 L36 -20 L30 20 Z" ${o(C.gold)}/><rect x="-32" y="16" width="64" height="12" ${o(C.gold, 3)}/></g>`,
  donut: (o, ln, C) => `<path fill-rule="evenodd" d="${ring(0, 0, 90)} ${ring(0, 0, 28)}" ${o(C.orange)}/><path fill-rule="evenodd" d="M-80 -20 Q-90 -80 0 -84 Q80 -84 82 -20 Q90 30 60 40 Q40 60 0 50 Q-40 66 -70 30 Q-90 10 -80 -20 Z ${ring(0, 0, 32)}" ${o(C.pink)}/>
    ${[[-50, -40, 30], [20, -60, -20], [60, -10, 60], [-60, 10, 80], [40, 30, 10], [-10, 44, -40], [0, -70, 90], [-30, -60, 0]].map(([x, y, r], i) => `<rect x="${x - 7}" y="${y - 2}" width="14" height="5" rx="2" transform="rotate(${r} ${x} ${y})" fill="${[C.yellow, C.blue, C.green, C.white][i % 4]}"/>`).join("")}`,
  bushhat: (o, ln, C) => `<path d="M-120 20 Q-100 0 -60 0 L-50 -60 Q0 -80 50 -60 L60 0 Q100 0 120 20 Q60 40 0 36 Q-60 40 -120 20 Z" ${o(C.brown)}/><path d="M-56 -10 Q0 4 56 -10 L54 -24 Q0 -10 -54 -24 Z" ${o(C.dark, 3)}/>${[-40, -24, -8, 8, 24, 40].map((x) => `<path d="M${x - 4} -12 L${x} 0 L${x + 4} -12 Z" ${o(C.white, 2)}/>`).join("")}
    <g transform="translate(0 70)"><path d="M-110 10 Q-50 -10 0 0 L70 -4 Q100 0 90 10 Q50 16 0 14 Q-50 22 -110 10 Z" ${o(C.green)}/><circle cx="50" cy="0" r="4" fill="#000"/></g>`,
  silverbus: (o, ln, C) => `<path d="M-140 60 Q0 40 140 60 L140 110 L-140 110 Z" ${o(C.orange)}/><rect x="-110" y="-10" width="200" height="70" rx="10" ${o(C.purple)}/>${[-90, -56, -22, 12, 46].map((x) => `<rect x="${x}" y="0" width="26" height="20" ${o(C.sky, 3)}/>`).join("")}${[-70, 60].map((x) => `<circle cx="${x}" cy="64" r="16" ${o(C.dark, 3)}/>`).join("")}
    <g transform="translate(0 -40)"><path d="M-60 20 L40 20 Q40 0 20 -4 L-20 -10 Q-40 -50 -50 -40 Q-50 -10 -60 0 Z" ${o(C.grey)}/><path d="M-60 20 L-64 40" ${ln(5)}/></g>${[[-90, -80], [90, -60], [110, -90]].map(([x, y]) => `<path d="${twinkle(x, y, 10)}" ${ln(4, C.white)}/>`).join("")}`,
  fedora: (o, ln, C) => `<path d="M-120 20 Q-60 -4 0 0 Q60 -4 120 20 Q60 40 0 36 Q-60 40 -120 20 Z" ${o(C.brown)}/><path d="M-60 6 L-50 -60 Q-20 -80 0 -60 Q20 -80 50 -60 L60 6 Z" ${o(C.brown)}/><path d="M-58 -10 L58 -10 L60 6 L-60 6 Z" ${o(C.dark, 3)}/><path d="M0 -60 Q-6 -40 0 -20" ${ln(3)}/>
    <path d="M-110 90 Q-60 50 0 80 Q60 110 100 60 Q120 40 90 40 Q70 50 80 70" fill="none" stroke="${C.dark}" stroke-width="10" stroke-linecap="round"/><path d="M-110 90 Q-60 50 0 80 Q60 110 100 60 Q120 40 90 40 Q70 50 80 70" fill="none" stroke="${C.brown}" stroke-width="5" stroke-linecap="round"/>`,
  onion: (o, ln, C) => `<path d="M-120 100 L-120 40 L-60 40 L-60 100 M-90 40 L-90 0 M-110 0 L-70 0 L-70 -20 L-110 -20 Z" ${o(C.brown, 4)}/>${T(-90, -4, 14, C.cream, "KEEP OUT")}
    <g transform="translate(40 20)"><path d="M0 -80 Q-14 -40 -60 -20 Q-90 20 -60 60 Q-30 90 0 90 Q30 90 60 60 Q90 20 60 -20 Q14 -40 0 -80 Z" ${o(C.purple)}/><path d="M0 -60 Q-30 0 -20 86 M0 -60 Q30 0 20 86 M0 -60 L0 90" ${ln(3, C.pink)}/><path d="M-8 -80 L-14 -110 M0 -80 L0 -114 M8 -80 L14 -108" ${ln(5, C.green)}/></g>
    <path d="M-130 100 L130 100" ${ln(5, C.green)}/>`,
  timecar: (o, ln, C) => `<path d="M-120 50 L-110 10 L-50 0 L-30 -30 L40 -30 L60 0 L120 10 L120 50 Z" ${o(C.grey)}/><path d="M-30 -30 L-20 -4 L50 -4 L40 -30 Z" ${o(C.sky, 3)}/>${[-70, 70].map((x) => `<circle cx="${x}" cy="54" r="22" ${o(C.dark)}/><circle cx="${x}" cy="54" r="8" ${o(C.grey, 3)}/>`).join("")}
    <path d="M-60 -100 L-40 -60 L-60 -56 L-30 -10" ${ln(6, C.yellow)}/><path d="M130 30 L170 30" ${ln(0)}/>${[-10, 10, 30].map((y) => `<path d="M-120 ${y + 20} L-150 ${y + 20}" ${ln(6, C.orange)}/>`).join("")}<g transform="translate(80 -80)"><circle r="26" ${o(C.white)}/><path d="M0 0 L0 -18 M0 0 L12 6" ${ln(4)}/></g>`,
  rug: (o, ln, C) => `<path d="M-130 30 L130 30 L110 100 L-110 100 Z" ${o(C.red)}/><path d="M-110 40 L110 40 L96 90 L-96 90 Z" fill="none" stroke="${C.yellow}" stroke-width="4"/><path d="M-60 54 L0 70 L60 54 L0 84 Z" ${o(C.orange, 3)}/>
    <g transform="translate(-50 -40)"><circle r="40" ${o(C.dark)}/><circle cx="-12" cy="-14" r="6" fill="${C.grey}"/><circle cx="8" cy="-18" r="6" fill="${C.grey}"/><circle cx="-2" cy="2" r="6" fill="${C.grey}"/></g>
    <g transform="translate(60 -50)"><path d="M-24 -30 L24 -30 L20 30 L-20 30 Z" ${o(C.white)}/><path d="M-22 -4 L22 -4 L20 30 L-20 30 Z" ${o(C.cream, 3)}/></g>`,
  rosetux: (o, ln, C) => `<path d="M-120 100 L-80 -60 L-20 -80 L0 -20 L20 -80 L80 -60 L120 100 Z" ${o(C.dark)}/><path d="M-20 -80 L0 -20 L20 -80 Z" ${o(C.white)}/><path d="M-20 -80 L-60 60 M20 -80 L60 60" ${ln(3, C.grey)}/><path d="M-14 -76 L0 -66 L14 -76 L14 -60 L0 -66 L-14 -60 Z" ${o(C.dark, 2)}/>
    <g transform="translate(-50 -20)">${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-8" r="9" transform="rotate(${a})" ${o(C.red, 2)}/>`).join("")}<circle r="6" ${o(C.red, 2)}/>${leaf(o, C, 6, 10, 60, .8)}</g>`,
  van: (o, ln, C) => `<path d="M-120 60 L-120 -40 Q-120 -60 -100 -60 L60 -60 Q80 -60 90 -30 L120 10 L120 60 Z" ${o(C.teal)}/><path d="M60 -50 L84 -20 L60 -20 Z" ${o(C.sky, 3)}/><rect x="-100" y="-46" width="40" height="26" ${o(C.sky, 3)}/><rect x="-50" y="-46" width="40" height="26" ${o(C.sky, 3)}/>
    ${[[-70, 20, C.orange], [-20, 10, C.green], [30, 24, C.orange]].map(([x, y, c]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-10" r="8" transform="rotate(${a})" ${o(c, 2)}/>`).join("")}<circle r="5" fill="${C.yellow}"/></g>`).join("")}${[-70, 70].map((x) => `<circle cx="${x}" cy="64" r="20" ${o(C.dark)}/><circle cx="${x}" cy="64" r="7" ${o(C.grey, 3)}/>`).join("")}`,
  clapstars: (o, ln, C) => `<g transform="translate(-10 10)"><rect x="-90" y="-20" width="180" height="110" rx="6" ${o(C.dark)}/><path d="M-90 -20 L90 -20 L84 -60 L-96 -40 Z" ${o(C.white)}/>${[-60, -20, 20, 60].map((x) => `<path d="M${x} -56 L${x + 20} -24" ${ln(10, C.dark)}/>`).join("")}<path d="M-70 20 L70 20 M-70 50 L30 50" ${ln(3, C.white)}/></g>
    ${[[-110, -90, 12], [-40, -110, 8], [100, -100, 14], [120, -40, 8]].map(([x, y, r]) => `<path d="${star(x, y, r)}" ${o(C.yellow, 2)}/>`).join("")}`,
  mansion: (o, ln, C) => oval("mns", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.dark}"/><circle cx="80" cy="-70" r="26" fill="${C.cream}"/><path d="M-140 80 Q0 40 140 80 L140 120 L-140 120 Z" fill="${C.green}"/>
    <path d="M-90 70 L-90 -10 L-60 -40 L-30 -10 L-30 -40 L30 -40 L30 -10 L60 -40 L90 -10 L90 70 Z" fill="${C.grey}" stroke="${C.dark}" stroke-width="3"/>${[[-76, 0], [-50, 0], [-14, -24], [6, -24], [50, 0], [74, 0], [-76, 30], [74, 30]].map(([x, y]) => `<rect x="${x - 6}" y="${y}" width="12" height="16" fill="${C.yellow}"/>`).join("")}<path d="M-12 70 L-12 30 L12 30 L12 70" fill="${C.brown}" stroke="${C.dark}" stroke-width="3"/>`),
  irongauntlet: (o, ln, C) => `<g transform="translate(0 10)"><path d="M-50 100 L-56 20 L-60 -40 Q-60 -54 -46 -54 Q-34 -54 -34 -40 L-34 -70 Q-34 -84 -20 -84 Q-6 -84 -6 -70 L-6 -76 Q-6 -90 8 -90 Q22 -90 22 -76 L22 -64 Q22 -78 36 -78 Q50 -78 50 -64 L50 30 L40 100 Z" ${o(C.red)}/>
    <path d="M-34 -40 L-34 -10 M-6 -70 L-6 -10 M22 -64 L22 -10" ${ln(3)}/><circle cy="30" r="18" ${o(C.sky, 4)}/><circle cy="30" r="9" fill="${C.white}"/><path d="M-50 70 L44 70" ${ln(5, C.gold)}/></g>`,
  boa: (o, ln, C) => `<rect x="-120" y="-110" width="240" height="140" ${o(C.dark)}/>${[-90, -50, -10, 30, 70].map((x) => `<rect x="${x}" y="-110" width="12" height="140" ${o(C.grey, 3)}/>`).join("")}
    <path d="M-120 60 Q-80 20 -40 60 Q0 100 40 60 Q80 20 120 60" fill="none" stroke="${C.pink}" stroke-width="26" stroke-linecap="round"/>${Array.from({ length: 14 }, (_, i) => `<path d="M${-116 + i * 17} ${60 + Math.sin(i) * 14} l-6 -14 M${-116 + i * 17} ${60 + Math.sin(i) * 14} l6 14" ${ln(3, C.white)}/>`).join("")}`,
  cancan: (o, ln, C) => `${[-60, 0, 60].map((x, i) => `<g transform="translate(${x} 0)"><path d="M-36 -20 Q0 -40 36 -20 L50 30 Q0 50 -50 30 Z" ${o([C.red, C.white, C.red][i])}/>${[-30, -10, 10, 30].map((d) => `<path d="M${d - 10} 30 Q${d} 44 ${d + 10} 30" ${ln(3, C.dark)}/>`).join("")}<path d="M-14 34 L-20 100 M14 34 L${i === 1 ? 40 : 20} ${i === 1 ? -60 : 100}" ${ln(10)}/><path d="M-14 34 L-20 100 M14 34 L${i === 1 ? 40 : 20} ${i === 1 ? -60 : 100}" ${ln(6, C.cream)}/></g>`).join("")}
    <path d="M-120 100 L120 100" ${ln(5, C.brown)}/>`,
  redlens: (o, ln, C) => `<rect x="-60" y="-120" width="120" height="240" rx="10" ${o(C.grey)}/><rect x="-46" y="-104" width="92" height="20" ${o(C.dark, 3)}/><circle cy="0" r="44" ${o(C.dark)}/><circle cy="0" r="30" ${o(C.red, 3)}/><circle cy="0" r="12" fill="${C.yellow}"/><circle cx="-10" cy="-12" r="5" fill="${C.white}"/>
    ${[60, 74, 88].map((y) => `<path d="M-40 ${y} L40 ${y}" ${ln(3)}/>`).join("")}`,
  toybox: (o, ln, C) => `<rect x="-110" y="0" width="160" height="100" rx="6" ${o(C.red)}/><path d="M-110 0 L50 0 L70 -30 L-90 -30 Z" ${o(C.orange)}/>${[-80, -30, 20].map((x, i) => `<rect x="${x - 16}" y="30" width="32" height="32" ${o([C.yellow, C.blue, C.green][i], 3)}/>${T(x, 56, 22, C.dark, "ABC"[i])}`).join("")}
    <g transform="translate(80 10) rotate(10)"><path d="M-14 -70 L14 -70 L14 30 L44 40 L44 60 L-14 60 Z" ${o(C.brown)}/><path d="M-14 -40 L14 -40" ${ln(3, C.yellow)}/><path d="M44 50 L60 50" ${ln(4, C.grey)}/></g>`,
  rockinghorse: (o, ln, C) => `<path d="M-120 90 Q0 130 120 90" ${ln(10, C.brown)}/><path d="M-80 100 L-60 20 M80 100 L60 20 M-40 100 L-30 20 M40 100 L30 20" ${ln(6)}/>
    <ellipse cy="10" rx="70" ry="26" ${o(C.cream)}/><path d="M50 0 L80 -60" ${ln(26)}/><path d="M50 0 L80 -60" ${ln(18, C.cream)}/><ellipse cx="92" cy="-62" rx="26" ry="14" transform="rotate(30 92 -62)" ${o(C.cream)}/><path d="M64 -30 Q50 -70 70 -86" ${ln(8, C.dark)}/><path d="M-70 0 Q-100 10 -96 40" ${ln(8, C.dark)}/><circle cx="90" cy="-66" r="3" fill="#000"/><path d="M-20 -20 L20 -20 L14 0 L-14 0 Z" ${o(C.red, 3)}/>`,
  streetsign: (o, ln, C) => `<path d="M-60 100 L-60 -100" ${ln(8, C.grey)}/><rect x="-130" y="-100" width="140" height="36" rx="4" ${o(C.green)}/>${T(-60, -74, 22, C.white, "? St")}
    <g transform="translate(60 20)"><path d="M-40 -40 L40 -40 L32 80 L-32 80 Z" ${o(C.grey)}/>${[-20, 0, 20].map((x) => `<path d="M${x} -30 L${x * .8} 70" ${ln(3)}/>`).join("")}<ellipse cy="-46" rx="46" ry="12" ${o(C.grey)}/><rect x="-10" y="-62" width="20" height="8" rx="3" ${o(C.dark, 2)}/></g><path d="M-130 100 L130 100" ${ln(4)}/>`,
  teddyegg: (o, ln, C) => `<g transform="translate(-50 10)"><circle cx="-34" cy="-70" r="16" ${o(C.brown)}/><circle cx="34" cy="-70" r="16" ${o(C.brown)}/><circle cy="-46" r="40" ${o(C.brown)}/><ellipse cy="-34" rx="18" ry="14" ${o(C.cream, 3)}/><circle cy="-40" r="5" fill="#000"/><circle cx="-14" cy="-56" r="4" fill="#000"/><circle cx="14" cy="-56" r="4" fill="#000"/><ellipse cy="40" rx="46" ry="54" ${o(C.brown)}/><ellipse cy="46" rx="26" ry="32" ${o(C.cream, 3)}/></g>
    <g transform="translate(70 30)"><ellipse rx="40" ry="50" ${o(C.white)}/><path d="M-38 0 L38 0" ${ln(4, C.red)}/><circle cx="-12" cy="-14" r="4" fill="#000"/><circle cx="12" cy="-14" r="4" fill="#000"/><path d="M-10 14 Q0 22 10 14" ${ln(3)}/><path d="M-30 30 L-46 60 M30 30 L46 60" ${ln(5)}/></g>`,
  /* ---------- batch 10: true/false (general, history) ---------- */
  cardstack: (o, ln, C) => `${[-40, -20, 0, 20, 40].map((r, i) => `<g transform="rotate(${r} 0 90)"><rect x="-40" y="-90" width="80" height="120" rx="8" ${o(C.white, 4)}/>${i === 4 ? `${T(-22, -60, 22, C.red, "A")}<path d="M0 -40 Q-20 -60 -20 -34 Q-20 -16 0 0 Q20 -16 20 -34 Q20 -60 0 -40 Z" ${o(C.red, 3)}/>` : ""}</g>`).join("")}${T(100, -70, 50, C.white, "?")}`,
  breadtray: (o, ln, C) => `<path d="M-120 40 L120 40 L100 90 L-100 90 Z" ${o(C.brown)}/>${[[-80, 20], [-40, 16], [0, 20], [40, 16], [80, 20], [-60, -10], [-20, -14], [20, -10], [60, -14]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="22" ry="16" ${o(C.orange, 3)}/><path d="M${x - 8} ${y - 6} Q${x} ${y - 12} ${x + 8} ${y - 6}" ${ln(2, C.yellow)}/>`).join("")}${T(0, -60, 50, C.white, "?")}`,
  eiffelseasons: (o, ln, C) => `<path d="M-50 100 Q-20 0 -8 -110 L8 -110 Q20 0 50 100 L30 100 Q10 40 0 40 Q-10 40 -30 100 Z" ${o(C.brown)}/><path d="M-30 30 L30 30 M-16 -30 L16 -30" ${ln(5)}/>
    <circle cx="-90" cy="-70" r="26" ${o(C.yellow)}/>${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M0 -34 L0 -44" transform="translate(-90 -70) rotate(${a})" ${ln(4, C.yellow)}/>`).join("")}
    <g transform="translate(90 -60)">${[0, 60, 120].map((a) => `<path d="M0 -26 L0 26" transform="rotate(${a})" ${ln(5, C.sky)}/>`).join("")}</g><path d="M70 40 L70 90 M62 48 L70 40 L78 48 M62 82 L70 90 L78 82" ${ln(4, C.white)}/>`,
  oldhoney: (o, ln, C) => `<path d="M-50 -40 L50 -40 Q70 -40 70 0 L70 70 Q70 100 40 100 L-40 100 Q-70 100 -70 70 L-70 0 Q-70 -40 -50 -40 Z" ${o(C.orange)}/><rect x="-56" y="-70" width="112" height="30" rx="6" ${o(C.brown)}/><path d="M-56 -40 Q-40 -20 -30 -40 Q-20 -10 -10 -40" ${o(C.orange, 3)}/>
    <rect x="-40" y="10" width="80" height="50" rx="4" ${o(C.cream, 3)}/>${T(0, 44, 22, C.dark, "HONEY")}<path d="M60 -100 L120 -100 L120 -40 M60 -100 L120 -40 M90 -100 L120 -70 M60 -100 Q100 -80 120 -40" ${ln(2, C.white)}/>`,
  calpages: (o, ln, C) => `${[[-30, -10, -10], [0, 0, 0], [30, 10, 10]].map(([x, y, r], i) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-60" y="-80" width="120" height="140" rx="6" ${o(C.white)}/><rect x="-60" y="-80" width="120" height="30" rx="6" ${o(C.red)}/>${i === 2 ? T(0, 30, 60, C.dark, "?") : ""}</g>`).join("")}`,
  idot: (o, ln, C) => `<rect x="-26" y="-20" width="52" height="120" rx="6" ${o(C.white)}/><circle cy="-70" r="28" ${o(C.white)}/><g transform="translate(70 -70)"><circle r="40" ${o(C.sky, 5)}/><path d="M28 28 L60 60" ${ln(12, C.brown)}/></g><path d="M-60 -70 L-40 -70" ${ln(4, C.yellow)}/>`,
  sandglass: (o, ln, C) => `<path d="M-130 100 Q-90 30 -40 100 Z" ${o(C.yellow)}/>${[[-100, 80], [-80, 70], [-70, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${C.brown}"/>`).join("")}<path d="M-20 70 L10 70" ${ln(4, C.white)}/><path d="M10 64 L22 70 L10 76 Z" ${o(C.white, 2)}/>
    <g transform="translate(70 0)"><path d="M-14 -100 L14 -100 L14 -60 Q40 -40 40 0 L40 90 Q40 100 30 100 L-30 100 Q-40 100 -40 90 L-40 0 Q-40 -40 -14 -60 Z" ${o(C.sky)}/><path d="M-26 -20 Q-26 -30 -14 -40" ${ln(5, C.white)}/></g>`,
  timeflow: (o, ln, C) => `<circle cx="-40" cy="-10" r="70" ${o(C.white)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 -60 L0 -52" transform="translate(-40 -10) rotate(${i * 30})" ${ln(4)}/>`).join("")}<path d="M-40 -10 L-40 -50 M-40 -10 L-10 10" ${ln(5)}/>
    ${[[60, -80, 15], [90, -30, -10], [70, 30, 20], [100, 80, -15]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-20" y="-24" width="40" height="48" ${o(C.cream, 3)}/><rect x="-20" y="-24" width="40" height="12" fill="${C.red}" stroke="${C.dark}" stroke-width="3"/></g>`).join("")}`,
  giftstatue: (o, ln, C) => `<rect x="-80" y="0" width="160" height="100" ${o(C.blue)}/><rect x="-90" y="-20" width="180" height="30" ${o(C.blue)}/><path d="M0 -20 L0 100" ${ln(18, C.red)}/><path d="M0 -20 Q-60 -70 -50 -30 Q-40 -20 0 -20 Q40 -20 50 -30 Q60 -70 0 -20 Z" ${o(C.red)}/>
    <g transform="translate(60 -70) rotate(15)"><path d="M-10 0 L10 0 L6 40 L-6 40 Z" ${o(C.teal)}/><path d="M-12 0 Q-16 -30 0 -40 Q16 -30 12 0 Z" ${o(C.orange)}/></g>`,
  hatballs: (o, ln, C) => `<g transform="translate(0 20)"><ellipse cy="60" rx="90" ry="18" ${o(C.dark)}/><rect x="-56" y="-60" width="112" height="120" ${o(C.dark)}/><rect x="-56" y="20" width="112" height="16" fill="${C.red}"/><ellipse cy="-60" rx="56" ry="12" ${o(C.dark)}/></g>
    ${[[-60, -80], [0, -110], [60, -80]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="22" ${o(C.white)}/><path d="${star(0, 0, 8, 5, .8)}" fill="${C.dark}"/></g>`).join("")}`,
  bananas: (o, ln, C) => `${[-30, 0, 30].map((d) => `<path d="M${-70 + d * .3} ${-60 + d} Q${-60 + d} ${40 + d} ${60 + d * .2} ${50 + d * .6} Q${-20 + d} ${20 + d} ${-56 + d * .3} ${-60 + d} Z" ${o(C.yellow)}/><path d="M${58 + d * .2} ${48 + d * .6} l8 2" ${ln(5, C.brown)}/>`).join("")}<path d="M-70 -90 L-60 -60" ${ln(10, C.brown)}/><g transform="translate(70 -50)"><circle r="30" ${o(C.sky, 5)}/><path d="M22 22 L44 44" ${ln(10, C.brown)}/></g>`,
  strawberry: (o, ln, C) => `<path d="M0 100 Q-90 40 -80 -20 Q-70 -60 0 -50 Q70 -60 80 -20 Q90 40 0 100 Z" ${o(C.red)}/>${[[-40, -10], [0, -20], [40, -10], [-30, 30], [20, 20], [0, 60], [-50, 10], [50, 20]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="5" fill="${C.yellow}"/>`).join("")}
    <path d="M-50 -50 L-30 -70 L0 -56 L30 -70 L50 -50 L20 -46 L0 -36 L-20 -46 Z" ${o(C.green)}/><path d="M0 -60 L4 -90" ${ln(6, C.green)}/>`,
  flamingos: (o, ln, C) => `<path d="M-140 90 L140 90" ${ln(5, C.blue)}/>${[[-80, 0, 1], [0, -20, -1], [80, 10, 1]].map(([x, y, f]) => `<g transform="translate(${x} ${y}) scale(${f} 1)"><ellipse rx="34" ry="20" ${o(C.pink)}/><path d="M24 -6 Q40 -40 20 -60 Q10 -76 24 -84" ${ln(10)}/><path d="M24 -6 Q40 -40 20 -60 Q10 -76 24 -84" ${ln(6, C.pink)}/><circle cx="26" cy="-84" r="9" ${o(C.pink, 3)}/><path d="M32 -84 L44 -76 L36 -72" ${o(C.dark, 2)}/><path d="M0 18 L0 ${90 - y} M6 18 L14 40 L4 50" ${ln(4)}/></g>`).join("")}`,
  portrait: (o, ln, C) => `<rect x="-90" y="-110" width="180" height="200" ${o(C.gold)}/><rect x="-74" y="-94" width="148" height="168" ${o(C.green, 3)}/><path d="M-74 0 Q-40 -20 0 -10 Q40 -30 74 -10 L74 74 L-74 74 Z" fill="${C.teal}" stroke="${C.dark}" stroke-width="2"/>
    <ellipse cy="-30" rx="30" ry="38" ${o(C.cream, 3)}/><path d="M-30 -40 Q-36 0 -50 74 L50 74 Q36 0 30 -40 Q30 -76 0 -76 Q-30 -76 -30 -40 Z" fill="${C.brown}" stroke="${C.dark}" stroke-width="3"/><ellipse cy="-30" rx="24" ry="34" ${o(C.cream, 3)}/><path d="M-30 30 Q0 50 30 30 L40 74 L-40 74 Z" ${o(C.dark, 3)}/><path d="M-6 -8 Q0 -4 6 -8" ${ln(2)}/>${T(0, -36, 26, C.dark, "?")}`,
  planetclocks: (o, ln, C) => `${[[-70, -40, 40, C.blue], [60, -50, 30, C.red], [10, 60, 50, C.orange]].map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" ${o(c)}/><g transform="translate(${x + r * .7} ${y - r * .7})"><circle r="16" ${o(C.white, 3)}/><path d="M0 0 L0 -9 M0 0 L7 3" ${ln(2.5)}/></g>`).join("")}${[[-120, 70], [120, 30], [110, -110]].map(([x, y]) => `<path d="${star(x, y, 7)}" fill="${C.white}"/>`).join("")}`,
  tally: (o, ln, C) => `<rect x="-120" y="-80" width="240" height="150" rx="6" ${o(C.dark)}/>${[-90, -30].map((x) => `${[0, 12, 24, 36].map((d) => `<path d="M${x + d} -50 L${x + d} 30" ${ln(5, C.white)}/>`).join("")}<path d="M${x - 8} 10 L${x + 44} -30" ${ln(5, C.white)}/>`).join("")}${T(70, 10, 60, C.white, "?")}<rect x="-40" y="76" width="80" height="14" rx="4" ${o(C.cream)}/>`,
  eggcartons: (o, ln, C) => `${[60, 20, -20, -60].map((y, k) => `<g transform="translate(${k % 2 ? 10 : -10} ${y})"><path d="M-100 0 L100 0 L90 30 L-90 30 Z" ${o(C.grey)}/>${Array.from({ length: 6 }, (_, i) => `<ellipse cx="${-75 + i * 30}" cy="-4" rx="12" ry="14" ${o(C.cream, 3)}/>`).join("")}</g>`).join("")}${T(0, -100, 34, C.white, "?")}`,
  nigiri: (o, ln, C) => `<rect x="-120" y="50" width="240" height="30" rx="6" ${o(C.brown)}/>${[-70, 0, 70].map((x, i) => `<g transform="translate(${x} 20)"><ellipse rx="30" ry="18" ${o(C.white)}/><path d="M-32 -6 Q0 -30 32 -6 Q0 -14 -32 -6 Z" ${o([C.orange, C.green, C.yellow][i])}/>${i === 1 ? `<rect x="-6" y="-14" width="12" height="28" fill="${C.dark}"/>` : ""}</g>`).join("")}
    <g transform="translate(60 -60)"><path d="M-30 -10 Q0 -40 30 -10 Z" ${o(C.green)}/></g>${T(-60, -50, 50, C.white, "?")}`,
  carvedmount: (o, ln, C) => `<path d="M-140 100 L-100 -20 L-60 -60 L0 -80 L60 -60 L100 -10 L140 100 Z" ${o(C.grey)}/><path d="M-80 0 L-60 30 M60 -20 L80 20 M-20 60 L0 80" ${ln(3)}/>${T(0, 20, 80, C.white, "?")}<path d="M-140 100 Q-60 70 0 90 Q60 70 140 100" ${ln(6, C.green)}/>`,
  fortune: (o, ln, C) => `<path d="M-90 20 Q-80 -70 0 -60 Q80 -70 90 20 Q40 0 0 30 Q-40 0 -90 20 Z" ${o(C.yellow)}/><path d="M0 -60 Q-10 -10 0 30" ${ln(4, C.orange)}/>
    <g transform="translate(30 50) rotate(-10)"><rect x="-70" y="-14" width="140" height="28" ${o(C.white, 3)}/><path d="M-56 0 L-10 0 M0 0 L50 0" ${ln(3, C.red)}/></g>`,
  drafting: (o, ln, C) => `<path d="M-100 80 A100 100 0 0 1 100 80 Z" ${o(C.sky)}/><path d="M-60 80 A60 60 0 0 1 60 80" ${ln(2)}/>${Array.from({ length: 13 }, (_, i) => `<path d="M0 -100 L0 -90" transform="translate(0 80) rotate(${-90 + i * 15})" ${ln(2)}/>`).join("")}
    <g transform="translate(40 -40) rotate(20)"><path d="M0 -60 L-24 40 M0 -60 L24 40" ${ln(6, C.grey)}/><circle cy="-64" r="8" ${o(C.grey, 3)}/></g>${T(-80, -60, 50, C.white, "?")}`,
  rook: (o, ln, C) => `<rect x="-60" y="70" width="120" height="30" rx="4" ${o(C.white)}/><path d="M-44 70 L-36 -30 L36 -30 L44 70 Z" ${o(C.white)}/><path d="M-50 -30 L-50 -80 L-30 -80 L-30 -60 L-10 -60 L-10 -80 L10 -80 L10 -60 L30 -60 L30 -80 L50 -80 L50 -30 Z" ${o(C.white)}/>
    <path d="M-38 0 L38 0 M-40 40 L40 40" ${ln(3, C.grey)}/>`,
  cape: (o, ln, C) => `<g transform="translate(60 -30)"><path d="M0 -60 L0 -20 Q-40 10 -60 100 Q20 110 60 100 Q40 10 0 -20" ${o(C.red)}/><path d="M-20 -60 L20 -60" ${ln(6, C.brown)}/></g>
    <g transform="translate(-60 40)"><ellipse rx="50" ry="26" ${o(C.dark)}/><path d="M40 -16 L70 -16 Q86 0 70 16 L40 12 Z" ${o(C.dark)}/><path d="M56 -16 Q50 -40 36 -36 M66 -16 Q76 -40 88 -34" ${ln(6, C.cream)}/><path d="M-36 20 L-36 46 M-10 22 L-10 46 M16 22 L16 46 M36 20 L36 46" ${ln(8)}/><path d="M-80 30 l-14 10 M-90 10 l-14 0" ${ln(3, C.white)}/></g>`,
  pie: (o, ln, C) => `<path d="M-110 20 L110 20 L96 70 L-96 70 Z" ${o(C.grey)}/><ellipse cy="20" rx="110" ry="30" ${o(C.orange)}/><path d="M-100 20 Q-90 4 -80 20 Q-70 4 -60 20 Q-50 4 -40 20 Q-30 4 -20 20 Q-10 4 0 20 Q10 4 20 20 Q30 4 40 20 Q50 4 60 20 Q70 4 80 20 Q90 4 100 20" ${ln(4, C.yellow)}/>
    ${T(0, 30, 50, C.dark, "π")}<path d="M-30 -20 q-10 -20 0 -40 M10 -20 q-10 -20 0 -40" ${ln(4, C.white)}/>`,
  oldnewbricks: (o, ln, C) => { const b = (x, y, c) => `<rect x="${x}" y="${y}" width="80" height="40" rx="4" ${o(c)}/>${[0, 1, 2, 3].map((i) => `<rect x="${x + 6 + i * 19}" y="${y - 10}" width="12" height="10" rx="2" ${o(c, 3)}/>`).join("")}`;
    return b(-110, 40, C.red) + b(-30, 40, C.blue) + b(-70, -12, C.yellow) + T(-70, 106, 22, C.white, "1958") + T(10, 106, 22, C.white, "TODAY") + `<path d="M60 -60 L90 -30 M90 -60 L60 -30" ${ln(0)}/>` + T(90, -40, 50, C.white, "?"); },
  qtile: (o, ln, C) => `<rect x="-60" y="-60" width="120" height="120" rx="10" ${o(C.cream)}/>${T(-6, 30, 80, C.dark, "Q")}${T(36, 48, 26, C.red, "?")}
    ${[[-110, 90], [-70, 90], [70, 90], [110, 90]].map(([x, y], i) => `<rect x="${x - 16}" y="${y - 16}" width="32" height="32" rx="4" ${o(C.cream, 3)}/>${T(x, y + 9, 22, C.dark, "ABCD"[i])}`).join("")}`,
  bicorne: (o, ln, C) => `<path d="M-110 0 Q-60 -80 0 -60 Q60 -80 110 0 Q60 -20 0 -10 Q-60 -20 -110 0 Z" ${o(C.dark)}/><circle cx="0" cy="-40" r="12" ${o(C.red, 3)}/><circle cx="0" cy="-40" r="6" fill="${C.white}"/>
    <rect x="80" y="10" width="40" height="100" ${o(C.yellow)}/>${[20, 40, 60, 80, 100].map((y, i) => `<path d="M80 ${y} L${i % 2 ? 96 : 104} ${y}" ${ln(3)}/>`).join("")}${T(-20, 70, 50, C.white, "?")}`,
  hillwall: (o, ln, C) => oval("hwl", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-140 40 Q-80 -30 -20 20 Q40 60 140 -10 L140 120 L-140 120 Z" fill="${C.green}"/>
    <path d="M-140 30 Q-80 -40 -20 10 Q40 50 140 -20" fill="none" stroke="${C.dark}" stroke-width="22"/><path d="M-140 30 Q-80 -40 -20 10 Q40 50 140 -20" fill="none" stroke="${C.grey}" stroke-width="16"/><path d="M-140 30 Q-80 -40 -20 10 Q40 50 140 -20" fill="none" stroke="${C.dark}" stroke-width="2" stroke-dasharray="10 10"/>
    <rect x="-30" y="-10" width="30" height="30" fill="${C.grey}" stroke="${C.dark}" stroke-width="3"/>`),
  threeships: (o, ln, C) => `<path d="M-140 60 Q-110 48 -90 60 T-50 60 T-10 60 T30 60 T70 60 T110 60 T150 60 L150 110 L-140 110 Z" ${o(C.blue)}/>${[[-80, 30, .7], [0, 10, 1], [80, 34, .6]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-50 0 L50 0 L40 24 L-40 24 Z" ${o(C.brown)}/><path d="M0 0 L0 -90" ${ln(4)}/><path d="M-30 -80 L30 -80 L26 -20 L-26 -20 Z" ${o(C.white)}/><path d="M-10 -56 L10 -56 M0 -66 L0 -46" ${ln(6, C.red)}/></g>`).join("")}`,
  bayship: (o, ln, C) => oval("bys", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-140 -40 Q-40 -20 -20 40 Q0 100 140 80 L140 120 L-140 120 Z" fill="${C.blue}"/><path d="M-140 -40 Q-40 -20 -20 40 Q0 100 140 80 L140 -120 L-140 -120" fill="none"/><path d="M60 -120 Q80 0 140 30 L140 -120 Z" fill="${C.green}"/><path d="M-140 -40 Q-60 -60 -40 -120 L-140 -120 Z" fill="${C.green}"/>
    <g transform="translate(-40 50) scale(.7)"><path d="M-50 0 L50 0 L40 24 L-40 24 Z" ${o(C.brown)}/><path d="M0 0 L0 -90" ${ln(4)}/><path d="M-30 -80 L30 -80 L26 -20 L-26 -20 Z" ${o(C.white)}/></g>${T(50, 76, 26, C.white, "17??")}`),
  wallcal: (o, ln, C) => `${[0, 1, 2].map((r) => Array.from({ length: 5 }, (_, i) => `<rect x="${-130 + i * 54 + (r % 2) * 27}" y="${30 + r * 24}" width="52" height="22" ${o(C.grey, 3)}/>`).join("")).join("")}
    <g transform="translate(0 -50)"><rect x="-60" y="-50" width="120" height="90" rx="6" ${o(C.white)}/><rect x="-60" y="-50" width="120" height="24" rx="6" ${o(C.red)}/>${T(0, 26, 40, C.dark, "?")}</g>`,
  vikinghelm: (o, ln, C) => `<path d="M-70 40 Q-70 -70 0 -70 Q70 -70 70 40 Z" ${o(C.grey)}/><path d="M-74 40 L74 40" ${ln(12, C.brown)}/><path d="M0 -70 L0 40" ${ln(8, C.brown)}/><path d="M-6 40 L-6 90 L6 90 L6 40" ${o(C.grey, 3)}/>
    <path d="M-70 -20 Q-120 -40 -110 -100 M70 -20 Q120 -40 110 -100" fill="none" stroke="${C.white}" stroke-width="5" stroke-dasharray="8 8"/>${T(-86, -90, 30, C.white, "?")}${T(86, -90, 30, C.white, "?")}`,
  timeline3: (o, ln, C) => `<path d="M-130 40 L130 40" ${ln(6, C.white)}/>${[-100, 0, 100].map((x) => `<path d="M${x} 30 L${x} 50" ${ln(5, C.white)}/>`).join("")}
    <path d="M-130 20 L-100 -40 L-70 20 Z" ${o(C.yellow)}/><g transform="translate(0 -10)"><path d="M-20 20 L-24 -10 L-10 4 L0 -16 L10 4 L24 -10 L20 20 Z" ${o(C.gold)}/></g><g transform="translate(100 -20)"><path d="M0 -40 Q14 -20 14 20 L-14 20 Q-14 -20 0 -40 Z" ${o(C.white)}/><path d="M-14 10 L-24 30 L-14 24 M14 10 L24 30 L14 24" ${o(C.red, 3)}/></g>
    <path d="M-100 70 Q-50 100 0 70 M0 70 Q50 100 100 70" fill="none" stroke="${C.yellow}" stroke-width="3" stroke-dasharray="6 6"/>${T(-50, 110, 26, C.white, "?")}${T(50, 110, 26, C.white, "?")}`,
  brodie: (o, ln, C) => `<path d="M-110 20 Q-60 -80 0 -80 Q60 -80 110 20 Q0 40 -110 20 Z" ${o(C.green)}/><path d="M-110 20 Q0 40 110 20" ${ln(4, C.dark)}/><path d="M-40 26 Q-40 60 -10 64 M40 26 Q40 60 10 64" ${ln(4, C.brown)}/>
    ${[[-90, 80], [-40, 90], [40, 90], [90, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" ${o(C.red, 3)}/><circle cx="${x}" cy="${y}" r="3" fill="${C.dark}"/>`).join("")}`,
  press: (o, ln, C) => `<path d="M-80 100 L-80 -100 M80 100 L80 -100 M-90 -100 L90 -100" ${ln(14, C.brown)}/><rect x="-60" y="-40" width="120" height="20" ${o(C.brown)}/><path d="M0 -100 L0 -40" ${ln(10, C.grey)}/><path d="M0 -76 L60 -86" ${ln(8, C.brown)}/>
    <rect x="-70" y="30" width="140" height="20" ${o(C.grey)}/><rect x="-50" y="10" width="100" height="20" ${o(C.white, 3)}/>${[-36, -20, -4, 12, 28].map((x) => `<path d="M${x} 16 L${x + 10} 16 M${x} 22 L${x + 8} 22" ${ln(2)}/>`).join("")}`,
  oxaztec: (o, ln, C) => `<g transform="translate(-60 0)">${[-40, 0, 40].map((x, i) => `<rect x="${x - 14}" y="${-40 + Math.abs(x) * .5}" width="28" height="${140 - Math.abs(x) * .5}" ${o(C.cream)}/><path d="M${x - 16} ${-40 + Math.abs(x) * .5} L${x} ${-90 + Math.abs(x) * .5} L${x + 16} ${-40 + Math.abs(x) * .5} Z" ${o(C.grey, 3)}/>`).join("")}</g>
    <g transform="translate(70 40)">${[0, 1, 2, 3].map((i) => `<rect x="${-50 + i * 10}" y="${40 - i * 26}" width="${100 - i * 20}" height="26" ${o(C.yellow, 3)}/>`).join("")}<rect x="-12" y="-80" width="24" height="20" ${o(C.red, 3)}/></g>${T(4, -90, 40, C.white, "?")}`,
  templearch: (o, ln, C) => `<g transform="translate(-60 10)"><path d="M-60 -30 L0 -70 L60 -30 Z" ${o(C.white)}/>${[-44, -16, 16, 44].map((x) => `<rect x="${x - 7}" y="-30" width="14" height="100" ${o(C.white, 3)}/>`).join("")}<rect x="-64" y="70" width="128" height="16" ${o(C.white)}/></g>
    <g transform="translate(70 20)"><path d="M-50 70 L-50 -50 L50 -50 L50 70 L24 70 L24 0 Q0 -30 -24 0 L-24 70 Z" ${o(C.yellow)}/></g><g transform="translate(-60 -100)">${leaf(o, C, -30, 0, -20, 1)}${leaf(o, C, 6, -4, 20, 1)}</g>`,
  fire: (o, ln, C) => `<path d="M-130 100 L130 100" ${ln(5)}/>${[[-80, 40], [0, 20], [80, 50]].map(([x, h]) => `<path d="M${x - 40} 100 L${x - 40} ${h} L${x} ${h - 40} L${x + 40} ${h} L${x + 40} 100 Z" ${o(C.brown)}/><rect x="${x - 12}" y="${h + 20}" width="24" height="24" ${o(C.yellow, 3)}/>`).join("")}
    ${[[-80, -20], [0, -50], [80, -10]].map(([x, y]) => `<path d="M${x - 30} ${y + 40} Q${x - 40} ${y} ${x - 10} ${y - 30} Q${x} ${y} ${x + 10} ${y - 40} Q${x + 40} ${y} ${x + 30} ${y + 40} Z" ${o(C.orange, 3)}/><path d="M${x - 10} ${y + 40} Q${x - 10} ${y + 10} ${x} ${y} Q${x + 10} ${y + 20} ${x + 10} ${y + 40} Z" fill="${C.yellow}"/>`).join("")}`,
  podiumstar: (o, ln, C) => `<path d="M-50 100 L-40 -10 L40 -10 L50 100 Z" ${o(C.brown)}/><circle cy="40" r="26" ${o(C.gold)}/><path d="${star(0, 40, 18)}" ${o(C.blue, 2)}/>
    <rect x="-120" y="-100" width="100" height="70" rx="4" ${o(C.dark)}/>${T(-70, -54, 26, C.white, "E=mc²")}${T(70, -50, 60, C.white, "?")}`,
  haulblock: (o, ln, C) => `<path d="M-140 100 L140 100" ${ln(5, C.yellow)}/><g transform="translate(50 40)"><rect x="-50" y="-40" width="100" height="70" ${o(C.yellow)}/><path d="M-50 -10 L50 -10" ${ln(2, C.brown)}/>${[-50, -20, 10, 40].map((x) => `<circle cx="${x}" cy="40" r="10" ${o(C.brown, 3)}/>`).join("")}</g>
    <path d="M0 10 L-110 -10" ${ln(4, C.brown)}/>${[-100, -60].map((x) => `<g transform="translate(${x} 10)"><circle cy="-50" r="12" ${o(C.brown, 3)}/><path d="M0 -38 L10 0 M10 0 L0 40 M10 0 L24 40 M4 -24 L30 -20" ${ln(7)}/></g>`).join("")}${T(-20, -70, 50, C.white, "?")}`,
  twinliners: (o, ln, C) => `<path d="M-140 70 Q-110 58 -90 70 T-50 70 T-10 70 T30 70 T70 70 T110 70 T150 70 L150 110 L-140 110 Z" ${o(C.blue)}/>${[[-60, 20, .7], [50, 30, .9]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-90 0 L90 0 L76 40 L-80 40 Z" ${o(C.dark)}/><rect x="-70" y="-20" width="140" height="20" ${o(C.white)}/>${[-40, -10, 20, 50].map((xx) => `<rect x="${xx - 9}" y="-60" width="18" height="40" ${o(C.orange, 3)}/><rect x="${xx - 9}" y="-60" width="18" height="10" fill="${C.dark}"/>`).join("")}</g>`).join("")}`,
  eiffelfair: (o, ln, C) => `<path d="M-50 100 Q-20 0 -8 -110 L8 -110 Q20 0 50 100 L30 100 Q10 40 0 40 Q-10 40 -30 100 Z" ${o(C.brown)}/><path d="M-30 30 L30 30 M-16 -30 L16 -30" ${ln(5)}/>
    <path d="M-130 -60 Q-60 -30 0 -60 Q60 -30 130 -60" ${ln(2, C.white)}/>${[-110, -80, -50, 50, 80, 110].map((x, i) => `<path d="M${x - 8} ${-52 + Math.abs(x) * .1} L${x + 8} ${-52 + Math.abs(x) * .1} L${x} ${-32 + Math.abs(x) * .1} Z" ${o([C.red, C.blue, C.yellow][i % 3], 2)}/>`).join("")}${T(-90, 60, 26, C.white, "1889")}`,
  crownclock: (o, ln, C) => `<path d="M-70 0 L-80 -80 L-40 -40 L0 -100 L40 -40 L80 -80 L70 0 Z" ${o(C.gold)}/><rect x="-74" y="-6" width="148" height="24" ${o(C.gold)}/>${[-40, 0, 40].map((x) => `<circle cx="${x}" cy="6" r="7" ${o(C.red, 2)}/>`).join("")}
    <g transform="translate(0 70)"><circle r="36" ${o(C.white)}/><path d="M0 0 L0 -24 M0 0 L18 8" ${ln(4)}/></g>`,
  biplane: (o, ln, C) => `<path d="M-120 100 Q0 80 120 100" ${ln(5, C.yellow)}/><g transform="translate(-20 -20)"><rect x="-90" y="-40" width="180" height="14" rx="6" ${o(C.cream)}/><rect x="-90" y="10" width="180" height="14" rx="6" ${o(C.cream)}/><path d="M-60 -26 L-60 10 M60 -26 L60 10 M-20 -26 L-20 10 M20 -26 L20 10" ${ln(3)}/><path d="M-30 -10 L60 -10 L100 -4 L60 4 L-30 4 Z" ${o(C.brown, 3)}/></g>
    <g transform="translate(90 60)"><circle r="30" ${o(C.white)}/><rect x="-7" y="-42" width="14" height="12" rx="3" ${o(C.grey, 2)}/><path d="M0 0 L0 -20 M0 0 L14 6" ${ln(4)}/></g>`,
  edgeworld: (o, ln, C) => `<path d="M-140 0 L60 0 L60 40 L-140 40 Z" ${o(C.blue)}/><path d="M60 0 Q70 40 60 110" fill="none" stroke="${C.sky}" stroke-width="8" stroke-dasharray="4 8"/>
    <g transform="translate(-20 -20) scale(.6)"><path d="M-50 0 L50 0 L40 24 L-40 24 Z" ${o(C.brown)}/><path d="M0 0 L0 -90" ${ln(4)}/><path d="M-30 -80 L30 -80 L26 -20 L-26 -20 Z" ${o(C.white)}/></g><circle cx="100" cy="-60" r="34" ${o(C.blue)}/><path d="M90 -80 Q104 -90 116 -70 Q100 -60 92 -66 Z" ${o(C.green, 3)}/>${T(100, 50, 50, C.white, "?")}`,
  brushpaper: (o, ln, C) => `<rect x="-110" y="-80" width="160" height="170" ${o(C.cream)}/><path d="M-110 -90 L50 -90" ${ln(10, C.brown)}/>${[-80, -50, -20, 10].map((x) => `<path d="M${x} -60 L${x} 60" ${ln(6, C.dark)}/>`).join("")}
    <g transform="translate(90 -10) rotate(20)"><rect x="-5" y="-90" width="10" height="110" rx="3" ${o(C.brown, 3)}/><path d="M-6 20 L6 20 L2 54 L-2 54 Z" ${o(C.dark, 3)}/></g>`,
  colorswatch: (o, ln, C) => `<g transform="translate(-40 0)"><path d="M-10 100 L10 100 L10 -20 L30 -30 L20 -60 L0 -40 L-20 -60 L-30 -30 L-10 -20 Z" ${o(C.grey)}/><path d="M-20 -60 Q-30 -100 0 -110 Q30 -100 20 -60 Z" ${o(C.orange)}/></g>
    ${[[70, -60, C.orange], [70, 0, C.brown], [70, 60, C.teal]].map(([x, y, c]) => `<rect x="${x - 30}" y="${y - 24}" width="60" height="48" rx="6" ${o(c)}/>`).join("")}`,
  apollomoon: (o, ln, C) => `<circle cx="70" cy="-50" r="56" ${o(C.grey)}/>${[[50, -70, 10], [90, -30, 8], [60, -20, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${C.dark}" stroke-width="3"/>`).join("")}
    <g transform="translate(-60 50) rotate(40)"><path d="M0 -60 Q16 -40 16 20 L-16 20 Q-16 -40 0 -60 Z" ${o(C.white)}/><path d="M-16 0 L-30 30 L-16 24 M16 0 L30 30 L16 24" ${o(C.grey, 3)}/><path d="M-10 20 Q0 50 10 20 Z" ${o(C.orange, 3)}/></g><path d="M-30 30 Q20 -40 30 -40" fill="none" stroke="${C.white}" stroke-width="3" stroke-dasharray="6 6"/>${T(-90, -60, 50, C.white, "?")}`,
  crowdarena: (o, ln, C) => `<ellipse rx="130" ry="80" ${o(C.yellow)}/><ellipse rx="90" ry="50" ${o(C.orange)}/>${Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2, r = 110; return `<circle cx="${(Math.cos(a) * r).toFixed(0)}" cy="${(Math.sin(a) * r * .6).toFixed(0)}" r="5" fill="${[C.red, C.blue, C.green, C.white][i % 4]}"/>`; }).join("")}${T(0, 14, 40, C.white, "?")}`,
  oldisle: (o, ln, C) => `<rect x="-120" y="-90" width="240" height="180" rx="4" ${o(C.cream)}/><path d="M-20 -40 Q30 -60 60 -30 Q70 10 40 40 Q10 60 -10 40 Q-40 10 -20 -40 Z" ${o(C.green, 4)}/>${T(18, 6, 36, C.white, "?")}
    <g transform="translate(-80 50)"><circle r="20" fill="none" stroke="${C.dark}" stroke-width="2"/><path d="M0 -24 L0 24 M-24 0 L24 0" ${ln(2)}/><path d="M0 -24 L5 0 L0 24 L-5 0 Z" ${o(C.red, 2)}/></g><path d="M-100 -60 q10 -6 20 0 M80 60 q10 -6 20 0" ${ln(3, C.blue)}/>`,
  childthrone: (o, ln, C) => `<path d="M-60 100 L-60 -60 Q0 -110 60 -60 L60 100" ${o(C.gold)}/><rect x="-70" y="20" width="140" height="24" ${o(C.gold)}/><path d="M-60 44 L-60 100 M60 44 L60 100" ${ln(8, C.brown)}/>
    <g transform="translate(0 -30)"><path d="M-20 0 L20 0 L14 -30 L0 -40 L-14 -30 Z" ${o(C.blue)}/>${[-10, 0, 10].map((x) => `<path d="M${x} 0 L${x} -30" ${ln(3, C.gold)}/>`).join("")}</g>${T(0, 76, 40, C.dark, "?")}`,
  /* ---------- batch 11: true/false (science, geography) ---------- */
  boltstrike: (o, ln, C) => `<path d="M-110 -80 Q-80 -120 -30 -100 Q0 -130 50 -100 Q100 -110 110 -70 Q60 -60 0 -70 Q-60 -60 -110 -80 Z" ${o(C.grey)}/><path d="M0 -70 L-20 -20 L6 -20 L-16 40" ${ln(8, C.yellow)}/>
    <path d="M-20 100 L-20 50" ${ln(10, C.brown)}/><circle cx="-20" cy="40" r="30" ${o(C.green)}/><path d="M-130 100 L130 100" ${ln(5)}/>${T(80, 40, 60, C.white, "2?")}`,
  waterair: (o, ln, C) => `<rect x="-130" y="10" width="260" height="90" ${o(C.blue)}/><path d="M-130 10 Q-110 0 -90 10 T-50 10 T-10 10 T30 10 T70 10 T110 10 T150 10" ${ln(4, C.white)}/>
    <g transform="translate(-90 -40)"><rect x="-14" y="-14" width="14" height="28" ${o(C.dark, 3)}/><path d="M0 -14 L20 -30 L20 30 L0 14 Z" ${o(C.grey, 3)}/></g>${[40, 70, 100].map((r) => `<path d="M${-60 + r * .1} -70 A${r * .3} ${r * .3} 0 0 1 ${-60 + r * .1} -10" transform="translate(${r - 40} 0)" ${ln(4, C.yellow)}/>`).join("")}
    ${[40, 70, 100].map((r) => `<path d="M${-60 + r * .1} 30 A${r * .3} ${r * .3} 0 0 1 ${-60 + r * .1} 90" transform="translate(${r - 40} 0)" ${ln(4, C.white)}/>`).join("")}${T(100, -30, 40, C.white, "?")}`,
  spinplanet: (o, ln, C) => `<circle r="70" ${o(C.yellow)}/><path d="M-60 -20 Q0 -10 60 -30 M-66 20 Q0 30 66 10" ${ln(4, C.orange)}/><path d="M-100 40 A110 40 0 0 0 100 40" fill="none" stroke="${C.white}" stroke-width="5" stroke-dasharray="10 8"/><path d="M-100 -40 A110 40 0 0 1 100 -40" fill="none" stroke="${C.white}" stroke-width="5" stroke-dasharray="10 8"/>${T(0, 120, 30, C.white, "?")}${T(0, -96, 30, C.white, "?")}`,
  moonview: (o, ln, C) => `<path d="M-140 100 Q0 40 140 100 Z" ${o(C.grey)}/>${[[-80, 80], [40, 74]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="16" ry="6" fill="${C.dark}"/>`).join("")}<circle cx="60" cy="-60" r="40" ${o(C.blue)}/><path d="M40 -80 Q60 -90 76 -70 Q60 -56 44 -64 Z M60 -40 Q80 -46 90 -30 Q70 -24 60 -30 Z" ${o(C.green, 3)}/>
    <g transform="translate(-60 30) rotate(-30)"><rect x="-40" y="-12" width="80" height="24" rx="4" ${o(C.white)}/><rect x="40" y="-16" width="14" height="32" ${o(C.gold, 3)}/></g>${T(-20, -70, 50, C.white, "?")}`,
  bat: (o, ln, C) => `<path d="M-130 -100 L130 -100" ${ln(8, C.brown)}/><g transform="translate(0 -10)"><path d="M0 -80 L0 -60" ${ln(4)}/><path d="M-20 -50 Q-90 -70 -110 0 Q-80 -10 -70 10 Q-50 -10 -30 10 Q-20 0 -14 20 L14 20 Q20 0 30 10 Q50 -10 70 10 Q80 -10 110 0 Q90 -70 20 -50 Z" ${o(C.dark)}/><ellipse cy="-30" rx="22" ry="36" ${o(C.brown)}/><path d="M-14 46 L-20 30 L-6 34 Z M14 46 L20 30 L6 34 Z" ${o(C.brown, 3)}/>${T(-8, 48, 20, C.white, "?")}${T(10, 48, 20, C.white, "?")}</g>`,
  freezebottle: (o, ln, C) => `<g transform="translate(-40 0)"><path d="M-14 -100 L14 -100 L14 -60 Q40 -40 40 0 L40 90 Q40 100 30 100 L-30 100 Q-40 100 -40 90 L-40 0 Q-40 -40 -14 -60 Z" ${o(C.sky)}/><path d="M-36 0 L36 0" ${ln(3, C.white)}/></g><g transform="translate(70 -40)">${[0, 60, 120].map((a) => `<path d="M0 -30 L0 30" transform="rotate(${a})" ${ln(6, C.white)}/>`).join("")}</g>${T(70, 70, 50, C.white, "?")}`,
  venusclock: (o, ln, C) => `<circle cx="-90" cy="0" r="34" ${o(C.yellow)}/><ellipse cx="-90" rx="150" ry="70" fill="none" stroke="${C.white}" stroke-width="3" stroke-dasharray="8 8"/><circle cx="50" cy="-50" r="24" ${o(C.orange)}/>
    <g transform="translate(60 50)"><circle r="34" ${o(C.white)}/><path d="M0 0 L0 -22 M0 0 L16 8" ${ln(4)}/></g><path d="M80 -50 A30 30 0 1 1 50 -80" ${ln(3, C.white)}/>`,
  fishbowl: (o, ln, C) => `<path d="M-60 -60 Q-110 0 -80 60 Q-50 100 0 100 Q50 100 80 60 Q110 0 60 -60 Z" ${o(C.sky)}/><path d="M-60 -60 L60 -60" ${ln(6)}/><g transform="translate(0 30)"><ellipse rx="30" ry="18" ${o(C.orange)}/><path d="M-26 0 L-50 -16 L-50 16 Z" ${o(C.orange, 3)}/><circle cx="16" cy="-4" r="4" fill="#000"/></g>
    <circle cx="50" cy="-10" r="5" ${o(C.white, 2)}/><circle cx="66" cy="-40" r="8" ${o(C.white, 2)}/><g transform="translate(90 -80)"><circle r="26" ${o(C.white)}/>${T(0, 10, 30, C.dark, "?")}</g>`,
  gem: (o, ln, C) => `<path d="M-70 -30 L-40 -70 L40 -70 L70 -30 L0 80 Z" ${o(C.sky)}/><path d="M-70 -30 L70 -30 M-40 -70 L-20 -30 L0 80 L20 -30 L40 -70 M-20 -30 L0 -70 L20 -30" ${ln(3)}/>
    ${[[-90, -80], [90, -60], [80, 50]].map(([x, y]) => `<path d="${twinkle(x, y, 12)}" ${ln(4, C.white)}/>`).join("")}<g transform="translate(-90 60)"><circle r="22" ${o(C.dark)}/>${T(0, 7, 20, C.white, "C?")}</g>`,
  brain: (o, ln, C) => `<path d="M-90 20 Q-110 -40 -60 -70 Q-30 -100 10 -80 Q60 -100 90 -60 Q120 -20 90 30 Q80 70 30 70 L-50 70 Q-100 60 -90 20 Z" ${o(C.pink)}/><path d="M0 -80 Q-10 -20 10 70 M-60 -30 Q-30 -40 -40 0 Q-50 30 -20 40 M50 -50 Q30 -20 60 0 Q70 30 40 40" ${ln(4, C.red)}/>${T(0, 112, 30, C.white, "10%?")}`,
  sunsmall: (o, ln, C) => `<circle cx="-140" r="90" ${o(C.yellow)}/>${[30, 60, 90, 120].map((r, i) => `<circle cx="${-50 + i * 50}" cy="${i % 2 ? 20 : -20}" r="${6 + i * 3}" ${o([C.grey, C.orange, C.blue, C.red][i], 3)}/>`).join("")}${T(-44, -50, 30, C.white, "?")}`,
  octodrop: (o, ln, C) => `<g transform="translate(-30 0)"><ellipse cy="-40" rx="50" ry="46" ${o(C.purple)}/><circle cx="-16" cy="-40" r="8" ${o(C.white, 3)}/><circle cx="16" cy="-40" r="8" ${o(C.white, 3)}/>${[-40, -20, 0, 20, 40].map((x) => `<path d="M${x} 0 Q${x * 1.6} 50 ${x * 2} 80" ${ln(12)}/><path d="M${x} 0 Q${x * 1.6} 50 ${x * 2} 80" ${ln(7, C.purple)}/>`).join("")}</g>
    <g transform="translate(90 -20)"><path d="M0 -40 Q30 0 20 20 Q0 40 -20 20 Q-30 0 0 -40 Z" ${o(C.grey)}/>${T(0, 18, 26, C.white, "?")}</g>`,
  footprints: (o, ln, C) => oval("fpr", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.yellow}"/>${[[-80, 60], [-30, 10], [20, -40]].map(([x, y]) => `<g transform="translate(${x} ${y}) scale(1.4)"><ellipse rx="10" ry="14" fill="${C.brown}"/><path d="M-6 -12 L-14 -30 M0 -14 L0 -32 M6 -12 L14 -30" ${ln(5, C.brown)}/></g>`).join("")}
    ${[[70, 70], [90, 30], [70, -10]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse rx="9" ry="16" fill="${C.dark}"/>${[-6, -2, 2, 6].map((d) => `<circle cx="${d}" cy="-20" r="2.5" fill="${C.dark}"/>`).join("")}</g>`).join("")}${T(0, 110, 30, C.white, "?")}`),
  birddino: (o, ln, C) => `<g transform="translate(-60 30)"><path d="M-40 40 L-30 0 Q-50 -10 -46 -30 Q-30 -46 0 -40 L20 -70 Q36 -76 40 -60 L20 -30 Q30 0 10 10 L16 40" fill="none" stroke="${C.dark}" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/><path d="M-40 40 L-30 0 Q-50 -10 -46 -30 Q-30 -46 0 -40 L20 -70 Q36 -76 40 -60 L20 -30 Q30 0 10 10 L16 40" fill="none" stroke="${C.cream}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/></g>
    <g transform="translate(70 -10)"><ellipse rx="30" ry="22" ${o(C.blue)}/><circle cx="24" cy="-20" r="14" ${o(C.blue)}/><path d="M36 -22 L50 -18 L36 -14 Z" ${o(C.yellow, 2)}/><circle cx="28" cy="-24" r="3" fill="#000"/><path d="M-10 20 L-10 40 M8 20 L8 40" ${ln(4)}/></g><path d="M0 0 L30 0" ${ln(4, C.white)}/><path d="M30 -6 L40 0 L30 6 Z" ${o(C.white, 2)}/>${T(16, -30, 30, C.white, "?")}`,
  flashbang: (o, ln, C) => `<path d="M-110 -60 Q-80 -110 -30 -90 Q0 -120 50 -90 Q100 -100 110 -60 Q60 -50 0 -60 Q-60 -50 -110 -60 Z" ${o(C.grey)}/><path d="M-20 -60 L-40 -10 L-14 -10 L-36 50" ${ln(8, C.yellow)}/>
    <g transform="translate(70 40)"><path d="M-20 -40 Q30 -50 34 0 Q30 50 -6 50 Q-24 34 -8 16 Q8 0 -8 -16 Q-26 -30 -20 -40 Z" ${o(C.cream)}/></g><path d="M20 -20 q10 -6 20 0 M10 0 q14 -8 28 0" ${ln(3, C.white)}/>${T(-90, 60, 40, C.white, "?")}`,
  flex: (o, ln, C) => `<path d="M-110 60 L10 60" ${ln(50)}/><path d="M-110 60 L10 60" ${ln(42, C.cream)}/><path d="M10 70 L40 -50" ${ln(44)}/><path d="M10 70 L40 -50" ${ln(36, C.cream)}/><ellipse cx="-40" cy="36" rx="40" ry="26" ${o(C.cream, 4)}/><circle cx="44" cy="-70" r="26" ${o(C.cream)}/><path d="M-60 26 Q-40 14 -20 26" ${ln(3, C.brown)}/>${[[-90, -60], [100, 20]].map(([x, y]) => `<path d="${twinkle(x, y, 12)}" ${ln(4, C.yellow)}/>`).join("")}${T(-60, -30, 40, C.white, "?")}`,
  rattlebone: (o, ln, C) => `<g transform="translate(-50 0) rotate(-30)"><circle cy="-40" r="34" ${o(C.pink)}/><circle cy="-40" r="20" ${o(C.yellow, 3)}/><rect x="-6" y="-6" width="12" height="70" rx="6" ${o(C.blue)}/><circle cy="70" r="12" ${o(C.blue)}/></g>
    <g transform="translate(70 20) rotate(40)"><rect x="-40" y="-8" width="80" height="16" fill="${C.white}" stroke="${C.dark}" stroke-width="3"/>${[[-40, -8], [-40, 8], [40, -8], [40, 8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" ${o(C.white, 3)}/>`).join("")}<rect x="-38" y="-7" width="76" height="14" fill="${C.white}"/></g>${T(0, -80, 40, C.white, "?")}`,
  koala: (o, ln, C) => `<path d="M60 -120 L60 120" ${ln(30, C.brown)}/><g transform="translate(10 0)"><ellipse cy="40" rx="40" ry="50" ${o(C.grey)}/><circle cy="-30" r="40" ${o(C.grey)}/><circle cx="-38" cy="-56" r="20" ${o(C.grey)}/><circle cx="38" cy="-56" r="20" ${o(C.grey)}/><circle cx="-38" cy="-56" r="10" fill="${C.white}"/><circle cx="38" cy="-56" r="10" fill="${C.white}"/><ellipse cy="-20" rx="12" ry="16" fill="${C.dark}"/><circle cx="-16" cy="-38" r="4" fill="#000"/><circle cx="16" cy="-38" r="4" fill="#000"/><path d="M30 20 L54 10" ${ln(10, C.grey)}/></g>${leaf(o, C, 80, -80, -20, 1.6)}${leaf(o, C, 76, -40, 20, 1.4)}`,
  polarbear: (o, ln, C) => `<path d="M-140 70 L140 70 L140 110 L-140 110 Z" ${o(C.sky)}/><g transform="translate(-10 10)"><ellipse rx="80" ry="40" ${o(C.white)}/><circle cx="80" cy="-20" r="30" ${o(C.white)}/><circle cx="70" cy="-46" r="9" ${o(C.white, 3)}/><circle cx="100" cy="-24" r="4" fill="#000"/><circle cx="88" cy="-26" r="3" fill="#000"/><path d="M-50 30 L-50 60 M-20 34 L-20 60 M30 34 L30 60 M60 30 L60 60" ${ln(14)}/><path d="M-50 30 L-50 60 M-20 34 L-20 60 M30 34 L30 60 M60 30 L60 60" ${ln(9, C.white)}/></g>${T(-90, -60, 40, C.white, "?")}`,
  astronaut: (o, ln, C) => `${[[-110, -90], [100, -100], [110, 60], [-120, 70]].map(([x, y]) => `<path d="${star(x, y, 7)}" fill="${C.white}"/>`).join("")}<g transform="translate(-30 0)"><circle cy="-40" r="40" ${o(C.white)}/><ellipse cy="-40" rx="28" ry="22" ${o(C.dark)}/><ellipse cy="-30" rx="10" ry="8" fill="${C.red}"/><rect x="-40" y="0" width="80" height="80" rx="20" ${o(C.white)}/><rect x="-20" y="20" width="40" height="24" ${o(C.grey, 3)}/></g>
    <path d="M30 -50 q14 -10 0 -24 M44 -40 q24 -20 0 -44" ${ln(4, C.yellow)}/>${T(90, -30, 50, C.white, "?")}`,
  eel: (o, ln, C) => `<path d="M-120 40 Q-80 -20 -40 30 Q0 80 40 20 Q80 -40 110 0" fill="none" stroke="${C.dark}" stroke-width="34" stroke-linecap="round"/><path d="M-120 40 Q-80 -20 -40 30 Q0 80 40 20 Q80 -40 110 0" fill="none" stroke="${C.green}" stroke-width="26" stroke-linecap="round"/><circle cx="104" cy="-4" r="5" fill="#000"/>
    <path d="M-40 -60 L-54 -30 L-36 -30 L-50 0" ${ln(5, C.yellow)}/><path d="M40 -80 L26 -50 L44 -50 L30 -20" ${ln(5, C.yellow)}/>`,
  perihelion: (o, ln, C) => `<circle cx="-30" r="30" ${o(C.yellow)}/><ellipse rx="120" ry="70" fill="none" stroke="${C.white}" stroke-width="3" stroke-dasharray="8 8"/><circle cx="-120" cy="0" r="16" ${o(C.blue)}/><circle cx="120" cy="0" r="16" ${o(C.blue)}/>
    <g transform="translate(60 -80)"><rect x="-30" y="-24" width="60" height="50" rx="4" ${o(C.white)}/><rect x="-30" y="-24" width="60" height="14" fill="${C.red}" stroke="${C.dark}" stroke-width="3"/>${T(0, 20, 24, C.dark, "?")}</g>`,
  snail: (o, ln, C) => `<path d="M-130 80 L130 80" ${ln(5, C.green)}/><path d="M-100 80 Q-110 40 -60 40 L60 40 Q90 40 100 10 L110 -20" ${o(C.cream)}/><circle cx="-10" cy="0" r="50" ${o(C.orange)}/><path d="M-10 0 m-30 0 a30 30 0 1 1 30 30 a20 20 0 1 1 -10 -30 a10 10 0 1 1 10 10" ${ln(4, C.brown)}/><path d="M100 -10 L94 -40 M110 -10 L120 -40" ${ln(4)}/>
    <g transform="translate(90 50)"><circle r="22" ${o(C.sky, 4)}/><path d="M16 16 L34 34" ${ln(8, C.brown)}/></g>`,
  brightstar: (o, ln, C) => oval("brs", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.dark}"/>${[[-100, -70], [-50, -90], [60, -80], [100, -30], [-80, 0], [30, 10]].map(([x, y]) => `<path d="${star(x, y, 5)}" fill="${C.white}"/>`).join("")}<path d="${star(-10, -40, 22, 4, .25)}" ${o(C.yellow, 2)}/><path d="M-140 80 L-100 50 L-60 70 L-20 40 L20 66 L60 40 L100 70 L140 50 L140 120 L-140 120 Z" fill="${C.green}"/>${T(-10, 0, 26, C.white, "?")}`),
  pillvirus: (o, ln, C) => `<g transform="translate(-50 0) rotate(-30)"><rect x="-60" y="-24" width="120" height="48" rx="24" ${o(C.white)}/><path d="M0 -24 L0 24" ${ln(4)}/><path d="M0 -24 L36 -24 A24 24 0 0 1 36 24 L0 24 Z" ${o(C.red, 3)}/></g>
    <g transform="translate(70 0)"><circle r="32" ${o(C.green)}/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 -32 L0 -46" transform="rotate(${i * 45})" ${ln(4)}/><circle cx="0" cy="-48" r="5" transform="rotate(${i * 45})" ${o(C.green, 2)}/>`).join("")}</g>${T(10, -70, 40, C.white, "?")}`,
  handfoot: (o, ln, C) => `<g transform="translate(-60 0)"><path d="M-30 80 L-34 0 L-44 -40 Q-46 -54 -36 -54 Q-26 -54 -24 -40 L-20 -10 L-20 -70 Q-20 -84 -8 -84 Q4 -84 4 -70 L4 -10 L8 -76 Q8 -90 20 -90 Q32 -90 30 -76 L28 -10 L34 -60 Q36 -74 46 -72 Q56 -70 54 -56 L44 20 L30 80 Z" ${o(C.cream)}/></g>
    <g transform="translate(70 30)"><path d="M-30 70 Q-40 0 -20 -40 Q0 -60 20 -40 Q40 0 30 70 Z" ${o(C.cream)}/>${[[-16, -50], [-2, -56], [10, -52], [20, -46], [26, -38]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${7 - i}" ${o(C.cream, 2)}/>`).join("")}</g>${T(10, 110, 30, C.white, "?")}`,
  moontape: (o, ln, C) => `<circle cx="-60" cy="-30" r="56" ${o(C.grey)}/>${[[-80, -50, 10], [-40, -10, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${C.dark}" stroke-width="3"/>`).join("")}
    <path d="M10 -20 Q40 -60 80 -40 Q110 -50 120 -10 Q120 30 80 40 Q60 30 30 40 Q10 20 10 -20 Z" ${o(C.orange)}/><rect x="-120" y="70" width="240" height="24" ${o(C.yellow)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M${-110 + i * 20} 70 L${-110 + i * 20} ${i % 2 ? 78 : 84}" ${ln(3)}/>`).join("")}${T(0, 50, 30, C.white, "?")}`,
  rivermouth: (o, ln, C) => oval("rvm", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.green}"/><path d="M-140 0 Q-80 -30 -20 10 Q20 40 60 0 L80 -10 L80 20 Q30 60 -20 40 Q-80 10 -140 30 Z" fill="${C.teal}" stroke="${C.dark}" stroke-width="3"/><rect x="80" y="-120" width="60" height="240" fill="${C.blue}"/>${T(-110, -60, 40, C.white, "?")}${T(110, 10, 40, C.white, "?")}<path d="M20 20 L60 6" ${ln(4, C.white)}/>`),
  clockrow: (o, ln, C) => `${[-100, -50, 0, 50].map((x, i) => `<g transform="translate(${x} ${i % 2 ? 20 : -20})"><circle r="22" ${o(C.white)}/><path d="M0 0 L0 -14 M0 0 L${10 - i * 4} ${6 + i * 2}" ${ln(3)}/></g>`).join("")}${T(110, 14, 40, C.white, "…?")}<path d="M-130 70 L130 70" ${ln(4, C.white)} stroke-dasharray="10 8"/>`,
  snowpeak: (o, ln, C) => `<path d="M-140 100 L-60 -10 L0 -80 L60 -10 L140 100 Z" ${o(C.grey)}/><path d="M-30 -46 L0 -80 L30 -46 L16 -36 L0 -50 L-14 -36 Z" ${o(C.white, 3)}/><path d="M0 -80 L0 -120 M0 -120 L30 -110 L0 -100" ${o(C.blue, 3)}/>${T(-90, -40, 40, C.white, "?")}`,
  dunes: (o, ln, C) => oval("dns", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><circle cx="70" cy="-60" r="30" fill="${C.yellow}" stroke="${C.dark}" stroke-width="3"/><path d="M-140 20 Q-80 -30 -20 20 Q40 -40 140 10 L140 120 L-140 120 Z" fill="${C.orange}" stroke="${C.dark}" stroke-width="3"/><path d="M-140 70 Q-40 30 40 70 Q100 40 140 60 L140 120 L-140 120 Z" fill="${C.yellow}" stroke="${C.dark}" stroke-width="3"/>`),
  strait: (o, ln, C) => oval("str", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><rect x="-140" y="40" width="280" height="80" fill="${C.blue}"/><path d="M-140 40 L-30 40 L-30 0 L-140 -10 Z" fill="${C.green}"/><path d="M140 40 L30 40 L30 0 L140 -10 Z" fill="${C.yellow}"/>
    <path d="M-30 20 Q0 -10 30 20" ${ln(5)}/><path d="M-30 10 L30 10" ${ln(5)}/><g transform="translate(-90 -10)"><path d="M-24 0 Q-24 -30 0 -30 Q24 -30 24 0 Z" fill="${C.white}" stroke="${C.dark}" stroke-width="3"/><path d="M30 0 L30 -50" ${ln(5, C.white)}/></g>${T(0, 90, 30, C.white, "?")}`),
  chalet: (o, ln, C) => `<path d="M-140 40 L-90 -60 L-40 0 L0 -90 L50 -10 L90 -60 L140 40 Z" ${o(C.grey)}/><path d="M0 -90 L-14 -66 L14 -66 Z" fill="${C.white}"/><path d="M-80 100 L-80 30 L0 -20 L80 30 L80 100 Z" ${o(C.brown)}/><path d="M-96 40 L0 -30 L96 40" ${ln(10, C.dark)}/><rect x="-50" y="40" width="30" height="24" ${o(C.white, 3)}/><rect x="20" y="40" width="30" height="24" ${o(C.white, 3)}/>
    <g transform="translate(100 -20)"><path d="M0 0 L0 -60" ${ln(4)}/><rect x="0" y="-60" width="34" height="30" ${o(C.red, 3)}/><path d="M17 -52 L17 -38 M10 -45 L24 -45" ${ln(4, C.white)}/></g>${T(0, 90, 30, C.white, "?")}`,
  pinglobe: (o, ln, C) => `<circle r="96" ${o(C.blue)}/><path d="M-40 -60 Q20 -80 40 -40 Q60 0 30 40 Q10 80 -10 70 Q-30 30 -50 0 Q-60 -40 -40 -60 Z" ${o(C.green)}/>${[[-20, -40], [10, -20], [-10, 10], [20, 30], [0, 50], [-30, -10]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0 0 Q-7 -7 -7 -12 A7 7 0 1 1 7 -12 Q7 -7 0 0 Z" ${o(C.red, 2)}/></g>`).join("")}${T(80, -80, 40, C.white, "?")}`,
  floating: (o, ln, C) => oval("flt", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.teal}"/>${[-60, 0, 60].map((y) => `<path d="M-140 ${y} q30 -10 60 0 t60 0 t60 0 t60 0 t60 0" ${ln(2, C.white)}/>`).join("")}
    <g transform="translate(0 10)"><circle cx="-60" cy="-10" r="18" ${o(C.cream)}/><path d="M-40 0 L60 0" ${ln(20)}/><path d="M-40 0 L60 0" ${ln(14, C.red)}/><path d="M60 0 L90 -6" ${ln(8, C.cream)}/><g transform="translate(-30 -30) rotate(-10)"><rect x="-26" y="-20" width="52" height="34" ${o(C.white, 3)}/><path d="M-18 -10 L18 -10 M-18 0 L10 0" ${ln(2)}/></g></g>`),
  penguinpalm: (o, ln, C) => `<g transform="translate(-80 20)"><ellipse rx="30" ry="46" ${o(C.dark)}/><ellipse cy="10" rx="18" ry="32" fill="${C.white}"/><circle cx="-8" cy="-30" r="4" fill="${C.white}"/><circle cx="8" cy="-30" r="4" fill="${C.white}"/><path d="M-6 -20 L0 -12 L6 -20 Z" ${o(C.orange, 2)}/></g>
    <g transform="translate(90 20)"><path d="M0 70 Q-6 20 0 -40" ${ln(8, C.brown)}/><path d="M0 -40 Q-40 -60 -50 -30 M0 -40 Q40 -60 50 -30 M0 -40 Q-10 -80 -30 -80 M0 -40 Q20 -80 40 -76" ${ln(8, C.green)}/></g>
    <path d="M-40 90 L50 90" ${ln(4, C.white)}/><path d="M-40 80 L-40 100 M50 80 L50 100" ${ln(4, C.white)}/><circle cx="0" cy="90" r="10" ${o(C.green, 3)}/>${T(0, -50, 40, C.white, "?")}`,
  basepeak: (o, ln, C) => `<rect x="-140" y="-10" width="280" height="110" ${o(C.blue)}/><path d="M-130 100 L-40 -110 L50 100 Z" ${o(C.grey)}/><path d="M-60 -70 L-40 -110 L-20 -70 Z" ${o(C.white, 3)}/><path d="M60 100 L100 -80 L140 100 Z" ${o(C.brown)}/>
    <path d="M100 100 L100 -80" fill="none" stroke="${C.yellow}" stroke-width="4" stroke-dasharray="6 6"/><path d="M-120 100 L-120 -110" fill="none" stroke="${C.yellow}" stroke-width="4" stroke-dasharray="6 6"/>${T(0, 60, 40, C.white, "?")}`,
  blueprint: (o, ln, C) => `<rect x="-120" y="-90" width="240" height="170" rx="4" ${o(C.blue)}/>${Array.from({ length: 6 }, (_, i) => `<path d="M-120 ${-70 + i * 28} L120 ${-70 + i * 28}" ${ln(1, C.sky)}/>`).join("")}<path d="M-80 40 L-80 -20 L0 -60 L80 -20 L80 40 Z M-40 40 L-40 0 L40 0 L40 40" ${ln(3, C.white)}/><circle cx="0" cy="-20" r="20" fill="none" stroke="${C.white}" stroke-width="3"/>
    <g transform="translate(90 70) rotate(-40)"><rect x="-5" y="-50" width="10" height="70" ${o(C.yellow, 3)}/><path d="M-5 20 L0 34 L5 20" ${o(C.cream, 2)}/></g>`,
  continents: (o, ln, C) => `${[[-80, -50, 40, C.green], [10, -60, 30, C.yellow], [80, -30, 50, C.orange], [-60, 40, 34, C.red], [40, 50, 26, C.purple], [100, 70, 18, C.teal]].map(([x, y, r, c]) => `<path d="M${x - r} ${y} Q${x - r} ${y - r} ${x} ${y - r * .8} Q${x + r} ${y - r} ${x + r * .8} ${y} Q${x + r} ${y + r * .8} ${x} ${y + r * .7} Q${x - r * .8} ${y + r} ${x - r} ${y} Z" ${o(c)}/>`).join("")}${T(-10, 110, 30, C.white, "?")}`,
  compassriver: (o, ln, C) => `<path d="M-60 120 Q-80 40 -40 0 Q0 -40 -30 -120" fill="none" stroke="${C.dark}" stroke-width="30"/><path d="M-60 120 Q-80 40 -40 0 Q0 -40 -30 -120" fill="none" stroke="${C.teal}" stroke-width="22"/>
    <g transform="translate(70 0)"><circle r="44" ${o(C.white)}/><path d="M0 -36 L8 0 L0 36 L-8 0 Z" ${o(C.red, 3)}/><path d="M0 36 L-8 0 L0 0 Z" fill="${C.grey}"/>${T(0, -50, 22, C.white, "N")}</g>${T(-40, 20, 30, C.white, "?")}`,
  twoisles: (o, ln, C) => oval("tis", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.blue}"/><path d="M-110 -40 Q-90 -90 -40 -70 Q0 -50 -20 0 Q-60 40 -100 10 Z" fill="${C.white}" stroke="${C.dark}" stroke-width="3"/><path d="M20 30 Q50 0 100 20 Q120 60 80 80 Q30 90 20 30 Z" fill="${C.white}" stroke="${C.dark}" stroke-width="3"/>${T(-60, -10, 40, C.dark, "?")}${T(64, 66, 40, C.dark, "?")}`),
  forestborders: (o, ln, C) => oval("fbd", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.green}"/>${Array.from({ length: 16 }, (_, i) => `<circle cx="${-120 + (i % 6) * 48}" cy="${-90 + Math.floor(i / 6) * 70}" r="26" fill="${C.teal}" stroke="${C.dark}" stroke-width="2"/>`).join("")}
    <path d="M-30 -120 L-10 0 L-60 120 M-10 0 L140 30" fill="none" stroke="${C.white}" stroke-width="5" stroke-dasharray="12 8"/>${T(60, -20, 40, C.white, "?")}`),
  gondola: (o, ln, C) => oval("gnd", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.teal}"/><path d="M-140 -120 L-140 20 L-80 20 L-80 -120 Z M80 -120 L80 30 L140 30 L140 -120 Z" fill="${C.orange}" stroke="${C.dark}" stroke-width="3"/>${[[-120, -80], [-100, -30], [100, -70], [120, -20]].map(([x, y]) => `<rect x="${x - 8}" y="${y}" width="16" height="24" fill="${C.cream}" stroke="${C.dark}" stroke-width="2"/>`).join("")}
    <path d="M-80 60 Q0 80 80 50 L90 30 Q0 66 -80 46 Z" ${o(C.dark)}/><path d="M40 50 L70 -60" ${ln(4, C.brown)}/><path d="M-100 90 q20 -8 40 0 M40 100 q20 -8 40 0" ${ln(3, C.white)}/>`),
  dryriver: (o, ln, C) => oval("dry", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.yellow}"/><circle cx="80" cy="-70" r="24" fill="${C.orange}" stroke="${C.dark}" stroke-width="3"/><path d="M-140 30 Q-60 0 0 40 Q60 80 140 50 L140 80 Q60 110 0 70 Q-60 30 -140 60 Z" fill="${C.orange}" stroke="${C.dark}" stroke-width="3"/>${[[-90, 44], [-30, 50], [40, 80], [100, 70]].map(([x, y]) => `<path d="M${x - 10} ${y} l6 6 l6 -8 l6 6" ${ln(2, C.brown)}/>`).join("")}${T(-60, -40, 50, C.white, "?")}`),
  waterglobe: (o, ln, C) => `<circle r="96" ${o(C.blue)}/><path d="M-60 -50 Q-40 -70 -20 -50 Q-30 -30 -50 -30 Z M30 30 Q50 20 60 40 Q40 50 30 40 Z" ${o(C.green, 3)}/>${[-40, 0, 40].map((y) => `<path d="M-70 ${y + 10} q15 -8 30 0 t30 0 t30 0 t30 0" ${ln(2, C.white)}/>`).join("")}${T(100, -80, 40, C.white, "?")}`,
  savpeak: (o, ln, C) => oval("svp", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.orange}"/><path d="M-140 60 L-60 -50 Q0 -80 60 -50 L140 60 Z" fill="${C.brown}" stroke="${C.dark}" stroke-width="3"/><path d="M-40 -56 Q0 -80 40 -56 L30 -40 L10 -50 L-10 -40 L-30 -50 Z" fill="${C.white}" stroke="${C.dark}" stroke-width="3"/><rect x="-140" y="60" width="280" height="60" fill="${C.yellow}"/>
    <path d="M-80 80 L-80 40 M-80 50 L-100 36 M-80 46 L-60 34" ${ln(4)}/><path d="M-120 36 Q-80 24 -40 36 Z" fill="${C.dark}"/>${T(80, 100, 30, C.white, "?")}`),
  compass3: (o, ln, C) => `<circle r="80" ${o(C.white)}/>${[0, 90, 180, 270].map((a) => `<path d="M0 -70 L0 -60" transform="rotate(${a})" ${ln(4)}/>`).join("")}${[[0, "N"], [270, "W"], [90, "E"]].map(([a, t]) => `<path d="M0 0 L0 -56" transform="rotate(${a})" ${ln(6, C.red)}/>`).join("")}<circle r="8" ${o(C.dark, 2)}/>${T(0, -90, 24, C.white, "N")}${T(-100, 8, 24, C.white, "W")}${T(100, 8, 24, C.white, "E")}${T(0, 112, 30, C.white, "?")}`,
  saltlake: (o, ln, C) => oval("slk", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.orange}"/><ellipse cy="20" rx="110" ry="60" fill="${C.white}" stroke="${C.dark}" stroke-width="3"/><ellipse cx="20" cy="30" rx="40" ry="16" fill="${C.sky}" stroke="${C.dark}" stroke-width="2"/>${[[-60, 0], [60, 10], [-20, 60]].map(([x, y]) => `<path d="M${x - 14} ${y} l8 8 l8 -10 l8 8" ${ln(2, C.grey)}/>`).join("")}
    <g transform="translate(-70 -70)"><ellipse rx="16" ry="10" ${o(C.white, 3)}/><path d="M12 -4 L30 4" ${ln(4, C.yellow)}/></g>${T(60, -50, 40, C.white, "?")}`),
  islandflag: (o, ln, C) => oval("ifl", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.blue}"/><path d="M-90 -20 Q-60 -70 0 -60 Q60 -70 90 -30 Q110 20 70 60 Q20 80 -30 60 Q-90 50 -90 -20 Z" fill="${C.orange}" stroke="${C.dark}" stroke-width="3"/>
    <path d="M0 40 L0 -40" ${ln(4)}/><path d="M0 -40 L40 -30 L0 -20 Z" ${o(C.red, 3)}/>${T(-40, 20, 40, C.white, "?")}`),
  riverbridge: (o, ln, C) => oval("rbr", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><rect x="-140" y="30" width="280" height="90" fill="${C.blue}"/><path d="M-140 30 L140 30" ${ln(3)}/>
    <path d="M-130 30 L-130 -10 L130 -10 L130 30 M-90 30 Q-60 -4 -30 30 M-10 30 Q20 -4 50 30 M70 30 Q100 -4 130 30" fill="${C.grey}" stroke="${C.dark}" stroke-width="3"/><path d="M-60 80 L20 80 L10 94 L-50 94 Z" ${o(C.white, 3)}/>${T(0, -50, 50, C.white, "?")}`),
  /* ---------- batch 12: true/false (sport, music, film & TV) ---------- */
  golfdimple: (o, ln, C) => `<path d="M-130 90 Q0 60 130 90" ${ln(6, C.green)}/><path d="M-10 90 L-6 40 L6 40 L10 90" ${o(C.white)}/><circle cy="-10" r="56" ${o(C.white)}/>${T(0, 10, 50, C.dark, "?")}<g transform="translate(90 -60)"><circle r="26" ${o(C.sky, 4)}/><path d="M18 18 L36 36" ${ln(8, C.brown)}/></g>`,
  leaguefield: (o, ln, C) => `<rect x="-120" y="-80" width="240" height="160" ${o(C.green)}/>${[-80, -40, 0, 40, 80].map((x) => `<path d="M${x} -80 L${x} 80" ${ln(2, C.white)}/>`).join("")}${[-120, 120].map((x) => `<path d="M${x} -10 L${x} -60 M${x} 10 L${x} 60" ${ln(0)}/>`).join("")}<g transform="rotate(-20)"><ellipse rx="34" ry="20" ${o(C.white)}/><path d="M-10 0 L10 0" ${ln(3)}/></g>${T(70, -40, 40, C.white, "?")}`,
  tennisrings: (o, ln, C) => `<g transform="translate(-50 0) rotate(-30)"><ellipse cy="-40" rx="40" ry="50" fill="none" stroke="${C.dark}" stroke-width="12"/><ellipse cy="-40" rx="40" ry="50" fill="none" stroke="${C.red}" stroke-width="7"/>${[-20, 0, 20].map((x) => `<path d="M${x} -86 L${x} 6 M-36 ${-60 + x} L36 ${-60 + x}" ${ln(1.5, C.white)}/>`).join("")}<rect x="-6" y="10" width="12" height="80" rx="4" ${o(C.brown)}/></g><circle cx="60" cy="40" r="24" ${o(C.yellow)}/><g transform="translate(70 -70)"><circle r="30" ${o(C.gold)}/>${T(0, 10, 28, C.dark, "?")}</g>`,
  pitch22: (o, ln, C) => `<path d="M-40 100 L-24 -100 L24 -100 L40 100 Z" ${o(C.yellow)}/><path d="M-34 70 L34 70 M-26 -70 L26 -70" ${ln(4, C.white)}/>${[-1, 0, 1].map((d) => `<path d="M${d * 8} 70 L${d * 8} 40 M${d * 6} -70 L${d * 6} -94" ${ln(4, C.cream)}/>`).join("")}<path d="M80 -70 L80 70" ${ln(3, C.white)}/><path d="M72 -70 L88 -70 M72 70 L88 70" ${ln(3, C.white)}/>${T(110, 10, 34, C.white, "?")}`,
  sprinter: (o, ln, C) => `<path d="M-140 80 L140 80" ${ln(5, C.red)}/><g transform="translate(-20 0)"><circle cx="30" cy="-70" r="16" ${o(C.brown, 3)}/><path d="M24 -52 L0 10 M14 -36 L54 -20 M14 -36 L-30 -60 M0 10 L40 40 L30 80 M0 10 L-40 30 L-70 10" ${ln(10)}/><path d="M24 -52 L0 10" ${ln(14, C.yellow)}/></g><g transform="translate(90 -50)"><circle r="30" ${o(C.white)}/><path d="M0 0 L0 -18 M0 0 L14 6" ${ln(4)}/></g>${[-100, -110, -90].map((x, i) => `<path d="M${x} ${-20 + i * 24} L${x - 30} ${-20 + i * 24}" ${ln(4, C.white)}/>`).join("")}`,
  ringsflag: (o, ln, C) => `<path d="M-100 100 L-100 -110" ${ln(6, C.grey)}/><path d="M-96 -100 L100 -100 L100 0 L-96 0 Z" ${o(C.white)}/>${T(0, -36, 50, C.dark, "?")}${[[-80, 50, C.blue], [-40, 60, C.yellow], [0, 50, C.dark], [40, 60, C.green], [80, 50, C.red]].map(([x, y, c]) => `<path d="M${x - 16} ${y} L${x + 16} ${y} L${x + 12} ${y + 30} L${x - 12} ${y + 30} Z" ${o(c, 3)}/>`).join("")}`,
  peachbasket: (o, ln, C) => `<path d="M-80 100 L-80 -60" ${ln(8, C.brown)}/><g transform="translate(10 -40)"><path d="M-50 -20 L50 -20 L40 50 L-40 50 Z" ${o(C.brown)}/>${[-30, -10, 10, 30].map((x) => `<path d="M${x} -20 L${x * .8} 50" ${ln(3, C.yellow)}/>`).join("")}<path d="M-46 10 L46 10" ${ln(3, C.yellow)}/></g><circle cx="60" cy="60" r="30" ${o(C.orange)}/>${T(-100, -90, 40, C.white, "?")}`,
  keeperhands: (o, ln, C) => `<rect x="-120" y="-70" width="240" height="100" fill="none" stroke="${C.white}" stroke-width="8"/><path d="M-120 30 L-140 100 M120 30 L140 100" ${ln(4, C.white)}/>${[-1, 1].map((f) => `<g transform="translate(${f * 40} -10) scale(${f} 1)"><rect x="-26" y="-40" width="52" height="60" rx="18" ${o(C.green)}/><rect x="-22" y="20" width="44" height="22" ${o(C.dark, 3)}/></g>`).join("")}<circle cy="70" r="26" ${o(C.white)}/><path d="${star(0, 70, 9, 5, .8)}" fill="${C.dark}"/>`,
  cupnov: (o, ln, C) => `<rect x="-120" y="-90" width="120" height="130" rx="6" ${o(C.white)}/><rect x="-120" y="-90" width="120" height="30" rx="6" ${o(C.red)}/>${Array.from({ length: 12 }, (_, i) => `<rect x="${-112 + (i % 4) * 28}" y="${-52 + Math.floor(i / 4) * 28}" width="20" height="20" fill="${C.cream}" stroke="${C.dark}" stroke-width="2"/>`).join("")}
    <g transform="translate(60 30)"><path d="M-40 -20 L40 -20 Q30 30 0 34 Q-30 30 -40 -20 Z" ${o(C.gold)}/><path d="M-40 -14 Q-64 -14 -60 6 Q-56 20 -36 16 M40 -14 Q64 -14 60 6 Q56 20 36 16" ${ln(5, C.gold)}/><rect x="-10" y="34" width="20" height="20" ${o(C.gold, 3)}/><rect x="-26" y="54" width="52" height="14" ${o(C.dark, 3)}/></g>`,
  marathonsign: (o, ln, C) => `<path d="M-60 100 L-60 -40" ${ln(8, C.grey)}/><rect x="-120" y="-100" width="140" height="70" rx="8" ${o(C.blue)}/>${T(-50, -54, 34, C.white, "? km")}<path d="M-140 100 Q0 60 140 100" ${ln(5, C.grey)}/>${[[40, 40], [80, 20], [110, 60]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle cy="-30" r="8" ${o(C.cream, 2)}/><path d="M0 -22 L0 0 M0 0 L-8 20 M0 0 L10 18 M0 -16 L12 -6 M0 -16 L-10 -6" ${ln(4)}/></g>`).join("")}`,
  surfboard: (o, ln, C) => `<path d="M-140 40 Q-80 -40 0 0 Q60 30 140 -20 L140 110 L-140 110 Z" ${o(C.blue)}/><path d="M-140 40 Q-80 -40 0 0" ${ln(6, C.white)}/><g transform="translate(10 -40) rotate(-20)"><path d="M-90 0 Q0 -30 90 0 Q0 30 -90 0 Z" ${o(C.yellow)}/><path d="M-80 0 L80 0" ${ln(3, C.red)}/></g><g transform="translate(90 -80)"><circle r="22" ${o(C.gold)}/>${T(0, 8, 22, C.dark, "?")}</g>`,
  moongolf: (o, ln, C) => `<path d="M-140 100 Q0 40 140 100 Z" ${o(C.grey)}/>${[[-70, 80], [50, 76]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="16" ry="6" fill="${C.dark}"/>`).join("")}<circle cx="80" cy="-70" r="30" ${o(C.blue)}/><g transform="translate(-30 0) rotate(30)"><path d="M0 -80 L0 40" ${ln(5, C.grey)}/><path d="M0 40 L24 46 L22 56 L-4 50 Z" ${o(C.grey, 3)}/></g><circle cx="20" cy="56" r="8" ${o(C.white, 3)}/>${T(-90, -40, 50, C.white, "?")}`,
  medalcut: (o, ln, C) => `<path d="M-30 -110 L0 -40 L30 -110" ${ln(14, C.blue)}/><circle cy="10" r="60" ${o(C.gold)}/><path d="M0 10 L60 10 A60 60 0 0 1 0 70 Z" ${o(C.grey, 3)}/><circle cy="10" r="44" fill="none" stroke="${C.yellow}" stroke-width="3"/>${T(-16, 26, 40, C.dark, "?")}`,
  volleyglobe: (o, ln, C) => `<g transform="translate(-50 20)"><circle r="56" ${o(C.white)}/><path d="M-44 -36 Q0 -14 16 52 M-54 14 Q0 8 48 -32 M14 -54 Q0 0 54 20" ${ln(4, C.yellow)}/></g><g transform="translate(80 -40)"><circle r="40" ${o(C.blue)}/><path d="M-20 -20 Q0 -30 16 -10 Q4 10 -16 4 Z" ${o(C.green, 3)}/>${T(0, 70, 34, C.white, "?")}</g>`,
  athens1896: (o, ln, C) => `<g transform="translate(-40 10)"><path d="M-70 -30 L0 -70 L70 -30 Z" ${o(C.white)}/>${[-50, -18, 18, 50].map((x) => `<rect x="${x - 8}" y="-30" width="16" height="100" ${o(C.white, 3)}/>`).join("")}<rect x="-74" y="70" width="148" height="16" ${o(C.white)}/></g><g transform="translate(90 -50)"><circle r="26" ${o(C.gold)}/>${T(0, 8, 18, C.dark, "18??")}</g>`,
  smallurn: (o, ln, C) => `<path d="M-30 -60 Q-50 -40 -40 0 Q-50 40 -26 60 L26 60 Q50 40 40 0 Q50 -40 30 -60 Z" ${o(C.brown)}/><ellipse cy="-60" rx="30" ry="8" ${o(C.brown, 3)}/><circle cy="-76" r="10" ${o(C.brown, 3)}/><rect x="-40" y="60" width="80" height="16" ${o(C.dark, 3)}/>
    ${[-20, 0, 20].map((x) => `<path d="M${90 + x * .2} ${30 + x} L${90 + x} ${30 + x * .2}" ${ln(5, C.cream)}/>`).join("")}${T(-90, -40, 50, C.white, "?")}`,
  tourfinish: (o, ln, C) => `<path d="M-120 100 L-120 -60 M120 100 L120 -60" ${ln(10, C.grey)}/><rect x="-124" y="-80" width="248" height="34" ${o(C.yellow)}/>${Array.from({ length: 12 }, (_, i) => `<rect x="${-120 + i * 20}" y="80" width="10" height="10" fill="${i % 2 ? C.white : C.dark}"/>`).join("")}${T(0, -54, 26, C.dark, "?")}
    <g transform="translate(0 40)"><circle cx="-30" cy="20" r="20" fill="none" stroke="${C.dark}" stroke-width="5"/><circle cx="30" cy="20" r="20" fill="none" stroke="${C.dark}" stroke-width="5"/><path d="M-30 20 L0 -10 L30 20 M0 -10 L-10 -20" ${ln(4)}/><circle cx="-4" cy="-44" r="8" ${o(C.yellow, 2)}/><path d="M-4 -36 L-10 -16 L8 -6" ${ln(5)}/></g>`,
  hoopheight: (o, ln, C) => `<path d="M-60 100 L-60 -80" ${ln(10, C.grey)}/><rect x="-70" y="-110" width="80" height="56" ${o(C.white)}/><ellipse cx="20" cy="-56" rx="30" ry="8" fill="none" stroke="${C.orange}" stroke-width="6"/><path d="M80 -56 L80 100" fill="none" stroke="${C.yellow}" stroke-width="4" stroke-dasharray="8 6"/><path d="M70 -56 L90 -56 M70 100 L90 100" ${ln(4, C.yellow)}/>${T(110, 30, 34, C.white, "?")}<path d="M-140 100 L140 100" ${ln(5)}/>`,
  innings: (o, ln, C) => `<rect x="-130" y="-70" width="260" height="110" rx="6" ${o(C.dark)}/>${Array.from({ length: 6 }, (_, i) => `<rect x="${-110 + i * 34}" y="-50" width="26" height="70" fill="${C.green}" stroke="${C.white}" stroke-width="2"/>`).join("")}${T(100, -2, 44, C.yellow, "?")}<g transform="translate(-60 80) rotate(-30)"><rect x="-4" y="-30" width="8" height="60" rx="4" ${o(C.brown, 3)}/></g><circle cx="30" cy="80" r="16" ${o(C.white)}/>`,
  snookerindia: (o, ln, C) => `<path d="M-90 -40 Q-90 -100 0 -100 Q90 -100 90 -40 Z" ${o(C.cream)}/><ellipse cy="-40" rx="110" ry="16" ${o(C.cream)}/><path d="M-90 -50 L90 -50" ${ln(5, C.brown)}/>
    <rect x="-120" y="20" width="240" height="80" rx="10" ${o(C.green)}/>${[[-60, 50, C.red], [-30, 66, C.red], [40, 50, C.dark], [0, 40, C.pink]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="10" ${o(c, 3)}/>`).join("")}${T(90, 80, 30, C.white, "?")}`,
  puckteam: (o, ln, C) => `<rect x="-130" y="30" width="260" height="70" ${o(C.white)}/><path d="M0 30 L0 100" ${ln(4, C.red)}/>${[-1, 1].map((f) => `<g transform="scale(${f} 1)"><path d="M-80 -100 L-30 40 L10 40" fill="none" stroke="${C.dark}" stroke-width="12" stroke-linecap="round"/><path d="M-80 -100 L-30 40 L10 40" fill="none" stroke="${C.brown}" stroke-width="7" stroke-linecap="round"/></g>`).join("")}<ellipse cy="70" rx="20" ry="8" ${o(C.dark)}/>${T(0, -40, 50, C.white, "?")}`,
  commgames: (o, ln, C) => `<ellipse cy="40" rx="130" ry="60" ${o(C.grey)}/><ellipse cy="40" rx="90" ry="36" ${o(C.green)}/><ellipse cy="40" rx="70" ry="24" fill="none" stroke="${C.red}" stroke-width="6"/><g transform="translate(0 -60)"><path d="M-20 -50 L0 -10 L20 -50" ${ln(10, C.red)}/><circle r="30" ${o(C.gold)}/>${T(0, 10, 28, C.dark, "?")}</g>`,
  dohyo: (o, ln, C) => `<path d="M-130 60 L-100 0 L100 0 L130 60 Z" ${o(C.yellow)}/><ellipse cy="10" rx="80" ry="18" fill="none" stroke="${C.cream}" stroke-width="8"/><path d="M-110 -110 L110 -110 L90 -80 L-90 -80 Z" ${o(C.brown)}/><path d="M-90 -80 L-90 0 M90 -80 L90 0" ${ln(4)}/>${[[-30, -30], [-10, -40], [10, -26]].map(([x, y]) => `<rect x="${x}" y="${y}" width="5" height="5" fill="${C.white}"/>`).join("")}<g transform="translate(40 -40)"><circle r="18" ${o(C.white)}/>${T(0, 7, 20, C.dark, "?")}</g>`,
  oldtennis: (o, ln, C) => `<g transform="translate(-30 0)"><circle cy="-70" r="18" ${o(C.cream)}/><path d="M-20 -90 Q0 -106 20 -90" ${ln(8, C.brown)}/><path d="M-20 -50 L20 -50 L60 100 L-60 100 Z" ${o(C.white)}/><path d="M-30 20 L30 20" ${ln(3, C.grey)}/></g><g transform="translate(70 -10) rotate(20)"><ellipse cy="-30" rx="22" ry="30" fill="none" stroke="${C.dark}" stroke-width="7"/><ellipse cy="-30" rx="22" ry="30" fill="none" stroke="${C.brown}" stroke-width="4"/><rect x="-4" y="0" width="8" height="50" ${o(C.brown, 3)}/></g>${T(90, 90, 26, C.white, "1900?")}`,
  twoballs: (o, ln, C) => `<g transform="translate(-55 0) rotate(-20)"><ellipse rx="46" ry="30" ${o(C.red)}/><path d="M-30 0 L30 0" ${ln(3, C.white)}/></g><g transform="translate(55 0) rotate(20)"><ellipse rx="50" ry="32" ${o(C.white)}/><path d="M-30 0 L30 0" ${ln(3)}/></g>${T(0, 10, 36, C.white, "=?")}`,
  violinq: (o, ln, C) => `<g transform="rotate(20)"><path d="M0 -120 L0 -40" ${ln(10, C.dark)}/><circle cy="-126" r="8" ${o(C.brown, 3)}/><path d="M-30 -40 Q-46 -20 -32 0 Q-48 14 -44 40 Q-40 80 0 80 Q40 80 44 40 Q48 14 32 0 Q46 -20 30 -40 Q0 -54 -30 -40 Z" ${o(C.orange)}/><path d="M-14 0 Q-20 10 -14 20 M14 0 Q20 10 14 20" ${ln(3)}/></g>${T(-60, 40, 60, C.white, "?")}<path d="M60 -80 L120 60" ${ln(4, C.brown)}/>`,
  littlepiano: (o, ln, C) => `<rect x="-90" y="0" width="160" height="50" ${o(C.dark)}/><rect x="-80" y="10" width="140" height="22" ${o(C.white, 3)}/>${Array.from({ length: 6 }, (_, i) => `<path d="M${-60 + i * 20} 10 L${-60 + i * 20} 32" ${ln(2)}/>`).join("")}<path d="M-80 50 L-80 100 M60 50 L60 100" ${ln(6)}/>
    <g transform="translate(100 40)"><circle cy="-40" r="16" ${o(C.cream)}/><path d="M-14 -24 L14 -24 L18 30 L-18 30 Z" ${o(C.blue)}/></g>${[[-60, -60], [0, -80], [50, -50]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="6" fill="${C.white}"/><path d="M${x + 7} ${y} L${x + 7} ${y - 22}" ${ln(3, C.white)}/>`).join("")}`,
  cityguitars: (o, ln, C) => `<path d="M-130 100 L-130 30 L-90 30 L-90 0 L-50 0 L-50 50 L50 50 L50 10 L90 10 L90 40 L130 40 L130 100 Z" ${o(C.grey)}/>${[-60, -20, 20, 60].map((x, i) => `<g transform="translate(${x} -40) rotate(${i * 10 - 15})"><ellipse cy="20" rx="14" ry="18" ${o([C.red, C.blue, C.yellow, C.green][i], 3)}/><rect x="-3" y="-40" width="6" height="44" ${o(C.brown, 2)}/></g>`).join("")}${T(0, 90, 30, C.white, "?")}`,
  eurostage: (o, ln, C) => `<path d="M-130 100 L-100 40 L100 40 L130 100 Z" ${o(C.purple)}/>${[-100, -40, 40, 100].map((x) => `<path d="M${x} -110 L${x * .5} 40" ${ln(10, C.yellow)} opacity=".6"/>`).join("")}<g transform="translate(0 -10)"><rect x="-6" y="0" width="12" height="50" ${o(C.grey, 3)}/><circle cy="-10" r="16" ${o(C.grey)}/></g><path d="M-60 -60 L-40 -40 M60 -60 L40 -40" ${ln(4, C.white)}/>${[[-90, -80], [90, -90]].map(([x, y]) => `<path d="${star(x, y, 12)}" ${o(C.gold, 2)}/>`).join("")}`,
  tuba: (o, ln, C) => `<g transform="translate(-10 0)"><path d="M-30 80 L-30 -10 Q-30 -40 0 -40 L20 -40 L20 -80" ${ln(30)}/><path d="M-30 80 L-30 -10 Q-30 -40 0 -40 L20 -40 L20 -80" ${ln(22, C.gold)}/><path d="M-10 -90 Q20 -130 50 -90 Z" ${o(C.gold)}/><ellipse cx="20" cy="-90" rx="40" ry="12" ${o(C.gold)}/><rect x="-46" y="60" width="60" height="40" rx="14" ${o(C.gold)}/>${[-4, 8, 20].map((x) => `<rect x="${x}" y="-4" width="8" height="20" ${o(C.grey, 2)}/>`).join("")}</g>${T(90, 40, 50, C.white, "?")}`,
  globeguitar: (o, ln, C) => `<circle cx="40" cy="-10" r="80" ${o(C.blue)}/><path d="M0 -60 Q40 -70 60 -40 Q50 -10 10 -20 Z M40 20 Q70 10 80 40 Q60 60 40 40 Z" ${o(C.green, 3)}/><g transform="translate(-70 30) rotate(-30)"><path d="M-30 30 Q-50 30 -46 6 Q-52 -16 -30 -20 Q-16 -10 0 -16 L0 16 Q-16 10 -30 30 Z" ${o(C.cream)}/><rect x="0" y="-5" width="90" height="10" ${o(C.brown)}/></g>${T(40, 100, 30, C.white, "?")}`,
  islandguitar: (o, ln, C) => oval("ilg", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><rect x="-140" y="40" width="280" height="80" fill="${C.blue}"/><path d="M-100 50 Q0 0 100 50 Z" fill="${C.yellow}" stroke="${C.dark}" stroke-width="3"/><path d="M40 30 L50 -40" ${ln(6, C.brown)}/><path d="M50 -40 Q20 -60 10 -40 M50 -40 Q80 -60 90 -40" ${ln(6, C.green)}/>
    <g transform="translate(-50 0) rotate(-20)"><ellipse rx="22" ry="26" ${o(C.red)}/><rect x="-4" y="-70" width="8" height="50" ${o(C.yellow, 3)}/></g>${T(-100, -70, 40, C.white, "?")}`),
  scorestack: (o, ln, C) => `${[0, 1, 2, 3].map((i) => `<rect x="${-80 + i * 8}" y="${60 - i * 30}" width="140" height="26" rx="3" transform="rotate(${i * 3 - 4})" ${o(C.cream, 3)}/>`).join("")}<g transform="translate(80 -60)"><circle r="30" ${o(C.white)}/>${T(0, 12, 34, C.dark, "?")}</g>${[[-80, -60], [-40, -90]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="${C.white}"/><path d="M${x + 8} ${y} L${x + 8} ${y - 26}" ${ln(3, C.white)}/>`).join("")}`,
  sax: (o, ln, C) => `<path d="M-40 -100 L0 -100 L20 -80 L20 40 Q20 90 -20 90 Q-70 90 -60 40" fill="none" stroke="${C.dark}" stroke-width="30" stroke-linecap="round"/><path d="M-40 -100 L0 -100 L20 -80 L20 40 Q20 90 -20 90 Q-70 90 -60 40" fill="none" stroke="${C.gold}" stroke-width="22" stroke-linecap="round"/><ellipse cx="-60" cy="30" rx="26" ry="12" ${o(C.gold)}/>${[-50, -20, 10].map((y) => `<circle cx="20" cy="${y}" r="7" ${o(C.cream, 2)}/>`).join("")}${T(90, 0, 50, C.white, "?")}`,
  oildrop: (o, ln, C) => `<g transform="translate(-50 0)"><path d="M0 -80 Q60 10 40 50 Q20 90 0 90 Q-20 90 -40 50 Q-60 10 0 -80 Z" ${o(C.dark)}/><path d="M-20 30 Q-24 50 -10 64" ${ln(4, C.grey)}/></g><g transform="translate(70 0)"><rect x="-8" y="0" width="16" height="80" rx="4" ${o(C.dark)}/><circle cy="-14" r="24" ${o(C.grey)}/></g>${T(10, -70, 50, C.white, "?")}`,
  abbatiles: (o, ln, C) => `${["A", "B", "B", "A"].map((t, i) => `<g transform="translate(${-90 + i * 60} 0) rotate(${(i % 2 ? 1 : -1) * 6})"><rect x="-26" y="-26" width="52" height="52" rx="6" ${o(C.cream, 4)}/>${T(0, 14, 36, C.dark, t)}</g>`).join("")}${T(0, 90, 40, C.white, "?")}`,
  quiffguitar: (o, ln, C) => `<g transform="translate(-40 20) rotate(-20)"><path d="M-40 40 Q-70 40 -64 10 Q-72 -20 -40 -26 Q-20 -14 0 -20 L0 20 Q-20 14 -40 40 Z" ${o(C.white)}/><rect x="0" y="-6" width="110" height="12" ${o(C.brown)}/><circle cx="-40" cy="6" r="8" ${o(C.dark, 2)}/></g><g transform="translate(80 -60)"><path d="M0 40 Q-24 6 -24 -10 A24 24 0 1 1 24 -10 Q24 6 0 40 Z" ${o(C.red, 4)}/><circle cy="-10" r="9" fill="${C.white}"/></g>`,
  pianodrum: (o, ln, C) => `<rect x="-130" y="-20" width="140" height="40" ${o(C.white)}/>${Array.from({ length: 6 }, (_, i) => `<path d="M${-110 + i * 20} -20 L${-110 + i * 20} 20" ${ln(2)}/>`).join("")}${[0, 1, 3, 4].map((i) => `<rect x="${-124 + i * 20 + 10}" y="-20" width="10" height="24" fill="${C.dark}"/>`).join("")}
    <g transform="translate(80 20)"><ellipse cy="-30" rx="44" ry="14" ${o(C.white)}/><path d="M-44 -30 L-44 30 Q0 50 44 30 L44 -30" ${o(C.red)}/><path d="M-30 -60 L-10 -36 M40 -70 L14 -36" ${ln(5, C.brown)}/></g>${T(-60, 80, 40, C.white, "?")}`,
  viennaopera: (o, ln, C) => `<rect x="-120" y="-10" width="240" height="110" ${o(C.cream)}/>${[-90, -50, -10, 30, 70].map((x) => `<path d="M${x} 100 L${x} 40 Q${x + 15} 20 ${x + 30} 40 L${x + 30} 100" ${o(C.dark, 3)}/>`).join("")}<path d="M-130 -10 L0 -80 L130 -10 Z" ${o(C.green)}/><circle cy="-40" r="12" ${o(C.gold, 3)}/>${T(0, -96, 34, C.white, "?")}`,
  tvstreet: (o, ln, C) => `<rect x="-110" y="-90" width="220" height="150" rx="14" ${o(C.dark)}/><rect x="-94" y="-74" width="188" height="118" rx="6" ${o(C.sky, 3)}/><path d="M-94 20 L94 20" ${ln(3)}/>${[-60, 0, 60].map((x) => `<path d="M${x - 20} 20 L${x - 20} -10 L${x} -30 L${x + 20} -10 L${x + 20} 20" ${o(C.cream, 3)}/>`).join("")}<path d="M-40 60 L-60 100 M40 60 L60 100" ${ln(6)}/>${T(70, -40, 30, C.dark, "?")}`,
  goldrecord: (o, ln, C) => `<rect x="-110" y="-100" width="200" height="200" rx="6" ${o(C.brown)}/><circle cx="-10" r="80" ${o(C.gold)}/>${[66, 54, 42].map((r) => `<circle cx="-10" r="${r}" fill="none" stroke="${C.yellow}" stroke-width="2"/>`).join("")}<circle cx="-10" r="18" ${o(C.red, 3)}/><circle cx="-10" r="4" fill="${C.dark}"/>${T(110, 10, 40, C.white, "?")}`,
  twostrings: (o, ln, C) => `${[[-60, .6, 10], [50, 1, -10]].map(([x, s, r]) => `<g transform="translate(${x} 10) scale(${s}) rotate(${r})"><path d="M0 -120 L0 -40" ${ln(10, C.dark)}/><path d="M-30 -40 Q-46 -20 -32 0 Q-48 14 -44 40 Q-40 80 0 80 Q40 80 44 40 Q48 14 32 0 Q46 -20 30 -40 Q0 -54 -30 -40 Z" ${o(C.orange)}/></g>`).join("")}${T(0, -90, 40, C.white, "?")}`,
  mouthorgan: (o, ln, C) => `<g transform="rotate(-10)"><rect x="-100" y="-26" width="200" height="52" rx="8" ${o(C.grey)}/><rect x="-90" y="-6" width="180" height="16" ${o(C.dark, 2)}/>${Array.from({ length: 10 }, (_, i) => `<rect x="${-84 + i * 17}" y="-3" width="10" height="10" fill="${C.cream}"/>`).join("")}</g>${[[-60, -80], [0, -96], [60, -76]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="${C.white}"/><path d="M${x + 8} ${y} L${x + 8} ${y - 24}" ${ln(3, C.white)}/>`).join("")}${T(0, 90, 40, C.white, "?")}`,
  lefthand: (o, ln, C) => `<g transform="rotate(30)"><path d="M-40 40 Q-80 40 -74 6 Q-84 -30 -40 -36 Q-20 -20 0 -26 L0 26 Q-20 20 -40 40 Z" ${o(C.white)}/><rect x="0" y="-7" width="120" height="14" ${o(C.brown)}/><circle cx="-40" cy="4" r="10" ${o(C.dark, 2)}/></g><path d="M-100 -80 L-60 -60 L-100 -40" ${ln(6, C.yellow)}/>${T(-100, 80, 40, C.white, "L?")}`,
  zanzibar: (o, ln, C) => oval("znz", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.teal}"/><path d="M-60 -60 Q0 -90 30 -40 Q50 20 10 70 Q-30 90 -50 40 Q-80 -10 -60 -60 Z" fill="${C.green}" stroke="${C.dark}" stroke-width="3"/><g transform="translate(80 -20)"><rect x="-6" y="0" width="12" height="50" ${o(C.dark, 3)}/><circle cy="-10" r="16" ${o(C.grey)}/></g>${T(-20, 20, 40, C.white, "?")}`),
  anthem: (o, ln, C) => `<path d="M-60 100 L-60 -110" ${ln(6, C.grey)}/><path d="M-56 -100 Q0 -120 40 -90 Q80 -60 110 -86 L110 -10 Q80 16 40 -14 Q0 -44 -56 -24 Z" ${o(C.blue)}/>${T(30, -46, 40, C.white, "?")}${[[40, 30], [80, 60], [10, 70]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="8" fill="${C.white}"/><path d="M${x + 9} ${y} L${x + 9} ${y - 28}" ${ln(3, C.white)}/>`).join("")}`,
  countryhat: (o, ln, C) => `<path d="M-120 20 Q-100 40 -60 30 L-50 -40 Q-30 -60 0 -40 Q30 -60 50 -40 L60 30 Q100 40 120 20 Q100 60 0 56 Q-100 60 -120 20 Z" ${o(C.brown)}/><path d="M-56 10 Q0 24 56 10" ${ln(6, C.dark)}/><g transform="translate(80 70)"><rect x="-5" y="0" width="10" height="40" rx="3" ${o(C.dark, 3)}/><circle cy="-10" r="14" ${o(C.grey)}/></g>${T(-90, 90, 34, C.white, "?")}`,
  orchestra: (o, ln, C) => `${[0, 1, 2].map((r) => Array.from({ length: 7 - r * 2 }, (_, i) => `<g transform="translate(${-90 + r * 30 + i * 30} ${60 - r * 40})"><rect x="-10" y="0" width="20" height="16" ${o(C.red, 2)}/><path d="M-8 16 L-8 28 M8 16 L8 28" ${ln(3)}/></g>`).join("")).join("")}<rect x="-14" y="-80" width="28" height="30" ${o(C.brown)}/><path d="M14 -80 L40 -100" ${ln(3, C.white)}/>${T(90, -60, 40, C.white, "?")}`,
  bagpipeq: (o, ln, C) => `<ellipse cx="-20" cy="30" rx="60" ry="44" transform="rotate(-20 -20 30)" ${o(C.green)}/><path d="M-60 -10 L-60 -100 M-30 -20 L-20 -100 M0 -10 L20 -90" ${ln(10)}/><path d="M-60 -10 L-60 -100 M-30 -20 L-20 -100 M0 -10 L20 -90" ${ln(6, C.brown)}/><path d="M30 60 L60 110" ${ln(8, C.brown)}/>${T(90, -30, 50, C.white, "?")}`,
  cgifilm: (o, ln, C) => `<rect x="-120" y="-90" width="200" height="140" rx="10" ${o(C.dark)}/><rect x="-108" y="-78" width="176" height="116" rx="4" ${o(C.sky, 3)}/><path d="M-40 50 L-50 80 L30 80 L20 50" ${o(C.grey, 3)}/><g transform="translate(-20 -20)"><rect x="-26" y="-26" width="52" height="52" rx="6" ${o(C.yellow, 3)}/>${T(0, 12, 32, C.dark, "?")}</g><g transform="translate(100 40)"><path d="M-14 -40 L14 -40 L14 30 L30 40 L-14 40 Z" ${o(C.brown, 3)}/></g>`,
  martini: (o, ln, C) => `<path d="M-60 -80 L60 -80 L0 0 Z" ${o(C.sky)}/><path d="M0 0 L0 80 M-40 80 L40 80" ${ln(6, C.grey)}/><circle cx="10" cy="-40" r="10" ${o(C.green, 3)}/><path d="M10 -40 L50 -110" ${ln(3)}/><path d="M-100 40 L-60 20 L-100 0 Z M-20 20 L-60 20" ${o(C.dark)}/>${T(90, 60, 40, C.white, "?")}`,
  lifeguard: (o, ln, C) => oval("lgd", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><rect x="-140" y="10" width="280" height="40" fill="${C.blue}"/><rect x="-140" y="50" width="280" height="70" fill="${C.yellow}"/><g transform="translate(60 -10)"><path d="M-30 80 L-10 0 M30 80 L10 0 M-20 40 L20 40" ${ln(5, C.white)}/><rect x="-30" y="-40" width="60" height="40" ${o(C.red)}/><path d="M-40 -40 L0 -70 L40 -40 Z" ${o(C.red, 3)}/></g>${T(-70, -50, 40, C.white, "?")}`),
  quote: (o, ln, C) => `<path d="M-120 -90 L100 -90 Q120 -90 120 -70 L120 0 Q120 20 100 20 L-20 20 L-60 60 L-50 20 L-100 20 Q-120 20 -120 0 L-120 -70 Q-120 -90 -100 -90 Z" ${o(C.white)}/>${T(0, -46, 30, C.dark, "“…father.”")}${T(0, -6, 22, C.grey, "?")}${T(80, 90, 40, C.white, "?")}`,
  lotrfilm: (o, ln, C) => oval("ltf", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-140 40 L-80 -60 L-30 0 L20 -80 L80 0 L140 -40 L140 120 L-140 120 Z" fill="${C.green}"/><path d="M-80 -60 L-66 -36 L-94 -36 Z M20 -80 L36 -54 L4 -54 Z" fill="${C.white}"/>
    <g transform="translate(40 50)"><rect x="-30" y="-20" width="60" height="40" rx="4" ${o(C.dark)}/><circle cx="-14" cy="-30" r="12" ${o(C.dark, 3)}/><circle cx="14" cy="-30" r="12" ${o(C.dark, 3)}/><path d="M30 -10 L50 -20 L50 20 L30 10 Z" ${o(C.grey, 3)}/></g>${T(-70, 80, 40, C.white, "?")}`),
  oldmic: (o, ln, C) => `<g transform="translate(-40 0)"><rect x="-30" y="-80" width="60" height="90" rx="20" ${o(C.grey)}/>${[-60, -40, -20, 0].map((y) => `<path d="M-26 ${y} L26 ${y}" ${ln(2)}/>`).join("")}<path d="M0 10 L0 80 M-30 80 L30 80" ${ln(6)}/></g><g transform="translate(70 0)"><circle r="40" ${o(C.dark)}/><circle r="34" fill="none" stroke="${C.grey}" stroke-width="2"/><circle r="10" fill="${C.white}"/></g>${T(70, -60, 40, C.white, "?")}`,
  tvcal: (o, ln, C) => `<rect x="-120" y="-60" width="150" height="110" rx="12" ${o(C.yellow)}/><rect x="-106" y="-46" width="122" height="82" rx="4" ${o(C.sky, 3)}/><path d="M-80 -60 L-100 -100 M-40 -60 L-20 -100" ${ln(4)}/>
    <g transform="translate(80 20)"><rect x="-36" y="-40" width="72" height="80" rx="4" ${o(C.white)}/><rect x="-36" y="-40" width="72" height="18" fill="${C.red}" stroke="${C.dark}" stroke-width="3"/>${T(0, 26, 30, C.dark, "?")}</g>`,
  bowlercane: (o, ln, C) => `<g transform="translate(-30 -30)"><ellipse cy="30" rx="80" ry="16" ${o(C.dark)}/><path d="M-50 30 Q-50 -50 0 -50 Q50 -50 50 30 Z" ${o(C.dark)}/></g><path d="M60 100 L60 -20 Q60 -50 90 -50 Q110 -50 110 -30" ${ln(10)}/><path d="M60 100 L60 -20 Q60 -50 90 -50 Q110 -50 110 -30" ${ln(5, C.brown)}/>${T(-30, 80, 40, C.white, "?")}`,
  trophyshelf: (o, ln, C) => `<path d="M-130 60 L130 60" ${ln(10, C.brown)}/>${[-90, -30, 30, 90].map((x) => `<g transform="translate(${x} 0)"><rect x="-12" y="40" width="24" height="20" ${o(C.dark, 3)}/><circle cy="-30" r="9" ${o(C.gold, 3)}/><path d="M-8 -20 L8 -20 L6 40 L-6 40 Z" ${o(C.gold, 3)}/></g>`).join("")}${T(0, 110, 40, C.white, "?")}`,
  wandcal: (o, ln, C) => `<g transform="translate(-40 0) rotate(-40)"><rect x="-6" y="-90" width="12" height="160" rx="5" ${o(C.brown)}/></g><path d="M-100 -60 L-80 -80 M-110 -40 L-120 -70" ${ln(3, C.yellow)}/>${[[-90, -90], [-70, -110]].map(([x, y]) => `<path d="${star(x, y, 9)}" ${o(C.yellow, 2)}/>`).join("")}
    <g transform="translate(70 20)"><rect x="-44" y="-50" width="88" height="96" rx="4" ${o(C.white)}/><rect x="-44" y="-50" width="88" height="20" fill="${C.red}" stroke="${C.dark}" stroke-width="3"/>${T(0, 20, 30, C.dark, "?")}</g>`,
  ozcolour: (o, ln, C) => `${[C.red, C.orange, C.yellow, C.green, C.blue].map((c, i) => `<path d="M${-110 + i * 12} 80 A${110 - i * 12} ${110 - i * 12} 0 0 1 ${110 - i * 12} 80" fill="none" stroke="${c}" stroke-width="10"/>`).join("")}<rect x="-36" y="-10" width="72" height="56" rx="4" ${o(C.dark)}/>${[-26, -6, 14].map((x) => `<rect x="${x}" y="-4" width="10" height="7" fill="${C.white}"/><rect x="${x}" y="33" width="10" height="7" fill="${C.white}"/>`).join("")}${T(0, 30, 26, C.white, "?")}<path d="M-130 96 L130 96" ${ln(5, C.yellow)}/>`,
  steamboat: (o, ln, C) => `<path d="M-140 60 Q-110 48 -90 60 T-50 60 T-10 60 T30 60 T70 60 T110 60 T150 60 L150 110 L-140 110 Z" ${o(C.blue)}/><path d="M-100 20 L100 20 L80 60 L-80 60 Z" ${o(C.white)}/><rect x="-60" y="-20" width="100" height="40" ${o(C.white)}/>${[-30, 10].map((x) => `<rect x="${x - 8}" y="-80" width="16" height="60" ${o(C.dark)}/>`).join("")}<path d="M-30 -86 q-10 -20 10 -30 M10 -86 q-10 -20 10 -30" ${ln(6, C.grey)}/><circle cx="70" cy="30" r="20" ${o(C.red, 3)}/>${T(110, -60, 26, C.white, "1928")}`,
  tvbone: (o, ln, C) => `<rect x="-110" y="-80" width="220" height="140" rx="14" ${o(C.blue)}/><rect x="-94" y="-64" width="188" height="108" rx="6" ${o(C.sky, 3)}/><g transform="rotate(-15)"><rect x="-40" y="-8" width="80" height="16" fill="${C.white}" stroke="${C.dark}" stroke-width="3"/>${[[-40, -8], [-40, 8], [40, -8], [40, 8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" ${o(C.white, 3)}/>`).join("")}<rect x="-38" y="-7" width="76" height="14" fill="${C.white}"/></g>${T(0, 100, 30, C.white, "?")}`,
  suburb: (o, ln, C) => `<path d="M-140 80 L140 80" ${ln(16, C.grey)}/>${[-90, -20, 50].map((x, i) => `<g transform="translate(${x} 20)"><rect x="-30" y="-20" width="60" height="50" ${o([C.cream, C.pink, C.yellow][i])}/><path d="M-36 -20 L0 -50 L36 -20" ${o(C.red)}/><rect x="-8" y="6" width="16" height="24" ${o(C.brown, 3)}/></g>`).join("")}<path d="M110 80 L110 -30" ${ln(5, C.grey)}/><rect x="80" y="-60" width="60" height="30" ${o(C.green)}/>${T(110, -38, 20, C.white, "?")}`,
  reelmap: (o, ln, C) => `<g transform="translate(-50 -20)"><circle r="50" ${o(C.dark)}/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-28" r="10" transform="rotate(${a})" fill="${C.grey}"/>`).join("")}<circle r="8" fill="${C.grey}"/></g><path d="M0 30 Q40 60 80 30" ${ln(8, C.dark)}/><g transform="translate(80 40)"><path d="M0 40 Q-24 10 -24 -8 A24 24 0 1 1 24 -8 Q24 10 0 40 Z" ${o(C.red, 4)}/><circle cy="-8" r="9" fill="${C.white}"/></g>${T(80, -40, 40, C.white, "?")}`,
  alpsdumbbell: (o, ln, C) => `<path d="M-140 40 L-80 -60 L-30 10 L20 -80 L80 0 L140 -40 L140 60 L-140 60 Z" ${o(C.green)}/><path d="M-80 -60 L-66 -36 L-94 -36 Z M20 -80 L36 -54 L4 -54 Z" fill="${C.white}"/><g transform="translate(0 80)"><rect x="-60" y="-6" width="120" height="12" ${o(C.grey)}/>${[-60, 60].map((x) => `<rect x="${x - 14}" y="-26" width="28" height="52" rx="4" ${o(C.dark)}/>`).join("")}</g>${T(90, -70, 40, C.white, "?")}`,
  dinoclap: (o, ln, C) => `<g transform="translate(-60 0)">${[[0, 30], [30, -20], [0, -70]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse rx="14" ry="18" fill="${C.brown}"/><path d="M-10 -14 L-18 -34 M0 -18 L0 -38 M10 -14 L18 -34" ${ln(6, C.brown)}/></g>`).join("")}</g><g transform="translate(70 40)"><rect x="-50" y="-20" width="100" height="60" rx="4" ${o(C.dark)}/><path d="M-50 -20 L50 -20 L46 -44 L-54 -32 Z" ${o(C.white)}/>${[-30, 0, 30].map((x) => `<path d="M${x} -42 L${x + 12} -22" ${ln(8, C.dark)}/>`).join("")}</g>${T(70, -70, 40, C.white, "?")}`,
  desertroad: (o, ln, C) => oval("dsr", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.orange}"/><circle cx="0" cy="-30" r="40" fill="${C.yellow}"/><rect x="-140" y="-10" width="280" height="130" fill="${C.yellow}"/><path d="M-20 -10 L20 -10 L100 120 L-100 120 Z" fill="${C.grey}" stroke="${C.dark}" stroke-width="3"/><path d="M0 0 L0 20 M0 40 L0 70 M0 90 L0 120" ${ln(5, C.white)}/>
    <g transform="translate(-10 70)"><path d="M-40 10 L-30 -10 L30 -10 L40 10 Z" ${o(C.dark)}/><path d="M-50 20 L50 20 L50 10 L-50 10 Z" ${o(C.dark)}/></g>${T(90, -60, 40, C.white, "?")}`),
  oscarlabel: (o, ln, C) => `<rect x="-30" y="70" width="60" height="30" ${o(C.dark)}/><circle cy="-80" r="16" ${o(C.gold)}/><path d="M-16 -60 L16 -60 L12 0 L18 70 L-18 70 L-12 0 Z" ${o(C.gold)}/><g transform="translate(80 10) rotate(10)"><rect x="-40" y="-20" width="80" height="40" rx="4" ${o(C.cream)}/>${T(0, 10, 26, C.dark, "?")}<path d="M-40 0 L-80 -20" ${ln(2, C.white)}/></g>`,
  couchcups: (o, ln, C) => `<rect x="-120" y="0" width="240" height="60" rx="16" ${o(C.orange)}/><rect x="-110" y="-50" width="220" height="60" rx="16" ${o(C.orange)}/><path d="M-120 60 L-120 90 M120 60 L120 90" ${ln(8)}/><path d="M0 -50 L0 10" ${ln(3, C.brown)}/>${[-40, 40].map((x) => `<g transform="translate(${x} -90)"><path d="M-14 0 L14 0 L10 30 L-10 30 Z" ${o(C.white)}/><path d="M14 8 Q24 10 14 22" ${ln(3)}/></g>`).join("")}${T(0, 40, 30, C.white, "?")}`,
  sockpuppet: (o, ln, C) => `<path d="M-40 100 L-40 0 Q-40 -60 20 -60 Q90 -60 100 0 L60 20 L20 0 L20 100 Z" ${o(C.green)}/><path d="M60 20 L100 0 Q100 30 60 30 Z" ${o(C.red, 3)}/><circle cx="10" cy="-50" r="16" ${o(C.white, 3)}/><circle cx="50" cy="-50" r="16" ${o(C.white, 3)}/><circle cx="14" cy="-48" r="6" fill="#000"/><circle cx="54" cy="-48" r="6" fill="#000"/>${T(-90, -40, 40, C.white, "?")}`,
  skullcrown: (o, ln, C) => `<g transform="translate(0 20)"><path d="M-50 0 Q-50 -70 0 -70 Q50 -70 50 0 Q50 30 30 34 L30 54 L-30 54 L-30 34 Q-50 30 -50 0 Z" ${o(C.cream)}/><circle cx="-20" cy="-10" r="14" fill="${C.dark}"/><circle cx="20" cy="-10" r="14" fill="${C.dark}"/><path d="M0 10 L-6 24 L6 24 Z" fill="${C.dark}"/><path d="M-16 44 L-16 54 M0 44 L0 54 M16 44 L16 54" ${ln(3)}/></g><path d="M-40 -60 L-50 -100 L-20 -76 L0 -110 L20 -76 L50 -100 L40 -60 Z" ${o(C.gold)}/>${T(90, 60, 40, C.white, "?")}`,
  snowbook: (o, ln, C) => `<path d="M-110 60 L0 80 L110 60 L110 -40 L0 -20 L-110 -40 Z" ${o(C.white)}/><path d="M0 -20 L0 80" ${ln(4)}/>${[-80, -60, -40].map((y) => `<path d="M-90 ${y + 60} L-20 ${y + 72} M20 ${y + 72} L90 ${y + 60}" ${ln(2, C.grey)}/>`).join("")}<g transform="translate(0 -70)">${[0, 60, 120].map((a) => `<path d="M0 -30 L0 30" transform="rotate(${a})" ${ln(6, C.sky)}/>`).join("")}</g>`,
  oldtv: (o, ln, C) => `<rect x="-100" y="-70" width="200" height="140" rx="20" ${o(C.brown)}/><rect x="-84" y="-54" width="130" height="108" rx="14" ${o(C.grey, 3)}/><circle cx="74" cy="-30" r="10" ${o(C.cream, 3)}/><circle cx="74" cy="0" r="10" ${o(C.cream, 3)}/><path d="M-40 -70 L-70 -110 M0 -70 L30 -110" ${ln(4)}/>${T(-20, 16, 40, C.dark, "19??")}`,
  /* ---------- batch 13: odd one out (part 1) ---------- */
  oddplanets: (o, ln, C) => `${[[-96, C.grey, 19], [-34, C.yellow, 28], [30, C.cream, 21], [90, C.red, 25]].map(([x, c, r]) => `<circle cx="${x}" cy="20" r="${r}" ${o(c)}/>`).join("")}<path d="M-130 20 L130 20" fill="none" stroke="${C.white}" stroke-width="2" stroke-dasharray="4 8"/>${T(0, -50, 50, C.white, "?")}${[[-110, -80], [110, -70], [-60, 90], [70, 90]].map(([x, y]) => `<path d="${star(x, y, 6)}" fill="${C.yellow}"/>`).join("")}`,
  oddsea: (o, ln, C) => oval("ods", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.blue}"/><rect x="-140" y="-120" width="280" height="80" fill="${C.sky}"/>${[-80, -20, 40, 100].map((x, i) => `<g transform="translate(${x} ${i % 2 ? 40 : -10})"><ellipse rx="22" ry="7" fill="none" stroke="${C.white}" stroke-width="3"/><ellipse rx="12" ry="4" fill="none" stroke="${C.white}" stroke-width="2"/></g>`).join("")}<path d="M-140 -40 Q-110 -52 -80 -40 T-20 -40 T40 -40 T100 -40 T160 -40" ${ln(4, C.white)}/>${T(0, 100, 40, C.white, "?")}`),
  oddbugs: (o, ln, C) => `<path d="M-120 60 Q-40 -60 100 -20 Q20 100 -120 60 Z" ${o(C.green)}/><path d="M-120 60 Q0 20 100 -20" ${ln(3)}/><g transform="translate(30 -20)"><circle r="44" fill="${C.sky}" fill-opacity=".35" stroke="${C.dark}" stroke-width="6"/><path d="M30 30 L70 70" ${ln(12, C.brown)}/>${T(0, 14, 40, C.white, "?")}</g>`,
  oddveg: (o, ln, C) => `<path d="M-100 0 L100 0 L80 90 L-80 90 Z" ${o(C.brown)}/>${[-60, -20, 20, 60].map((x) => `<path d="M${x} 0 L${x * .8} 90" ${ln(3, C.yellow)}/>`).join("")}<path d="M-90 40 L90 40" ${ln(3, C.yellow)}/><path d="M-80 0 Q0 -110 80 0" fill="none" stroke="${C.dark}" stroke-width="10"/><path d="M-80 0 Q0 -110 80 0" fill="none" stroke="${C.brown}" stroke-width="5"/>${[-50, 0, 50].map((x) => `<path d="M${x} 0 q-10 -20 0 -30 q10 10 0 30" ${o(C.green, 2)}/>`).join("")}${T(0, 74, 30, C.white, "?")}`,
  oddelements: (o, ln, C) => `${[[-60, -50], [60, -50], [-60, 60], [60, 60]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><rect x="-44" y="-44" width="88" height="88" rx="6" ${o([C.sky, C.yellow, C.pink, C.green][i])}/>${T(0, 16, 46, C.dark, "?")}<path d="M-34 -30 L-14 -30" ${ln(3)}/></g>`).join("")}`,
  oddzoo: (o, ln, C) => `<path d="M-110 100 L-110 -50 M110 100 L110 -50" ${ln(12, C.brown)}/><path d="M-120 -50 Q0 -120 120 -50 L120 -20 Q0 -90 -120 -20 Z" ${o(C.green)}/>${T(0, -48, 28, C.white, "? ? ? ?")}${[-70, -35, 0, 35, 70].map((x) => `<path d="M${x} 100 L${x} 0" ${ln(5, C.grey)}/>`).join("")}<path d="M-110 10 L110 10" ${ln(5, C.grey)}/>`,
  oddcitypins: (o, ln, C) => oval("ocp", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-140 -20 Q-60 -60 0 -30 Q60 0 140 -40 L140 120 L-140 120 Z" fill="${C.green}"/><path d="M-100 40 Q-20 20 40 60 Q90 90 140 60" ${ln(4, C.yellow)}/>${[[-80, 0, C.red], [-20, 40, C.blue], [40, 10, C.yellow], [90, 50, C.purple]].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><path d="M0 0 Q-14 -18 -14 -28 A14 14 0 1 1 14 -28 Q14 -18 0 0 Z" ${o(c, 3)}/><circle cy="-28" r="5" fill="${C.white}"/></g>`).join("")}${T(0, -70, 40, C.dark, "?")}`),
  oddglobe: (o, ln, C) => `<circle r="90" ${o(C.blue)}/><path d="M-60 -50 Q-20 -70 10 -40 Q0 -10 -40 -10 Q-70 -20 -60 -50 Z M20 10 Q60 0 70 40 Q40 70 20 40 Z M-50 30 Q-30 20 -20 50 Q-40 70 -50 30 Z" ${o(C.green, 3)}/><path d="M-90 0 L90 0 M0 -90 Q40 0 0 90 M0 -90 Q-40 0 0 90" fill="none" stroke="${C.white}" stroke-width="2" opacity=".5"/>${T(0, 16, 50, C.white, "?")}`,
  oddflags: (o, ln, C) => `${[[-90, C.yellow], [-30, C.sky], [30, C.green], [90, C.red]].map(([x, c], i) => `<g transform="translate(${x} 0)"><path d="M-20 100 L-20 -80" ${ln(5, C.grey)}/><path d="M-18 -76 Q10 ${-90 + i * 4} 40 -72 L40 -22 Q10 -36 -18 -26 Z" ${o(c, 3)}/>${T(10, -40, 24, C.dark, "?")}</g>`).join("")}`,
  oddsignpost: (o, ln, C) => `<path d="M0 100 L0 -110" ${ln(12, C.brown)}/>${[[-1, -80, C.green], [1, -40, C.blue], [-1, 0, C.yellow], [1, 40, C.red]].map(([f, y, c]) => `<path d="M0 ${y - 16} L${f * 100} ${y - 16} L${f * 120} ${y} L${f * 100} ${y + 16} L0 ${y + 16} Z" ${o(c, 4)}/>${T(f * 60, y + 10, 26, C.white, "?")}`).join("")}`,
  oddpeaks: (o, ln, C) => `<path d="M-140 90 L-100 -10 L-70 40 L-30 -80 L10 20 L50 -50 L90 30 L120 -20 L140 90 Z" ${o(C.grey)}/>${[[-100, -10], [-30, -80], [50, -50], [120, -20]].map(([x, y], i) => `<path d="M${x} ${y} L${x} ${y - 36}" ${ln(3)}/><path d="M${x} ${y - 36} L${x + 24} ${y - 28} L${x} ${y - 20} Z" fill="${[C.red, C.yellow, C.blue, C.green][i]}" stroke="${C.dark}" stroke-width="2"/>`).join("")}<path d="M-30 -80 L-16 -50 L-44 -50 Z M50 -50 L62 -26 L38 -26 Z" fill="${C.white}"/>${T(0, 80, 34, C.white, "?")}`,
  oddpassports: (o, ln, C) => `${[C.red, C.blue, C.green, C.dark].map((c, i) => `<g transform="translate(${-60 + i * 36} ${-10 + i * 10}) rotate(${i * 8 - 12})"><rect x="-40" y="-56" width="80" height="112" rx="6" ${o(c)}/><circle cy="-10" r="18" fill="none" stroke="${C.gold}" stroke-width="3"/>${T(0, -4, 20, C.gold, "?")}<path d="M-20 30 L20 30" ${ln(3, C.gold)}/></g>`).join("")}`,
  oddportraits: (o, ln, C) => `${[[-90, -40], [-30, -40], [30, -40], [90, -40]].map(([x, y]) => `<g transform="translate(${x} ${y})"><rect x="-26" y="-40" width="52" height="76" ${o(C.gold)}/><rect x="-18" y="-32" width="36" height="60" fill="${C.cream}"/><circle cy="-12" r="9" fill="${C.dark}"/><path d="M-14 28 Q0 -6 14 28 Z" fill="${C.dark}"/></g>`).join("")}<path d="M-130 30 L130 30" ${ln(6, C.brown)}/>${T(0, 90, 44, C.white, "?")}`,
  oddruins: (o, ln, C) => `<rect x="-120" y="70" width="240" height="20" ${o(C.cream)}/>${[[-90, 100], [-40, 60], [10, 120], [60, 80]].map(([x, h]) => `<rect x="${x - 12}" y="${70 - h}" width="24" height="${h}" ${o(C.cream)}/><rect x="${x - 18}" y="${60 - h}" width="36" height="10" ${o(C.cream, 3)}/>`).join("")}<path d="M-50 -50 L70 -50 L70 -40 L-50 -40 Z" ${o(C.cream, 3)}/>${T(110, 0, 44, C.white, "?")}`,
  oddqueens: (o, ln, C) => `<path d="M-80 40 L-90 -40 L-45 0 L0 -70 L45 0 L90 -40 L80 40 Z" ${o(C.gold)}/><rect x="-84" y="40" width="168" height="26" rx="4" ${o(C.gold)}/>${[[-90, -40, C.red], [0, -70, C.blue], [90, -40, C.green]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="10" ${o(c, 3)}/>`).join("")}${[-50, 0, 50].map((x) => `<circle cx="${x}" cy="53" r="6" ${o(C.red, 2)}/>`).join("")}${T(0, 26, 40, C.dark, "?")}`,
  oddeasel: (o, ln, C) => `<path d="M-50 100 L-10 -100 M50 100 L10 -100 M0 -60 L0 100" ${ln(8, C.brown)}/><rect x="-70" y="-80" width="140" height="100" ${o(C.white)}/>${T(0, -16, 50, C.dark, "?")}<path d="M-70 20 L70 20" ${ln(8, C.brown)}/><g transform="translate(90 70)"><path d="M-40 0 Q-40 -30 0 -30 Q40 -30 40 0 Q40 26 10 20 Q0 34 -20 26 Q-40 20 -40 0 Z" ${o(C.cream)}/>${[[-20, -12, C.red], [4, -18, C.blue], [24, -6, C.yellow]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}"/>`).join("")}</g>`,
  oddstand: (o, ln, C) => `<path d="M0 100 L0 0 M-40 100 L0 60 L40 100" ${ln(6, C.grey)}/><path d="M-90 -100 L90 -100 L80 0 L-80 0 Z" ${o(C.white)}/>${[-80, -64, -48, -32].map((y) => `<path d="M-74 ${y} L74 ${y}" ${ln(2, C.grey)}/>`).join("")}${[[-50, -64], [-10, -48], [30, -72]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="5" fill="${C.dark}"/><path d="M${x + 6} ${y} L${x + 6} ${y - 20}" ${ln(3)}/>`).join("")}${T(0, -10, 30, C.dark, "?")}`,
  oddcase: (o, ln, C) => `<path d="M-120 40 L120 40 L110 90 L-110 90 Z" ${o(C.dark)}/><path d="M-110 46 L110 46 L104 84 L-104 84 Z" fill="${C.red}"/><path d="M-120 40 L-100 -60 L100 -60 L120 40" ${o(C.dark)}/><path d="M-100 -50 L100 -50 L112 34 L-112 34 Z" fill="${C.red}"/>${T(0, 0, 60, C.gold, "?")}<rect x="-14" y="86" width="28" height="12" ${o(C.gold, 3)}/>`,
  oddplaque: (o, ln, C) => `${[-1, 1].map((f) => `<path d="M${f * 20} 80 Q${f * 110} 40 ${f * 70} -80" fill="none" stroke="${C.green}" stroke-width="6"/>${[0, 1, 2, 3, 4].map((i) => `<ellipse cx="${f * (60 + i * 6 - (i > 2 ? (i - 2) * 16 : 0))}" cy="${60 - i * 30}" rx="16" ry="7" transform="rotate(${f * (40 - i * 20)} ${f * (60 + i * 6 - (i > 2 ? (i - 2) * 16 : 0))} ${60 - i * 30})" fill="${C.green}" stroke="${C.dark}" stroke-width="2"/>`).join("")}`).join("")}<rect x="-46" y="-40" width="92" height="70" rx="6" ${o(C.gold)}/>${T(0, 10, 50, C.dark, "?")}`,
  oddmarkings: (o, ln, C) => `<rect x="-120" y="-80" width="240" height="160" rx="6" ${o(C.cream)}/>${[-50, -30, -10, 10, 30].map((y) => `<path d="M-104 ${y} L104 ${y}" ${ln(2, C.grey)}/>`).join("")}${[[-80, -10], [-40, 10], [0, -30], [40, 0]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="6" fill="${C.dark}"/><path d="M${x + 7} ${y} L${x + 7} ${y - 24}" ${ln(3)}/>`).join("")}${T(-50, 64, 24, C.dark, "?")}${T(50, 64, 24, C.dark, "?")}${T(90, -50, 24, C.dark, "?")}`,
  oddspots: (o, ln, C) => `<path d="M-140 100 L-110 40 L110 40 L140 100 Z" ${o(C.brown)}/>${[-90, -30, 30, 90].map((x) => `<path d="M${x * .5} -110 L${x - 30} 70 L${x + 30} 70 Z" fill="${C.yellow}" opacity=".35"/><ellipse cx="${x}" cy="70" rx="30" ry="8" fill="${C.yellow}" opacity=".6"/>`).join("")}${[-90, -30, 30, 90].map((x) => `<circle cx="${x * .5}" cy="-110" r="10" ${o(C.grey, 3)}/>`).join("")}${T(0, 20, 50, C.white, "?")}`,
  oddsteps: (o, ln, C) => `<rect x="-120" y="-90" width="240" height="180" fill="${C.purple}" stroke="${C.dark}" stroke-width="4"/>${Array.from({ length: 16 }, (_, i) => `<rect x="${-120 + (i % 4) * 60}" y="${-90 + Math.floor(i / 4) * 45}" width="60" height="45" fill="${(i + Math.floor(i / 4)) % 2 ? C.pink : C.purple}" opacity=".7"/>`).join("")}${[[-70, 50, -20], [-30, 10, 20], [10, 40, -10], [50, -10, 30], [70, -60, 0]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="9" ry="16" fill="${C.dark}"/><circle cy="22" r="7" fill="${C.dark}"/></g>`).join("")}${T(-80, -40, 40, C.white, "?")}`,
  oddamps: (o, ln, C) => `${[[-60, 20], [60, 20], [0, -60]].map(([x, y]) => `<g transform="translate(${x} ${y})"><rect x="-56" y="-40" width="112" height="80" rx="6" ${o(C.dark)}/><rect x="-46" y="-30" width="92" height="56" fill="${C.grey}"/>${[-20, 0, 20].map((d) => `<circle cx="${d}" cy="-2" r="${12 - Math.abs(d) / 4}" fill="none" stroke="${C.dark}" stroke-width="2"/>`).join("")}</g>`).join("")}${T(0, 104, 40, C.white, "?")}`,
  oddsportbag: (o, ln, C) => `<path d="M-110 0 Q-110 -40 -70 -40 L70 -40 Q110 -40 110 0 L110 70 L-110 70 Z" ${o(C.blue)}/><path d="M-50 -40 Q0 -100 50 -40" fill="none" stroke="${C.dark}" stroke-width="10"/><path d="M-100 0 L100 0" ${ln(4, C.yellow)}/>${[-40, 0, 40].map((x, i) => `<path d="M${x} -40 L${x + (i - 1) * 10} -110" ${ln(8, C.grey)}/>`).join("")}${T(0, 50, 40, C.white, "?")}`,
  oddteamsheet: (o, ln, C) => `<path d="M-80 -100 L80 -100 L80 100 L-80 100 Z" ${o(C.cream)}/><rect x="-30" y="-110" width="60" height="20" rx="4" ${o(C.grey)}/>${[-60, -20, 20, 60].map((y) => `<circle cx="-54" cy="${y}" r="8" fill="none" stroke="${C.dark}" stroke-width="3"/><path d="M-34 ${y} L40 ${y}" ${ln(3, C.grey)}/>${T(60, y + 8, 22, C.dark, "?")}`).join("")}`,
  oddfield: (o, ln, C) => oval("ofl", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.green}"/><ellipse cy="10" rx="130" ry="90" fill="none" stroke="${C.red}" stroke-width="16"/>${[[-60, -20], [0, 40], [60, -10], [10, -50]].map(([x, y]) => `<path d="M${x} ${y} L${x} ${y - 30}" ${ln(3)}/><path d="M${x} ${y - 30} L${x + 18} ${y - 24} L${x} ${y - 18} Z" fill="${C.yellow}" stroke="${C.dark}" stroke-width="2"/>`).join("")}${T(0, 104, 34, C.white, "?")}`),
  oddtickets: (o, ln, C) => `${[C.green, C.purple, C.blue, C.yellow].map((c, i) => `<g transform="translate(${-70 + i * 46} ${-30 + (i % 2) * 40}) rotate(${i * 10 - 15})"><path d="M-50 -26 L50 -26 L50 -8 Q40 0 50 8 L50 26 L-50 26 L-50 8 Q-40 0 -50 -8 Z" ${o(c)}/><path d="M20 -26 L20 26" fill="none" stroke="${C.dark}" stroke-width="2" stroke-dasharray="4 4"/>${T(-14, 10, 28, C.dark, "?")}</g>`).join("")}`,
  oddcardbacks: (o, ln, C) => `${[0, 1, 2, 3].map((i) => `<g transform="translate(${-84 + i * 56} ${10 + Math.abs(i - 1.5) * 12}) rotate(${(i - 1.5) * 12})"><rect x="-34" y="-50" width="68" height="100" rx="6" ${o(C.red)}/><rect x="-26" y="-42" width="52" height="84" rx="3" fill="none" stroke="${C.white}" stroke-width="2"/>${T(0, 12, 34, C.white, "?")}</g>`).join("")}`,
  oddjewelbox: (o, ln, C) => `<path d="M-100 0 L100 0 L100 80 L-100 80 Z" ${o(C.purple)}/><path d="M-100 0 L-90 -90 L90 -90 L100 0" ${o(C.purple)}/><path d="M-84 -6 L84 -6 L84 70 L-84 70 Z" fill="${C.pink}"/>${[[-50, 30, C.red], [-10, 40, C.green], [30, 30, C.blue], [64, 40, C.cream]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="13" ${o(c, 3)}/>`).join("")}${T(0, -30, 44, C.white, "?")}<rect x="-14" y="76" width="28" height="12" ${o(C.gold, 3)}/>`,
  oddquill: (o, ln, C) => `<path d="M-120 70 L0 90 L120 70 L120 -50 L0 -30 L-120 -50 Z" ${o(C.cream)}/><path d="M0 -30 L0 90" ${ln(4)}/>${[-20, 0, 20, 40].map((y) => `<path d="M-100 ${y} L-20 ${y + 12}" ${ln(2, C.grey)}/>`).join("")}${T(60, 40, 50, C.dark, "?")}<g transform="translate(70 -70) rotate(35)"><path d="M0 -60 Q30 -10 0 50 Q-30 -10 0 -60 Z" ${o(C.white)}/><path d="M0 -50 L0 70" ${ln(3)}/></g>`,
  oddboard: (o, ln, C) => `<rect x="-120" y="-10" width="220" height="90" rx="14" ${o(C.brown)}/><circle cx="110" cy="35" r="16" ${o(C.brown)}/>${[[-80, 0], [-30, -10], [20, 0], [70, -6]].map(([x, y], i) => `<path d="M${x - 20} ${y + 40} L${x - 20} ${y + 10} L${x} ${y} L${x + 20} ${y + 10} L${x + 20} ${y + 40} Z" ${o([C.yellow, C.cream, C.orange, C.white][i], 3)}/>`).join("")}${T(0, -60, 44, C.white, "?")}`,
  oddcalendar: (o, ln, C) => `<rect x="-90" y="-90" width="180" height="180" rx="10" ${o(C.white)}/><rect x="-90" y="-90" width="180" height="44" rx="10" ${o(C.red)}/>${[-50, 50].map((x) => `<rect x="${x - 6}" y="-104" width="12" height="28" rx="4" ${o(C.grey, 3)}/>`).join("")}${T(0, 40, 80, C.dark, "?")}`,
  oddshelf: (o, ln, C) => `<path d="M-120 70 L120 70" ${ln(10, C.brown)}/>${[[C.red, 70], [C.blue, 90], [C.yellow, 76], [C.green, 84]].map(([c, h], i) => `<rect x="${-90 + i * 46}" y="${70 - h}" width="36" height="${h}" ${o(c)}/>${T(-72 + i * 46, 70 - h / 2 + 8, 22, C.white, "?")}`).join("")}<path d="M100 70 L80 -20 L110 -20 Z" ${o(C.grey, 3)}/>`,
  oddtoybox: (o, ln, C) => `<rect x="-100" y="0" width="200" height="90" rx="6" ${o(C.yellow)}/><path d="M-100 0 L-120 -60 L80 -60 L100 0" ${o(C.yellow)}/>${[-60, 0, 60].map((x) => `<path d="${star(x, 45, 12)}" fill="${C.red}"/>`).join("")}${T(-10, -20, 44, C.dark, "?")}<circle cx="-60" cy="-70" r="14" ${o(C.blue, 3)}/><rect x="40" y="-90" width="26" height="26" ${o(C.green, 3)}/>`,
  oddremote: (o, ln, C) => `<rect x="-120" y="-90" width="180" height="120" rx="12" ${o(C.dark)}/><rect x="-108" y="-78" width="156" height="96" rx="4" ${o(C.sky, 3)}/>${T(-30, -14, 50, C.dark, "?")}<path d="M-70 30 L-80 60 L20 60 L10 30" ${o(C.grey, 3)}/><g transform="translate(90 30) rotate(20)"><rect x="-20" y="-60" width="40" height="120" rx="12" ${o(C.grey)}/><circle cy="-36" r="8" ${o(C.red, 2)}/>${[-10, 10, 30].map((y) => `<circle cx="-8" cy="${y}" r="5" fill="${C.dark}"/><circle cx="8" cy="${y}" r="5" fill="${C.dark}"/>`).join("")}</g>`,
  oddscope: (o, ln, C) => `<g transform="rotate(-30)"><rect x="-90" y="-16" width="140" height="32" rx="6" ${o(C.blue)}/><rect x="50" y="-22" width="30" height="44" rx="4" ${o(C.blue)}/></g><path d="M-20 20 L-60 100 M-20 20 L20 100 M-20 20 L-20 100" ${ln(5, C.grey)}/>${[[-110, -80], [-60, -110], [100, 40], [60, -10]].map(([x, y]) => `<path d="${star(x, y, 8)}" fill="${C.yellow}"/>`).join("")}${T(100, -70, 50, C.white, "?")}`,
  oddstump: (o, ln, C) => `<path d="M-80 70 L-70 -10 L70 -10 L80 70 Z" ${o(C.brown)}/><ellipse cy="-10" rx="70" ry="22" ${o(C.cream)}/>${[50, 36, 22, 10].map((r) => `<ellipse cy="-10" rx="${r}" ry="${r * .3}" fill="none" stroke="${C.brown}" stroke-width="2"/>`).join("")}<g transform="translate(60 -50) rotate(30)"><path d="M0 -60 L0 50" ${ln(8, C.brown)}/><path d="M0 -60 L34 -70 L34 -30 L0 -36 Z" ${o(C.grey)}/></g>${T(-90, -60, 44, C.white, "?")}`,
  oddnest: (o, ln, C) => `<path d="M-100 20 Q0 110 100 20 Z" ${o(C.brown)}/>${[-60, -20, 20, 60].map((x) => `<path d="M${x - 30} ${30 + Math.abs(x) / 4} Q${x} ${50} ${x + 30} ${30 + Math.abs(x) / 5}" ${ln(3, C.yellow)}/>`).join("")}<ellipse cy="20" rx="100" ry="16" ${o(C.brown)}/><g transform="translate(50 -50) rotate(30)"><path d="M0 -50 Q24 0 0 50 Q-24 0 0 -50 Z" ${o(C.sky)}/><path d="M0 -50 L0 60" ${ln(3)}/></g>${T(-40, -30, 50, C.white, "?")}`,
  oddpaws: (o, ln, C) => `${[[-80, 50, -20], [-20, -10, 10], [50, 40, -10], [90, -60, 20]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse cy="10" rx="18" ry="14" fill="${C.brown}"/>${[-16, -6, 6, 16].map((d) => `<ellipse cx="${d}" cy="${-12 - (Math.abs(d) < 10 ? 4 : 0)}" rx="6" ry="8" fill="${C.brown}"/>`).join("")}</g>`).join("")}${T(-60, -50, 50, C.white, "?")}`,
  oddchest: (o, ln, C) => `<rect x="-100" y="-10" width="200" height="90" rx="6" ${o(C.brown)}/><path d="M-100 -10 Q0 -90 100 -10 Z" ${o(C.brown)}/><path d="M-100 -10 L100 -10 M-60 -10 L-60 80 M60 -10 L60 80" ${ln(8, C.gold)}/><rect x="-16" y="-20" width="32" height="34" rx="4" ${o(C.gold)}/>${T(0, 60, 40, C.white, "?")}${[[-110, -60], [110, -50], [0, -100]].map(([x, y]) => `<path d="${star(x, y, 9)}" fill="${C.yellow}"/>`).join("")}`,
  /* ---------- batch 14: new history + odd one out (part 2) ---------- */
  reactor: (o, ln, C) => `<path d="M-120 90 L-110 -10 L-40 -10 L-40 90 Z" ${o(C.grey)}/><path d="M-30 90 Q-10 0 -24 -60 L40 -60 Q26 0 46 90 Z" ${o(C.cream)}/><path d="M-20 -70 q-10 -20 8 -30 q20 -10 10 -30" ${ln(8, C.grey)}/><g transform="translate(90 -10)"><circle r="34" ${o(C.yellow)}/>${[0, 120, 240].map((a) => `<path d="M0 0 L-14 -26 A30 30 0 0 1 14 -26 Z" transform="rotate(${a})" fill="${C.dark}"/>`).join("")}<circle r="7" ${o(C.yellow, 2)}/></g>${T(90, 70, 28, C.white, "19??")}`,
  alaskadeal: (o, ln, C) => `<path d="M-140 90 L-90 -30 L-60 10 L-20 -70 L30 20 L60 -10 L100 90 Z" ${o(C.white)}/><path d="M-90 -30 L-80 -6 L-100 -6 Z" fill="${C.sky}"/><g transform="translate(80 -40) rotate(12)"><path d="M-40 -24 L30 -24 L50 0 L30 24 L-40 24 Z" ${o(C.yellow)}/><circle cx="34" r="6" ${o(C.white, 2)}/>${T(-6, 10, 30, C.dark, "$?")}</g><path d="M86 -64 Q100 -90 120 -100" ${ln(3)}/>${T(-30, 80, 30, C.dark, "1867")}`,
  lindy: (o, ln, C) => oval("lnd", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><rect x="-140" y="50" width="280" height="70" fill="${C.blue}"/><path d="M-140 60 Q-100 50 -60 60 T20 60 T100 60 T180 60" ${ln(3, C.white)}/><g transform="translate(0 -10) rotate(-6)"><path d="M-70 0 L60 -6 L70 6 L-70 10 Z" ${o(C.grey)}/><path d="M-20 -6 L10 -50 L30 -50 L20 -6 Z M-20 6 L10 40 L30 40 L20 6 Z" ${o(C.grey, 3)}/><path d="M-70 0 L-84 -20 L-74 6 Z" ${o(C.grey, 3)}/><path d="M64 -16 L64 24" ${ln(4)}/></g>${T(-40, -70, 28, C.dark, "1927")}`),
  aviatrix: (o, ln, C) => `<g transform="translate(-40 10)"><path d="M-60 20 Q-60 -70 0 -70 Q60 -70 60 20 L40 40 L-40 40 Z" ${o(C.brown)}/><path d="M-60 20 L-70 70 L-40 60 M60 20 L70 70 L40 60" ${o(C.brown, 3)}/>${[-24, 24].map((x) => `<circle cx="${x}" cy="-20" r="20" ${o(C.sky)}/>`).join("")}<path d="M-4 -20 L4 -20 M-60 -24 L-44 -20 M60 -24 L44 -20" ${ln(6)}/></g><g transform="translate(90 -60) scale(.5)"><path d="M-70 0 L60 -6 L70 6 L-70 10 Z" ${o(C.red)}/><path d="M-20 -6 L10 -50 L30 -50 L20 -6 Z M-20 6 L10 40 L30 40 L20 6 Z" ${o(C.red, 3)}/></g>${T(90, 80, 40, C.white, "?")}`,
  firstspace: (o, ln, C) => `<g transform="translate(-50 10) rotate(30)"><path d="M0 -90 Q30 -50 26 40 L-26 40 Q-30 -50 0 -90 Z" ${o(C.white)}/><circle cy="-30" r="12" ${o(C.sky, 3)}/><path d="M-26 10 L-50 50 L-26 40 M26 10 L50 50 L26 40" ${o(C.red, 3)}/><path d="M-14 44 L0 80 L14 44" ${o(C.orange, 3)}/></g><g transform="translate(70 30)"><circle r="44" ${o(C.white)}/><circle r="32" ${o(C.dark, 3)}/>${T(0, 12, 34, C.white, "?")}</g>${[[60, -80], [110, -50], [-110, -80]].map(([x, y]) => `<path d="${star(x, y, 7)}" fill="${C.yellow}"/>`).join("")}`,
  abdicate: (o, ln, C) => `<path d="M-70 100 L-70 -50 Q-70 -100 0 -100 Q70 -100 70 -50 L70 100" ${o(C.red)}/><rect x="-80" y="20" width="160" height="30" ${o(C.gold)}/><path d="M-70 50 L-70 100 M70 50 L70 100" ${ln(10, C.gold)}/><g transform="translate(0 -10)"><path d="M-36 20 L-44 -14 L-20 4 L0 -26 L20 4 L44 -14 L36 20 Z" ${o(C.gold)}/></g>${T(0, -50, 36, C.white, "?")}`,
  beachwaves: (o, ln, C) => oval("bwv", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.sky}"/><path d="M-140 -10 Q-100 -30 -60 -10 T20 -10 T100 -10 T180 -10 L180 50 L-140 50 Z" fill="${C.blue}"/><path d="M-140 30 Q-100 10 -60 30 T20 30 T100 30 T180 30" ${ln(5, C.white)}/><rect x="-140" y="50" width="280" height="70" fill="${C.yellow}"/><g transform="translate(-60 80) rotate(-8)"><rect x="-40" y="-14" width="80" height="28" fill="${C.red}" stroke="${C.dark}" stroke-width="3"/><path d="M-40 0 L40 0" ${ln(4, C.white)}/></g>${T(40, -60, 36, C.white, "1967")}`),
  canberra: (o, ln, C) => `<path d="M-130 90 Q0 30 130 90 Z" ${o(C.green)}/><path d="M-80 70 L-60 40 L60 40 L80 70 Z" ${o(C.cream)}/><path d="M0 40 L-40 -60 M0 40 L40 -60 M-40 -60 L40 -60" ${ln(5, C.grey)}/><path d="M0 -60 L0 -110" ${ln(4)}/><path d="M0 -110 L30 -100 L0 -90 Z" ${o(C.blue, 2)}/><g transform="translate(90 -40)"><circle r="30" ${o(C.white)}/><path d="M0 0 L0 -20 M0 0 L14 8" ${ln(4)}/></g>${T(-90, -40, 40, C.white, "?")}`,
  oddsteth: (o, ln, C) => `<path d="M-60 -90 L-60 -20 Q-60 30 0 30 Q60 30 60 -20 L60 -90" fill="none" stroke="${C.dark}" stroke-width="10"/><path d="M-60 -90 L-60 -20 Q-60 30 0 30 Q60 30 60 -20 L60 -90" fill="none" stroke="${C.grey}" stroke-width="5"/><path d="M0 30 Q0 80 50 80" ${ln(8, C.dark)}/><circle cx="70" cy="80" r="24" ${o(C.grey)}/><circle cx="-60" cy="-94" r="8" ${o(C.dark, 2)}/><circle cx="60" cy="-94" r="8" ${o(C.dark, 2)}/>${T(-80, 80, 44, C.white, "?")}`,
  oddtank: (o, ln, C) => `<rect x="-110" y="-60" width="220" height="140" rx="6" fill="${C.sky}" fill-opacity=".4" stroke="${C.dark}" stroke-width="5"/><rect x="-106" y="40" width="212" height="36" fill="${C.brown}"/><path d="M-80 40 Q-70 -20 -40 40 M60 40 Q50 -40 90 40" ${o(C.green, 3)}/><ellipse cx="0" cy="40" rx="30" ry="12" ${o(C.grey)}/><rect x="-116" y="-70" width="232" height="14" rx="4" ${o(C.dark)}/>${T(0, 0, 50, C.white, "?")}`,
  oddmicroscope: (o, ln, C) => `<rect x="-70" y="80" width="120" height="20" rx="4" ${o(C.dark)}/><path d="M30 80 Q60 20 20 -30" fill="none" stroke="${C.dark}" stroke-width="14"/><g transform="rotate(-25)"><rect x="-14" y="-110" width="28" height="80" rx="4" ${o(C.grey)}/><rect x="-10" y="-30" width="20" height="20" ${o(C.grey, 3)}/></g><rect x="-50" y="30" width="80" height="10" ${o(C.dark, 3)}/>${T(90, -40, 50, C.white, "?")}`,
  oddgauge: (o, ln, C) => `<circle r="90" ${o(C.white)}/><circle r="76" fill="none" stroke="${C.grey}" stroke-width="3"/>${Array.from({ length: 11 }, (_, i) => `<path d="M0 -76 L0 -62" transform="rotate(${-135 + i * 27})" ${ln(4)}/>`).join("")}<path d="M0 0 L40 -40" ${ln(6, C.red)}/><circle r="10" ${o(C.dark, 2)}/>${T(0, 50, 40, C.dark, "?")}`,
  oddcan: (o, ln, C) => `<path d="M-80 -20 L40 -20 L30 80 L-70 80 Z" ${o(C.green)}/><path d="M40 0 L110 -60" ${ln(14)}/><path d="M40 0 L110 -60" ${ln(8, C.green)}/><path d="M100 -70 L120 -50" ${ln(16, C.grey)}/><path d="M-60 -20 Q-20 -80 20 -20" fill="none" stroke="${C.dark}" stroke-width="8"/>${[[120, -30], [130, -10], [112, 0]].map(([x, y]) => `<path d="M${x} ${y} l2 12" ${ln(4, C.sky)}/>`).join("")}${T(-20, 50, 40, C.white, "?")}`,
  oddskyline: (o, ln, C) => `<path d="M-130 90 L130 90" ${ln(5)}/>${[[-110, 60, 30], [-70, 120, 36], [-24, 80, 30], [16, 150, 26], [52, 100, 34], [96, 70, 30]].map(([x, h, w], i) => `<rect x="${x}" y="${90 - h}" width="${w}" height="${h}" ${o([C.blue, C.grey, C.purple, C.teal, C.blue, C.grey][i], 3)}/>${Array.from({ length: Math.floor(h / 24) }, (_, j) => `<rect x="${x + 6}" y="${96 - h + j * 24}" width="${w - 12}" height="8" fill="${C.yellow}" opacity=".8"/>`).join("")}`).join("")}${T(0, -80, 40, C.white, "?")}`,
  oddrowboat: (o, ln, C) => oval("orb", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.blue}"/>${[-60, -10, 40, 90].map((y) => `<path d="M-140 ${y} Q-100 ${y - 12} -60 ${y} T20 ${y} T100 ${y} T180 ${y}" ${ln(3, C.sky)}/>`).join("")}<path d="M-70 0 L70 0 Q50 40 -50 40 Z" fill="${C.brown}" stroke="${C.dark}" stroke-width="3"/><path d="M-90 -20 L90 50 M90 -20 L-90 50" ${ln(5, C.yellow)}/>${T(0, -60, 40, C.white, "?")}`),
  oddballoon: (o, ln, C) => `<path d="M0 -110 Q70 -110 70 -40 Q70 10 20 40 L-20 40 Q-70 10 -70 -40 Q-70 -110 0 -110 Z" ${o(C.red)}/><path d="M0 -110 Q-30 -40 -20 40 M0 -110 Q30 -40 20 40" ${ln(3, C.yellow)}/><path d="M-20 40 L-16 66 M20 40 L16 66" ${ln(3)}/><rect x="-20" y="66" width="40" height="30" ${o(C.brown)}/>${[[-100, 40], [100, 70]].map(([x, y]) => `<path d="M${x - 30} ${y} Q${x - 30} ${y - 20} ${x - 10} ${y - 20} Q${x} ${y - 34} ${x + 16} ${y - 20} Q${x + 34} ${y - 20} ${x + 30} ${y} Z" ${o(C.white, 3)}/>`).join("")}${T(0, -30, 44, C.white, "?")}`,
  oddroadmap: (o, ln, C) => `<path d="M-120 -80 L-40 -60 L40 -80 L120 -60 L120 80 L40 60 L-40 80 L-120 60 Z" ${o(C.cream)}/><path d="M-40 -60 L-40 80 M40 -80 L40 60" ${ln(2, C.grey)}/><path d="M-100 40 Q-60 -20 0 10 Q60 40 100 -40" fill="none" stroke="${C.red}" stroke-width="5" stroke-dasharray="10 6"/><path d="M-70 -30 Q-20 0 20 -40" ${ln(3, C.blue)}/>${T(0, 50, 40, C.dark, "?")}`,
  oddcompass: (o, ln, C) => `<circle r="90" ${o(C.gold)}/><circle r="76" ${o(C.cream, 3)}/><path d="M0 -66 L12 0 L0 66 L-12 0 Z" fill="${C.red}" stroke="${C.dark}" stroke-width="3"/><path d="M0 0 L0 66 L-12 0 Z" fill="${C.grey}"/><path d="M-66 0 L0 -10 L66 0 L0 10 Z" fill="${C.dark}" opacity=".5"/>${T(0, -50, 22, C.dark, "N")}${T(60, 80, 40, C.white, "?")}`,
  oddboots: (o, ln, C) => `${[-50, 50].map((x, i) => `<g transform="translate(${x} 0) scale(${i ? -1 : 1} 1)"><path d="M-20 -80 L20 -80 L24 30 L70 50 L70 80 L-24 80 Z" ${o(C.brown)}/><path d="M-24 70 L70 70" ${ln(8, C.dark)}/>${[-60, -40, -20, 0].map((y) => `<path d="M-14 ${y} L18 ${y + 6}" ${ln(3, C.yellow)}/>`).join("")}</g>`).join("")}${T(0, -90, 40, C.white, "?")}`,
  oddsuitcase: (o, ln, C) => `<rect x="-110" y="-50" width="220" height="140" rx="12" ${o(C.brown)}/><path d="M-40 -50 L-40 -80 L40 -80 L40 -50" fill="none" stroke="${C.dark}" stroke-width="10"/>${[[-70, -10, C.red, -10], [10, 0, C.yellow, 8], [60, 50, C.green, -6], [-40, 50, C.sky, 4]].map(([x, y, c, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-26" y="-18" width="52" height="36" rx="4" ${o(c, 3)}/>${T(0, 8, 22, C.dark, "?")}</g>`).join("")}`,
  oddpostcards: (o, ln, C) => `${[C.sky, C.yellow, C.pink].map((c, i) => `<g transform="translate(${-40 + i * 40} ${-20 + i * 20}) rotate(${i * 8 - 10})"><rect x="-70" y="-46" width="140" height="92" rx="4" ${o(C.white)}/><rect x="-62" y="-38" width="64" height="76" fill="${c}"/><rect x="34" y="-38" width="26" height="30" ${o(C.red, 2)}/>${[0, 14, 28].map((y) => `<path d="M10 ${y} L60 ${y}" ${ln(2, C.grey)}/>`).join("")}${T(-30, 10, 30, C.dark, "?")}</g>`).join("")}`,
  oddchessking: (o, ln, C) => `<path d="M-50 90 L50 90 L40 60 L-40 60 Z" ${o(C.cream)}/><path d="M-30 60 L-20 -30 L20 -30 L30 60 Z" ${o(C.cream)}/><ellipse cy="-30" rx="34" ry="10" ${o(C.cream)}/><path d="M-24 -40 Q0 -80 24 -40 Z" ${o(C.cream)}/><path d="M0 -60 L0 -100 M-14 -86 L14 -86" ${ln(8)}/><path d="M0 -60 L0 -100 M-14 -86 L14 -86" ${ln(4, C.cream)}/>${Array.from({ length: 4 }, (_, i) => `<rect x="${60 + (i % 2) * 30}" y="${40 + Math.floor(i / 2) * 30}" width="30" height="30" fill="${(i + Math.floor(i / 2)) % 2 ? C.dark : C.white}" stroke="${C.dark}" stroke-width="2"/>`).join("")}${T(-90, -30, 50, C.white, "?")}`,
  oddplane: (o, ln, C) => `<g transform="rotate(-10)"><path d="M-110 0 Q-110 -14 -80 -14 L90 -10 Q110 -6 110 4 Q110 14 90 14 L-80 14 Q-110 14 -110 0 Z" ${o(C.green)}/><path d="M-20 -10 L10 -90 L40 -90 L30 -10 Z M-20 14 L10 94 L40 94 L30 14 Z" ${o(C.green)}/><path d="M-110 0 L-130 -40 L-100 -10 Z" ${o(C.green, 3)}/><ellipse cx="40" cy="-14" rx="18" ry="10" ${o(C.sky, 3)}/><path d="M112 -30 L112 34" ${ln(5)}/></g><circle cx="20" cy="-50" r="16" ${o(C.white, 3)}/>${T(20, -43, 20, C.dark, "?")}`,
  oddscroll: (o, ln, C) => `<rect x="-80" y="-80" width="160" height="160" ${o(C.cream)}/><path d="M-90 -90 Q-100 -80 -90 -70 L90 -70 Q100 -80 90 -90 Z M-90 70 Q-100 80 -90 90 L90 90 Q100 80 90 70 Z" ${o(C.brown)}/>${[-40, -20, 0, 20].map((y) => `<path d="M-56 ${y} L56 ${y}" ${ln(2, C.grey)}/>`).join("")}<circle cx="40" cy="50" r="18" ${o(C.red)}/>${T(40, 58, 20, C.white, "?")}${T(-30, 60, 30, C.dark, "?")}`,
  oddhourglass: (o, ln, C) => `<rect x="-60" y="-100" width="120" height="16" rx="4" ${o(C.brown)}/><rect x="-60" y="84" width="120" height="16" rx="4" ${o(C.brown)}/><path d="M-44 -84 Q-44 -20 0 0 Q-44 20 -44 84 L44 84 Q44 20 0 0 Q44 -20 44 -84 Z" fill="${C.sky}" fill-opacity=".4" stroke="${C.dark}" stroke-width="4"/><path d="M-30 -60 L30 -60 Q20 -20 0 0 Q-20 -20 -30 -60 Z M-40 84 Q0 40 40 84 Z" fill="${C.yellow}"/><path d="M0 0 L0 60" ${ln(2, C.yellow)}/>${T(90, 10, 50, C.white, "?")}`,
  oddlogbook: (o, ln, C) => `<rect x="-100" y="-70" width="200" height="140" rx="6" ${o(C.brown)}/><rect x="-92" y="-62" width="184" height="124" fill="${C.cream}"/><path d="M0 -62 L0 62" ${ln(3)}/>${[-40, -20, 0, 20, 40].map((y) => `<path d="M-80 ${y} L-12 ${y} M12 ${y} L80 ${y}" ${ln(2, C.grey)}/>`).join("")}<g transform="translate(-46 -6)">${[0, 90].map((a) => `<path d="M0 -24 L5 0 L0 24 L-5 0 Z" transform="rotate(${a})" fill="${C.red}"/>`).join("")}</g>${T(46, 14, 50, C.dark, "?")}`,
  oddstool: (o, ln, C) => `${[-60, 0, 60].map((x) => `<path d="M${x * .5} -140 L${x - 40} 90 L${x + 40} 90 Z" fill="${C.yellow}" opacity=".12"/>`).join("")}<ellipse cy="0" rx="50" ry="14" ${o(C.brown)}/><path d="M-40 6 L-50 90 M40 6 L50 90 M0 14 L0 90 M-44 60 L44 60" ${ln(6, C.brown)}/>${T(0, -40, 50, C.white, "?")}`,
  oddmetronome: (o, ln, C) => `<path d="M-50 90 L-20 -90 L20 -90 L50 90 Z" ${o(C.brown)}/><path d="M-30 50 L30 50" ${ln(4, C.dark)}/>${Array.from({ length: 6 }, (_, i) => `<path d="M-6 ${-70 + i * 18} L6 ${-70 + i * 18}" ${ln(2, C.cream)}/>`).join("")}<path d="M0 50 L40 -80" ${ln(5, C.grey)}/><rect x="22" y="-46" width="16" height="12" transform="rotate(20 30 -40)" ${o(C.gold, 2)}/>${T(90, 30, 50, C.white, "?")}`,
  oddmicstand: (o, ln, C) => `<path d="M0 100 L0 -40 M-40 100 L40 100" ${ln(6, C.grey)}/><path d="M0 -40 L30 -70" ${ln(5, C.grey)}/><g transform="translate(40 -80) rotate(40)"><rect x="-14" y="-30" width="28" height="40" rx="14" ${o(C.grey)}/>${[-20, -10, 0].map((y) => `<path d="M-12 ${y} L12 ${y}" ${ln(2)}/>`).join("")}</g>${T(-60, 60, 50, C.white, "?")}`,
  oddbaton: (o, ln, C) => `<g transform="rotate(-30)"><path d="M-80 0 L90 0" ${ln(6, C.white)}/><ellipse cx="-90" rx="20" ry="10" ${o(C.brown)}/></g>${[[50, -80], [90, -40], [20, -110]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="${C.white}"/><path d="M${x + 8} ${y} L${x + 8} ${y - 26}" ${ln(3, C.white)}/>`).join("")}<path d="M-120 40 Q-80 0 -40 40" fill="none" stroke="${C.yellow}" stroke-width="4" stroke-dasharray="6 6"/>${T(60, 80, 50, C.white, "?")}`,
  oddheadphones: (o, ln, C) => `<path d="M-80 30 L-80 -10 Q-80 -90 0 -90 Q80 -90 80 -10 L80 30" fill="none" stroke="${C.dark}" stroke-width="16"/><path d="M-80 30 L-80 -10 Q-80 -90 0 -90 Q80 -90 80 -10 L80 30" fill="none" stroke="${C.grey}" stroke-width="9"/>${[-1, 1].map((f) => `<rect x="${f * 80 - 22}" y="0" width="44" height="70" rx="16" ${o(C.red)}/>`).join("")}${T(0, 40, 50, C.white, "?")}`,
  oddgrand: (o, ln, C) => `<path d="M-120 20 L-120 -10 Q-120 -40 -80 -40 L40 -40 Q70 -40 90 -20 Q120 0 120 20 Z" ${o(C.dark)}/><path d="M-110 -40 L60 -110" ${ln(6, C.dark)}/><path d="M-120 -40 L60 -110 L80 -40 Z" fill="${C.dark}" opacity=".85"/><rect x="-120" y="20" width="240" height="20" ${o(C.white)}/>${Array.from({ length: 11 }, (_, i) => `<path d="M${-110 + i * 22} 20 L${-110 + i * 22} 40" ${ln(2)}/>`).join("")}<path d="M-100 40 L-100 100 M100 40 L100 100" ${ln(8)}/>${T(0, 90, 44, C.white, "?")}`,
  oddwhistle: (o, ln, C) => `<path d="M-90 -20 L20 -20 Q70 -20 70 30 Q70 80 20 80 Q-30 80 -30 30 L-30 20 L-90 20 Z" ${o(C.grey)}/><circle cx="20" cy="30" r="14" ${o(C.dark, 2)}/><path d="M60 -10 Q100 -60 60 -100" fill="none" stroke="${C.red}" stroke-width="6"/>${[[-110, -60], [-100, -90], [-70, -70]].map(([x, y]) => `<path d="M${x} ${y} l-14 -8" ${ln(4, C.white)}/>`).join("")}${T(-60, -60, 40, C.white, "?")}`,
  oddscoreboard: (o, ln, C) => `<rect x="-120" y="-80" width="240" height="140" rx="8" ${o(C.dark)}/>${[-50, 50].map((x) => `<rect x="${x - 40}" y="-40" width="80" height="70" rx="4" fill="#111" stroke="${C.yellow}" stroke-width="3"/>${T(x, 14, 50, C.yellow, "?")}`).join("")}<path d="M-120 -56 L120 -56" ${ln(3, C.yellow)}/><path d="M-60 60 L-60 100 M60 60 L60 100" ${ln(10, C.grey)}/>`,
  oddpodium: (o, ln, C) => `<rect x="-40" y="-20" width="80" height="110" ${o(C.gold)}/><rect x="-120" y="20" width="80" height="70" ${o(C.grey)}/><rect x="40" y="40" width="80" height="50" ${o(C.brown)}/>${T(0, 50, 50, C.dark, "1")}${T(-80, 70, 40, C.dark, "2")}${T(80, 80, 36, C.dark, "3")}${T(0, -50, 50, C.white, "?")}`,
  oddautograph: (o, ln, C) => `<g transform="rotate(-8)"><rect x="-100" y="-60" width="200" height="120" rx="8" ${o(C.white)}/><path d="M-80 20 Q-60 -40 -40 10 Q-20 50 0 -10 Q20 -50 40 10 Q50 40 80 0" ${ln(5, C.blue)}/>${T(0, 50, 22, C.grey, "?")}</g><g transform="translate(90 -70) rotate(40)"><rect x="-6" y="-50" width="12" height="90" rx="4" ${o(C.dark)}/><path d="M-6 40 L0 56 L6 40 Z" ${o(C.grey, 2)}/></g>`,
  oddlanes: (o, ln, C) => oval("oln", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.grey}"/>${[-90, -45, 0, 45, 90].map((x) => `<path d="M${x} -120 L${x * 1.6} 120" ${ln(5, C.white)}/>`).join("")}${T(0, -50, 50, C.white, "?")}`),
  oddsplash: (o, ln, C) => `<path d="M-130 60 Q-90 40 -50 60 T30 60 T110 60 T190 60 L190 110 L-130 110 Z" ${o(C.blue)}/>${[[-40, -60, -20], [0, -90, 0], [40, -60, 20], [-70, -20, -40], [70, -20, 40]].map(([x, y, r]) => `<path d="M0 60 Q${x * .4} ${y + 40} ${x} ${y}" ${ln(6, C.sky)}/><circle cx="${x}" cy="${y}" r="8" ${o(C.sky, 3)}/>`).join("")}${T(100, -40, 50, C.white, "?")}`,
  oddoldbook: (o, ln, C) => `<path d="M-110 70 L0 90 L110 70 L110 -50 L0 -30 L-110 -50 Z" ${o(C.cream)}/><path d="M0 -30 L0 90" ${ln(4)}/><path d="M-110 70 L-110 84 L0 104 L110 84 L110 70" fill="none" stroke="${C.brown}" stroke-width="8"/>${T(-56, 30, 50, C.dark, "?")}<g transform="translate(60 0)"><rect x="-10" y="-20" width="20" height="50" ${o(C.white, 3)}/><path d="M0 -24 Q-8 -40 0 -50 Q8 -40 0 -24 Z" ${o(C.yellow, 2)}/></g>`,
  oddpopcorn: (o, ln, C) => `<path d="M-50 -30 L50 -30 L36 100 L-36 100 Z" ${o(C.white)}/>${[-30, -10, 10, 30].map((x, i) => i % 2 ? "" : `<path d="M${x - 10} -30 L${x * 1.0 - 6} 100 L${x + 6} 100 L${x + 10} -30 Z" fill="${C.red}"/>`).join("")}${[[-40, -40], [-14, -54], [12, -44], [36, -50], [0, -70], [-26, -70], [24, -72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" ${o(C.cream, 3)}/>`).join("")}<path d="M-50 -30 L50 -30 L36 100 L-36 100 Z" fill="none" stroke="${C.dark}" stroke-width="4"/>${T(90, 20, 50, C.white, "?")}`,
  oddstarfield: (o, ln, C) => oval("osf", ln, `<rect x="-140" y="-120" width="280" height="240" fill="#141b3a"/>${Array.from({ length: 16 }, (_, i) => `<circle cx="${((i * 73) % 260) - 130}" cy="${((i * 47) % 220) - 110}" r="${1.5 + (i % 3)}" fill="${C.white}"/>`).join("")}<circle cx="60" cy="40" r="40" fill="${C.orange}" stroke="${C.dark}" stroke-width="3"/><path d="M10 50 Q60 20 110 30" fill="none" stroke="${C.yellow}" stroke-width="4"/>${T(-50, -10, 60, C.white, "?")}`),
  oddpow: (o, ln, C) => `<path d="${star(0, 0, 110, 12, .62)}" ${o(C.yellow)}/><path d="${star(0, 0, 80, 12, .7)}" fill="${C.red}"/>${T(0, 20, 60, C.white, "?")}`,
  oddcastle: (o, ln, C) => `<rect x="-80" y="-20" width="160" height="110" ${o(C.sky)}/>${[-100, 80].map((x) => `<rect x="${x}" y="-60" width="20" height="150" ${o(C.sky)}/><path d="M${x - 6} -60 L${x + 10} -100 L${x + 26} -60 Z" ${o(C.blue)}/>`).join("")}<rect x="-20" y="-80" width="40" height="60" ${o(C.sky)}/><path d="M-26 -80 L0 -130 L26 -80 Z" ${o(C.blue)}/><path d="M-20 90 L-20 40 Q0 20 20 40 L20 90" ${o(C.dark, 3)}/>${T(-40, 20, 30, C.white, "?")}${T(40, 20, 30, C.white, "?")}`,
  oddclock: (o, ln, C) => `<circle r="90" ${o(C.white)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 -80 L0 -${i % 3 ? 72 : 64}" transform="rotate(${i * 30})" ${ln(i % 3 ? 3 : 6)}/>`).join("")}<path d="M0 0 L0 -50 M0 0 L36 20" ${ln(6)}/><circle r="8" fill="${C.red}"/>${T(0, 60, 30, C.dark, "?")}`,
  oddgeoset: (o, ln, C) => `<g transform="rotate(-10)"><rect x="-120" y="40" width="240" height="30" ${o(C.yellow)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M${-110 + i * 20} 40 L${-110 + i * 20} ${i % 2 ? 52 : 58}" ${ln(2)}/>`).join("")}</g><path d="M-80 10 A80 80 0 0 1 80 10 Z" fill="${C.sky}" fill-opacity=".5" stroke="${C.dark}" stroke-width="4"/><path d="M0 10 L0 -20" ${ln(2)}/><path d="M-50 10 L-50 -10 M50 10 L50 -10" ${ln(2)}/>${T(0, -30, 44, C.white, "?")}`,
  oddplacemat: (o, ln, C) => `<rect x="-120" y="-70" width="240" height="150" rx="10" ${o(C.red)}/>${Array.from({ length: 5 }, (_, i) => `<path d="M-120 ${-50 + i * 30} L120 ${-50 + i * 30}" ${ln(2, C.white)}/>`).join("")}<path d="M-30 -40 L30 -40 L40 40 L-40 40 Z" transform="rotate(10)" ${o(C.white)}/>${T(0, 20, 60, C.dark, "?")}`,
  oddpaintcans: (o, ln, C) => `${[[-70, -10], [30, -30], [-20, 60], [80, 50]].map(([x, y]) => `<g transform="translate(${x} ${y})"><rect x="-34" y="-30" width="68" height="60" rx="4" ${o(C.grey)}/><ellipse cy="-30" rx="34" ry="8" ${o(C.grey, 3)}/><path d="M-30 -28 Q0 -70 30 -28" fill="none" stroke="${C.dark}" stroke-width="3"/>${T(0, 16, 30, C.dark, "?")}</g>`).join("")}<g transform="translate(-110 70) rotate(-40)"><rect x="-5" y="-50" width="10" height="70" ${o(C.brown, 2)}/></g>`,
  oddboard2: (o, ln, C) => `<rect x="-120" y="-80" width="240" height="160" rx="8" ${o(C.dark)}/>${T(0, -48, 22, C.yellow, "DEPARTURES")}${[-20, 14, 48].map((y) => `<rect x="-104" y="${y - 14}" width="208" height="26" fill="#111"/>${[-90, -70, -50, -30].map((x) => `<rect x="${x}" y="${y - 11}" width="16" height="20" fill="${C.grey}"/>`).join("")}${T(60, y + 8, 22, C.yellow, "?")}`).join("")}`,
  /* ---------- batch 15: Sound Check decades (song pictures, no era clues) ---------- */
  houndog: (o, ln, C) => `<g transform="translate(-10 10)"><ellipse cx="0" cy="30" rx="70" ry="34" ${o(C.brown)}/><circle cx="70" cy="-20" r="32" ${o(C.brown)}/><path d="M56 -40 Q40 0 54 20 M86 -44 Q104 -4 92 16" ${o(C.dark, 3)}/><circle cx="62" cy="-24" r="5" fill="${C.dark}"/><circle cx="82" cy="-24" r="5" fill="${C.dark}"/><ellipse cx="74" cy="-6" rx="9" ry="6" fill="${C.dark}"/><path d="M-50 60 L-50 90 M-20 60 L-20 90 M20 60 L20 90 M50 60 L50 90" ${ln(10, C.brown)}/><path d="M-70 20 Q-100 0 -96 -30" ${ln(8, C.brown)}/></g>${[[-90, -70], [-50, -90]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="${C.white}"/><path d="M${x + 8} ${y} L${x + 8} ${y - 26}" ${ln(3, C.white)}/>`).join("")}`,
  goguitar: (o, ln, C) => `<g transform="rotate(-30)"><path d="M-40 40 Q-80 40 -74 6 Q-84 -30 -40 -36 Q-20 -20 0 -26 L0 26 Q-20 20 -40 40 Z" ${o(C.red)}/><rect x="0" y="-7" width="110" height="14" ${o(C.brown)}/><rect x="108" y="-12" width="24" height="24" rx="4" ${o(C.dark)}/><circle cx="-40" cy="4" r="10" ${o(C.dark, 2)}/></g>${[-20, 0, 20].map((y) => `<path d="M-130 ${y + 40} L-90 ${y + 40}" ${ln(5, C.yellow)}/>`).join("")}`,
  heybubble: (o, ln, C) => `<path d="M-120 -80 L100 -80 Q120 -80 120 -60 L120 10 Q120 30 100 30 L-10 30 L-60 80 L-50 30 L-100 30 Q-120 30 -120 10 L-120 -60 Q-120 -80 -100 -80 Z" ${o(C.white)}/>${T(0, -10, 54, C.dark, "Hey…")}${[[90, 80], [50, 100]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="${C.white}"/><path d="M${x + 8} ${y} L${x + 8} ${y - 26}" ${ln(3, C.white)}/>`).join("")}`,
  emptycup: (o, ln, C) => `<path d="M-60 -60 L60 -60 L44 90 L-44 90 Z" fill="${C.sky}" fill-opacity=".3" stroke="${C.dark}" stroke-width="5"/><path d="M-44 80 L44 80" ${ln(3, C.sky)}/><path d="M20 -100 L0 -60" ${ln(8, C.red)}/>${T(0, 30, 50, C.white, "?")}<path d="M80 -40 L120 0 M120 -40 L80 0" ${ln(8, C.red)}/>`,
  troubledbridge: (o, ln, C) => oval("tbr", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.grey}"/><path d="M-110 -70 q20 -20 40 0 q20 -20 40 0 M40 -90 q20 -20 40 0 q20 -20 40 0" ${ln(6, C.dark)}/><rect x="-140" y="30" width="280" height="90" fill="${C.blue}"/>${[50, 80].map((y) => `<path d="M-140 ${y} Q-110 ${y - 20} -80 ${y} T-20 ${y} T40 ${y} T100 ${y} T160 ${y}" ${ln(5, C.white)}/>`).join("")}<path d="M-140 0 L140 0 L140 14 L-140 14 Z" fill="${C.brown}" stroke="${C.dark}" stroke-width="3"/><path d="M-100 14 Q-60 70 -20 14 M20 14 Q60 70 100 14" fill="none" stroke="${C.brown}" stroke-width="10"/><path d="M-130 -20 L-30 40 M30 -60 L-10 40" ${ln(4, C.sky)}/>`),
  thunderopera: (o, ln, C) => `<path d="M-20 -110 L-60 -10 L-20 -10 L-50 90 L40 -30 L0 -30 L30 -110 Z" ${o(C.yellow)}/>${[[70, -60], [100, -20], [80, 30]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="8" fill="${C.white}"/><path d="M${x + 10} ${y} L${x + 10} ${y - 30}" ${ln(3, C.white)}/>`).join("")}<g transform="translate(-90 40)"><rect x="-14" y="-40" width="28" height="44" rx="14" ${o(C.grey)}/><path d="M0 4 L0 50" ${ln(5)}/></g>`,
  dancecrown: (o, ln, C) => `<path d="M-60 -40 L-70 -100 L-35 -70 L0 -110 L35 -70 L70 -100 L60 -40 Z" ${o(C.gold)}/>${[[-70, -100], [0, -110], [70, -100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" ${o(C.red, 2)}/>`).join("")}${Array.from({ length: 6 }, (_, i) => `<rect x="${-120 + i * 40}" y="40" width="40" height="40" fill="${[C.pink, C.yellow, C.sky, C.purple, C.green, C.orange][i]}" stroke="${C.dark}" stroke-width="3"/>`).join("")}<g transform="translate(-20 20) rotate(-10)"><path d="M-30 0 L20 0 L30 20 L-30 20 Z" ${o(C.red)}/><path d="M24 20 L28 40" ${ln(5)}/></g>`,
  pulseline: (o, ln, C) => `<rect x="-120" y="-70" width="240" height="140" rx="12" ${o(C.dark)}/><path d="M-110 0 L-50 0 L-36 -20 L-22 0 L-10 0 L4 -50 L20 50 L34 0 L50 0 L60 -12 L70 0 L110 0" ${ln(5, C.green)}/><path d="M70 50 Q60 36 70 28 Q80 36 70 50 Z M84 40 L90 40" fill="${C.red}"/>${T(-80, 50, 20, C.green, "♥")}`,
  hotroad: (o, ln, C) => oval("htr", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.orange}"/><rect x="-140" y="-20" width="280" height="140" fill="${C.brown}"/><path d="M-20 -20 L20 -20 L110 120 L-110 120 Z" fill="${C.grey}" stroke="${C.dark}" stroke-width="3"/><path d="M0 -10 L0 10 M0 30 L0 60 M0 80 L0 120" ${ln(5, C.yellow)}/>${[-60, -20, 20, 60].map((x) => `<path d="M${x - 16} -20 Q${x - 20} -60 ${x} -90 Q${x + 4} -60 ${x + 16} -20 Z" fill="${C.red}" stroke="${C.dark}" stroke-width="3"/><path d="M${x - 6} -20 Q${x - 8} -40 ${x} -56 Q${x + 4} -40 ${x + 6} -20 Z" fill="${C.yellow}"/>`).join("")}`),
  lighttiles: (o, ln, C) => `${Array.from({ length: 9 }, (_, i) => { const x = -90 + (i % 3) * 60, y = -60 + Math.floor(i / 3) * 60, lit = [1, 3, 5, 7].includes(i) ? false : i === 4; return `<rect x="${x - 28}" y="${y - 28}" width="56" height="56" fill="${lit ? C.yellow : C.grey}" stroke="${C.dark}" stroke-width="3"/>`; }).join("")}<g transform="translate(0 0)"><path d="M-30 10 L20 10 L30 24 L-30 24 Z" ${o(C.dark)}/><path d="M-30 10 L-26 -20 L0 -20 L4 10" ${o(C.white, 3)}/></g>${[0, 90, 180, 270].map((a) => `<path d="M0 -36 L0 -50" transform="rotate(${a + 45})" ${ln(4, C.yellow)}/>`).join("")}`,
  downunder: (o, ln, C) => `<circle r="80" ${o(C.blue)}/><path d="M10 20 Q40 6 64 20 Q74 46 50 60 Q30 66 16 50 Q0 40 10 20 Z" ${o(C.green, 3)}/><path d="M-40 -60 Q-10 -70 10 -50 Q0 -30 -30 -30 Z" ${o(C.green, 3)}/><path d="M110 -80 L110 60" ${ln(8, C.yellow)}/><path d="M94 40 L110 70 L126 40" ${ln(8, C.yellow)}/>${[[-100, 80], [-70, 100]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="${C.white}"/><path d="M${x + 8} ${y} L${x + 8} ${y - 26}" ${ln(3, C.white)}/>`).join("")}`,
  candles: (o, ln, C) => `${[[-70, 50], [0, 80], [70, 60]].map(([x, h]) => `<rect x="${x - 16}" y="${90 - h}" width="32" height="${h}" ${o(C.cream)}/><path d="M${x} ${90 - h} L${x} ${80 - h}" ${ln(3)}/><path d="M${x} ${44 - h + 30} Q${x - 12} ${60 - h} ${x} ${40 - h} Q${x + 12} ${60 - h} ${x} ${74 - h} Z" ${o(C.yellow, 3)}/>`).join("")}<path d="M-120 90 L120 90" ${ln(6, C.brown)}/>${T(0, -80, 40, C.white, "?")}`,
  bedfire: (o, ln, C) => `<rect x="-110" y="0" width="220" height="50" ${o(C.white)}/><rect x="-110" y="20" width="220" height="30" ${o(C.blue)}/><rect x="-120" y="-60" width="20" height="150" ${o(C.brown)}/><rect x="100" y="-20" width="20" height="110" ${o(C.brown)}/><ellipse cx="-70" cy="-8" rx="26" ry="12" ${o(C.white)}/>${[-20, 20, 60].map((x) => `<path d="M${x - 16} 0 Q${x - 20} -40 ${x} -70 Q${x + 4} -40 ${x + 16} 0 Z" fill="${C.red}" stroke="${C.dark}" stroke-width="3"/><path d="M${x - 6} 0 Q${x - 8} -20 ${x} -36 Q${x + 4} -20 ${x + 6} 0 Z" fill="${C.yellow}"/>`).join("")}`,
  lockers: (o, ln, C) => `${[-90, -30, 30, 90].map((x, i) => `<rect x="${x - 28}" y="-100" width="56" height="190" ${o(C.teal)}/>${[-86, -78, -70].map((y) => `<path d="M${x - 16} ${y} L${x + 16} ${y}" ${ln(3)}/>`).join("")}<rect x="${x + 14}" y="-10" width="6" height="20" fill="${C.dark}"/>`).join("")}${T(-30, 40, 40, C.white, "?")}<g transform="translate(90 60)"><circle r="20" ${o(C.yellow)}/><path d="M0 -20 L0 -34" ${ln(4)}/></g>`,
  wannabubble: (o, ln, C) => `<path d="M-120 -80 L100 -80 Q120 -80 120 -60 L120 10 Q120 30 100 30 L40 30 L60 80 L10 30 L-100 30 Q-120 30 -120 10 L-120 -60 Q-120 -80 -100 -80 Z" ${o(C.white)}/>${T(0, -32, 30, C.dark, "I wanna…")}${T(0, 10, 30, C.dark, "?")}${[[-80, 80], [-40, 100]].map(([x, y]) => `<path d="${star(x, y, 10)}" fill="${C.yellow}"/>`).join("")}`,
  onemore: (o, ln, C) => `<path d="M-40 -60 A70 70 0 1 0 50 -50" fill="none" stroke="${C.dark}" stroke-width="16"/><path d="M-40 -60 A70 70 0 1 0 50 -50" fill="none" stroke="${C.pink}" stroke-width="9"/><path d="M30 -80 L60 -50 L20 -34" ${ln(9, C.pink)}/>${T(0, 20, 54, C.white, "+1")}`,
  shakephoto: (o, ln, C) => `<g transform="rotate(-12)"><rect x="-70" y="-80" width="140" height="160" rx="4" ${o(C.white)}/><rect x="-56" y="-66" width="112" height="104" fill="${C.grey}"/>${T(0, 0, 50, C.white, "?")}</g>${[-1, 1].map((f) => `<path d="M${f * 100} -40 Q${f * 120} 0 ${f * 100} 40 M${f * 116} -30 Q${f * 132} 0 ${f * 116} 30" ${ln(5, C.yellow)}/>`).join("")}`,
  ringbox: (o, ln, C) => `<path d="M-70 0 L70 0 L70 80 L-70 80 Z" ${o(C.red)}/><path d="M-70 0 L-60 -60 L60 -60 L70 0" ${o(C.red)}/><path d="M-60 6 L60 6 L60 40 L-60 40 Z" fill="${C.dark}"/><ellipse cy="20" rx="30" ry="30" fill="none" stroke="${C.dark}" stroke-width="12"/><ellipse cy="20" rx="30" ry="30" fill="none" stroke="${C.gold}" stroke-width="7"/><path d="M-14 -20 L0 -40 L14 -20 L0 -6 Z" ${o(C.white, 3)}/>`,
  backtoback: (o, ln, C) => `${[-1, 1].map((f) => `<g transform="translate(${f * 36} 0) scale(${f} 1)"><circle cx="0" cy="-60" r="26" fill="${f < 0 ? C.blue : C.orange}" stroke="${C.dark}" stroke-width="4"/><path d="M-30 100 L-30 -10 Q-30 -30 0 -30 Q20 -30 26 -10 L30 100 Z" fill="${f < 0 ? C.blue : C.orange}" stroke="${C.dark}" stroke-width="4"/></g>`).join("")}<path d="M0 -110 L0 100" fill="none" stroke="${C.white}" stroke-width="3" stroke-dasharray="8 8"/>`,
  deeproll: (o, ln, C) => oval("drl", ln, `<rect x="-140" y="-120" width="280" height="240" fill="${C.blue}"/><rect x="-140" y="40" width="280" height="80" fill="#1d2f6b"/><path d="M-140 0 Q-100 -90 -20 -60 Q40 -40 20 0 Q0 30 -30 10 Q-50 -10 -20 -20" fill="none" stroke="${C.white}" stroke-width="10" stroke-linecap="round"/><path d="M-140 30 Q-60 0 20 20 T180 0" ${ln(5, C.sky)}/>${[[60, 80], [90, 60], [110, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="${C.white}" stroke-width="2"/>`).join("")}`),
  happysun: (o, ln, C) => `${Array.from({ length: 12 }, (_, i) => `<path d="M0 -76 L0 -104" transform="rotate(${i * 30})" ${ln(8, C.yellow)}/>`).join("")}<circle r="64" ${o(C.yellow)}/><circle cx="-22" cy="-16" r="7" fill="${C.dark}"/><circle cx="22" cy="-16" r="7" fill="${C.dark}"/><path d="M-34 14 Q0 50 34 14" ${ln(7)}/>`,
  shapesyou: (o, ln, C) => `<path d="M-60 -10 Q-100 -50 -80 -80 Q-60 -100 -40 -76 Q-20 -100 0 -80 Q20 -50 -40 -10 Z" ${o(C.red)}/><path d="M30 -100 L90 0 L-30 0 Z" ${o(C.yellow)} transform="translate(30 0)"/><circle cx="-50" cy="60" r="36" ${o(C.blue)}/><rect x="30" y="24" width="70" height="70" ${o(C.green)}/>${T(0, 20, 40, C.white, "?")}`,
  headlights: (o, ln, C) => oval("hdl", ln, `<rect x="-140" y="-120" width="280" height="240" fill="#141b3a"/><path d="M-90 40 L-140 120 L-20 120 Z M90 40 L140 120 L20 120 Z" fill="${C.yellow}" opacity=".35"/><rect x="-110" y="0" width="220" height="60" rx="16" fill="${C.red}" stroke="${C.dark}" stroke-width="4"/><path d="M-80 0 L-60 -40 L60 -40 L80 0" fill="${C.red}" stroke="${C.dark}" stroke-width="4"/><path d="M-60 -6 L-46 -34 L46 -34 L60 -6 Z" fill="${C.sky}"/>${[-80, 80].map((x) => `<circle cx="${x}" cy="30" r="16" fill="${C.white}" stroke="${C.dark}" stroke-width="3"/>`).join("")}${[-80, 80].map((x) => Array.from({ length: 6 }, (_, i) => `<path d="M${x} 30 L${x + 40 * Math.cos(i)} ${30 + 40 * Math.sin(i)}" ${ln(2, C.yellow)}/>`).join("")).join("")}`),
  licence: (o, ln, C) => `<g transform="rotate(-6)"><rect x="-120" y="-70" width="240" height="140" rx="12" ${o(C.white)}/><rect x="-120" y="-70" width="240" height="30" rx="12" ${o(C.green)}/><rect x="-104" y="-28" width="70" height="84" rx="4" ${o(C.grey, 3)}/>${T(-69, 26, 44, C.white, "?")}${[-14, 6, 26, 46].map((y) => `<path d="M-20 ${y} L100 ${y}" ${ln(3, C.grey)}/>`).join("")}</g>`,
  myway: (o, ln, C) => `<path d="M0 100 L0 -100" ${ln(12, C.brown)}/><path d="M0 -90 L110 -90 L130 -70 L110 -50 L0 -50 Z" ${o(C.red)}/>${T(60, -62, 26, C.white, "MY WAY")}<path d="M0 -30 L-110 -30 L-130 -10 L-110 10 L0 10 Z" ${o(C.grey)}/>${T(-60, -2, 22, C.white, "?")}<path d="M-140 100 Q0 70 140 100" ${ln(5, C.green)}/>`,
  foreverheart: (o, ln, C) => `<path d="M0 90 Q-110 10 -100 -50 Q-90 -100 -40 -94 Q-10 -90 0 -60 Q10 -90 40 -94 Q90 -100 100 -50 Q110 10 0 90 Z" ${o(C.red)}/><path d="M-40 -10 Q-60 -40 -40 -40 Q-20 -40 0 -10 Q20 20 40 20 Q60 20 40 -10 Q20 -40 0 -10 Q-20 20 -40 20 Q-60 20 -40 -10" fill="none" stroke="${C.white}" stroke-width="7"/>`,
  headnotes: (o, ln, C) => `<path d="M-40 100 L-40 60 Q-90 40 -90 -20 Q-90 -100 0 -100 Q80 -100 80 -30 L100 0 L80 10 L80 50 Q80 70 40 70 L30 100 Z" ${o(C.pink)}/>${[[-40, -40], [0, -60], [30, -20], [-20, 10]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="8" fill="${C.dark}"/><path d="M${x + 9} ${y} L${x + 9} ${y - 28}" ${ln(3)}/>`).join("")}<path d="M-30 -20 Q0 -50 20 -30 Q40 0 0 20" fill="none" stroke="${C.dark}" stroke-width="2" stroke-dasharray="4 6"/>`,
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
  // batch 2: history, science, geography
  "In which year did women in New Zealand win the vote, a world first for a self-governing country?": "ballot",
  "Who wrote 'The Communist Manifesto' with Friedrich Engels?": "manifesto",
  "Which city was buried by the eruption of Mount Vesuvius in 79 AD?": "vesuvius",
  "Which treaty formally ended World War I?": "treaty",
  "Who was the US President during the Cuban Missile Crisis?": "hotline",
  "The Hundred Years' War was fought between England and which country?": "longbow",
  "In which year did the Black Death reach Europe?": "plague",
  "Which planet is known as the Red Planet?": "telescope",
  "What gas do plants absorb from the air?": "plantair",
  "How many bones are in an adult human body?": "xray",
  "What is the largest planet in our solar system?": "rocket2",
  "What is H2O better known as?": "molecule",
  "Which organ pumps blood around the body?": "stethoscope",
  "At what temperature does water boil at sea level?": "kettle",
  "What is the closest star to Earth?": "earthstar",
  "Which element has the atomic number 1?": "ptable",
  "What is the powerhouse of the cell?": "cell",
  "What is the speed of light, roughly?": "torch",
  "What is the most abundant gas in Earth's atmosphere?": "atmosphere",
  "Which blood cells fight infection?": "germs",
  "What is the chemical symbol for iron?": "anvil",
  "Which part of a plant carries out most photosynthesis?": "wholeplant",
  "How many hearts does an octopus have?": "octoheart",
  "What is the study of earthquakes called?": "seismo",
  "Which vitamin does your skin make in sunlight?": "sunpills",
  "What is the hottest planet in our solar system?": "hotplanet",
  "What does DNA stand for?": "helix",
  "Which particle in an atom has no electric charge?": "atom2",
  "What is the SI unit of electrical resistance?": "circuit",
  "Which is the only mammal capable of true flight?": "nighttree",
  "What is absolute zero on the Celsius scale, to the nearest degree?": "frozen",
  "What is the capital of Australia?": "boomerang",
  "Which is the longest river in Africa?": "nile",
  "What is the capital of Canada?": "maple",
  "Which country has the largest population in the world?": "crowd",
  "Mount Everest sits on the border of Nepal and which other country?": "everest",
  "What is the largest desert in the world, counting cold deserts?": "desert",
  "Which Australian state is an island?": "isle",
  "What is the capital of Japan?": "torii",
  "Which is the smallest country in the world?": "magnify",
  "Which country is home to the city of Marrakesh?": "souk",
  "Which river flows through London?": "bridge",
  "Uluru is in which Australian territory or state?": "monolith",
  "What is the capital of New Zealand?": "kiwi",
  "Which continent has the most countries?": "flags",
  "Which country has the most natural lakes?": "canoe",
  "What is the capital of Brazil?": "toucan",
  "Through how many countries does the Danube flow?": "passport",
  "Which strait separates mainland Australia from Tasmania?": "ferry",
  "What is the capital of Turkey?": "tulip",
  "The Andes mountain range runs along which continent?": "range",
  "Which country has the longest coastline?": "coast",
  "What is the capital of Iceland?": "geyser",
  "Which US state is known as the Sunshine State?": "sunnies",
  "Which African country was formerly called Abyssinia?": "oldmap",
  // batch 3: sport, music
  "How many players are on a soccer team on the field?": "goalnet",
  "In tennis, what is a score of zero called?": "racket",
  "How often are the Summer Olympics held?": "olytorch",
  "Which country won the first Rugby World Cup in 1987?": "rugbycup",
  "What is the highest possible break in snooker (without a free ball)?": "snooker",
  "In which sport would you perform a slam dunk?": "sneaker",
  "Which horse race is known as 'the race that stops a nation'?": "rosette",
  "How many holes are played in a standard round of golf?": "golfflag",
  "What colour jersey does the leader of the Tour de France wear?": "bicycle",
  "How many points is a try worth in rugby union?": "tryline",
  "Which country hosted the 2000 Summer Olympics?": "stadium",
  "In darts, what is the highest score possible with three darts?": "dartboard",
  "Which tennis Grand Slam is played on clay?": "tennistrophy",
  "In AFL, how many points is a goal worth?": "aflposts",
  "What is the maximum number of clubs a golfer may carry in competition?": "golfbag",
  "Which sport uses the terms 'stone', 'sheet' and 'house'?": "puns",
  "How long is a marathon, to the nearest kilometre?": "finishline",
  "Which country has won the most FIFA men's World Cups?": "worldball",
  "In which sport is the Ashes contested?": "urn",
  "In baseball, how many strikes make an out?": "baseball",
  "How many players are on a netball team on court?": "netring",
  "What is the diameter of a basketball hoop, in inches?": "hoopmeasure",
  "Which city hosted the Summer Olympics in 1908, 1948 and 2012?": "medals3",
  "In a decathlon, how many events are there?": "athletics",
  "How many keys does a standard piano have?": "keys",
  "Which band was made up of John, Paul, George and Ringo?": "bandstage",
  "How many strings does a standard guitar have?": "headstock",
  "Which composer kept writing music after losing his hearing?": "eartrumpet",
  "Who is known as the 'King of Pop'?": "discocrown",
  "Who is known as 'the King of Rock and Roll'?": "jukecrown",
  "Which Australian band released the album 'Back in Black'?": "amp",
  "What does 'forte' mean in sheet music?": "dynamics",
  "Which instrument has pedals, a soundboard and 47 strings in its concert form?": "spotlight",
  "Which singer is nicknamed 'the Queen of Soul'?": "tiaramic",
  "How many musicians play in a quartet?": "strings2",
  "Which Austrian composer wrote 'The Magic Flute'?": "magicflute",
  "What was Freddie Mercury's band?": "lighters",
  "Which family of instruments does the oboe belong to?": "oboe",
  "Which Swedish group won Eurovision in 1974?": "discoball",
  "Which music festival took place on a dairy farm in New York State in 1969?": "farmfest",
  "What is the highest standard female singing voice?": "highnote",
  "Which country did reggae music come from?": "palmspeaker",
  "How many lines are in a musical staff?": "clef",
  "Which musician was born Stefani Germanotta?": "starname",
  "Which brass instrument uses a slide instead of valves?": "bell",
  "Which Australian singer had a 1988 hit with 'I Should Be So Lucky'?": "lucky",
  "What tempo marking means 'at a walking pace'?": "metronome",
  "Which instrument did Louis Armstrong famously play?": "jazzclub",
  "Which band released the album 'The Dark Side of the Moon'?": "moonvinyl",
  "Which rapper's real name is Marshall Mathers?": "boombox",
  "In music, how many semitones are in an octave?": "tuningfork",
  "Which music streaming service was founded in Sweden?": "phonemusic",
  "Which Russian composer wrote the music for 'Swan Lake'?": "ballet",
  "Which grunge band was fronted by Kurt Cobain?": "smashedguitar",
  "What is a 'cappella' singing?": "choir",
  // batch 4: film & TV, general knowledge (new)
  "Which film features a ship that hits an iceberg and a love story between Jack and Rose?": "reeliceberg",
  "Who directed 'Jaws' and 'E.T.'?": "director",
  "In which city does the sitcom 'Friends' take place?": "couch",
  "Which wizard school does Harry Potter attend?": "wizardhat",
  "Which film won the first Academy Award for Best Animated Feature?": "animtrophy",
  "Who played the Joker in 'The Dark Knight' (2008)?": "jestercard",
  "Which Australian film features a talking pig?": "pig",
  "Which TV series follows a chemistry teacher who turns to crime?": "chalkflask",
  "What is the name of the fictional African country in 'Black Panther'?": "crystal",
  "Which film is set mostly on the planet Pandora?": "floatmount",
  "Which long-running Australian soap is set on Ramsay Street?": "street",
  "Who directed 'Pulp Fiction'?": "pulp",
  "How many Academy Awards did 'The Lord of the Rings: The Return of the King' win?": "ringvolcano",
  "Which actor played Mad Max in the original 1979 film?": "wastelandcar",
  "What colour is the pill Neo takes in 'The Matrix'?": "coderain",
  "Which TV dragon-filled fantasy series was based on books by George R. R. Martin?": "dragon",
  "In 'The Wizard of Oz', what colour are Dorothy's slippers in the film?": "brickroad",
  "Who voiced Woody in 'Toy Story'?": "cowboyhat",
  "Which director made 'Inception' and 'Oppenheimer'?": "spintop",
  "In which decade was the first 'Star Wars' film released?": "ticketstars",
  "What was Disney's first full-length animated feature film?": "projector",
  "What is the name of the coffee shop in 'Friends'?": "mug",
  "Which actress has won the most Academy Awards for acting?": "starawards",
  "Which 1975 film was the first summer 'blockbuster'?": "popcorn",
  "Which Australian actor played Wolverine in the X-Men films?": "claws",
  "How many hours are there in a week?": "weekclock",
  "Which bird is a symbol of peace?": "peacesign",
  "How many sides does a pentagon have?": "compasstool",
  "What is the word for a word that means the opposite of another, like 'hot' and 'cold'?": "hotcold",
  "Which wedding anniversary is the 'silver' anniversary?": "cake",
  "Which wedding anniversary is the 'diamond' anniversary?": "toast",
  "How many players are needed for a game of bridge?": "cardfan",
  "Which Roman numeral stands for 100?": "column",
  "Which Roman numeral stands for 1,000?": "colosseum",
  "What is a group of lions called?": "lion",
  "What is a group of owls called?": "owl",
  "What does a philatelist collect?": "tweezers",
  "What does a numismatist collect?": "cabinet",
  "How many dots are there in total on a standard six-sided die?": "die",
  "On the traditional painter's colour wheel, which colour sits opposite red?": "colourwheel",
  "What is the fear of heights called?": "cliff",
  "What is the fear of enclosed spaces called?": "lift",
  "Which number is thought of as unlucky in many Western countries?": "blackcat",
  "Chess is generally believed to have begun in which country?": "knightglobe",
  "Which famous detective lived at 221B Baker Street?": "door221",
  "Who wrote 'Romeo and Juliet'?": "balcony",
  "Who wrote 'Pride and Prejudice'?": "bonnet",
  "Which author created the detective Hercule Poirot?": "moustache",
  "Who wrote the novel '1984'?": "eye",
  "Who painted the 'Mona Lisa'?": "easel",
  "Which Dutch artist painted 'The Starry Night'?": "swirlsky",
  "Which Spanish artist co-founded Cubism?": "cubes",
  "What is the currency of Japan?": "banknote",
  "How many zeros are there in one million?": "moneybag",
  "What is the square root of 144?": "sqrt",
  // batch 5: general knowledge, history (new)
  "What is 15% of 200?": "percent",
  "What is the only even prime number?": "primetiles",
  "What shape is a stop sign in Australia and the US?": "traffic",
  "How many letters are in the English alphabet?": "soup",
  "Which vowel is used most often in written English?": "typewriter",
  "What is hummus traditionally made from?": "hummus",
  "The mojito cocktail comes from which country?": "cocktail",
  "Sushi comes from which country's cuisine?": "sushi",
  "What is the main ingredient of miso paste?": "misosoup",
  "Which spice traditionally gives paella its golden colour?": "paella",
  "What is the national animal of Scotland?": "thistle",
  "In the classic UK and US Monopoly boards, what colour are the most expensive properties?": "boardgame",
  "In which country was the Rubik's Cube invented?": "puzzlecube",
  "Which company makes the PlayStation?": "gamepad",
  "What does 'CPU' stand for in computing?": "chip",
  "Which toy brick company comes from Denmark?": "bricks2",
  "Which word is an anagram of 'listen'?": "tiles",
  "What is a huge swirling flock of starlings called?": "murmur",
  "Who was the first President of the United States?": "tricorn",
  "Whose assassination in Sarajevo in 1914 sparked World War I?": "oldcar",
  "Who was the British Prime Minister for most of World War II?": "radio",
  "Which ancient people built the pyramids at Giza?": "pyramids",
  "Who was the first Roman emperor?": "laurelcrown",
  "In which city was US President John F. Kennedy assassinated in 1963?": "skylinepin",
  "Who was known as 'the Maid of Orl\u00e9ans'?": "fleur",
  "Who was Henry VIII's first wife?": "tudorrose",
  "How many wives did Henry VIII have?": "tudorcrown",
  "Who led the Soviet Union for most of World War II?": "redstar",
  "Which Mongol leader founded the largest connected land empire in history?": "yurt",
  "What was the name of the ship Charles Darwin sailed on?": "finches",
  "What was the name of Captain Cook's ship on his first voyage to Australia?": "tallship",
  "Who was the first woman to be Prime Minister of the United Kingdom?": "bigben",
  "Who was Australia's first female Prime Minister?": "flagpole",
  "In which year did the Berlin Wall go up?": "barbed",
  "Which civilisation built the city of Tenochtitlan?": "laketemple",
  "Who was the last active pharaoh of ancient Egypt?": "cobra",
  "Which founding document begins with the words 'We the People'?": "quillscroll",
  "Who gave the 'I Have a Dream' speech in 1963?": "podium",
  "Whose expedition made the first voyage around the world, finishing in 1522?": "circumnav",
  "Who was the first European to reach India by sea?": "caravel",
  "What did bushranger Ned Kelly famously wear at his last stand at Glenrowan?": "wanted",
  "The 1854 Eureka Stockade rebellion took place in which Victorian town?": "goldpan",
  "In which year did Japan attack Pearl Harbor?": "warplane",
  "On what date in 1944 did the D-Day landings take place?": "landingcraft",
  "Anzac Day marks the landing at Gallipoli on which date?": "poppy",
  "Which empire was ruled from Constantinople after the Western Roman Empire fell?": "mosaic",
  "Which French queen is famously, and probably falsely, quoted as saying 'Let them eat cake'?": "wig",
  "Which revolution began with the storming of the Bastille?": "fortress",
  "Who led the Bolsheviks to power in Russia in 1917?": "redflag",
  "Who was the last Tsar of Russia?": "egg",
  "Which Indian leader led the Salt March of 1930?": "saltmarch",
  "How many years did Nelson Mandela spend in prison?": "bars",
  "Which ancient city was said to have the Hanging Gardens, one of the Seven Wonders?": "gardens",
  "Which of the Seven Wonders of the Ancient World still stands today?": "hourglass",
  "Which queen of the Iceni led a revolt against the Romans in Britain?": "chariot",
  // batch 6: science, geography (new)
  "What is the chemical symbol for sodium?": "saltshake",
  "What is the chemical symbol for silver?": "silverware",
  "How many planets are in our solar system?": "orbits",
  "Which planet is famous for its bright, wide rings?": "scope2",
  "What is the largest organ of the human body?": "bodyoutline",
  "What is the smallest bone in the human body?": "tinybone",
  "What is the longest bone in the human body?": "bonetape",
  "At what temperature does water freeze on the Fahrenheit scale?": "icethermo",
  "Which force keeps the planets in orbit around the Sun?": "orbitarrows",
  "Who developed the theory of evolution by natural selection?": "lifetree",
  "Which scientist, famous for a story about a falling apple, described the law of gravity?": "appletree",
  "What do bees collect from flowers to make honey?": "beeflower",
  "What is the largest animal ever known to have lived?": "sizecompare",
  "What is the fastest land animal?": "speedlines",
  "How many legs does an insect have?": "bugcount",
  "What is a baby frog called?": "lilypad",
  "Which animal is known as 'the ship of the desert'?": "sandship",
  "What kind of animal is a Komodo dragon?": "tracks",
  "What is the largest bird in the world?": "nestegg",
  "What is the chemical formula for table salt?": "crystals",
  "What is the pH of pure water at 25\u00b0C?": "phstrip",
  "Which planet is closest in size to Earth?": "twoplanets",
  "What is the name of the galaxy we live in?": "spiral",
  "Roughly how long does sunlight take to reach Earth?": "sunclock",
  "What is the most common element in the universe?": "cosmosatom",
  "Which part of the eye controls how much light gets in?": "eyelight",
  "Which organs filter the blood and make urine?": "filter",
  "What is the hardest substance in the human body?": "toughtest",
  "How many chambers does the human heart have?": "heartbeat",
  "Which vitamin are oranges and lemons famous for?": "citrus",
  "What type of rock forms when lava or magma cools?": "lavaflow",
  "What is the centre of an atom called?": "atomzoom",
  "Who developed the first widely used polio vaccine, announced in 1955?": "vaccine",
  "Who created the first vaccine, against smallpox?": "cow",
  "Which metal is liquid at room temperature?": "metalblobs",
  "What are animals that eat only plants called?": "giraffe",
  "What is the largest moon of Saturn?": "ringmoons",
  "What is the largest species of fish?": "diver",
  "How many arms does a typical starfish have?": "rockpool",
  "Which blood vessels carry blood away from the heart?": "vessels",
  "What unit is frequency measured in?": "soundwave",
  "What is it called when water vapour turns back into liquid?": "coldglass",
  "Which egg-laying Australian mammal has a duck-like bill?": "burrow",
  "Which dinosaur's name means 'tyrant lizard king'?": "digsite",
  "What is the outermost layer of the Earth called?": "earthlayers",
  "What is the capital of France?": "baguette",
  "What is the capital of Italy?": "pasta",
  "What is the capital of Spain?": "flamenco",
  "What is the capital of Germany?": "pretzel",
  "What is the capital of Egypt?": "felucca",
  "What is the capital of Argentina?": "matecup",
  "What is the capital of South Korea?": "bibimbap",
  "What is the capital of Thailand?": "tuktuk",
  "What is the capital of Kenya?": "acacia",
  "What is the capital of Norway?": "fjord",
  // batch 7: geography, sport (new)
  "What is the capital of Vietnam?": "conehat",
  "What is the capital of Peru?": "llama",
  "What is the capital of Mongolia?": "horse",
  "What is the capital of Nigeria?": "zuma",
  "What is the capital of Morocco?": "tagine",
  "Which is the longest river in South America?": "amazon",
  "Which is the largest country in the world by area?": "bigglobe",
  "Which is the largest country in South America?": "mapruler",
  "Not counting Australia, which is the largest island in the world?": "greenland",
  "Which country is shaped like a boot?": "boot",
  "The Great Barrier Reef lies off the coast of which Australian state?": "reef",
  "What is the capital of Western Australia?": "beachsun",
  "What is the capital of the Northern Territory?": "croc",
  "Which Australian city is known as 'the City of Churches'?": "steeples",
  "Which mountain range runs down Australia's east coast?": "rangecoast",
  "What is the capital of Scotland?": "bagpipes",
  "What is the capital of Ireland?": "shamrock",
  "Which ocean lies between Africa and Australia?": "twoshores",
  "Which sea separates southern Europe from North Africa?": "medsail",
  "What is the largest lake in Africa?": "lakeboat",
  "Which African country has the most people?": "crowd2",
  "Which famous waterfall lies on the border of Zambia and Zimbabwe?": "vicfalls",
  "Which is the world's highest waterfall?": "tepui",
  "Which two countries share the longest international border in the world?": "border",
  "Mount Fuji is in which country?": "fuji",
  "In which country is the ancient city of Petra?": "petra",
  "Which city is nicknamed 'the Big Apple'?": "bigapple",
  "In which country is the Taj Mahal?": "tajdome",
  "Which desert covers much of Mongolia and northern China?": "bactrian",
  "Which is the driest non-polar desert in the world?": "atacama",
  "Which Canadian province is mainly French-speaking?": "bonjour",
  "How many states make up the United States?": "usapins",
  "Which is the largest US state by area?": "moose",
  "Which country is made up of more than 17,000 islands?": "islands",
  "The Panama Canal links the Atlantic with which ocean?": "canal",
  "Which imaginary line sits at 0 degrees latitude?": "equator",
  "Which tropic passes through Rockhampton in Queensland?": "bull",
  "How many players does a basketball team have on court?": "hoop",
  "How many players does a volleyball team have on court?": "volley",
  "In which country did cricket begin?": "oldcricket",
  "In golf, what is a score of one under par on a hole called?": "birdiecard",
  "In golf, what is a score of two under par on a hole called?": "eaglecard",
  "Which city hosted the 1956 Summer Olympics?": "torch56",
  "Which city hosted the 2008 Summer Olympics?": "fireworks",
  "Which country hosted the 2014 FIFA World Cup?": "wcball",
  "Which country won the 2022 FIFA World Cup?": "wctrophy",
  "Which tennis Grand Slam is played on grass in London?": "grasscourt",
  "In which city is the Australian Open tennis played?": "hotball",
  "How many players does a baseball team have on the field?": "diamond",
  "How many rings are on the Olympic flag?": "furled",
  "Which sport is played at Augusta National every April?": "greenjacket",
  "In which sport would you see a scrum?": "whistle",
  "Which Australian cricketer finished with a Test batting average of 99.94?": "scoreboard",
  "Which swimmer has won the most Olympic gold medals?": "goldstack",
  "Which Australian swimmer was nicknamed 'the Thorpedo'?": "torpedo",
  // batch 8: sport, music (new)
  "Cathy Freeman won Olympic gold at Sydney 2000 in which event?": "trackrun",
  "How long is an Olympic swimming pool?": "poollanes",
  "In tennis, what is a score of 40-all called?": "tennisscore",
  "Which country's rugby team performs the haka?": "haka",
  "In which sport do teams compete for the Stanley Cup?": "stanleycup",
  "What is the championship game of American football called?": "gridiron",
  "Which boxer called himself 'The Greatest'?": "gloves",
  "How many minutes does a standard soccer match last, not counting stoppage time?": "matchclock",
  "In snooker, how many points is the black ball worth?": "blackball",
  "In which sport might a bowler send down a 'googly'?": "spinball",
  "About how long does the Tour de France last?": "calendarbike",
  "In which sport do nations compete for the Davis Cup?": "bowlcup",
  "In which sport is the America's Cup contested?": "ewer",
  "In which country did judo begin?": "belt",
  "Which martial art comes from Korea?": "boardbreak",
  "In AFL, how many points is a behind worth?": "behindpost",
  "How many players does each AFL team have on the field?": "afloval",
  "In rugby league, how many points is a try worth?": "trygrounded",
  "Which Australian won the Wimbledon women's singles title in 2021?": "rosewater",
  "In ten-pin bowling, what is it called when you knock down all ten pins with your first ball?": "pinsfly",
  "In ten-pin bowling, what are three strikes in a row called?": "threex",
  "In which Olympic sport do athletes use a pommel horse?": "pommel",
  "Which nation won the first FIFA World Cup, in 1930?": "oldball",
  "What colour is the centre of an Olympic archery target?": "target",
  "Which famous steeplechase horse race is run at Aintree?": "steeple",
  "Which band recorded 'Hotel California'?": "hotelsign",
  "Who sang 'Purple Rain'?": "umbrella",
  "Which singer released the album '21'?": "album21",
  "Which band recorded 'Stairway to Heaven'?": "stairs",
  "Who sang 'Like a Rolling Stone' in 1965?": "harmonica",
  "Which family of instruments does the cello belong to?": "cello",
  "What does 'piano' mean as a marking in sheet music?": "sheetp",
  "Who composed the 'Moonlight Sonata'?": "moonpiano",
  "Which Polish composer is famous for his piano nocturnes and polonaises?": "candlepiano",
  "Which German composer wrote the 'Brandenburg Concertos'?": "harpsichord",
  "Who composed 'Messiah', with its famous 'Hallelujah' chorus?": "halo",
  "Which Italian composer wrote the operas 'La traviata' and 'Aida'?": "operastage",
  "Which Puccini opera features the aria 'Nessun dorma'?": "nightsing",
  "Which Australian band had a hit with 'Need You Tonight'?": "nightmic",
  "Which band, fronted by Neil Finn, recorded 'Don't Dream It's Over'?": "dreamcloud",
  "Which Australian singer recorded 'Chandelier'?": "chandelier",
  "Which Tones and I song became a worldwide hit in 2019?": "busker",
  "Which band released 'Wonderwall'?": "wall2",
  "Which Irish band is fronted by Bono?": "tinted",
  "Which singer had hits with 'Rocket Man' and 'Your Song'?": "rocketpiano",
  "Which singer created the alter ego Ziggy Stardust?": "glamboots",
  "Which country does K-pop come from?": "lightstick",
  "Which Korean group had hits with 'Dynamite' and 'Butter'?": "dynamite",
  "Which singer released the album '1989'?": "polaroid",
  "Which rapper released the album 'The College Dropout'?": "gradcap",
  "What is the lowest standard male singing voice?": "lowvoice",
  "How many beats are in a bar of 4/4 time?": "timesig",
  "Which instrument is often called 'the king of instruments'?": "crownnotes",
  "Which instrument has wooden bars that you strike with mallets?": "mallets",
  "Which instrument does Yo-Yo Ma play?": "yoyo",
  // batch 9: music, film & TV (new)
  "Which jazz singer was known as 'Lady Day'?": "gardenia",
  "Who was the lead singer of The Doors?": "doors",
  "Which guitarist played 'The Star-Spangled Banner' at Woodstock?": "woodstock",
  "Which band released the album 'Rumours' in 1977?": "whisper",
  "Which Motown group was led by Diana Ross?": "trio",
  "Which musical term means gradually getting louder?": "louder",
  "What does 'staccato' mean in music?": "bouncenotes",
  "Who composed the musicals 'Cats' and 'The Phantom of the Opera'?": "maskcat",
  "Who sang 'All I Want for Christmas Is You' in 1994?": "xmastree",
  "Which Canadian singer sang 'My Heart Will Go On'?": "shipheart",
  "Which Swedish DJ released 'Wake Me Up' in 2013?": "alarmdj",
  "Which singer is nicknamed 'the Boss'?": "bosschair",
  "Which band had a hit with 'Africa' in 1982?": "rainsavanna",
  "Who wrote and sang 'Imagine' in 1971?": "whitepiano",
  "Which film series features the line 'May the Force be with you'?": "spacefight",
  "Who played Captain Jack Sparrow in 'Pirates of the Caribbean'?": "pirate",
  "Which animated film follows a clownfish searching for his son?": "clownfish",
  "What is the name of the snowman in 'Frozen'?": "snowman",
  "Who played the title role in 'Forrest Gump'?": "bench",
  "Which film was the first not in English to win Best Picture, at the 2020 Oscars?": "goldstatue",
  "Who directed 'Psycho' (1960)?": "shower",
  "Who played James Bond in 'Casino Royale' (2006)?": "bowtie",
  "What is the name of Harry Potter's owl?": "snowyowl",
  "Which TV series is set in the fictional town of Hawkins, Indiana?": "fairylights",
  "Which sitcom features the physicist Sheldon Cooper?": "whiteboard",
  "What breed of dog is Bluey in the Australian kids' show?": "kennel",
  "Who played the boxer Rocky Balboa?": "stepsfist",
  "Which Pixar film is about a rat who dreams of being a chef?": "chefhat",
  "In 'The Lion King', what is the name of Simba's father?": "priderock",
  "Which Australian actress won an Oscar for 'Blue Jasmine'?": "jasmine",
  "Which Australian actress played Harley Quinn?": "harlequin",
  "Which Australian actor plays Thor in the Marvel films?": "stormhammer",
  "Which 2023 film about a famous doll was directed by Greta Gerwig?": "dollhouse",
  "Who directed 'The Lord of the Rings' film trilogy?": "ringmap",
  "Who won an Oscar for playing Hannibal Lecter in 'The Silence of the Lambs'?": "moth",
  "In which city is 'Breaking Bad' set?": "rv",
  "Which TV drama follows the Roy family and their media empire?": "tower",
  "Which TV comedy is set at the Dunder Mifflin paper company?": "paperream",
  "Which drama series follows the reign of Queen Elizabeth II?": "corgi",
  "In which town do the Simpsons live?": "donut",
  "Who played Mick Dundee in 'Crocodile' Dundee (1986)?": "bushhat",
  "Which 1994 Australian film follows three drag performers crossing the outback in a bus?": "silverbus",
  "Who played the archaeologist Indiana Jones?": "fedora",
  "What kind of creature is Shrek?": "onion",
  "Which film features a time-travelling DeLorean car?": "timecar",
  "Which film features a laid-back bowler known as 'The Dude'?": "rug",
  "Who played Vito Corleone in 'The Godfather' (1972)?": "rosetux",
  "What is the name of the gang's van in 'Scooby-Doo'?": "van",
  "Who created 'Star Wars'?": "clapstars",
  "Which superhero's secret identity is Bruce Wayne?": "mansion",
  "Who played Tony Stark, Iron Man, in the Marvel films?": "irongauntlet",
  "Which musical won Best Picture at the 2003 Academy Awards?": "boa",
  "In which Baz Luhrmann film does Nicole Kidman play a Paris cabaret star?": "cancan",
  "Which film features the computer HAL 9000?": "redlens",
  "Which studio made 'Toy Story'?": "toybox",
  "In the 'Toy Story' films, what is the name of Woody's horse?": "rockinghorse",
  "Which children's TV show is home to Big Bird and Elmo?": "streetsign",
  "Which long-running Australian kids' show features Big Ted and Humpty?": "teddyegg",
  // batch 10: true/false (general, history)
  "A standard deck of playing cards has 52 cards, not counting jokers.": "cardstack",
  "A 'baker's dozen' is 12.": "breadtray",
  "The Eiffel Tower is taller in summer than in winter.": "eiffelseasons",
  "Honey never truly spoils if it's sealed.": "oldhoney",
  "A 'fortnight' is ten days.": "calpages",
  "The dot over a lowercase 'i' is called a tittle.": "idot",
  "Glass is made mainly from sand.": "sandglass",
  "There are 100 years in a millennium.": "timeflow",
  "The Statue of Liberty was a gift from France.": "giftstatue",
  "A 'hat-trick' means scoring four times.": "hatballs",
  "Bananas are berries, botanically speaking.": "bananas",
  "Strawberries are berries, botanically speaking.": "strawberry",
  "A group of flamingos is called a 'flamboyance'.": "flamingos",
  "The Mona Lisa has no visible eyebrows.": "portrait",
  "Every planet in our solar system has a 24-hour day.": "planetclocks",
  "A 'score' means 20.": "tally",
  "A 'gross' is 144.": "eggcartons",
  "Sushi always contains raw fish.": "nigiri",
  "Mount Rushmore features the faces of four US presidents.": "carvedmount",
  "Fortune cookies were invented in China.": "fortune",
  "A nonagon has nine sides.": "drafting",
  "In chess, the rook is also commonly called the castle.": "rook",
  "Bulls charge at a matador's cape because it's red.": "cape",
  "Pi is exactly 3.14.": "pie",
  "LEGO bricks made today still fit bricks made in 1958.": "oldnewbricks",
  "In English-language Scrabble, the letter Q is worth 10 points.": "qtile",
  "Napoleon Bonaparte was famously very short for his time.": "bicorne",
  "The Romans built Hadrian's Wall in Britain.": "hillwall",
  "Christopher Columbus reached the Americas in 1492.": "threeships",
  "Captain James Cook landed at Botany Bay in 1788.": "bayship",
  "The Berlin Wall stood for more than 25 years.": "wallcal",
  "Vikings wore horned helmets into battle.": "vikinghelm",
  "Cleopatra lived closer in time to the Moon landing than to the building of the Great Pyramid.": "timeline3",
  "The First World War began in 1914.": "brodie",
  "The printing press was invented by Johannes Gutenberg in the 1600s.": "press",
  "Oxford University is older than the Aztec Empire.": "oxaztec",
  "The Ancient Olympic Games began in Rome.": "templearch",
  "The Great Fire of London happened in 1666.": "fire",
  "Albert Einstein was offered the presidency of Israel.": "podiumstar",
  "Historians agree the Great Pyramid was built by slaves.": "haulblock",
  "The Titanic had a sister ship called the Olympic.": "twinliners",
  "The Eiffel Tower was built for the 1889 World's Fair in Paris.": "eiffelfair",
  "Queen Elizabeth II is the longest-reigning monarch in British history.": "crownclock",
  "The Wright brothers' first powered flight lasted less than a minute.": "biplane",
  "Christopher Columbus set sail to prove the Earth was round.": "edgeworld",
  "Paper was first invented in China.": "brushpaper",
  "The Statue of Liberty was originally a shiny copper-brown colour.": "colorswatch",
  "Apollo 13 landed on the Moon.": "apollomoon",
  "The Colosseum in Rome could hold more than 50,000 spectators.": "crowdarena",
  "Tasmania was once called Van Diemen's Land.": "oldisle",
  "Tutankhamun became pharaoh when he was only about nine years old.": "childthrone",
  // batch 11: true/false (science, geography)
  "Lightning never strikes the same place twice.": "boltstrike",
  "Sound travels faster in water than in air.": "waterair",
  "Venus spins in the opposite direction to most planets.": "spinplanet",
  "The Great Wall of China is easily visible from the Moon with the naked eye.": "moonview",
  "Bats are blind.": "bat",
  "Water expands when it freezes.": "freezebottle",
  "A day on Venus is longer than a year on Venus.": "venusclock",
  "Goldfish have a three-second memory.": "fishbowl",
  "Diamonds are made of carbon.": "gem",
  "Humans only use 10% of their brains.": "brain",
  "Mercury is the closest planet to the Sun.": "sunsmall",
  "An octopus has blue blood.": "octodrop",
  "Humans and dinosaurs lived at the same time.": "footprints",
  "Birds are descended from dinosaurs.": "birddino",
  "Light travels faster than sound.": "flashbang",
  "The human body has more than 600 muscles.": "flex",
  "An adult has more bones than a newborn baby.": "rattlebone",
  "Koalas are a type of bear.": "koala",
  "Polar bears have black skin under their fur.": "polarbear",
  "Sound can travel through outer space.": "astronaut",
  "Electric eels are a type of eel.": "eel",
  "The Earth is closest to the Sun in early January.": "perihelion",
  "A garden snail can have thousands of tiny teeth.": "snail",
  "Venus is the brightest planet in our night sky.": "brightstar",
  "Antibiotics kill viruses.": "pillvirus",
  "Fingernails grow faster than toenails.": "handfoot",
  "Australia is wider than the Moon.": "moontape",
  "The Amazon River flows into the Pacific Ocean.": "rivermouth",
  "Russia spans eleven time zones.": "clockrow",
  "Mount Kosciuszko is the highest mountain in Australia's mainland.": "snowpeak",
  "The Sahara is the largest hot desert in the world.": "dunes",
  "Istanbul sits on two continents.": "strait",
  "The capital of Switzerland is Zurich.": "chalet",
  "There are more than 50 countries in Africa.": "pinglobe",
  "The Dead Sea is the lowest point on land.": "floating",
  "New Zealand is closer to Antarctica than to the equator.": "penguinpalm",
  "Mount Everest is the tallest mountain on Earth measured from base to peak.": "basepeak",
  "Canberra was purpose-built to be Australia's capital.": "blueprint",
  "Africa is the largest continent.": "continents",
  "The Nile flows north.": "compassriver",
  "Greenland is mostly green and Iceland is mostly ice.": "twoisles",
  "The Amazon rainforest spreads across more than one country.": "forestborders",
  "Venice is built on more than 100 small islands.": "gondola",
  "Saudi Arabia has no permanent rivers.": "dryriver",
  "The Pacific Ocean covers more area than all the land on Earth put together.": "waterglobe",
  "Mount Kilimanjaro is in Kenya.": "savpeak",
  "Alaska is the most northern, western and eastern state of the USA.": "compass3",
  "Lake Eyre in South Australia is usually full of water.": "saltlake",
  "Australia is both a country and a continent.": "islandflag",
  "The River Thames flows through Paris.": "riverbridge",
  // batch 12: true/false (sport, music, film & TV)
  "Golf balls usually have dimples.": "golfdimple",
  "A rugby league team has 13 players on the field.": "leaguefield",
  "Tennis was first played at the Olympics in 2000.": "tennisrings",
  "A cricket pitch is 22 yards long.": "pitch22",
  "Usain Bolt holds the 100 m world record.": "sprinter",
  "The Olympic rings have six colours including the white background.": "ringsflag",
  "Basketball was invented in Canada.": "peachbasket",
  "In soccer, a goalkeeper may handle the ball anywhere on the pitch.": "keeperhands",
  "The Melbourne Cup is run on the first Tuesday of November.": "cupnov",
  "A marathon is exactly 40 km.": "marathonsign",
  "Surfing has been an Olympic sport.": "surfboard",
  "Golf has been played on the Moon.": "moongolf",
  "Olympic gold medals are made of solid gold.": "medalcut",
  "Volleyball was invented in the United States.": "volleyglobe",
  "The first modern Olympic Games were held in Athens in 1896.": "athens1896",
  "Cricket's Ashes urn is said to hold the ashes of a burnt bail.": "smallurn",
  "The Tour de France always finishes in Paris.": "tourfinish",
  "A basketball hoop is 10 feet (about 3.05 metres) off the ground.": "hoopheight",
  "A standard baseball game has nine innings.": "innings",
  "Snooker was first played by British army officers in India.": "snookerindia",
  "An ice hockey team has six players on the ice, including the goalie.": "puckteam",
  "Australia has never hosted the Commonwealth Games.": "commgames",
  "Sumo wrestling is widely known as Japan's national sport.": "dohyo",
  "Women first competed at the modern Olympics in 1900.": "oldtennis",
  "An AFL ball and a rugby union ball are exactly the same size and shape.": "twoballs",
  "A violin has four strings.": "violinq",
  "Mozart composed his first pieces as a young child.": "littlepiano",
  "The Beatles came from Manchester.": "cityguitars",
  "ABBA won Eurovision with 'Waterloo'.": "eurostage",
  "A tuba is the smallest brass instrument.": "tuba",
  "Elvis Presley never performed a concert outside North America.": "globeguitar",
  "Bob Marley was born in Jamaica.": "islandguitar",
  "Beethoven wrote ten symphonies he finished.": "scorestack",
  "The saxophone is a woodwind instrument even though it's made of brass.": "sax",
  "Midnight Oil are from Australia.": "oildrop",
  "ABBA's name comes from the first letters of the members' first names.": "abbatiles",
  "Elvis Presley was born in Memphis.": "quiffguitar",
  "The piano is often classed as a percussion instrument.": "pianodrum",
  "Mozart and Beethoven were both born in Vienna.": "viennaopera",
  "Kylie Minogue first became famous as an actress on 'Neighbours'.": "tvstreet",
  "Michael Jackson's 'Thriller' is often called the best-selling album of all time.": "goldrecord",
  "A cello is smaller than a violin.": "twostrings",
  "A harmonica is also called a mouth organ.": "mouthorgan",
  "Jimi Hendrix played the guitar left-handed.": "lefthand",
  "Freddie Mercury was born in Zanzibar.": "zanzibar",
  "Australia's national anthem is 'Waltzing Matilda'.": "anthem",
  "Taylor Swift started her career as a country singer.": "countryhat",
  "A symphony orchestra has more violins than any other instrument.": "orchestra",
  "The bagpipes were invented in Scotland.": "bagpipeq",
  "'Toy Story' was the first fully computer-animated feature film.": "cgifilm",
  "Sean Connery was the first actor to play James Bond in an official film.": "martini",
  "'Home and Away' is set in a town called Summer Bay.": "lifeguard",
  "Darth Vader says 'Luke, I am your father.'": "quote",
  "The 'Lord of the Rings' films were mostly filmed in Australia.": "lotrfilm",
  "Walt Disney voiced Mickey Mouse in early cartoons.": "oldmic",
  "'The Simpsons' is the longest-running American animated series.": "tvcal",
  "Charlie Chaplin was British.": "bowlercane",
  "'Titanic' won 11 Academy Awards.": "trophyshelf",
  "The first Harry Potter film came out in 2005.": "wandcal",
  "'The Wizard of Oz' (1939) is in full colour from start to finish.": "ozcolour",
  "'Steamboat Willie' (1928) made Mickey Mouse famous.": "steamboat",
  "'Bluey' is made in Brisbane.": "tvbone",
  "'Neighbours' is set in Sydney.": "suburb",
  "Heath Ledger was Australian.": "reelmap",
  "Arnold Schwarzenegger was born in Austria.": "alpsdumbbell",
  "'Jurassic Park' was directed by George Lucas.": "dinoclap",
  "The 'Mad Max' films are Australian.": "desertroad",
  "The Oscar statuette's official name is the Academy Award of Merit.": "oscarlabel",
  "'Friends' ran for ten seasons.": "couchcups",
  "Kermit the Frog was created by Jim Henson.": "sockpuppet",
  "Disney's 'The Lion King' was partly inspired by Shakespeare's 'Hamlet'.": "skullcrown",
  "Disney's 'Frozen' is loosely based on 'The Snow Queen' by Hans Christian Andersen.": "snowbook",
  "'Home and Away' first went to air in 1988.": "oldtv",
  // batch 13: odd one out (part 1)
  "Mercury Venus Pluto Mars": "oddplanets",
  "Whale Dolphin Shark Seal": "oddsea",
  "Spider Ant Beetle Bee": "oddbugs",
  "Tomato Cucumber Pumpkin Carrot": "oddveg",
  "Oxygen Nitrogen Iron Helium": "oddelements",
  "Platypus Echidna Kangaroo Penguin": "oddzoo",
  "Paris Rome Sydney Madrid": "oddcitypins",
  "Nile Amazon Sahara Danube": "oddglobe",
  "Brazil Argentina Mexico Chile": "oddflags",
  "Hobart Darwin Perth Newcastle": "oddsignpost",
  "Everest K2 Kilimanjaro Kangchenjunga": "oddpeaks",
  "Portugal Brazil Angola Argentina": "oddpassports",
  "Lincoln Washington Churchill Roosevelt": "oddportraits",
  "Athens Sparta Corinth Carthage": "oddruins",
  "Cleopatra Nefertiti Boudica Hatshepsut": "oddqueens",
  "Monet Renoir Degas Rembrandt": "oddeasel",
  "Violin Cello Flute Double bass": "oddstand",
  "Trumpet Trombone Tuba Clarinet": "oddcase",
  "Mozart Beethoven Bach Picasso": "oddplaque",
  "Soprano Alto Tenor Allegro": "oddmarkings",
  "Freddie Mercury Mick Jagger Bono Ringo Starr": "oddspots",
  "Waltz Tango Sonata Foxtrot": "oddsteps",
  "AC/DC INXS Midnight Oil Split Enz": "oddamps",
  "Tennis Badminton Squash Golf": "oddsportbag",
  "Bowler Wicketkeeper Goal shooter Batter": "oddteamsheet",
  "Javelin Discus Shot put Pole vault": "oddfield",
  "Wimbledon Roland Garros Flushing Meadows St Andrews": "oddtickets",
  "Hearts Spades Clubs Crowns": "oddcardbacks",
  "Ruby Emerald Sapphire Pearl": "oddjewelbox",
  "Haiku Sonnet Limerick Novella": "oddquill",
  "Cheddar Brie Gouda Tofu": "oddboard",
  "Monday Tuesday March Friday": "oddcalendar",
  "Batman Superman Spider-Man Sherlock Holmes": "oddshelf",
  "Woody Buzz Nemo Shrek": "oddtoybox",
  "Neighbours Home and Away Kath & Kim Coronation Street": "oddremote",
  "Jupiter Saturn Neptune Earth": "oddscope",
  "Oak Maple Elm Pine": "oddstump",
  "Eagle Penguin Ostrich Emu": "oddnest",
  "Lion Tiger Wolf Leopard": "oddpaws",
  "Copper Gold Silver Diamond": "oddchest",
  // batch 14: new history + odd one out (part 2)
  "In which year did the Chernobyl nuclear disaster happen?": "reactor",
  "From which country did the United States buy Alaska in 1867?": "alaskadeal",
  "Who made the first solo non-stop flight across the Atlantic, in 1927?": "lindy",
  "Who was the first woman to fly solo across the Atlantic?": "aviatrix",
  "Who was the first person to travel into space?": "firstspace",
  "Which British king gave up the throne in 1936?": "abdicate",
  "Which Australian Prime Minister disappeared while swimming in 1967?": "beachwaves",
  "Who is Australia's longest-serving Prime Minister?": "canberra",
  "Retina Iris Pupil Eardrum": "oddsteth",
  "Frog Toad Newt Lizard": "oddtank",
  "Proton Neutron Electron Molecule": "oddmicroscope",
  "Celsius Fahrenheit Kelvin Pascal": "oddgauge",
  "Rose Tulip Daisy Oak": "oddcan",
  "Tokyo Beijing Seoul Shanghai": "oddskyline",
  "Nile Amazon Yangtze Superior": "oddrowboat",
  "Kenya Nigeria Ghana Peru": "oddballoon",
  "Victoria Queensland Tasmania Canterbury": "oddroadmap",
  "Sahara Gobi Kalahari Everglades": "oddcompass",
  "Alps Andes Himalayas Serengeti": "oddboots",
  "Spain Portugal Italy Austria": "oddsuitcase",
  "Lisbon Oslo Vienna Geneva": "oddpostcards",
  "Henry VIII Elizabeth I Victoria Napoleon": "oddchessking",
  "Spitfire Lancaster Hurricane Zero": "oddplane",
  "Pharaoh Tsar Kaiser Senator": "oddscroll",
  "Aztec Maya Inca Viking": "oddhourglass",
  "Armstrong Aldrin Gagarin Columbus": "oddlogbook",
  "Guitar Harp Banjo Trumpet": "oddstool",
  "Drum Cymbal Triangle Oboe": "oddmetronome",
  "Adele Ed Sheeran Harry Styles Taylor Swift": "oddmicstand",
  "Allegro Andante Adagio Crescendo": "oddbaton",
  "Kylie Minogue Sia Delta Goodrem Lorde": "oddheadphones",
  "Vivaldi Verdi Puccini Wagner": "oddgrand",
  "Golf Tennis Hockey Swimming": "oddwhistle",
  "Cricket Baseball Rounders Rugby": "oddscoreboard",
  "Bowling Archery Darts Sprinting": "oddpodium",
  "Federer Nadal Djokovic Bradman": "oddautograph",
  "Freestyle Butterfly Backstroke Hurdles": "oddlanes",
  "Kayaking Canoeing Rowing Diving": "oddsplash",
  "Harry Hermione Ron Frodo": "oddoldbook",
  "Simba Nala Mufasa Bambi": "oddpopcorn",
  "Darth Vader Yoda Luke Skywalker Captain Kirk": "oddstarfield",
  "Iron Man Thor Hulk Batman": "oddpow",
  "Elsa Anna Olaf Shrek": "oddcastle",
  "Spring Summer Autumn Sunday": "oddclock",
  "Square Triangle Circle Cube": "oddgeoset",
  "Knife Fork Spoon Plate": "oddplacemat",
  "Red Yellow Blue Green": "oddpaintcans",
  "Euro Yen Rupee Mandarin": "oddboard2",
  // batch 15: Sound Check decades
  "record Elvis Presley, 'Hound Dog'": "houndog",
  "record Chuck Berry, 'Johnny B. Goode'": "goguitar",
  "record The Beatles, 'Hey Jude'": "heybubble",
  "record The Rolling Stones, '(I Can't Get No) Satisfaction'": "emptycup",
  "record Simon & Garfunkel, 'Bridge over Troubled Water'": "troubledbridge",
  "record Queen, 'Bohemian Rhapsody'": "thunderopera",
  "record ABBA, 'Dancing Queen'": "dancecrown",
  "record Bee Gees, 'Stayin' Alive'": "pulseline",
  "record AC/DC, 'Highway to Hell'": "hotroad",
  "record Michael Jackson, 'Billie Jean'": "lighttiles",
  "record Men at Work, 'Down Under' hits number one in the US": "downunder",
  "record Madonna, 'Like a Prayer'": "candles",
  "record Midnight Oil, 'Beds Are Burning'": "bedfire",
  "record Nirvana, 'Smells Like Teen Spirit'": "lockers",
  "record Spice Girls, 'Wannabe'": "wannabubble",
  "record Britney Spears, '...Baby One More Time'": "onemore",
  "record OutKast, 'Hey Ya!'": "shakephoto",
  "record Beyonc\u00e9, 'Single Ladies (Put a Ring on It)'": "ringbox",
  "record Gotye, 'Somebody That I Used to Know'": "backtoback",
  "record Adele, 'Rolling in the Deep'": "deeproll",
  "record Pharrell Williams, 'Happy'": "happysun",
  "record Ed Sheeran, 'Shape of You'": "shapesyou",
  "record The Weeknd, 'Blinding Lights'": "headlights",
  "record Olivia Rodrigo, 'drivers license'": "licence",
  "record Frank Sinatra, 'My Way'": "myway",
  "record Whitney Houston, 'I Will Always Love You'": "foreverheart",
  "record Kylie Minogue, 'Can't Get You Out of My Head'": "headnotes",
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
