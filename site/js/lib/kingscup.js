// Kings Cup's cards, and the King in his bath as the phones and small screens show him (The King's Bathwater, Kevin's pick 2026-12-26). The big stage is
// lib/bathstage.js. Shared by the TV (games/table/kings-cup.js) and the phones (phone/table.js); sizes live in css/drinks.css and css/bathstage.css.
import { h } from "./util.js";
import { rankText, cardName, RED } from "./cards.js";

export const RING = 26; // places in the TV's ring: each holds two cards of the deck
const CROWN = "M58 176 L50 108 L78 132 L100 92 L122 132 L150 108 L142 176Z";

/** A white playing card face. */
export function kcFace(c) {
  const col = RED(c.s) ? "#c81e2c" : "#17171c", t = rankText(c.r);
  const ix = `<text x="32" y="50" font-family="Marcellus, Georgia, serif" font-weight="700" font-size="${t === "10" ? 38 : 46}">${t}</text><text x="32" y="86" font-size="34">${c.s}</text>`;
  const mid = c.r === 13 ? `<path d="${CROWN}" fill="#e2ab46" stroke="${col}" stroke-width="5" stroke-linejoin="round"/><text x="100" y="216" font-size="40">${c.s}</text>`
    : c.r > 10 ? `<text x="100" y="154" font-family="Marcellus, Georgia, serif" font-size="100" fill="#d29a35">${t}</text><text x="100" y="216" font-size="40">${c.s}</text>`
      : `<text x="100" y="178" font-size="118">${c.s}</text>`;
  const el = h("div", { class: "kc-card", role: "img", "aria-label": cardName(c) });
  el.innerHTML = `<svg viewBox="0 0 200 280" aria-hidden="true"><rect width="200" height="280" rx="16" fill="#fffdf6"/><rect x="1" y="1" width="198" height="278" rx="15" fill="none" stroke="#d9d2bf" stroke-width="2"/><g fill="${col}" text-anchor="middle">${ix}<g transform="rotate(180 100 140)">${ix}</g>${mid}</g></svg>`;
  return el;
}

/** A navy card back. Red with a gold crown in Kings Cup (css/bathstage.css). */
export function kcBack() {
  const el = h("div", { class: "kc-card kc-bk", "aria-hidden": "true" });
  el.innerHTML = `<svg viewBox="0 0 200 280"><rect width="200" height="280" rx="16" fill="#fffdf6"/><rect x="12" y="12" width="176" height="256" rx="9" fill="#1d2f6f"/><g stroke="#fff" stroke-opacity=".3" stroke-width="3" fill="none">${[0, 1, 2, 3].map((k) => `<path d="M100 ${30 + k * 22} L${176 - k * 17} 140 L100 ${250 - k * 22} L${24 + k * 17} 140Z"/>`).join("")}</g><path class="kc-crown" d="${CROWN}" display="none"/></svg>`;
  return el;
}

/** The King in his bath, for phones and small screens. set(kings) lights that many rubies and muddies the water; pass pour to show the drink going in. */
export function bathCup(kings = 0) {
  const el = h("div", { class: "kc-cup", role: "img" }, ["tub", "wash", "lord", "near", "stream"].map((c) => h("i", { class: "kc-" + c })), Array.from({ length: 4 }, (_, i) => h("i", { class: `kc-ruby r${i}` })));
  el.set = (n, pour = false) => {
    el.dataset.kings = n; el.setAttribute("aria-label", `The King's bath, ${n} of 4 Kings`);
    el.querySelectorAll(".kc-ruby").forEach((r, i) => r.classList.toggle("on", i < n));
    if (!pour) return;
    el.classList.remove("pour"); void el.offsetWidth; el.classList.add("pour");
  };
  el.set(kings);
  return el;
}
