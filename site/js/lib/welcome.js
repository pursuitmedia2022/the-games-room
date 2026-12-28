// Opening welcome: the curtains close, The Strip (the main logo) rises onto them, its bulbs race on, it holds a few seconds,
// then the curtains open on the table. Once per browser session.
import { curtain } from "./curtain.js";

// The main logo (Kevin 2026-12-28, "Lets replace the logo with this one"). Pictures made by tools/strip, movement in css/strip.css.
const pic = (file, cls) => `<img class="${cls}" src="/brand/strip/${file}.webp" alt="" draggable="false">`;
export const SIGN = `<span class="strip" aria-hidden="true">${pic("base", "st-base")}<span class="st-lit">${[0, 1, 2].map((i) => pic("b" + i, "st-b")).join("")}</span>${pic("star", "st-star")}</span>`;

export function welcome() {
  const lift = () => document.documentElement.classList.remove("intro-wait");
  try { if (sessionStorage.getItem("welcomed")) { lift(); return Promise.resolve(); } sessionStorage.setItem("welcomed", "1"); } catch { /* private mode */ }
  const el = document.createElement("div");
  el.className = "wsign";
  el.innerHTML = SIGN;
  return curtain({ show: el, hold: 7600, during: lift }).finally(lift);
}
