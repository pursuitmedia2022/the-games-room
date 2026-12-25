// Spectrum on the TV (Kevin 2026-12-25 picked "Paint Tins", smaller, with space all round it and room for eight players):
// the board of paint tins in the middle, up to four players down each side, the clue above and the cast below.
// Laid out on a 1600 x 900 stage and scaled to the screen (css/spectrum.css). The tins, the lids and the splashes are
// pictures rendered in 3D ahead of time, so nothing here is hard work for a slow TV.
import { h, timerBar } from "./util.js";
import { chipEl } from "./players.js";
import { castSvg } from "./chipcast.js";
import { ROWS, COLS, css, label, board } from "./spectrum.js";
import { pic, loadPaint, paint, fitWords } from "./sppaint.js";

const CELL = 34, MIDDLE = 452, CARD = 104, GAP = 20;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const frames = (name) => [0, 1, 2, 3, 4, 5].map((i) => name + "-" + i);

/** Keeps a 1600 x 900 stage scaled to the screen while it is on the page. span: the part a sideways phone must show. */
export function scaled(el, span, { cover = false } = {}) {
  let shown = false;
  const place = () => {
    if (shown && !el.isConnected) { window.removeEventListener("resize", place); return; }
    const lp = document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0;
    let k = Math.min(w / 1600, innerHeight / 900), cy = 450;
    if (lp) { k = Math.min(w / span[0], innerHeight / span[1]); cy = span[2]; }
    else if (cover) k = Math.min(Math.max(w / 1600, innerHeight / 900), w / span[0], innerHeight / span[1]);
    const x = x0 + w / 2 - 800 * k, y = innerHeight / 2 - cy * k;
    el.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
    for (const [n, v] of [["x", x + "px"], ["y", y + "px"], ["k", k]]) document.body.style.setProperty("--sp-" + n, v); // the cast's comments follow the stage
  };
  requestAnimationFrame(() => { place(); shown = true; });
  window.addEventListener("resize", place);
  return el;
}

/** Shrinks a line of text until it fits its box. */
function fit(el, max, min) {
  let s = max; el.style.fontSize = s + "px";
  while (s > min && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + s * .3)) el.style.fontSize = (s -= 1) + "px";
}

/** The start screen: takes the lobby lib/ui.js built and lays its parts over the paint burst. seats(): who has joined. */
export function startStage(lobby, seats, room) {
  const [head, main, side] = lobby.children;
  head.replaceChildren(h("p", {}, "One word. 392 colours. Put your chip on the right one."));
  const row = main.querySelector(".btn-row");
  const scores = h("button", { type: "button", class: "sp-hs", "aria-expanded": "false", onclick: () => {
    const on = stage.classList.toggle("scores");
    scores.setAttribute("aria-expanded", String(on));
  } }, "🏆 High scores");
  row.append(scores);
  const crowd = h("div", { class: "sp-crowd", "aria-hidden": "true" });
  const stage = h("div", { class: "sp-start" }, h("img", { class: "sp-start-art", src: "/brand/spectrum/start.webp", alt: "Spectrum" }), crowd, head, main, side);
  // the cast waits either side of the buttons until players turn up and take their places
  const crowdIn = () => {
    const who = seats();
    crowd.classList.toggle("full", who.length > 0);
    crowd.replaceChildren(...(who.length ? who.slice(0, 8).map((p) => h("div", {}, chipEl(p, "c"), h("b", {}, p.name)))
      : ["swatch", "tint", "smudge", "nikki", "ray", "vermilion"].map((id) => h("div", {}, h("span", { class: "c", html: castSvg(id) })))));
  };
  crowdIn();
  room?.addEventListener("roster", crowdIn);
  lobby.classList.add("sp-lobby");
  lobby.append(scaled(stage, [1240, 700, 442], { cover: true }));
  side.addEventListener("click", () => scores.click());
  // Back or Escape shuts the scores before it leaves the game
  const shut = (e) => {
    if (!stage.isConnected) { window.removeEventListener("keydown", shut, true); return; }
    if (stage.classList.contains("scores") && ["Escape", "Backspace", "GoBack", "BrowserBack"].includes(e.key)) { e.preventDefault(); e.stopPropagation(); scores.click(); }
  };
  window.addEventListener("keydown", shut, true);
}

