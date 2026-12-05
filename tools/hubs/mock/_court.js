// Court-card mockup: suits, emblems (paper-cut style), card faces and backs.
export const SUIT = {
  "♥": "M50,92 C10,62 4,36 22,22 C36,12 48,20 50,32 C52,20 64,12 78,22 C96,36 90,62 50,92Z",
  "♦": "M50,6 Q66,34 88,50 Q66,66 50,94 Q34,66 12,50 Q34,34 50,6Z",
  "♠": "M50,6 C90,40 96,62 78,74 C66,82 56,76 53,70 L60,94 H40 L47,70 C44,76 34,82 22,74 C4,62 10,40 50,6Z",
  "♣": "M50,8 a19,19 0 1,1 -0.1,0Z M26,40 a19,19 0 1,1 -0.1,0Z M74,40 a19,19 0 1,1 -0.1,0Z M46,56 L40,94 H60 L54,56Z",
};
export const RED = { "♥": 1, "♦": 1 };
export const suit = (s, size, col) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}" style="display:block"><path d="${SUIT[s]}" fill="${col}"/></svg>`;
const P = { cream: "#f3e6cc", red: "#c8102e", mustard: "#e0a83a", teal: "#2f7a78", navy: "#1f2d4a", ink: "#efe3c8", pink: "#e46a8a", sky: "#7fb6c9", gold: "#d4b07a" };
// Each emblem draws into a 200x150 half-panel, figure anchored at the bottom (the card's centre line).
export const EMBLEM = {
  party: `<circle cx="100" cy="62" r="40" fill="${P.mustard}"/><path d="M100,0 V22" stroke="${P.ink}" stroke-width="3"/><circle cx="100" cy="62" r="30" fill="${P.sky}"/><path d="M70,62 H130 M100,32 V92 M78,42 H122 M78,82 H122" stroke="${P.cream}" stroke-width="3"/><ellipse cx="38" cy="70" rx="20" ry="26" fill="${P.pink}"/><path d="M38,96 q-6,20 4,44" stroke="${P.ink}" stroke-width="2" fill="none"/><ellipse cx="164" cy="80" rx="18" ry="23" fill="${P.teal}"/><path d="M164,103 q6,18 -2,40" stroke="${P.ink}" stroke-width="2" fill="none"/><rect x="58" y="112" width="10" height="5" fill="${P.red}" transform="rotate(30 63 114)"/><rect x="136" y="20" width="10" height="5" fill="${P.mustard}" transform="rotate(-20 141 22)"/><rect x="20" y="20" width="10" height="5" fill="${P.teal}"/>`,
  classic: `<circle cx="100" cy="70" r="52" fill="${P.mustard}"/><path d="M70,150 h60 v-14 q-6,-6 -12,-8 l-6,-48 h10 v-10 h-8 l10,-26 h-18 v-10 h8 v-8 h-8 v-8 h-12 v8 h-8 v8 h8 v10 h-18 l10,26 h-8 v10 h10 l-6,48 q-6,2 -12,8z" fill="${P.ink}"/><path d="M90,150 h20 l-4,-60 h-12z" fill="${P.navy}" opacity=".5"/>`,
  drinking: `<circle cx="100" cy="58" r="46" fill="${P.pink}"/><path d="M52,40 Q100,110 148,40Z" fill="${P.cream}"/><path d="M60,48 Q100,100 140,48Z" fill="${P.red}"/><path d="M97,84 h6 v56 h-6z M76,140 h48 v6 h-48z" fill="${P.ink}"/><circle cx="128" cy="40" r="8" fill="#7fbf6a"/><path d="M112,18 L136,52" stroke="${P.ink}" stroke-width="3"/><circle cx="80" cy="22" r="4" fill="none" stroke="${P.ink}" stroke-width="2"/><circle cx="70" cy="8" r="3" fill="none" stroke="${P.ink}" stroke-width="2"/>`,
  casino: `<circle cx="100" cy="74" r="60" fill="${P.mustard}"/><circle cx="100" cy="74" r="50" fill="${P.ink}"/>${Array.from({length:12},(_,i)=>`<path d="M100,74 L${100+50*Math.cos(i*Math.PI/6)},${74+50*Math.sin(i*Math.PI/6)} A50,50 0 0,1 ${100+50*Math.cos((i+.5)*Math.PI/6)},${74+50*Math.sin((i+.5)*Math.PI/6)}Z" fill="${P.red}"/>`).join("")}<circle cx="100" cy="74" r="22" fill="${P.teal}"/><circle cx="100" cy="74" r="8" fill="${P.mustard}"/><circle cx="128" cy="40" r="6" fill="${P.cream}"/>`,
  "final-reel": `<circle cx="100" cy="72" r="56" fill="${P.ink}"/><circle cx="100" cy="72" r="12" fill="${P.cream}"/>${[0,1,2,3,4,5].map(i=>`<circle cx="${100+32*Math.cos(i*Math.PI/3)}" cy="${72+32*Math.sin(i*Math.PI/3)}" r="12" fill="${P.mustard}"/>`).join("")}<path d="M150,100 q30,10 40,50 h-20 q-6,-28 -26,-38z" fill="${P.ink}"/>`,
  "one-take": `<rect x="40" y="70" width="120" height="74" fill="${P.ink}"/><path d="M40,48 L160,30 L162,46 L42,64Z" fill="${P.cream}"/>${[0,1,2,3,4].map(i=>`<path d="M${52+i*24},${46-i*3.6} l14,-2 l-8,16 l-14,2z" fill="${P.ink}"/>`).join("")}<path d="M52,92 H148 M52,112 H120" stroke="${P.cream}" stroke-width="4"/><circle cx="140" cy="122" r="8" fill="${P.red}"/>`,
  "picture-this": `<rect x="44" y="20" width="112" height="122" fill="${P.mustard}"/><rect x="56" y="32" width="88" height="98" fill="${P.sky}"/><circle cx="122" cy="56" r="12" fill="${P.cream}"/><path d="M56,130 L86,82 L104,106 L118,90 L144,130Z" fill="${P.teal}"/><rect x="56" y="32" width="44" height="49" fill="${P.ink}" opacity=".85"/><rect x="100" y="81" width="44" height="49" fill="${P.ink}" opacity=".85"/>`,
  "lie-detector": `<circle cx="100" cy="72" r="56" fill="${P.cream}" stroke="${P.ink}" stroke-width="4"/><path d="M52,80 L72,80 L80,48 L92,110 L104,36 L114,96 L122,80 L148,80" fill="none" stroke="${P.red}" stroke-width="6" stroke-linejoin="round"/><path d="M60,140 H140" stroke="${P.ink}" stroke-width="8"/>`,
  "double-bill": `<g transform="rotate(-10 70 80)"><rect x="20" y="44" width="96" height="64" rx="6" fill="${P.red}"/><circle cx="20" cy="76" r="10" fill="${P.cream}"/><path d="M40,76 H96" stroke="${P.cream}" stroke-width="4" stroke-dasharray="6 6"/></g><g transform="rotate(10 130 80)"><rect x="84" y="56" width="96" height="64" rx="6" fill="${P.mustard}"/><circle cx="180" cy="88" r="10" fill="${P.cream}"/><path d="M104,88 H160" stroke="${P.ink}" stroke-width="4" stroke-dasharray="6 6"/></g>`,
  "sound-check": `<circle cx="100" cy="64" r="50" fill="${P.pink}"/><rect x="80" y="24" width="40" height="70" rx="20" fill="${P.ink}"/><path d="M84,40 H116 M84,52 H116 M84,64 H116" stroke="${P.cream}" stroke-width="3"/><path d="M68,80 q32,50 64,0" fill="none" stroke="${P.ink}" stroke-width="6"/><path d="M100,118 V146 M80,146 H120" stroke="${P.ink}" stroke-width="6"/>`,
  timeline: `<path d="M64,18 H136 V30 Q136,62 108,78 Q136,94 136,126 V138 H64 V126 Q64,94 92,78 Q64,62 64,30Z" fill="${P.cream}" stroke="${P.ink}" stroke-width="5"/><path d="M76,36 H124 Q120,58 100,70 Q80,58 76,36Z M80,128 Q90,104 100,100 Q110,104 120,128Z" fill="${P.mustard}"/><rect x="56" y="10" width="88" height="10" fill="${P.ink}"/><rect x="56" y="136" width="88" height="10" fill="${P.ink}"/>`,
  "odd-one-out": `<circle cx="50" cy="96" r="26" fill="${P.teal}"/><circle cx="100" cy="96" r="26" fill="${P.teal}"/><circle cx="150" cy="96" r="26" fill="${P.teal}"/><path d="M100,22 l26,46 h-52z" fill="${P.red}"/>`,
  "close-call": `<circle cx="100" cy="76" r="60" fill="${P.red}"/><circle cx="100" cy="76" r="44" fill="${P.cream}"/><circle cx="100" cy="76" r="28" fill="${P.red}"/><circle cx="100" cy="76" r="12" fill="${P.cream}"/><path d="M168,14 L106,72" stroke="${P.ink}" stroke-width="5"/><path d="M168,14 l14,-4 l-6,14z M160,22 l14,-4 l-6,14z" fill="${P.mustard}"/>`,
  "the-ladder": `<circle cx="132" cy="44" r="28" fill="${P.mustard}"/><path d="M64,150 L84,10 M116,150 L128,10" stroke="${P.ink}" stroke-width="8"/>${[0,1,2,3,4,5].map(i=>`<path d="M${66+i*3},${136-i*24} H${118+i*1.6}" stroke="${P.ink}" stroke-width="6"/>`).join("")}<rect x="96" y="8" width="18" height="18" fill="${P.red}" transform="rotate(12 105 17)"/>`,
};
const BG = { "♥": "#f7dcd6", "♦": "#f7e6cc", "♠": "#dde5ec", "♣": "#dcebdc" };
let uid = 0;
/** A court card: corner indices, mirrored emblem halves, the logo on a band across the middle. */
export function courtCard({ rank, s, emblem, logo, w, h, cls = "", style = "" }) {
  const col = RED[s] ? "#e0283f" : "#d4b07a", id = "g" + (uid++);
  const half = `<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMax meet" class="half"><defs><filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="2" dy="3" stdDeviation="1.6" flood-color="#000" flood-opacity=".35"/></filter></defs><g filter="url(#${id})">${EMBLEM[emblem]}</g></svg>`;
  const GOLDI = "#e2c07f";
  const idx = (pos) => `<span class="ix ${pos}" style="color:${GOLDI}"><b>${rank}</b>${suit(s, w * .07 * 1.15, GOLDI)}</span>`;
  return `<div class="flip ${cls}" style="width:${w}px;height:${h}px;${style}"><div class="inner">
  <div class="side front court" style="--bg:${BG[s]};--sc:${col}">${idx("tl")}${idx("br")}
    <div class="top">${half}</div><div class="bot">${half}</div>
    <div class="mid"><img src="${logo}"></div></div>
  <div class="side cback"><div class="lattice">${DICE_WHITE}</div></div>
  </div></div>`;
}

// The Games Room dice in white, the front die filled with the card-back red so it sits over the back die.
export const DICE_WHITE = `<svg viewBox="0 0 64 60" fill="none" class="dice"><g stroke="#e8c98a" stroke-width="3.4" stroke-linejoin="round"><g transform="rotate(16 42 20)"><rect x="27" y="5" width="30" height="30" rx="6.5"/><g fill="#e8c98a" stroke="none"><circle cx="34" cy="12" r="2.6"/><circle cx="50" cy="12" r="2.6"/><circle cx="50" cy="20" r="2.6"/><circle cx="50" cy="28" r="2.6"/><circle cx="34" cy="28" r="2.6"/><circle cx="34" cy="20" r="2.6"/></g></g><g transform="rotate(-14 22 38)"><rect x="6" y="22" width="32" height="32" rx="6.5" fill="#7a0c18"/><g fill="#e8c98a" stroke="none"><circle cx="13.5" cy="29.5" r="2.8"/><circle cx="30.5" cy="29.5" r="2.8"/><circle cx="22" cy="38" r="2.8"/><circle cx="13.5" cy="46.5" r="2.8"/><circle cx="30.5" cy="46.5" r="2.8"/></g></g></g></svg>`;
