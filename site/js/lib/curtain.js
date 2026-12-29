// Red velvet theatre curtains, brought over from The Collection.
// curtain({ show, during, hold }) closes the curtains, shows `show` (an element or HTML) on them,
// holds, runs `during` while they are still shut (swap the screen behind), then opens them. Resolves when they are fully open.
import { play } from "./fx.js";

const root = document.documentElement;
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
let held = null; // while a curtain is shut: what it is waiting for
/** Keep a shut curtain and its logo where they are until this promise settles, 15 seconds at most (Kevin 2026-12-26: "Why cant the logo in front of
 *  the curtain just stay there until everything is ready to go?"). False if no curtain is shut. */
export function holdCurtain(ready) {
  if (!held) return false;
  held.push(ready); return true;
}
/** Every picture on the page behind has arrived. */
const pictures = () => Promise.allSettled([...document.querySelectorAll("main img:not([loading=lazy])")].filter((i) => i.src && !i.complete).map((i) => new Promise((r) => { i.addEventListener("load", r, { once: true }); i.addEventListener("error", r, { once: true }); })));
async function everythingReady() {
  let late = false; const limit = wait(15000).then(() => { late = true; });
  while (held.length && !late) await Promise.race([Promise.allSettled(held.splice(0)), limit]);
  await Promise.race([pictures(), wait(5000), limit]);
  if (held.length && !late) await everythingReady(); // something else turned up meanwhile
}
// `before`: a promise to wait for (a font, say) before the curtains start to close. `shut`: they are closed already (the app opens that way).
// `opening`: runs as they start to open. `quiet`: no velvet sound (the menu sections, Kevin 2026-12-29). `sound`: played as the logo comes up.
export function curtain({ show, during, hold = 1200, before, shut: already = false, opening, quiet = false, sound } = {}) {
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
    el.className = "curtain on"; void el.offsetWidth; root.classList.add("curtained"); held = [];
    el.classList.add("closing"); if (!already && !quiet) play("curtain");
    const shut = already ? null : move(true);
    // Hold on the closed curtain until any logo has fully loaded, so it never pops in half-drawn.
    const imgs = [...box.querySelectorAll("img")].map((i) => i.decode ? i.decode().catch(() => {}) : null);
    await Promise.all([shut, wait(already ? 200 : 1000), Promise.race([Promise.all(imgs), wait(6000)])]);
    el.classList.add("showing"); if (sound) play(sound);
    // Swap the page behind the closed curtains while the logo is still up, so it is ready before they open.
    try {
      await Promise.all([wait(show ? hold : 150), Promise.resolve().then(() => during?.())]);
      await everythingReady();
    } finally { held = null; }
    // Logo goes back out, the dark stage behind the panels clears, then the curtains open on the new page.
    el.classList.remove("showing"); el.classList.add("closed", "clear");
    await wait(show ? 650 : 50);
    el.classList.remove("closing", "closed"); el.classList.add("opening"); if (!quiet) play("curtain"); opening?.();
    const open = move(false);
    await Promise.race([open, wait(700)]); root.classList.remove("curtained"); // the buttons that sit in front of the curtains come back once these are out of the way
    await open;
    L.getAnimations().forEach((a) => a.cancel()); R.getAnimations().forEach((a) => a.cancel());
    el.className = "curtain";
    box.replaceChildren(); // a moving logo left in here went on being drawn, 60 times a second, for the whole game behind it (2026-12-28)
  };
  return (busy = busy.then(run, run));
}
