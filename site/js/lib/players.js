// Player badges: each player's avatar (line art in data/avatars.js) and name,
// on a solid pill in their colour. Used everywhere a player is shown on the TV and on phones.
import { h } from "./util.js";
import { AVATARS, AVATAR_BY_ID, avatarSvg } from "../data/avatars.js";
import { playerChipSvg, namedChipSvg } from "./chips.js";

export const ICONS = AVATARS.map((t) => ({ id: t.id, name: t.n }));
// Kevin 2026-12-06: line-art avatars need no shared gradient defs any more.
function ensureDefs() {}
/** A character icon as an element. */
export function iconEl(id, cls = "pico") {
  ensureDefs();
  const el = h("span", { class: cls, "aria-hidden": "true" });
  el.innerHTML = avatarSvg(id);
  return el;
}
/** The default icon for a seat in the room, so everyone has one even on an old phone page. */
export const iconFor = (p, i = 0) => (p.icon && AVATAR_BY_ID[p.icon] ? p.icon : AVATARS[(p.slot ?? i) % AVATARS.length].id);

/**
 * A player's badge. state: "" (waiting), "in" (answered), "good" / "bad" (right / wrong), "away".
 * extra: text after the name, e.g. "+30".
 */
/** A player's poker chip (their colour, their character) as an element. */
export function chipEl(p, cls = "pchip") {
  ensureDefs();
  const el = h("span", { class: cls, "aria-hidden": "true" });
  el.innerHTML = playerChipSvg(p.color || "--p4", p.icon || iconFor(p));
  return el;
}
/** The player's named chip (character + short name inside), used by the Leaders column. */
export function nameChipEl(p, cls = "nchip") {
  ensureDefs();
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
