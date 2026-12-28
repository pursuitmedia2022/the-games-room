// Dinner with the Enemy: the dishes, glasses and secret roles, shared by the TV (games/table/inside-job.js) and the phones (phone/fakemoustache.js).
import { h } from "./util.js";

export const DIR = "/brand/fake-moustache/", src = (n) => `${DIR}${n}.webp`;
export const pic = (n, cls = "") => h("img", { class: cls, alt: "", src: src(n), draggable: "false" });
/** The two dishes. P = the Allies' secret plans, Z = the Nazis' burnt pretzel. */
export const DISH = { P: { name: "Secret plans", one: "secret plans", art: "plan" }, Z: { name: "Burnt pretzel", one: "pretzel", art: "pretzel" } };
/** Roles: A = an Allied agent, N = a Nazi, L = the Field Marshal, the Nazis' leader. */
export const ROLE = {
  A: { name: "Allied agent", short: "Ally", job: "Get five secret plans served and work out who the Nazis are." },
  N: { name: "Nazi", short: "Nazi", job: "Get six pretzels served, or get the Field Marshal made Waiter once three are out." },
  L: { name: "Field Marshal", short: "Field Marshal", job: "You lead the Nazis. Lie low, then get made Waiter once three pretzels are out." },
};
const plate = (cls, label, art, onPick) => h(onPick ? "button" : "div", { class: "fm-dish " + cls, type: onPick ? "button" : null, onclick: onPick, "aria-label": label }, pic(art), h("b", {}, label));
/** A dish you can see. */
export const dish = (k, onPick = null) => plate(k, DISH[k].name, DISH[k].art, onPick);
/** A dish nobody else may see: still under its cover. */
export const covered = () => h("div", { class: "fm-dish under", "aria-hidden": "true" }, pic("dome"));
/** A vote: raise the glass or smash it. */
export const glass = (yes, onPick = null) => plate(yes ? "yes" : "no", yes ? "Raise it" : "Smash it", yes ? "mug" : "smash", onPick);
