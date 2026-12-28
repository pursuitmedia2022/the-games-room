// A moving SVG logo in an <img> keeps its own clock, 60 drawings a second, and nothing on the page can slow it down. On the menus of a weaker screen
// (lib/pace.js) that was half the work, so there the logo is put on the page itself instead, where its movement joins everything else at 30.
// It looks the same and stands in the same place; a change of window size puts the picture back and measures again.
import { paced } from "./pace.js";
import { watchMoves } from "./cool.js";

const WHERE = ".pcard img, .table-hub .hub-logo, .lgx-plain > img", files = new Map(), swapped = new Map();
const COPY = ["position", "left", "top", "right", "bottom", "margin", "filter", "opacity", "zIndex", "flex", "alignSelf", "transform", "transformOrigin"];
const file = (src) => { if (!files.has(src)) files.set(src, fetch(src).then((r) => (r.ok ? r.text() : "")).catch(() => "")); return files.get(src); };

async function swap(img) {
  const text = await file(img.currentSrc);
  if (!/@keyframes/.test(text) || !img.isConnected || !img.offsetWidth || swapped.has(img)) return;
  const svg = new DOMParser().parseFromString(text, "image/svg+xml").documentElement;
  if (svg.localName !== "svg") return;
  const s = getComputedStyle(img), el = document.createElement("span"), w = img.offsetWidth, h = img.offsetHeight;
  el.className = img.className; if (img.alt) { el.setAttribute("role", "img"); el.setAttribute("aria-label", img.alt); } else el.setAttribute("aria-hidden", "true");
  for (const k of COPY) el.style[k] = s[k];
  Object.assign(el.style, { display: "block", boxSizing: "border-box", width: w + "px", height: h + "px", maxWidth: "none", minHeight: 0 });
  Object.assign(svg.style, { display: "block", width: "100%", height: "100%" }); svg.setAttribute("preserveAspectRatio", s.objectFit === "fill" ? "none" : "xMidYMid meet");
  const root = el.attachShadow({ mode: "open" }); watchMoves(root); root.append(document.adoptNode(svg));
  for (const [i, e] of swapped) if (!e.isConnected) swapped.delete(i);
  swapped.set(img, el); img.replaceWith(el);
}
/** From now on, whenever a moving logo arrives on a weaker screen. */
export function calmLogos() {
  document.addEventListener("load", (e) => { const i = e.target; if (paced() && i.localName === "img" && /\.svg(\?|$)/.test(i.currentSrc) && i.matches(WHERE)) swap(i); }, true);
  addEventListener("resize", () => { const all = [...swapped]; swapped.clear(); for (const [img, el] of all) if (el.isConnected) { el.replaceWith(img); requestAnimationFrame(() => swap(img)); } });
}
