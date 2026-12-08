/* Casino question pictures (Kevin's pick, 2026-12-06). Three looks take turns, one per question:
   gold foil (subject-colour glow, sparkles, shine sweep, glow pulse), a poker chip in the subject's colour (tossed in
   spinning, bounces, then shines) and a black card (dealt face down, flips over, then shines). The drawing itself comes
   from the caller: draw({ ink, w, colors }) returns markup centred on 0,0 at about ±110 with colours by key.
   Card back = red lattice to the gold border with our gold dice straight on the red (no black anywhere). */

const VB = `viewBox="-180 -140 360 280" xmlns="http://www.w3.org/2000/svg" overflow="visible" role="img" aria-label="Picture"`;
const LIGHT = ["cream", "white", "yellow", "sky", "grey", "gold"];
const REDS = ["red", "orange", "pink", "purple"];
const GEM = { green: "#1f6e48", blue: "#1f3f8a", teal: "#17666a" };
let n = 0;

const defs = (id) => `<linearGradient id="${id}A" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".35" stop-color="#e9c065"/><stop offset=".6" stop-color="#b9862f"/><stop offset=".8" stop-color="#f3d58a"/><stop offset="1" stop-color="#8a5a1c"/></linearGradient>
<linearGradient id="${id}B" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#d9a84a"/><stop offset=".5" stop-color="#8a5a1c"/><stop offset="1" stop-color="#5a3510"/></linearGradient>
<linearGradient id="${id}R" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2343f"/><stop offset="1" stop-color="#8e0f1b"/></linearGradient>
<filter id="${id}s" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b"/>
<feSpecularLighting in="b" surfaceScale="4" specularConstant="1" specularExponent="28" lighting-color="#fff6d8" result="s"><fePointLight x="-100" y="-180" z="140"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="sp"/>
<feComposite in="SourceGraphic" in2="sp" operator="arithmetic" k2="1" k3=".8" result="l"/><feDropShadow in="l" dx="0" dy="8" stdDeviation="6" flood-color="#000" flood-opacity=".6"/></filter>`;

/* The drawing in gold: light parts bright gold, reds casino red, greens/blues as emerald/sapphire, the rest dark gold.
   allGold (history) turns everything gold. */
const gold = (id, draw, s = 1, allGold = false) => draw({ ink: "#3a2208", w: .7 * s, colors: (k) => (LIGHT.includes(k) ? `url(#${id}A)` : !allGold && REDS.includes(k) ? `url(#${id}R)` : !allGold && GEM[k] ? GEM[k] : `url(#${id}B)`) });

const spark = (x, y, k, c = "#fff3c4") => `<path class="tw" style="transform-origin:${x}px ${y}px" d="M${x} ${y - k} Q${x + k * .12} ${y - k * .12} ${x + k} ${y} Q${x + k * .12} ${y + k * .12} ${x} ${y + k} Q${x - k * .12} ${y + k * .12} ${x - k} ${y} Q${x - k * .12} ${y - k * .12} ${x} ${y - k} Z" fill="${c}"/>`;

