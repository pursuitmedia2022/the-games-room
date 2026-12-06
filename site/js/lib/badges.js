// Gold pill badges shared by the menus and the game lobbies.
import { h } from "./util.js";

// A person (or people) and how many can play, e.g. 1–8.
const ONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7.5" r="4"/><path d="M4 21c0-4.4 3.6-7.5 8-7.5s8 3.1 8 7.5z"/></svg>';
const MANY = '<svg viewBox="0 0 30 24" aria-hidden="true"><circle cx="20.5" cy="7" r="3.4" opacity=".75"/><path d="M14 20.5c.3-3.9 3-6.6 6.5-6.6s6.5 2.7 6.8 6.6z" opacity=".75"/><circle cx="11" cy="7.8" r="4"/><path d="M3 21.5c0-4.4 3.6-7.6 8-7.6s8 3.2 8 7.6z"/></svg>';
export function playersBadge(n) {
  const b = h("span", { class: "pbadge", "aria-label": `${n} players` });
  b.innerHTML = (n === "1" ? ONE : MANY) + `<b>${n}</b>`;
  return b;
}
