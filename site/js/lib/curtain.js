// Red velvet theatre curtains, brought over from The Collection.
// curtain({ show, during, hold }) closes the curtains, shows `show` (an element or HTML) on them,
// holds, runs `during` while they are still shut (swap the screen behind), then opens them. Resolves when they are fully open.
import { play } from "./fx.js";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function ensure() {
  let el = document.getElementById("curtain");
  if (!el) {
    el = document.createElement("div"); el.id = "curtain"; el.className = "curtain"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<div class="stage"></div><div class="panel left"><div class="velvet"></div><div class="edge"></div></div><div class="panel right"><div class="velvet"></div><div class="edge"></div></div><div class="show"></div>';
    document.body.append(el);
  }
  return el;
}
// Build the curtains as soon as the page is idle, so the first close is smooth on a TV.
(window.requestIdleCallback || setTimeout)(() => ensure());

let busy = Promise.resolve();
/** Resolves once no curtain is closed, moving or waiting its turn (straight away if there is none). */
export async function curtainsOpen() {
  for (let was = null; was !== busy;) { was = busy; await was.catch(() => {}); }
}
// `before`: a promise to wait for (a font, say) before the curtains start to close.
export function curtain({ show, during, hold = 1200, before } = {}) {
  const run = async () => {
    await before;
    // Kevin wants the curtains every time, so they play even when the device asks for reduced motion.
    const el = ensure();
    const box = el.querySelector(".show");
    box.replaceChildren();
    if (Array.isArray(show)) box.append(...show.filter(Boolean)); else if (show instanceof Node) box.append(show); else if (show) box.innerHTML = show;
    // The panels move with the Web Animations API, so they always slide (CSS transitions could snap).
    const L = el.querySelector(".panel.left"), R = el.querySelector(".panel.right");
    const OPEN_L = "translate3d(-108%, -12%, 0) rotate(10deg)", OPEN_R = "translate3d(108%, -12%, 0) rotate(-10deg)", SHUT = "translate3d(0,0,0) rotate(0deg)";
    const move = (closing) => Promise.all([[L, OPEN_L], [R, OPEN_R]].map(([p, open]) => p.animate(
      [{ transform: closing ? open : SHUT }, { transform: closing ? SHUT : open }],
      { duration: closing ? 980 : 1100, easing: closing ? "cubic-bezier(.62,.02,.18,1)" : "cubic-bezier(.38,0,.22,1)", fill: "forwards" }).finished.catch(() => {})));
    el.className = "curtain on"; void el.offsetWidth;
    el.classList.add("closing"); play("curtain");
    const shut = move(true);
    // Hold on the closed curtain until any logo has fully loaded, so it never pops in half-drawn.
    const imgs = [...box.querySelectorAll("img")].map((i) => i.decode ? i.decode().catch(() => {}) : null);
    await Promise.all([shut, wait(1000), Promise.race([Promise.all(imgs), wait(6000)])]);
    el.classList.add("showing");
    // Swap the page behind the closed curtains while the logo is still up, so it is ready before they open.
    await Promise.all([wait(show ? hold : 150), Promise.resolve().then(() => during?.())]);
    // Logo goes back out, the dark stage behind the panels clears, then the curtains open on the new page.
    el.classList.remove("showing"); el.classList.add("closed", "clear");
    await wait(show ? 650 : 50);
    el.classList.remove("closing", "closed"); el.classList.add("opening"); play("curtain");
    await move(false);
    L.getAnimations().forEach((a) => a.cancel()); R.getAnimations().forEach((a) => a.cancel());
    el.className = "curtain";
  };
  return (busy = busy.then(run, run));
}
