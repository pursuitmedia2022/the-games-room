// The instructions pages that are a whole scene of their own (Kevin 2027-01-03, on new pages for the weak ones: "All looks fine to me. Your picks"): Snakes Alive!, Odd One Out, Spectrum, Greedy Guts
// and Sum of the Gods. Drawn at 1600 x 900 units in front of the picture in data/briefs.js and scaled to the screen; upright screens and the phones in people's hands keep the plain card (lib/brief.js).
// Looks: .bst-* in css/brief.css. Drawings they came from: tools/brief/concepts/pages.mjs. The tin and the column: tools/brief/stagepics.mjs. Uphill Battle's is on the mountain itself (games/uphill-battle.js).
import { h } from "./util.js";

const src = (s) => (s[0] === "/" ? s : `/brand/${s}`), px = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, `${v}px`]));
const pic = (s, left, top, width, cls = "") => h("img", { class: `bst-pic ${cls}`, src: src(s), alt: "", draggable: "false", style: px({ left, top, width }) });
const box = (cls, left, top, width, ...kids) => h("div", { class: cls, style: px({ left, top, width }) }, ...kids.flat());
const rule = ([what, how]) => [h("b", {}, what), h("span", {}, how)];
const head = (b, left, top, width, cls = "") => box(`bst-head ${cls}`, left, top, width, h("h2", { class: "br-title" }, b.title), b.say ? h("p", { class: "br-say" }, b.say) : null);
const foot = (go, x, top) => box("bst-go", x - 400, top, 800, go);

const JUNGLE = ["/brand/dice.svg", "brief/ladder.svg", "double-bill/isle/p-cobra.webp", "double-bill/isle/p-idol.webp"], CRATES = [["Apple", 0, 236], ["Banana", 2, 222], ["Pear", 3, 240]];
const STAGES = {
  // a giant cobra behind Ted, who hasn't noticed
  "double-bill": { pics: JUNGLE, draw: (b, go) => [pic("double-bill/isle/p-cobra.webp", 62, 112, 620, "bst-sway"), pic("brief/double-bill.webp", 268, 560, 210), head(b, 740, 88, 820, "l"),
    ...b.rules.map((r, i) => box("bst-row", 740, 256 + i * 130, 820, h("img", { src: src(JUNGLE[i]), alt: "" }), h("div", { class: `bst-r${i}` }, rule(r)))), foot(go, 1096, 784)] },
  // the game itself: three that belong together, and the hammer on its way to the shark
  "odd-one-out": { pics: [0, 2, 3].map((n) => `overboard/b${n}.webp`).concat("overboard/crate.webp", "overboard/shark.webp", "overboard/fin.webp"), draw: (b, go) => [box("bst-sea", -1200, 690, 4000), head(b, 60, 80, 1480),
    ...CRATES.map(([w, n, y], i) => h("div", { class: "bst-float", style: { left: `${90 + i * 300}px`, top: `${y}px`, "--i": i } }, pic(`overboard/b${n}.webp`, 62, 0, 156), pic("overboard/crate.webp", 0, 232, 280), box("bst-label", 20, 353, 240, w))),
    h("div", { class: "bst-drop" }, pic("overboard/crate.webp", 0, 0, 300), box("bst-label", 20, 130, 260, "Hammer")), h("div", { class: "bst-shark" }, pic("overboard/shark.webp", 20, 20, 250)), pic("overboard/fin.webp", 1060, 748, 86, "bst-fin"), pic("overboard/fin.webp", 1490, 770, 66, "bst-fin b"),
    box("bst-wrong", 1080, 222, 500, rule(b.rules[2])), h("div", { class: "bst-swim" }, pic("brief/odd-one-out.webp", 0, 0, 150)), h("div", { class: "bst-says" }, "The hammer. It’s always the hammer."), foot(go, 800, 796)] },
  // three open tins, the rules in the wet paint
  spectrum: { pics: ["brief/tin.webp", "spectrum/film/splat3-2-d.webp"], draw: (b, go) => [...["#ff5fae", "#1cc7b4", "#ffb81f"].map((c, i) => h("div", { class: "bst-splat", style: { left: `${-60 + i * 520}px`, background: c } })), pic("brief/spectrum.webp", 330, 76, 176), head(b, 540, 104, 900, "l"),
    ...b.rules.map((r, i) => h("div", { class: "bst-tin", style: { left: `${40 + i * 510}px`, "--c": ["#ff5fae", "#1cc7b4", "#ffb81f"][i], "--i": i } }, h("i"), h("img", { src: "/brand/brief/tin.webp", alt: "" }), h("div", {}, rule(r)))), foot(go, 800, 786)] },
  // the cards it is played with, and the dragon looking over them
  "greedy-guts": { pics: [], draw: (b, go) => [pic("brief/greedy-guts.webp", 250, 84, 244, "bst-peek"), head(b, 530, 104, 1000, "l"), ...b.rules.map((r, i) => h("div", { class: `bst-card bst-c${i}`, style: { left: `${116 + i * 346}px`, top: `${i % 3 ? 336 : 350}px`, "--i": i } }, h("div", {}, h("em", {}, ["?", "1 2 3", "Zzz", "12"][i]), h("p", {}, rule(r))))), foot(go, 800, 800)] },
  // four columns going up like the game's own, Zeus on the tallest
  "sum-of-the-gods": { pics: ["brief/column.webp", "gods/film/cloud0.webp", "gods/film/cloud1.webp"], draw: (b, go) => { const TOP = [475, 420, 365, 310], X = (i) => 28 + i * 389;
    return [head(b, 70, 96, 900, "l"), ...TOP.map((y, i) => h("img", { class: "bst-pic bst-col", src: "/brand/brief/column.webp", alt: "", style: px({ left: X(i) + 46, top: y - 30, width: 286, height: 890 - y }) })), pic("brief/sum-of-the-gods.webp", X(3) + 110, 84, 158, "bst-zeus"), pic("gods/film/cloud0.webp", -160, 742, 900, "bst-cl"), pic("gods/film/cloud1.webp", 560, 752, 1200, "bst-cl"),
      ...b.rules.map((r, i) => box("bst-plate", X(i), TOP[i] + 108, 378, rule(r))), foot(go, 800, 798)]; } },
};
export const stagePics = (id) => (STAGES[id]?.pics || []).map(src);

/** { el, fit() }, the same as the pages that games bring themselves, or null. */
export function stagePage(id, b, go) {
  const s = STAGES[id]; if (!s) return null;
  const el = h("div", { class: "bst" }, s.draw(b, go));
  return { el, fit() {
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, top = document.documentElement.classList.contains("lphone") ? 0 : Math.max(0, (document.querySelector(".topbar")?.getBoundingClientRect().bottom || 0) - 4);
    let k = Math.min(w / 1600, innerHeight / 900), y = (innerHeight - 900 * k) / 2; const gap = top - (y + 76 * k); // nothing is drawn in the first 76: the header is there
    if (gap > 0) { y += Math.min(gap, Math.max(0, innerHeight - y - 900 * k)); const still = top - (y + 76 * k); if (still > 0) { k = (innerHeight - top) / 824; y = top - 76 * k; } }
    el.style.transform = `translate(${x0 + (w - 1600 * k) / 2}px, ${y}px) scale(${k})`;
  } };
}
