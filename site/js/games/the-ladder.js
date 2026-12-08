// The Ladder: 10 rungs, each harder and worth more. After every right answer: bank what you have, or climb.
// A wrong answer drops you back to the last safe rung (rung 5).
// Party: everyone climbs together, answering on their phones, and each player decides on their phone whether to bank.
import { h, timerBar, lifecycle, sleep } from "../lib/util.js";
import { fresh, markSeen } from "../lib/fresh.js";
import { shell, intro, finish, scoreHud, nextOrAuto } from "../lib/ui.js";
import { gamePlayers, isParty, roundLine, phoneWait, collect } from "../lib/party.js";
import { choiceRound, statusRow } from "../lib/rounds.js";
import { bank } from "../data/questions.js";
import { subjectName, subjectMeta } from "../data/subjects.js";

const RUNGS = [10, 20, 30, 50, 100, 150, 250, 400, 600, 1000];
const SAFE = 4; // index of the safe rung (5th)
const MS = 30_000;
const difficultyFor = (i) => (i < 3 ? 1 : i < 7 ? 2 : 3);

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const subject = await intro(ui.body, game, {
    subjects: true,
    rules: [
      "10 questions, 30 seconds each, every rung worth more, up to 1,000.",
      "After a right answer, bank your points or climb.",
      "Get one wrong and you drop to the safe rung (100), or to zero.",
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
    if (party) ui.hud("Climbing", up.length); else ui.hud("Holding", players[0].held);
    ui.hud("Rung", `${i + 1} of 10`);
    const bar = timerBar();
    const stage = h("div");
    // Kevin 2026-12-08: picture | question | the ladder, side by side (lib/qside.js).
    ui.body.replaceChildren(h("div", { class: "panel" }, bar.el, stage));
    const q = draw(difficultyFor(i));
    const res = await choiceRound(up, stage, q, { meta: subjectMeta(q.s, `For ${RUNGS[i].toLocaleString()}`), ms: MS, bar, life, side: { el: ladder, label: "The ladder" } });
    if (!life.alive) return;
    const line = new Map();
    for (const p of up) {
      const ok = res.get(p.id).ok;
      if (ok) p.held = RUNGS[i];
      else { p.state = "fell"; p.score = i > SAFE ? RUNGS[SAFE] : 0; p.note = p.score ? `fell to the safe rung` : "fell off"; }
      line.set(p.id, { ok, pts: 0 });
    }
    if (party) stage.append(roundLine(up, line));
    const still = climbing();
    if (i === RUNGS.length - 1) { still.forEach((p) => { p.score = p.held; p.state = "top"; p.note = "reached the top!"; }); break; }
    if (!still.length) { await nextOrAuto(stage, players, "Final scores"); break; }
    if (!party) {
      ui.hud("Holding", players[0].held);
      const choice = await new Promise((res2) => {
        stage.append(h("div", { class: "btn-row" },
          h("button", { class: "btn", onclick: () => res2("climb") }, `Climb for ${RUNGS[i + 1].toLocaleString()}`),
          h("button", { class: "btn alt", onclick: () => res2("bank") }, `Bank ${players[0].held.toLocaleString()}`)));
      });
      if (!life.alive) return;
      if (choice === "bank") { const p = players[0]; p.score = p.held; p.state = "banked"; p.note = `banked on rung ${i + 1}`; }
      continue;
    }
    // Party: everyone still climbing decides on their phone. No answer in time = keep climbing.
    const status = statusRow();
    const dbar = timerBar();
    stage.append(h("p", { class: "explain" }, `Bank what you have, or climb for ${RUNGS[i + 1].toLocaleString()}? Decide on your phone.`), dbar.el, status);
    const picks = await collect(still, { kind: "buttons", look: "ladder", rungs: RUNGS, at: i, q: `You're holding ${RUNGS[i].toLocaleString()}`, buttons: [
      { id: "climb", label: `Climb for ${RUNGS[i + 1].toLocaleString()}` }, { id: "bank", label: `Bank ${RUNGS[i].toLocaleString()}`, style: "secondary" }] },
      { ms: 12_000, status, bar: dbar });
    if (!life.alive) return;
    for (const p of still) if (picks.get(p.id)?.value === "bank") { p.score = p.held; p.state = "banked"; p.note = `banked on rung ${i + 1}`; }
    const banked = still.filter((p) => p.state === "banked");
    if (banked.length) { stage.append(h("p", { class: "explain" }, `Banked: ${banked.map((p) => `${p.name} (${p.score})`).join(", ")}.`)); }
    phoneWait("Next rung…");
    await nextOrAuto(stage, players, "Next rung");
  }
  if (!life.alive) return;
  const lines = party ? players.map((p) => `${p.name} ${p.note || "kept climbing"}`) : [players[0].note === "reached the top!" ? "You reached the top of the ladder!"
    : players[0].state === "banked" ? `You ${players[0].note}.` : players[0].score ? `You fell to the safe rung and keep ${players[0].score}.` : "You fell off the ladder."];
  finish(ui.body, game, players, { lines, onAgain: () => play(root, game) });
}
