// Phony on the TV (Kevin 2026-12-25 picked "Masquerade"): a ballroom, one gilt frame that holds the topic or the word,
// and the players in a row below it, every one of them behind a gold mask with feathers in their own colour.
// Laid out on a 1600 x 900 stage and scaled to the screen (css/phony.css). The ballroom, the frame and the masks are
// pictures rendered in 3D ahead of time (tools/phony/masque).
import { h, timerBar } from "./util.js";
import { chipEl } from "./players.js";
import { scaled, fit } from "./stage.js";

const ART = "/brand/phony/";
/** Which of the eight masks goes with a player's colour (1 to 8). */
export const maskOf = (p) => Number(/(\d)/.exec(p.color || "")?.[1] || 4);
/** A mask picture. The chip it sits on is 122 wide where the mask is 166 (css: .pn-mask). */
export const maskImg = (n) => h("img", { class: "pn-mask", alt: "", draggable: "false", src: `${ART}mask-${n}.webp` });
/** Loaded while the lobby is up, so the ballroom doesn't come in piece by piece. */
export function loadMasks() { for (const n of ["ballroom", "frame", 1, 2, 3, 4, 5, 6, 7, 8]) new Image().src = `${ART}${typeof n === "number" ? "mask-" + n : n}.webp`; }

/** A phone held sideways is the main screen, so the small print starts bigger. */
const sideways = () => document.documentElement.classList.contains("lphone");
/** Where each of n players stands: a shallow curve, the ends a little higher than the middle. */
function spots(n) {
  const step = [0, 0, 0, 260, 240, 220, 200, 184, 168][n] || 168;
  return Array.from({ length: n }, (_, i) => { const x = 800 + (i - (n - 1) / 2) * step, u = (x - 800) / 589; return [x, 698 - 98 * u * u, step]; });
}

export function table(players, laps = 1) {
  const eye = h("div", { class: "pn-eye" }), text = h("div", { class: "pn-text" }), foot = h("div", { class: "pn-foot" });
  const sign = h("div", { class: "pn-sign", "aria-live": "polite" }, eye, text, foot);
  const line = h("div", { class: "pn-line" }), sub = h("div", { class: "pn-sub" }), bar = timerBar();
  bar.el.hidden = true;
  const pick = h("div", { class: "pn-pick", "data-own": "1" });
  const dim = h("div", { class: "pn-dim" });
  const seats = new Map();
  const arc = h("div", { class: "pn-arc" }, players.map((p) => {
    const mask = maskImg(maskOf(p)), pips = h("span", { class: "pn-pips" }, Array.from({ length: laps }, () => h("i", {}))), pts = h("span", { class: "pn-sc" }, p.score), votes = h("div", { class: "pn-votes" });
    const name = h("b", {}, p.name);
    const el = h("div", { class: "pn-seat" }, h("span", { class: "pn-glow" }), chipEl(p, "pn-chip"), mask, votes, h("div", { class: "pn-tag" }, name, h("div", {}, pips, pts)));
    seats.set(p, { el, pips, pts, votes, name });
    return el;
  }));
  const el = scaled(h("div", { class: "pn-stage" }, dim, h("img", { class: "pn-gilt", alt: "", src: ART + "frame.webp" }), sign, h("div", { class: "pn-say", "aria-live": "polite" }, line, sub, bar.el), arc, pick), [1400, 720, 468]);
  const each = (fn) => { for (const [p, s] of seats) fn(s, p); };
  const again = (n, cls) => { n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls); };
  let order = players;

  return {
    el, bar, pick,
    /** A new round: masks back on, votes and clue marks cleared, everyone in this round's speaking order. */
    round(list) {
      order = list;
      const at = spots(list.length);
      list.forEach((p, i) => { const s = seats.get(p); s.el.style.left = at[i][0] + "px"; s.el.style.top = at[i][1] + "px"; s.el.style.setProperty("--tw", at[i][2] - 14 + "px"); });
      each((s, p) => { s.el.className = "pn-seat"; s.votes.replaceChildren(); s.pts.textContent = p.score; s.pips.querySelectorAll("i").forEach((i) => i.classList.remove("on")); requestAnimationFrame(() => fit(s.name, sideways() ? 23 : 19, 11)); });
    },
    /** What the gilt frame says: a small line, big gold words, and a small line under them. */
    frame(small, big, under = "") {
      if (eye.textContent === small && text.textContent === big) return;
      eye.textContent = small; text.textContent = big; foot.textContent = under; foot.hidden = !under;
      again(sign, "go"); fit(text, under ? 56 : 64, 24);
    },
    say(big, small = "") { line.textContent = big; sub.textContent = small; sub.hidden = !small; again(line, "go"); fit(line, sideways() ? 42 : 36, 20); },
    on(p) { each((s, q) => s.el.classList.toggle("on", q === p)); },
    clue(p, lap) { seats.get(p).pips.children[lap - 1]?.classList.add("on"); },
    ready(p) { seats.get(p)?.el.classList.add("in"); },
    unready() { each((s) => s.el.classList.remove("in")); },
    arc(show) { arc.classList.toggle("away", !show); },
    dim(on) { dim.classList.toggle("on", on); },
    /** The accused trembles under their mask while the votes land above them, one after another. */
    tremble(acc, votes) {
      if (votes) { let i = 0; for (const [from, to] of votes) { const a = players.find((p) => p.id === from), b = players.find((p) => p.id === to); if (a && b) { const c = chipEl(a, "pn-v"); c.style.animationDelay = i++ * .2 + "s"; seats.get(b).votes.append(c); } } }
      each((s, p) => s.el.classList.toggle("shake", acc ? p === acc : s.votes.childElementCount > 0));
    },
    still() { each((s) => s.el.classList.remove("shake")); },
    /** The mask flies off. kind "good" (not the Phony) or "bad" (the Phony). */
    unmask(p, kind) { seats.get(p).el.classList.add("off", kind); },
    points(gained) { each((s, p) => { const g = gained.get(p.id); s.pts.textContent = g ? `+${g}` : p.score; s.el.classList.toggle("up", !!g); }); },
    /** The players themselves are the buttons when the room accuses someone with the remote. */
    placeHits() { pick.querySelectorAll("button").forEach((b, i) => { const s = seats.get(order[i]).el.style; b.style.left = s.left; b.style.top = s.top; b.setAttribute("aria-label", order[i].name); }); },
  };
}
