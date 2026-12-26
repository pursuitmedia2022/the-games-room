// Kings Cup on a wide screen: The King's Bathwater (Kevin's pick 2026-12-26). The King's Cup is the King's own golden bath, and he is in it. The cards lie in a
// ring round it on the marble. Every King that turns up tips more drink into the bath: a ruby lights, the water gets murkier and the foam climbs. Whoever turns
// up the fourth King drinks the bathwater. The players sit along the bottom in little baths of their own, with their score in a bubble. The stage is
// 1600 x 900 units, scaled to the screen; the bathroom fills whatever is left round it (css/bathstage.css, pictures from tools/kings-cup/paint.py).
import { h } from "./util.js";
import { chipEl } from "./players.js";
import { RING, kcFace, kcBack } from "./kingscup.js";
import { BATH } from "../data/bathlines.js";
import { play as sound } from "./fx.js";

const SRC = "/brand/kings-cup/bath-", PICS = ["room", "tub", "front", "king", "little", "foam0", "foam1", "foam2"], got = new Map();
/** Fetches the paintings, so the bathroom is there when the lobby closes. */
export const bathReady = () => Promise.race([Promise.all(PICS.map((n) => { if (!got.has(n)) { const i = new Image(); i.src = `${SRC}${n}.webp`; got.set(n, i); } return got.get(n).decode().catch(() => {}); })), new Promise((r) => setTimeout(r, 6000))]);

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const said = {}; // he goes through his lines in order, and carries on from there in the next game
const line = (key, name) => { const l = BATH[key]; said[key] = ((said[key] ?? Math.floor(Math.random() * l.length)) + 1) % l.length; return l[said[key]].replace("{n}", name); };
const possessive = (n) => `${n}${/s$/i.test(n) ? "’" : "’s"}`;

