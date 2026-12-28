// UPHILL BATTLE, the stage (Kevin 2026-12-26: no goat, just the climb: "20 steps... from the bottom left corner right up to the top right... a curved dangerous hike/trail...
// leave some space left side for the questions board"). The question is on the trail sign, everybody's chip stands on its step with a name and score under it.
// Drawn at 1600 x 900 units and scaled to the screen; other screen shapes get a blurred copy of the picture round it. Look: css/slope.css. Pictures and step places: tools/slope/blender.
import { h, sleep, clock } from "./util.js";
import { chipEl } from "./players.js";
import { soundSet } from "./fx.js";

export const TOP = 20, DANGER = new Set([5, 9, 13, 17]); // the steps with a warning sign, where a wrong answer costs a step
// where each step is, from the snow at the bottom (0) to the flag (20)
const AT = [[98, 824], [299, 813], [500, 813], [701, 801], [903, 814], [1103, 791], [1305, 791], [1500, 740], [1413, 637], [1211, 639], [1011, 609], [810, 593], [757, 476], [958, 471], [1159, 447], [1360, 444], [1407, 338], [1206, 327], [1014, 280], [1179, 225], [1361, 144]];
// how a crowd shares a step: chip size, room between them, how many to a row
const CROWD = [null, [68, 0, 1], [60, 62, 2], [54, 52, 3], [50, 46, 4]], PACKED = [46, 46, 4];
const calm = matchMedia("(prefers-reduced-motion: reduce)"), got = [];

export const slopeSfx = soundSet({ ask: "slide", lock: "lockin", right: "right", wrong: "wrong", climb: "climb", slip: [["fall", 0, .7]], slide: [["fall"], ["awww", .5]], test: "banner", sent: [["swipe"], ["fall", .25, .7]], flag: [["victory"], ["applause", .5]], lose: "awww", tick: "tick", good: "right", bad: "phonewrong", thunk: "lockin", hop: [["coinstep", 0, .7]], board: "turn", rumble: "tower" });

/** Fetches the mountain, so it is there when the lobby closes. */
export function slopeReady() {
  if (!got.length) { const i = new Image(); i.src = "/brand/slope/scene.webp"; got.push(i); }
  return Promise.race([Promise.all(got.map((i) => i.decode().catch(() => {}))), sleep(6000)]);
}

