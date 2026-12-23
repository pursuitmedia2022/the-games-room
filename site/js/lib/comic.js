// Comic-ink pictures for question screens (Kevin picked the "comic ink" style, 2026-12-05).
// comicArt(text, subject) -> SVG markup: a halftone comic panel in the subject's colour, a burst, a hand-inked
// picture chosen from the question's words (never from the answer), and a caption box.
// All drawings are original, simple shapes with thick black outlines.

import { paperArt, sceneFor } from "./paperart.js";
import { casinoArt } from "./qcasino.js";
import { qpic } from "./qpics.js";

// INK and W (line weight) are swapped by the anime style, which draws the same pictures with thin coloured lines.
let INK = "#111", W = 1;
const o = (fill, w = 6) => `fill="${fill}" stroke="${INK}" stroke-width="${w * W}" stroke-linejoin="round" stroke-linecap="round"`;
const ln = (w = 6, c = INK) => `fill="none" stroke="${c}" stroke-width="${w * (c === INK ? W : 1)}" stroke-linejoin="round" stroke-linecap="round"`;
const C = { red: "#e0402f", yellow: "#ffd23f", blue: "#3d7fd1", sky: "#9fd3f0", cream: "#fff6d8", green: "#3fae6a", orange: "#f28c28",
  purple: "#8a5cc7", pink: "#f27fb2", grey: "#b9b9be", dark: "#2a2a30", brown: "#9a6234", white: "#ffffff", gold: "#f2c23a", teal: "#2fb3a0" };

