// Motive's cast, weapons and rooms, and the notebook that the TV and the phones share. The pictures are 3D renders (tools/motive).
import { h } from "./util.js";
import { ART } from "../data/motiveart.js";

const DIR = "/brand/motive/";
const S = (id, name, kind, motive) => ({ id, name, say: name, kind, motive });
export const SUSPECTS = [
  S("flambe", "Chef Flambé", "s", "Sir Monty sent back the soup."), S("ida", "Madame Ida", "s", "He refused to pay for bad news."),
  S("donna", "Donna Fortissima", "s", "He clapped in the wrong place."), S("fiasco", "The Great Fiasco", "s", "He explained the trick out loud."),
  S("quackett", "Dr. Quackett", "s", "He asked for a second opinion."), S("weeds", "Lady Weeds", "s", "He proposed."),
  S("bags", "Barnaby Bags", "s", "He never tipped."), S("dottie", "Miss Dottie", "s", "He sat on her knitting.")];
const T = (id, name, kind) => ({ id, name, say: "the " + (name === "Turkish bath" ? name : name.toLowerCase()), kind });
export const WEAPONS = [T("salmon", "Frozen salmon", "w"), T("cigar", "Exploding cigar", "w"), T("trifle", "Poisoned trifle", "w"), T("chandelier", "Loose chandelier", "w"), T("swordfish", "Stuffed swordfish", "w"), T("piano", "Grand piano", "w")];
// in the order they stand in the hotel: top floor first
export const ROOMS = [T("pent", "Penthouse", "r"), T("roof", "Roof garden", "r"), T("film", "Picture house", "r"), T("cards", "Card room", "r"), T("bar", "Cocktail bar", "r"), T("bath", "Turkish bath", "r"), T("kitchen", "Kitchen", "r"), T("lobby", "Lobby", "r"), T("cellar", "Wine cellar", "r")];
export const LISTS = { s: SUSPECTS, w: WEAPONS, r: ROOMS };
export const BY = Object.fromEntries([...SUSPECTS, ...WEAPONS, ...ROOMS].map((x) => [x.id, x]));
export const HOURS = ["Eight", "Nine", "Ten", "Eleven", "Midnight", "One", "Two", "Three"]; // then dawn
export const hourName = (n) => (HOURS[n] === "Midnight" ? "Midnight" : `${HOURS[n]} o’clock`);
export const theoryLine = ({ s, w, r }) => `${BY[s].say}, with ${BY[w].say}, in ${BY[r].say}`;
export const src = (name) => `${DIR}${name}.webp`;
export const QUESTIONS = [["where", "Where were you at nine?"], ["who", "Who did you see?"], ["gone", "Is anything missing?"]];

/** A character, size px across the chip; hats stick out of the top. Add the class "talk" to make the mouth move. */
export function person(id, size, cls = "") {
  const [x, y, w, hh] = ART.who[id], at = { left: x * 100 + "%", top: y * 100 + "%", width: w * 100 + "%", height: hh * 100 + "%" };
  return h("div", { class: `mo-man ${cls}`, "data-id": id, style: size ? { "--z": size + "px" } : null }, h("img", { src: src(id), alt: "", style: at, draggable: "false" }), h("img", { class: "t", src: src(id + "-t"), alt: "", style: at, draggable: "false" }));
}
/** The small square picture of anything: a face, a weapon or a room. */
export const tilePic = (id) => h("img", { src: src((BY[id]?.kind === "r" ? "t-" : "f-") + id), alt: "", draggable: "false" });
const CROSS = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M14 16 C34 34 62 62 88 86 M86 12 C64 36 38 60 12 90" fill="none" stroke="#ff2f45" stroke-width="10" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
const SHORT = { donna: "Donna", fiasco: "Fiasco", bags: "Barnaby", swordfish: "Swordfish", quackett: "Quackett" }; // where the whole name doesn't fit
/** One thing in the notebook. */
export function tile(id, { out = false, on = false, pick = null, fresh = false, small = false } = {}) {
  const x = BY[id], b = h(pick ? "button" : "div", { class: `mc-t k-${x.kind}${out ? " out" : ""}${on ? " on" : ""}${fresh ? " fresh" : ""}`, "data-id": id, type: pick ? "button" : null, "aria-pressed": pick ? String(on) : null, "aria-label": x.name + (out ? ", ruled out" : ""), onclick: pick ? () => pick(id) : null }, h("span", { class: "mc-pic" }, tilePic(id)), h("b", {}, (small && SHORT[id]) || x.name));
  if (out) b.append(h("i", { class: "mc-x", html: CROSS }));
  return b;
}
/** The whole case: who, with what and where. known = ids ruled out, fresh = the ones ruled out just now, sel + pick = choose one of each. */
export function caseBoard({ known = [], fresh = [], sel = null, pick = null, cls = "" } = {}) {
  const out = new Set(known), nu = new Set(fresh), box = h("div", { class: "mc " + cls });
  for (const [k, t] of [["s", "Who"], ["w", "With what"], ["r", "Where"]]) {
    const row = h("div", { class: "mc-row " + k, role: pick ? "group" : null, "aria-label": t });
    row.append(...LISTS[k].map((x) => tile(x.id, { small: /small/.test(cls), out: out.has(x.id), fresh: nu.has(x.id), on: sel?.[k] === x.id, pick: pick && ((id) => { sel[k] = id; for (const b of row.children) { const on = b.dataset.id === id; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); } pick(k, id); }) })));
    box.append(h("div", { class: "mc-col " + k }, h("div", { class: "mc-l" }, t), row));
  }
  return box;
}
