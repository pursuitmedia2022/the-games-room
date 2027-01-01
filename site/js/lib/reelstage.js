// Final Reel's board (Kevin 2026-12-30: 1930s New York art deco, "The Grand Clock"): a round wheel of 42 spaces with the six
// jewels round the middle, the die in the centre, and a jewel that fills the middle when a question is for a jewel. The TV
// (games/final-reel.js) and the phones (phone/reel.js) both use it. Pictures: made by bake.cjs in the project files, concepts/final-reel/new-york/clock-round-9/src/. Look: css/reel-ny.css.
import { CATS } from "../data/reel.js";
import { playRoll, warmRolls } from "./reelrolls.js";
import { SPACES, STEP, arc, NY, answerJewel } from "./reelboard.js";

const S = 880, C = S / 2, RM = 379, JR = 252; // the board picture is 880 across: middle of the spaces, middle of the jewels
const pc = (v) => (v / S * 100).toFixed(3) + "%";
const at = (r, deg) => { const a = deg * Math.PI / 180; return [C + r * Math.sin(a), C - r * Math.cos(a)]; };
const spotOf = (k) => at(JR, k * 60 + 30);
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
const face = (v) => `<rect x="4" y="4" width="92" height="92" rx="17" fill="#fff8e6"/>` + (PIPS[v] || PIPS[5]).map(([x, y]) => `<circle cx="${50 + x * 25}" cy="${50 + y * 25}" r="8.4" fill="#12332b"/>`).join("");
const star = (x, y, r, i) => `<path class="ny-spark" style="--i:${i}" transform="translate(${x} ${y}) scale(${r})" d="M0 -1Q.12 -.12 1 0Q.12 .12 0 1Q-.12 .12 -1 0Q-.12 -.12 0 -1Z"/>`;

/** The whole board. toks = the html inside each player's chip. */
export const stageHtml = (toks, die = 5) => `<div class="ny-wheel"><img class="ny-pic" src="${NY}board.webp?v=3" alt="" draggable="false">` +
  `<svg class="ny-sps" viewBox="0 0 ${S} ${S}" aria-hidden="true"><path class="ny-now"/>${SPACES.map((s, i) => `<path id="fr-sp-${i}" class="sp" data-a="go-sp" data-i="${i}" d="${arc(C, C, 416, 339, (i - .5) * STEP + .35, (i + .5) * STEP - .35)}"/>`).join("")}</svg>` +
  CATS.map((c, k) => { const [x, y] = spotOf(k); return `<div class="ny-spot" data-c="${c.id}" style="left:${pc(x)};top:${pc(y)}"><img src="${NY}empty${k}.webp?v=2" alt="" draggable="false"><img class="j" src="${NY}won${k}.webp?v=2" alt="" draggable="false"></div>`; }).join("") +
  `<div class="ny-die fr-dicebox"><svg class="fr-die" viewBox="0 0 100 100" data-v="${die}">${face(die)}</svg></div>` +
  `<div class="ny-big" aria-hidden="true"><i class="ny-dark"></i><i class="ny-halo"></i><img alt="" draggable="false"><svg viewBox="0 0 600 600">${[[135, 150, 60], [480, 195, 42], [440, 475, 50], [110, 395, 34], [330, 85, 32]].map((p, i) => star(...p, i)).join("")}</svg></div>` +
  `<div class="fr-btoks" id="fr-btoks">${toks.map((t, i) => `<div class="ny-tok" id="fr-bt-${i}"><div class="ny-chip">${t}</div></div>`).join("")}</div></div>`;

/** One of the four answers. */
export const answerHtml = (i, text) => `<span class="k" aria-label="${"ABCD"[i]}">${answerJewel(i)}</span><span class="t">${text}</span><span class="r" aria-hidden="true"></span>`;
/** A gold pill: a picture and a word. */
export const pillHtml = (pic, text) => `<span class="p" aria-hidden="true">${pic}</span><span class="l">${text}</span>`;
export const TICK = '<svg viewBox="0 0 24 24"><path d="M5.5 12.5l4.3 4.4L18.7 7.6"/></svg>', CROSS = '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>';
/** The sunburst arch a player's chip stands in. */
export const archHtml = (chip) => `<span class="ny-fan"></span><span class="ny-face">${chip}</span>`;

/** Fetch everything the board needs, so nothing pops in later. */
export function loadStage() {
  warmRolls();
  for (const f of ['40px Voltaire', '600 40px "Josefin NY"', '700 40px "Josefin NY"']) document.fonts?.load(f).catch(() => {});
  for (const n of ["bg", "board.webp?v=3", "die", "a0", "a1", "a2", "a3", "btroll", ...CATS.flatMap((c, k) => [`empty${k}.webp?v=2`, `won${k}.webp?v=2`, "mini" + k, "big" + k, "tile" + k, "bj" + k, "bt" + k])]) new Image().src = NY + (n.includes(".") ? n : n + ".webp");
}