/* ---------- Drawings, centred on 0,0, roughly ±110 ---------- */
const M = {
  ship: () => `<path d="M-115 30 L115 30 L96 70 L-96 70 Z" ${o(C.dark)}/><path d="M-96 58 L96 58" ${ln(5, C.red)}/>
    <rect x="-80" y="10" width="160" height="20" ${o(C.cream)}/><rect x="-60" y="-6" width="120" height="16" ${o(C.cream)}/>
    ${[-50, -20, 10, 40].map((x) => `<path d="M${x} -6 L${x + 3} -58 L${x + 21} -58 L${x + 18} -6 Z" ${o(C.red, 5)}/><rect x="${x + 3}" y="-60" width="18" height="9" fill="${INK}"/>`).join("")}
    ${Array.from({ length: 11 }, (_, i) => `<circle cx="${-75 + i * 15}" cy="44" r="3.4" fill="${C.yellow}" stroke="${INK}" stroke-width="2"/>`).join("")}`,
  iceberg: () => `<g transform="translate(34 0) scale(.78)">${M.ship()}</g><path d="M-130 70 L-110 20 L-98 30 L-80 -40 L-66 -6 L-56 -16 L-34 70 Z" ${o("#e9fbff")}/><path d="M-80 -40 L-74 20 L-82 70" ${ln(4)}/>`,
  sail: () => `<path d="M-100 40 L100 40 L80 78 L-80 78 Z" ${o(C.brown)}/><path d="M0 40 L0 -100" ${ln(7)}/>
    <path d="M6 -92 Q70 -50 6 -4 Z" ${o(C.cream)}/><path d="M-6 -80 Q-80 -30 -6 26 Z" ${o(C.cream)}/><path d="M0 -100 L34 -90 L0 -80 Z" ${o(C.red, 4)}/>`,
  moon: () => `<circle r="90" ${o(C.cream)}/><circle cx="-30" cy="-30" r="18" ${o("#e8dcb8", 4)}/><circle cx="34" cy="10" r="24" ${o("#e8dcb8", 4)}/><circle cx="-10" cy="44" r="12" ${o("#e8dcb8", 4)}/>
    <path d="M-60 -64 L-60 -110 M-60 -110 L-24 -100 L-60 -90" ${ln(5)}/><path d="M-60 -110 L-24 -100 L-60 -90 Z" fill="${C.red}"/>`,
  rocket: () => `<path d="M0 -110 Q46 -60 34 40 L-34 40 Q-46 -60 0 -110 Z" ${o(C.cream)}/><circle cy="-30" r="16" ${o(C.sky)}/>
    <path d="M-34 0 L-64 50 L-34 40 Z M34 0 L64 50 L34 40 Z" ${o(C.red)}/><path d="M-20 40 Q0 110 20 40 Z" ${o(C.orange)}/><path d="M-9 44 Q0 80 9 44 Z" fill="${C.yellow}"/>`,
  planet: () => `<circle r="72" ${o(C.orange)}/>
    <ellipse rx="120" ry="30" transform="rotate(-16)" ${ln(8)}/><ellipse rx="120" ry="30" transform="rotate(-16)" ${ln(4, C.yellow)}/><path d="M-72 0 A72 72 0 0 1 72 0" transform="rotate(-16)" ${o(C.orange, 6)}/>`,
  sun: () => `${Array.from({ length: 12 }, (_, i) => `<path d="M0 -78 L14 -112 L-14 -112 Z" transform="rotate(${i * 30})" ${o(C.orange, 5)}/>`).join("")}<circle r="70" ${o(C.yellow)}/>
    <path d="M-28 -12 q8 -10 16 0 M12 -12 q8 -10 16 0 M-30 20 Q0 46 30 20" ${ln(6)}/>`,
  crown: () => `<path d="M-100 50 L-110 -50 L-56 -4 L0 -80 L56 -4 L110 -50 L100 50 Z" ${o(C.gold)}/><rect x="-104" y="44" width="208" height="30" rx="6" ${o(C.gold)}/>
    <circle cx="-110" cy="-56" r="12" ${o(C.gold, 5)}/><circle cy="-86" r="12" ${o(C.gold, 5)}/><circle cx="110" cy="-56" r="12" ${o(C.gold, 5)}/>
    <circle cy="16" r="14" ${o(C.red, 5)}/><circle cx="-52" cy="58" r="8" ${o(C.blue, 4)}/><circle cx="52" cy="58" r="8" ${o(C.green, 4)}/>`,
  castle: () => `<path d="M-100 80 L-100 -40 L-80 -40 L-80 -56 L-64 -56 L-64 -40 L-48 -40 L-48 -56 L-32 -56 L-32 -10 L32 -10 L32 -56 L48 -56 L48 -40 L64 -40 L64 -56 L80 -56 L80 -40 L100 -40 L100 80 Z" ${o(C.grey)}/>
    <path d="M-20 80 L-20 30 Q0 4 20 30 L20 80" ${o(C.brown)}/><path d="M-66 -56 L-66 -110 M66 -56 L66 -110" ${ln(5)}/><path d="M-66 -110 L-30 -98 L-66 -86 Z" ${o(C.red, 4)}/><path d="M66 -110 L102 -98 L66 -86 Z" ${o(C.blue, 4)}/>
    <rect x="-80" y="0" width="14" height="24" ${o(INK, 3)}/><rect x="66" y="0" width="14" height="24" ${o(INK, 3)}/>`,
  swords: () => `<g transform="rotate(40)"><rect x="-8" y="-110" width="16" height="140" rx="3" ${o(C.grey)}/><rect x="-34" y="30" width="68" height="14" rx="5" ${o(C.gold)}/><rect x="-7" y="44" width="14" height="40" ${o(C.brown)}/></g>
    <g transform="rotate(-40)"><rect x="-8" y="-110" width="16" height="140" rx="3" ${o(C.grey)}/><rect x="-34" y="30" width="68" height="14" rx="5" ${o(C.gold)}/><rect x="-7" y="44" width="14" height="40" ${o(C.brown)}/></g>
    <path d="M-60 -10 Q-60 70 0 100 Q60 70 60 -10 Q30 -24 0 -30 Q-30 -24 -60 -10 Z" ${o(C.red)}/><path d="M0 -30 L0 100 M-60 20 L60 20" ${ln(5, C.gold)}/>`,
  pyramid: () => `<path d="M-120 70 L0 -90 L120 70 Z" ${o(C.gold)}/><path d="M0 -90 L30 70 L120 70 Z" fill="#c9952a" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    ${[-40, -10, 20, 50].map((y) => `<path d="M${-((y + 90) * 0.75)} ${y} L${(y + 90) * 0.75} ${y}" ${ln(3)}/>`).join("")}<circle cx="80" cy="-70" r="22" ${o(C.yellow, 5)}/>`,
  temple: () => `<path d="M-120 -40 L0 -100 L120 -40 Z" ${o(C.cream)}/><rect x="-116" y="-40" width="232" height="18" ${o(C.cream)}/>
    ${[-92, -46, 0, 46, 92].map((x) => `<rect x="${x - 13}" y="-22" width="26" height="92" ${o(C.cream, 5)}/><path d="M${x - 4} -14 L${x - 4} 62 M${x + 4} -14 L${x + 4} 62" ${ln(2)}/>`).join("")}
    <rect x="-124" y="70" width="248" height="20" ${o(C.cream)}/>`,
  volcano: () => `<path d="M-120 80 L-40 -40 L40 -40 L120 80 Z" ${o(C.brown)}/><path d="M-40 -40 Q-20 -20 -30 10 Q0 -4 10 30 Q20 0 40 -40 Z" ${o(C.red)}/>
    <path d="M-30 -50 Q-60 -90 -30 -110 Q0 -130 20 -100 Q60 -110 50 -70 Q40 -50 20 -50 Z" ${o(C.grey)}/>
    ${[[-70, -80], [70, -96], [-80, -20], [86, -30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" ${o(C.orange, 4)}/>`).join("")}`,
  scroll: () => `<rect x="-80" y="-80" width="160" height="160" ${o(C.cream)}/><rect x="-96" y="-100" width="192" height="26" rx="13" ${o("#e8d4a0")}/><rect x="-96" y="74" width="192" height="26" rx="13" ${o("#e8d4a0")}/>
    ${[-50, -28, -6, 16, 38].map((y, i) => `<path d="M-56 ${y} L${i === 4 ? 10 : 56} ${y}" ${ln(4)}/>`).join("")}<circle cx="48" cy="48" r="18" ${o(C.red, 5)}/>`,
  wall: () => `<rect x="-120" y="-60" width="240" height="140" ${o(C.grey)}/>
    ${[-60, -32, -4, 24, 52].map((y, r) => Array.from({ length: 5 }, (_, i) => `<rect x="${-120 + i * 56 + (r % 2) * 28}" y="${y}" width="56" height="28" ${o(r % 2 ? "#cfcfd4" : C.grey, 3)}/>`).join("")).join("")}
    <path d="M-10 -60 L10 -20 L-14 10 L12 40 L-6 80" ${ln(8)}/><path d="M-60 -90 L-40 -70 M60 -94 L40 -72 M0 -110 L0 -84" ${ln(5)}/>`,
  globe: () => `<circle r="92" ${o(C.blue)}/><path d="M-50 -60 Q-20 -76 4 -54 Q14 -30 -12 -20 Q-40 -10 -30 20 Q-44 40 -66 20 Q-86 -20 -50 -60 Z" ${o(C.green, 5)}/>
    <path d="M20 10 Q50 0 66 22 Q60 56 30 66 Q14 40 20 10 Z" ${o(C.green, 5)}/><path d="M36 -70 Q60 -60 62 -40 Q44 -40 36 -70 Z" ${o(C.green, 4)}/>
    <ellipse rx="40" ry="92" ${ln(3)}/><path d="M-92 0 L92 0" ${ln(3)}/><path d="M-60 -100 Q-110 -20 -70 80" ${ln(4, C.cream)}/>`,
  mountain: () => `<path d="M-120 80 L-40 -60 L0 0 L40 -90 L120 80 Z" ${o(C.grey)}/><path d="M-40 -60 L-60 -26 L-46 -32 L-36 -20 L-24 -34 Z M40 -90 L20 -54 L34 -60 L44 -46 L58 -58 Z" ${o(C.white, 4)}/>
    <path d="M40 -90 L40 -120 L70 -110 L40 -100" ${o(C.red, 4)}/>`,
  river: () => `<circle cx="60" cy="-60" r="30" ${o(C.yellow, 5)}/>${[-40, 0, 40].map((y, i) => `<path d="M-120 ${y} q20 -20 40 0 t40 0 t40 0 t40 0 t40 0 t40 0" ${ln(8)}/><path d="M-120 ${y} q20 -20 40 0 t40 0 t40 0 t40 0 t40 0 t40 0" ${ln(4, i ? C.sky : C.cream)}/>`).join("")}
    <path d="M-60 60 L60 60 L46 84 L-46 84 Z" ${o(C.brown)}/><path d="M0 60 L0 10 L36 52 Z" ${o(C.cream, 5)}/>`,
  compass: () => `<circle r="92" ${o(C.gold)}/><circle r="72" ${o(C.cream)}/><path d="M0 -64 L16 0 L0 64 L-16 0 Z" ${o(C.dark, 4)}/><path d="M0 -64 L16 0 L-16 0 Z" ${o(C.red, 4)}/>
    <circle r="7" ${o(C.gold, 3)}/><text y="-74" text-anchor="middle" font-family="Bangers, Impact, sans-serif" font-size="26" fill="${INK}">N</text>`,
  city: () => `<rect x="-110" y="-20" width="50" height="100" ${o(C.blue)}/><rect x="-60" y="-80" width="56" height="160" ${o(C.yellow)}/><rect x="-4" y="-40" width="50" height="120" ${o(C.red)}/>
    <path d="M46 80 L46 -10 L72 -60 L98 -10 L98 80 Z" ${o(C.cream)}/><path d="M72 -60 L72 -100" ${ln(5)}/>
    ${Array.from({ length: 12 }, (_, i) => `<rect x="${-50 + (i % 3) * 16}" y="${-66 + Math.floor(i / 3) * 30}" width="10" height="14" fill="${INK}"/>`).join("")}
    ${Array.from({ length: 6 }, (_, i) => `<rect x="${-100 + (i % 2) * 20}" y="${-6 + Math.floor(i / 2) * 28}" width="10" height="14" fill="${INK}"/>`).join("")}`,
  island: () => `<path d="M-120 70 Q-60 20 0 30 Q70 20 120 70 Z" ${o(C.yellow)}/><path d="M10 40 Q20 -20 6 -70" ${ln(12)}/><path d="M10 40 Q20 -20 6 -70" ${ln(6, C.brown)}/>
    <path d="M6 -70 Q-50 -100 -90 -60 Q-40 -76 6 -70 Z M6 -70 Q60 -110 100 -60 Q50 -80 6 -70 Z M6 -70 Q-30 -50 -50 -10 Q-10 -50 6 -70 Z M6 -70 Q50 -50 60 -10 Q30 -50 6 -70 Z" ${o(C.green, 5)}/>
    <circle cx="-2" cy="-62" r="8" ${o(C.brown, 4)}/><circle cx="14" cy="-60" r="8" ${o(C.brown, 4)}/>`,
  cactus: () => `<path d="M-120 80 Q0 60 120 80 L120 100 L-120 100 Z" ${o(C.yellow)}/><path d="M-20 80 L-20 -80 Q0 -104 20 -80 L20 80 Z" ${o(C.green)}/>
    <path d="M-20 10 L-50 10 Q-64 10 -64 -4 L-64 -40 Q-50 -54 -38 -40 L-38 -10 L-20 -10 Z M20 -10 L50 -10 Q64 -10 64 -24 L64 -60 Q50 -74 38 -60 L38 -30 L20 -30 Z" ${o(C.green)}/><circle cx="80" cy="-80" r="24" ${o(C.orange, 5)}/>`,
  flask: () => `<path d="M-18 -100 L-18 -30 L-80 70 Q-86 86 -68 86 L68 86 Q86 86 80 70 L18 -30 L18 -100 Z" ${o(C.cream)}/><path d="M-52 26 L52 26 L80 70 Q86 86 68 86 L-68 86 Q-86 86 -80 70 Z" ${o(C.green)}/>
    <rect x="-28" y="-110" width="56" height="16" rx="6" ${o(C.grey, 5)}/><circle cx="-20" cy="56" r="9" ${o(C.cream, 3)}/><circle cx="16" cy="40" r="6" ${o(C.cream, 3)}/><circle cx="28" cy="-52" r="10" ${o(C.green, 4)}/><circle cx="6" cy="-80" r="6" ${o(C.green, 3)}/>`,
  atom: () => `${[0, 60, 120].map((a) => `<ellipse rx="110" ry="38" transform="rotate(${a})" ${ln(10)}/><ellipse rx="110" ry="38" transform="rotate(${a})" ${ln(4, C.sky)}/>`).join("")}<circle r="26" ${o(C.red)}/>
    ${[[96, -30], [-70, -76], [-30, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" ${o(C.yellow, 4)}/>`).join("")}`,
  heart: () => `<path d="M0 90 Q-110 10 -96 -46 Q-80 -96 -30 -88 Q-8 -84 0 -56 Q8 -84 30 -88 Q80 -96 96 -46 Q110 10 0 90 Z" ${o(C.red)}/><path d="M-60 -50 Q-56 -70 -36 -70" ${ln(6, C.white)}/>
    <path d="M-120 0 L-50 0 L-36 -30 L-18 34 L0 -12 L14 0 L120 0" ${ln(6)}/>`,
  bone: () => `<g transform="rotate(-30)"><path d="M-80 -14 L80 -14 Q90 -44 110 -30 Q126 -16 110 0 Q126 16 110 30 Q90 44 80 14 L-80 14 Q-90 44 -110 30 Q-126 16 -110 0 Q-126 -16 -110 -30 Q-90 -44 -80 -14 Z" ${o(C.cream)}/></g>
    <g transform="rotate(30)"><path d="M-80 -14 L80 -14 Q90 -44 110 -30 Q126 -16 110 0 Q126 16 110 30 Q90 44 80 14 L-80 14 Q-90 44 -110 30 Q-126 16 -110 0 Q-126 -16 -110 -30 Q-90 -44 -80 -14 Z" ${o(C.cream)}/></g>`,
  dna: () => `${Array.from({ length: 9 }, (_, i) => { const y = -100 + i * 25, x = Math.sin(i * 0.8) * 50; return `<path d="M${-x} ${y} L${x} ${y}" ${ln(5)}/><circle cx="${-x}" cy="${y}" r="10" ${o(C.red, 4)}/><circle cx="${x}" cy="${y}" r="10" ${o(C.blue, 4)}/>`; }).join("")}`,
  leaf: () => `<path d="M-90 90 Q-110 -40 0 -100 Q110 -90 100 -10 Q80 90 -90 90 Z" ${o(C.green)}/><path d="M-90 90 Q0 0 60 -60 M-30 30 L-30 -30 M0 0 L50 10 M20 -20 L20 -70" ${ln(5)}/>`,
  octopus: () => `<path d="M-70 10 Q-80 -100 0 -100 Q80 -100 70 10 Z" ${o(C.purple)}/>${[-60, -34, -10, 14, 38, 62].map((x, i) => `<path d="M${x * 0.9} 4 Q${x * 1.3} 50 ${x * 1.6 + (i % 2 ? 14 : -14)} 90" ${ln(22)}/><path d="M${x * 0.9} 4 Q${x * 1.3} 50 ${x * 1.6 + (i % 2 ? 14 : -14)} 90" ${ln(12, C.purple)}/>`).join("")}
    <circle cx="-26" cy="-40" r="14" ${o(C.white, 4)}/><circle cx="26" cy="-40" r="14" ${o(C.white, 4)}/><circle cx="-22" cy="-38" r="6" fill="${INK}"/><circle cx="30" cy="-38" r="6" fill="${INK}"/>`,
  bat: () => `<path d="M0 -20 Q-30 -60 -60 -40 Q-90 -70 -120 -30 Q-100 -20 -96 4 Q-80 -14 -60 4 Q-44 -14 -24 10 Q-10 0 0 20 Q10 0 24 10 Q44 -14 60 4 Q80 -14 96 4 Q100 -20 120 -30 Q90 -70 60 -40 Q30 -60 0 -20 Z" ${o(C.dark)}/>
    <path d="M-12 -30 L-14 -50 L-2 -36 L2 -36 L14 -50 L12 -30 Z" ${o(C.dark, 4)}/><circle cx="-6" cy="-22" r="3.5" fill="${C.yellow}"/><circle cx="6" cy="-22" r="3.5" fill="${C.yellow}"/>
    <circle cx="70" cy="-80" r="30" ${o(C.cream, 5)}/>`,
  bolt: () => `<path d="M20 -110 L-60 10 L-6 10 L-30 110 L66 -20 L10 -20 L40 -110 Z" ${o(C.yellow)}/><path d="M-90 -60 L-70 -50 M90 40 L70 34 M-80 60 L-62 50" ${ln(6)}/>`,
  thermo: () => `<rect x="-22" y="-110" width="44" height="160" rx="22" ${o(C.cream)}/><circle cy="70" r="40" ${o(C.red)}/><rect x="-10" y="-60" width="20" height="120" ${o(C.red, 0)}/>
    ${[-80, -60, -40, -20, 0, 20].map((y) => `<path d="M22 ${y} L40 ${y}" ${ln(4)}/>`).join("")}<path d="M-14 50 L-14 -60" ${ln(3, C.white)}/>`,
  quake: () => `<path d="M-120 0 L-80 0 L-66 -30 L-50 40 L-30 -80 L-10 90 L10 -60 L28 50 L46 -30 L64 20 L80 0 L120 0" ${ln(12)}/><path d="M-120 0 L-80 0 L-66 -30 L-50 40 L-30 -80 L-10 90 L10 -60 L28 50 L46 -30 L64 20 L80 0 L120 0" ${ln(5, C.red)}/>
    <path d="M-110 70 L-70 70 L-90 100 Z M80 76 L110 60 L100 96 Z" ${o(C.brown, 4)}/>`,
  microscope: () => `<rect x="-80" y="70" width="160" height="22" rx="6" ${o(C.dark)}/><path d="M30 70 Q70 20 40 -40" ${ln(16)}/><path d="M30 70 Q70 20 40 -40" ${ln(8, C.grey)}/>
    <g transform="rotate(-30)"><rect x="-22" y="-120" width="44" height="110" rx="6" ${o(C.blue)}/><rect x="-14" y="-134" width="28" height="16" ${o(C.dark, 4)}/><rect x="-14" y="-12" width="28" height="22" ${o(C.grey, 4)}/></g>
    <rect x="-50" y="30" width="80" height="12" ${o(C.grey, 4)}/>`,
  bulb: () => `<circle cy="-30" r="70" ${o(C.yellow)}/><path d="M-36 30 L36 30 L30 74 L-30 74 Z" ${o(C.yellow)}/><rect x="-32" y="70" width="64" height="30" rx="6" ${o(C.grey)}/>
    <path d="M-30 82 L30 82 M-30 92 L30 92" ${ln(3)}/><path d="M-16 30 L-16 -20 L0 -4 L16 -20 L16 30" ${ln(5)}/><path d="M-40 -62 Q-30 -80 -10 -84" ${ln(6, C.white)}/>
    ${[[-100, -30], [100, -30], [0, -130], [-78, -102], [78, -102]].map(([x, y]) => `<path d="M${x * 0.8} ${y * 0.8} L${x} ${y}" ${ln(6)}/>`).join("")}`,
  question: () => `<text y="70" text-anchor="middle" font-family="Bangers, Impact, sans-serif" font-size="230" fill="${C.yellow}" stroke="${INK}" stroke-width="8" paint-order="stroke">?</text>`,
  calendar: () => `<rect x="-90" y="-80" width="180" height="170" rx="12" ${o(C.white)}/><rect x="-90" y="-80" width="180" height="46" rx="12" ${o(C.red)}/>
    <path d="M-50 -100 L-50 -64 M50 -100 L50 -64" ${ln(10)}/>${Array.from({ length: 12 }, (_, i) => `<rect x="${-70 + (i % 4) * 36}" y="${-20 + Math.floor(i / 4) * 34}" width="24" height="22" rx="3" ${o(i === 6 ? C.yellow : C.cream, 3)}/>`).join("")}`,
  clock: () => `<circle r="96" ${o(C.cream)}/><circle r="80" ${ln(3)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 -80 L0 -66" transform="rotate(${i * 30})" ${ln(5)}/>`).join("")}
    <path d="M0 0 L0 -56 M0 0 L40 20" ${ln(8)}/><circle r="8" fill="${INK}"/><path d="M-60 -110 L-90 -80 M60 -110 L90 -80" ${ln(10)}/>`,
  hourglass: () => `<rect x="-76" y="-110" width="152" height="20" rx="6" ${o(C.brown)}/><rect x="-76" y="90" width="152" height="20" rx="6" ${o(C.brown)}/>
    <path d="M-60 -90 L60 -90 Q60 -30 8 0 Q60 30 60 90 L-60 90 Q-60 30 -8 0 Q-60 -30 -60 -90 Z" ${o(C.sky)}/><path d="M-36 -50 L36 -50 Q20 -20 0 -4 Q-20 -20 -36 -50 Z M-50 88 Q0 40 50 88 Z" ${o(C.yellow, 4)}/><path d="M0 0 L0 60" ${ln(3)}/>`,
  chess: () => `<path d="M-60 90 L60 90 L50 60 L-50 60 Z" ${o(C.dark)}/><path d="M-40 60 L40 60 Q40 10 30 -10 Q60 -30 50 -60 Q30 -110 -20 -100 L-30 -116 L-40 -96 Q-70 -70 -60 -40 Q-50 -20 -20 -30 Q-40 0 -40 60 Z" ${o(C.dark)}/>
    <circle cx="10" cy="-66" r="7" fill="${C.white}"/><path d="M-10 -96 Q20 -90 34 -60" ${ln(4, C.grey)}/>`,
  cards: () => `<g transform="rotate(-14) translate(-36 0)"><rect x="-56" y="-80" width="112" height="160" rx="12" ${o(C.white)}/><path d="M0 -26 Q-30 -60 -40 -26 Q-40 0 0 30 Q40 0 40 -26 Q30 -60 0 -26 Z" ${o(C.red, 4)}/></g>
    <g transform="rotate(12) translate(40 0)"><rect x="-56" y="-80" width="112" height="160" rx="12" ${o(C.white)}/><path d="M0 -40 Q-40 0 -30 20 Q-14 34 -4 20 L-14 46 L14 46 L4 20 Q14 34 30 20 Q40 0 0 -40 Z" ${o(C.dark, 4)}/>
    <text x="-38" y="-50" font-family="Bangers, Impact, sans-serif" font-size="30" fill="${INK}">A</text></g>`,
  dice: () => `<rect x="-100" y="-40" width="100" height="100" rx="16" transform="rotate(-14 -50 10)" ${o(C.white)}/><rect x="10" y="-80" width="100" height="100" rx="16" transform="rotate(16 60 -30)" ${o(C.red)}/>
    ${[[-74, -6], [-50, 12], [-26, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${INK}"/>`).join("")}${[[40, -56], [82, -40], [36, -12], [78, 4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${C.white}" stroke="${INK}" stroke-width="3"/>`).join("")}`,
  book: () => `<path d="M0 -60 Q-60 -90 -116 -64 L-116 80 Q-60 56 0 84 Z" ${o(C.white)}/><path d="M0 -60 Q60 -90 116 -64 L116 80 Q60 56 0 84 Z" ${o(C.white)}/><path d="M0 -60 L0 84" ${ln(5)}/>
    ${[-36, -14, 8, 30].map((y) => `<path d="M-92 ${y - 6} Q-50 ${y - 22} -18 ${y - 4} M18 ${y - 4} Q50 ${y - 22} 92 ${y - 6}" ${ln(3)}/>`).join("")}<path d="M-116 80 Q-60 56 0 84 Q60 56 116 80 L116 96 Q60 74 0 100 Q-60 74 -116 96 Z" ${o(C.red, 5)}/>`,
  bird: () => `<path d="M-90 20 Q-40 -60 30 -40 Q70 -80 100 -60 Q80 -40 70 -10 Q60 40 0 50 Q-40 54 -90 20 Z" ${o(C.dark)}/><path d="M-20 0 Q20 -60 60 -40 Q30 10 -20 0 Z" ${o("#44444c", 5)}/>
    <path d="M96 -58 L124 -50 L98 -44 Z" ${o(C.yellow, 4)}/><circle cx="82" cy="-56" r="5" fill="${C.white}"/><path d="M-10 50 L-20 84 M20 48 L16 84" ${ln(5)}/>`,
  paw: () => `<ellipse cy="36" rx="54" ry="44" ${o(C.brown)}/>${[[-62, -24], [-24, -66], [24, -66], [62, -24]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="22" ry="28" ${o(C.brown)}/>`).join("")}`,
  spider: () => `<path d="M0 -120 L0 -40" ${ln(3)}/>${[-1, 1].map((s) => [-30, -10, 10, 30].map((y, i) => `<path d="M0 ${y / 2} Q${s * 60} ${y - 40} ${s * (100 - i * 6)} ${y + 30}" ${ln(7)}/>`).join("")).join("")}
    <ellipse cy="10" rx="40" ry="46" ${o(C.dark)}/><circle cy="-40" r="26" ${o(C.dark)}/><circle cx="-10" cy="-44" r="6" fill="${C.white}"/><circle cx="10" cy="-44" r="6" fill="${C.white}"/>`,
  palette: () => `<path d="M0 -90 Q100 -90 110 -10 Q116 50 60 50 Q30 50 34 76 Q36 100 0 96 Q-110 90 -110 0 Q-110 -90 0 -90 Z" ${o("#e8c48a")}/>
    ${[[-60, -40, C.red], [-14, -60, C.yellow], [40, -50, C.blue], [-70, 20, C.green], [70, 0, C.purple]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="17" ${o(c, 4)}/>`).join("")}<ellipse cx="-20" cy="50" rx="20" ry="14" ${o("#fff6d8", 4)}/>
    <path d="M40 120 L100 -10" ${ln(14)}/><path d="M40 120 L100 -10" ${ln(7, C.brown)}/><path d="M100 -10 L112 -36 L94 -26 Z" ${o(C.red, 4)}/>`,
  gem: () => `<path d="M-90 -30 L-50 -80 L50 -80 L90 -30 L0 90 Z" ${o(C.sky)}/><path d="M-90 -30 L90 -30 M-50 -80 L-24 -30 L0 -80 L24 -30 L50 -80 M-24 -30 L0 90 L24 -30" ${ln(4)}/>
    <path d="M-60 -60 L-50 -70" ${ln(6, C.white)}/>${[[-100, -90], [100, -100], [110, 40]].map(([x, y]) => `<path d="M${x} ${y - 14} L${x + 4} ${y - 4} L${x + 14} ${y} L${x + 4} ${y + 4} L${x} ${y + 14} L${x - 4} ${y + 4} L${x - 14} ${y} L${x - 4} ${y - 4} Z" ${o(C.yellow, 3)}/>`).join("")}`,
  cup: () => `<path d="M-70 -40 L70 -40 L56 80 L-56 80 Z" ${o(C.white)}/><path d="M66 -10 Q110 -10 104 24 Q98 52 60 48" ${ln(12)}/><path d="M66 -10 Q110 -10 104 24 Q98 52 60 48" ${ln(5, C.white)}/>
    <rect x="-66" y="0" width="128" height="34" fill="${C.brown}" stroke="${INK}" stroke-width="5"/><path d="M-30 -60 Q-44 -80 -30 -100 M0 -56 Q-14 -80 0 -104 M30 -60 Q16 -80 30 -100" ${ln(5)}/>`,
  fruit: () => `<path d="M0 -100 Q60 -100 70 0 Q76 90 0 96 Q-76 90 -70 0 Q-60 -100 0 -100 Z" ${o(C.green)}/><path d="M0 -76 Q46 -74 50 4 Q54 70 0 74 Q-54 70 -50 4 Q-46 -74 0 -76 Z" ${o("#d8ec8a", 4)}/><circle cy="20" r="30" ${o(C.brown, 5)}/>`,
  ball: () => `<circle r="96" ${o(C.white)}/><path d="M0 -30 L29 -9 L18 25 L-18 25 L-29 -9 Z" fill="${INK}"/>${[0, 72, 144, 216, 288].map((a) => `<path d="M0 -30 L0 -70 M0 -96 L0 -70 L36 -60" transform="rotate(${a})" ${ln(5)}/><path d="M-20 -94 L0 -96 L20 -94 L22 -76 L0 -70 L-22 -76 Z" transform="rotate(${a + 36})" fill="${INK}"/>`).join("")}
    <path d="M-150 -40 L-110 -36 M-150 0 L-104 0 M-150 40 L-110 36" ${ln(6)}/>`,
  rugby: () => `<path d="M-40 120 L-40 -110 M40 120 L40 -110 M-40 20 L40 20" ${ln(12)}/><path d="M-40 120 L-40 -110 M40 120 L40 -110 M-40 20 L40 20" ${ln(5, C.white)}/>
    <g transform="translate(40 -50) rotate(-35)"><ellipse rx="56" ry="34" ${o(C.cream)}/><path d="M-18 0 L18 0 M-10 -7 L-10 7 M0 -7 L0 7 M10 -7 L10 7" ${ln(4)}/></g><path d="M-60 0 Q-20 -40 0 -46 M-70 -24 Q-36 -60 -12 -66" ${ln(5)}/>`,
  tennis: () => `<g transform="rotate(-35)"><ellipse cy="-40" rx="56" ry="70" ${o(C.white, 8)}/>${[-30, -10, 10, 30].map((x) => `<path d="M${x} ${-104 + Math.abs(x)} L${x} ${24 - Math.abs(x)}" ${ln(2.5)}/>`).join("")}${[-80, -60, -40, -20, 0].map((y) => `<path d="M-50 ${y} L50 ${y}" ${ln(2.5)}/>`).join("")}
    <ellipse cy="-40" rx="56" ry="70" ${ln(9, C.red)}/><ellipse cy="-40" rx="56" ry="70" ${ln(3)}/><rect x="-10" y="30" width="20" height="84" rx="6" ${o(C.dark)}/></g>
    <circle cx="70" cy="40" r="30" ${o("#d8f04a")}/><path d="M44 26 Q70 40 96 26 M44 54 Q70 40 96 54" ${ln(4, C.white)}/>`,
  golf: () => `<ellipse cy="80" rx="110" ry="24" ${o(C.green)}/><ellipse cx="-10" cy="80" rx="24" ry="7" fill="${INK}"/><path d="M-10 80 L-10 -110" ${ln(7)}/><path d="M-10 -110 L70 -86 L-10 -60 Z" ${o(C.red)}/>
    <circle cx="60" cy="56" r="20" ${o(C.white, 5)}/><circle cx="54" cy="52" r="2.5" fill="${INK}"/><circle cx="64" cy="60" r="2.5" fill="${INK}"/><circle cx="66" cy="48" r="2.5" fill="${INK}"/>`,
  cricket: () => `<g transform="rotate(30)"><rect x="-22" y="-60" width="44" height="150" rx="10" ${o("#e8c48a")}/><rect x="-8" y="-120" width="16" height="64" rx="6" ${o(C.dark)}/></g>
    <circle cx="-60" cy="40" r="30" ${o(C.red)}/><path d="M-84 28 Q-60 44 -36 28" ${ln(4, C.white)}/>${[-100, -86, -72].map((x) => `<path d="M${x + 180} 100 L${x + 180} -10" ${ln(6)}/>`).join("")}<path d="M76 -12 L116 -12" ${ln(6)}/>`,
  basket: () => `<rect x="-90" y="-110" width="180" height="110" rx="6" ${o(C.white)}/><rect x="-36" y="-70" width="72" height="50" ${ln(5, C.red)}/><ellipse cy="-6" rx="50" ry="12" ${ln(8, C.orange)}/><ellipse cy="-6" rx="50" ry="12" ${ln(3)}/>
    <path d="M-46 0 L-30 60 L30 60 L46 0 M-20 0 L-12 60 M20 0 L12 60 M-38 30 L38 30" ${ln(3)}/><circle cx="60" cy="60" r="40" ${o(C.orange)}/><path d="M20 60 L100 60 M60 20 L60 100 M32 30 Q60 60 32 90 M88 30 Q60 60 88 90" ${ln(4)}/>`,
  bike: () => `<circle cx="-62" cy="40" r="50" ${ln(8)}/><circle cx="62" cy="40" r="50" ${ln(8)}/><circle cx="-62" cy="40" r="6" fill="${INK}"/><circle cx="62" cy="40" r="6" fill="${INK}"/>
    <path d="M-62 40 L-10 40 L30 -30 L-30 -30 Z M-10 40 L-34 -50 M30 -30 L62 40 M24 -50 L40 -50 L30 -30" ${ln(12)}/><path d="M-62 40 L-10 40 L30 -30 L-30 -30 Z M-10 40 L-34 -50 M30 -30 L62 40" ${ln(5, C.yellow)}/><path d="M-50 -54 L-18 -54" ${ln(10)}/>`,
  horse: () => `<path d="M-90 40 Q-100 -20 -40 -30 L30 -30 Q40 -80 70 -96 L80 -110 L86 -92 Q116 -70 110 -50 L90 -44 Q70 -50 66 -30 Q74 20 50 40 L50 100 L34 100 L30 50 L-50 50 L-56 100 L-72 100 L-70 50 Q-90 50 -90 40 Z" ${o(C.brown)}/>
    <path d="M-90 0 Q-120 0 -116 50" ${ln(10)}/><path d="M40 -66 Q60 -90 76 -80" ${ln(8)}/><circle cx="86" cy="-72" r="4" fill="${INK}"/><rect x="-36" y="-50" width="50" height="24" rx="6" ${o(C.red, 4)}/><text x="-11" y="-30" text-anchor="middle" font-family="Bangers, Impact" font-size="20" fill="${C.white}">7</text>`,
  darts: () => `<circle r="96" ${o(C.dark)}/><circle r="76" ${o(C.cream, 4)}/><circle r="52" ${o(C.red, 4)}/><circle r="30" ${o(C.cream, 4)}/><circle r="12" ${o(C.green, 4)}/>
    ${Array.from({ length: 10 }, (_, i) => `<path d="M0 -96 L0 -30" transform="rotate(${i * 36 + 18})" ${ln(2)}/>`).join("")}<g transform="translate(6 -4) rotate(-40)"><path d="M0 0 L0 -110" ${ln(6)}/><path d="M0 -110 L-14 -136 L0 -126 L14 -136 Z" ${o(C.yellow, 4)}/></g>`,
  pool: () => `<circle r="92" ${o(C.dark)}/><circle cx="-10" cy="-10" r="40" ${o(C.white, 4)}/><text x="-10" y="6" text-anchor="middle" font-family="Bangers, Impact" font-size="48" fill="${INK}">8</text><path d="M-56 -50 Q-40 -70 -16 -76" ${ln(6, "#55555e")}/>
    <path d="M-150 120 L-70 50" ${ln(14)}/><path d="M-150 120 L-70 50" ${ln(7, "#e8c48a")}/>`,
  medal: () => `<path d="M-50 -110 L-10 -10 M50 -110 L10 -10" ${ln(30)}/><path d="M-50 -110 L-10 -10" ${ln(20, C.blue)}/><path d="M50 -110 L10 -10" ${ln(20, C.red)}/><circle cy="40" r="62" ${o(C.gold)}/><circle cy="40" r="44" ${ln(4)}/>
    <path d="M0 10 L9 30 L30 32 L14 46 L19 68 L0 56 L-19 68 L-14 46 L-30 32 L-9 30 Z" ${o(C.yellow, 4)}/>`,
  rings: () => `${[[-70, -16, C.blue], [0, -16, INK], [70, -16, C.red], [-35, 20, C.yellow], [35, 20, C.green]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="36" ${ln(14)}/><circle cx="${x}" cy="${y}" r="36" ${ln(7, c === INK ? "#55555e" : c)}/>`).join("")}`,
  trophy: () => `<path d="M-60 -100 L60 -100 L60 -40 Q60 30 0 40 Q-60 30 -60 -40 Z" ${o(C.gold)}/><path d="M-60 -80 Q-110 -80 -100 -36 Q-90 0 -50 0 M60 -80 Q110 -80 100 -36 Q90 0 50 0" ${ln(10)}/><path d="M-60 -80 Q-110 -80 -100 -36 Q-90 0 -50 0 M60 -80 Q110 -80 100 -36 Q90 0 50 0" ${ln(4, C.gold)}/>
    <rect x="-14" y="40" width="28" height="30" ${o(C.gold)}/><rect x="-56" y="68" width="112" height="32" rx="5" ${o(C.dark)}/><path d="M-30 -80 L-30 -40" ${ln(6, C.white)}/><path d="M0 -84 L8 -66 L28 -64 L12 -52 L18 -32 L0 -44 L-18 -32 L-12 -52 L-28 -64 L-8 -66 Z" ${o(C.yellow, 3)}/>`,
  stopwatch: () => `<circle cy="16" r="90" ${o(C.cream)}/><rect x="-18" y="-100" width="36" height="24" rx="4" ${o(C.red)}/><path d="M60 -56 L80 -76" ${ln(10)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 -56 L0 -44" transform="translate(0 16) rotate(${i * 30})" ${ln(4)}/>`).join("")}
    <path d="M0 16 L30 -40" ${ln(7, C.red)}/><circle cy="16" r="8" fill="${INK}"/><path d="M-150 -10 L-104 -10 M-150 30 L-110 30 M-140 70 L-104 60" ${ln(6)}/>`,
  curling: () => `<ellipse cy="40" rx="100" ry="40" ${o(C.grey)}/><path d="M-100 40 L-100 10 Q0 -40 100 10 L100 40" ${o(C.grey)}/><ellipse cy="10" rx="100" ry="40" ${o(C.red)}/><ellipse cy="8" rx="70" ry="24" ${o("#d0d0d6", 4)}/>
    <path d="M-30 4 L-30 -40 L60 -40" ${ln(16)}/><path d="M-30 4 L-30 -40 L60 -40" ${ln(8, C.yellow)}/>`,
  baseball: () => `<circle r="90" ${o(C.white)}/><path d="M-60 -66 Q-20 0 -60 66 M60 -66 Q20 0 60 66" ${ln(4, C.red)}/>${Array.from({ length: 7 }, (_, i) => { const y = -48 + i * 16; return `<path d="M${-46 + Math.abs(y) * 0.3} ${y} l-10 -4 M${46 - Math.abs(y) * 0.3} ${y} l10 -4" ${ln(3, C.red)}/>`; }).join("")}
    <path d="M-150 120 L-60 30" ${ln(22)}/><path d="M-150 120 L-60 30" ${ln(13, "#e8c48a")}/>`,
  note: () => `<path d="M-40 70 L-40 -70 L80 -100 L80 40" ${ln(16)}/><path d="M-40 -70 L80 -100 L80 -60 L-40 -30 Z" ${o(INK)}/>
    <ellipse cx="-66" cy="70" rx="34" ry="26" transform="rotate(-20 -66 70)" ${o(C.purple)}/><ellipse cx="54" cy="40" rx="34" ry="26" transform="rotate(-20 54 40)" ${o(C.purple)}/>`,
  guitar: () => `<g transform="rotate(30)"><path d="M0 0 Q-60 -4 -60 40 Q-60 70 -36 76 Q-70 90 -64 120 Q-56 150 0 150 Q56 150 64 120 Q70 90 36 76 Q60 70 60 40 Q60 -4 0 0 Z" transform="translate(0 -50)" ${o(C.red)}/>
    <circle cy="30" r="18" fill="${INK}"/><rect x="-10" y="-160" width="20" height="170" ${o(C.brown, 5)}/><rect x="-16" y="-184" width="32" height="34" rx="6" ${o(C.dark, 5)}/><rect x="-30" y="66" width="60" height="10" fill="${INK}"/>
    ${[-6, -2, 2, 6].map((x) => `<path d="M${x} -150 L${x} 70" stroke="${C.white}" stroke-width="1.4"/>`).join("")}</g>`,
  piano: () => `<rect x="-120" y="-60" width="240" height="130" rx="8" ${o(C.white)}/>${Array.from({ length: 7 }, (_, i) => `<path d="M${-120 + (i + 1) * 30} -60 L${-120 + (i + 1) * 30} 70" ${ln(4)}/>`).join("")}
    ${[0, 1, 3, 4, 5].map((i) => `<rect x="${-120 + (i + 1) * 30 - 10}" y="-60" width="20" height="74" ${o(INK, 3)}/>`).join("")}<path d="M-60 -100 L-60 -140 L-24 -150 L-24 -110" ${ln(6)}/><ellipse cx="-70" cy="-100" rx="14" ry="10" fill="${INK}"/><ellipse cx="-34" cy="-110" rx="14" ry="10" fill="${INK}"/>`,
  mic: () => `<rect x="-40" y="-110" width="80" height="120" rx="40" ${o(C.grey)}/>${[-86, -66, -46, -26].map((y) => `<path d="M-36 ${y} L36 ${y}" ${ln(3)}/>`).join("")}<path d="M-60 -20 Q-60 50 0 50 Q60 50 60 -20" ${ln(10)}/>
    <path d="M0 50 L0 96 M-44 100 L44 100" ${ln(10)}/><path d="M-100 -100 L-80 -84 M100 -100 L80 -84 M-114 -40 L-90 -40 M114 -40 L90 -40" ${ln(6)}/>`,
  trumpet: () => `<path d="M-120 -6 L20 -6 L110 -60 L110 60 L20 6 L-120 6 Z" ${o(C.gold)}/><ellipse cx="110" rx="16" ry="60" ${o("#c9952a")}/><rect x="-130" y="-12" width="16" height="24" rx="4" ${o(C.dark, 4)}/>
    ${[-50, -24, 2].map((x) => `<rect x="${x}" y="-40" width="14" height="34" ${o(C.gold, 4)}/><rect x="${x - 3}" y="-50" width="20" height="10" rx="3" ${o(C.cream, 3)}/>`).join("")}<path d="M-70 6 Q-70 40 -10 40 Q40 40 40 6" ${ln(8)}/><path d="M-70 6 Q-70 40 -10 40 Q40 40 40 6" ${ln(3, C.gold)}/>`,
  vinyl: () => `<circle r="100" ${o(C.dark)}/><circle r="76" ${ln(2, "#55555e")}/><circle r="56" ${ln(2, "#55555e")}/><circle r="34" ${o(C.red, 4)}/><circle r="6" fill="${INK}"/><path d="M-70 -50 Q-50 -76 -20 -84" ${ln(6, "#77777f")}/>
    <path d="M110 -110 L70 -10" ${ln(10)}/><path d="M110 -110 L70 -10" ${ln(4, C.grey)}/><rect x="56" y="-20" width="26" height="18" rx="3" ${o(C.grey, 4)}/>`,
  staff: () => `${[-40, -20, 0, 20, 40].map((y) => `<path d="M-120 ${y} L120 ${y}" ${ln(4)}/>`).join("")}<path d="M-90 60 Q-120 20 -96 -20 Q-70 -60 -84 -90 Q-100 -70 -88 -10 Q-80 50 -70 60 Q-60 80 -84 86" ${ln(8, C.purple)}/>
    ${[[-30, 10], [10, -10], [50, 20], [90, 0]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="10" transform="rotate(-20 ${x} ${y})" fill="${INK}"/><path d="M${x + 11} ${y - 2} L${x + 11} ${y - 52}" ${ln(4)}/>`).join("")}`,
  clapper: () => `<rect x="-100" y="-20" width="200" height="110" rx="8" ${o(C.dark)}/><path d="M-100 -26 L96 -76 L104 -46 L-92 4 Z" ${o(C.white)}/>
    ${[-70, -26, 18, 62].map((x, i) => `<path d="M${x} ${-18 - i * 11} L${x + 22} ${-26 - i * 11} L${x + 30} ${-2 - i * 11} L${x + 8} ${6 - i * 11} Z" fill="${INK}"/>`).join("")}
    <path d="M-80 20 L80 20 M-80 50 L20 50" ${ln(4, C.white)}/><text x="60" y="70" text-anchor="middle" font-family="Bangers, Impact" font-size="34" fill="${C.yellow}">TAKE 1</text>`,
  reel: () => `<circle r="96" ${o(C.grey)}/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-52" r="22" transform="rotate(${a})" ${o(C.dark, 4)}/>`).join("")}<circle r="14" ${o(C.dark, 4)}/>
    <path d="M90 40 Q140 60 140 110 L60 110" ${ln(30)}/><path d="M90 40 Q140 60 140 110 L60 110" ${ln(20, C.dark)}/>`,
  popcorn: () => `${[[-50, -60], [-14, -84], [24, -70], [56, -50], [-30, -40], [10, -46], [40, -30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26" ${o(C.cream, 5)}/>`).join("")}
    <path d="M-80 -30 L80 -30 L60 100 L-60 100 Z" ${o(C.white)}/>${[-50, -16, 18, 50].map((x, i) => `<path d="M${x - 8} -30 L${x + 8} -30 L${x * 0.8 + 6} 100 L${x * 0.8 - 6} 100 Z" fill="${C.red}"/>`).join("")}<path d="M-80 -30 L80 -30 L60 100 L-60 100 Z" ${ln(6)}/>`,
  tv: () => `<rect x="-110" y="-70" width="220" height="150" rx="16" ${o(C.brown)}/><rect x="-92" y="-54" width="150" height="116" rx="12" ${o(C.sky)}/><path d="M-70 -30 Q-60 -44 -40 -46" ${ln(6, C.white)}/>
    <circle cx="84" cy="-30" r="10" ${o(C.cream, 4)}/><circle cx="84" cy="4" r="10" ${o(C.cream, 4)}/><path d="M-30 -70 L-70 -120 M30 -70 L60 -120" ${ln(5)}/><path d="M-80 80 L-90 100 M80 80 L90 100" ${ln(8)}/>`,
  oscar: () => `<rect x="-60" y="70" width="120" height="34" rx="5" ${o(C.dark)}/><rect x="-36" y="50" width="72" height="22" ${o(C.dark)}/>
    <path d="M-16 50 L-20 -10 Q-34 -20 -26 -50 L-14 -60 Q-20 -76 0 -90 Q20 -76 14 -60 L26 -50 Q34 -20 20 -10 L16 50 Z" ${o(C.gold)}/><circle cy="-100" r="16" ${o(C.gold)}/><path d="M-6 -40 L-6 40" ${ln(3, C.yellow)}/>
    ${[[-90, -60], [90, -80], [80, 20], [-86, 30]].map(([x, y]) => `<path d="M${x} ${y - 14} L${x + 4} ${y - 4} L${x + 14} ${y} L${x + 4} ${y + 4} L${x} ${y + 14} L${x - 4} ${y + 4} L${x - 14} ${y} L${x - 4} ${y - 4} Z" ${o(C.yellow, 3)}/>`).join("")}`,
  wizard: () => `<path d="M-110 70 Q0 40 110 70 Q100 96 0 90 Q-100 96 -110 70 Z" ${o(C.purple)}/><path d="M-60 66 L10 -110 Q30 -100 30 -80 L60 64 Z" ${o(C.purple)}/><path d="M-52 46 Q6 30 56 44 L60 64 Q0 50 -58 62 Z" ${o(C.gold, 4)}/>
    ${[[0, -30], [24, 10], [-24, 20]].map(([x, y]) => `<path d="M${x} ${y - 10} L${x + 3} ${y - 3} L${x + 10} ${y} L${x + 3} ${y + 3} L${x} ${y + 10} L${x - 3} ${y + 3} L${x - 10} ${y} L${x - 3} ${y - 3} Z" fill="${C.yellow}"/>`).join("")}<path d="M60 -60 L80 -40 M90 -80 L96 -70" ${ln(5)}/>`,
  masks: () => `<g transform="rotate(-14) translate(-40 0)"><path d="M-56 -60 Q0 -80 56 -60 Q60 30 0 66 Q-60 30 -56 -60 Z" ${o(C.yellow)}/><path d="M-30 -26 q10 -12 20 0 M10 -26 q10 -12 20 0 M-26 16 Q0 44 26 16" ${ln(6)}/></g>
    <g transform="rotate(14) translate(50 10)"><path d="M-56 -60 Q0 -80 56 -60 Q60 30 0 66 Q-60 30 -56 -60 Z" ${o(C.sky)}/><path d="M-30 -20 q10 12 20 0 M10 -20 q10 12 20 0 M-26 36 Q0 10 26 36" ${ln(6)}/></g>`,
  pill: () => `<g transform="rotate(-30) translate(0 -40)"><rect x="-80" y="-26" width="160" height="52" rx="26" ${o(C.red)}/><path d="M0 -26 L0 26" ${ln(5)}/><path d="M0 -26 L54 -26 Q80 -26 80 0 Q80 26 54 26 L0 26 Z" ${o(C.white)}/></g>
    <g transform="rotate(20) translate(10 56)"><rect x="-80" y="-26" width="160" height="52" rx="26" ${o(C.blue)}/><path d="M0 -26 L54 -26 Q80 -26 80 0 Q80 26 54 26 L0 26 Z" ${o(C.white)}/></g>`,
  shark: () => `<path d="M-120 60 q20 -20 40 0 t40 0 t40 0 t40 0 t40 0 t40 0" ${ln(8)}/><path d="M-50 54 Q0 -30 10 -110 Q60 -40 60 54 Z" ${o(C.grey)}/><path d="M-120 90 q20 -20 40 0 t40 0 t40 0 t40 0 t40 0 t40 0" ${ln(6)}/>`,
  hat: () => `<path d="M-120 30 Q-110 60 -60 50 Q0 70 60 50 Q110 60 120 30 Q90 40 60 30 L50 -50 Q40 -70 0 -60 Q-40 -70 -50 -50 L-60 30 Q-90 40 -120 30 Z" ${o(C.brown)}/><path d="M-56 8 Q0 22 56 8 L58 26 Q0 40 -58 26 Z" ${o(C.dark, 4)}/>
    <path d="M0 -60 L0 -40" ${ln(5)}/>`,
  flame: () => `<path d="M0 110 Q-90 100 -80 20 Q-74 -30 -40 -60 Q-40 -20 -20 -10 Q-30 -70 20 -110 Q20 -50 50 -30 Q60 -50 56 -70 Q100 -20 90 30 Q80 100 0 110 Z" ${o(C.orange)}/><path d="M0 100 Q-46 90 -40 40 Q-30 10 -10 0 Q-6 30 14 30 Q20 0 30 -10 Q50 30 44 60 Q36 96 0 100 Z" ${o(C.yellow, 4)}/>`,
  slipper: () => `<path d="M-110 40 Q-120 -10 -70 -10 Q-30 -10 0 20 Q30 40 80 30 Q120 26 116 60 Q110 80 60 80 L-90 80 Q-110 76 -110 40 Z" ${o(C.red)}/><path d="M-110 60 L116 60" ${ln(5)}/>
    ${[[-70, 20], [-40, 40], [-10, 46], [20, 52], [50, 50], [-90, 44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${C.white}"/>`).join("")}<path d="M-46 -10 L-56 -40 L-30 -24 L-40 -54" ${ln(5, C.yellow)}/>`,
  fish: () => `<path d="M-90 0 Q-40 -70 40 -40 L110 -80 L96 0 L110 80 L40 40 Q-40 70 -90 0 Z" ${o(C.orange)}/><path d="M-10 -50 Q-20 0 -10 50 M20 -46 Q10 0 20 46" ${ln(4)}/>
    <circle cx="-54" cy="-10" r="10" ${o(C.white, 4)}/><circle cx="-52" cy="-9" r="4" fill="${INK}"/><path d="M-86 10 Q-76 16 -70 10" ${ln(4)}/>
    ${[[-110, -60, 10], [-130, -96, 7], [-112, -124, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${o(C.sky, 3)}/>`).join("")}`,
  dino: () => `<path d="M-110 70 Q-80 40 -60 40 L-40 -20 Q-30 -80 20 -90 Q80 -96 100 -60 Q110 -40 80 -36 L30 -40 Q20 -20 30 20 Q60 40 60 80 L40 80 L30 50 L-20 50 L-30 80 L-50 80 L-50 56 Q-90 70 -110 70 Z" ${o(C.green)}/>
    <circle cx="44" cy="-66" r="6" fill="${INK}"/><path d="M70 -40 L74 -30 L80 -40 L86 -30 L92 -40" ${ln(3, C.white)}/>`,
};

/* ---------- Which drawing: first rule whose words appear in the question ---------- */
const RULES = [
  ["chess", /chess|'castle'/i], ["cards", /playing card|\bcards?\b|poker|suicide king/i], ["bolt", /lightning|thunder/i], ["fish", /goldfish|\bfish/i],
  ["stopwatch", /\b\d+ ?m\b|sprint|world record|usain/i], ["rocket", /star wars|darth|jedi/i], ["paw", /\bpig\b/i], ["mountain", /machu picchu/i],
  ["fruit", /honey|banana|strawberr|avocado|guacamole/i], ["book", /printing|printed|\bnovel|\bpoem/i], ["medal", /nobel|prize/i],
  ["scroll", /prime minister|president|parliament/i], ["bone", /black death|plague/i], ["crown", /napoleon/i],
  ["iceberg", /iceberg|titanic/i], ["shark", /\bjaws\b|shark/i], ["pill", /matrix|\bpill/i], ["wizard", /wizard|hogwarts|harry potter|witch/i],
  ["slipper", /slipper|wizard of oz|\bshoe/i], ["masks", /joker|theatre|comedy|tragedy|villain/i], ["oscar", /academy award|oscar|best (actor|actress|picture|animated)/i],
  ["hat", /toy story|woody|cowboy|western/i], ["flame", /dragon|game of thrones|fire\b|flame/i], ["dino", /dinosaur|jurassic|fossil/i],
  ["tv", /\btv\b|series|sitcom|soap|episode|television|friends'/i], ["popcorn", /blockbuster|cinema|box office|popcorn/i],
  ["cricket", /cricket|\bashes\b|wicket|innings/i], ["rugby", /rugby|\btry\b|\bafl\b|league/i], ["tennis", /tennis|grand slam|wimbledon|racket|\bclay\b/i],
  ["golf", /golf|\bholes?\b|\bclubs?\b|\bpar\b/i], ["basket", /basketball|slam dunk|\bhoop|netball|nba/i], ["bike", /tour de france|cycl|bicycle|\bbike/i],
  ["horse", /horse|race that stops|melbourne cup|jockey|derby/i], ["darts", /darts?\b|bullseye|target/i], ["pool", /snooker|billiard|\bpool\b|\bbreak\b/i],
  ["curling", /curling|\bstone\b.*\bsheet\b|'stone'/i], ["baseball", /baseball|strikes?\b|home run/i], ["ball", /soccer|football|fifa|world cups?\b|goal/i],
  ["rings", /olympic/i], ["medal", /medal|decathlon|marathon|athlet|sprint|champion/i], ["stopwatch", /fastest|record time|\brace\b|\bkilomet/i],
  ["guitar", /guitar|grunge|rock|\bband\b|strings|bass\b|kurt cobain|ac\/dc|beatles/i], ["piano", /piano|keys|composer|composed|beethoven|mozart|symphony|hearing/i],
  ["trumpet", /trumpet|brass|trombone|slide|oboe|louis armstrong|jazz|instrument|saxophone/i], ["staff", /staff|tempo|forte|sheet music|octave|semitone|quartet|swan lake|four seasons|notes?\b/i],
  ["mic", /\bsing(er|ers|ing|s)?\b|voice|vocal|rapper|karaoke|eurovision|cappella|king of pop|queen of soul|reggae|festival|freddie|elvis/i],
  ["vinyl", /album|record (label|deal|player)|vinyl|released|hit single|hit song|single\b|chart|streaming|song|music/i],
  ["clapper", /film|movie|directed|director|actor|actress|played|voiced|star wars|disney|animated/i],
  ["rocket", /space|astronaut|rocket|nasa|walk on the moon|orbit/i], ["moon", /\bmoon\b|lunar/i], ["planet", /planet|jupiter|saturn|mars\b|venus|neptune|uranus|mercury|pluto|solar system|pandora/i],
  ["sun", /\bsun\b|\bstar\b|sunshine|sunlight|light year/i], ["volcano", /volcan|vesuvius|erupt|lava|pompeii/i], ["quake", /earthquake|seism/i],
  ["wall", /\bwall\b|berlin/i], ["pyramid", /egypt|pharaoh|pyramid|tomb|sphinx/i], ["crown", /\bkings?\b|\bqueens?\b|monarch|emperor|empress|prince|royal|throne|crown|suleiman|caesar|empire|dynasty/i],
  ["castle", /castle|medieval|knight|1066|hastings/i], ["swords", /battle|war\b|wars\b|army|soldier|invasion|treaty|missile|conflict/i],
  ["sail", /pilgrim|mayflower|sail|explorer|expedition|voyage|columbus|\bcook\b|\bpole\b/i], ["ship", /\bship|boat|navy/i],
  ["temple", /ancient|wonder|roman|greek|rome|athens|colossus|civilisation/i], ["scroll", /magna carta|manifesto|charter|declaration|law|constitution|vote|signed|sealed/i],
  ["palette", /paint|painted|artist|sistine|ceiling|\bart\b|colou?r|mix/i], ["octopus", /octopus|squid/i], ["bat", /\bbats?\b|mammal|flight/i],
  ["spider", /spider|arachn/i], ["bird", /bird|crow|eagle|owl|feather|penguin/i], ["paw", /animal|kangaroo|joey|dog|cat\b|pig|lion|tiger|bear|whale|elephant/i],
  ["heart", /heart|blood|organ|pump/i], ["bone", /bone|skeleton|skull/i], ["dna", /dna|\bgenes?\b|\bcells?\b|vitamin|skin/i], ["leaf", /plant|leaf|photosynth|tree|flower|seed/i],
  ["thermo", /temperature|degree|boil|freez|celsius|fahrenheit|absolute zero|hottest|coldest/i],
  ["atom", /atom|particle|electron|proton|neutron|nuclear|relativity|einstein|physics|speed of light/i], ["bolt", /electric|resistance|volt|energy|power/i], ["flask", /chemical|element|\bgas\b|acid|chemistry|symbol|h2o|oxygen|hydrogen/i],
  ["microscope", /scien|study of|experiment|discover/i], ["mountain", /mountain|everest|andes|kilimanjaro|alps|\bpeak|uluru|highest|kosciuszko/i],
  ["river", /river|lake|ocean|\bsea\b|strait|coast|harbour|nile|danube|thames|amazon/i], ["island", /island|tasmania|beach|tropical/i], ["cactus", /desert|sahara/i],
  ["city", /capital|city|town|london|tokyo|paris|new york/i], ["globe", /country|countries|world|continent|nation|population|border|state\b|territory/i],
  ["compass", /north|south|east|west|map\b|latitude|direction/i], ["chess", /chess|checkmate|castle\b/i], ["cards", /card|poker|deck|\bace\b/i],
  ["dice", /dice|game\b|monopoly|backgammon|board game/i], ["gem", /diamond|\bgold\b|jewel|\bgem|hardest|wedding|anniversary|\bring\b/i],
  ["cup", /coffee|tea\b|cafe|central perk/i], ["fruit", /ingredient|fruit|food|\beat\b|cooking|vegetable|berr/i],
  ["calendar", /\byears?\b|days?\b|month|leap|date|week|decade|century|millennium|fortnight|1[0-9]{3}|20[0-9]{2}/i], ["clock", /minute|hour|clock|o'clock|time/i],
  ["book", /word|language|letter|alphabet|spell|book|novel|wrote|written|read|poem|author|stand for/i],
];
const FALLBACK = {
  general: ["bulb", "question", "book", "dice"], history: ["scroll", "temple", "crown", "hourglass"], science: ["atom", "flask", "microscope", "bulb"],
  geography: ["globe", "compass", "mountain", "city"], sport: ["trophy", "stopwatch", "medal", "ball"], music: ["note", "vinyl", "mic", "guitar"],
  screen: ["clapper", "reel", "popcorn", "oscar"], mixed: ["question", "bulb", "dice", "globe"],
};
const WORDS = {
  general: ["HMM...", "THINK!", "WHAT?!", "QUICK!", "OOH!"], history: ["MEANWHILE...", "LONG AGO...", "HISTORIC!", "BACK THEN..."],
  science: ["EUREKA!", "ZAP!", "FIZZ!", "BOOM!", "WHOA!"], geography: ["WHERE?!", "FAR AWAY...", "MEANWHILE...", "WOW!"],
  sport: ["WHAM!", "KAPOW!", "GO!", "THWACK!", "YES!"], music: ["LA LA!", "TA-DA!", "ROCK ON!", "WOW!", "ENCORE!"],
  screen: ["ACTION!", "CUT!", "ROLL IT!", "SCENE!", "LIGHTS!"], mixed: ["HMM...", "WHAT?!", "WOW!", "QUICK!"],
};
/* Panel colours by subject: [background, halftone dots, burst]. */
const THEME = {
  general: ["#e8b84a", "#b8862a", "#fff2c4"], history: ["#c8475b", "#8e2738", "#ffd9c4"], geography: ["#4f9fd8", "#2a6aa8", "#d8efff"],
  music: ["#9b7be0", "#6a4cb0", "#efe4ff"], science: ["#4fb39a", "#2a8068", "#d8fff0"], sport: ["#e08a4a", "#a85a22", "#ffe6cc"],
  screen: ["#e07fb3", "#a84a80", "#ffe0f0"], mixed: ["#e7c46b", "#b08e30", "#fff4cf"],
};

const hash = (s) => { let x = 7; for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) >>> 0; return x; };

/** Which drawing a question gets (exported for tests). A drawing that would point at the right answer is skipped:
 * e.g. "Which organ pumps blood?" must not show a heart when "Heart" is an option and the others aren't hearts. */
export function pickMotif(text = "", subject = "mixed", answer = "", wrong = []) {
  // A drawing gives the answer away when the right answer *is* the thing drawn and the wrong ones aren't.
  const norm = (x) => String(x).trim().toLowerCase();
  const givesAway = (id) => { const pic = ANSWERS.find(([m]) => m === id)?.[1]; return !!(answer && pic && pic.test(norm(answer)) && !wrong.every((w) => pic.test(norm(w)))); };
  for (const [id, re] of RULES) if (re.test(text) && !givesAway(id)) return id;
  const f = FALLBACK[subject] || FALLBACK.mixed;
  return f[hash(text) % f.length];
}

/** The drawing that clearly shows this thing ("Dolphin", "Piano"), or null when nothing fits. */
export const namedMotif = (text = "") => { const t = String(text).trim().toLowerCase().replace(/^(a|an|the) /, ""); return (ANSWERS.find(([, re]) => re.test(t)) || [])[0] || null; };

const NOFLIP = new Set(["compass", "clapper", "horse", "pool", "cards", "question", "staff", "piano"]);
let uid = 0;
/* Kevin (2026-12-05) first picked comic ink / anime / risograph in turns, then a cut-paper poster look (lib/paperart.js),
   then (2026-12-06) the casino look (lib/qcasino.js: gold foil, poker chip, black card in turns) with one drawing per
   question (lib/qpics.js; questions not drawn yet fall back to the shared motifs). Older styles stay available through
   the style argument. */
export const STYLES = ["casino"];
const ALL_STYLES = ["casino", "paper", "comic", "anime", "riso"];
let turn = 0;
/** A question picture (SVG, 4:3). style: "paper" | "comic" | "anime" | "riso"; left out, STYLES take turns. */
export function comicArt(text = "", subject = "mixed", force, answer, wrong, style) {
  const st = ALL_STYLES.includes(style) ? style : STYLES[turn++ % STYLES.length];
  const sub = THEME[subject] ? subject : "mixed";
  const motif = force || pickMotif(text, sub, answer, wrong);
  if (st === "casino") return casinoArt(qpic(text) || ((o) => motifSvg(motif, o)), sub);
  if (st === "paper") return paperArt(sceneFor(motif, sub, hash(text)));
  if (st === "anime") return animePanel(text, sub, motif);
  if (st === "riso") return risoPanel(text, sub, motif);
  return comicPanel(text, sub, motif);
}

/* ---------- Anime: soft film-background sky, glow, sparkles, thin coloured line art ---------- */
const SKY = {
  general: ["#2b2a6b", "#8a5fb0", "#ffb38a"], history: ["#2a1a3a", "#a04868", "#ffc08a"], geography: ["#1b3f7a", "#4fa3e0", "#bfe8ff"],
  music: ["#241a52", "#7a52c8", "#f2a6d8"], science: ["#0f3a48", "#2f9f9a", "#c8f5df"], sport: ["#33224f", "#d0607a", "#ffd08a"],
  screen: ["#2a1a4a", "#c0508e", "#ffc6a8"], mixed: ["#2b2a6b", "#8a5fb0", "#ffb38a"],
};
function animePanel(text, sub, motif) {
  const [top, mid, low] = SKY[sub], id = "an" + ++uid, h = hash(text);
  const cloud = (x, y, k, a, b) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 30 Q-8 8 16 6 Q24 -16 50 -4 Q64 -22 88 -6 Q112 -10 112 14 Q130 18 124 30 Z" fill="${a}"/><path d="M0 30 Q24 20 48 26 Q80 16 124 30 Z" fill="${b}"/></g>`;
  INK = "#3a2f5c"; W = 0.5;
  const art = M[motif]();
  INK = "#111"; W = 1;
  const flip = h % 2 && !NOFLIP.has(motif) ? -1 : 1;
  return `<svg viewBox="0 0 400 300" class="comic-svg anime" role="img" aria-label="Picture">
<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${low}"/></linearGradient>
<radialGradient id="${id}g"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".45" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<filter id="${id}f" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#fff" flood-opacity=".7"/></filter></defs>
<rect width="400" height="300" fill="url(#${id}s)"/>
${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 97 + h) % 400}" cy="${(i * 53 + (h >> 3)) % 130}" r="${(i % 3) * .5 + .7}" fill="#fff" opacity="${.35 + (i % 4) * .15}"/>`).join("")}
${cloud(-30, 200, 1.3, "rgba(255,255,255,.55)", "rgba(255,255,255,.25)")}${cloud(250, 60, .9, "rgba(255,255,255,.45)", "rgba(255,255,255,.2)")}${cloud(290, 220, 1.1, "rgba(255,255,255,.5)", "rgba(255,255,255,.22)")}
<path d="M${40 + (h % 60)} 40 L${10 + (h % 60)} 70" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"/>
<ellipse cx="200" cy="165" rx="150" ry="120" fill="url(#${id}g)"/>
<g filter="url(#${id}f)" transform="translate(200 168) scale(${0.9 * flip} 0.9)">${art}</g>
<g fill="#fff">${[[60, 230], [340, 90], [320, 250], [80, 110]].map(([x, y], i) => { const k = 6 + (i % 2) * 4; return `<path d="M${x} ${y - k} L${x + k / 4} ${y - k / 4} L${x + k} ${y} L${x + k / 4} ${y + k / 4} L${x} ${y + k} L${x - k / 4} ${y + k / 4} L${x - k} ${y} L${x - k / 4} ${y - k / 4} Z"/>`; }).join("")}</g>
</svg>`;
}

/* ---------- Risograph: two inks (pink + teal) printed slightly out of line on grainy cream paper ---------- */
function risoPanel(text, sub, motif) {
  const id = "rs" + ++uid, h = hash(text), art = M[motif]();
  const flip = h % 2 && !NOFLIP.has(motif) ? -1 : 1;
  const word = WORDS[sub][h % WORDS[sub].length];
  const T = `translate(200 172) scale(${0.95 * flip} 0.95)`;
  return `<svg viewBox="0 0 400 300" class="comic-svg riso" role="img" aria-label="Picture">
<defs>
<pattern id="${id}h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="3" cy="3" r="1.7" fill="#ff4d8d"/></pattern>
<pattern id="${id}t" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-15)"><circle cx="4" cy="4" r="1.5" fill="#0a8f9c"/></pattern>
<filter id="${id}pk" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 .30  0 0 0 0 .55  -.55 -.75 -.2 1 .55"/><feComposite in2="SourceAlpha" operator="in"/></filter>
<filter id="${id}tl" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 .04  0 0 0 0 .56  0 0 0 0 .61  -2.4 -3.6 -1 1 2.1"/><feComposite in2="SourceAlpha" operator="in"/></filter>
<filter id="${id}r" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${h % 50}" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.6 0 0 0 2.1" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
<filter id="${id}g" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .2  0 0 0 0 .2  .7 0 0 0 -.28"/></filter></defs>
<rect width="400" height="300" fill="#f4ecdc"/>
<g filter="url(#${id}r)" style="mix-blend-mode:multiply">
 <rect width="400" height="300" fill="url(#${id}t)" opacity=".55"/>
 <circle cx="${h % 2 ? 300 : 100}" cy="96" r="70" fill="url(#${id}h)"/>
 <g transform="translate(5 4)"><g transform="${T}" filter="url(#${id}pk)">${art}</g></g>
 <g transform="${T}" filter="url(#${id}tl)">${art}</g>
</g>
<text x="22" y="52" font-family="Bangers, Impact, sans-serif" font-size="40" letter-spacing="2" fill="#ff4d8d" style="mix-blend-mode:multiply" opacity=".9">${word}</text>
<text x="25" y="55" font-family="Bangers, Impact, sans-serif" font-size="40" letter-spacing="2" fill="none" stroke="#0a8f9c" stroke-width="1.4" style="mix-blend-mode:multiply">${word}</text>
<rect width="400" height="300" filter="url(#${id}g)" opacity=".55"/>
</svg>`;
}

/* ---------- Comic ink ---------- */
function comicPanel(text, sub, motif) {
  const [bg, dot, burst] = THEME[sub];
  const id = "cm" + ++uid;
  const h = hash(text);
  const word = WORDS[sub][h % WORDS[sub].length];
  const pts = Array.from({ length: 28 }, (_, i) => { const a = (i * Math.PI) / 14, r = i % 2 ? 150 : 104 + ((h >> i) % 3) * 12; return `${200 + Math.cos(a) * r * 1.2},${165 + Math.sin(a) * r * 0.9}`; }).join(" ");
  const tilt = ((h % 7) - 3) * 1.4;
  const flip = h % 2 || NOFLIP.has(motif) ? 1 : -1;
  const cw = Math.max(120, word.length * 17 + 34);
  return `<svg viewBox="0 0 400 300" class="comic-svg" role="img" aria-label="Comic picture">
<defs><pattern id="${id}d" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="4.5" cy="4.5" r="2.1" fill="${dot}"/></pattern>
<pattern id="${id}b" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="3.5" cy="3.5" r="1.3" fill="${dot}" opacity=".45"/></pattern></defs>
<rect width="400" height="300" fill="${bg}"/><rect width="400" height="300" fill="url(#${id}d)"/>
<g stroke="${INK}" stroke-width="2.5" opacity=".18">${Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 12; return `<line x1="${200 + Math.cos(a) * 160}" y1="${165 + Math.sin(a) * 160}" x2="${200 + Math.cos(a) * 420}" y2="${165 + Math.sin(a) * 420}"/>`; }).join("")}</g>
<polygon points="${pts}" fill="${burst}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><polygon points="${pts}" fill="url(#${id}b)"/>
<g class="comic-motif" transform="translate(200 172) scale(${0.95 * flip} 0.95) rotate(${tilt * flip})">${M[motif]()}</g>
<g transform="translate(${flip > 0 ? 16 : 400 - 16 - cw} 14) rotate(${flip > 0 ? -4 : 3})"><rect width="${cw}" height="44" fill="#fff6d8" stroke="${INK}" stroke-width="4"/>
<text x="${cw / 2}" y="32" text-anchor="middle" font-family="Bangers, Impact, 'Arial Black', sans-serif" font-size="27" letter-spacing="1.5" fill="${INK}">${word}</text></g>
<rect x="2" y="2" width="396" height="296" fill="none" stroke="${INK}" stroke-width="5"/>
</svg>`;
}

/** Add the comic panel to a question area: el gets class has-art and a .q-art child first. */
export function addArt(el, text, subject, answer, wrong) {
  if (!el || el.querySelector(":scope > .q-art")) return;
  const art = document.createElement("div");
  art.className = "q-art";
  art.innerHTML = comicArt(text, subject, null, answer, wrong);
  art.dataset.style = art.firstElementChild?.classList.contains("cz") ? "casino" : art.firstElementChild?.classList.contains("paper-svg") ? "paper" : art.firstElementChild?.classList.contains("anime") ? "anime" : art.firstElementChild?.classList.contains("riso") ? "riso" : "comic";
  el.classList.add("has-art");
  el.prepend(art);
}
export const MOTIFS = Object.keys(M);

/* ---------- Picture answers (the effects thread's "picture answers" layout) ---------- */
/* Only answers that clearly name a thing we have a drawing of. Matched against the whole answer, so "Heart" gets a
   heart but "Heartbreak Hotel" doesn't. */
const ANSWERS = [
  ["heart", /^(the )?hearts?$/], ["ship", /^(a )?(ship|boat|liner|steamship)$/], ["sail", /^(a )?(sailing ship|yacht|sailboat)$/], ["moon", /^(the )?moon$/],
  ["sun", /^(the )?sun$/], ["planet", /^(mars|jupiter|saturn|venus|mercury|neptune|uranus|pluto)$/], ["crown", /^(a )?crown$/], ["castle", /^(a )?castle$/],
  ["pyramid", /^(a |the )?pyramids?$/], ["volcano", /^(a )?volcano$/], ["globe", /^(the )?(earth|world|globe)$/], ["mountain", /^(a )?mountains?$/],
  ["island", /^(an )?island$/], ["cactus", /^(a )?(cactus|desert)$/], ["bone", /^(a )?(bones?|skeleton)$/], ["leaf", /^(a )?(leaf|leaves|plant)$/],
  ["octopus", /^(an )?octopus(es)?$/], ["bat", /^(a )?bats?$/], ["spider", /^(a )?spiders?$/], ["bird", /^(a )?(bird|crow|raven|eagle|owl)s?$/],
  ["fish", /^(a )?(fish|goldfish|salmon|tuna)$/], ["shark", /^(a )?sharks?$/], ["dino", /^(a )?(dinosaur|t\. ?rex)s?$/], ["paw", /^(a )?(dog|cat|kangaroo|lion|tiger|bear)s?$/],
  ["guitar", /^(the )?(electric )?guitar$/], ["piano", /^(the )?(piano|keyboard)$/], ["trumpet", /^(the )?(trumpet|trombone|tuba|horn|cornet)$/], ["mic", /^(a )?microphone$/],
  ["vinyl", /^(a )?(record|vinyl)$/], ["chess", /^chess$/], ["cards", /^(cards|poker|bridge|blackjack)$/], ["dice", /^(dice|backgammon|monopoly|yahtzee)$/],
  ["book", /^(a )?(book|novel|dictionary)$/], ["gem", /^(a )?(diamond|ruby|emerald|sapphire|gold)$/], ["cup", /^(coffee|tea)$/], ["fruit", /^(an )?(avocado|fruit)$/],
  ["ball", /^(soccer|football|association football)$/], ["rugby", /^rugby( union| league)?$/], ["tennis", /^tennis$/], ["golf", /^golf$/], ["cricket", /^cricket$/],
  ["basket", /^(basketball|netball)$/], ["bike", /^cycling$/], ["horse", /^(horse racing|polo|a horse|horse)$/], ["darts", /^darts$/], ["pool", /^(snooker|pool|billiards)$/],
  ["baseball", /^baseball$/], ["curling", /^curling$/], ["rings", /^(the )?olympics$/], ["trophy", /^(a )?trophy$/], ["clock", /^(a )?clock$/], ["bolt", /^(lightning|electricity)$/],
  ["flask", /^(chemistry|a flask)$/], ["atom", /^(an )?atom$/], ["thermo", /^(a )?thermometer$/], ["rocket", /^(a )?rocket$/], ["tv", /^(a )?(tv|television)$/],
];
/* Paper palette for the answer icons: the same drawings, recoloured, as a cut-paper disc. */
const PAPER_C = { red: "#d9583a", yellow: "#e8ad2e", blue: "#25336b", sky: "#a3c2ad", cream: "#fbf4e4", green: "#3f8f86", orange: "#d9583a",
  purple: "#6b3a5a", pink: "#e98f86", grey: "#c9bca4", dark: "#1d1717", brown: "#7a4630", white: "#fbf4e4", gold: "#e8ad2e", teal: "#3f8f86" };
const DISC = ["#e8ad2e", "#a3c2ad", "#f0cfa6", "#d9583a", "#3f8f86", "#f3e6c9"];
/** A small cut-paper icon (square SVG) for an answer, or null if there's no confident match. */
export function answerIcon(text = "") {
  const t = String(text).trim().toLowerCase();
  const hit = ANSWERS.find(([, re]) => re.test(t));
  if (!hit) return null;
  const id = "ai" + ++uid, keep = { ...C };
  Object.assign(C, PAPER_C); INK = "#3a2418"; W = 0.55;
  const art = M[hit[0]]();
  Object.assign(C, keep); INK = "#111"; W = 1;
  return `<svg viewBox="-150 -150 300 300" class="paper-icon" role="img" aria-label="${t.replace(/[<>&"]/g, "")}" overflow="visible">
