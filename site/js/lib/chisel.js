// Lettering cut into stone (Kevin 2026-12-26: "look more like its carved into stone/marble"). It is worked out the way tools/gods-maths/carve.py
// cuts the logo: a V-shaped cut, deeper the further it is from a letter's edge, lit from the top left. Drawn once on a canvas, so it costs a TV nothing after that.
const TONES = { stone: [116, 88, 58], gold: [206, 132, 8], clay: [186, 66, 40] };
const LIGHT = [-.5, -.56, .66];

/** Squared distances to the nearest zero along one line (Felzenszwalb and Huttenlocher). */
function line(f, n, out, v, z) {
  let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s; while ((s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k])) <= z[k]) k--;
    v[++k] = q; z[k] = s; z[k + 1] = 1e20;
  }
  for (let q = k = 0; q < n; q++) { while (z[k + 1] < q) k++; out[q] = (q - v[k]) ** 2 + f[v[k]]; }
}

/** How far every inked point is from the edge of its letter. */
function depths(ink, W, H) {
  const g = new Float32Array(W * H), m = Math.max(W, H), f = new Float64Array(m), o = new Float64Array(m), v = new Int32Array(m), z = new Float64Array(m + 1);
  for (let x = 0; x < W; x++) { for (let y = 0; y < H; y++) f[y] = ink[(y * W + x) * 4 + 3] > 127 ? 1e9 : 0; line(f, H, o, v, z); for (let y = 0; y < H; y++) g[y * W + x] = o[y]; }
  for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) f[x] = g[y * W + x]; line(f, W, o, v, z); for (let x = 0; x < W; x++) g[y * W + x] = Math.sqrt(Math.min(o[x], 1e6)); }
  return g;
}

/**
 * A canvas of w by h units with words cut into it. words: [{ text, x, size, align, tone, max, numbers }], all sitting on the line `base`.
 * A word wider than `max` is cut smaller. res = canvas pixels a unit.
 */
export function chisel(words, { w, h, base, res = 1 }) {
  const c = document.createElement("canvas"), W = c.width = Math.round(w * res), H = c.height = Math.round(h * res), x = c.getContext("2d", { willReadFrequently: true });
  const tones = [];
  for (const t of words) {
    if (!t.text) continue;
    const font = (s) => (x.font = `${s * res}px ${t.numbers ? '"Cinzel Numbers", ' : ""}"Caesar Dressing", "Open Sans", sans-serif`); font(t.size);
    const wide = x.measureText(t.text).width / res; if (t.max && wide > t.max) font(t.size * t.max / wide);
    const long = Math.min(wide, t.max || Infinity), from = t.align === "right" ? t.x - long : t.align === "center" ? t.x - long / 2 : t.x;
    x.textAlign = "left"; x.fillText(t.text, from * res, base * res); tones.push({ to: (from + long + 8) * res, tone: TONES[t.tone || "stone"], gold: t.tone === "gold" });
  }
  if (!tones.length) return c;
  tones.sort((a, b) => a.to - b.to);
  const pic = x.getImageData(0, 0, W, H), p = pic.data, d = depths(p, W, H), soft = new Float32Array(W * H);
  for (let y = 1; y < H - 1; y++) for (let i = y * W + 1; i < y * W + W - 1; i++) soft[i] = (d[i] * 4 + (d[i - 1] + d[i + 1] + d[i - W] + d[i + W]) * 2 + d[i - W - 1] + d[i - W + 1] + d[i + W - 1] + d[i + W + 1]) / 16;
  const lip = Math.max(1, Math.round(res * 1.6)), seen = p.slice();
  for (let y = 1; y < H - 1; y++) {
    let k = 0;
    for (let X = 1; X < W - 1; X++) {
      const i = y * W + X, a = seen[i * 4 + 3]; while (k < tones.length - 1 && X > tones[k].to) k++;
      const edge = y >= lip && X >= lip ? seen[(i - lip * W - lip) * 4 + 3] : 0; // the far lip of the cut catches the sun
      if (!a) { if (edge) { p[i * 4] = p[i * 4 + 1] = 255; p[i * 4 + 2] = 250; p[i * 4 + 3] = edge * .85; } continue; }
      const nx = (soft[i + 1] - soft[i - 1]) * .62, ny = (soft[i + W] - soft[i - W]) * .62, lit = Math.max(0, (nx * LIGHT[0] + ny * LIGHT[1] + LIGHT[2]) / Math.hypot(nx, ny, 1)), { tone, gold } = tones[k];
      const s = .3 + lit * 1.05, shine = gold ? Math.max(0, lit - .84) * 380 : Math.max(0, lit - .85) * 160;
      for (let q = 0; q < 3; q++) p[i * 4 + q] = Math.min(255, tone[q] * s + shine);
      p[i * 4 + 3] = a;
    }
  }
  x.putImageData(pic, 0, 0); return c;
}

/** The lettering's fonts have to be here before anything is cut. Caesar Dressing's own 8 and 0 are hard to read across a room, so numbers use Cinzel. */
export const chiselReady = () => Promise.all([document.fonts.load('40px "Caesar Dressing"'), document.fonts.load('40px "Cinzel Numbers"', "0")]).catch(() => {});
export const roman = (n) => ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"][n] || String(n);
