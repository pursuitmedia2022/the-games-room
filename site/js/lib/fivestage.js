// Five Dice on the TV: cherry casino dice rolling across the felt over a score board that lights up with what they could score.
import { h } from "./util.js";
import { dkStage } from "./dkstage.js";
import { chipEl } from "./players.js";
import { diceRow } from "./rolldice.js";

const MANY = ["", "ones", "twos", "threes", "fours", "fives", "sixes"], NUM = ["", "", "Two", "Three", "Four", "Five"];
/** What the dice show, in words. */
export function handName(dice) {
  const c = [0, 0, 0, 0, 0, 0, 0]; dice.forEach((n) => c[n]++);
  const best = Math.max(...c), at = c.lastIndexOf(best), pairs = c.filter((n) => n === 2).length;
  const has = (...n) => n.every((x) => c[x]);
  if (best === 5) return `Five ${MANY[at]}`;
  if (has(2, 3, 4, 5) && (c[1] || c[6])) return "Large straight";
  if (best === 4) return `Four ${MANY[at]}`;
  if (best === 3) return pairs ? "Full house" : `Three ${MANY[at]}`;
  if (has(1, 2, 3, 4) || has(2, 3, 4, 5) || has(3, 4, 5, 6)) return "Small straight";
  if (pairs === 2) return "Two pairs";
  return best === 2 ? `Two ${MANY[at]}` : "Nothing yet";
}

export function fiveStage(body, cats) {
  const who = h("div", { class: "fv-who" }), dice = diceRow(), top = h("div", { class: "fv-top" }), flash = h("i", { class: "fv-flash" });
  const cells = cats.map((c, i) => h("button", { type: "button", class: "fv-cell", style: { "--d": `${(i < 6 ? i : i - 6) * 50 + (i < 6 ? 0 : 80)}ms`, "--w": `${(i < 6 ? i : i - 6) * 110 + (i < 6 ? 0 : 55)}ms` } }, h("span", {}, c.name), h("b", {})));
  const board = h("div", { class: "fv-board" }, h("div", {}, cells.slice(0, 6)), h("div", {}, cells.slice(6)));
  const { stage, off } = dkStage(body, "fv-stage", h("i", { class: "fv-glow" }), flash, who, top, board, dice.el);
  let last = "";
  return {
    off, dice, live: () => stage.isConnected,
    say(p, title, sub) { who.replaceChildren(chipEl(p, "fv-chip"), h("div", {}, h("b", {}, title), h("span", {}, sub))); },
    /** The score board: what's scored is white; what the dice could score is lit gold, the best one brightest. */
    board(card, now, { pick = null, just = null } = {}) {
      const open = cats.filter((c) => card[c.id] == null), best = now ? Math.max(0, ...open.map((c) => c.score(now))) : 0;
      const key = now ? now.join("") : ""; stage.classList.toggle("again", key === last); last = key; // don't pop the same numbers in twice
      // the best box; when several tie, Chance is the last resort
      const ties = now && best ? open.filter((c) => c.score(now) === best) : [], crown = ties.filter((c) => c.id !== "ch").pop() || ties[0];
      cats.forEach((c, i) => {
        const el = cells[i], have = card[c.id] != null, v = have ? card[c.id] : now ? c.score(now) : null;
        const lit = !have && !!v, top1 = lit && c === crown;
        el.className = "fv-cell" + (have ? " have" : "") + (lit ? " lit" : "") + (top1 ? " best" : "") + (just === c.id ? " just" : "") + (pick && !have ? " open" : "");
        el.lastChild.textContent = v == null || (!have && !v && !pick) ? "" : v;
        el.disabled = !(pick && !have); el.onclick = pick && !have ? () => pick(c.id) : null;
      });
    },
    /** The button at the top right (solo), or the points just won. */
    button(label, small, onclick) { const b = h("button", { type: "button", class: "btn fv-roll", onclick }, label, small ? h("small", {}, small) : null); top.replaceChildren(b); return b; },
    points(n) { top.replaceChildren(h("div", { class: "fv-pts" }, `+${n}`)); },
    clear() { top.replaceChildren(); stage.classList.remove("five"); },
    /** Five of a kind: the board ripples, sparks fly. */
    party() {
      stage.classList.remove("five"); void stage.offsetWidth; stage.classList.add("five");
      const sp = h("div", { class: "fv-sparks" }, Array.from({ length: 60 }, (_, k) => { const a = k * 2.4, v = 260 + (k * 97) % 420; return h("i", { style: { "--dx": Math.round(Math.cos(a) * v * 1.25), "--dy": Math.round(Math.sin(a) * v * 0.6), "--s": 5 + (k % 5) * 2, background: ["#ffd86b", "#fff3c0", "#ff5a6e", "#d9b3ff"][k % 4] } }); }));
      stage.append(sp); setTimeout(() => sp.remove(), 2600);
    },
  };
}
