// Casino hub basics: everyone starts with the same play chips (never real money), bets each round,
// and finishes with their chip count as their score. A player who runs out of chips sits out.
import { h } from "./util.js";
import { choose } from "./tablegame.js";
import { badge } from "./players.js";
import { stackEl } from "./cards.js";
import { isParty, roundLine } from "./party.js";
import { wallet, change } from "./wallet.js";
import { membersOn } from "./member.js";

export const START = 1000;
export const ROUNDS = 10;
export const BETS = [10, 25, 50, 100, 250];
export const FREE = "Play chips only. No real money, ever.";

/** Everyone sits down with START chips. A player's score IS their chip count.
 *  Solo with a login (Kevin 2026-12-08): you sit down with your own poker chips from your wallet (lib/wallet.js), and every
 *  win or loss is paid into or out of it as it happens. The computer players sit down with as many as you. Party games keep the table's own START chips for everyone. *  With membership on there are no kept chips at all (nothing to run out of, nothing to top up): solo sits down with START
 *  chips every time, like a party. */
let walletSeat = null;
export function sitDown(players) {
  const w = wallet();
  walletSeat = !isParty(players) && w.live && !membersOn() ? players[0] : null;
  players.forEach((p) => { p.score = walletSeat ? w.chips : START; p.start = p.score; p.bet = 0; });
}
export const inPlay = (players, min = BETS[0]) => players.filter((p) => p.score >= min);

/**
 * Bets for this round. Each player picks a stake they can afford (phones in party, TV buttons solo).
 * extra(p): more buttons to show before the stakes (e.g. "Player", "Banker"), in which case two questions are asked.
 * Running out of time bets the smallest stake.
 */
export async function placeBets(players, panel, { q = "Place your bet", ms = 0, bets = BETS } = {}) {
  const res = await choose(players, panel, {
    q, ms,
    text: "",
    per: (p) => bets.filter((b) => b <= p.score).map((b) => ({ id: String(b), label: `${b}` , style: "chipbtn" })),
    phone: (p) => ({ look: "bet", text: `You have ${p.score.toLocaleString()} chips` }),
  });
  for (const p of players) p.bet = Math.min(p.score, Number(res.get(p.id)) || bets[0]);
}

/** HUD: solo shows your chips and the round. Party: the ladder on the right shows everyone's chips. */
export function casinoHud(ui, players, round, of = ROUNDS) {
  if (!isParty(players)) ui.hud("Chips", players[0].score.toLocaleString());
  ui.hud("Round", `${round} of ${of}`);
}

/** A seat at the table: badge, cards (or anything), bet and a note. */
export function seat(p, inner, note = "", cls = "") {
  return h("div", { class: "seat " + cls }, badge(p), inner || null,
    h("div", { class: "seat-sub" }, p.bet ? stackEl(p.bet) : null, note ? h("span", { class: "seat-note" }, note) : null));
}

/**
 * Settle the round. wins: Map(pid -> net chips won (+) or lost (-)). Adds it to each score and shows the result:
 * solo as a feedback line (good / bad triggers the game-show effects), party as a round line with each player's win.
 */
export function settle(players, panel, wins, soloText, { quiet = false } = {}) {
  const line = new Map();
  for (const p of players) {
    if (!wins.has(p.id)) continue;
    const w = Math.round(wins.get(p.id));
    const was = p.score;
    p.score = Math.max(0, p.score + w);
    if (p === walletSeat && p.score !== was) change({ chips: p.score - was });
    line.set(p.id, { ok: w > 0, pts: w > 0 ? w : 0 });
  }
  if (isParty(players)) {
    const shown = players.filter((p) => line.has(p.id));
    panel.append(roundLine(shown, line));
  } else {
    const me = players[0], w = Math.round(wins.get(me.id) || 0);
    const text = soloText || (w > 0 ? `You win ${w.toLocaleString()} chips!` : w < 0 ? `You lose ${(-w).toLocaleString()} chips.` : "Push. Your bet comes back.");
    panel.append(h("div", { class: "feedback tg-verdict " + (w > 0 ? "good" : w < 0 && !quiet ? "bad" : "") }, text));
  }
}

/** Lines for the results screen. */
export function casinoLines(players, rounds) {
  const party = isParty(players);
  if (party) return [`${rounds} rounds. Everyone started with ${START.toLocaleString()} chips. ${FREE}`];
  const d = players[0].score - (players[0].start ?? START);
  return [d > 0 ? `You walk away ${d.toLocaleString()} chips up after ${rounds} rounds.` : d < 0 ? `You walk away ${(-d).toLocaleString()} chips down after ${rounds} rounds.` : `You broke even after ${rounds} rounds.`, FREE];
}