<defs><filter id="${id}p" x="-20%" y="-20%" width="140%" height="145%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="3" seed="5" result="e"/><feDisplacementMap in="SourceGraphic" in2="e" scale="10" xChannelSelector="R" yChannelSelector="G" result="d"/>
 <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" result="f"/>
 <feDiffuseLighting in="f" surfaceScale="1" lighting-color="#fff" diffuseConstant="1.05" result="l"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting>
 <feComposite in="d" in2="l" operator="arithmetic" k1="1.05" k2="0" k3="0" k4="0" result="t"/><feComposite in="t" in2="d" operator="in" result="pp"/>
 <feGaussianBlur in="d" stdDeviation="6" result="b"/><feOffset in="b" dx="4" dy="10" result="o"/>
 <feColorMatrix in="o" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .6 0" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="pp"/></feMerge></filter>
<filter id="${id}c" x="-15%" y="-15%" width="135%" height="140%"><feDropShadow dx="3" dy="5" stdDeviation="3" flood-color="#2a1608" flood-opacity=".4"/></filter></defs>
<circle r="138" fill="${DISC[hash(t) % DISC.length]}" filter="url(#${id}p)"/><g filter="url(#${id}c)" transform="scale(.82)">${art}</g></svg>`;
}

/** Cut-paper icons in the answer tiles, only when every answer has its own different one (a half-illustrated grid looks broken). */
export function addAnswerIcons(el) {
  const labels = [...(el?.querySelectorAll(".answer .label") || [])];
  if (STYLES[0] === "casino") return; // the casino look has no answer-tile icons
  if (labels.length < 2 || el.querySelector(".a-icon")) return;
  const motifs = labels.map((l) => ANSWERS.find(([, re]) => re.test(l.textContent.trim().toLowerCase()))?.[0]);
  if (motifs.some((m) => !m) || new Set(motifs).size < motifs.length) return; // every answer needs its own, different picture
  const icons = labels.map((l) => answerIcon(l.textContent));
  labels.forEach((l, i) => { const s = document.createElement("span"); s.className = "a-icon"; s.setAttribute("aria-hidden", "true"); s.innerHTML = icons[i]; l.before(s); });
  el.classList.add("has-icons");
}

/** A small comic picture (square) for an answer, or null if there's no confident match. */
export function answerArt(text = "") {
  const t = String(text).trim().toLowerCase();
  const hit = ANSWERS.find(([, re]) => re.test(t));
  if (!hit) return null;
  const motif = hit[0], h = hash(t), [bg, dot] = THEME[["general", "history", "geography", "music", "science", "sport", "screen"][h % 7]];
  const id = "ca" + ++uid;
  return `<svg viewBox="-150 -150 300 300" class="comic-svg comic-answer" role="img" aria-label="${t.replace(/[<>&"]/g, "")}">
<defs><pattern id="${id}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="4.5" cy="4.5" r="2" fill="${dot}"/></pattern></defs>
<rect x="-150" y="-150" width="300" height="300" fill="${bg}"/><rect x="-150" y="-150" width="300" height="300" fill="url(#${id})"/>
<circle r="122" fill="#fff6d8" stroke="${INK}" stroke-width="5"/><g transform="scale(.92)">${M[motif]()}</g>
<rect x="-148" y="-148" width="296" height="296" fill="none" stroke="${INK}" stroke-width="5"/></svg>`;
}

/** Raw drawing markup for a motif (centred on 0,0, about ±110), with the ink, line weight and colours swapped. */
export function motifSvg(id, { ink = "#111", w = 1, colors } = {}) {
  const keep = { ...C }, ki = INK, kw = W;
  if (colors) for (const k of Object.keys(C)) C[k] = typeof colors === "function" ? colors(k, keep[k]) : (colors[k] ?? keep[k]);
  INK = ink; W = w;
  try { return (M[id] || M.question)(); } finally { Object.assign(C, keep); INK = ki; W = kw; }
}
