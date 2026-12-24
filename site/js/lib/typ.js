// Take Your Pick's pieces, shared by the TV (games/take-your-pick.js) and the phone (phone/takeyourpick.js): the five kinds of
// music, the guitar picks, the swaying banners and the sounds (art made by tools/take-your-pick/).
import { h } from "./util.js";
import { cloth } from "./cloth.js";
import { soundSet } from "./fx.js";

export const KINDS = [
  { id: "rock", name: "Rock", ink: "#c81f2a", cloth: "#c81f2b" }, { id: "pop", name: "Pop", ink: "#1a5fd0", cloth: "#1a5fd0" }, { id: "soul", name: "Soul & Jazz", ink: "#5b2496", cloth: "#7733bd" },
  { id: "stage", name: "Stage & Screen", ink: "#c96a00", cloth: "#db7a0c" }, { id: "aussie", name: "Aussie", ink: "#12833c", cloth: "#128a3f" }];

/** A cream guitar pick with its points on it. tag "button" when it can be chosen. */
export function pickEl(c, v, tag = "div") {
  const el = h(tag, { class: "tp-pk", style: { "--ink": KINDS[c].ink }, "data-c": String(c), "data-v": String(v) }, h("b", {}, String((v + 1) * 100)));
  if (tag === "button") { el.type = "button"; el.setAttribute("aria-label", `${KINDS[c].name} for ${(v + 1) * 100}`); }
  return el;
}

const DIR = "/brand/take-your-pick/";
const img = (n) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = done; i.src = `${DIR}${n}.webp`; });
export const artReady = () => Promise.all(["rig5", "rig1", "pick"].map(img));

/** The truss with its banners moving in the breeze (lib/cloth.js): all five, or one big one for a kind of music. */
export function rig(kind) {
  const five = kind === undefined;
  return h("div", { class: "tp-rig" }, cloth(five ? { view: [13.4, 6.9], top: 2.2, w: 2.14, h: 4.75, at: [-4.8, -2.4, 0, 2.4, 4.8], colors: KINDS.map((k) => k.cloth) }
    : { view: [7.2, 7.1], top: 2.3, w: 4.7, h: 5.2, at: [0], colors: [KINDS[kind].cloth] }), h("img", { src: `${DIR}${five ? "rig5" : "rig1"}.webp`, alt: "" }));
}

export const tpSfx = soundSet({ open: "harp", drop: [["dealt", 0, 2.5]], pick: "click", fly: "swipe", ask: "slide", lock: "lockin", right: "right", wrong: "wrong" });
