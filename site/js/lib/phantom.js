// Sound Check's opera house (games/sound-check.js, css/opera.css): the eight boxes with their candles, the Phantom, and what he says.
// The pictures come from tools/sound-check-story/ (opera.py, pack.py). The flames are drawn here so they can go out one at a time.
import { h, shuffle } from "./util.js";
import { soundSet } from "./fx.js";
import { chipEl } from "./players.js";
import { BOXES } from "../data/opera.js";

const P = "/brand/sound-check/";
const load = (src) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = () => done(i); i.src = src; });
export const operaReady = () => Promise.all(["house", "phantom", "cross", ...BOXES.flatMap((_, i) => ["dark" + i, "shut" + i])].map((n) => load(`${P}${n}.webp`)));
const ORDER = [1, 5, 0, 4, 3, 7, 2, 6]; // the boxes that fill first: the inner ones upstairs, then outwards and down
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const flame = () => h("i", { class: "op-flame", "aria-hidden": "true" }, h("i"), h("u"));
/** The boxes. el goes on the stage. A player's box follows p.candles (0 to 3) and p.state ("in" or "ghost") when paint() is called. */
export function boxes(players) {
  const el = h("div", { class: "op-boxes" }), used = new Map();
  ORDER.forEach((b, n) => {
    const s = BOXES[b], [x, y, w, hh] = s.box, rect = { left: x + "px", top: y + "px", width: w + "px", height: hh + "px" }, p = players[n];
    if (!p) { el.append(h("img", { class: "op-cut", src: `${P}shut${b}.webp`, alt: "", style: rect })); return; }
    const dark = h("img", { class: "op-cut op-dark", src: `${P}dark${b}.webp`, alt: "", style: rect }), size = Math.round(s.u * 1.27);
    const flames = s.wicks.map(([fx, fy], i) => { const f = flame(); Object.assign(f.style, { left: fx + "px", top: fy + "px" }); f.style.setProperty("--k", (s.u / 74).toFixed(2)); f.style.setProperty("--d", `${-(i * .37 + n * .21).toFixed(2)}s`); return f; });
    const chip = chipEl(p, "op-chip"), tag = h("span", { class: "op-tag" });
    const seat = h("div", { class: "op-seat", "data-pid": String(p.id), style: { left: s.at[0] + "px", top: s.at[1] + "px" } }, chip);
    seat.style.setProperty("--s", size + "px");
    const plate = h("div", { class: "op-name", style: { left: s.name[0] + "px", top: Math.min(s.name[1] - 8, 762) + "px" } }, h("b", {}, p.name), tag);
    el.append(dark, seat, ...flames, plate); used.set(p.id, { s, size, seat, chip, dark, flames, tag, plate });
  });
  const tag = (p, text = "", cls = "") => { const t = used.get(p.id).tag; t.textContent = text; t.className = `op-tag ${text ? "on" : ""} ${cls}`; };
  function paint() {
    for (const p of players) {
      const u = used.get(p.id), ghost = p.state === "ghost";
      u.seat.classList.toggle("ghost", ghost); u.dark.classList.toggle("on", ghost); u.plate.classList.toggle("ghost", ghost);
      u.plate.setAttribute("aria-label", `${p.name}, ${ghost ? "a ghost" : `${p.candles} ${p.candles === 1 ? "candle" : "candles"}`}`);
      u.flames.forEach((f, i) => f.classList.toggle("out", i >= p.candles));
    }
  }
  /** A ghost drifts over to somebody's box, and back once blow() has run. */
  async function haunt(from, to, blow) {
    const a = used.get(from.id), b = used.get(to.id), side = b.s.at[0] > 800 ? -1 : 1, dx = b.s.at[0] - a.s.at[0] + side * b.size * .8, dy = b.s.at[1] - a.s.at[1] - 26;
    if (reduced() || !a.seat.animate) { blow(); return; }
    a.seat.style.zIndex = 5;
    const o = { duration: 850, easing: "cubic-bezier(.45,0,.3,1)", fill: "forwards" }, there = `translate(${dx}px, ${dy}px)`;
    await a.seat.animate([{ transform: "none" }, { transform: `translate(${dx * .5}px, ${dy * .5 - 70}px) scale(1.12)` }, { transform: there }], o).finished.catch(() => {});
    blow();
    await a.seat.animate([{ transform: there }, { transform: `${there} scale(1.16)`, offset: .3 }, { transform: there }], { duration: 500, fill: "forwards" }).finished.catch(() => {});
    const back = a.seat.animate([{ transform: there }, { transform: "none" }], o); await back.finished.catch(() => {});
    a.seat.getAnimations().forEach((x) => x.cancel()); a.seat.style.zIndex = "";
  }
  return { el, paint, tag, haunt, leave: (p, on) => used.get(p.id).seat.classList.toggle("away", on) };
}

