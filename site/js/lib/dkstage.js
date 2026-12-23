// The stage the drinking games share on the TV (css/drinks.css, .dk-stage): sized in --u units so it scales with the screen.
import { h } from "./util.js";
import { kcFace, kcBack } from "./kingscup.js";

/** Puts a stage on the page. The parts are its children; `off` is a hidden spot for lines only the effects and phones need. */
export function dkStage(body, cls, ...parts) {
  const off = h("div", { class: "dk-off" });
  const stage = h("div", { class: "dk-stage " + cls }, parts);
  body.replaceChildren(h("div", { class: "panel dk-panel" }, stage, off));
  return { stage, off };
}

/** Shrinks text (in stage units) until it fits its own box. Call once the element is on the page. */
export function fitU(node, max, min = 20) {
  const run = () => {
    if (!node.isConnected) return;
    let n = max;
    const set = () => (node.style.fontSize = `calc(var(--u) * ${n})`);
    set();
    while (n > min && (node.scrollHeight > node.clientHeight + 3 || node.scrollWidth > node.clientWidth + 1)) { n -= 2; set(); }
  };
  run();
  document.fonts?.ready.then(run);
}

/** A playing card lying face down. open(card) turns it over. */
export function flipCard(c = null) {
  const el = h("div", { class: "dk-flip" + (c ? " open" : "") }, h("div", {}, kcBack(), c ? kcFace(c) : null));
  el.open = (card) => { el.firstChild.append(kcFace(card)); void el.offsetWidth; el.classList.add("open"); };
  return el;
}
