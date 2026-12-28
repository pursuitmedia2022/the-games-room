// Opening welcome: the curtains close, the Las Vegas sign (the main logo) rises onto them, its lights run on, things pop out from behind it,
// then the curtains open on the table. Once per browser session.
import { curtain } from "./curtain.js";

// The main logo: the Las Vegas welcome sign (Kevin 2026-12-28, "PERFECT!"). Pictures and css/vegas.css are made by tools/vegas.
const pic = (name, cls = "") => `<img class="vs-${name} ${cls}" src="/brand/vegas/${name}.webp" alt="" draggable="false">`;
const BEHIND = ["cards", "bubble", "knight", "martini", "red", "black", "blue", "red2"]; // poking out from behind the sign
export const SIGN = `<span class="vegas" aria-hidden="true">${BEHIND.map((n) => pic(n, "vs-item")).join("")}${pic("sign")}<span class="vs-lit">${pic("lit-red")}${pic("lit-gold")}</span>${pic("spark")}${pic("dice")}</span>`;

export function welcome() {
  const lift = () => document.documentElement.classList.remove("intro-wait");
  try { if (sessionStorage.getItem("welcomed")) { lift(); return Promise.resolve(); } sessionStorage.setItem("welcomed", "1"); } catch { /* private mode */ }
  const el = document.createElement("div");
  el.className = "wsign";
  el.innerHTML = SIGN;
  return curtain({ show: el, hold: 7600, during: lift }).finally(lift);
}
