// Red velvet theatre curtains, brought over from The Collection.
// curtain({ show, during, hold }) closes the curtains, shows `show` (an element or HTML) on them,
// holds, runs `during` while they are still shut (swap the screen behind), then opens them. Resolves when they are fully open.
import { soundOn } from "./fx.js";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let ac;
function swish(up) {
  if (!soundOn()) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime, len = 0.9, buf = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = buf; f.type = "bandpass"; f.Q.value = 0.8;
    f.frequency.setValueAtTime(up ? 500 : 1400, t); f.frequency.exponentialRampToValueAtTime(up ? 1400 : 450, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(f).connect(g).connect(ac.destination); src.start(t); src.stop(t + len);
  } catch { /* no audio */ }
}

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
export function curtain({ show, during, hold = 1200 } = {}) {
  const run = async () => {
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
    el.classList.add("closing"); swish(false);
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
    el.classList.remove("closing", "closed"); el.classList.add("opening"); swish(true);
    await move(false);
    L.getAnimations().forEach((a) => a.cancel()); R.getAnimations().forEach((a) => a.cancel());
    el.className = "curtain";
  };
  return (busy = busy.then(run, run));
}