/** order: which place in the ring empties next, as numbers from 0 to RING - 1. */
export function bathStage(body, players, order) {
  const off = h("div", { class: "cb-off" }), n = players.length, gap = n > 6 ? 194 : n > 4 ? 226 : 260;
  const seats = players.map((p, i) => {
    const score = h("b", { class: "kb-score" }, String(p.score)), size = Math.max(14, Math.min(22, 196 / p.name.length));
    return { p, score, el: h("div", { class: "kb-seat", "data-pid": String(p.id), style: { left: `${800 + (i - (n - 1) / 2) * gap}px` } },
      h("i", { class: "kb-halo" }), h("i", { class: "kb-little" }), chipEl(p, "kb-chip"), h("i", { class: "kb-little near" }), h("span", { class: "kb-name", style: { fontSize: `${size}px` } }, p.name), score) };
  });
  const slots = Array.from({ length: RING }, (_, i) => h("div", { class: "kb-slot", style: { "--a": `${(i * 360) / RING}deg`, "--t": `${((i * 7) % 5) - 2}deg` } }, kcBack()));
  const king = h("div", { class: "kb-king" }, h("i")), say = h("p", { class: "kb-say", "aria-live": "polite" }), splash = h("div", { class: "kb-splash" }), guest = h("div", { class: "kb-guest" });
  const side = h("div", { class: "kb-side", "aria-live": "polite" }), acts = h("div", { class: "kb-acts", "data-own": "1" }), pips = h("div", { class: "kb-pips" }), left = h("p", { class: "kb-left" });
  const stage = h("div", { class: "kb-stage", id: "kb" }, h("i", { class: "kb-room" }), h("div", { class: "kb-floor" }, h("div", { class: "kb-ring" }, slots)),
    h("div", { class: "kb-bath" }, h("i", { class: "kb-tub" }), h("i", { class: "kb-water" }), h("i", { class: "kb-foam f2" }), king, guest, h("i", { class: "kb-front" }), h("i", { class: "kb-foam f0" }), h("i", { class: "kb-foam f1" }),
      [0, 1, 2, 3].map((i) => h("i", { class: `kb-ruby r${i}` })), splash),
    Array.from({ length: 7 }, (_, i) => h("i", { class: "kb-bubble", style: { left: `${[250, 420, 540, 720, 840, 960, 1050][i]}px`, "--s": `${16 + ((i * 13) % 26)}px`, "--w": `${-i * 1.9}s` } })),
    h("i", { class: "kb-shade" }), h("i", { class: "kb-sky" }), say, h("div", { class: "kb-panel" }, side, acts, pips, left),
    h("div", { class: "kb-foot" }, h("i", { class: "kb-marble" }), seats.map((s) => s.el)));
  let k = 1, placed = false, sayT = 0, now = 52;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const W = innerWidth, H = innerHeight; k = Math.min(W / 1600, H / 900);
    const x0 = (W / k - 1600) / 2, y0 = (H / k - 900) / 2; // what the screen has spare, each side of the stage
    stage.style.transform = `translate(${x0 * k}px, ${y0 * k}px) scale(${k})`; stage.style.setProperty("--low", `${y0}px`); stage.style.setProperty("--side", `${x0}px`);
  };
  body.replaceChildren(stage, off); place(); placed = true; window.addEventListener("resize", place);

  const spot = (el) => { const a = el.getBoundingClientRect(), b = stage.getBoundingClientRect(); return [(a.left + a.width / 2 - b.left) / k, (a.top + a.height / 2 - b.top) / k]; };
  const seat = (p) => seats.find((s) => s.p === p);
  const speak = (key, p, ms = 5000) => { clearTimeout(sayT); say.textContent = line(key, p?.name || ""); say.classList.remove("on"); void say.offsetWidth; say.classList.add("on"); sayT = setTimeout(() => say.classList.remove("on"), ms); };
  const count = (cards = now) => { now = cards; left.textContent = `${stage.dataset.kings} of 4 Kings, ${cards === 1 ? "1 card" : `${cards} cards`} left`; };
  const heading = (t) => h("h2", { class: t.length > 17 ? "long" : "" }, t);
  function pour(n) {
    const drink = ["#f0a92c", "#c42a4c", "#7fc63e", "#8a5530"][n - 1]; splash.style.setProperty("--drink", drink);
    splash.replaceChildren(h("i", { class: "kb-stream" }), ...Array.from({ length: 16 }, (_, i) => h("i", { class: "kb-drop", style: { "--dx": `${Math.round(Math.cos(i * 1.9) * (50 + ((i * 37) % 90)))}px`, "--dy": `${-50 - ((i * 47) % 110)}px`, "--s": `${8 + ((i * 11) % 15)}px`, "--w": `${380 + ((i * 53) % 260)}ms` } })));
    sound("splash", { vol: .4, delay: .35 }); setTimeout(() => splash.replaceChildren(), 1900);
  }
  /** The Kings so far, as little cards. fresh: the last one has just landed. */
  function kings(suits, fresh = false) {
    pips.setAttribute("aria-label", `${suits.length} of 4 Kings drawn`); stage.dataset.kings = suits.length; count();
    pips.replaceChildren(...[0, 1, 2, 3].map((i) => (suits[i] ? h("span", { class: "kb-pip" + (fresh && i === suits.length - 1 ? " new" : "") }, kcFace({ r: 13, s: suits[i] })) : h("span", { class: "kb-pip empty" }))));
  }
  kings([]);

  return {
    off, acts, live: () => stage.isConnected, kings,
    /** The ring as it should be with this many cards left. */
    ring(cards) { slots.forEach((s) => s.classList.remove("gone")); for (let i = Math.ceil(cards / 2); i < RING; i++) slots[order[i]].classList.add("gone"); count(cards); },
    hello() { speak("hello", null, 6000); },
    turn(p, last, hint) {
      seats.forEach((s) => s.el.classList.toggle("on", s.p === p)); side.className = "kb-side turn"; acts.replaceChildren();
      side.replaceChildren(chipEl(p, "kb-face"), heading(`${possessive(p.name)} turn`), h("p", {}, p.remote ? "Pull a card out on your phone." : hint),
        ...(last ? [h("div", { class: "kb-last" }, kcFace(last.card), h("div", {}, h("b", {}, last.title), h("span", {}, last.text)))] : []));
    },
    /** The drawn card flies up out of the ring and turns over as it lands. cards: how many are left now. */
    async draw(p, c, title, text, cards) {
      const slot = slots[order[Math.floor(cards / 2)]], big = h("div", { class: "kb-big" }, kcFace(c), kcBack());
      side.className = "kb-side drawn"; side.replaceChildren(big, heading(title), h("p", {}, text)); acts.replaceChildren();
      const [ax, ay] = spot(slot), [bx, by] = spot(big), dx = ax - bx, dy = ay - by;
      big.animate([{ transform: `translate(${dx}px, ${dy}px) scale(.62, .22) rotateY(180deg)` }, { transform: `translate(${dx * .4}px, ${dy * .4 - 60}px) rotate(-10deg) scale(1.1) rotateY(150deg)`, offset: .55 }, { transform: "rotate(-3deg)" }], { duration: 750, easing: "cubic-bezier(.3,.7,.3,1)" });
      sound("dealt", { vol: 2 }); sound("click", { delay: .5 }); slot.classList.toggle("gone", cards % 2 === 0); count(cards);
      const s = seat(p); s.score.textContent = p.score; s.el.classList.add("scored"); setTimeout(() => s.el.classList.remove("scored"), 700);
      await pause(780); if (stage.isConnected && c.r !== 13) speak(c.r, p);
    },
    /** Another King: more drink goes into the bath. */
    async king(p, suits) {
      pour(suits.length); await pause(420); if (!stage.isConnected) return;
      kings(suits, true); king.classList.remove("shock"); void king.offsetWidth; king.classList.add("shock"); speak(`k${suits.length}`, p, suits.length === 4 ? 9000 : 7000); await pause(900);
    },
    /** The fourth King: they climb up to the bath and drink the lot. */
    async finish(p) {
      const s = seat(p), [fx, fy] = spot(s.el.querySelector(".kb-chip")), c = chipEl(p, "kb-face"); guest.replaceChildren(c); s.el.classList.add("away"); acts.replaceChildren(); sound("step");
      const x = 800, y = 128, hop = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return { transform: `translate(${(fx - x) * (1 - u)}px, ${(fy - y) * (1 - u) - 4 * u * (1 - u) * 130}px) rotate(${360 * u}deg) scale(${.7 + .3 * u})` }; });
      c.animate(hop, { duration: 850, easing: "linear" }); await pause(1000); if (!stage.isConnected) return;
      c.classList.add("drinking"); stage.classList.add("drained"); sound("m-glug"); await pause(1500); if (!stage.isConnected) return; sound("g-swallow"); await pause(1300); if (!stage.isConnected) return;
      c.classList.remove("drinking"); c.classList.add("full"); sound("g-burp"); await pause(700); if (!stage.isConnected) return; speak("done", p, 9000); sound("laugh", { vol: .6 }); await pause(3000);
    },
  };
}
