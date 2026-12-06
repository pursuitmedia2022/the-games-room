// Blackjack: beat the dealer to 21. Everyone plays their own hand against the dealer at the same time.
// Dealer stands on all 17s. Blackjack pays 3 to 2. Double down on your first two cards. Play chips only.
import { h, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait, timerBar } from "../../lib/party.js";
import { shoe, cardEl } from "../../lib/cards.js";
import { choose, wait } from "../../lib/tablegame.js";
import { sitDown, inPlay, placeBets, casinoHud, seat, settle, casinoLines, ROUNDS, FREE } from "../../lib/casino.js";

export function value(hand) {
  let t = 0, aces = 0;
  for (const c of hand) { const v = c.r === 1 ? 11 : Math.min(10, c.r); t += v; if (c.r === 1) aces++; }
  while (t > 21 && aces) { t -= 10; aces--; }
  return { total: t, soft: aces > 0 };
}
const isBJ = (hand) => hand.length === 2 && value(hand).total === 21;

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: ["Place your bet, then get closer to 21 than the dealer without going over.", "Hit for another card, Stand to stop, or Double to double your bet for exactly one more card.", "Dealer stands on 17. Blackjack pays 3 to 2. " + FREE],
  });
  if (!life.alive) return;
  const players = gamePlayers();
  const party = isParty(players);
  sitDown(players);
  const cards = shoe(6, 40);
  const ms = party ? 30_000 : 0;
  let round = 0;

  while (round < ROUNDS && inPlay(players).length && life.alive) {
    round++;
    casinoHud(ui, players, round);
    const table = inPlay(players);
    const dealer = [];
    table.forEach((p) => { p.hand = []; p.done = false; p.bet = 0; p.note = ""; });
    let hideHole = true;
    const panel = h("div", { class: "panel tg-table bj" });
    const area = h("div");
    const acts = h("div", { class: "tg-actbar" });
    panel.append(area, acts);
    ui.body.replaceChildren(panel);
    const draw = () => {
      const dv = value(hideHole ? dealer.slice(0, 1) : dealer);
      area.replaceChildren(
        h("div", { class: "dealer-row" }, h("div", { class: "lbl" }, "Dealer"),
          h("div", { class: "hand" }, dealer.map((c, i) => cardEl(c, { down: hideHole && i === 1, size: "lg" }))),
          dealer.length ? h("div", { class: "total" }, hideHole ? `Shows ${dv.total}` : dv.total > 21 ? `${dv.total} · Bust` : String(dv.total)) : null),
        h("div", { class: "seats" + (table.length > 1 ? " many" : "") }, table.map((p) => {
          const v = value(p.hand);
          return seat(p, p.hand.length ? h("div", { class: "hand" }, p.hand.map((c) => cardEl(c, { size: table.length > 3 ? "sm" : table.length > 1 ? "" : "lg" }))) : null,
            p.hand.length ? (isBJ(p.hand) ? "Blackjack!" : v.total > 21 ? `${v.total} · Bust` : `${v.soft && v.total < 21 ? "Soft " : ""}${v.total}`) + (p.note ? ` · ${p.note}` : "") : "",
            p.done ? "done" : "");
        })));
    };
    draw();
    phoneWait("Bets on your phone in a moment…");
    const bar = timerBar();
    if (ms) acts.append(bar.el);
    await placeBets(table, acts, { ms, q: "Place your bet" });
    if (!life.alive) return;
    acts.replaceChildren();
    // Deal: one each, dealer up, one each, dealer down.
    for (let k = 0; k < 2; k++) {
      for (const p of table) { p.hand.push(cards.draw()); draw(); await wait(260); }
      dealer.push(cards.draw()); draw(); await wait(260);
    }
    const dealerBJ = isBJ(dealer);
    if (!dealerBJ) {
      table.forEach((p) => { if (isBJ(p.hand)) p.done = true; });
      // Everyone still in decides at once; repeat until everyone has stood or bust.
      while (table.some((p) => !p.done) && life.alive) {
        const now = table.filter((p) => !p.done);
        const b = ms ? timerBar() : null;
        acts.replaceChildren(b ? b.el : h("span"));
        const res = await choose(now, acts, {
          q: "Your move", ms, bar: b,
          per: (p) => [{ id: "hit", label: "Hit" }, { id: "stand", label: "Stand" },
            ...(p.hand.length === 2 && p.score >= p.bet * 2 ? [{ id: "double", label: "Double" }] : [])],
          phone: (p) => ({ look: "bj", dealer: dealer.slice(0, 1), total: value(p.hand).total, cards: p.hand, text: `You have ${value(p.hand).total}. Dealer shows ${value(dealer.slice(0, 1)).total}.` }),
        });
        if (!life.alive) return;
        for (const p of now) {
          const a = res.get(p.id) || "stand";
          if (a === "stand") { p.done = true; continue; }
          if (a === "double") { p.bet *= 2; p.note = "Doubled"; p.hand.push(cards.draw()); p.done = true; continue; }
          p.hand.push(cards.draw());
          const t = value(p.hand).total;
          if (t >= 21) p.done = true;
        }
        draw();
        await wait(300);
      }
    }
    acts.replaceChildren();
    // Dealer plays.
    hideHole = false; draw(); await wait(700);
    const live = table.some((p) => value(p.hand).total <= 21 && !isBJ(p.hand));
    while (live && value(dealer).total < 17) { dealer.push(cards.draw()); draw(); await wait(650); }
    if (!life.alive) return;
    const d = value(dealer).total;
    const wins = new Map();
    for (const p of table) {
      const t = value(p.hand).total;
      let w;
      if (isBJ(p.hand)) w = dealerBJ ? 0 : Math.floor(p.bet * 1.5);
      else if (dealerBJ) w = -p.bet;
      else if (t > 21) w = -p.bet;
      else if (d > 21 || t > d) w = p.bet;
      else if (t === d) w = 0;
      else w = -p.bet;
      wins.set(p.id, w);
    }
    const me = table[0], mw = wins.get(me.id);
    settle(table, acts, wins, party ? "" :
      isBJ(me.hand) && !dealerBJ ? `Blackjack! You win ${mw.toLocaleString()} chips!`
      : value(me.hand).total > 21 ? `Bust! You lose ${me.bet.toLocaleString()} chips.`
      : dealerBJ ? "Dealer has Blackjack." : mw > 0 ? (d > 21 ? `Dealer busts! You win ${mw.toLocaleString()} chips!` : `You win ${mw.toLocaleString()} chips!`)
      : mw === 0 ? "Push. Your bet comes back." : `Dealer wins with ${d}. You lose ${me.bet.toLocaleString()} chips.`);
    casinoHud(ui, players, round);
    phoneWait("Watch the TV…");
    await nextOrAuto(acts, players, round < ROUNDS && inPlay(players).length ? "Next hand" : "Final scores", 6000);
  }
  if (!life.alive) return;
  finish(ui.body, game, players, { lines: casinoLines(players, round), onAgain: () => play(root, game) });
}
