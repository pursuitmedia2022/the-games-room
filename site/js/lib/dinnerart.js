// Dinner with the Enemy: the envelopes, glasses and secret roles, shared by the TV (games/table/inside-job.js) and the phones (phone/dinner.js).
import { h } from "./util.js";

export const DIR = "/brand/dinner/", src = (n) => `${DIR}${n}.webp`;
export const pic = (n, cls = "") => h("img", { class: cls, alt: "", src: src(n), draggable: "false" });
/** What comes out of the kitchen, under a silver lid. P = the Allies' secret plans (blue), E = the enemy's orders (red). */
export const DISH = { P: { name: "Secret plans", one: "secret plans", art: "plan" }, E: { name: "Enemy orders", one: "enemy orders", art: "order" } };
/** Roles: A = an Allied agent, E = the enemy, L = the Field Marshal, who leads them. */
export const ROLE = {
  A: { name: "Allied agent", short: "Ally", job: "Get five secret plans served and work out who the enemy are." },
  E: { name: "The enemy", short: "Enemy", job: "Get six enemy orders served, or get the Field Marshal made Waiter once three are out." },
  L: { name: "Field Marshal", short: "Field Marshal", job: "You lead the enemy. Lie low, then get made Waiter once three enemy orders are out." },
};
const plate = (cls, label, art, onPick) => h(onPick ? "button" : "div", { class: "dn-dish " + cls, type: onPick ? "button" : null, onclick: onPick, "aria-label": label }, pic(art), h("b", {}, label));
/** An envelope you can see. */
export const dish = (k, onPick = null) => plate(k, DISH[k].name, DISH[k].art, onPick);
/** A vote: raise the glass or smash it. */
export const glass = (yes, onPick = null) => plate(yes ? "yes" : "no", yes ? "Raise it" : "Smash it", yes ? "mug" : "smash", onPick);