/** The table for one round. */
export function table(players, { solo = false } = {}) {
  const b = board({ labels: true, cls: "tv" });
  const lids = h("img", { class: "sp-lids", alt: "", src: "/brand/spectrum/lids.webp" });
  const open = h("div", { class: "sp-open" }), splash = h("canvas", { class: "sp-splash", width: 420, height: 420, "aria-hidden": "true" });
  b.under.append(lids, open);
  b.grid.after(splash);
  const head = h("div", { class: "sp-head" }), clue = h("div", { class: "sp-clue" }), clue2 = h("div", { class: "sp-clue2" });
  const bar = timerBar(), extra = h("div", { class: "sp-extra" }), next = h("div", { class: "sp-next", "data-own": "1" });
  const right = h("div", { class: "sp-right" }, clue2, bar.el);

  /* ---------- the players, every other one on the other side ---------- */
  const cards = new Map();
  const sides = [players.filter((_, i) => i % 2 === 0), players.filter((_, i) => i % 2)];
  const col = (list, x) => list.map((p, i) => {
    const note = h("em", {}), total = h("span", {}, p.score), plus = h("i", {});
    const el = h("div", { class: "sp-card", style: { left: x + "px", top: MIDDLE - (list.length * (CARD + GAP) - GAP) / 2 + i * (CARD + GAP) + "px" } },
      chipEl(p, "c"), h("div", {}, h("b", { class: "n" }, p.name), note, h("div", { class: "s" }, total, plus)));
    cards.set(p.id, { el, note, total, plus });
    return el;
  });
  const key = solo ? h("div", { class: "sp-key" }, [["Bullseye", 5], ["Touching", 3], ["Two away", 1]].map(([t, n]) => h("div", {}, h("span", {}, t), h("b", {}, n))), h("small", {}, "Keep your chip: ×2")) : null;
  const el = scaled(h("div", { class: "sp-stage" }, head, clue, right, ...col(sides[0], 72), ...col(sides[1], 1332), key, b.el, extra, next), [1480, 752, 446]);

  return {
    el, b, clue, clue2, bar, extra, next,
    /** Who is talking: a chip, a small line and what they are doing. */
    says(p, eye, name, text) {
      const words = h("div", {}, h("div", { class: "sp-eye" }, eye), h("b", {}, name), h("span", {}, text));
      head.replaceChildren(typeof p === "string" ? h("span", { class: "c cast", html: castSvg(p) }) : chipEl(p, "c"), words);
    },
    setClue(text) { clue.classList.toggle("on", !!text); if (text) { clue.classList.remove("go"); void clue.offsetWidth; clue.classList.add("go"); fitWords(clue, text, 50, 13, 56); } },
    setClue2(text) { clue2.textContent = text; if (text) fit(clue2, 22, 14); },
    /** state: "" | "off" (still thinking) | "giver" | "up" (scored) */
    card(p, text, state = "") {
      const c = cards.get(p.id); if (!c) return;
      c.note.textContent = text; c.el.className = "sp-card " + state;
    },
    points(p, n) { const c = cards.get(p.id); if (!c) return; c.total.textContent = p.score; c.plus.textContent = n ? "+" + n : ""; },
    /** The lids slam on from the answer outwards, the 5 x 5 round it stays open and the right tin erupts. */
    reveal(target) {
      const [r, c] = target, x = (c + .5) * CELL, y = (r + .5) * CELL;
      head.replaceChildren(h("span", { class: "sp-swatch", style: { background: css(r, c) } }), h("div", {}, h("div", { class: "sp-eye" }, "THE COLOUR WAS"), h("b", { class: "sq" }, label(r, c))));
      const r0 = Math.max(0, r - 2), r1 = Math.min(ROWS - 1, r + 2), c0 = Math.max(0, c - 2), c1 = Math.min(COLS - 1, c + 2);
      Object.assign(open.style, { left: c0 * CELL + "px", top: r0 * CELL + "px", width: (c1 - c0 + 1) * CELL + "px", height: (r1 - r0 + 1) * CELL + "px", backgroundPosition: `${-(c0 * CELL + 40)}px ${-(r0 * CELL + 40)}px` });
      lids.style.setProperty("--at", `${x + 40}px ${y + 40}px`);
      b.frame(target);
      splash.style.left = x + "px"; splash.style.top = y + "px";
      erupt(splash, target);
    },
  };
}

/** Loaded while the lobby is up, so the first reveal has its pictures. */
export function loadStage() { pic("tins"); pic("lids"); pic("swipe-white"); return loadPaint([...frames("splat3"), ...frames("crown")]); }

/** The splash over the right tin: a splat that stays and a crown of paint that leaps up and falls back. */
async function erupt(cv, [r, c]) {
  if (!(await loadPaint([...frames("splat3"), ...frames("crown")]))) return;
  const x = cv.getContext("2d"), colour = css(r, c);
  const splats = frames("splat3").map((n) => paint(n, colour)), crowns = frames("crown").map((n) => paint(n, colour));
  const calm = reduced(), t0 = performance.now();
  const step = () => {
    if (!cv.isConnected) return;
    const t = calm ? 2 : (performance.now() - t0) / 1000;
    x.clearRect(0, 0, 420, 420);
    x.globalAlpha = 1; x.drawImage(splats[Math.min(5, Math.floor(t * 26))], 120, 120, 180, 180);
    if (t < 1) {
      const i = Math.min(5, t < .32 ? Math.floor(t * 19) : Math.max(0, 5 - Math.floor((t - .6) * 14)));
      x.globalAlpha = t > .85 ? Math.max(0, 1 - (t - .85) / .15) : 1;
      x.drawImage(crowns[i], 10, 10, 400, 400);
      requestAnimationFrame(step);
    }
  };
  step();
}
