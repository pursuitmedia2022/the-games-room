// Motive: a murder at the Grand Hotel. Who did it, with what, and in which room?
// The three answers are sealed away; every other card is dealt to the detectives. On your turn roll the die, move
// through the hotel (stairs and corridors a step each, the lift anywhere for 4), then suggest a suspect and a weapon
// in the room you're in. The next detective round the table who holds one of those cards shows you one, in secret.
// Accuse when you're sure: right and you win, wrong and you're out (you still show cards).
// Solo: you and two computer detectives, your cards and notebook on the TV. Party: cards and notebook live on each
// phone, the TV shows the hotel and who showed whom. Sounds: dun dun duuun, gasps, ooohs, drum roll, fanfare.
import { h, lifecycle, shuffle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait } from "../../lib/party.js";
import { choose, wait, cpuPlayer } from "../../lib/tablegame.js";
import { badge, iconEl, iconFor } from "../../lib/players.js";
import { tableTheme, rail } from "../../lib/classic3.js";
import { SUSPECTS, WEAPONS, ROOMS, BY, LEVEL, steps, artEl, clueCard } from "../../lib/motiveart.js";
import { sfx } from "../../lib/sfx-classic.js";
import { lobbyWithSave, saver } from "../../lib/save.js";
import { themeSong, musicStart } from "../../lib/music.js";

