// Player badges: each player's chip character (data/avatars.js) and name,
// on a solid pill in their colour. Used everywhere a player is shown on the TV and on phones.
import { h, getPref, setPref } from "./util.js";
import { AVATARS, AVATAR_BY_ID, currentId } from "../data/avatars.js";
import { playerChipSvg, namedChipSvg } from "./chips.js";

{ const was = getPref("icon", ""), now = currentId(was); if (now !== was) setPref("icon", now); } // a pick saved under an old id
export const ICONS = AVATARS.map((t) => ({ id: t.id, name: t.n }));
/** A character on its own (pickers, phone headers): the chip character in the given player colour. */
export function iconEl(id, cls = "pico", color = "--p4") {
  const el = h("span", { class: cls, "aria-hidden": "true" });
  el.innerHTML = playerChipSvg(color, id);
  return el;
}
/** The default icon for a seat in the room, so everyone has one even on an old phone page. */
export const iconFor = (p, i = 0) => (AVATAR_BY_ID[currentId(p.icon)] ? currentId(p.icon) : AVATARS[(p.slot ?? i) % AVATARS.length].id);

/**
 * A player's badge. state: "" (waiting), "in" (answered), "good" / "bad" (right / wrong), "away".
 * extra: text after the name, e.g. "+30".
 */
/** A player's poker chip (their colour, their character) as an element. */
export function chipEl(p, cls = "pchip") {
  const el = h("span", { class: cls, "aria-hidden": "true" });
  el.innerHTML = playerChipSvg(p.color || "--p4", p.icon || iconFor(p));
  return el;
}
/** The player's named chip (character + short name inside), used by the Leaders column. */
export function nameChipEl(p, cls = "nchip") {
  const el = h("span", { class: cls, "aria-hidden": "true" });
  el.innerHTML = namedChipSvg(p.color || "--p4", p.icon || iconFor(p), p.name);
  return el;
}
export function badge(p, state = "", extra = "") {
  const mark = state === "good" ? "✓" : state === "bad" ? "✗" : "";
  // Kevin 2026-12-06: the player is a poker chip set in a gold ring that flows into a dark name plate.
  return h("span", { class: "who" + (state ? " " + state : ""), style: { "--c": `var(${p.color})` } },
    chipEl(p),
    h("span", { class: "nm" }, p.name),
    extra ? h("span", { class: "pts" }, extra) : null,
    mark ? h("span", { class: "mark", "aria-label": state === "good" ? "right" : "wrong" }, mark) : null);
}
