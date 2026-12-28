// Drinking hub rules: an 18+ check once per device, soft drinks mode, and the wording for sips.
import { h, shuffle, getPref, setPref } from "./util.js";
import { optionRow, howMany } from "./tablegame.js";
import { gamePlayers, isParty, phoneWait } from "./party.js";
import { badge } from "./players.js";

export const isAdult = () => getPref("adult", "") === "1";
export const softMode = () => getPref("drinks", "regular") === "soft";

/** "Take a sip" / "Take 2 sips", with a soft drink cup in soft drinks mode. */
export function sips(n = 1, who = "") {
  const cup = softMode() ? "🥤" : "🍺";
  const s = n === 1 ? "a sip" : `${n} sips`;
  return `${cup} ${who ? who + ": take" : "Take"} ${s}`;
}
export { isParty };
export const SAFE = "Sips, not shots. Soft drinks count. Know your limit, and never drink and drive.";

/**
 * The 18+ check. Shows on the Drinking hub and its games until someone confirms once on this device.
 * Resolves true if confirmed, false if they backed out.
 */
export function ageGate(root) {
  if (isAdult()) return Promise.resolve(true);
  return new Promise((resolve) => {
    const yes = h("button", { class: "lobby-start", onclick: () => { setPref("adult", "1"); resolve(true); } },
      h("i", { "aria-hidden": "true" }, "◆"), "I'm 18 or over", h("i", { "aria-hidden": "true" }, "◆"));
    const no = h("a", { class: "btn secondary", href: "#/", onclick: () => resolve(false) }, "Take me back");
    root.replaceChildren(h("div", { class: "age-gate" },
      h("div", { class: "lbox" },
        h("img", { class: "age-logo", src: "/brand/hubs/drinking-games.svg", alt: "Drinking Games" }),
        h("h2", {}, "Drinking games are for adults"),
        h("p", { class: "lead" }, "You need to be 18 or over (or the legal drinking age where you are) to play. Everyone can play in soft drinks mode."),
        h("p", { class: "explain" }, SAFE),
        h("div", { class: "btn-row" }, yes, no))));
    yes.focus();
  });
}

/** The Regular / Soft drinks chips for a drinking game's lobby. */
export function drinksOption() {
  return optionRow("Drinks", [{ id: "regular", label: "🍺 Regular" }, { id: "soft", label: "🥤 Soft drinks" }], "drinks", "regular");
}

/** Lobby extras for a drinking game: drinks mode, plus Mild / Spicy / Wild if the game has levels. */
export function drinkLobby({ levels = false, key = "" } = {}) {
  const drinks = drinksOption();
  const lv = levels ? optionRow("How spicy?", [{ id: "mild", label: "Mild" }, { id: "spicy", label: "Spicy" }, { id: "wild", label: "Wild" }], "level:" + key, "mild") : null;
  const el = h("div", { class: "tg-opts" }, lv, drinks, h("p", { class: "drink-note" }, SAFE));
  el.level = () => (lv ? lv.value() : "mild");
  return el;
}

/** Players: phones if a room is open, otherwise ask how many are passing the remote round. */
export async function seated(body, min = 2) {
  const ps = gamePlayers();
  if (isParty(ps)) {
    if (ps.length >= Math.min(min, 2)) return ps;
    phoneWait("This one is on the TV. Pass the remote round."); // one phone isn't enough for a game about the people in the room, and nobody plays alone
  }
  return howMany(body, { min, max: 8 });
}

/** Who sips this round, as badges with a cup. */
export function sipLine(players, n = 1, none = "Nobody sips!") {
  if (!players.length) return h("div", { class: "tg-sub" }, none);
  return h("div", { class: "tg-center" }, h("span", { class: "sip" }, sips(n)), h("div", { class: "sips" }, players.map((p) => badge(p))));
}

/** The prompts for a game: mostly from the level that was picked, never the same one twice, and ones this device hasn't had lately first. key: where it remembers them. */
export function dealLevel(prompts, key, level, n) {
  const seen = String(getPref(key + ":seen", "")).split(",").filter(Boolean), at = new Map(seen.map((k, i) => [k, i]));
  const bank = (lv) => shuffle(prompts[lv].map((q, i) => ({ q, k: lv[0] + i }))).sort((a, b) => (at.get(a.k) ?? -1) - (at.get(b.k) ?? -1));
  const mix = { mild: [["mild", 1]], spicy: [["spicy", .75], ["mild", 1]], wild: [["wild", .7], ["spicy", .8], ["mild", 1]] }[level], out = [];
  for (const [lv, part] of mix) out.push(...bank(lv).slice(0, Math.ceil((n - out.length) * part)));
  const used = new Set(out.map((x) => x.k));
  setPref(key + ":seen", [...seen.filter((k) => !used.has(k)), ...used].slice(-400).join(","));
  return shuffle(out).map((x) => x.q);
}
