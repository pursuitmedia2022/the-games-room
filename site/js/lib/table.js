// The home "card table": felt, chips, corner lines and the table print, plus the court cards the hubs and
// games are dealt as. Cards are dealt face down and flip over one after another.
import { SUIT, EMBLEM } from "./emblems.js";

const GOLD = "#e2c07f";
const suitSvg = (s, size, col = GOLD) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><path d="${SUIT[s]}" fill="${col}"/></svg>`;
let uid = 0;
function half(emblem) {
  const id = "emb" + (uid++);
  return `<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid meet" class="half" aria-hidden="true"><defs><filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="2" dy="3" stdDeviation="1.6" flood-color="#000" flood-opacity=".35"/></filter></defs><g filter="url(#${id})">${EMBLEM[emblem] || ""}</g></svg>`;
}
const DICE_GOLD = `<svg viewBox="0 0 64 60" fill="none" class="dice" aria-hidden="true"><g stroke="#e8c98a" stroke-width="3.4" stroke-linejoin="round"><g transform="rotate(16 42 20)"><rect x="27" y="5" width="30" height="30" rx="6.5"/><g fill="#e8c98a" stroke="none"><circle cx="34" cy="12" r="2.6"/><circle cx="50" cy="12" r="2.6"/><circle cx="50" cy="20" r="2.6"/><circle cx="50" cy="28" r="2.6"/><circle cx="34" cy="28" r="2.6"/><circle cx="34" cy="20" r="2.6"/></g></g><g transform="rotate(-14 22 38)"><rect x="6" y="22" width="32" height="32" rx="6.5" fill="#7a0c18"/><g fill="#e8c98a" stroke="none"><circle cx="13.5" cy="29.5" r="2.8"/><circle cx="30.5" cy="29.5" r="2.8"/><circle cx="22" cy="38" r="2.8"/><circle cx="13.5" cy="46.5" r="2.8"/><circle cx="30.5" cy="46.5" r="2.8"/></g></g></g></svg>`;

/** A court card link: corner indices, mirrored emblem halves, the logo (or a title) across the middle. */
export function courtCard({ href, rank, suit, emblem, logo, title, soon, label, data = {}, down = true, plain = false }) {
  const a = document.createElement("a");
  a.className = "pcard" + (down ? " down" : "") + (soon ? " soon" : "") + (plain ? " plain" : "");
  a.href = href;
  if (soon) { a.setAttribute("aria-disabled", "true"); a.addEventListener("click", (e) => e.preventDefault()); }
  a.setAttribute("aria-label", label);
  for (const [k, v] of Object.entries(data)) a.dataset[k] = v;
  const idx = (pos) => `<span class="ix ${pos}"><b>${rank}</b>${suitSvg(suit, 22)}</span>`;
  const mid = logo ? `<img src="${logo}" alt="">` : `<span class="ttl">${title}</span>${soon ? '<span class="soon-tag">Coming soon</span>' : ""}`;
  a.innerHTML = `<span class="pc-inner">
    <span class="side front">${idx("tl")}${idx("br")}${plain ? "" : `<span class="top">${half(emblem)}</span><span class="bot">${half(emblem)}</span>`}<span class="mid">${mid}</span></span>
    <span class="side cback"><span class="lattice">${DICE_GOLD}</span></span></span>`;
  return a;
}

/** Flip a row of face-down cards over one after another. Calls onCard(card, i) as each turns. */
export function deal(cards, { start = 350, gap = 230, onCard } = {}) {
  const timers = cards.map((c, i) => setTimeout(() => { c.classList.remove("down"); onCard && onCard(c, i); }, start + i * gap));
  return () => timers.forEach(clearTimeout);
}

