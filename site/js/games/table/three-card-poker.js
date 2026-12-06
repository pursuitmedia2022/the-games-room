// Three Card Poker: ante up, look at your three cards, then Play (match your ante) or Fold.
// The dealer needs Queen high to qualify. Straight or better earns an ante bonus. Play chips only.
import { h, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait, timerBar } from "../../lib/party.js";
import { shoe, cardEl } from "../../lib/cards.js";
import { choose, wait } from "../../lib/tablegame.js";
import { sitDown, inPlay, placeBets, casinoHud, seat, settle, casinoLines, ROUNDS, FREE } from "../../lib/casino.js";

const NAMES = ["High card", "Pair", "Flush", "Straight", "Three of a kind", "Straight flush"];
/** Rank a three-card hand: [category, ...tiebreak values], bigger is better. */
export function rank3(hand) {
  const v = hand.map((c) => (c.r === 1 ? 14 : c.r)).sort((a, b) => b - a);
  const flush = hand.every((c) => c.s === hand[0].s);
  const wheel = v[0] === 14 && v[1] === 3 && v[2] === 2;
  const straight = (v[0] - v[1] === 1 && v[1] - v[2] === 1) || wheel;
  const top = wheel ? 3 : v[0];
  if (straight && flush) return [5, top];
  if (v[0] === v[2]) return [4, v[0]];
  if (straight) return [3, top];
  if (flush) return [2, ...v];
  if (v[0] === v[1] || v[1] === v[2]) { const p = v[1]; const k = v[0] === v[1] ? v[2] : v[0]; return [1, p, k]; }
  return [0, ...v];
}
const cmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; };
const BONUS = { 3: 1, 4: 4, 5: 5 };
const qualifies = (r) => r[0] > 0 || r[1] >= 12;

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: ["Put in your ante. Everyone gets three cards, and so does the dealer, face down.", "Look at your hand, then Play (bet the same again) or Fold (lose the ante).", "Dealer needs Queen high to play. Beat the dealer to win both bets. Straights and better pay a bonus. " + FREE],
  });
  if (!life.alive) return;
  const players = gamePlayers();
  const party = isParty(players);
  sitDown(players);
  const cards = shoe(1, 30);
  const ms = party ? 30_000 : 0;
  let round = 0;
  while (round < ROUNDS && inPlay(players, 20).length && life.alive) {
    round++;
    casinoHud(ui, players, round);
    const table = inPlay(players, 20);
    const dealer = [];
    let showDealer = false;
    table.forEach((p) => { p.hand = []; p.fold = false; p.play = false; p.bet = 0; });
    const panel = h("div", { class: "panel tg-table" });
    const area = h("div"), acts = h("div", { class: "tg-actbar" });
    panel.append(area, acts);
    ui.body.replaceChildren(panel);
    const name = (hand) => NAMES[rank3(hand)[0]];
    const draw = () => area.replaceChildren(
      h("div", { class: "dealer-row" }, h("div", { class: "lbl" }, "Dealer"),
        h("div", { class: "hand" }, dealer.map((c) => cardEl(c, { down: !showDealer, size: "lg" }))),
        showDealer ? h("div", { class: "total" }, name(dealer) + (qualifies(rank3(dealer)) ? "" : " · doesn't qualify")) : null),
      h("div", { class: "seats" + (table.length > 1 ? " many" : "") }, table.map((p) =>
        seat(p, p.hand.length ? h("div", { class: "hand" }, p.hand.map((c) => cardEl(c, { down: party && !showDealer, dim: p.fold, size: table.length > 3 ? "sm" : table.length > 1 ? "" : "lg" }))) : null,
          p.fold ? "Folded" : p.hand.length && (!party || showDealer) ? name(p.hand) + (p.play ? " · Playing" : "") : p.play ? "Playing" : ""))));
    draw();
    const bar = timerBar(); if (ms) acts.append(bar.el);
    // Ante: the play bet matches it, so you need twice the ante in chips.
    await placeBets(table, acts, { ms, q: "Your ante", bets: [10, 25, 50, 100, 250].filter((b) => b * 2 <= Math.max(...table.map((p) => p.score))) });
    table.forEach((p) => { if (p.bet * 2 > p.score) p.bet = Math.floor(p.score / 2 / 5) * 5 || 10; });
    if (!life.alive) return;
    acts.replaceChildren();
    for (let k = 0; k < 3; k++) { for (const p of table) p.hand.push(cards.draw()); dealer.push(cards.draw()); draw(); await wait(300); }
    const b2 = ms ? timerBar() : null;
    acts.replaceChildren(b2 ? b2.el : h("span"));
    const res = await choose(table, acts, { q: "Play or fold?", ms, bar: b2,
      per: (p) => [{ id: "play", label: `Play (${p.bet})` }, { id: "fold", label: "Fold", style: "alt" }],
      phone: (p) => ({ look: "peek", cards: p.hand, text: `${name(p.hand)}. Play bets another ${p.bet}.` }) });
    if (!life.alive) return;
    table.forEach((p) => { p.play = res.get(p.id) !== "fold"; p.fold = !p.play; });
    acts.replaceChildren();
    showDealer = true; draw(); await wait(700);
    const dr = rank3(dealer), dq = qualifies(dr);
    const wins = new Map();
    for (const p of table) {
      if (p.fold) { wins.set(p.id, -p.bet); continue; }
      const pr = rank3(p.hand);
      const bonus = (BONUS[pr[0]] || 0) * p.bet;
      let w;
      if (!dq) w = p.bet; // ante wins, play bet pushes
      else { const c = cmp(pr, dr); w = c > 0 ? p.bet * 2 : c < 0 ? -p.bet * 2 : 0; }
      wins.set(p.id, w + bonus);
    }
    const me = table[0], mw = wins.get(me.id);
    settle(table, acts, wins, party ? "" : me.fold ? `You folded. The ante goes to the dealer.`
      : !dq ? `Dealer doesn't qualify. Your ante wins${mw > me.bet ? " and a bonus" : ""}: +${mw}.`
      : mw > 0 ? `${name(me.hand)} beats ${name(dealer).toLowerCase()}! You win ${mw} chips!` : mw === 0 ? "Tie. Your bets come back." : `Dealer wins with ${name(dealer).toLowerCase()}. You lose ${-mw} chips.`);
    casinoHud(ui, players, round);
    phoneWait("Watch the TV…");
    await nextOrAuto(acts, players, round < ROUNDS ? "Next hand" : "Final scores", 6000);
  }
  if (!life.alive) return;
  finish(ui.body, game, players, { lines: casinoLines(players, round), onAgain: () => play(root, game) });
}
