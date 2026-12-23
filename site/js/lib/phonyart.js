// Phony card art, shared by the TV and the phones: the secret word card, the Phony's card, the topic card on the
// TV and the card back. Plain HTML + CSS (css/phony.css), gold edged black cards like the hub cards.
import { h } from "./util.js";

/** Long words get smaller letters, so "Playground" stays on one line. */
const isLong = (w) => w.length > 11 || /\S{9,}/.test(w);

/** The card a player holds. role "word" (shows the word) or "phony". size = width in px. */
export function wordCard({ phony = false, word = "", topic = "", hint = true, size = 220 } = {}) {
  return h("div", { class: "pn-card " + (phony ? "phony" : "word"), style: { "--w": size + "px" } },
    h("div", { class: "pn-face" },
      phony
        ? [h("small", {}, "YOU'RE THE"), h("b", { class: "pn-big" }, "PHONY"), hint && topic ? h("span", { class: "pn-topic" }, "Topic: ", h("em", {}, topic)) : h("span", { class: "pn-topic" }, "No topic. Good luck!"), h("span", { class: "pn-tip" }, "Blend in. Nobody can know you don't know.")]
        : [h("small", {}, "THE WORD"), h("b", { class: "pn-big" + (isLong(word) ? " long" : "") }, word), topic ? h("span", { class: "pn-topic" }, "Topic: ", h("em", {}, topic)) : null, h("span", { class: "pn-tip" }, "One of you is faking it.")]));
}

/** The big topic card in the middle of the TV. flip(word) turns it over to show the word. */
export function topicCard(topic, size = 300) {
  const front = h("div", { class: "pn-face" }, h("small", {}, "TOPIC"), h("b", { class: "pn-big" + (/\S{11,}/.test(topic) ? " long" : "") }, topic), h("span", { class: "pn-seal", "aria-hidden": "true" }, "?"));
  const backFace = h("div", { class: "pn-face pn-rev" });
  const el = h("div", { class: "pn-card topic", style: { "--w": size + "px" } }, h("div", { class: "pn-flip" }, front, backFace));
  el.flip = (word) => { backFace.replaceChildren(h("small", {}, "THE WORD WAS"), h("b", { class: "pn-big" + (isLong(word) ? " long" : "") }, word), h("span", { class: "pn-topic" }, topic)); el.classList.add("flipped"); };
  return el;
}

/** A card back (red lattice, gold edge). */
export const cardBack = (size = 150) => h("div", { class: "pn-card back", style: { "--w": size + "px" } }, h("div", { class: "pn-face" }, h("span", { class: "pn-seal" }, "?")));
