// The Ladder: 10 rungs, each harder and worth more. After every right answer: bank what you have, or climb.
// A wrong answer drops you back to the last safe rung (rung 5).
// On a wide screen the rungs are the glasses of a champagne tower (lib/looks.js, lib/tower.js), so the words are "pour" and "glass".
// Party: everyone climbs together, answering on their phones, and each player decides on their phone whether to bank.
import { h, timerBar, lifecycle, sleep } from "../lib/util.js";
import { fresh, markSeen } from "../lib/fresh.js";
import { shell, intro, finish, scoreHud, nextOrAuto } from "../lib/ui.js";
import { gamePlayers, isParty, roundLine, phoneWait, collect } from "../lib/party.js";
import { choiceRound, statusRow } from "../lib/rounds.js";
import { bank } from "../data/questions.js";
import { subjectMeta } from "../data/subjects.js";
import { lookFelt, lookOf } from "../lib/looks.js";
import { preloadTower } from "../lib/tower.js";

const RUNGS = [10, 20, 30, 50, 100, 150, 250, 400, 600, 1000];
const SAFE = 4; // index of the safe rung (5th)
const MS = 30_000;
const difficultyFor = (i) => (i < 3 ? 1 : i < 7 ? 2 : 3);

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("ladder");
  preloadTower();
  const ui = shell(root, game);
  const subject = await intro(ui.body, game, {
    subjects: true,
    rules: [
      "10 questions, 30 seconds each. Every right answer pours a glass worth more, up to 1,000.",
      "After a right answer, bank your points or keep pouring.",
      "Get one wrong and you drop to the green glass (100), or to zero.",
    ],
  });
  if (!life.alive) return;

  const all = fresh("q", bank(subject));
  const used = new Set();
  const draw = (d) => {
    const q = all.find((x) => !used.has(x) && x.d === d) || all.find((x) => !used.has(x) && Math.abs(x.d - d) === 1) || all.find((x) => !used.has(x)) || all[0];
    used.add(q);
    markSeen("q", q);
    return q;
  };

  const ladder = h("ol", { class: "rungs", "aria-label": "The ladder" },
    RUNGS.map((v, i) => h("li", { class: [i === SAFE ? "safe" : "", i === RUNGS.length - 1 ? "top" : ""].join(" ").trim() },
      h("span", { class: "n" }, `${i + 1}`), h("span", { class: "v" }, v.toLocaleString()))));
  const paint = (at) => ladder.querySelectorAll("li").forEach((li, i) => {
    li.classList.toggle("done", i < at);
    li.classList.toggle("now", i === at);
  });

  const players = gamePlayers();
  const party = isParty(players);
  players.forEach((p) => { p.held = 0; p.state = "climbing"; p.note = ""; });
  const climbing = () => players.filter((p) => p.state === "climbing");

  for (let i = 0; i < RUNGS.length && climbing().length && life.alive; i++) {
    paint(i);
    const up = climbing();
    if (party) ui.hud("Pouring", up.length); else ui.hud("Holding", players[0].held);
    ui.hud("Glass", `${i + 1} of 10`);
    const bar = timerBar();
    const stage = h("div");
    // Kevin 2026-12-08: picture | question | the ladder, side by side (lib/qside.js).
    ui.body.replaceChildren(h("div", { class: "panel" }, bar.el, stage));
    const q = draw(difficultyFor(i));
    const res = await choiceRound(up, stage, q, { meta: subjectMeta(q.s, `For ${RUNGS[i].toLocaleString()}`), ms: MS, bar, life, side: { el: ladder, label: "The ladder" },
      look: { id: "the-ladder", at: i, vals: RUNGS, safe: SAFE }, phone: { skin: "lk-ladder" } });
    if (!life.alive) return;
    const line = new Map();
    for (const p of up) {
      const ok = res.get(p.id).ok;
      if (ok) p.score = p.held = RUNGS[i]; // what you're holding shows in Leaders
      else { p.state = "fell"; p.score = i > SAFE ? RUNGS[SAFE] : 0; p.note = p.score ? "spilt it, kept the safe 100" : "spilt the lot"; }
      line.set(p.id, { ok, pts: 0 });
    }
    if (party) stage.append(roundLine(up, line));
    const still = climbing();
    if (party) ui.hud("Pouring", still.length);
    const last = i === RUNGS.length - 1, now = RUNGS[i].toLocaleString(), next = last ? "" : RUNGS[i + 1].toLocaleString();
    const lk = lookOf(stage), right = `${q.a} is right`;
    if (last) still.forEach((p) => { p.score = p.held; p.state = "top"; p.note = "filled the tower!"; });
    if (last || !still.length) {
      if (lk && still.length) { await lk.pour(); if (!life.alive) return; }
      if (lk) lk.end = () => {
        if (still.length) return lk.say(right, "Full tower!", `All ten glasses poured. That's ${now} points.`);
        lk.drain(i > SAFE ? SAFE + 1 : 0);
        lk.say(`The answer is ${q.a}`, "Spilt it!", i > SAFE ? `The tower drains back to the green glass. ${party ? "Everyone who was pouring keeps" : "You keep"} ${RUNGS[SAFE]}.` : "The tower drains, and there's nothing left to bank.");
      };
      await nextOrAuto(stage, players, "Final scores");
      break;
    }
    if (lk) { await lk.pour(); if (!life.alive) return; }
    const risk = i >= SAFE ? `Miss and you keep ${RUNGS[SAFE]}.` : "Miss and you lose the lot.";
    if (!party) {
      ui.hud("Holding", players[0].held);
      const choice = await new Promise((res2) => {
        const go = h("button", { class: "btn", onclick: () => res2("climb") }, lk ? "Keep pouring" : `Pour the ${next}`);
        const stop = h("button", { class: "btn alt", onclick: () => res2("bank") }, `Bank ${now}`);
        if (lk) lk.say(right, "Top it up!", `That's ${now} in the glass. Pour the ${next}, or bank it now. ${risk}`, stop, go);
        else stage.append(h("div", { class: "btn-row" }, go, stop));
        go.focus({ preventScroll: true });
      });
      if (!life.alive) return;
      if (choice === "bank") { const p = players[0]; p.state = "banked"; p.note = `banked ${now}`; }
      continue;
    }
    // Party: everyone still climbing decides on their phone. No answer in time = keep climbing.
    const status = statusRow();
    const dbar = timerBar();
    if (lk) lk.say(right, "Top it up!", `That's ${now} in the glass. Bank it, or pour the ${next}? Decide on your phone. ${risk}`);
    else stage.append(h("p", { class: "explain" }, `Bank what you have, or pour the ${next}? Decide on your phone.`));
    stage.append(dbar.el, status);
    const picks = await collect(still, { kind: "buttons", look: "ladder", rungs: RUNGS, at: i, safe: SAFE, risk, q: `You're holding ${now}`, buttons: [
      { id: "climb", label: `Pour the ${next}` }, { id: "bank", label: `Bank ${now}`, style: "secondary" }] },
      { ms: 12_000, status, bar: dbar });
    if (!life.alive) return;
    for (const p of still) if (picks.get(p.id)?.value === "bank") { p.state = "banked"; p.note = `banked ${now}`; }
    const banked = still.filter((p) => p.state === "banked").map((p) => p.name), on = climbing().map((p) => p.name);
    ui.hud("Pouring", on.length);
    if (lk) lk.end = () => lk.say(banked.length ? `Banked ${now}` : "Nobody banked", on.length ? "Keep pouring!" : "All banked!",
      [banked.length ? `${banked.join(", ")} cashed in.` : "", on.length ? `${on.join(", ")} ${on.length > 1 ? "go" : "goes"} for the ${next}.` : ""].filter(Boolean).join(" "));
    else if (banked.length) stage.append(h("p", { class: "explain" }, `Banked ${now}: ${banked.join(", ")}.`));
    phoneWait("Next glass…");
    await nextOrAuto(stage, players, on.length ? "Next glass" : "Final scores");
  }
  if (!life.alive) return;
  const me = players[0];
  const lines = party ? players.map((p) => `${p.name} ${p.note}`) : [me.state === "top" ? "You filled the whole tower!"
    : me.state === "banked" ? `You ${me.note}.` : me.score ? `You spilt it, but the safe ${me.score} is yours.` : "You spilt the lot."];
  finish(ui.body, game, players, { lines, onAgain: () => play(root, game) });
}