const CPU_NAMES = ["Inspector Hale", "Miss Prentiss", "Sergeant Doyle", "Madame Roux"];
const die = (n) => { const el = h("span", { class: "c3-die", "aria-label": `rolled ${n}` }); const P = { 1: [[20, 20]], 2: [[12, 12], [28, 28]], 3: [[11, 11], [20, 20], [29, 29]], 4: [[12, 12], [28, 12], [12, 28], [28, 28]], 5: [[11, 11], [29, 11], [20, 20], [11, 29], [29, 29]], 6: [[12, 10], [28, 10], [12, 20], [28, 20], [12, 30], [28, 30]] }[n];
  el.innerHTML = `<svg width="40" height="40" viewBox="0 0 40 40"><rect x="1" y="1" width="38" height="38" rx="8" fill="#f6efe0"/>${P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#111"/>`).join("")}</svg>`; return el; };

/** What a detective can still suspect in each category. */
export function candidates(known) {
  const left = (list) => list.filter((x) => !known.has(x.id)).map((x) => x.id);
  return { s: left(SUSPECTS), w: left(WEAPONS), r: left(ROOMS) };
}

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  tableTheme("wine");
  themeSong("motivesong", "motive");
  const saved = await lobbyWithSave(ui.body, game, {
    rules: ["Someone has been murdered at the Grand Hotel. Work out who did it, with what, and in which room.", "Roll, move through the hotel, then suggest a suspect and a weapon in the room you're in. The next player who holds one of those cards shows you one, in secret.", "Your notebook crosses off everything you've seen. Accuse when you're sure: right and you win, wrong and you're out."],
  });
  if (!life.alive) return;
  const music = musicStart("motive");
  const humans = gamePlayers();
  const party = isParty(humans);
  const players = humans.slice(0, 6);
  let ci = 0;
  while (players.length < 3) players.push(cpuPlayer(ci, CPU_NAMES[ci++]));
  players.forEach((p) => { p.score = 0; p.hand = []; p.known = new Map(); p.room = "lobby"; p.out = false; p.turns = 0; });
  const me = party ? null : players[0];

  // the sealed envelope, and the deal
  const sol = saved ? saved.sol : { s: shuffle(SUSPECTS)[0].id, w: shuffle(WEAPONS)[0].id, r: shuffle(ROOMS)[0].id };
  if (saved) players.forEach((p, k) => { const q = saved.players[k]; Object.assign(p, { hand: q.hand, known: new Map(q.known), room: q.room, out: q.out, turns: q.turns, score: q.score }); });
  else {
    const rest = shuffle([...SUSPECTS, ...WEAPONS, ...ROOMS].map((x) => x.id).filter((id) => id !== sol.s && id !== sol.w && id !== sol.r));
    rest.forEach((id, i) => players[i % players.length].hand.push(id));
    players.forEach((p) => p.hand.forEach((id) => p.known.set(id, "you")));
  }
  // solo games save at the start of every turn (lib/save.js)
  const store = saver(game, !party);

  const R = rail();
  const hotel = h("div", { class: "mo-hotel" });
  const caseBox = h("div", { class: "mo-case" });
  const seats = h("div", { class: "mo-seats" });
  const acts = h("div", { class: "tg-actbar mo-acts" });
  const notes = h("div", { class: "mo-notes" });
  ui.body.replaceChildren(h("div", { class: "mo-wrap" }, h("div", { class: "mo-left" }, h("div", { class: "mo-sign" }, "THE GRAND HOTEL"), hotel, notes), h("div", { class: "mo-right" }, caseBox, acts, seats)), R.el);

  const chipOf = (p) => { const c = h("span", { class: "mo-token", style: { "--c": `var(${p.color})` }, title: p.name }); c.append(iconEl(p.icon || iconFor(p), "pico", p.color)); return c; };
  function drawHotel(hot = null, choices = null, pick = null) {
    const roomEl = (r) => {
      const here = players.filter((p) => p.room === r.id && !p.out);
      const can = choices && choices.includes(r.id);
      return h(can && pick ? "button" : "div", { class: "mo-room" + (hot === r.id ? " hot" : "") + (can ? " can" : "") + (r.side < 0 ? " wide" : ""), type: can && pick ? "button" : null, onclick: can && pick ? () => pick(r.id) : null, "aria-label": r.name },
        artEl(r.id, 52), h("span", { class: "mo-rname" }, h("b", {}, r.name), h("small", {}, LEVEL[r.lvl])), h("span", { class: "mo-here" }, here.map(chipOf)));
    };
    const rows = [0, 1, 2, 3, 4].map((lvl) => {
      const rs = ROOMS.filter((r) => r.lvl === lvl);
      return h("div", { class: "mo-level" + (lvl === 0 ? " roof" : "") }, rs.length === 1 ? roomEl(rs[0]) : [roomEl(rs[0]), h("div", { class: "mo-shaft" + (lvl === 2 ? " car" : "") }, lvl === 1 ? h("small", {}, "LIFT") : null), roomEl(rs[1])]);
    });
    hotel.replaceChildren(...rows);
    if (pick) hotel.querySelector("button.mo-room")?.focus({ preventScroll: true });
  }
  function drawSeats(marks = {}) {
    seats.replaceChildren(...players.map((p) => h("span", { class: "mo-seat" + (p.out ? " out" : "") }, badge(p, marks[p.id] || "", p.out ? "out" : `${p.hand.length} cards`))));
  }
  function drawNotes() {
    if (!me) { notes.replaceChildren(); return; }
    const col = (t, list) => h("div", { class: "mo-ncol" }, h("div", { class: "lbl" }, t), list.map((x) => {
      const k = me.known.get(x.id);
      return h("div", { class: "mo-nrow" + (k ? " x" : "") }, h("span", {}, x.name), h("small", {}, k === "you" ? "yours" : k ? k : ""));
    }));
    notes.replaceChildren(h("div", { class: "lbl mo-nhead" }, "Your notebook"), h("div", { class: "mo-ngrid" }, col("Who", SUSPECTS), col("With what", WEAPONS), col("Where", ROOMS)));
  }
  const phoneState = (p) => ({ look: "motive", hand: p.hand, known: [...p.known], room: p.room });
  const tellAll = (text) => { if (party) for (const p of players) if (p.remote) phoneWait(text, p.id); };

  let turn = saved ? saved.turn : 0, winner = null, shown = saved ? saved.shown : 0;
  drawHotel(); drawSeats(); drawNotes();
  caseBox.replaceChildren(h("div", { class: "lbl" }, "The case"), h("p", { class: "mo-say" }, "Three cards are sealed in the hotel ledger. Find them."));
  for (let t = saved ? saved.t : 0; t < 60 * players.length && life.alive && !winner; t++) {
    store.save({ sol, t, turn, shown, players: players.map((p) => ({ hand: p.hand, known: [...p.known], room: p.room, out: p.out, turns: p.turns, score: p.score })) });
    const live = players.filter((p) => !p.out);
    if (!live.length) break;
    const p = players[turn++ % players.length];
    if (p.out) continue;
    p.turns++;
    // roll and move
    const roll = 1 + Math.floor(Math.random() * 6);
    R.set(`TURN ${t + 1}`, [`${p.name} ROLLED`, die(roll)], "");
    const reach = ROOMS.filter((r) => r.id !== p.room && steps(p.room, r.id) <= roll).map((r) => r.id);
    caseBox.replaceChildren(h("div", { class: "lbl" }, "Now"), h("div", { class: "mo-who" }, badge(p), h("span", {}, p === me ? "Your turn. Pick a room." : "is on the move…")));
    tellAll(`${p.name} is on the move…`);
    drawHotel(null, reach);
    acts.replaceChildren();
    let room;
    const cand = candidates(p.known);
    if (p.cpu) {
      await wait(900);
      const want = reach.filter((r) => cand.r.includes(r));
      room = (want.length ? shuffle(want) : shuffle(reach))[0];
    } else if (p.remote) {
      const r = await choose([p], acts, { q: `You rolled ${roll}. Where to?`, buttons: [...reach.map((id) => ({ id, label: BY[id].name })), { id: "stay", label: "Stay here", style: "alt" }],
        phone: () => ({ ...phoneState(p), step: "move", roll, reach }) });
      room = r.get(p.id); if (!reach.includes(room)) room = p.room;
    } else {
      room = await new Promise((resolve) => {
        drawHotel(null, reach, resolve);
        const row = h("div", { class: "tg-actions" }, h("button", { class: "btn tg-btn alt", onclick: () => resolve(p.room) }, `Stay in the ${BY[p.room].name}`));
        acts.replaceChildren(row);
        window.addEventListener("gamesroom:leave", () => resolve(null), { once: true });
      });
    }
    if (!life.alive || !room) return;
    p.room = room; drawHotel(room); acts.replaceChildren();
    await wait(400);

    // suggest
    let s, w;
    if (p.cpu) {
      await wait(700);
      s = shuffle(cand.s)[0] || shuffle(SUSPECTS)[0].id; w = shuffle(cand.w)[0] || shuffle(WEAPONS)[0].id;
    } else if (p.remote) {
      caseBox.replaceChildren(h("div", { class: "lbl" }, "Now"), h("div", { class: "mo-who" }, badge(p), h("span", {}, `is thinking in the ${BY[room].name}…`)));
      const r = await choose([p], acts, { q: "Who did it, and with what?", buttons: [{ id: "auto", label: "Surprise me" }], phone: () => ({ ...phoneState(p), step: "suggest" }) });
      [s, w] = String(r.get(p.id) || "").split("|");
      if (!BY[s] || BY[s].kind !== "suspect") s = shuffle(cand.s.length ? cand.s : SUSPECTS.map((x) => x.id))[0];
      if (!BY[w] || BY[w].kind !== "weapon") w = shuffle(cand.w.length ? cand.w : WEAPONS.map((x) => x.id))[0];
    } else {
      caseBox.replaceChildren(h("div", { class: "lbl" }, `In the ${BY[room].name}. Who did it?`));
      s = (await choose([p], acts, { buttons: SUSPECTS.map((x) => ({ id: x.id, label: x.name, style: p.known.has(x.id) ? "alt" : "" })), cls: "mo-pick" })).get(p.id);
      if (!life.alive) return;
      caseBox.replaceChildren(h("div", { class: "lbl" }, `${BY[s].name}, in the ${BY[room].name}. With what?`));
      w = (await choose([p], acts, { buttons: WEAPONS.map((x) => ({ id: x.id, label: x.name, style: p.known.has(x.id) ? "alt" : "" })), cls: "mo-pick" })).get(p.id);
    }
    if (!life.alive || !s || !w) return;
    const trio = [s, w, room];
    caseBox.replaceChildren(h("div", { class: "lbl" }, "Suggestion"), h("div", { class: "mo-who" }, badge(p), h("span", {}, "thinks it was…")),
      h("div", { class: "mo-trio" }, trio.map((id) => clueCard(id, { size: 124 }))));
    tellAll(`${p.name} thinks it was ${BY[s].name}, with the ${BY[w].name}, in the ${BY[room].name}.`);
    sfx("dunDun");
    await wait(2600);

    // disprove: round the table from the next player
    const marks = {};
    let showed = null, card = null;
    for (let k = 1; k < players.length && !showed; k++) {
      const q = players[(players.indexOf(p) + k) % players.length];
      const match = q.hand.filter((id) => trio.includes(id));
      drawSeats({ ...marks, [q.id]: "in" });
      if (!match.length) { marks[q.id] = "bad"; drawSeats(marks); await wait(600); continue; }
      if (q.cpu) { await wait(900); card = (match.find((id) => p.known.get(id) && p.known.get(id) !== "you") || shuffle(match)[0]); }
      else if (q.remote) {
        R.set(null, `${q.name} HAS A CARD…`, null);
        sfx("tension");
        const r = await choose([q], acts, { q: `Show ${p.name} one card`, buttons: match.map((id) => ({ id, label: BY[id].name })), phone: () => ({ ...phoneState(q), step: "show", match, to: p.name, trio }) });
        card = match.includes(r.get(q.id)) ? r.get(q.id) : match[0];
      } else {
        caseBox.append(h("p", { class: "mo-say" }, `You hold ${match.length === 1 ? "one" : match.length} of those. Pick one to show ${p.name}.`));
        card = (await choose([q], acts, { buttons: match.map((id) => ({ id, label: BY[id].name })) })).get(q.id) || match[0];
      }
      if (!life.alive) return;
      showed = q; marks[q.id] = "good"; drawSeats(marks);
    }
    if (showed) {
      shown++;
      p.known.set(card, showed.name);
      sfx("cardShown"); setTimeout(() => sfx("ooh"), 250);
      const seeIt = p === me;
      caseBox.replaceChildren(h("div", { class: "lbl" }, "Suggestion"), h("div", { class: "mo-trio small" }, trio.map((id) => clueCard(id, { size: 78, dim: true }))),
        h("div", { class: "mo-shown" }, clueCard(card, { size: 112, back: !seeIt, lit: seeIt }), h("p", { class: "mo-say" }, badge(showed), ` showed ${p === me ? "you" : p.name} a card.`, h("br"), h("small", {}, seeIt ? `It's the ${BY[card].name}. Crossed off your notebook.` : `Only ${p.name} sees which one.`))));
      R.set(null, `${showed.name} SHOWED A CARD`, null);
    } else {
      sfx("gasp");
      caseBox.append(h("p", { class: "mo-say big" }, "Nobody could show a card!"));
      R.set(null, "NOBODY HAD A CARD", null);
    }
    drawNotes();
    await wait(p === me ? 2400 : 2800);

    // accuse?
    const c2 = candidates(p.known);
    let acc = null;
    if (p.cpu) { if ((c2.s.length === 1 && c2.w.length === 1 && c2.r.length === 1) || (!showed && !p.hand.some((id) => trio.includes(id)) && Math.random() < 0.85)) acc = c2.s.length === 1 && c2.w.length === 1 && c2.r.length === 1 ? [c2.s[0], c2.w[0], c2.r[0]] : trio; }
    else if (p.remote) {
      const r = await choose([p], acts, { q: "Make an accusation?", buttons: [{ id: "no", label: "Not yet" }], phone: () => ({ ...phoneState(p), step: "accuse", trio, seen: showed ? card : null, from: showed ? showed.name : null }) });
      const v = String(r.get(p.id) || "no"); if (v.startsWith("acc|")) acc = v.split("|").slice(1);
    } else {
      caseBox.append(h("p", { class: "mo-say" }, "Sure enough to accuse? Get it wrong and you're out of the case."));
      const r = (await choose([p], acts, { buttons: [{ id: "no", label: "Not yet, end my turn" }, { id: "yes", label: "Make an accusation", style: "alt" }] })).get(p.id);
      if (r === "yes") {
        const pickOne = async (q, list) => { caseBox.replaceChildren(h("div", { class: "lbl" }, "Accusation"), h("p", { class: "mo-say" }, q)); return (await choose([p], acts, { buttons: list.map((x) => ({ id: x.id, label: x.name, style: p.known.has(x.id) ? "alt" : "" })), cls: "mo-pick" })).get(p.id); };
        const a1 = await pickOne("Who did it?", SUSPECTS); const a2 = a1 && await pickOne("With what?", WEAPONS); const a3 = a2 && await pickOne("Where?", ROOMS);
        if (a3) acc = [a1, a2, a3];
      }
    }
    if (!life.alive) return;
    if (acc && acc.length === 3 && acc.every((id) => BY[id])) {
      R.set(null, `${p.name} ACCUSES!`, null);
      caseBox.replaceChildren(h("div", { class: "lbl" }, "Accusation"), h("div", { class: "mo-who" }, badge(p), h("span", {}, "says it was…")), h("div", { class: "mo-trio" }, acc.map((id) => clueCard(id, { size: 124 }))));
      tellAll(`${p.name} is making an accusation!`);
      sfx("accuse"); await wait(2300);
      const right = acc[0] === sol.s && acc[1] === sol.w && acc[2] === sol.r;
      if (right) { winner = p; sfx("solved"); }
      else { p.out = true; sfx("wrongAccuse"); caseBox.append(h("p", { class: "mo-say big" }, `Wrong! ${p.name} is off the case.`)); drawSeats(); drawHotel(); await wait(2600); }
    }
    acts.replaceChildren();
  }
  if (!life.alive) return;
  store.done();
  // the reveal
  if (winner) winner.score += 500 + Math.max(0, 300 - 20 * winner.turns);
  R.set("", winner ? `${winner.name} SOLVED IT` : "THE CASE GOES COLD", "");
  caseBox.replaceChildren(h("div", { class: "lbl" }, "It was…"), h("div", { class: "mo-trio" }, [sol.s, sol.w, sol.r].map((id) => clueCard(id, { size: 124, lit: true }))),
    h("p", { class: "mo-say" }, `${BY[sol.s].name}, with the ${BY[sol.w].name}, in the ${BY[sol.r].name}.`));
  drawHotel(sol.r);
  const mine = winner ? (party ? (winner.cpu ? "" : "good") : winner === me ? "good" : "bad") : "bad";
  acts.replaceChildren(h("div", { class: "feedback tg-verdict " + mine }, winner ? `${winner.name} cracked the case in ${winner.turns} turns!` : "Nobody cracked the case."));
  phoneWait(winner ? `${winner.name} solved it! It was ${BY[sol.s].name}, with the ${BY[sol.w].name}, in the ${BY[sol.r].name}.` : `It was ${BY[sol.s].name}, with the ${BY[sol.w].name}, in the ${BY[sol.r].name}.`);
  await nextOrAuto(acts, humans, "Final scores", 8000);
  music();
  finish(ui.body, game, humans.slice(0, 6), { lines: [winner ? `${winner.name}${winner.cpu ? " (computer)" : ""} solved it in ${winner.turns} turns.` : "Nobody solved it.", "500 for solving the case, plus a bonus for solving it quickly."], onAgain: () => play(root, game) });
}