/** The Phantom, down in front of the stage. say(text) puts a line beside him; puff() is him blowing a candle out. */
export function phantom() {
  const calm = h("img", { src: P + "phantom.webp", alt: "" }), wild = h("img", { class: "wild", src: P + "cross.webp", alt: "" }), who = h("div", { class: "op-ph" }, calm, wild), words = h("p", { class: "op-says", role: "status" });
  const el = h("div", { class: "op-phantom" }, who, words);
  let t = 0;
  return { el, say(text) { words.textContent = text || ""; words.classList.remove("on"); void words.offsetWidth; words.classList.toggle("on", !!text); },
    puff(ms = 1500) { clearTimeout(t); who.classList.add("puff"); t = setTimeout(() => who.classList.remove("puff"), ms); },
    set(cls) { el.className = "op-phantom " + (cls || ""); }, stop: () => clearTimeout(t) };
}

const LINES = {
  act1: ["Good evening. I’ve lived under this stage for forty years, and I do not care for visitors.", "Welcome to my opera house. Mind the candles. They’re all that’s keeping me away from you.", "Ah, an audience. I do hope nobody’s afraid of the dark."],
  act2: ["I’ve haunted this place for decades. Let’s see if you know your decades.", "Time for some old songs. I was already dead for most of them.", "Name the decade. I’ve lost count of mine."],
  act3: ["Three clues, one mystery star. The sooner you know, the better it pays.", "Somebody famous is hiding behind the curtain. I should know. That’s usually me.", "The last act. My favourite. Everybody’s so nervous."],
  out1: ["Oops. Was that yours?", "I do love a draught.", "Somebody left a window open. It was me.", "Dark in here, isn’t it?", "Happy birthday to me.", "One puff. I’ve been practising."],
  many: ["So many candles, so little breath.", "It’s getting lovely and gloomy.", "I may need to sit down after all that.", "What a performance. Mine, I mean."],
  ghost: ["Welcome to the family. We rehearse on Tuesdays.", "Another ghost. I’ll fetch you a sheet.", "Don’t sulk. The dead get all the best tunes.", "You’ll like it down here. There’s a lake."],
  good: ["Everybody knew that? I’m going back downstairs.", "Hmph. Somebody’s been reading the programme.", "No candles for me. How very rude.", "Fine. I wasn’t even trying."],
  spare: ["They lit themselves again! Even I don’t like that.", "I blew. They came back. This place is haunted.", "Impossible. I had you all."],
  relit: ["Who gave them matches?", "Three in a row? Show-off.", "I’d only just put that out."],
  back: ["Oh, that’s cold. I approve.", "Betrayal! This is proper opera.", "And they say I’m the villain."],
  solo: ["Just you, then? How brave. How silly.", "One of you and one of me. I like those odds."],
};
const decks = {};
export const says = (k) => { const d = decks[k]?.length ? decks[k] : (decks[k] = shuffle([...LINES[k]])); return d.pop(); };

export const operaSfx = soundSet({ ask: "slide", lock: "lockin", right: "right", wrong: "wrong", puff: [["swipe", 0, 1.6]], act: "dun", ghost: [["gasp", 0, .8]], relit: "harp", spare: "ooh", choose: "drum", haunt: [["sly", 0, .9]], back: [["choir", 0, .8]],
  clue: "turn", win: [["victory"], ["applause", .3]], lose: [["laugh"]], last: "gasp" });
