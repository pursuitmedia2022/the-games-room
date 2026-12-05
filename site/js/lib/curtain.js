// Red velvet theatre curtains, brought over from The Collection.
// curtain({ show, during, hold }) closes the curtains, shows `show` (an element or HTML) on them,
// holds, runs `during` while they are still shut (swap the screen behind), then opens them. Resolves when they are fully open.
import { soundOn } from "./fx.js";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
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
    if (reduced()) { await during?.(); return; }
    const el = ensure();
    const box = el.querySelector(".show");
    box.replaceChildren();
    if (Array.isArray(show)) box.append(...show.filter(Boolean)); else if (show instanceof Node) box.append(show); else if (show) box.innerHTML = show;
    el.className = "curtain on"; void el.offsetWidth;
    el.classList.add("closing"); swish(false);
    // Hold on the closed curtain until any logo has fully loaded, so it never pops in half-drawn.
    const imgs = [...box.querySelectorAll("img")].map((i) => i.decode ? i.decode().catch(() => {}) : null);
    await Promise.all([wait(1000), Promise.race([Promise.all(imgs), wait(6000)])]);
    el.classList.add("showing");
    await wait(show ? hold : 150);
    await during?.();
    el.classList.remove("closing", "showing"); el.classList.add("closed"); void el.offsetWidth;
    el.classList.remove("closed"); el.classList.add("opening"); swish(true);
    await wait(1050);
    el.className = "curtain";
  };
  return (busy = busy.then(run, run));
}
