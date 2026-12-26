// Ride the Bus: four cards, four guesses. Red or black? Higher or lower? Inside or outside? Which suit?
// Everyone guesses on the same cards. Right answers score 10, 20, 30, 40; wrong ones sip 1, 2, 3, 4.
// Party: after four rounds, the lowest scorer rides the bus: four right in a row to get off (three tries).
import { h, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto, scoreHud } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait, timerBar, roundLine } from "../../lib/party.js";
import { choose, wait } from "../../lib/tablegame.js";
import { shoe, RED, SUIT_NAME, RANK_NAME } from "../../lib/cards.js";
import { drinkLobby, SAFE } from "../../lib/drinks.js";
import { chipEl } from "../../lib/players.js";
import { lookFelt } from "../../lib/looks.js";
import { dkStage, fitU, flipCard } from "../../lib/dkstage.js";
import { play as sound } from "../../lib/fx.js";

const ROUNDS = 4;
const v = (c) => (c.r === 1 ? 14 : c.r);
const STAGES = [
  { q: "Red or black?", buttons: [{ id: "red", label: "Red", style: "red" }, { id: "black", label: "Black", style: "black" }], ok: (a, c) => (RED(c[0].s) ? "red" : "black") === a },
  { q: "Higher or lower?", buttons: [{ id: "hi", label: "Higher" }, { id: "lo", label: "Lower" }], ok: (a, c) => (a === "hi" ? v(c[1]) > v(c[0]) : v(c[1]) < v(c[0])) },
  { q: "Inside or outside?", buttons: [{ id: "in", label: "Inside" }, { id: "out", label: "Outside" }], ok: (a, c) => { const lo = Math.min(v(c[0]), v(c[1])), hi = Math.max(v(c[0]), v(c[1])); const x = v(c[2]); return a === "in" ? x > lo && x < hi : x < lo || x > hi; } },
  { q: "Which suit?", buttons: ["♠", "♥", "♦", "♣"].map((s) => ({ id: s, label: `${s} ${SUIT_NAME[s]}`, style: RED(s) ? "red" : "black" })), ok: (a, c) => c[3].s === a },
];