/** Take charge of a board on the page: root holds the html from stageHtml(). */
export function stageBoard(root) {
  const sq = root.querySelector(".ny-wheel"), box = sq.querySelector(".fr-dicebox"), die = sq.querySelector(".fr-die"), giant = sq.querySelector(".ny-big"), pic = giant.querySelector("img");
  let run = 0, shown = -1; const last = [];
  const show = (v) => { die.dataset.v = v; die.innerHTML = face(v); };
  const slot = (k) => { const [x, y] = spotOf(k); return `translate(${pc(x - C)}, ${pc(y - C)}) scale(.199)`; };
  return {
    sq, box,
    /** Show a face without rolling. */
    face(v) { if (+die.dataset.v !== v) { run++; show(v); } },
    /** Throw it: it spins up towards you and settles on v about 1.5 seconds later, while the middle does pattern number n. */
    throw(v, n = 0) {
      playRoll(sq, n);
      const me = ++run; let was = 0;
      die.animate([{ transform: "none" }, { transform: "scale(1.9) rotate(420deg)", offset: .5 }, { transform: "scale(.94) rotate(715deg)", offset: .9 }, { transform: "scale(1) rotate(720deg)" }], { duration: 1500, easing: "cubic-bezier(.2,.6,.35,1)" });
      const t0 = performance.now(), t = setInterval(() => {
        const f = (performance.now() - t0) / 1500;
        if (me !== run || !die.isConnected || f >= .78) { clearInterval(t); if (me === run) show(v); return; }
        show(was = (was + Math.floor(Math.random() * 5)) % 6 + 1); // never the same face twice running
      }, 95);
    },
    /** Stand the chips on their spaces, side by side when they share one. list = [{ el, pos }]; hop: the chip that moved jumps there. */
    place(list, turn, hop = false) {
      const on = {}; list.forEach((p, i) => (on[p.pos] ||= []).push(i));
      list.forEach((p, i) => {
        if (!p.el) return;
        const g = on[p.pos], n = g.length, me = i === turn, order = g.includes(turn) ? [turn, ...g.filter((j) => j !== turn)] : g;
        const a = order.indexOf(i) / n * Math.PI * 2, far = n > 1 ? 16 + n * 3 : 0, [x0, y0] = at(RM, p.pos * STEP);
        const x = x0 + Math.sin(a) * far, y = y0 + Math.cos(a) * far, d = me ? 74 : n > 2 ? 42 : n > 1 ? 48 : 56;
        p.el.classList.toggle("me", me);
        p.el.style.left = pc(x); p.el.style.top = pc(y); p.el.style.width = pc(d); p.el.style.zIndex = me ? 9 : 1 + order.indexOf(i);
        const was = last[i]; last[i] = [x, y, p.pos];
        if (me) sq.querySelector(".ny-now").setAttribute("d", arc(C, C, 416, 339, (p.pos - .5) * STEP, (p.pos + .5) * STEP));
        if (hop && was && was[2] !== p.pos) {
          const k = sq.clientWidth / S, dx = (was[0] - x) * k, dy = (was[1] - y) * k;
          p.el.animate([{ transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px)` }, { transform: "translate(-50%, -50%)" }], { duration: 225, easing: "linear" });
          p.el.firstElementChild.animate([{ transform: "none" }, { transform: "translateY(-42%) scale(1.12)", easing: "ease-in" }, { transform: "none" }], { duration: 225, easing: "ease-out" });
        }
      });
    },
    /** Fill the middle with the jewels won. won(id) says which. */
    fill(won) { sq.querySelectorAll(".ny-spot").forEach((s) => s.classList.toggle("won", !!won(s.dataset.c))); },
    light(...is) { sq.querySelectorAll(".sp.hl").forEach((s) => s.classList.remove("hl")); is.forEach((i) => sq.querySelector(`.sp[data-i="${i}"]`)?.classList.add("hl")); },
    /** The jewel of subject k grows out of its spot and fills the middle. */
    jewel(k) {
      if (shown === k) return;
      shown = k; pic.src = `${NY}big${k}.webp`; giant.style.setProperty("--c", CATS[k].color); giant.className = "ny-big on";
      pic.animate([{ transform: slot(k), opacity: .4 }, { opacity: 1, offset: .3 }, { transform: "scale(1.04)", offset: .8 }, { transform: "none" }], { duration: 800, easing: "cubic-bezier(.3,.1,.25,1)" });
    },
    /** Put the big jewel away: won, it drops into its spot; lost, it fades out. then() runs when it is gone. */
    drop(won, then) {
      if (shown < 0) { then?.(); return; }
      const k = shown; shown = -1; giant.classList.remove("won", "on"); giant.classList.add("off");
      const a = pic.animate(won ? [{ transform: "none" }, { transform: slot(k) }] : [{ transform: "none", opacity: 1 }, { transform: "scale(.7)", opacity: 0 }], { duration: won ? 750 : 380, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" });
      a.finished.catch(() => {}).then(() => { a.cancel(); if (shown < 0) giant.className = "ny-big"; then?.(); });
    },
  };
}
