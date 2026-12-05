// Crazy Eights: match the top card's suit or number. Eights are wild: play one any time and pick the new suit.
// Can't go? Draw one. First to empty their hand wins the round and scores the cards left in everyone else's hands
// (eights 50, picture cards 10, aces 1, others face value). Three rounds.
// Solo: you against two computer players. Party: your hand is private on your phone (a computer joins if you're alone).
import { h, lifecycle, shuffle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait, ladder } from "../../lib/party.js";
import { choose, wait, cpuPlayer, phoneHand } from "../../lib/tablegame.js";
import { deck, cardEl, cardName, SUITS, SUIT_NAME, RED } from "../../lib/cards.js";
import { badge } from "../../lib/players.js";

const ROUNDS = 3;
const pts = (c) => (c.r === 8 ? 50 : c.r >= 10 ? 10 : c.r);
const sortHand = (hand) => hand.sort((a, b) => SUITS.indexOf(a.s) - SUITS.indexOf(b.s) || a.r - b.r);

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: ["Play a card that matches the top card's suit or number. Eights are wild: play one and choose the new suit.", "Can't play? Draw a card. First to empty their hand wins the round.", "The winner scores the cards left in everyone else's hand: eights 50, pictures 10. Three rounds."],
  });
  if (!life.alive) return;
  const humans = gamePlayers();
  const party = isParty(humans);
  const players = humans.slice(0, 6);
  if (!party) players.push(cpuPlayer(0), cpuPlayer(1));
  else if (players.length === 1) players.push(cpuPlayer(0));
  players.forEach((p) => (p.score = 0));
  const me = party ? null : players[0];

  for (let round = 1; round <= ROUNDS && life.alive; round++) {
    ui.hud("Round", `${round} of ${ROUNDS}`);
    let pile = deck();
    const n = players.length > 4 ? 5 : 7;
    players.forEach((p) => (p.hand = sortHand(pile.splice(0, n))));
    let discard = [pile.pop()];
    let suit = discard[0].s;
    let turn = (round - 1) % players.length;
    let winner = null, passes = 0;
    const top = () => discard[discard.length - 1];
    const legal = (hand) => hand.map((c, i) => (c.r === 8 || c.s === suit || c.r === top().r ? i : -1)).filter((i) => i >= 0);
    const drawOne = () => { if (!pile.length && discard.length > 1) { pile = shuffle(discard.slice(0, -1)); discard = [top()]; } return pile.pop(); };

    const opp = h("div", { class: "opp-row" });
    const mid = h("div", { class: "c8-mid" });
    const mine = h("div");
    const acts = h("div", { class: "tg-actbar" });
    const say = h("div", { class: "tg-sub", "aria-live": "polite" });
    ui.body.replaceChildren(h("div", { class: "panel tg-table c8" }, opp, mid, say, mine, acts));
    const draw = (cur, pick) => {
      opp.replaceChildren(...players.filter((p) => p !== me).map((p) => h("div", { class: "seat" + (p === cur ? " turn" : "") }, badge(p),
        h("div", { class: "mini-backs" }, p.hand.slice(0, 12).map(() => cardEl(null, { down: true }))), h("div", { class: "seat-sub" }, `${p.hand.length} card${p.hand.length === 1 ? "" : "s"}`))));
      mid.replaceChildren(
        h("div", { class: "tg-center" }, h("div", { class: "lbl" }, "Draw pile"), cardEl(null, { down: true }), h("div", { class: "seat-sub" }, `${pile.length} left`)),
        h("div", { class: "tg-center" }, h("div", { class: "lbl" }, "Top card"), cardEl(top(), { deal: true })),
        h("div", { class: "c8-suit" }, "Suit: ", h("b", { class: RED(suit) ? "red" : "" }, suit), ` ${SUIT_NAME[suit]}`));
      if (me) {
        const ok = new Set(cur === me && pick ? legal(me.hand) : []);
        mine.replaceChildren(h("div", { class: "tg-center" }, h("div", { class: "seat" + (cur === me ? " turn" : "") }, badge(me),
          h("div", { class: "hand" + (me.hand.length > 9 ? " fan" : "") }, me.hand.map((c, i) => cardEl(c, { size: me.hand.length > 12 ? "sm" : "", dim: cur === me && pick && !ok.has(i), onPick: ok.has(i) ? () => pick("c" + i) : null }))))));
      }
      if (cur) for (const p of players) if (p.remote && p !== cur) phoneHand(p, p.hand, `${cur.name}'s turn. Top card: ${cardName(top())}${top().r === 8 ? `, suit ${SUIT_NAME[suit]}` : ""}.`);
    };

    /** The player's move: "c<i>" to play a card, "draw", or "pass". */
    async function move(p, canDraw, only = null) {
      const ok = only != null ? [only] : legal(p.hand);
      const btns = [canDraw ? { id: "draw", label: "Draw a card" } : null, (!canDraw || only != null) ? { id: "pass", label: only != null ? "Keep it" : "Pass", style: "alt" } : null].filter(Boolean);
      if (p.cpu) {
        await wait(900);
        if (!ok.length) return canDraw ? "draw" : "pass";
        const non8 = ok.filter((i) => p.hand[i].r !== 8);
        return "c" + (non8.length ? non8[Math.floor(Math.random() * non8.length)] : ok[0]);
      }
      if (p.remote) {
        draw(p, null);
        const r = await choose([p], acts, { q: `Top card: ${cardName(top())}. Suit: ${SUIT_NAME[suit]}.`, buttons: btns.length ? btns : [{ id: "pass", label: "Pass" }],
          phone: () => ({ look: "c8", top: top(), suit, cards: p.hand, pick: ok, text: ok.length ? "Flick a card onto the pile, or tap it twice." : "Nothing to play." }) });
        return r.get(p.id) || (canDraw ? "draw" : "pass");
      }
      return new Promise((resolve) => {
        const done = (v) => { row.remove(); resolve(v); };
        draw(p, (v) => { if (only == null || v === "c" + only) done(v); });
        const row = h("div", { class: "tg-actions" }, btns.map((b) => h("button", { class: "btn tg-btn" + (b.style ? " " + b.style : ""), onclick: () => done(b.id) }, b.label)));
        acts.append(row);
        (mine.querySelector("button.pc") || row.querySelector("button"))?.focus({ preventScroll: true });
        window.addEventListener("gamesroom:leave", () => resolve(null), { once: true });
      });
    }
    async function pickSuit(p) {
      if (p.cpu) { const c = {}; p.hand.forEach((x) => (c[x.s] = (c[x.s] || 0) + 1)); return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || p.hand[0]?.s || "♠"; }
      const r = await choose([p], acts, { q: "Eight! Pick the new suit", phone: () => ({ look: "suits" }), buttons: SUITS.map((s) => ({ id: s, label: `${s} ${SUIT_NAME[s]}`, style: RED(s) ? "red" : "black" })) });
      return r.get(p.id) || "♠";
    }
    async function playCard(p, i) {
      const c = p.hand.splice(i, 1)[0];
      discard.push(c);
      suit = c.s;
      if (c.r === 8) { draw(p, null); suit = await pickSuit(p); say.textContent = `${p.name} plays an eight and picks ${SUIT_NAME[suit]}!`; }
      else say.textContent = `${p.name} plays the ${cardName(c)}.`;
      passes = 0;
      if (!p.hand.length) winner = p;
    }

    while (!winner && life.alive) {
      const p = players[turn % players.length];
      if (party) phoneWait(`${p.name}'s turn…`, "*");
      say.replaceChildren(badge(p), h("span", {}, p === me ? "Your turn" : "to play"));
      acts.replaceChildren();
      let a = await move(p, true);
      if (!life.alive || a == null) return;
      if (a === "draw") {
        const c = drawOne();
        if (c) {
          p.hand.push(c); sortHand(p.hand);
          const idx = p.hand.indexOf(c);
          say.textContent = `${p.name} draws a card.`;
          const playable = c.r === 8 || c.s === suit || c.r === top().r;
          if (playable) { acts.replaceChildren(); a = await move(p, false, idx); if (!life.alive || a == null) return; }
          else a = "pass";
        } else a = "pass";
      }
      if (a.startsWith("c")) await playCard(p, Number(a.slice(1)));
      else if (++passes > players.length * 2) break; // nobody can move: round over
      draw(null, null);
      turn++;
      await wait(p.cpu ? 400 : 250);
    }
    if (!life.alive) return;
    const w = winner || players.slice().sort((a, b) => a.hand.reduce((t, c) => t + pts(c), 0) - b.hand.reduce((t, c) => t + pts(c), 0))[0];
    const gain = players.filter((p) => p !== w).reduce((t, p) => t + p.hand.reduce((s, c) => s + pts(c), 0), 0);
    w.score += gain;
    acts.replaceChildren(h("div", { class: "feedback tg-verdict " + (w === me || (party && !w.cpu) ? "good" : me ? "bad" : "") }, `${w.name} ${winner ? "goes out" : "wins the round"} and scores ${gain}!`));
    ui.hud("Scores", players.map((p) => `${p.name.split(" ")[0]} ${p.score}`).join(" · "));
    if (party) ladder.show(players);
    phoneWait(`${w.name} wins round ${round}!`);
    await nextOrAuto(acts, humans, round < ROUNDS ? "Next round" : "See scores", 6000);
  }
  if (!life.alive) return;
  const best = players.slice().sort((a, b) => b.score - a.score)[0];
  finish(ui.body, game, humans, { lines: [`${best.name} won with ${best.score} points.`, ...players.filter((p) => p.cpu).map((p) => `${p.name} (computer): ${p.score}`)], onAgain: () => play(root, game) });
}
