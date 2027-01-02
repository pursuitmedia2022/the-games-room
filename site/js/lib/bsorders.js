// Broadside's instructions page (Kevin 2027-01-02: the old one "looks tacky. Please design something nicer", then his pick "Captain's orders"): Buck rides the cannon raft and the rules hang beside him on a sail.
// Wide screens only: upright ones and the phones show the plain card in the same colours (.br-broadside in css/brief.css). Pictures: tools/broadside/upgrade/orders_pack.py.
import { h } from "./util.js";
import { cloth, yard } from "./bsscene.js";

const SW = 820, SH = 664; // the sail, on a screen 900 tall
export function ordersPage(b, rules, go) {
  const words = h("div", { class: "bo-words" }, h("h2", { class: "br-title" }, b.title), h("ul", { class: "br-rules" }, rules));
  const sail = h("div", { class: "bo-sail" }, cloth(SW, SH, "#26345f"), words, yard(SW, 220)), buck = h("img", { class: "bo-buck", src: "/brand/brief/broadside.webp", alt: b.who, draggable: "false" }), foot = h("div", { class: "bo-go" }, go), el = h("div", { class: "bo" }, buck, sail, foot);
  return { el, fit() {
    const head = document.querySelector(".topbar")?.getBoundingClientRect().bottom || 0, tv = !document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, W0 = innerWidth - x0; // on a phone the header is only the corner
    const k = Math.min(innerHeight / 900, W0 / 1440), W = W0 / k, H = innerHeight / k, top = Math.max((H - 900) / 2 + 66, tv ? head / k + 26 : 0), sx = Math.min(W - SW - (tv ? 156 : 172), W / 2 + 90), bw = Math.min(1000, sx - 20);
    el.style.cssText = `width:${W}px;height:${H}px;transform:translate(${x0}px,0) scale(${k})`; sail.style.cssText = `left:${sx}px;top:${top}px`; foot.style.cssText = `left:${sx}px;width:${SW}px;top:${top + SH + 22}px`;
    buck.style.cssText = `width:${bw}px;left:${Math.max(0, (sx - bw) / 2)}px;top:${top + SH / 2 + 30 - bw * .344}px`;
  } };
}
