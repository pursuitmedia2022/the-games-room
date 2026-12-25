// Close Call: 8 number questions. Slide to your guess. Spot on = 100, falling away to 0 at the question's tolerance.
import { h, lifecycle, tens, timerBar } from "../lib/util.js";
import { deal } from "../lib/fresh.js";
import { shell, intro, finish, nextOrAuto, scoreHud } from "../lib/ui.js";
import { revealFor } from "../lib/reveal.js";
import { addArt } from "../lib/comic.js";
import { quizSide } from "../lib/qside.js";
import { gamePlayers, isParty, phoneWait, collect } from "../lib/party.js";
import { statusRow } from "../lib/rounds.js";
import { dress, lookFelt } from "../lib/looks.js";
import { ESTIMATES } from "../data/closecall.js";
import { subjectName, subjectMeta } from "../data/subjects.js";

const ROUNDS = 8;

const fmt = (n, q) => {
  if (q.year) return String(Math.round(n));
  const dp = q.step < 1 ? String(q.step).split(".")[1].length : 0;
  return Number(n).toLocaleString("en-AU", { minimumFractionDigits: dp, maximumFractionDigits: dp }) + (q.unit ? " " + q.unit : "");
};

/** "Ann was closest, one off." for the answer moment. */
function closest(players, guesses, q, party) {
  const ranked = players.filter((p) => guesses.has(p.id)).sort((a, b) => Math.abs(guesses.get(a.id) - q.a) - Math.abs(guesses.get(b.id) - q.a));
  if (!ranked.length) return party ? "Nobody locked in a guess." : "";
  const best = Math.abs(guesses.get(ranked[0].id) - q.a), far = best < q.step / 2 ? "spot on!" : `${fmt(best, { ...q, year: false, unit: q.year ? (best === 1 ? "year" : "years") : q.unit })} off.`;
  if (!party) return best < q.step / 2 ? "Spot on!" : `You were ${far}`;
  const tied = ranked.filter((p) => Math.abs(Math.abs(guesses.get(p.id) - q.a) - best) < 1e-9);
  return tied.length > 1 ? `${tied.length} players tied, ${far}` : `${ranked[0].name} was ${best < q.step / 2 ? far : "closest, " + far}`;
}

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("close");
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: ["8 questions with a number for an answer.", "Slide to your best guess and lock it in (on your phone in a party game).", "Spot on scores 100. The further off, the fewer points."],
  });
  if (!life.alive) return;
  const players = gamePlayers();
  const party = isParty(players);
  const MS = 30_000;
  players.forEach((p) => (p.bulls = 0));
  const deck = deal("close", ESTIMATES, ROUNDS);
  scoreHud(ui, players);

  for (let i = 0; i < deck.length && life.alive; i++) {
    const q = deck[i];
    ui.hud("Round", `${i + 1} of ${deck.length}`);
    const start = q.min + Math.round(((q.max - q.min) / 2) / q.step) * q.step;
    const fb = h("div", { class: "feedback" });
    const guesses = new Map();
    let panel, look;
    if (party) {
      const status = statusRow();
      const bar = timerBar();
      panel = h("div", { class: "panel" }, bar.el,
        h("div", { class: "meta" }, subjectMeta(q.s)),
        h("p", { class: "question" }, q.q),
        h("p", { class: "explain" }, `Somewhere between ${fmt(q.min, q)} and ${fmt(q.max, q)}. Dial it in on your phone.`),
        status, fb);
      addArt(panel, q.q, q.s); quizSide(panel, players);
      ui.body.replaceChildren(panel);
      look = dress(panel, "close-call", { players, q, fmt });
      const ans = await collect(players, { kind: "number", q: q.q, min: q.min, max: q.max, step: q.step, value: start, unit: q.unit || "", year: !!q.year }, { ms: MS, status, bar });
      for (const p of players) { const a = ans.get(p.id); if (a && Number.isFinite(Number(a.value))) guesses.set(p.id, Number(a.value)); }
    } else {
      const out = h("output", {}, fmt(start, q));
      const range = h("input", { type: "range", min: q.min, max: q.max, step: q.step, value: start, "aria-label": "Your guess" });
      const set = (v) => { range.value = Math.min(q.max, Math.max(q.min, v)); out.textContent = fmt(Number(range.value), q); };
      range.oninput = () => set(Number(range.value));
      const big = Math.max(q.step, Math.round((q.max - q.min) / 20 / q.step) * q.step);
      const nudges = [-big, -q.step, q.step, big].map((d) =>
        h("button", { type: "button", onclick: () => set(Number(range.value) + d) }, (d > 0 ? "+" : "−") + fmt(Math.abs(d), { ...q, unit: "", year: false })));
      const lock = h("button", { class: "btn" }, "Lock it in");
      panel = h("div", { class: "panel" },
        h("div", { class: "meta" }, subjectMeta(q.s)),
        h("p", { class: "question" }, q.q),
        h("div", { class: "estimate" }, out, range,
          h("div", { class: "range-ends" }, h("span", {}, fmt(q.min, q)), h("span", {}, fmt(q.max, q))),
          h("div", { class: "nudge" }, nudges)),
        fb,
        h("div", { class: "btn-row" }, lock));
      addArt(panel, q.q, q.s); quizSide(panel, players);
      ui.body.replaceChildren(panel);
      look = dress(panel, "close-call", { players, q, fmt });
      range.focus({ preventScroll: true });
      await new Promise((res) => (lock.onclick = res));
      lock.parentElement.remove();
      range.disabled = true;
      nudges.forEach((b) => (b.disabled = true));
      guesses.set(players[0].id, Number(range.value));
    }
    if (!life.alive) return;
    revealFor(panel, { answer: fmt(q.a, q), question: q.q, why: q.why,
      verdict: party ? null : () => { const g = guesses.get(players[0].id), pts = players[0].last; return { good: pts >= 70, word: `You said ${fmt(g, q)}`, pts: "+" + pts }; } });
    const ptsFor = (g) => g == null ? 0 : tens(100 * Math.max(0, 1 - Math.abs(g - q.a) / q.tol));
    for (const p of players) {
      const pts = ptsFor(guesses.get(p.id));
      if (pts === 100) p.bulls++;
      p.score += pts;
      p.last = pts;
    }
    if (party) {
      fb.textContent = `The answer is ${fmt(q.a, q)}.`;
      // Closest guess within 30% of the answer counts as a right answer for the game show effects.
      const best = Math.max(0, ...players.map((p) => p.last));
      fb.className = "feedback " + (best >= 70 ? "good" : "bad");
      const ranked = players.slice().sort((a, b) => Math.abs((guesses.get(a.id) ?? 1e15) - q.a) - Math.abs((guesses.get(b.id) ?? 1e15) - q.a));
      panel.append(h("table", { class: "scoreboard" }, ranked.map((p) => h("tr", {},
        h("td", {}, h("span", { class: "token-dot", style: { "--c": `var(${p.color})`, display: "inline-block", marginRight: "8px" } }), p.name),
        h("td", {}, guesses.has(p.id) ? fmt(guesses.get(p.id), q) : "no guess"),
        h("td", {}, `+${p.last}`)))));
    } else {
      const g = guesses.get(players[0].id), pts = players[0].last;
      fb.className = "feedback " + (pts >= 70 ? "good" : pts === 0 ? "bad" : "");
      fb.textContent = `The answer is ${fmt(q.a, q)}. You said ${fmt(g, q)}. +${pts}`;
    }
    if (look) look.data = { guesses, line: closest(players, guesses, q, party) };
    scoreHud(ui, players);
    phoneWait("Next question coming up…");
    await nextOrAuto(panel, players, i + 1 < deck.length ? "Next" : "Final scores", 6000);
  }
  if (!life.alive) return;
  const b = players[0].bulls;
  finish(ui.body, game, players, {
    lines: party ? [] : [b ? `${b} bullseye${b === 1 ? "" : "s"}!` : "No bullseyes this time."],
    onAgain: () => play(root, game),
  });
}
