// The home "card table": felt, chips, corner lines and the table print, plus the court cards the hubs and
// games are dealt as. Cards are dealt face down and flip over one after another.
import { SUIT, EMBLEM } from "./emblems.js";
import { fxLogo } from "./logofx.js";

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
  const tag = soon ? '<span class="soon-tag">Coming soon</span>' : "";
  const mid = logo ? `${fxLogo(logo) || `<img src="${logo}" alt="">`}${tag}` : `<span class="ttl">${title}</span>${tag}`;
  a.innerHTML = `<span class="pc-inner">
    <span class="side front">${idx("tl")}${idx("br")}${plain ? "" : `<span class="top">${half(emblem)}</span><span class="bot">${half(EMBLEM[emblem + "-bot"] ? emblem + "-bot" : emblem)}</span>`}<span class="mid">${mid}</span></span>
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
  [-52, 190, "#c8102e", -12, 1.3], [-30, 280, "#1d5fbf", 24, 1.2], [40, 600, "#111", 8, 1.25, "#d4b07a"], [-56, 660, "#2a8a4a", 40, 1.2],
  [40, 832, "#1d5fbf", 18, 1.25], [125, 864, "#c8102e", -25, 1.15],
  [1545, 300, "#111", 30, 1.3, "#d4b07a"], [1470, 380, "#c8102e", -8, 1.2], [1550, 470, "#d4b07a", 60, 1.15, "#111"],
  [1475, 832, "#2a8a4a", 14, 1.3], [1390, 864, "#111", -30, 1.15, "#d4b07a"],
];
const chip = ([x, y, c, rot, s, edge = "#fff"]) => `<svg class="pchip${(x < 100 || x > 1400) && y < 800 ? " edge" : ""}${x < 400 && y < 0 ? " topleft" : ""}${x < 500 && y > 800 ? " botleft" : ""}${y < 0 ? " top" : ""}${y > 800 ? " bot" : ""}" style="left:${(x / 16).toFixed(2)}vw;top:${(y / 9).toFixed(2)}vh;transform:rotate(${rot}deg) scale(${s})" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="${c}"/><circle cx="50" cy="50" r="43.5" fill="none" stroke="${edge}" stroke-width="9" stroke-dasharray="12.87 9.97"/><circle cx="50" cy="50" r="33" fill="none" stroke="${edge}" stroke-width="1.5" stroke-dasharray="3 3" opacity=".8"/><g transform="translate(29 29) scale(.66)">${diceG(edge, c)}</g></svg>`;
const PRINT = `<svg class="tprint" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><path d="M230,670 Q800,800 1370,670" fill="none" stroke="#d4b07a" stroke-width="3" opacity=".4" vector-effect="non-scaling-stroke"/><path d="M150,180 Q800,10 1450,180" fill="none" stroke="#d4b07a" stroke-width="3" opacity=".3" vector-effect="non-scaling-stroke"/></svg>`; // THE GAMES ROOM felt print + dice removed (Kevin 2026-12-05)

/* Sideways phones (html.lphone, Kevin 2026-12-08): the TV chips are hidden there, so a smaller set is tossed loosely
   round the welcome sign / hub logo, the cards and the caption. [x %, y % of the felt beside the rail, colour, turn, size vh, stack]
   Any chip that would sit on a card, the sign/logo or the caption hides itself (fitPhoneChips). */
const R = "#c8102e", B = "#1d5fbf", G = "#2a8a4a", K = "#111", Y = "#d4b07a";
const PHONE_CHIPS = [[13, 6, R, -20, 12], [21, 17, G, 15, 11], [71, 4, B, 30, 12], [80, 13, K, -10, 12], [89, 4, Y, 40, 11],
  [3, 44, Y, 50, 11], [6, 60, R, -8, 12], [91, 42, G, 20, 11], [88, 59, B, -35, 12],
  [8, 83, K, 12, 12], [18, 89, B, -30, 11], [75, 86, R, 25, 12], [85, 80, G, -15, 11]];
const chipFace = (c, edge) => `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="${c}"/><circle cx="50" cy="50" r="43.5" fill="none" stroke="${edge}" stroke-width="9" stroke-dasharray="12.87 9.97"/><circle cx="50" cy="50" r="33" fill="none" stroke="${edge}" stroke-width="1.5" stroke-dasharray="3 3" opacity=".8"/><g transform="translate(29 29) scale(.66)">${diceG(edge, c)}</g></svg>`;
const phoneChip = ([x, y, c, rot, s, n = 1]) => {
  const edge = c === K ? Y : c === Y ? K : "#fff";
  let faces = "";
  for (let i = n - 1; i >= 0; i--) faces += chipFace(c, edge).replace("<svg ", `<svg${i ? ` class="under" style="top:${(i * s * .11).toFixed(2)}vh;left:${((i % 2 ? 1 : -1) * s * .03).toFixed(2)}vh;transform:rotate(${i * 31}deg)"` : ""} `);
  return `<div class="lpchip" style="left:${x}%;top:${y}%;width:${s}vh;height:${s}vh;transform:rotate(${rot}deg)">${faces}</div>`;
};
export function fitPhoneChips() {
  if (!decoEl || !document.documentElement.classList.contains("lphone")) return;
  const keep = [...document.querySelectorAll("main .pcard, main .home-sign, main .hub-logo, main .tcap .c")]
    .map((e) => e.getBoundingClientRect()).filter((r) => r.width);
  decoEl.querySelectorAll(".lpchip").forEach((el) => {
    el.classList.remove("off");
    const r = el.getBoundingClientRect();
    const hit = keep.some((k) => Math.max(0, Math.min(r.right, k.right) - Math.max(r.left, k.left)) * Math.max(0, Math.min(r.bottom, k.bottom) - Math.max(r.top, k.top)) > r.width * r.height * .2);
    el.classList.toggle("off", hit);
  });
}
let fitT = [];
const refit = () => { fitT.forEach(clearTimeout); fitT = [60, 400, 1200, 2600].map((ms) => setTimeout(fitPhoneChips, ms)); };

let decoEl = null;
export function tableDeco() {
  if (decoEl) return decoEl;
  decoEl = document.createElement("div");
  decoEl.className = "felt-deco";
  decoEl.innerHTML = PRINT + CHIPS.map(chip).join("") + PHONE_CHIPS.map(phoneChip).join(""); // corner lines removed (Kevin 2026-12-05)
  document.body.prepend(decoEl);
  addEventListener("resize", refit); addEventListener("hashchange", refit); refit();
  return decoEl;
}

/* ---------- Player chips (Kevin 2026-12-05): one table chip per phone in the room, dropped onto the felt ---------- */
// Each seat gets its own table colour, the player's character icon near the middle and a 3-letter name.
const SEAT = [["#c8102e", "#fff"], ["#1d5fbf", "#fff"], ["#2a8a4a", "#fff"], ["#111", "#d4b07a"],
  ["#6b2fa0", "#fff"], ["#e08a1a", "#fff"], ["#d4b07a", "#111"], ["#0f8a8a", "#fff"]];
const TILT = [-9, 6, -4, 10, -7, 4, -11, 8], LIFT = [0, 1.6, -1.2, 2, -0.6, 1.2, -1.6, 0.8];
const short = (n) => (String(n || "").replace(/[^\p{L}\p{N}]/gu, "").slice(0, 3) || "???").toUpperCase();
let pcRow = null;
export function playerChips({ party, iconEl, iconFor }) {
  const deco = tableDeco();
  pcRow = h2("div", "pc-row"); deco.append(pcRow);
  let room = null;
  const draw = () => {
    const ps = party.online().slice().sort((a, b) => a.slot - b.slot);
    const keep = new Set(ps.map((p) => p.pid));
    pcRow.querySelectorAll(".pkc").forEach((el) => { if (!keep.has(el.dataset.pid)) { el.classList.add("gone"); setTimeout(() => el.remove(), 400); } });
    ps.forEach((p, i) => {
      const [c, edge] = SEAT[p.slot % SEAT.length];
      let el = pcRow.querySelector(`.pkc[data-pid="${CSS.escape(p.pid)}"]:not(.gone)`);
      if (!el) {
        el = h2("div", "pkc drop"); el.dataset.pid = p.pid;
        el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="${c}"/><circle cx="50" cy="50" r="43.5" fill="none" stroke="${edge}" stroke-width="9" stroke-dasharray="12.87 9.97"/><circle cx="50" cy="50" r="33" fill="none" stroke="${edge}" stroke-width="1.5" stroke-dasharray="3 3" opacity=".8"/></svg>`;
        el.append(iconEl(iconFor(p), "pc-ico"), h2("span", "pc-nm"));
        el.addEventListener("animationend", () => el.classList.remove("drop"), { once: true });
      }
      el.style.setProperty("--tilt", TILT[p.slot % 8] + "deg");
      el.style.setProperty("--lift", LIFT[p.slot % 8] + "vh");
      el.style.color = edge;
      el.querySelector(".pc-nm").textContent = short(p.name);
      el.setAttribute("aria-label", p.name);
      pcRow.append(el);
    });
    const half = Math.ceil(ps.length / 2);
    ps.forEach((p, i) => { const el = pcRow.querySelector(`.pkc[data-pid="${CSS.escape(p.pid)}"]:not(.gone)`); if (el) el.style.order = i < half ? i : 100 + i; });
    if (!pcRow.querySelector(".pc-gap")) pcRow.append(h2("div", "pc-gap"));
    pcRow.setAttribute("aria-label", ps.length ? `Players: ${ps.map((p) => p.name).join(", ")}` : "");
  };
  const watch = () => {
    if (party.room && party.room !== room) { room = party.room; room.addEventListener("roster", draw); }
    if (!party.room) room = null;
    draw();
  };
  window.addEventListener("party:change", watch);
  watch();
}
function h2(tag, cls) { const e = document.createElement(tag); e.className = cls; return e; }
