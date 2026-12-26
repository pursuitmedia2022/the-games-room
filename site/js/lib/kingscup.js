// Kings Cup's own look (Kevin 2026-12-23): a ring of real playing cards round a gold chalice. The chalice is a set of
// rendered pictures (tools/game-looks/r2), one per King drawn: another ruby lights and the wine comes up.
// Shared by the TV (games/table/kings-cup.js) and the phones (phone/table.js); sizes live in css/drinks.css.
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

/** A navy card back. */
export function kcBack() {
  const el = h("div", { class: "kc-card kc-bk", "aria-hidden": "true" });
  el.innerHTML = `<svg viewBox="0 0 200 280"><rect width="200" height="280" rx="16" fill="#fffdf6"/><rect x="12" y="12" width="176" height="256" rx="9" fill="#1d2f6f"/><g stroke="#fff" stroke-opacity=".3" stroke-width="3" fill="none">${[0, 1, 2, 3].map((k) => `<path d="M100 ${30 + k * 22} L${176 - k * 17} 140 L100 ${250 - k * 22} L${24 + k * 17} 140Z"/>`).join("")}</g></svg>`;
  return el;
}

/** The chalice. set(kings) lights that many rubies; pass pour to show the drink going in. */
export function chalice(kings = 0) {
  const pics = Array.from({ length: 5 }, (_, i) => h("img", { src: `/brand/kings-cup/cup-${i}.webp`, alt: "", draggable: "false" }));
  const el = h("div", { class: "kc-cup", role: "img" }, h("i", { class: "kc-glow" }), h("i", { class: "kc-shade" }), h("i", { class: "kc-stream" }), pics,
    Array.from({ length: 4 }, (_, i) => h("i", { class: `kc-ruby r${i}` })));
  el.set = (n, pour = false) => {
    pics.forEach((p, i) => p.classList.toggle("on", i <= n));
    el.setAttribute("aria-label", `The King's Cup, ${n} of 4 Kings`);
    el.classList.toggle("full", n === 4);
    if (!pour) return;
    el.classList.remove("pour"); void el.offsetWidth; el.classList.add("pour");
    const ruby = el.querySelector(`.kc-ruby.r${n - 1}`);
    ruby.classList.remove("flash"); void ruby.offsetWidth; ruby.classList.add("flash");
  };
  el.set(kings);
  return el;
}