const NAMES = ["Red or black", "Higher or lower", "Inside or outside", "Pick the suit"];
const rank = (c) => RANK_NAME[c.r] || String(c.r);
const aCard = (c) => `${/^(Ace|8)$/.test(rank(c)) ? "an" : "a"} ${rank(c)}`;
/** The question for step s, with the cards already on the tickets. */
const ask = (s, c) => {
  if (s === 1) return `Higher or lower than ${aCard(c[0])}?`;
  if (s === 2) { const [lo, hi] = [c[0], c[1]].sort((a, b) => v(a) - v(b)); return v(lo) === v(hi) ? "Inside or outside a pair?" : `Inside or outside ${rank(lo)} and ${rank(hi)}?`; }
  return STAGES[s].q;
};
/** What the turned card did. */
const told = (s, c) => {
  const x = c[s];
  if (s === 0) return `${RED(x.s) ? "Red" : "Black"}! It's ${aCard(x)}`;
  if (s === 1) return v(x) === v(c[0]) ? `Neither! Another ${rank(x)}` : `${v(x) > v(c[0]) ? "Higher" : "Lower"}! It's ${aCard(x)}`;
  if (s === 2) { const lo = Math.min(v(c[0]), v(c[1])), hi = Math.max(v(c[0]), v(c[1])); return v(x) === lo || v(x) === hi ? `Neither! Another ${rank(x)}` : `${v(x) > lo && v(x) < hi ? "Inside" : "Outside"}! It's ${aCard(x)}`; }
  return `${SUIT_NAME[x.s]}!`;
};

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  lookFelt("bus");
  const opts = drinkLobby();
  await intro(ui.body, game, { extra: opts,
    rules: ["Four cards, four guesses: red or black, higher or lower, inside or outside, then the suit.", "Right guesses score 10, 20, 30 and 40. Wrong ones sip 1, 2, 3 and 4.", "With phones, the lowest scorer rides the bus at the end."] });
  if (!life.alive) return;
  const players = gamePlayers();
  const party = isParty(players);
  const cards = shoe(1, 8);
  const ms = party ? 20_000 : 0;

  const crew = (list, text, cls = "") => (list.length ? h("div", { class: "bt-crew " + cls }, list.map((p) => chipEl(p, "dk-chip")), h("b", {}, text)) : null);

  async function stageRound(who, title, { scoring = true } = {}) {
    const dealt = [];
    const q = h("p", { class: "bt-q" });
    const flips = [0, 1, 2, 3].map(() => flipCard());
    sound("riffle");
    const tickets = flips.map((f, i) => h("div", { class: "bt-ticket t" + i }, h("div", { class: "bt-paper" }, h("div", { class: "bt-head" }, NAMES[i]), f,
      h("div", { class: "bt-pts" }, h("b", {}, scoring ? String(10 * (i + 1)) : String(i + 1)), scoring ? "points" : `of 4 to get off`)), h("i", { class: "bt-hole" })));
    const acts = h("div", { class: "bt-foot" });
    const { off } = dkStage(ui.body, "bt-stage", title ? h("div", { class: "bt-over" }, title) : null, q, h("div", { class: "bt-row" }, tickets), acts);
    let allRight = true;
    for (let s = 0; s < 4 && life.alive; s++) {
      const st = STAGES[s];
      q.textContent = ask(s, dealt); fitU(q, 88, 40);
      dealt.push(cards.draw());
      tickets.forEach((t, i) => { t.classList.toggle("now", i === s); t.classList.toggle("later", i > s); });
      acts.replaceChildren(); off.replaceChildren();
      const bar = ms ? timerBar() : null; if (bar) off.append(bar.el);
      if (party) {
        const waiting = h("div", { class: "bt-crew" }, who.map((p) => { const c = chipEl(p, "dk-chip"); c.dataset.pid = p.id; return c; }), h("b", {}, `Wrong guess, ${s ? s + 1 + " sips" : "1 sip"}`));
        acts.append(waiting);
      }
      const res = await choose(who, party ? off : acts, { q: st.q, ms, bar, buttons: st.buttons, phone: () => ({ look: "bus", step: s, cards: dealt.slice(0, s) }), onIn: (p) => acts.querySelector(`[data-pid="${CSS.escape(String(p.id))}"]`)?.classList.add("in") });
      if (!life.alive) return false;
      flips[s].open(dealt[s]); sound("click");
      await wait(650);
      q.textContent = told(s, dealt); fitU(q, 88, 40);
      tickets[s].classList.add("done"); tickets[s].classList.remove("now");
      const line = new Map();
      const right = [], wrong = [];
      for (const p of who) {
        const ok = !!res.get(p.id) && st.ok(res.get(p.id), dealt);
        if (ok && scoring) p.score += 10 * (s + 1);
        (ok ? right : wrong).push(p);
        if (!ok) allRight = false;
        line.set(p.id, { ok, pts: ok && scoring ? 10 * (s + 1) : 0 });
      }
      const sip = `Take ${s ? s + 1 + " sips" : "a sip"}`;
      acts.replaceChildren();
      if (party) { off.append(roundLine(who, line)); acts.append(...[crew(right, scoring ? `+${10 * (s + 1)}` : "Still on", "good"), crew(wrong, sip, "bad")].filter(Boolean)); }
      else { off.append(h("div", { class: "feedback " + (wrong.length ? "bad" : "good") }, wrong.length ? "Wrong!" : "Right!")); acts.append(h("div", { class: "bt-crew " + (wrong.length ? "bad" : "good") }, h("b", {}, wrong.length ? `Wrong! ${sip}` : `Right! +${10 * (s + 1)}`))); }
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
    await stageRound(players, null);
  }
  if (!life.alive) return;
  if (party && players.length > 1) {
    const low = players.slice().sort((a, b) => a.score - b.score)[0];
    const solo = (title, text) => dkStage(ui.body, "bt-stage bt-solo", h("div", { class: "bt-one" }, chipEl(low, "dk-chip"), h("p", { class: "bt-q" }, title), h("p", {}, text)));
    solo("All aboard!", `${low.name} rides the bus. Four right in a row to get off. Three tries.`);
    await wait(3500);
    for (let k = 0; k < 3 && life.alive; k++) {
      if (await stageRound([low], `${low.name} rides the bus · Try ${k + 1} of 3`, { scoring: false })) {
        solo("Off the bus!", `${low.name} got four in a row.`).off.append(h("div", { class: "feedback good" }, "Off the bus!"));
        await wait(2500);
        break;
      }
    }
  }
  if (!life.alive) return;
  finish(ui.body, game, players, { lines: ["Right guesses score 10, 20, 30 and 40.", SAFE], onAgain: () => play(root, game) });
}