/* ---------- the table decorations (shown on the home table and the hub pages) ---------- */
const diceG = (c, bg) => `<g stroke="${c}" stroke-width="3.4" stroke-linejoin="round" fill="none"><g transform="rotate(16 42 20)"><rect x="27" y="5" width="30" height="30" rx="6.5"/><g fill="${c}" stroke="none"><circle cx="34" cy="12" r="2.6"/><circle cx="50" cy="12" r="2.6"/><circle cx="50" cy="20" r="2.6"/><circle cx="50" cy="28" r="2.6"/><circle cx="34" cy="28" r="2.6"/><circle cx="34" cy="20" r="2.6"/></g></g><g transform="rotate(-14 22 38)"><rect x="6" y="22" width="32" height="32" rx="6.5" fill="${bg}"/><g fill="${c}" stroke="none"><circle cx="13.5" cy="29.5" r="2.8"/><circle cx="30.5" cy="29.5" r="2.8"/><circle cx="22" cy="38" r="2.8"/><circle cx="13.5" cy="46.5" r="2.8"/><circle cx="30.5" cy="46.5" r="2.8"/></g></g></g>`;
// x, y in a 1600x900 layout; chips sit half off the edges.
const CHIPS = [
  [150, -48, "#2a8a4a", -20, 1.2], [262, -30, "#c8102e", 70, 1.15], [1010, -52, "#1d5fbf", -40, 1.15],
  [-52, 330, "#c8102e", -12, 1.3], [-30, 420, "#1d5fbf", 24, 1.2], [40, 600, "#111", 8, 1.25, "#d4b07a"], [-56, 660, "#2a8a4a", 40, 1.2],
  [250, 820, "#1d5fbf", 18, 1.25], [330, 850, "#c8102e", -25, 1.15],
  [1545, 300, "#111", 30, 1.3, "#d4b07a"], [1470, 380, "#c8102e", -8, 1.2], [1550, 470, "#d4b07a", 60, 1.15, "#111"],
  [1250, 830, "#2a8a4a", 14, 1.3], [1170, 858, "#111", -30, 1.15, "#d4b07a"],
];
const chip = ([x, y, c, rot, s, edge = "#fff"]) => `<svg class="pchip${x < 100 || x > 1400 ? " edge" : ""}${x < 400 && y < 0 ? " topleft" : ""}${x < 500 && y > 800 ? " botleft" : ""}" style="left:${(x / 16).toFixed(2)}vw;top:${(y / 9).toFixed(2)}vh;transform:rotate(${rot}deg) scale(${s})" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="${c}"/><circle cx="50" cy="50" r="48" fill="none" stroke="${edge}" stroke-width="9" stroke-dasharray="14.2 11"/><circle cx="50" cy="50" r="33" fill="none" stroke="${edge}" stroke-width="1.5" stroke-dasharray="3 3" opacity=".8"/><g transform="translate(29 29) scale(.66)">${diceG(edge, c)}</g></svg>`;
const corner = (k) => `<svg class="tcorner ${k}" viewBox="0 0 160 160" aria-hidden="true"><path d="M14,150 V14 H150" fill="none" stroke="#d4b07a" stroke-width="2.4" opacity=".75"/></svg>`;
const PRINT = `<svg class="tprint" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><path d="M120,690 Q800,1030 1480,690" fill="none" stroke="#d4b07a" stroke-width="3" opacity=".4" vector-effect="non-scaling-stroke"/><path d="M150,90 Q800,-210 1450,90" fill="none" stroke="#d4b07a" stroke-width="3" opacity=".3" vector-effect="non-scaling-stroke"/></svg>
<svg class="tname" viewBox="380 730 840 140" aria-hidden="true"><path id="tarc" d="M400,772 Q800,882 1200,772" fill="none"/><text font-family="Open Sans, sans-serif" font-size="38" letter-spacing="16" opacity=".85"><textPath href="#tarc" startOffset="50%" text-anchor="middle"><tspan font-weight="300" fill="#f7f3ea">THE </tspan><tspan font-weight="700" fill="#d4b07a">GAMES ROOM</tspan></textPath></text><g opacity=".75"><g transform="translate(446 758) rotate(16 25 23) scale(.78)">${diceG("#d4b07a", "#0f2a1c")}</g><g transform="translate(1104 758) rotate(-16 25 23) scale(.78)">${diceG("#d4b07a", "#0f2a1c")}</g></g></svg>`;

let decoEl = null;
export function tableDeco() {
  if (decoEl) return decoEl;
  decoEl = document.createElement("div");
  decoEl.className = "felt-deco";
  decoEl.innerHTML = PRINT + ["tl", "tr", "bl", "br"].map(corner).join("") + CHIPS.map(chip).join("");
  document.body.prepend(decoEl);
  return decoEl;
}
