// Inside Job art (Party hub, Kevin 2026-12-06): gold outline icons, the Business / Evidence cards, the card back
// and the secret role cards. Shared by the TV (games/table/inside-job.js) and the phones (phone/insidejob.js).
// Mafia theme: the Family vs the Rats, led in secret by the Inside Man (an undercover cop).
import { h } from "./util.js";

const GOLD = "#e2c07f";
const dial = `<circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="26"/><circle cx="50" cy="50" r="6"/>${Array.from({ length: 24 }, (_, i) => { const a = i * 15 * Math.PI / 180, r1 = 34, r2 = i % 2 ? 37 : 39; return `<path d="M${(50 + r1 * Math.sin(a)).toFixed(1)} ${(50 - r1 * Math.cos(a)).toFixed(1)} L${(50 + r2 * Math.sin(a)).toFixed(1)} ${(50 - r2 * Math.cos(a)).toFixed(1)}"/>`; }).join("")}<path d="M50 44 V28 M56 50 H72 M50 56 V72 M44 50 H28"/>`;
export const IC = {
  vault: dial,
  rose: `<path d="M50 50 C36 50 30 40 34 30 C38 22 46 22 50 26 C54 22 62 22 66 30 C70 40 64 50 50 50 Z"/><path d="M42 32 C46 38 54 38 58 32 M50 26 V36"/><path d="M50 50 V90 M50 68 C40 60 30 62 26 70 C36 74 44 72 50 68 M50 78 C58 72 68 72 72 78"/>`,
  reel: `<circle cx="28" cy="38" r="18"/><circle cx="72" cy="38" r="18"/><circle cx="28" cy="38" r="5"/><circle cx="72" cy="38" r="5"/><path d="M28 20 V26 M28 50 V56 M10 38 H16 M40 38 H46 M72 20 V26 M72 50 V56 M54 38 H60 M84 38 H90"/><path d="M14 50 L34 74 H66 L86 50"/><rect x="12" y="74" width="76" height="12" rx="3"/>`,
  badge: `<path d="M50 10 L59 28 L79 26 L71 44 L84 60 L64 64 L58 84 L50 72 L42 84 L36 64 L16 60 L29 44 L21 26 L41 28 Z"/><circle cx="50" cy="48" r="11"/>`,
  insider: `<path d="M20 40 H80 M28 40 C28 22 36 14 50 14 C64 14 72 22 72 40 M36 26 C44 22 56 22 64 26"/><path d="M12 40 C12 47 88 47 88 40"/><path d="M50 54 L55 62 L64 61 L60 69 L66 76 L56 77 L50 86 L44 77 L34 76 L40 69 L36 61 L45 62 Z"/>`,
  fedora: `<path d="M20 52 H80 M28 52 C28 32 36 22 50 22 C64 22 72 32 72 52 M36 36 C44 32 56 32 64 36"/><path d="M10 52 C10 62 90 62 90 52"/><path d="M29 46 H71"/>`,
  binoc: `<circle cx="30" cy="62" r="16"/><circle cx="70" cy="62" r="16"/><path d="M18 52 L28 24 H42 L46 52 M82 52 L72 24 H58 L54 52 M42 40 H58"/>`,
  ledger: `<path d="M20 16 H74 C78 16 80 18 80 22 V86 H26 C22 86 20 84 20 80 Z"/><path d="M30 16 V86 M40 32 H70 M40 44 H70 M40 56 H62"/>`,
  car: `<path d="M8 66 V54 L22 50 L34 32 H64 L76 50 L92 54 V66 Z"/><circle cx="28" cy="68" r="9"/><circle cx="72" cy="68" r="9"/><path d="M40 34 V50 M56 32 V50 M22 50 H76"/>`,
  walk: `<rect x="18" y="22" width="40" height="58" rx="5" transform="rotate(-12 38 51)"/><rect x="42" y="20" width="40" height="58" rx="5" transform="rotate(10 62 49)"/><path d="M50 40 L74 64 M74 40 L50 64" transform="rotate(10 62 52)"/>`,
};
export const iconSvg = (k, sz = 40, sw = 3.5, col = GOLD) => `<svg width="${sz}" height="${sz}" viewBox="0 0 100 100" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
export function icon(k, sz = 40, sw = 3.5, col = GOLD) { const s = h("span", { class: "ij-ic" }); s.innerHTML = iconSvg(k, sz, sw, col); return s; }

/** The two kinds of card. B = Business (the Family's), E = Evidence (the Rats'). */
export const KIND = { B: { name: "Business", ic: "rose", col: "#ff6b6b", tint: "rgba(212,42,42,.3)" }, E: { name: "Evidence", ic: "reel", col: "#5aa8ff", tint: "rgba(37,99,212,.3)" } };
/** A Business or Evidence card. opts: size (width px), lit, dim, onPick, tag (small label over it, e.g. BURN). */
export function card(k, { size = 104, lit = false, dim = false, onPick = null, tag = "" } = {}) {
  const K = KIND[k];
  const el = h(onPick ? "button" : "div", { class: "ij-card" + (lit ? " lit" : "") + (dim ? " dim" : ""), type: onPick ? "button" : null, onclick: onPick, style: { "--w": size + "px", "--c": K.col, "--t": K.tint }, "aria-label": K.name + (tag ? `, ${tag}` : "") },
    h("span", { class: "ij-face" }, icon(K.ic, size * .5, 3.2, K.col), h("b", {}, K.name.toUpperCase())), tag ? h("i", { class: "ij-tag" }, tag) : null);
  return el;
}
/** The face-down card (Kevin 2026-12-09): burgundy lattice, a gold pinstripe frame and a gold safe dial (about two thirds of the card). */
const DIAL = (() => {
  let t = "";
  for (let i = 0; i < 40; i++) { const a = i * 9 * Math.PI / 180, r1 = 31, r2 = i % 5 ? 35 : 38.5; t += `M${(50 + r1 * Math.sin(a)).toFixed(2)} ${(50 - r1 * Math.cos(a)).toFixed(2)}L${(50 + r2 * Math.sin(a)).toFixed(2)} ${(50 - r2 * Math.cos(a)).toFixed(2)}`; }
  return `<defs><linearGradient id="ijdg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe7b4"/><stop offset=".45" stop-color="#e2c07f"/><stop offset=".55" stop-color="#a87a35"/><stop offset="1" stop-color="#f2d58e"/></linearGradient></defs>
  <g fill="none" stroke="url(#ijdg)" stroke-linecap="round" stroke-linejoin="round"><circle cx="50" cy="50" r="44" stroke-width="3.2"/><circle cx="50" cy="50" r="40.5" stroke-width="1.2" opacity=".7"/><path d="${t}" stroke-width="1.6"/>
  <circle cx="50" cy="50" r="27" stroke-width="2.6"/><circle cx="50" cy="50" r="22" fill="url(#ijdg)" fill-opacity=".14" stroke-width="1.2"/>
  <path d="M50 30 V40 M50 60 V70 M30 50 H40 M60 50 H70 M35.9 35.9 L42.2 42.2 M64.1 64.1 L57.8 57.8 M64.1 35.9 L57.8 42.2 M35.9 64.1 L42.2 57.8" stroke-width="3.2"/>
  <circle cx="50" cy="50" r="7" fill="url(#ijdg)" stroke-width="1.6"/><path d="M50 5.5 L46 0 H54 Z" fill="url(#ijdg)" stroke="none"/></g>`;
})();
export function back(size = 80) {
  const el = h("div", { class: "ij-card back", style: { "--w": size + "px" }, "aria-hidden": "true" });
  el.innerHTML = `<span class="ij-face"><svg class="ij-dial" viewBox="0 0 100 100">${DIAL}</svg></span>`;
  return el;
}
const THUMB = `<path d="M30 48 H42 V88 H30 Z"/><path d="M42 50 L54 28 Q56 16 64 20 Q70 24 66 38 L64 46 H82 Q90 48 88 56 L82 82 Q80 88 72 88 H42"/>`;
/** A vote card (Kevin picked thumbs, 2026-12-09): Trust = green thumbs up, No Trust = red thumbs down, on the black card face. */
export function voteCard(yes, { size = 96, onPick = null } = {}) {
  const c = yes ? "#5fd08a" : "#ff6b6b";
  const el = h(onPick ? "button" : "div", { class: "ij-card ij-vote " + (yes ? "yes" : "no"), type: onPick ? "button" : null, onclick: onPick, style: { "--w": size + "px", "--c": c, "--t": yes ? "rgba(47,191,122,.26)" : "rgba(212,42,42,.28)" }, "aria-label": yes ? "Trust" : "No Trust" });
  el.innerHTML = `<span class="ij-face"><svg width="${size * .56}" height="${size * .56}" viewBox="0 0 100 100" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${yes ? THUMB : `<g transform="rotate(180 50 54)">${THUMB}</g>`}</svg><b>${yes ? "TRUST" : "NO TRUST"}</b></span>`;
  return el;
}
/** Little hats that sit on a player's chip: a fedora for the Boss, a flat cap for the Right Hand. */
export const HATS = {
  boss: `<svg viewBox="0 0 100 60" aria-hidden="true"><path d="M24 40 Q25 14 36 6 Q43 10 50 8 Q57 10 64 6 Q75 14 76 40 Z" fill="#141416" stroke="#d4b07a" stroke-width="3"/><rect x="25" y="30" width="50" height="8" fill="#c4202f"/><path d="M4 42 Q50 30 96 42 Q100 50 90 50 H10 Q0 50 4 42 Z" fill="#141416" stroke="#d4b07a" stroke-width="3"/></svg>`,
  rh: `<svg viewBox="0 0 100 60" aria-hidden="true"><path d="M14 44 Q12 14 50 10 Q84 10 88 36 Q90 42 82 42 L20 44 Z" fill="#3a3a3e" stroke="#d4b07a" stroke-width="3"/><path d="M8 44 Q34 36 66 44 Q52 54 18 52 Q4 50 8 44 Z" fill="#3a3a3e" stroke="#d4b07a" stroke-width="3"/></svg>`,
};
/** Roles: F = Family, R = Rat, I = the Inside Man. */
export const ROLE = { F: { name: "The Family", short: "Family", ic: "fedora", col: "#ff6b6b" }, R: { name: "A Rat", short: "Rat", ic: "reel", col: "#5aa8ff" }, I: { name: "The Inside Man", short: "Inside Man", ic: "insider", col: "#5aa8ff" } };
export function roleCard(r, size = 220) {
  const R = ROLE[r];
  return h("div", { class: "ij-role", style: { "--w": size + "px", "--c": R.col } }, h("span", { class: "ij-face" }, h("small", {}, "YOU ARE"), icon(R.ic, size * .44, 2.8, R.col), h("b", {}, R.name)));
}
export const POWERS = { peek: ["binoc", "Stakeout"], check: ["ledger", "Check the Books"], ride: ["car", "Take a Ride"] };
