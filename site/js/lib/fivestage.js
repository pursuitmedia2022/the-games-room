// Five Dice on the TV: cherry casino dice rolling across purple felt beside a paper score pad, where what they could score is pencilled in.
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

const RING = '<svg viewBox="0 0 76 54" aria-hidden="true"><path d="M58 7 C32 -1 6 8 5 27 C4 47 34 52 54 46 C74 40 76 16 52 7" pathLength="1"/></svg>';

/** players: everyone with a column on the pad. bonus(card): what the top half has so far. total(card): the whole card. */
export function fiveStage(body, cats, players, { bonus, total }) {
  const who = h("div", { class: "fv-who" }), dice = diceRow(), under = h("div", { class: "fv-under" }), flash = h("i", { class: "fv-flash" });
  const cols = () => players.map(() => h("span", { class: "fv-n" }));
  const row = (cls, label, tag = "div") => { const cells = cols(), el = h(tag, { class: "fv-row " + cls, ...(tag === "button" ? { type: "button" } : {}) }, h("span", { class: "fv-cat" }, label), cells); return { el, cells }; };
  const rows = cats.map((c) => row("fv-cell", c.name, "button")), extra = row("fv-bonus", "Bonus for 63"), sums = row("fv-sum", "Total");
  const heads = players.map((p) => h("span", { class: "fv-head" }, chipEl(p, "fv-chip")));
  const pad = h("div", { class: "fv-pad" + (players.length === 1 ? " one" : players.length > 4 ? " many" : ""), style: { "--n": players.length } },
    h("div", { class: "fv-row fv-title" }, h("span", { class: "fv-cat" }, "Five Dice"), heads),
    rows.slice(0, 6).map((r) => r.el), extra.el, rows.slice(6).map((r) => r.el), sums.el);
  const { stage, off } = dkStage(body, "fv-stage", h("i", { class: "fv-glow" }), flash, who, under, pad, dice.el);
  /** Writes in one square of the pad. Only a change is written, so numbers already there don't get drawn again. */
  const write = (cell, text, cls = "", ring = false, wait = 0) => {
    const key = `${text}|${cls}|${ring}`;
    if (cell.dataset.key === key) return;
    cell.dataset.key = key; cell.className = "fv-n " + cls; cell.style.setProperty("--d", `${wait}ms`);
    cell.replaceChildren(h("span", {}, String(text)));
    if (ring) { const r = h("i", { class: "fv-ring" }); r.innerHTML = RING; cell.append(r); }
  };
  return {
    off, dice, live: () => stage.isConnected,
    say(p, title, sub) { who.replaceChildren(chipEl(p, "fv-chip"), h("div", {}, h("b", { class: title.length > 21 ? "long" : "" }, title), h("span", {}, sub))); },
    /** The pad: what's scored is in ink; what `now` (the dice) could score is pencilled in for `cur`, the best one circled. */
    board(cur, now, { pick = null, just = null, zeros = false } = {}) {
      const open = cats.filter((c) => cur.card[c.id] == null), best = now ? Math.max(0, ...open.map((c) => c.score(now))) : 0;
      // the best box; when several tie, Chance is the last resort
      const ties = best ? open.filter((c) => c.score(now) === best) : [], crown = ties.filter((c) => c.id !== "ch").pop() || ties[0];
      let n = 0;
      cats.forEach((c, i) => {
        const { el, cells } = rows[i], free = cur.card[c.id] == null, can = !!pick && free, could = free && now ? c.score(now) : 0;
        players.forEach((p, k) => {
          const have = p.card[c.id];
          if (have != null) write(cells[k], have, p === cur && just === c.id ? "just" : "ink", p === cur && just === c.id);
          else if (p === cur && (could || (zeros && now))) write(cells[k], could, "pencil", c === crown, 100 + n++ * 110);
          else write(cells[k], "");
        });
        el.classList.toggle("open", can); el.classList.toggle("best", can && c === crown);
        el.disabled = !can; el.onclick = can ? () => pick(c.id) : null;
        el.setAttribute("aria-label", can ? `${c.name}, ${could} points` : c.name);
      });
      players.forEach((p, k) => {
        const b = bonus(p.card);
        write(extra.cells[k], b >= 63 ? 35 : b ? `${b}/63` : "", b >= 63 ? "ink" : "small");
        write(sums.cells[k], total(p.card), "ink");
        heads[k].classList.toggle("turn", p === cur && players.length > 1);
      });
    },
    /** The button under the dice (solo), or the points just won. */
    button(label, small, onclick) { const b = h("button", { type: "button", class: "btn fv-roll", onclick }, label, small ? h("small", {}, small) : null); under.replaceChildren(b); return b; },
    points(n) { under.replaceChildren(h("div", { class: "fv-pts" }, `+${n}`)); },
    clear() { under.replaceChildren(); stage.classList.remove("five"); },
    /** Five of a kind: the felt flashes and sparks fly. */
    party() {
      stage.classList.remove("five"); void stage.offsetWidth; stage.classList.add("five");
      const sp = h("div", { class: "fv-sparks" }, Array.from({ length: 60 }, (_, k) => { const a = k * 2.4, v = 220 + (k * 97) % 380; return h("i", { style: { "--dx": Math.round(Math.cos(a) * v), "--dy": Math.round(Math.sin(a) * v * 0.7), "--s": 5 + (k % 5) * 2, background: ["#ffd86b", "#fff3c0", "#ff5a6e", "#d9b3ff"][k % 4] } }); }));
      stage.append(sp); setTimeout(() => sp.remove(), 2600);
    },
  };
}
