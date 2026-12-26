// The Ladder's champagne tower (Kevin 2026-12-23): ten glasses, one per right answer, on the TV and on the phones.
// Two renders of the same tower lie on top of each other, empty and full; each glass of the full one is uncovered as it is
// poured. The renders come from tools/game-looks/r3/render.js (champ_0, champ_10, bottle).
import { h, sleep } from "./util.js";

// Where each glass's number goes, as fractions of the picture (bottom row first).
const GLASS = [[0.1427, 0.8742], [0.3809, 0.8742], [0.6191, 0.8742], [0.8573, 0.8742], [0.2603, 0.6487], [0.5, 0.6487], [0.7397, 0.6487], [0.3794, 0.4204], [0.6206, 0.4204], [0.5, 0.1891]];
const RIM = 0.165, FOOT = 0.068, HALF = 0.1195; // a bowl, measured up from its number, and half its width
const MOUTH = [0.872, 0.79]; // the bottle's mouth in its own picture
const SRC = "/brand/tower/";
const pc = (v) => (v * 100).toFixed(2) + "%";

export const preloadTower = () => ["empty", "full", "bottle"].forEach((n) => { new Image().src = `${SRC}${n}.webp`; });

/** The tower with `level` glasses full. `now` is the glass being played for (its number turns white). */
export function tower(values, { safe = -1, level = 0, now = level } = {}) {
  const fills = GLASS.map(([x, y]) => {
    const i = h("i", { class: "tw-fill" });
    i._clip = (full) => { i.style.clipPath = `inset(${pc(full ? y - RIM : y - FOOT)} ${pc(1 - x - HALF)} ${pc(1 - y + FOOT)} ${pc(x - HALF)})`; };
    return i;
  });
  const tags = GLASS.map(([x, y], i) => h("b", { class: "tw-tag" + (i === safe ? " safe" : ""), style: { left: pc(x), top: pc(y) } }, values[i].toLocaleString()));
  const glow = h("i", { class: "tw-glow" });
  const el = h("div", { class: "tower", role: "img", "aria-label": `Champagne tower, ${level} of ${values.length} glasses poured` }, glow, h("i", { class: "tw-empty" }), fills, tags);
  const paint = (n, cur) => {
    fills.forEach((f, i) => f._clip(i < n));
    tags.forEach((t, i) => { t.classList.toggle("on", i < n); t.classList.toggle("now", i === cur); });
    const g = GLASS[cur]; glow.style.opacity = g ? 1 : 0;
    if (g) { glow.style.left = pc(g[0]); glow.style.top = pc(g[1] - 0.11); }
  };
  paint(level, now);
  return {
    el,
    /** Tips the bottle over glass i and fills it. */
    async pour(i) {
      const [x, y] = GLASS[i], rim = y - RIM;
      const bottle = h("i", { class: "tw-bottle", style: { left: pc(x), top: pc(rim - 0.075), "--mx": pc(MOUTH[0]), "--my": pc(MOUTH[1]) } });
      const stream = h("i", { class: "tw-stream", style: { left: pc(x), top: pc(rim - 0.07), height: pc(0.07 + RIM - FOOT - 0.02) } });
      el.append(stream, bottle);
      await sleep(550);
      stream.classList.add("on");
      await sleep(180);
      paint(i + 1, i);
      await sleep(1150);
      stream.classList.add("off"); bottle.classList.add("off");
      el.setAttribute("aria-label", `Champagne tower, ${i + 1} of ${values.length} glasses poured`);
      setTimeout(() => { bottle.remove(); stream.remove(); }, 600);
      await sleep(250);
    },
    /** A wrong answer: everything above the last kept glass drains away. */
    drain(n) { el.classList.add("drain"); paint(n, -1); },
  };
}
