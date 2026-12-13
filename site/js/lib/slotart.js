// SLOTS art (Kevin 2026-12-13, concepts games-room/slots-row): detailed SVG slot machine cabinets and reel symbols.
// machine(theme, opts) draws a whole cabinet; the game lays live HTML reels over the screen (opts.blank) and updates the
// meters through their classes (.slm-credit/.slm-bet/.slm-win, .slj-0..3).
import { BANKER } from "./capbanker.js";
// ---- Reel symbols for the slot machine concepts. Each is SVG markup in a 0..100 box.
// Gradients they use live in the page-wide sprite (SPRITE) so every machine on the page can share them.

export const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="sg-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c8"/><stop offset=".35" stop-color="#e8bd55"/><stop offset=".6" stop-color="#a87418"/><stop offset=".85" stop-color="#f3d27a"/><stop offset="1" stop-color="#8a5e12"/></linearGradient>
<linearGradient id="sg-goldh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5e12"/><stop offset=".3" stop-color="#f6dc90"/><stop offset=".55" stop-color="#c8952e"/><stop offset=".8" stop-color="#fff0bf"/><stop offset="1" stop-color="#8a5e12"/></linearGradient>
<linearGradient id="sg-chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".25" stop-color="#b9bcc2"/><stop offset=".5" stop-color="#f4f5f7"/><stop offset=".7" stop-color="#6e727a"/><stop offset="1" stop-color="#d9dbe0"/></linearGradient>
<linearGradient id="sg-chromeh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6e727a"/><stop offset=".2" stop-color="#f4f5f7"/><stop offset=".45" stop-color="#a5a9b0"/><stop offset=".7" stop-color="#ffffff"/><stop offset="1" stop-color="#5b5f66"/></linearGradient>
<linearGradient id="sg-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a6a"/><stop offset=".45" stop-color="#e3121f"/><stop offset="1" stop-color="#7c0710"/></linearGradient>
<linearGradient id="sg-blue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fe0ff"/><stop offset=".45" stop-color="#1f86e8"/><stop offset="1" stop-color="#0b3c8a"/></linearGradient>
<linearGradient id="sg-green" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ff5a8"/><stop offset=".45" stop-color="#1fb04a"/><stop offset="1" stop-color="#0a5a24"/></linearGradient>
<linearGradient id="sg-purple" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3b0ff"/><stop offset=".45" stop-color="#9238e0"/><stop offset="1" stop-color="#46107a"/></linearGradient>
<linearGradient id="sg-orange" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff07a"/><stop offset=".4" stop-color="#ff9a1f"/><stop offset="1" stop-color="#c2280a"/></linearGradient>
<linearGradient id="sg-teal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b6fff2"/><stop offset=".45" stop-color="#18c2b0"/><stop offset="1" stop-color="#06605a"/></linearGradient>
<radialGradient id="sg-cherry" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ff9a9a"/><stop offset=".3" stop-color="#ee1c2c"/><stop offset="1" stop-color="#5c0008"/></radialGradient>
<radialGradient id="sg-ball" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#ffe7a8"/><stop offset="1" stop-color="#b07a12"/></radialGradient>
<radialGradient id="sg-planet" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffd9a0"/><stop offset=".5" stop-color="#e2722a"/><stop offset="1" stop-color="#5a1a08"/></radialGradient>
<radialGradient id="sg-pearl" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#f1e6f6"/><stop offset="1" stop-color="#a99ab8"/></radialGradient>
<radialGradient id="sg-shine" cx=".5" cy=".2" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="sg-gem1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9f4ff"/><stop offset="1" stop-color="#2a7fe0"/></linearGradient>
<linearGradient id="sg-gem2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc8ff"/><stop offset="1" stop-color="#0b3c9a"/></linearGradient>
<filter id="sg-neon" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="sg-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="sg-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.4"/></filter>
<filter id="sg-blurv" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="0 9"/></filter>
<pattern id="sg-grill" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#111"/><circle cx="3" cy="3" r="1.6" fill="#3a3a3e"/></pattern>
<pattern id="sg-plate" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#2a2a2e"/><path d="M2 5 l4 -3 M9 12 l4 -3" stroke="#55555c" stroke-width="2" stroke-linecap="round"/></pattern>
<pattern id="sg-carbon" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#121214"/><rect width="4" height="4" fill="#1b1b1f"/><rect x="4" y="4" width="4" height="4" fill="#1b1b1f"/></pattern>
</defs></svg>`;

const OUT = 'stroke="#2a0a00" stroke-linejoin="round"';
const shine = (cx = 50, cy = 30, rx = 26, ry = 12) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#sg-shine)"/>`;

/** A casino chip with spots, inlay ring and a value or emblem. */
export function chip(col, label = "", ink = "#fff") {
  const spots = Array.from({ length: 8 }, (_, i) => `<rect x="-6.5" y="-45" width="13" height="12" rx="2" fill="${ink}" transform="translate(50 50) rotate(${i * 45})"/>`).join("");
  return `<circle cx="51" cy="53" r="45" fill="rgba(0,0,0,.35)"/>
  <circle cx="50" cy="50" r="45" fill="${col}" stroke="rgba(0,0,0,.45)" stroke-width="2"/>${spots}
  <circle cx="50" cy="50" r="33" fill="${col}" stroke="rgba(0,0,0,.35)" stroke-width="2"/>
  <circle cx="50" cy="50" r="29" fill="none" stroke="${ink}" stroke-width="1.6" stroke-dasharray="3 2.6" opacity=".85"/>
  <text x="50" y="${label.length > 2 ? 57 : 59}" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="${label.length > 2 ? 19 : 24}" fill="${ink}">${label}</text>
  <path d="M14 38 A38 38 0 0 1 72 12" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>`;
}
/** The brass arcade coin from the wallet (milled rim, stamped die). */
export function coin() {
  return `<circle cx="51" cy="54" r="44" fill="rgba(0,0,0,.35)"/>
  <circle cx="50" cy="50" r="44" fill="url(#sg-gold)" stroke="#6a4408" stroke-width="2"/>
  <circle cx="50" cy="50" r="39" fill="none" stroke="#7a5210" stroke-width="5" stroke-dasharray="1.6 1.6"/>
  <circle cx="50" cy="50" r="32" fill="url(#sg-goldh)" stroke="#8a5e12" stroke-width="2"/>
  <g transform="rotate(-12 50 50)"><rect x="35" y="35" width="30" height="30" rx="6" fill="none" stroke="#6a4408" stroke-width="3.5"/>
  <circle cx="43" cy="43" r="3" fill="#6a4408"/><circle cx="57" cy="57" r="3" fill="#6a4408"/><circle cx="50" cy="50" r="3" fill="#6a4408"/></g>
  <path d="M18 36 A35 35 0 0 1 64 15" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3.5" stroke-linecap="round"/>`;
}
const seven = (fill = "url(#sg-red)", edge = "#fff") => `<g transform="translate(2 3)"><path d="M18 16 H84 V30 L54 90 H32 L62 34 H18Z" fill="rgba(0,0,0,.4)"/></g>
  <path d="M18 16 H84 V30 L54 90 H32 L62 34 H18Z" fill="none" stroke="#2a0606" stroke-width="12" stroke-linejoin="round"/>
  <path d="M18 16 H84 V30 L54 90 H32 L62 34 H18Z" fill="none" stroke="${edge}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M18 16 H84 V30 L54 90 H32 L62 34 H18Z" fill="${fill}"/>
  <path d="M22 20 H80 V24 H22Z" fill="#fff" opacity=".55"/>`;
const bar = (n = 1, col = "#111") => {
  const h = n === 1 ? 34 : n === 2 ? 22 : 17, gap = 4, tot = n * h + (n - 1) * gap, y0 = 50 - tot / 2;
  return Array.from({ length: n }, (_, i) => { const y = y0 + i * (h + gap);
    return `<rect x="9" y="${y + 2}" width="84" height="${h}" rx="5" fill="rgba(0,0,0,.4)"/><rect x="8" y="${y}" width="84" height="${h}" rx="5" fill="${col}" stroke="url(#sg-gold)" stroke-width="3"/>
    <text x="50" y="${y + h * 0.77}" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="${h * 0.8}" letter-spacing="2" fill="#fff">BAR</text>`; }).join("");
};

