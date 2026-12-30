// Opening welcome: the app opens on closed curtains (they are in index.html itself), the Las Vegas sign (the main logo) rises onto them, its lights run on, shapes and confetti burst out from behind it,
// then the curtains open on the table. Once per browser session.
import { curtain } from "./curtain.js";

// The main logo: the Las Vegas welcome sign (Kevin 2026-12-28, "Love it!"). Pictures and css/vegas.css are made by tools/vegas.
const pic = (name, cls = "") => `<img class="vs-${name} ${cls}" src="/brand/vegas/${name}.webp" alt="" draggable="false">`;
const ROUND = ["spade", "query", "heart", "pawn", "rook", "diamond", "query2", "club", "chip", "cork", "cork2", "chip2"]; // small 3D shapes that burst out from behind the sign
export const SIGN = `<span class="vegas" aria-hidden="true"><span class="vs-conf">${"<i></i>".repeat(16)}</span>${ROUND.map((n) => pic(n, "vs-item")).join("")}${pic("sign")}<span class="vs-lit">${pic("lit-red")}${pic("lit-gold")}</span>${pic("spark")}${pic("dice")}</span>`;

// `ready`: a promise to wait for on the closed curtains (a phone being turned sideways or going full screen), so the show isn't missed.
export function welcome(ready) {
  const lift = () => document.documentElement.classList.remove("intro-wait");
  try { if (sessionStorage.getItem("welcomed")) { lift(); return Promise.resolve(); } sessionStorage.setItem("welcomed", "1"); } catch { /* private mode */ }
  const el = document.createElement("div");
  el.className = "wsign";
  el.innerHTML = SIGN;
  // the home table's own sign starts its show from the top as the curtains open, so its shapes are seen bursting out
  const again = () => document.querySelectorAll(".home-sign .vs-item, .home-sign .vs-conf").forEach((x) => x.getAnimations?.().forEach((a) => { a.currentTime = 0; }));
  return curtain({ before: ready, show: el, hold: 7600, during: lift, shut: document.documentElement.classList.contains("intro-wait"), opening: again }).finally(lift);
}