/** Builds the stage in `body`. bar: the game's timer bar, which also drives the clock on the sign. */
export function slopeStage(body, players, bar) {
  const el = (cls, ...kids) => h("div", { class: cls }, ...kids);
  const sign = h("div", { class: "ss-sign", "aria-live": "polite" }), time = h("i"), clockEl = el("ss-time", time), seats = el("ss-seats"), tags = el("ss-seats t"), turn = el("ss-turn");
  const nums = AT.map(([x, y], n) => (n && n < TOP && n !== 5 ? h("b", { class: "ss-n", style: { left: `${x}px`, top: `${y - 17}px` } }, n) : null)); // step 5 is the rope bridge
  const stage = h("div", { class: "ss", id: "ss" }, el("ss-pic"), nums, seats, tags, sign, clockEl, turn), far = el("ss-far");

  const spot = new Map();
  for (const p of players) {
    const chip = chipEl(p, "ss-chip"), score = h("em", {}, "0"), name = h("b", { class: "ss-name" }, h("span", {}, p.name), score), wrap = h("div", { class: "ss-p", "data-pid": String(p.id) }, chip), tag = h("div", { class: "ss-p" }, name); // the names lie over everybody's hats
    seats.append(wrap); tags.append(tag); spot.set(p.id, { wrap, tag, chip, name, score, x: 0, y: 0, step: 0, shown: 0 });
  }

  let placed = false;
  const fit = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", fit); return; }
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, k = Math.min(w / 1600, innerHeight / 900);
    stage.style.transform = `translate(${x0 + (w - 1600 * k) / 2}px, ${(innerHeight - 900 * k) / 2}px) scale(${k})`;
    stage.classList.toggle("tall", innerHeight - 900 * k > 4); stage.classList.toggle("long", w - 1600 * k > 4);
  };
  body.replaceChildren(bar.el, far, stage); fit(); placed = true;
  window.addEventListener("resize", fit);

  const set = bar.set.bind(bar);
  bar.set = (f) => { set(f); time.style.width = `${Math.max(0, Math.min(1, f)) * 100}%`; clockEl.classList.toggle("low", clock.left < 4500); };

  const api = {
    stage, sign, clock: (on) => clockEl.classList.toggle("on", on),
    /** The yellow marker over the sign: which question it is. "" takes it away. */
    turn: (text) => { turn.textContent = text; turn.classList.toggle("on", !!text); },
    /** Everybody to the step they are on (p.step). A move of more than one step goes along the trail; going down, the chip tumbles. Resolves when they are there. */
    async place() {
      let longest = 0;
      for (let n = 0; n <= TOP; n++) {
        const list = players.filter((p) => p.step === n); if (nums[n]) nums[n].hidden = !!list.length; if (!list.length) continue;
        const [z, gap, wide] = CROWD[list.length] || PACKED, half = (Math.min(list.length, wide) - 1) * gap / 2 + z / 2, cx = Math.max(24 + half, Math.min(1576 - half, AT[n][0])), y = AT[n][1], packed = list.length > 4;
        list.forEach((p, i) => {
          const o = spot.get(p.id), row = Math.floor(i / wide), inRow = Math.min(wide, list.length - row * wide), x = cx + (i % wide - (inRow - 1) / 2) * gap, up = row * 40, from = [o.x, o.y], was = o.step;
          o.x = x; o.y = y - up; o.step = n;
          o.wrap.style.transform = `translate(${x}px, ${o.y}px)`; o.wrap.style.zIndex = Math.round(y) - up; o.wrap.style.setProperty("--z", z + "px");
          // the names go under the step: one, two under each other, or two columns
          const cols = list.length > 2 ? 2 : 1, high = list.length > 1 ? 19 : 0, tx = cx + (cols > 1 ? (i % 2 ? 48 : -48) : 0), ty = y + (packed ? 1 : 0) + Math.floor(i / cols) * (packed ? 17.5 : high);
          o.tag.style.transform = `translate(${tx}px, ${ty}px)`; o.name.classList.toggle("small", list.length > 1); o.name.classList.toggle("tiny", packed); o.name.style.maxWidth = cols > 1 ? "94px" : list.length > 1 ? "150px" : "176px";
          if (was === n || calm.matches) return;
          const d = Math.sign(n - was), stops = []; for (let k = was + d; k !== n; k += d) stops.push(AT[k]);
          const ms = Math.min(1900, 520 + stops.length * 210); longest = Math.max(longest, ms);
          const way = [from, ...stops, [x, o.y]].map(([a, b]) => ({ transform: `translate(${a}px, ${b}px)` }));
          for (const e of [o.wrap, o.tag]) e.animate(way, { duration: ms, easing: d > 0 ? "ease-in-out" : "ease-in" });
          o.chip.animate(d > 0 ? [{ translate: "0 0" }, { translate: "0 -26px" }, { translate: "0 0" }] : [{ rotate: "0deg" }, { rotate: `${-360 * Math.ceil((stops.length + 1) / 3)}deg` }], { duration: ms, easing: "ease-in-out" });
        });
      }
      if (longest) await sleep(longest);
    },
    /** Scores on the name tags, counting to where they are now. */
    scores() { for (const p of players) { const o = spot.get(p.id); if (o.shown === p.score) continue; const d = p.score - o.shown; o.shown = p.score; o.score.textContent = p.score.toLocaleString(); const f = h("div", { class: `ss-pts ${d < 0 ? "down" : ""}` }, `${d > 0 ? "+" : "−"}${Math.abs(d)}`); o.wrap.append(f); setTimeout(() => f.remove(), 1700); } },
    /** The name tag under a chip: "" | "in" (answered) | "good" | "bad". */
    tag(p, cls = "") { const c = spot.get(p.id).name.classList; c.remove("in", "good", "bad"); if (cls) c.add(cls); },
    untag() { players.forEach((p) => api.tag(p)); },
    win(p) { spot.get(p.id).wrap.classList.add("win"); },
    stop() { window.removeEventListener("resize", fit); },
  };
  api.place();
  return api;
}
