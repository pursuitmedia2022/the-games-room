// Ride the Bus: four cards, four guesses. Red or black? Higher or lower? Inside or outside? Which suit?
// Everyone guesses on the same cards. Right answers score 10, 20, 30, 40; wrong ones sip 1, 2, 3, 4.
// Party: after four rounds, the lowest scorer rides the bus: four right in a row to get off (three tries).
import { h, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto, scoreHud } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait, timerBar, roundLine } from "../../lib/party.js";
import { choose, wait } from "../../lib/tablegame.js";
import { shoe, cardEl, RED, SUIT_NAME } from "../../lib/cards.js";
import { drinkLobby, sipLine, SAFE } from "../../lib/drinks.js";
import { badge } from "../../lib/players.js";

const ROUNDS = 4;
const v = (c) => (c.r === 1 ? 14 : c.r);
const STAGES = [
  { q: "Red or black?", buttons: [{ id: "red", label: "Red", style: "red" }, { id: "black", label: "Black", style: "black" }], ok: (a, c) => (RED(c[0].s) ? "red" : "black") === a },
  { q: "Higher or lower?", buttons: [{ id: "hi", label: "Higher" }, { id: "lo", label: "Lower" }], ok: (a, c) => (a === "hi" ? v(c[1]) > v(c[0]) : v(c[1]) < v(c[0])) },
  { q: "Inside or outside?", buttons: [{ id: "in", label: "Inside" }, { id: "out", label: "Outside" }], ok: (a, c) => { const lo = Math.min(v(c[0]), v(c[1])), hi = Math.max(v(c[0]), v(c[1])); const x = v(c[2]); return a === "in" ? x > lo && x < hi : x < lo || x > hi; } },
  { q: "Which suit?", buttons: ["♠", "♥", "♦", "♣"].map((s) => ({ id: s, label: `${s} ${SUIT_NAME[s]}`, style: RED(s) ? "red" : "black" })), ok: (a, c) => c[3].s === a },
];

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const opts = drinkLobby();
  await intro(ui.body, game, { extra: opts,
    rules: ["Four cards, four guesses: red or black, higher or lower, inside or outside, then the suit.", "Right guesses score 10, 20, 30 and 40. Wrong ones sip 1, 2, 3 and 4.", "With phones, the lowest scorer rides the bus at the end."] });
  if (!life.alive) return;
  const players = gamePlayers();
  const party = isParty(players);
  const cards = shoe(1, 8);
  const ms = party ? 20_000 : 0;

  async function stageRound(who, title, { scoring = true } = {}) {
    const dealt = [];
    const row = h("div", { class: "bus-cards" }, [0, 1, 2, 3].map(() => cardEl(null, { down: true, size: "lg" })));
    const acts = h("div", { class: "tg-actbar" });
    ui.body.replaceChildren(h("div", { class: "panel tg-table tg-center" }, h("div", { class: "tg-lbl" }, title), row, acts));
    let allRight = true;
    for (let s = 0; s < 4 && life.alive; s++) {
      const st = STAGES[s];
      dealt.push(cards.draw());
      acts.replaceChildren();
      const bar = ms ? timerBar() : null; if (bar) acts.append(bar.el);
      acts.append(h("p", { class: "tg-big" }, st.q));
      const res = await choose(who, acts, { q: st.q, ms, bar, buttons: st.buttons, phone: () => ({ look: "bus", step: s, cards: dealt.slice(0, s) }) });
      if (!life.alive) return false;
      row.children[s].replaceWith(cardEl(dealt[s], { size: "lg", deal: true }));
      await wait(500);
      const line = new Map();
      const wrong = [];
      for (const p of who) {
        const ok = !!res.get(p.id) && st.ok(res.get(p.id), dealt);
        if (ok && scoring) p.score += 10 * (s + 1);
        if (!ok) { wrong.push(p); allRight = false; }
        line.set(p.id, { ok, pts: ok && scoring ? 10 * (s + 1) : 0 });
      }
      acts.replaceChildren();
      if (party) acts.append(roundLine(who, line));
      else acts.append(h("div", { class: "feedback tg-verdict " + (wrong.length ? "bad" : "good") }, wrong.length ? "Wrong!" : `Right! +${10 * (s + 1)}`));
      acts.append(sipLine(wrong, s + 1, ""));
      scoreHud(ui, players);
      phoneWait("Watch the TV…");
      await nextOrAuto(acts, players, "Next card", 4000);
      if (!scoring && wrong.length) return false;
    }
    return allRight;
  }

  let r = 0;
  for (; r < ROUNDS && life.alive; r++) {
    ui.hud("Round", `${r + 1} of ${ROUNDS}`);
    await stageRound(players, `Round ${r + 1} of ${ROUNDS}`);
  }
  if (!life.alive) return;
  if (party && players.length > 1) {
    const low = players.slice().sort((a, b) => a.score - b.score)[0];
    ui.body.replaceChildren(h("div", { class: "panel tg-center" }, h("p", { class: "tg-big" }, "All aboard!"), badge(low),
      h("p", { class: "tg-sub" }, `${low.name} rides the bus. Four right in a row to get off. Three tries.`)));
    await wait(3500);
    for (let k = 0; k < 3 && life.alive; k++) {
      if (await stageRound([low], `The bus · try ${k + 1} of 3`, { scoring: false })) {
        ui.body.replaceChildren(h("div", { class: "panel tg-center" }, h("div", { class: "feedback tg-verdict good" }, `${low.name} gets off the bus!`)));
        await wait(2500);
        break;
      }
    }
  }
  if (!life.alive) return;
  finish(ui.body, game, players, { lines: ["Right guesses score 10, 20, 30 and 40.", SAFE], onAgain: () => play(root, game) });
}
