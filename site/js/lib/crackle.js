// The Sum of the Gods tile: a still marble tablet that, every so often, gets a burst of electricity round its
// edge and through its letters (Kevin 2026-12-26: "i just occasionally want the electricity to activate").
// On the curtains (Kevin 2026-12-29) it goes off a moment after the logo is up ("can the lightning not start for a second or two"),
// and the curtains wait for it to finish; in the lobby, a moment after the curtains are out of the way.
// Nothing is drawn between bursts. Always plays, even with reduced motion on, like every other logo effect.
const { sin, max, min, floor, hypot, random } = Math;
const LONG = 2.1;                                  // seconds a burst lasts
const FIRST = 2.6, REST = [6.5, 5];                // seconds before the first one, then between them (at least, plus up to)
const SOON = 1.5, CURTAIN_REST = 1.6;             // on the curtains: seconds after the logo comes up, and between bursts if the curtains stay shut
const W = 350, H = 212, PAD = 36;                  // the tablet and the room round it, in drawing units
const clamp = (v) => max(0, min(1, v));
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };

let art; // the tablet gone dark, and its gold letters lit up: made once from the logo itself
const makeArt = (img) => art ||= (() => {
  const layer = (fn) => { const c = Object.assign(document.createElement("canvas"), { width: 600, height: 364 }), g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, 600, 364); fn(g); g.globalCompositeOperation = "source-atop"; return [c, g]; };
  const [dark, d] = layer(() => {}); d.fillStyle = "rgba(9,18,58,.86)"; d.fillRect(0, 0, 600, 364);
  const [lit, l] = layer((g) => { const px = g.getImageData(0, 0, 600, 364), a = px.data; for (let i = 0; i < a.length; i += 4) a[i + 3] *= clamp((a[i] - a[i + 2] - 45) / 60); g.putImageData(px, 0, 0); });
  l.fillStyle = "#d8f0ff"; l.fillRect(0, 0, 600, 364);
  return { dark, lit };
})();

/** A place on the tablet's rim, 0 to 1 all the way round. */
const rim = (u) => { u = (((u % 1) + 1) % 1) * 2 * (W + H); return u < W ? [u, 3] : (u -= W) < H ? [W - 4, u] : (u -= H) < W ? [W - u, H - 5] : [4, H - (u - W)]; };

function stroke(X, line, w, a) {
  X.save(); X.globalCompositeOperation = "lighter"; X.globalAlpha = a; X.lineJoin = X.lineCap = "round"; X.shadowColor = "#4f9dff";
  for (const [colour, wide, blur] of [["rgba(70,130,255,.35)", 4, 16], ["rgba(130,190,255,.8)", 1.8, 8], ["#fff", 0.8, 0]]) {
    X.strokeStyle = colour; X.lineWidth = w * wide; X.shadowBlur = blur; X.beginPath(); line.forEach(([x, y], i) => (i ? X.lineTo(x, y) : X.moveTo(x, y))); X.stroke();
  }
  X.restore();
}
/** Electricity crawling along the rim from u. */
const crawl = (u, len, T, seed) => Array.from({ length: 10 }, (_, i) => { const [x, y] = rim(u + len * i / 9), j = i && i < 9 ? 30 : 6, f = floor(T * 22); return [x + (noise(seed + i * 3 + f) - 0.5) * j, y + (noise(seed + i * 5 + f) - 0.5) * j]; });
/** A jagged bolt between two places. */
function bolt([x0, y0], [x1, y1], seed) {
  let line = [[x0, y0], [x1, y1]];
  for (let s = 0, w = hypot(x1 - x0, y1 - y0) * 0.17; s < 5; s++, w *= 0.52) line = line.flatMap((p, i) => {
    if (!i) return [p];
    const q = line[i - 1], n = (noise(seed + s * 37 + i * 7.3) - 0.5) * 2 * w, dx = p[0] - q[0], dy = p[1] - q[1], m = hypot(dx, dy) || 1;
    return [[(p[0] + q[0]) / 2 - dy / m * n, (p[1] + q[1]) / 2 + dx / m * n], p];
  });
  return line;
}

/** One moment of a burst, t seconds in. */
export function drawCrackle(X, t, seed) {
  // it stutters on, blazes, and dies away
  const on = t < 0.32 ? [0.8, 0.1, 1, 0.3][floor(t / 0.08)] : 1, power = on * clamp((LONG - t) / 0.55);
  X.save(); X.shadowColor = "#2f8dff"; X.shadowBlur = 24; X.globalAlpha = 0.9 * power; X.drawImage(art.dark, 0, 0, W, H);
  X.globalAlpha = power * (0.86 + 0.14 * noise(floor(t * 18) + seed)); X.shadowBlur = 16; X.drawImage(art.lit, 0, 0, W, H); X.drawImage(art.lit, 0, 0, W, H); X.restore();
  if (power <= 0.05) return;
  for (let i = 0; i < 4; i++) stroke(X, crawl(seed + t * (i % 2 ? 0.16 : -0.13) + i * 0.25, 0.13 + 0.05 * sin(t * 5 + i), t, i * 31 + seed), 2.6, power * (0.6 + 0.4 * noise(floor(t * 14) + i)));
  if ((t > 0.1 && t < 0.36) || (t > 1.05 && t < 1.25)) { const u = noise(seed + floor(t)); stroke(X, bolt(rim(u), rim(u + 0.45), seed + floor(t * 16)), 3.4, power); }
}

class CrackleLogo extends HTMLElement {
  connectedCallback() { this.show = this.closest(".curtain"); this.wait(this.show ? 0.1 : FIRST + random()); }
  disconnectedCallback() { clearTimeout(this.timer); cancelAnimationFrame(this.raf); }
  wait(s) { clearTimeout(this.timer); this.timer = setTimeout(() => this.burst(), s * 1000); }
  burst() {
    // not up on the curtains yet, or still behind them: look again in a moment
    if (this.show ? !this.show.classList.contains("showing") : document.documentElement.classList.contains("curtained")) { this.late = true; return this.wait(0.1); }
    if (this.late) {
      this.late = false;
      if (this.show) import("./curtain.js").then((m) => m.holdCurtain(new Promise((r) => setTimeout(r, (SOON + LONG) * 1000))));
      return this.wait(SOON);
    }
    const img = this.querySelector("img"), c = this.querySelector("canvas"), wide = c.clientWidth;
    if (document.hidden || !wide || !img.complete || !img.naturalWidth) return this.wait(REST[0]);
    makeArt(img);
    const k = wide * min(2, max(1.5, window.devicePixelRatio || 1)) / (W + PAD * 2), X = c.getContext("2d"), seed = floor(random() * 1000), from = performance.now();
    c.width = Math.round((W + PAD * 2) * k); c.height = Math.round((H + PAD * 2) * k);
    const step = (now) => {
      const t = max(0, now - from) / 1000;
      X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, c.width, c.height);
      if (t >= LONG) return this.wait(this.show ? CURTAIN_REST : REST[0] + random() * REST[1]);
      X.setTransform(k, 0, 0, k, PAD * k, PAD * k); drawCrackle(X, t, seed);
      this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }
}
customElements.define("crackle-logo", CrackleLogo);

/** HTML for a logo that crackles now and then, or "" for any other logo. */
export const crackleLogo = (src) => src === "/brand/games/sum-of-the-gods.webp"
  ? `<crackle-logo style="--px:${(PAD / W * 100).toFixed(3)}%;--py:${(PAD / H * 100).toFixed(3)}%"><img src="${src}" alt=""><canvas aria-hidden="true"></canvas></crackle-logo>` : "";