export const SYMS = {
  chipRed: () => chip("#d0142a", "100"), chipBlue: () => chip("#1f62d8", "50"), chipGreen: () => chip("#16924a", "25"),
  chipBlack: () => chip("#16161a", "500", "#e2c07f"), chipPurple: () => chip("#7a2bd0", "1K"), chipGold: () => chip("#d4a640", "5K", "#2a1a05"),
  coin, seven: () => seven(), seven3: () => seven("url(#sg-blue)"), sevenGold: () => seven("url(#sg-gold)", "#2a1a05"),
  bar1: () => bar(1), bar2: () => bar(2, "#7a0c18"), bar3: () => bar(3, "#0b3c8a"),
  cherry: () => `<path d="M32 66 C38 44 52 26 70 14 M68 62 C66 44 66 30 70 14" fill="none" stroke="#1d6a32" stroke-width="5" stroke-linecap="round"/>
    <path d="M70 14 C78 8 90 10 94 18 C84 20 76 20 70 14Z" fill="url(#sg-green)" stroke="#0a3a18" stroke-width="1.5"/>
    <circle cx="32" cy="72" r="18" fill="url(#sg-cherry)" stroke="#3a0004" stroke-width="2"/><circle cx="68" cy="70" r="18" fill="url(#sg-cherry)" stroke="#3a0004" stroke-width="2"/>
    <ellipse cx="25" cy="64" rx="5" ry="3.5" fill="#fff" opacity=".8"/><ellipse cx="61" cy="62" rx="5" ry="3.5" fill="#fff" opacity=".8"/>`,
  bell: () => `<path d="M50 10 C28 10 24 32 24 50 C24 64 16 70 10 78 H90 C84 70 76 64 76 50 C76 32 72 10 50 10Z" fill="url(#sg-gold)" ${OUT} stroke-width="2.5"/>
    <rect x="8" y="76" width="84" height="8" rx="4" fill="url(#sg-goldh)" ${OUT} stroke-width="2"/><circle cx="50" cy="88" r="8" fill="url(#sg-ball)" ${OUT} stroke-width="2"/>
    <circle cx="50" cy="9" r="5" fill="none" stroke="#8a5e12" stroke-width="3"/><path d="M36 22 C32 32 32 46 33 58" stroke="#fff" stroke-opacity=".7" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  diamond: () => `<path d="M24 14 H76 L96 38 L50 92 L4 38Z" fill="#1d5fbf" stroke="#0a2a66" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M24 14 L36 38 H4Z" fill="#9fd8ff"/><path d="M76 14 L64 38 H96Z" fill="#2a7fe0"/><path d="M36 38 L50 14 L64 38Z" fill="#d9f4ff"/>
    <path d="M24 14 H50 L36 38Z" fill="#c4ecff"/><path d="M50 14 H76 L64 38Z" fill="#5cb2f5"/>
    <path d="M4 38 H36 L50 92Z" fill="url(#sg-gem1)"/><path d="M36 38 H64 L50 92Z" fill="#7cc8ff"/><path d="M64 38 H96 L50 92Z" fill="url(#sg-gem2)"/>
    <path d="M30 20 l6 0 -9 12" fill="#fff" opacity=".9"/><path d="M78 6 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2Z" fill="#fff"/>`,
  crown: () => `<path d="M10 74 L14 30 L32 52 L50 18 L68 52 L86 30 L90 74Z" fill="url(#sg-gold)" ${OUT} stroke-width="2.5"/>
    <rect x="9" y="72" width="82" height="14" rx="3" fill="url(#sg-goldh)" ${OUT} stroke-width="2.5"/>
    <circle cx="50" cy="79" r="5" fill="url(#sg-cherry)"/><circle cx="30" cy="79" r="4" fill="#2a7fe0"/><circle cx="70" cy="79" r="4" fill="#1fb04a"/>
    <circle cx="14" cy="28" r="5" fill="url(#sg-ball)"/><circle cx="50" cy="16" r="6" fill="url(#sg-ball)"/><circle cx="86" cy="28" r="5" fill="url(#sg-ball)"/>
    <path d="M50 40 l5 9 -5 9 -5 -9Z" fill="#c4ecff" stroke="#0a2a66" stroke-width="1"/>`,
  star: () => `<path d="M50 6 L62 37 L95 38 L69 58 L79 91 L50 72 L21 91 L31 58 L5 38 L38 37Z" fill="url(#sg-gold)" ${OUT} stroke-width="3"/>
    <path d="M50 6 L50 56 L62 37Z M95 38 L50 56 L69 58Z M79 91 L50 56 L50 72Z M21 91 L50 56 L31 58Z M5 38 L50 56 L38 37Z" fill="#fff" opacity=".35"/>`,
  clover: () => `<path d="M50 52 C56 72 60 82 70 94" stroke="#0a5a24" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${[0, 90, 180, 270].map((r) => `<path transform="rotate(${r} 50 46)" d="M50 46 C40 34 30 26 36 16 C40 10 48 12 50 20 C52 12 60 10 64 16 C70 26 60 34 50 46Z" fill="url(#sg-green)" stroke="#0a3a18" stroke-width="2"/>`).join("")}
    <circle cx="44" cy="30" r="3" fill="#fff" opacity=".6"/>`,
  horseshoe: () => `<path d="M22 90 L16 44 C14 16 86 16 84 44 L78 90 L62 90 L66 46 C68 30 32 30 34 46 L38 90Z" fill="url(#sg-gold)" ${OUT} stroke-width="2.5"/>
    ${[[24, 78], [21, 60], [24, 42], [76, 78], [79, 60], [76, 42]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#5a3a06"/>`).join("")}`,
  goldbar: () => `<path d="M8 78 L18 58 H50 L58 78Z M42 78 L52 58 H84 L92 78Z" fill="url(#sg-gold)" ${OUT} stroke-width="2.5"/><path d="M25 58 L35 38 H67 L75 58Z" fill="url(#sg-gold)" ${OUT} stroke-width="2.5"/>
    <path d="M18 58 H50 L46 66 H22Z M35 38 H67 L63 46 H39Z M52 58 H84 L80 66 H56Z" fill="#fff6d0" opacity=".7"/>
    <path d="M86 20 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2Z" fill="#fff"/>`,
  bag: () => `<path d="M38 22 C30 14 36 8 50 10 C64 8 70 14 62 22Z" fill="#9a6a2a" stroke="#3a2008" stroke-width="2"/>
    <path d="M38 22 C14 36 10 90 50 92 C90 90 86 36 62 22Z" fill="#c08a46" stroke="#3a2008" stroke-width="2.5"/>
    <path d="M36 24 Q50 30 64 24" stroke="url(#sg-gold)" stroke-width="5" fill="none"/>
    <g transform="translate(32 46) scale(.36)">${chip("#d0142a", "")}</g><path d="M28 40 C24 56 26 72 32 82" stroke="#fff" stroke-opacity=".35" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  banker: () => `<svg x="2" y="0" width="96" height="100" viewBox="-14 -40 128 146">${BANKER.replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`,
  safe: () => `<rect x="12" y="14" width="76" height="74" rx="8" fill="url(#sg-chrome)" stroke="#2a2c30" stroke-width="2.5"/><rect x="20" y="22" width="60" height="58" rx="5" fill="#3a3c42"/>
    <circle cx="50" cy="51" r="20" fill="url(#sg-chrome)" stroke="#111" stroke-width="2"/>${Array.from({ length: 12 }, (_, i) => `<line x1="50" y1="34" x2="50" y2="38" stroke="#111" stroke-width="2" transform="rotate(${i * 30} 50 51)"/>`).join("")}
    <circle cx="50" cy="51" r="6" fill="#d4a640"/><rect x="16" y="86" width="12" height="6" fill="#2a2c30"/><rect x="72" y="86" width="12" height="6" fill="#2a2c30"/>`,
  planet: () => `<ellipse cx="50" cy="54" rx="46" ry="13" fill="none" stroke="#e8c8ff" stroke-width="4" transform="rotate(-18 50 54)" opacity=".6"/>
    <circle cx="50" cy="50" r="30" fill="url(#sg-planet)" stroke="#3a0c04" stroke-width="2"/><path d="M24 44 Q50 36 76 46 M22 56 Q50 50 78 60" stroke="#ffb070" stroke-width="3" fill="none" opacity=".6"/>
    <path d="M6 66 A46 13 -18 0 0 94 38" transform="rotate(0)" fill="none" stroke="#f3dcff" stroke-width="5"/>`,
  rocket: () => `<g transform="rotate(35 50 50)"><path d="M50 4 C66 18 68 46 64 70 H36 C32 46 34 18 50 4Z" fill="url(#sg-chrome)" stroke="#2a2c30" stroke-width="2.5"/>
    <circle cx="50" cy="34" r="9" fill="url(#sg-blue)" stroke="#2a2c30" stroke-width="2.5"/><path d="M36 54 L22 76 L36 72Z M64 54 L78 76 L64 72Z" fill="url(#sg-red)" stroke="#2a0606" stroke-width="2"/>
    <path d="M40 70 Q50 98 60 70Z" fill="url(#sg-orange)"/></g>`,
  starburst: () => `<g filter="url(#sg-soft)" opacity=".7"><circle cx="50" cy="50" r="30" fill="#ffe680"/></g>${SYMS.star()}`,
  chest: () => `<path d="M10 46 H90 V88 H10Z" fill="#7a4418" stroke="#2a1404" stroke-width="2.5"/><path d="M10 46 C10 20 90 20 90 46Z" fill="#9a5a24" stroke="#2a1404" stroke-width="2.5"/>
    <path d="M10 46 H90 M10 60 H90" stroke="url(#sg-gold)" stroke-width="5"/><rect x="42" y="52" width="16" height="18" rx="2" fill="url(#sg-gold)" stroke="#2a1404" stroke-width="2"/>
    <circle cx="50" cy="60" r="2.5" fill="#2a1404"/><path d="M26 26 V88 M74 26 V88" stroke="url(#sg-gold)" stroke-width="5"/>`,
  pearl: () => `<path d="M8 66 C8 30 92 30 92 66 Q50 54 8 66Z" fill="#f2b8c6" stroke="#6a2a3a" stroke-width="2.5"/>${[22, 36, 50, 64, 78].map((x) => `<path d="M50 62 L${x} 36" stroke="#c87a90" stroke-width="2"/>`).join("")}
    <path d="M8 66 Q50 96 92 66 Q50 76 8 66Z" fill="#e89aaf" stroke="#6a2a3a" stroke-width="2.5"/><circle cx="50" cy="62" r="13" fill="url(#sg-pearl)" stroke="#6a5a7a" stroke-width="1.5"/>`,
  starfish: () => `<path d="M50 8 C56 30 60 34 92 38 C66 50 64 56 74 88 C54 68 46 68 26 88 C36 56 34 50 8 38 C40 34 44 30 50 8Z" fill="url(#sg-orange)" stroke="#6a1a04" stroke-width="2.5" stroke-linejoin="round"/>
    ${[[50, 26], [72, 42], [64, 68], [36, 68], [28, 42], [50, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff3c0"/>`).join("")}`,
  anchor: () => `<circle cx="50" cy="16" r="8" fill="none" stroke="url(#sg-gold)" stroke-width="5"/><path d="M50 24 V86 M30 36 H70" stroke="url(#sg-gold)" stroke-width="8" stroke-linecap="round"/>
    <path d="M14 58 C18 84 40 90 50 90 C60 90 82 84 86 58" stroke="url(#sg-gold)" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M8 62 L14 50 L22 62Z M92 62 L86 50 L78 62Z" fill="#d4a640"/>`,
  flame7: () => `<path d="M50 96 C14 96 6 66 18 44 C20 58 28 60 30 56 C24 36 36 16 52 4 C50 22 62 30 66 22 C74 36 72 48 70 54 C76 52 80 44 80 36 C96 60 88 96 50 96Z" fill="url(#sg-orange)" stroke="#7a1a04" stroke-width="2"/>
    <g transform="translate(22 30) scale(.58)">${seven("#fff3c0", "#c2280a")}</g>`,
  joystick: () => `<path d="M14 78 H86 L80 92 H20Z" fill="#202024" stroke="#000" stroke-width="2"/><rect x="12" y="66" width="76" height="14" rx="4" fill="url(#sg-red)" stroke="#3a0606" stroke-width="2"/>
    <rect x="46" y="30" width="8" height="40" fill="url(#sg-chromeh)"/><circle cx="50" cy="24" r="16" fill="url(#sg-cherry)" stroke="#3a0004" stroke-width="2"/><circle cx="44" cy="18" r="4" fill="#fff" opacity=".8"/>
    <circle cx="24" cy="72" r="4" fill="#ffd34a"/><circle cx="76" cy="72" r="4" fill="#4ac0ff"/>`,
  ticket: () => `<g transform="rotate(-14 50 50)"><path d="M6 32 H94 V44 A6 6 0 0 0 94 56 V68 H6 V56 A6 6 0 0 0 6 44Z" fill="#ffd34a" stroke="#7a4a00" stroke-width="2.5"/>
    <path d="M22 34 V66" stroke="#7a4a00" stroke-width="2" stroke-dasharray="3 3"/><text x="58" y="56" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="15" fill="#7a2a00">TICKET</text></g>`,
  dice: () => `<g transform="rotate(-10 40 56)"><rect x="12" y="32" width="50" height="50" rx="10" fill="#fff" stroke="#111" stroke-width="2.5"/>${[[24, 44], [50, 70], [37, 57]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#d0142a"/>`).join("")}</g>
    <g transform="rotate(16 66 40)"><rect x="44" y="14" width="44" height="44" rx="9" fill="#fff" stroke="#111" stroke-width="2.5"/>${[[55, 25], [77, 25], [55, 47], [77, 47]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#111"/>`).join("")}</g>`,
  wild: (c = "#e2c07f") => `<path d="M50 4 L58 30 L84 16 L70 42 L96 50 L70 58 L84 84 L58 70 L50 96 L42 70 L16 84 L30 58 L4 50 L30 42 L16 16 L42 30Z" fill="url(#sg-purple)" stroke="#2a0a4a" stroke-width="2"/>
    <rect x="10" y="38" width="80" height="26" rx="6" fill="url(#sg-gold)" stroke="#2a1a05" stroke-width="2"/><text x="50" y="58" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="20" letter-spacing="2" fill="#2a0a4a">WILD</text>`,
  bonus: () => `<circle cx="50" cy="50" r="42" fill="url(#sg-red)" stroke="url(#sg-gold)" stroke-width="6"/><circle cx="50" cy="50" r="34" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3"/>
    <text x="50" y="58" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="20" letter-spacing="1" fill="#fff">BONUS</text>`,
  // Royal letters (low pays) in a carved, two-tone style.
  ...Object.fromEntries([["A", "url(#sg-red)"], ["K", "url(#sg-blue)"], ["Q", "url(#sg-purple)"], ["J", "url(#sg-green)"], ["T", "url(#sg-orange)"]].map(([l, f]) => [l, () => {
    const t = l === "T" ? "10" : l;
    return `<text x="52" y="80" text-anchor="middle" font-family="Marcellus" font-weight="400" font-size="${t.length > 1 ? 62 : 80}" fill="rgba(0,0,0,.45)">${t}</text>
      <text x="50" y="77" text-anchor="middle" font-family="Marcellus" font-size="${t.length > 1 ? 62 : 80}" fill="none" stroke="#1a0a00" stroke-width="9" stroke-linejoin="round">${t}</text>
      <text x="50" y="77" text-anchor="middle" font-family="Marcellus" font-size="${t.length > 1 ? 62 : 80}" fill="none" stroke="url(#sg-gold)" stroke-width="5" stroke-linejoin="round">${t}</text>
      <text x="50" y="77" text-anchor="middle" font-family="Marcellus" font-size="${t.length > 1 ? 62 : 80}" fill="${f}">${t}</text>`;
  }])),
  // Neon outline symbols (drawn as glowing tubes on a dark reel).
  n7: () => `<g filter="url(#sg-neon)" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M22 18 H80 L50 86" stroke="#ff3df0" stroke-width="7"/><path d="M22 18 H80 L50 86" stroke="#ffd6fb" stroke-width="2.5"/></g>`,
  ncherry: () => `<g filter="url(#sg-neon)" fill="none" stroke-linecap="round"><path d="M32 60 C38 40 52 24 70 14 M68 58 C66 40 66 28 70 14" stroke="#4dff7a" stroke-width="5"/><circle cx="32" cy="70" r="15" stroke="#ff3b5c" stroke-width="6"/><circle cx="68" cy="68" r="15" stroke="#ff3b5c" stroke-width="6"/><circle cx="32" cy="70" r="15" stroke="#ffd0d8" stroke-width="2"/><circle cx="68" cy="68" r="15" stroke="#ffd0d8" stroke-width="2"/></g>`,
  nstar: () => `<g filter="url(#sg-neon)" fill="none" stroke-linejoin="round"><path d="M50 10 L61 38 L92 39 L67 57 L76 88 L50 70 L24 88 L33 57 L8 39 L39 38Z" stroke="#ffe23d" stroke-width="6"/><path d="M50 10 L61 38 L92 39 L67 57 L76 88 L50 70 L24 88 L33 57 L8 39 L39 38Z" stroke="#fff8c8" stroke-width="2"/></g>`,
  nmartini: () => `<g filter="url(#sg-neon)" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18 H86 L50 56 Z M50 56 V86 M32 88 H68" stroke="#3de9ff" stroke-width="6"/><path d="M14 18 H86 L50 56 Z M50 56 V86 M32 88 H68" stroke="#d8fbff" stroke-width="2"/><circle cx="60" cy="30" r="6" stroke="#4dff7a" stroke-width="5"/></g>`,
  nheart: () => `<g filter="url(#sg-neon)" fill="none"><path d="M50 84 C30 66 12 54 12 36 C12 24 22 16 32 16 C40 16 46 20 50 28 C54 20 60 16 68 16 C78 16 88 24 88 36 C88 54 70 66 50 84Z" stroke="#ff3b5c" stroke-width="6"/><path d="M50 84 C30 66 12 54 12 36 C12 24 22 16 32 16 C40 16 46 20 50 28 C54 20 60 16 68 16 C78 16 88 24 88 36 C88 54 70 66 50 84Z" stroke="#ffd0d8" stroke-width="2"/></g>`,
  nchip: () => `<g filter="url(#sg-neon)" fill="none"><circle cx="50" cy="50" r="36" stroke="#3de9ff" stroke-width="6"/><circle cx="50" cy="50" r="20" stroke="#ff3df0" stroke-width="5"/><path d="M50 14v12M50 74v12M14 50h12M74 50h12M24.5 24.5l8.5 8.5M67 67l8.5 8.5M24.5 75.5l8.5-8.5M67 33l8.5-8.5" stroke="#d8fbff" stroke-width="5" stroke-linecap="round"/></g>`,
  nbar: () => `<g filter="url(#sg-neon)"><rect x="10" y="30" width="80" height="40" rx="8" fill="none" stroke="#ffe23d" stroke-width="5"/><text x="50" y="61" text-anchor="middle" font-family="Righteous" font-size="30" fill="none" stroke="#fff3a0" stroke-width="2.2" letter-spacing="2">BAR</text></g>`,
};

export const symbol = (k, x, y, s, extra = "") => `<g transform="translate(${x} ${y}) scale(${s / 100})" ${extra}>${(SYMS[k] || SYMS.star)()}</g>`;

// Parametric, detailed slot machine cabinets for the Slots concepts. machine(theme, opts) -> SVG string.

export const WHEEL_SEGS = ["GRAND", "50", "MINI", "200", "MAXI", "100", "MINI", "500", "MAJOR", "50", "MINI", "250", "MAXI", "100", "MINI", "1K"];
export const TIERS = [
  { k: "GRAND", c: "#ff3b4e", cur: "chips" }, { k: "MAJOR", c: "#c46bff", cur: "chips" },
  { k: "MAXI", c: "#3fb0ff", cur: "chips" }, { k: "MINI", c: "#3ddc84", cur: "coins" },
];
const fmt = (n) => n.toLocaleString("en-US");
let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const CHIP_I = (x, y, s, col = "#2fd6c3") => `<g transform="translate(${x} ${y}) scale(${s / 40})" fill="none" stroke="${col}" stroke-width="3"><circle cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="9"/><path d="M20 4v5M20 31v5M4 20h5M31 20h5"/></g>`;
const COIN_I = (x, y, s, col = "#ffb53d") => `<g transform="translate(${x} ${y}) scale(${s / 40})" fill="none" stroke="${col}" stroke-width="3"><circle cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="10.5" stroke-dasharray="2 3"/><rect x="15" y="15" width="10" height="10" rx="2" transform="rotate(-12 20 20)"/></g>`;
export const curIcon = (cur, x, y, s) => (cur === "coins" ? COIN_I(x, y, s) : CHIP_I(x, y, s));

/** Ring of chase bulbs along an ellipse. */
const bulbsRing = (cx, cy, rx, ry, n, r = 4, on = "#fff2b0", every = 2) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, lit = i % every === 0;
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r + 2.5}" fill="${on}" opacity="${lit ? .35 : 0}" filter="url(#sg-soft)"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${lit ? on : "#7a6a3a"}" stroke="#3a2a08" stroke-width="1"/>${lit ? `<circle cx="${(x - r * .35).toFixed(1)}" cy="${(y - r * .35).toFixed(1)}" r="${r * .35}" fill="#fff"/>` : ""}`;
}).join("");
const bulbsLine = (x1, y1, x2, y2, n, r = 3.5, on = "#fff2b0") => Array.from({ length: n }, (_, i) => {
  const t = n === 1 ? 0 : i / (n - 1), x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t, lit = i % 2 === 0;
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r + 2}" fill="${on}" opacity="${lit ? .35 : 0}" filter="url(#sg-soft)"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${lit ? on : "#7a6a3a"}" stroke="#3a2a08" stroke-width="1"/>`;
}).join("");
const rivets = (pts) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="url(#sg-chrome)" stroke="#333" stroke-width=".8"/>`).join("");
const neonText = (t, x, y, size, col, core = "#fff", font = "Righteous", extra = "") => `<g filter="url(#sg-neon)"><text x="${x}" y="${y}" text-anchor="middle" font-family="${font}" font-size="${size}" fill="none" stroke="${col}" stroke-width="${size / 9}" stroke-linejoin="round" ${extra}>${t}</text>
  <text x="${x}" y="${y}" text-anchor="middle" font-family="${font}" font-size="${size}" fill="none" stroke="${core}" stroke-width="${size / 28}" stroke-linejoin="round" ${extra}>${t}</text></g>`;
/** Big bevelled title lettering (gold or chrome face, dark outline). */
const title = (t, x, y, size, face = "url(#sg-gold)", font = "Open Sans", weight = 800, ls = 2, out = "#1a0a00") => `
  <text x="${x + 2}" y="${y + 3}" text-anchor="middle" font-family="${font}" font-weight="${weight}" font-size="${size}" letter-spacing="${ls}" fill="rgba(0,0,0,.5)">${t}</text>
  <text x="${x}" y="${y}" text-anchor="middle" font-family="${font}" font-weight="${weight}" font-size="${size}" letter-spacing="${ls}" fill="none" stroke="${out}" stroke-width="${size / 6}" stroke-linejoin="round">${t}</text>
  <text x="${x}" y="${y}" text-anchor="middle" font-family="${font}" font-weight="${weight}" font-size="${size}" letter-spacing="${ls}" fill="${face}">${t}</text>`;

/* -------------------------------------------------------------- toppers (art above the cabinet, y 0..230) */
const TOP = {
  luckyChip(p, t, W) { const cx = W / 2;
    const rays = Array.from({ length: 18 }, (_, i) => `<path d="M${cx} 120 L${cx + Math.cos(i / 18 * 6.283) * 200} ${120 + Math.sin(i / 18 * 6.283) * 200} L${cx + Math.cos((i + .5) / 18 * 6.283) * 200} ${120 + Math.sin((i + .5) / 18 * 6.283) * 200}Z" fill="#ffcf5a" opacity=".16"/>`).join("");
    return `<path d="M30 230 V120 A${cx - 30} 110 0 0 1 ${W - 30} 120 V230Z" fill="url(#${p}lac)" stroke="url(#sg-gold)" stroke-width="6"/>
    <clipPath id="${p}tc"><path d="M36 228 V120 A${cx - 36} 104 0 0 1 ${W - 36} 120 V228Z"/></clipPath>
    <g clip-path="url(#${p}tc)"><rect width="${W}" height="240" fill="url(#${p}topbg)"/>${rays}</g>
    ${bulbsRing(cx, 120, cx - 44, 96, 30, 4.2)}
    <g transform="translate(${cx - 82} 30) scale(1.64)">${chip("#c8102e", "", "#fff")}</g>
    <circle cx="${cx}" cy="112" r="50" fill="#8a0a18"/><circle cx="${cx}" cy="112" r="44" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 3"/>
    <text x="${cx}" y="102" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="15" letter-spacing="5" fill="#fff">LUCKY</text>
    ${title("CHIP", cx, 136, 34, "url(#sg-gold)")}
    <rect x="${cx - 120}" y="186" width="240" height="34" rx="17" fill="#1a0306" stroke="url(#sg-gold)" stroke-width="3"/>
    <text x="${cx}" y="209" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="15" letter-spacing="4" fill="#ffcf5a">PAYS POKER CHIPS</text>`; },

  neon(p, t, W) { const cx = W / 2;
    const sky = [[30, 150], [30, 120], [60, 120], [60, 96], [86, 96], [86, 132], [110, 132], [110, 80], [140, 80], [140, 60], [150, 60], [150, 80], [176, 80], [176, 118], [210, 118], [210, 100], [240, 100], [240, 70], [268, 70], [268, 112], [300, 112], [300, 88], [330, 88], [330, 128], [360, 128], [360, 104], [390, 104], [390, 150]];
    return `<rect x="22" y="22" width="${W - 44}" height="206" rx="26" fill="#0b0618" stroke="url(#sg-chrome)" stroke-width="5"/>
    <rect x="32" y="32" width="${W - 64}" height="186" rx="18" fill="url(#${p}topbg)"/>
    <path d="M${sky.map((q) => q.join(" ")).join(" L")}Z" fill="#120a2a" opacity=".9"/>
    ${Array.from({ length: 26 }, (_, i) => `<rect x="${44 + (i * 53) % 330}" y="${92 + (i * 29) % 52}" width="4" height="5" fill="${i % 3 ? "#ffd86a" : "#7af1ff"}" opacity=".7"/>`).join("")}
    ${neonText("NEON", cx, 98, 62, "#ff2fd8", "#ffe0fb")}
    ${neonText("NIGHTS", cx, 160, 46, "#22e4ff", "#e0fdff", "Righteous", 'letter-spacing="8"')}
    <g filter="url(#sg-neon)" fill="none" stroke-linecap="round"><path d="M58 70 l8 -18 8 18 -18 -11 h20Z" stroke="#ffe23d" stroke-width="3.5"/><path d="M${W - 76} 52 h24 l-12 14Z M${W - 64} 66 v18 M${W - 72} 86 h16" stroke="#4dff7a" stroke-width="3.5" stroke-linejoin="round"/></g>
    <g filter="url(#sg-neon)"><path d="M48 196 H${W - 48}" stroke="#ff2fd8" stroke-width="4" stroke-dasharray="14 8"/></g>
    <rect x="${cx - 6}" y="2" width="12" height="22" fill="url(#sg-chromeh)"/>`; },

  tokens(p, t, W) { const cx = W / 2;
    const stack = (x, y, n, s = 1) => Array.from({ length: n }, (_, i) => `<g transform="translate(${x} ${y - i * 9 * s})"><ellipse cx="0" cy="6" rx="${30 * s}" ry="${9 * s}" fill="#8a5e12"/><rect x="${-30 * s}" y="0" width="${60 * s}" height="${6 * s}" fill="url(#sg-goldh)"/><ellipse cx="0" cy="0" rx="${30 * s}" ry="${9 * s}" fill="url(#sg-gold)" stroke="#6a4408" stroke-width="1.2"/><ellipse cx="0" cy="0" rx="${18 * s}" ry="${5 * s}" fill="none" stroke="#7a5210" stroke-width="1.4"/></g>`).join("");
    return `<path d="M24 230 V70 Q24 30 64 30 H${W - 64} Q${W - 24} 30 ${W - 24} 70 V230Z" fill="url(#${p}lac)" stroke="url(#sg-gold)" stroke-width="5"/>
    <rect x="38" y="44" width="${W - 76}" height="176" rx="16" fill="url(#${p}topbg)"/>
    ${Array.from({ length: 9 }, (_, i) => `<rect x="${48 + i * 38}" y="50" width="22" height="164" fill="#fff" opacity=".04"/>`).join("")}
    ${stack(86, 196, 9)}${stack(cx, 196, 13, 1.1)}${stack(W - 86, 196, 7)}
    <g transform="translate(${cx - 120} 44) rotate(-18) scale(.42)">${coin()}</g><g transform="translate(${cx + 78} 56) rotate(14) scale(.38)">${coin()}</g><g transform="translate(${cx + 120} 104) rotate(30) scale(.3)">${coin()}</g>
    <rect x="${cx - 150}" y="8" width="300" height="56" rx="10" fill="#2a1604" stroke="url(#sg-gold)" stroke-width="4"/>${rivets([[cx - 140, 18], [cx + 140, 18], [cx - 140, 54], [cx + 140, 54]])}
    ${title("TOKEN TOWER", cx, 49, 32, "url(#sg-gold)", "Open Sans", 800, 3)}
    <rect x="${cx - 112}" y="198" width="224" height="26" rx="13" fill="#2a1604" stroke="#ffb53d" stroke-width="2"/>
    <text x="${cx}" y="216" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="13" letter-spacing="4" fill="#ffb53d">PAYS ARCADE COINS</text>`; },

  diamond(p, t, W) { const cx = W / 2;
    return `<path d="M40 230 L40 120 Q${cx} -10 ${W - 40} 120 L${W - 40} 230Z" fill="url(#${p}lac)" stroke="url(#sg-chrome)" stroke-width="6"/>
    <path d="M52 228 L52 124 Q${cx} 8 ${W - 52} 124 L${W - 52} 228Z" fill="url(#${p}topbg)"/>
    ${Array.from({ length: 14 }, (_, i) => { const x = 70 + (i * 61) % (W - 140), y = 100 + (i * 37) % 110; return `<path d="M${x} ${y - 6} l1.6 4.4 4.4 1.6 -4.4 1.6 -1.6 4.4 -1.6 -4.4 -4.4 -1.6 4.4 -1.6Z" fill="#fff" opacity=".8"/>`; }).join("")}
    <g transform="translate(${cx - 70} 26) scale(1.4)">${SYMS.diamond()}</g>
    <g transform="translate(${cx - 34} -6) scale(.68)">${SYMS.crown()}</g>
    ${title("DIAMOND", cx, 192, 38, "url(#sg-chrome)", "Marcellus", 400, 6, "#06183a")}
    <text x="${cx}" y="218" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="13" letter-spacing="9" fill="#bfe6ff">D E L U X E</text>`; },

  wheel(p, t, W, o = {}) { const cx = W / 2, cy = 118, R = 100;
    const segs = WHEEL_SEGS; void ["GRAND", "50", "MINI", "200", "MAXI", "100", "MINI", "500", "MAJOR", "50", "MINI", "250", "MAXI", "100", "MINI", "1K"];
    const cols = { GRAND: "#d0142a", MAJOR: "#7a2bd0", MAXI: "#1f62d8", MINI: "#16924a" };
    const n = segs.length, a = 360 / n;
    const sl = segs.map((s, i) => { const a0 = (i * a - 90 - a / 2) * Math.PI / 180, a1 = ((i + 1) * a - 90 - a / 2) * Math.PI / 180;
      const f = cols[s] || (i % 4 === 1 ? "#f4ead2" : "#ffd25a");
      return `<path d="M${cx} ${cy} L${cx + Math.cos(a0) * R} ${cy + Math.sin(a0) * R} A${R} ${R} 0 0 1 ${cx + Math.cos(a1) * R} ${cy + Math.sin(a1) * R}Z" fill="${f}" stroke="#2a1a05" stroke-width="1.2"/>
      <text transform="translate(${cx} ${cy}) rotate(${i * a})" x="0" y="${-R + 30}" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="${s.length > 3 ? 10 : 13}" fill="${cols[s] ? "#fff" : "#2a1a05"}" style="writing-mode:tb" letter-spacing="-1">${s}</text>`; }).join("");
    const pegs = Array.from({ length: n }, (_, i) => { const ang = (i * a - 90 - a / 2) * Math.PI / 180; return `<circle cx="${cx + Math.cos(ang) * (R - 3)}" cy="${cy + Math.sin(ang) * (R - 3)}" r="3" fill="url(#sg-chrome)"/>`; }).join("");
    return `<rect x="${cx - 18}" y="200" width="36" height="32" fill="url(#sg-goldh)"/>
    <circle cx="${cx}" cy="${cy}" r="${R + 22}" fill="url(#${p}lac)" stroke="url(#sg-gold)" stroke-width="6"/>
    ${bulbsRing(cx, cy, R + 12, R + 12, 32, 3.6)}
    <circle cx="${cx}" cy="${cy}" r="${R + 2}" fill="#2a1a05"/><g class="slw" style="transform-origin:${cx}px ${cy}px" transform="rotate(${o.wheelRot || 0} ${cx} ${cy})">${sl}${pegs}</g>
    <circle cx="${cx}" cy="${cy}" r="24" fill="url(#sg-gold)" stroke="#2a1a05" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="15" fill="url(#${p}lac)" stroke="url(#sg-gold)" stroke-width="2"/>
    <path d="M${cx - 13} ${cy - R - 26} H${cx + 13} L${cx} ${cy - R + 8}Z" fill="url(#sg-red)" stroke="#2a0606" stroke-width="2"/><circle cx="${cx}" cy="${cy - R - 20}" r="5" fill="url(#sg-chrome)"/>
    <rect x="18" y="186" width="${W - 36}" height="44" rx="10" fill="url(#${p}lac)" stroke="url(#sg-gold)" stroke-width="4"/>
    ${title("BIG WHEEL", cx, 218, 28, "url(#sg-gold)", "Open Sans", 800, 5)}`; },

  vault(p, t, W) { const cx = W / 2, cy = 112;
    const bolts = Array.from({ length: 12 }, (_, i) => { const ang = i * 30 * Math.PI / 180; return `<circle cx="${cx + Math.cos(ang) * 86}" cy="${cy + Math.sin(ang) * 86}" r="6" fill="url(#sg-chrome)" stroke="#222" stroke-width="1.2"/>`; }).join("");
    const spokes = [0, 60, 120].map((r) => `<rect x="${cx - 4}" y="${cy - 62}" width="8" height="124" rx="4" fill="url(#sg-chromeh)" transform="rotate(${r + 15} ${cx} ${cy})"/><circle cx="${cx}" cy="${cy - 62}" r="7" fill="url(#sg-gold)" transform="rotate(${r + 15} ${cx} ${cy})"/><circle cx="${cx}" cy="${cy + 62}" r="7" fill="url(#sg-gold)" transform="rotate(${r + 15} ${cx} ${cy})"/>`).join("");
    return `<rect x="22" y="14" width="${W - 44}" height="216" rx="14" fill="url(#${p}lac)" stroke="url(#sg-gold)" stroke-width="5"/>
    <rect x="34" y="26" width="${W - 68}" height="192" rx="8" fill="url(#sg-carbon)"/>
    <circle cx="${cx}" cy="${cy}" r="102" fill="#2a2c30" stroke="url(#sg-chrome)" stroke-width="8"/>
    <circle cx="${cx}" cy="${cy}" r="92" fill="url(#sg-chrome)" stroke="#333" stroke-width="2"/>${bolts}
    <circle cx="${cx}" cy="${cy}" r="72" fill="#3a3c42" stroke="#1a1a1e" stroke-width="3"/>${spokes}
    <svg x="${cx - 52}" y="${cy - 66}" width="104" height="118" viewBox="-14 -40 128 146">${BANKER.replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>
    <rect x="${cx - 140}" y="186" width="280" height="40" rx="8" fill="#0d0d10" stroke="url(#sg-gold)" stroke-width="3"/>
    ${title("SMUG'S VAULT", cx, 215, 26, "url(#sg-gold)", "Marcellus", 400, 4)}
    ${rivets([[40, 32], [W - 40, 32], [40, 200], [W - 40, 200]])}`; },

  cosmic(p, t, W) { const cx = W / 2;
    const stars = Array.from({ length: 40 }, (_, i) => `<circle cx="${40 + (i * 97) % (W - 80)}" cy="${30 + (i * 53) % 180}" r="${(i % 3) * .6 + .6}" fill="#fff" opacity="${.4 + (i % 4) * .15}"/>`).join("");
    return `<path d="M26 230 V80 C26 20 ${W - 26} 20 ${W - 26} 80 V230Z" fill="url(#${p}lac)" stroke="url(#sg-chrome)" stroke-width="5"/>
    <path d="M38 228 V84 C38 34 ${W - 38} 34 ${W - 38} 84 V228Z" fill="url(#${p}topbg)"/>${stars}
    <ellipse cx="${cx}" cy="112" rx="130" ry="30" fill="none" stroke="#7af1ff" stroke-width="2" stroke-dasharray="4 6" opacity=".6" transform="rotate(-10 ${cx} 112)"/>
    <g transform="translate(${cx - 70} 40) scale(1.4)">${SYMS.planet()}</g>
    <g transform="translate(${W - 120} 34) scale(.7)">${SYMS.rocket()}</g>
    <circle cx="80" cy="70" r="16" fill="url(#sg-pearl)"/><circle cx="74" cy="66" r="3" fill="#c9c0d6"/><circle cx="86" cy="76" r="4" fill="#c9c0d6"/>
    ${neonText("COSMIC CASH", cx, 206, 36, "#7af1ff", "#fff", "Righteous", 'letter-spacing="3"')}`; },

  reef(p, t, W) { const cx = W / 2;
    const bubbles = Array.from({ length: 16 }, (_, i) => `<circle cx="${54 + (i * 71) % (W - 108)}" cy="${40 + (i * 43) % 120}" r="${2 + (i % 4) * 1.6}" fill="none" stroke="#dffcff" stroke-width="1.4" opacity=".7"/>`).join("");
    const scatter = [[cx - 90, 150, "chipRed"], [cx + 54, 152, "coin"], [cx - 30, 168, "chipBlue"], [cx + 20, 138, "coin"], [cx - 60, 130, "coin"], [cx + 84, 128, "chipGreen"]].map(([x, y, k]) => symbol(k, x, y, 34)).join("");
    return `<path d="M24 230 V96 C70 40 120 70 ${cx} 34 C${W - 120} 70 ${W - 70} 40 ${W - 24} 96 V230Z" fill="url(#${p}lac)" stroke="url(#sg-gold)" stroke-width="5"/>
    <path d="M36 228 V102 C76 54 124 82 ${cx} 48 C${W - 124} 82 ${W - 76} 54 ${W - 36} 102 V228Z" fill="url(#${p}topbg)"/>
    ${Array.from({ length: 5 }, (_, i) => `<path d="M${60 + i * 70} 50 L${30 + i * 76} 228 L${70 + i * 76} 228Z" fill="#dffcff" opacity=".06"/>`).join("")}${bubbles}
    <path d="M40 220 C60 180 80 200 90 160 M70 222 C76 190 96 196 100 176 M${W - 50} 222 C${W - 70} 180 ${W - 90} 200 ${W - 96} 164" stroke="#ff7a8a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <g transform="translate(${cx - 58} 92) scale(1.16)">${SYMS.chest()}</g>${scatter}
    ${title("TREASURE REEF", cx, 84, 30, "url(#sg-gold)", "Open Sans", 800, 2, "#032a2a")}`; },

  fire(p, t, W) { const cx = W / 2;
    const flame = `M24 230 V150 C24 110 40 96 50 70 C56 92 70 96 74 84 C72 50 96 30 110 10 C112 40 128 54 140 46 C146 30 160 20 176 6 C176 30 196 44 ${cx} 28 C${cx + 14} 44 ${cx + 34} 30 ${cx + 34} 6 C${cx + 50} 20 ${cx + 64} 30 ${cx + 70} 46 C${cx + 82} 54 ${cx + 98} 40 ${cx + 100} 10 C${cx + 114} 30 ${cx + 138} 50 ${cx + 136} 84 C${cx + 140} 96 ${cx + 154} 92 ${cx + 160} 70 C${cx + 170} 96 ${W - 24} 110 ${W - 24} 150 V230Z`;
    return `<path d="${flame}" fill="url(#sg-orange)" stroke="#5a0a02" stroke-width="4"/>
    <path d="${flame}" fill="url(#${p}topbg)" transform="translate(${cx} 230) scale(.86 .8) translate(${-cx} -230)"/>
    <g transform="translate(${cx - 150} 74)">${[0, 1, 2].map((i) => `<g transform="translate(${i * 100} 0) scale(1)">${SYMS.seven()}</g>`).join("")}</g>
    <rect x="${cx - 120}" y="186" width="240" height="38" rx="19" fill="#2a0402" stroke="url(#sg-gold)" stroke-width="3"/>
    ${title("FIRE 7s", cx, 214, 26, "url(#sg-orange)", "Open Sans", 800, 6, "#2a0402")}`; },

  clover(p, t, W) { const cx = W / 2;
    return `<path d="M30 230 V110 Q30 30 ${cx} 30 Q${W - 30} 30 ${W - 30} 110 V230Z" fill="url(#${p}lac)" stroke="url(#sg-gold)" stroke-width="6"/>
    <path d="M42 228 V112 Q42 42 ${cx} 42 Q${W - 42} 42 ${W - 42} 112 V228Z" fill="url(#${p}topbg)"/>
    ${bulbsLine(48, 222, 48, 112, 8)}${bulbsLine(W - 48, 222, W - 48, 112, 8)}
    <g transform="translate(${cx - 82} 30) scale(1.64)">${SYMS.horseshoe()}</g>
    <g transform="translate(${cx - 40} 68) scale(.8)">${SYMS.clover()}</g>
    ${title("LUCKY", cx, 186, 30, "url(#sg-gold)", "Open Sans", 800, 8, "#062a12")}
    <text x="${cx}" y="216" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="16" letter-spacing="7" fill="#c8f5c8">CLOVER</text>`; },
};

/* -------------------------------------------------------------- themes */
export const THEMES = [
  { key: "luckyChip", name: "Lucky Chip", lac: ["#3a0509", "#a3101f", "#3a0509"], accent: "#ffcf5a", topbg: ["#5a0a12", "#1a0306"], lcd: ["#2a0408", "#0d0103"], reel: "light", shape: "upright", pays: "chips",
    syms: ["chipRed", "chipBlue", "chipGreen", "chipBlack", "seven", "bar1", "bar2", "wild", "chipGold"], jp: [52480, 10240, 2510, 25] },
  { key: "neon", name: "Neon Nights", lac: ["#12061f", "#2b0d4a", "#12061f"], accent: "#ff2fd8", topbg: ["#1a0b3a", "#05020d"], lcd: ["#0b0518", "#020105"], reel: "dark", shape: "curve", pays: "chips",
    syms: ["n7", "ncherry", "nstar", "nmartini", "nheart", "nchip", "nbar"], jp: [48900, 9875, 2345, 20] },
  { key: "tokens", name: "Token Tower", lac: ["#2a1604", "#7a4a12", "#2a1604"], accent: "#ffb53d", topbg: ["#4a2a08", "#1a0c02"], lcd: ["#2a1604", "#0c0601"], reel: "light", shape: "upright", pays: "coins",
    syms: ["coin", "joystick", "ticket", "star", "dice", "bell", "wild", "A", "K"], jp: [500, 150, 60, 20], jpCur: "coins" },
  { key: "diamond", name: "Diamond Deluxe", lac: ["#06183a", "#1d4a8a", "#06183a"], accent: "#7cd4ff", topbg: ["#0b2a5a", "#020a1a"], lcd: ["#04112a", "#01050d"], reel: "light", shape: "curve", pays: "chips",
    syms: ["diamond", "crown", "chipPurple", "star", "A", "K", "Q", "wild"], jp: [75200, 15400, 3120, 30] },
  { key: "wheel", name: "Big Wheel", lac: ["#1e0838", "#4a1a80", "#1e0838"], accent: "#ffd25a", topbg: ["#3a1466", "#120424"], lcd: ["#1a0632", "#06010e"], reel: "light", shape: "upright", pays: "chips",
    syms: ["bonus", "seven3", "chipBlue", "chipRed", "bell", "cherry", "bar3", "J", "Q"], jp: [61300, 12020, 2980, 25] },
  { key: "vault", name: "Smug's Vault", lac: ["#0a0a0c", "#2a2a30", "#0a0a0c"], accent: "#e2c07f", topbg: ["#202024", "#0a0a0c"], lcd: ["#121214", "#050506"], reel: "dark", shape: "upright", pays: "chips",
    syms: ["banker", "goldbar", "bag", "safe", "chipBlack", "chipGold", "T", "J", "Q"], jp: [99000, 20000, 4000, 30] },
  { key: "classic", name: "Old Silver", lac: ["#3a1e0a", "#7a4a22", "#3a1e0a"], accent: "#ffe9a8", topbg: ["#5a2a10", "#2a1004"], lcd: ["#000", "#000"], reel: "light", shape: "classic", pays: "chips",
    syms: ["cherry", "bell", "bar1", "seven", "bar2", "chipRed"], jp: [25000, 5000, 1000, 15] },
  { key: "cosmic", name: "Cosmic Cash", lac: ["#060a2a", "#1a2a6a", "#060a2a"], accent: "#7af1ff", topbg: ["#0d1250", "#02030f"], lcd: ["#050826", "#01020a"], reel: "dark", shape: "curve", pays: "both",
    syms: ["planet", "rocket", "starburst", "coin", "chipBlue", "chipPurple", "K", "Q", "wild"], jp: [44400, 8800, 2200, 20] },
  { key: "reef", name: "Treasure Reef", lac: ["#032a2a", "#0b6a66", "#032a2a"], accent: "#5ff5e0", topbg: ["#0a5a6a", "#021a22"], lcd: ["#022226", "#010a0c"], reel: "light", shape: "upright", pays: "both",
    syms: ["chest", "pearl", "starfish", "anchor", "coin", "chipGreen", "A", "T", "wild"], jp: [38700, 7900, 1950, 20] },
  { key: "fire", name: "Fire 7s", lac: ["#2a0402", "#8a1a06", "#2a0402"], accent: "#ff8a1f", topbg: ["#5a0a02", "#1a0200"], lcd: ["#200301", "#080100"], reel: "light", shape: "upright", pays: "chips",
    syms: ["flame7", "seven", "sevenGold", "bar1", "bar2", "bar3", "cherry", "chipRed"], jp: [57700, 11500, 2700, 25] },
  { key: "clover", name: "Lucky Clover", lac: ["#04200f", "#0e5a2a", "#04200f"], accent: "#8af58a", topbg: ["#0e4a22", "#021208"], lcd: ["#042010", "#010804"], reel: "light", shape: "curve", pays: "both",
    syms: ["clover", "horseshoe", "goldbar", "coin", "chipGreen", "bell", "J", "Q", "K"], jp: [41200, 8200, 2050, 25] },
];
export const theme = (k) => THEMES.find((t) => t.key === k);

/** A 5x3 grid of symbol keys for a theme (deterministic per theme unless given). */
export function grid(t, s = 7) { seed = [...t.key].reduce((a, c) => a + c.charCodeAt(0), 0) * 97 + s;
  return Array.from({ length: 5 }, () => Array.from({ length: 3 }, () => t.syms[Math.floor(rnd() * t.syms.length)])); }

/** Jackpot meters. style "stack" = GRAND full width over MAJOR/MAXI/MINI. */
export function meters(p, t, x, y, w, h, o2 = {}) { const { glow = "", rows = false } = o2;
  const jc = (i) => (i === 3 || t.jpCur === "coins" ? "coins" : "chips");
  const cap = (i, cx, cy, cw, ch, big) => { const T = TIERS[i], lit = glow === T.k;
    return `<g>${lit ? `<rect x="${cx - 4}" y="${cy - 4}" width="${cw + 8}" height="${ch + 8}" rx="${ch / 2 + 4}" fill="${T.c}" filter="url(#sg-glow)"/>` : ""}
    <rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="${ch / 2}" fill="#07070a" stroke="${T.c}" stroke-width="${big ? 3 : 2.2}"/>
    <rect x="${cx + 3}" y="${cy + 3}" width="${cw - 6}" height="${ch / 2 - 2}" rx="${ch / 2 - 3}" fill="#fff" opacity=".07"/>
    <text x="${cx + ch * (big ? .55 : .4)}" y="${cy + ch * .64}" font-family="Open Sans" font-weight="800" font-size="${ch * (big ? .4 : .3)}" letter-spacing="${big ? 3 : .5}" fill="${T.c}">${T.k}</text>
    ${(() => { const v = fmt(o2.jpv ? o2.jpv[i] : t.jp[i]), fs = ch * (big ? .54 : .44), vx = cx + cw - ch * .45, iw = ch * .6; return `<g class="sli-${i}" data-x="${vx}" data-fs="${fs}" data-iw="${iw}">${curIcon(jc(i), vx - v.length * fs * .6 - iw - 2, cy + ch * .2, iw)}</g>`; })()}
    <text class="slj-${i}" x="${cx + cw - ch * .45}" y="${cy + ch * .7}" text-anchor="end" font-family="Open Sans" font-weight="800" font-size="${ch * (big ? .54 : .44)}" fill="${lit ? "#fff" : "#ffe9a8"}">${fmt(o2.jpv ? o2.jpv[i] : t.jp[i])}</text></g>`; };
  if (rows) { const g = 4, rh = (h - 3 * g) / 4; return [0, 1, 2, 3].map((i) => cap(i, x, y + i * (rh + g), w, rh, true)).join(""); }
  const g = 4, h1 = h * .52, h2 = h - h1 - g, w3 = (w - 2 * g) / 3;
  return cap(0, x, y, w, h1, true) + cap(1, x, y + h1 + g, w3, h2) + cap(2, x + w3 + g, y + h1 + g, w3, h2) + cap(3, x + 2 * (w3 + g), y + h1 + g, w3, h2);
}

/** The LCD with 5x3 reels, payline tabs, meter strip. Region given in machine units. */
export function screen(p, t, x, y, w, h, o = {}) {
  const G = o.grid || grid(t), dark = t.reel === "dark";
  const top = 26, bot = 36, side = 12, rx = x + side, ry = y + top, rw = w - side * 2, rh = h - top - bot, cw = rw / 5, ch = rh / 3;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="url(#${p}lcd)"/>
  <text x="${x + w / 2}" y="${y + 18}" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="11" letter-spacing="4" fill="${t.accent}">${t.name.toUpperCase()} · ${t.shape === "classic" ? "1 LINE" : "10 LINES"}</text>`;
  for (let c = 0; c < 5; c++) {
    const cx = rx + c * cw;
    s += `<rect x="${cx + 1.5}" y="${ry}" width="${cw - 3}" height="${rh}" fill="url(#${p}${dark ? "reelD" : "reelL"})"/>`;
    const spin = o.spin && o.spin.includes(c);
    if (!o.blank) {
      s += `<g ${spin ? 'filter="url(#sg-blurv)" opacity=".85"' : ""}>`;
      for (let r = 0; r < 3; r++) s += symbol(G[c][r], cx + cw * .1, ry + r * ch + (ch - cw * .8) / 2, cw * .8);
      s += `</g>`;
      s += `<rect x="${cx + 1.5}" y="${ry}" width="${cw - 3}" height="${rh}" fill="url(#${p}reelShade)"/>`;
    }
  }
  s += Array.from({ length: 4 }, (_, i) => `<rect x="${rx + (i + 1) * cw - 1.5}" y="${ry}" width="3" height="${rh}" fill="url(#sg-goldh)" opacity=".9"/>`).join("");
  // payline tabs
  const tabC = ["#ff3b4e", "#3fb0ff", "#3ddc84", "#ffd25a", "#c46bff"];
  for (let i = 0; i < 5; i++) { const ty = ry + 10 + i * (rh - 20) / 4;
    s += `<rect x="${x + 1}" y="${ty - 5}" width="10" height="10" rx="2" fill="${tabC[i]}"/><text x="${x + 6}" y="${ty + 3}" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="7" fill="#111">${i + 1}</text>
    <rect x="${x + w - 11}" y="${ty - 5}" width="10" height="10" rx="2" fill="${tabC[4 - i]}"/><text x="${x + w - 6}" y="${ty + 3}" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="7" fill="#111">${i + 6}</text>`; }
  // win line + frames
  if (o.win) { const pts = o.win.rows.map((r, c) => [rx + c * cw + cw / 2, ry + r * ch + ch / 2]);
    s += `<polyline points="${[[rx - 6, pts[0][1]], ...pts, [rx + rw + 6, pts[4][1]]].map((q) => q.join(",")).join(" ")}" fill="none" stroke="${o.win.col || "#ffd25a"}" stroke-width="7" stroke-linejoin="round" opacity=".55" filter="url(#sg-soft)"/>
    <polyline points="${[[rx - 6, pts[0][1]], ...pts, [rx + rw + 6, pts[4][1]]].map((q) => q.join(",")).join(" ")}" fill="none" stroke="#fff6c8" stroke-width="2.4" stroke-linejoin="round"/>`;
    o.win.rows.slice(0, o.win.n || 5).forEach((r, c) => { s += `<rect x="${rx + c * cw + 4}" y="${ry + r * ch + 3}" width="${cw - 8}" height="${ch - 6}" rx="6" fill="none" stroke="${o.win.col || "#ffd25a"}" stroke-width="3.2"/><rect x="${rx + c * cw + 4}" y="${ry + r * ch + 3}" width="${cw - 8}" height="${ch - 6}" rx="6" fill="none" stroke="#fff" stroke-width="1"/>`; }); }
  // meter strip
  const my = y + h - bot + 6, mh = bot - 12, mw = (w - 24 - 8) / 3;
  [["CREDIT", o.credit ?? "2,000", "chips"], ["BET", o.bet ?? "50", "chips"], ["WIN", o.won ?? "0", t.pays === "coins" ? "coins" : "chips"]].forEach(([l, v, cur], i) => {
    const mx = x + 12 + i * (mw + 4);
    s += `<rect x="${mx}" y="${my}" width="${mw}" height="${mh}" rx="4" fill="#000" stroke="${t.accent}" stroke-opacity=".45" stroke-width="1"/>
    <text x="${mx + 6}" y="${my + mh * .68}" font-family="Open Sans" font-weight="700" font-size="${mh * .34}" letter-spacing="1.5" fill="${t.accent}" opacity=".85">${l}</text>
    <text class="slm-${l.toLowerCase()}" x="${mx + mw - 6}" y="${my + mh * .72}" text-anchor="end" font-family="Open Sans" font-weight="800" font-size="${mh * .5}" fill="${l === "WIN" && v !== "0" ? "#fff36a" : "#ffb53d"}">${v}</text>`;
  });
  return s;
}

export function defs(p, t, W) {
  return `<defs>
  <linearGradient id="${p}lac" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${t.lac[0]}"/><stop offset=".18" stop-color="${t.lac[1]}"/><stop offset=".42" stop-color="${t.lac[0]}"/><stop offset=".7" stop-color="${t.lac[1]}"/><stop offset="1" stop-color="${t.lac[2]}"/></linearGradient>
  <linearGradient id="${p}topbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.topbg[0]}"/><stop offset="1" stop-color="${t.topbg[1]}"/></linearGradient>
  <radialGradient id="${p}lcd" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="${t.lcd[0]}"/><stop offset="1" stop-color="${t.lcd[1]}"/></radialGradient>
  <linearGradient id="${p}reelL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9ab92"/><stop offset=".18" stop-color="#fbf5e8"/><stop offset=".5" stop-color="#ffffff"/><stop offset=".82" stop-color="#fbf5e8"/><stop offset="1" stop-color="#b9ab92"/></linearGradient>
  <linearGradient id="${p}reelD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".2" stop-color="${t.lac[1]}" stop-opacity=".55"/><stop offset=".5" stop-color="${t.lac[1]}" stop-opacity=".8"/><stop offset=".8" stop-color="${t.lac[1]}" stop-opacity=".55"/><stop offset="1" stop-color="#000"/></linearGradient>
  <linearGradient id="${p}reelShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".14" stop-color="#000" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
  <linearGradient id="${p}glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".35" stop-color="#fff" stop-opacity=".04"/><stop offset=".36" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="${p}deck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a40"/><stop offset=".15" stop-color="#18181c"/><stop offset="1" stop-color="#050506"/></linearGradient>
  <radialGradient id="${p}floor" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${t.accent}" stop-opacity=".45"/><stop offset="1" stop-color="${t.accent}" stop-opacity="0"/></radialGradient>
  </defs>`;
}

const BTN = (x, y, w, h, col, label) => `<rect x="${x}" y="${y + 3}" width="${w}" height="${h}" rx="5" fill="#000"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${col}" stroke="rgba(255,255,255,.5)" stroke-width="1"/>
  <rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h * .42}" rx="3" fill="#fff" opacity=".35"/><text x="${x + w / 2}" y="${y + h * .7}" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="${Math.min(8, h * .42)}" fill="#111">${label}</text>`;

/** Full cabinet. opts: id prefix, grid, win, spin, glow (tier), credit/bet/won. Returns {svg, W, H}. */
export function machine(t, o = {}) {
  const p = (o.id || t.key) + "-";
  if (t.shape === "classic") return classic(p, t, o);
  const W = 420, H = 980, curve = t.shape === "curve";
  let s = defs(p, t, W);
  s += `<ellipse cx="${W / 2}" cy="${H - 22}" rx="${W * .55}" ry="22" fill="url(#${p}floor)"/><ellipse cx="${W / 2}" cy="${H - 26}" rx="${W * .46}" ry="10" fill="#000" opacity=".55"/>`;
  s += TOP[t.key](p, t, W, o);
  // cabinet shell
  s += `<path d="M20 ${curve ? 236 : 300} H${W - 20} L${W - 14} ${H - 40} H14Z" fill="url(#${p}lac)" stroke="#000" stroke-width="2"/>`;
  // side light pipes
  for (const lx of [10, W - 22]) s += `<rect x="${lx}" y="${curve ? 240 : 302}" width="12" height="${H - (curve ? 290 : 352)}" rx="6" fill="${t.accent}" filter="url(#sg-glow)" opacity=".8"/><rect x="${lx}" y="${curve ? 240 : 302}" width="12" height="${H - (curve ? 290 : 352)}" rx="6" fill="${t.accent}"/><rect x="${lx + 4}" y="${curve ? 244 : 306}" width="4" height="${H - (curve ? 298 : 360)}" rx="2" fill="#fff" opacity=".8"/>`;
  if (!curve) {
    s += `<rect x="16" y="232" width="${W - 32}" height="72" rx="10" fill="url(#sg-chrome)"/><rect x="22" y="238" width="${W - 44}" height="60" rx="7" fill="#0a0a0c"/>`;
    s += meters(p, t, 28, 242, W - 56, 52, o);
    s += `<rect x="16" y="300" width="${W - 32}" height="8" fill="url(#sg-chrome)"/>`;
    s += `<rect x="32" y="314" width="${W - 64}" height="286" rx="18" fill="url(#sg-chrome)" stroke="#222" stroke-width="1.5"/><rect x="38" y="320" width="${W - 76}" height="274" rx="13" fill="#000"/>`;
    s += screen(p, t, 42, 324, W - 84, 266, o);
    s += `<rect x="38" y="320" width="${W - 76}" height="274" rx="13" fill="url(#${p}glass)"/>`;
  } else {
    // tall curved screen: meters inside the glass, extra highlight band to show the curve
    s += `<path d="M28 250 Q28 236 44 236 H${W - 44} Q${W - 28} 236 ${W - 28} 250 V606 H28Z" fill="url(#sg-chrome)" stroke="#222" stroke-width="1.5"/>`;
    s += `<path d="M36 252 Q36 244 46 244 H${W - 46} Q${W - 36} 244 ${W - 36} 252 V598 H36Z" fill="#000"/>`;
    s += `<rect x="42" y="250" width="${W - 84}" height="70" rx="8" fill="url(#${p}lcd)"/>` + meters(p, t, 50, 258, W - 100, 56, o);
    s += screen(p, t, 42, 326, W - 84, 268, o);
    s += `<path d="M36 252 Q36 244 46 244 H${W - 46} Q${W - 36} 244 ${W - 36} 252 V598 H36Z" fill="url(#${p}glass)"/><rect x="${W - 92}" y="246" width="18" height="350" fill="#fff" opacity=".06"/><rect x="58" y="246" width="7" height="350" fill="#fff" opacity=".08"/>`;
  }
  // nameplate band with speakers, card reader, ticket printer
  s += `<rect x="24" y="610" width="${W - 48}" height="40" rx="6" fill="url(#sg-chromeh)"/><rect x="30" y="614" width="${W - 60}" height="32" rx="4" fill="#141418"/>
  <rect x="36" y="618" width="70" height="24" rx="12" fill="url(#sg-grill)" stroke="#2a2a2e"/><rect x="${W - 106}" y="618" width="70" height="24" rx="12" fill="url(#sg-grill)" stroke="#2a2a2e"/>
  <rect x="118" y="622" width="44" height="7" rx="2" fill="#000" stroke="#555"/><circle cx="168" cy="626" r="2.5" fill="#3ddc84"/><text x="140" y="640" text-anchor="middle" font-family="Open Sans" font-weight="700" font-size="6" letter-spacing="1" fill="#888">PLAYER CARD</text>
  <rect x="${W - 170}" y="621" width="56" height="9" rx="2" fill="#000" stroke="${t.accent}" stroke-opacity=".7"/><text x="${W - 142}" y="641" text-anchor="middle" font-family="Open Sans" font-weight="700" font-size="6" letter-spacing="1" fill="#888">TICKET OUT</text>
  <text x="${W / 2}" y="636" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="10" letter-spacing="3" fill="${t.accent}">5 REELS</text>`;
  // button deck (slanted)
  s += `<path d="M26 656 H${W - 26} L${W - 8} 728 H8Z" fill="url(#${p}deck)" stroke="#000" stroke-width="2"/><path d="M26 656 H${W - 26} L${W - 24} 662 H28Z" fill="#fff" opacity=".18"/>`;
  s += BTN(40, 676, 44, 18, "#ffd25a", "LINES") + BTN(92, 676, 44, 18, "#3fb0ff", "BET −") + BTN(144, 676, 44, 18, "#3fb0ff", "BET +") + BTN(196, 676, 44, 18, "#3ddc84", "AUTO") + BTN(40, 700, 70, 18, "#ff3b4e", "CASH OUT") + BTN(118, 700, 70, 18, "#c46bff", "MAX BET");
  s += `<ellipse cx="${W - 92}" cy="${706}" rx="56" ry="17" fill="#000"/><ellipse cx="${W - 92}" cy="${700}" rx="56" ry="17" fill="${t.accent}" filter="url(#sg-glow)" opacity=".7"/><ellipse cx="${W - 92}" cy="700" rx="54" ry="16" fill="${t.accent}" stroke="#fff" stroke-width="1.5"/><ellipse cx="${W - 92}" cy="695" rx="40" ry="7" fill="#fff" opacity=".45"/>
  <text x="${W - 92}" y="706" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="16" letter-spacing="4" fill="#1a0a00">SPIN</text>
  <rect x="${W - 196}" y="672" width="40" height="12" rx="3" fill="#000" stroke="#666"/><rect x="${W - 192}" y="676" width="32" height="3" fill="#3ddc84" opacity=".8"/>`;
  // belly glass
  s += `<rect x="24" y="738" width="${W - 48}" height="146" rx="10" fill="url(#sg-chrome)"/><rect x="30" y="744" width="${W - 60}" height="134" rx="6" fill="url(#${p}topbg)"/>`;
  s += belly(p, t, W);
  s += `<rect x="30" y="744" width="${W - 60}" height="134" rx="6" fill="url(#${p}glass)"/>`;
  // base + kick plate
  s += `<rect x="14" y="890" width="${W - 28}" height="8" fill="url(#sg-chrome)"/><rect x="16" y="898" width="${W - 32}" height="44" fill="url(#sg-plate)"/><rect x="16" y="938" width="${W - 32}" height="6" fill="${t.accent}"/><rect x="16" y="938" width="${W - 32}" height="6" fill="${t.accent}" filter="url(#sg-glow)"/>`;
  return { svg: `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`, W, H };
}

function belly(p, t, W) {
  const cx = W / 2, y = 744, h = 134;
  const rays = Array.from({ length: 16 }, (_, i) => { const a0 = i / 16 * Math.PI, a1 = (i + .5) / 16 * Math.PI; return `<path d="M${cx} ${y + h} L${cx - Math.cos(a0) * 260} ${y + h - Math.sin(a0) * 260} L${cx - Math.cos(a1) * 260} ${y + h - Math.sin(a1) * 260}Z" fill="${t.accent}" opacity=".12"/>`; }).join("");
  const picks = t.syms.filter((k) => !/^[AKQJT]$/.test(k) && k !== "wild").slice(0, 3);
  return `<clipPath id="${p}bc"><rect x="30" y="${y}" width="${W - 60}" height="${h}" rx="6"/></clipPath><g clip-path="url(#${p}bc)">${rays}
  ${symbol(picks[1] || picks[0], 46, y + 40, 76)}${symbol(picks[2] || picks[0], W - 122, y + 40, 76)}${symbol(picks[0], cx - 46, y + 24, 92)}
  <rect x="30" y="${y + h - 30}" width="${W - 60}" height="30" fill="#000" opacity=".55"/>
  <text x="${cx}" y="${y + h - 10}" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="13" letter-spacing="5" fill="${t.accent}">MINI · MAXI · MAJOR · GRAND</text></g>`;
}

/** Vintage cast-chrome machine on a wooden stand, 3 reels + side lever. */
function classic(p, t, o) {
  const W = 470, H = 980, cx = 210;
  let s = defs(p, t, W);
  s += `<ellipse cx="${cx}" cy="${H - 22}" rx="${W * .5}" ry="22" fill="url(#${p}floor)"/><ellipse cx="${cx}" cy="${H - 26}" rx="${W * .4}" ry="10" fill="#000" opacity=".55"/>`;
  // stand
  s += `<path d="M44 600 H376 L362 944 H58Z" fill="url(#${p}lac)" stroke="#1a0a02" stroke-width="2"/>${Array.from({ length: 7 }, (_, i) => `<path d="M${70 + i * 46} 610 Q${80 + i * 46} 760 ${68 + i * 46} 936" stroke="#2a1404" stroke-width="1.4" fill="none" opacity=".5"/>`).join("")}
  <rect x="38" y="596" width="344" height="14" rx="3" fill="url(#sg-chrome)"/><rect x="52" y="930" width="316" height="14" fill="url(#sg-chrome)"/>
  <rect x="78" y="640" width="264" height="152" rx="12" fill="url(#sg-goldh)"/><rect x="86" y="648" width="248" height="134" rx="8" fill="#0a0604"/>
  <text x="${cx}" y="668" text-anchor="middle" font-family="Marcellus" font-size="13" letter-spacing="5" fill="#e2c07f">PROGRESSIVE JACKPOTS</text>`;
  s += meters(p, t, 96, 676, 228, 100, { ...o, rows: true });
  s += `<text x="${cx}" y="840" text-anchor="middle" font-family="Marcellus" font-size="30" letter-spacing="10" fill="url(#sg-gold)">OLD SILVER</text><text x="${cx}" y="870" text-anchor="middle" font-family="Open Sans" font-weight="700" font-size="11" letter-spacing="6" fill="#e2c07f">EST. 1931 · THREE REEL BELL</text>`;
  // lever
  s += `<rect x="372" y="300" width="34" height="96" rx="12" fill="url(#sg-chromeh)" stroke="#333"/><path d="M392 310 L432 ${o.pull ? 300 : 150}" stroke="url(#sg-chromeh)" stroke-width="12" stroke-linecap="round"/><path d="M392 310 L432 ${o.pull ? 300 : 150}" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/><circle cx="432" cy="${o.pull ? 300 : 146}" r="22" fill="url(#sg-cherry)" stroke="#3a0004" stroke-width="2"/><circle cx="424" cy="${o.pull ? 292 : 138}" r="6" fill="#fff" opacity=".8"/>`;
  // body: art-deco chrome casting
  s += `<path d="M40 590 V250 Q40 210 80 210 H340 Q380 210 380 250 V590Z" fill="url(#sg-chromeh)" stroke="#333" stroke-width="2"/>
  <path d="M60 210 Q60 90 ${cx} 70 Q360 90 360 210Z" fill="url(#sg-chromeh)" stroke="#333" stroke-width="2"/>
  <path d="M80 206 Q84 110 ${cx} 94 Q336 110 340 206Z" fill="url(#${p}topbg)" stroke="#2a1404" stroke-width="2"/>
  ${Array.from({ length: 9 }, (_, i) => `<path d="M${cx} 206 L${92 + i * 29.5} 112" stroke="#e2c07f" stroke-width="1.5" opacity=".35"/>`).join("")}
  ${bulbsLine(96, 196, 324, 196, 13, 4)}
  <g transform="translate(${cx - 40} 92) scale(.8)">${SYMS.bell()}</g>
  <path d="M${cx - 46} 20 L${cx} 4 L${cx + 46} 20 L${cx + 30} 74 H${cx - 30}Z" fill="url(#sg-chromeh)" stroke="#333" stroke-width="2"/><g transform="translate(${cx - 22} 18) scale(.44)">${SYMS.star()}</g>`;
  // 3 reel windows
  const G = o.grid || [["cherry"], ["bell"], ["seven"]];
  s += `<rect x="64" y="236" width="292" height="160" rx="16" fill="#1a1a1e" stroke="url(#sg-chrome)" stroke-width="6"/>`;
  for (let i = 0; i < 3; i++) { const x = 80 + i * 90;
    s += `<rect x="${x}" y="252" width="80" height="128" rx="8" fill="url(#${p}reelL)" stroke="#000" stroke-width="2"/>`;
    if (!o.blank) { s += symbol(G[i][0] === undefined ? G[i] : (G[i][1] || G[i][0]), x + 6, 282, 68);
    s += `<rect x="${x}" y="252" width="80" height="128" rx="8" fill="url(#${p}reelShade)"/>`; } }
  s += `<rect x="70" y="314" width="280" height="4" fill="#d0142a" opacity=".85"/><rect x="64" y="236" width="292" height="160" rx="16" fill="url(#${p}glass)"/>`;
  // payout card + coin slot
  s += `<rect x="70" y="410" width="280" height="96" rx="8" fill="#f3e6c4" stroke="url(#sg-gold)" stroke-width="4"/>
  ${[["seven", "×100"], ["bar2", "×40"], ["bell", "×20"], ["cherry", "×5"]].map(([k, v], i) => { const x = 82 + (i % 2) * 136, y = 418 + Math.floor(i / 2) * 42; return symbol(k, x, y, 30) + symbol(k, x + 28, y, 30) + symbol(k, x + 56, y, 30) + `<text x="${x + 124}" y="${y + 22}" text-anchor="end" font-family="Marcellus" font-size="18" fill="#3a1a04">${v}</text>`; }).join("")}
  <rect x="300" y="520" width="44" height="40" rx="6" fill="url(#sg-chrome)" stroke="#333"/><rect x="316" y="526" width="12" height="28" rx="3" fill="#111"/><text x="322" y="572" text-anchor="middle" font-family="Open Sans" font-weight="700" font-size="7" fill="#333">CHIPS</text>
  <path d="M70 520 H280 V546 Q${cx - 30} 590 70 546Z" fill="url(#sg-chromeh)" stroke="#333" stroke-width="2"/><rect x="90" y="530" width="170" height="12" rx="6" fill="#111"/>
  ${Array.from({ length: 6 }, (_, i) => `<rect x="${52 + i * 54}" y="224" width="30" height="6" rx="3" fill="#fff" opacity=".5"/>`).join("")}`;
  return { svg: `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`, W, H };
}

/** Just the machine's screen area, cropped (for zoom concepts). y0/y1 in machine units. */
export function crop(t, o, y0, y1) {
  const m = machine(t, o);
  return m.svg.replace(/viewBox="0 0 (\d+) (\d+)"/, `viewBox="0 ${y0} ${m.W} ${y1 - y0}"`);
}
