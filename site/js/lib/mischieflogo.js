// Mischief in Colour's logo, Poster Poppies (Kevin 2027-01-03: "1 absolutely", and then the moving version called the Quill): it writes itself in gold ink,
// the poppies pop open, and later a gleam runs along the letters. <mischief-logo> is the logo on the menu card, in the lobby and on the curtains;
// the intro film (lib/mischieffilm.js) draws it with logoDraw. The pieces and the map of which bit of ink comes when are cut by tools/mischief/logo.py.
import { resting } from "./cool.js";

const DIR = "/brand/mischief/logo/", LW = 880, LH = 600, WRITE = 2.55, GLEAM = [4, 1.9];
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), pop = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const canvas = () => Object.assign(document.createElement("canvas"), { width: LW, height: LH });
let making = null;
/** Its pieces, fetched once. Plain img elements, so lib/tidy.js leaves them alone: the menu needs them too. */
export const logoReady = () => (making ||= Promise.all(["base", "map", "popl", "popr", "dot", "ibody"].map((n) => new Promise((ok, no) => { const i = document.createElement("img"); i.onload = () => ok([n, i]); i.onerror = no; i.src = DIR + n + ".webp"; }))).then((l) => {
  const I = Object.fromEntries(l), c = canvas(), g = c.getContext("2d", { willReadFrequently: true }), read = (i) => { g.clearRect(0, 0, LW, LH); g.drawImage(i, 0, 0); return g.getImageData(0, 0, LW, LH).data; };
  const d = read(I.map), when = new Float32Array(LW * LH); for (let i = 0; i < when.length; i++) when[i] = d[i * 4] + d[i * 4 + 1] / 256;
  return { I, when, ink: read(I.base) };
}).catch((e) => { making = null; throw e; }));

/** Its own paper to write on. */
export function logoPaper(L) { const a = canvas(), b = canvas(), x = a.getContext("2d"), y = b.getContext("2d"), o = x.createImageData(LW, LH), s = y.createImageData(LW, LH); o.data.set(L.ink); return { ...L, a, b, x, y, o, s }; }

/** Draws the logo t seconds in, 880 x 600 from where the canvas is now. */
export function logoDraw(c, P, t) {
  const { I, when, ink } = P, full = t >= WRITE, at = t / 3 * 255;
  const shine = (mid, wide, a) => { const D = P.s.data; for (let i = 0, j = 0; i < when.length; i++, j += 4) { const k = ink[j + 3]; if (!k) continue; const v = 1 - Math.abs(when[i] - mid) / wide; if (v <= 0) { D[j + 3] = 0; continue; } D[j] = 255; D[j + 1] = 250; D[j + 2] = 225; D[j + 3] = k * v * a; } P.y.putImageData(P.s, 0, 0); c.save(); c.globalCompositeOperation = "lighter"; c.drawImage(P.b, 0, 0); c.restore(); };
  if (full) c.drawImage(I.base, 0, 0);
  else { const D = P.o.data; for (let i = 0, j = 3; i < when.length; i++, j += 4) if (ink[j]) { const v = (at - when[i]) * .8; D[j] = v <= 0 ? 0 : v >= 1 ? ink[j] : ink[j] * v; } P.x.putImageData(P.o, 0, 0); c.drawImage(P.a, 0, 0); shine(at - 3, 5, 1); } // wet gold at the tip of the pen
  const put = (im, x, y, ax, ay, r, s) => { if (s <= 0) return; c.save(); c.translate(x + ax, y + ay); c.rotate(r); c.scale(s, s); c.drawImage(im, -ax, -ay); c.restore(); };
  const iw = cl((t - .45) / .28); if (iw > 0) { c.save(); c.beginPath(); c.rect(290, 115, 80, 152 * iw); c.clip(); c.drawImage(I.ibody, 300, 118); c.restore(); }
  put(I.dot, 306, 87, 20, 21, 0, pop(cl((t - .62) / .3))); put(I.popl, 42, 132, 66, 74, .035 * Math.sin(t * 1.5 + 1), pop(cl((t - 1.15) / .5))); put(I.popr, 731, 343, 48, 72, .035 * Math.sin(t * 1.7), pop(cl((t - 2.25) / .5)));
  const u = (t - GLEAM[0]) / GLEAM[1]; if (u > 0 && u < 1) shine(-14 + 239 * u, 13, .85);
}

/** On the page: writes itself when it comes into view, then every quarter of a minute or so a gleam. It rests when nobody has touched anything for a while. */
class MischiefLogo extends HTMLElement {
  connectedCallback() {
    if (this.on) return; this.on = true; const k = document.documentElement.classList.contains("tv") ? .6 : 1, c = Object.assign(document.createElement("canvas"), { width: LW * k, height: LH * k }); c.style.cssText = "position:absolute;inset:0;width:100%;height:100%"; this.replaceChildren(c);
    void logoReady().then((L) => {
      const P = logoPaper(L), g = c.getContext("2d"); let t = this.hasAttribute("soon") ? 0 : -.2 - Math.random() * .8, last = 0, drawn = -1, seen = true;
      const eye = new IntersectionObserver((e) => { seen = e.at(-1).isIntersecting; }); eye.observe(c);
      const step = (n) => {
        if (!this.isConnected) { this.on = false; eye.disconnect(); return; } requestAnimationFrame(step);
        if (n - last < 32) return; const dt = Math.min(.1, (n - last) / 1000); last = n; if (!seen || (resting() && t > 6)) return;
        t += dt; if (t > 18) t = GLEAM[0]; const calm = t > 2.8 && !(t > GLEAM[0] && t < GLEAM[0] + GLEAM[1]); if (t < 0 || (calm && t - drawn < .09 && t >= drawn)) return; drawn = t; // only the poppies nod: eleven times a second will do
        g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, LW, LH); g.imageSmoothingQuality = "high"; logoDraw(g, P, Math.max(0, t));
      }; requestAnimationFrame(step);
    }, () => { this.innerHTML = '<img src="/brand/games/mischief.webp" alt="" style="position:absolute;inset:0;width:100%;height:100%">'; });
  }
}
if (!customElements.get("mischief-logo")) customElements.define("mischief-logo", MischiefLogo);