/* A moving white sheen in the drawing's own shape (screen-blended copy of the drawing filled with a sliding gradient). */
function shine(draw, tf, w, kt = "0;.35;.6;1", delay = 0) {
  const id = "cs" + ++n;
  return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="-60" y1="-120" x2="60" y2="120">
<stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/>
<animateTransform attributeName="gradientTransform" type="translate" values="-320 0; -320 0; 320 0; 320 0" keyTimes="${kt}" dur="4s" begin="${delay}s" repeatCount="indefinite"/></linearGradient></defs>
<g transform="${tf}" style="mix-blend-mode:screen" aria-hidden="true">${draw({ ink: `url(#${id})`, w, colors: () => `url(#${id})` })}</g>`;
}

/* Subject colours: the foil's glow and the chip's colours [face, edge, inner]. */
const GLOW = { science: "#1f3fa8", music: "#6a1fa8", sport: "#0f7a45", history: "#b3122a", geography: "#0e6f7a", general: "#a8741f", screen: "#a81f6a" };
const CHIP = { science: ["#2a5ad6", "#11296e", "#0d1a3d"], music: ["#8a3ad6", "#40106e", "#1d0d33"], sport: ["#1f9a55", "#0b4d29", "#0d2a1a"],
  history: ["#2b2b30", "#0c0c0e", "#3a0c12"], geography: ["#c41e2e", "#7d0d18", "#1d3d2c"], general: ["#d9a32a", "#7a5410", "#1d3d2c"], screen: ["#d63a8a", "#6e1040", "#1d0d1a"] };
const sub = (s) => (GLOW[s] ? s : "general");

export function goldFoil(draw, subject) {
  const id = "cf" + ++n, s = sub(subject), glow = GLOW[s];
  return `<div class="cz cz-foil"><svg ${VB}><defs>${defs(id)}<radialGradient id="${id}v"><stop offset="0" stop-color="${glow}" stop-opacity=".85"/><stop offset=".55" stop-color="${glow}" stop-opacity=".35"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient></defs>
<ellipse rx="185" ry="140" fill="url(#${id}v)"/><g filter="url(#${id}s)">${gold(id, draw, 1, s === "history")}</g>${shine(draw, "", 1, "0;.35;.6;1", .4)}
${spark(-130, -80, 16)}${spark(120, -95, 11)}${spark(140, 70, 14)}${spark(-120, 90, 9)}${spark(40, -120, 8)}</svg></div>`;
}

export function pokerChip(draw, subject) {
  const id = "cc" + ++n, [c, c2, inner] = CHIP[sub(subject)];
  const edge = Array.from({ length: 8 }, (_, i) => `<path d="M0 -132 L0 -108" transform="rotate(${i * 45 + 22.5})" stroke="#f6ecd6" stroke-width="30"/>`).join("");
  return `<div class="cz cz-chip"><div class="cz-in"><svg ${VB}><defs>${defs(id)}<radialGradient id="${id}c" cx=".4" cy=".35"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${c2}"/></radialGradient>
<filter id="${id}d"><feDropShadow dx="0" dy="12" stdDeviation="10" flood-opacity=".6"/></filter></defs>
<g filter="url(#${id}d)"><circle r="134" fill="url(#${id}c)"/>${edge}<circle r="104" fill="none" stroke="url(#${id}A)" stroke-width="5"/><circle r="98" fill="${inner}"/>
<circle r="98" fill="none" stroke="#f6ecd6" stroke-width="2" stroke-dasharray="6 6" opacity=".6"/></g>
<g filter="url(#${id}s)" transform="scale(.6)">${gold(id, draw, 1.3)}</g>${shine(draw, "scale(.6)", 1.3, "0;.45;.7;1", 1.2)}</svg></div></div>`;
}

const SUIT = {
  h: (c) => `<path d="M0 6 C-14 -6 -10 -18 0 -10 C10 -18 14 -6 0 6 Z" fill="${c}"/>`,
  d: (c) => `<path d="M0 -12 L9 0 L0 12 L-9 0 Z" fill="${c}"/>`,
  s: (c) => `<path d="M0 -12 C14 0 10 10 0 4 C-10 10 -14 0 0 -12 Z M0 2 L4 12 L-4 12 Z" fill="${c}"/>`,
  c: (c) => `<g fill="${c}"><circle cy="-6" r="5.5"/><circle cx="-6" cy="2" r="5.5"/><circle cx="6" cy="2" r="5.5"/><path d="M0 2 L4 12 L-4 12 Z"/></g>`,
};
const RS = [["A", "s"], ["K", "h"], ["Q", "d"], ["J", "c"], ["K", "s"], ["Q", "h"], ["A", "d"], ["J", "s"]];
const DICE = (g) => `<g transform="translate(-48 -45) scale(1.5)"><g stroke="${g}" stroke-width="3.4" stroke-linejoin="round" fill="none"><g transform="rotate(16 42 20)"><rect x="27" y="5" width="30" height="30" rx="6.5" fill="#8e1220"/><g fill="${g}" stroke="none"><circle cx="34" cy="12" r="2.6"/><circle cx="50" cy="12" r="2.6"/><circle cx="50" cy="20" r="2.6"/><circle cx="50" cy="28" r="2.6"/><circle cx="34" cy="28" r="2.6"/><circle cx="34" cy="20" r="2.6"/></g></g><g transform="rotate(-14 22 38)"><rect x="6" y="22" width="32" height="32" rx="6.5" fill="#8e1220"/><g fill="${g}" stroke="none"><circle cx="13.5" cy="29.5" r="2.8"/><circle cx="30.5" cy="29.5" r="2.8"/><circle cx="22" cy="38" r="2.8"/><circle cx="13.5" cy="46.5" r="2.8"/><circle cx="30.5" cy="46.5" r="2.8"/></g></g></g></g>`;
function cardBack() {
  const id = "cb" + ++n;
  return `<svg ${VB} aria-hidden="true"><defs><pattern id="${id}p" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="16" height="16" fill="#8e1220"/><path d="M0 8 H16 M8 0 V16" stroke="#d9a84a" stroke-width="1.2" opacity=".45"/></pattern>
<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e3a8"/><stop offset=".4" stop-color="#d4b07a"/><stop offset=".6" stop-color="#a8822f"/><stop offset="1" stop-color="#f2d58e"/></linearGradient>
<filter id="${id}d"><feDropShadow dx="6" dy="14" stdDeviation="10" flood-opacity=".65"/></filter></defs>
<g transform="scale(.84) rotate(6)"><g filter="url(#${id}d)"><rect x="-108" y="-148" width="216" height="296" rx="16" fill="#8e1220"/></g><rect x="-108" y="-148" width="216" height="296" rx="16" fill="url(#${id}p)"/>
<rect x="-98" y="-138" width="196" height="276" rx="10" fill="none" stroke="url(#${id}g)" stroke-width="4"/>${DICE(`url(#${id}g)`)}</g></svg>`;
}

export function blackCard(draw, i = 0) {
  const id = "ck" + ++n, [rank, suit] = RS[i % RS.length], ink = `url(#${id}A)`;
  const pip = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><text x="0" y="0" text-anchor="middle" font-family="'Open Sans','Segoe UI',Arial,sans-serif" font-weight="700" font-size="28" fill="${ink}">${rank}</text><g transform="translate(0 18) scale(.9)">${SUIT[suit](ink)}</g></g>`;
  return `<div class="cz cz-card"><div class="cz-in"><div class="cz-face"><svg ${VB}><defs>${defs(id)}<filter id="${id}d"><feDropShadow dx="6" dy="14" stdDeviation="10" flood-opacity=".65"/></filter><clipPath id="${id}k"><rect x="-98" y="-138" width="196" height="276" rx="10"/></clipPath></defs>
<g transform="scale(.84)"><g transform="rotate(-6)"><g filter="url(#${id}d)"><rect x="-108" y="-148" width="216" height="296" rx="16" fill="#121214"/></g>
<rect x="-98" y="-138" width="196" height="276" rx="10" fill="none" stroke="${ink}" stroke-width="4"/>${pip(-80, -106)}${pip(80, 106, 180)}
<g clip-path="url(#${id}k)"><g transform="scale(.66)" filter="url(#${id}s)">${gold(id, draw, 1.15)}</g>${shine(draw, "scale(.66)", .95, "0;.55;.8;1", 1.4)}</g></g></g>
${spark(150, -100, 14)}${spark(-150, 90, 10)}</svg></div><div class="cz-back">${cardBack()}</div></div></div>`;
}

let turn = 0;
/** The casino picture for one question; the three looks take turns. look: "foil" | "chip" | "card" forces one. */
export function casinoArt(draw, subject, look) {
  const i = turn++;
  const L = ["foil", "chip", "card"].includes(look) ? look : ["foil", "chip", "card"][i % 3];
  return L === "foil" ? goldFoil(draw, subject) : L === "chip" ? pokerChip(draw, subject) : blackCard(draw, Math.floor(i / 3));
}
