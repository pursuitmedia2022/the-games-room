// One round of input for every player, solo (TV controls) or party (phones), with the same result shape:
// Map(playerId -> { value, left, ok }), where left = ms remaining on the clock when they answered.
import { h, shuffle, countdown, lifecycle } from "./util.js";
import { railWho } from "./rail.js";
import { answerChip } from "./chips.js";
import { askChoice } from "./ui.js";
import { collect, isParty } from "./party.js";
import { addArt, addAnswerIcons } from "./comic.js";
import { revealFor } from "./reveal.js";
import { quizSide } from "./qside.js";
import { dress } from "./looks.js";
import { think } from "./rivals.js";

// On a wide screen the row moves onto the table rail, where each player is their named chip sitting on the line.
const statusRow = () => { const el = h("div", { class: "who-row", "aria-label": "Who has answered" }); queueMicrotask(() => railWho(el)); return el; };

/**
 * Multiple choice. q = { q, a, w, why }. Options are shuffled unless given.
 * Solo uses the clickable answers; party shows the answers on the TV and takes picks from phones.
 * look: { id, ... } puts the question on its game's own stage on a wide screen (lib/looks.js).
 * cpu(p, options): what a computer player picks (lib/rivals.js), within cpuMs.
 * art: the comic picture's subject (defaults to q.s), or false for no picture. artText: words to pick the picture from (defaults to q.q).
 */
export async function choiceRound(players, container, q, { meta = "", ms = 0, bar, big = false, options, life, onAnswer, onBuzz, until, art, artText, phone, reveal = true, side, look, cpu, cpuMs = ms } = {}) {
  const opts = options || shuffle([q.a, ...q.w]);
  // The answer reveal (lib/reveal.js) takes over this spot once the game calls nextOrAuto.
  if (reveal) revealFor(container, { answer: q.a, question: q.q, why: q.why, key: q.key });
  const out = new Map();
  const picture = () => { if (art === false) return; addArt(container, artText || q.q, art || q.s || "mixed", q.a, q.w || []); addAnswerIcons(container); quizSide(container, players, side); if (look) dress(container, look.id, { ...look, players, odd: q.a, why: q.why }); };
  if (!isParty(players)) {
    const ask = askChoice(container, q, { meta, big, options: opts });
    picture();
    const t = ms ? countdown(ms, (l) => bar && bar.set(l / ms), () => ask.stop()) : null;
    if (t && life) life.track(t);
    if (until) until.then(() => ask.stop());
    const bots = cpu ? think(players, cpuMs, (p) => cpu(p, opts), { onAnswer }) : null;
    const r = await ask;
    const left = t ? t.left() : 0;
    t && t.stop();
    out.set(players[0].id, { value: r.picked, left, ok: r.correct });
    onAnswer && !r.timeout && onAnswer(players[0].id, r.picked, left);
    if (bots) for (const [pid, a] of bots.done()) out.set(pid, { ...a, ok: a.value === q.a });
    return out;
  }
  // Party
  if (meta) container.append(h("div", { class: "meta" }, meta));
  const buttons = opts.map((o, i) => {
    const b = h("div", { class: "answer static" }, big ? null : answerChip(i, "key"), h("span", { class: "label" }, o));
    b.dataset.value = o;
    return b;
  });
  const status = statusRow();
  const fb = h("div", { class: "feedback" });
  container.append(h("p", { class: "question" }, q.q), h("div", { class: "answers" + (big ? " big" : "") }, buttons), status, fb);
  picture();
  const answers = await collect(players, { kind: "choice", q: q.q, options: opts, big, ...(typeof phone === "function" ? phone() : phone || {}) }, { ms, status, bar, onAnswer, onBuzz, until, cpu: cpu && ((p) => cpu(p, opts)), pace: { ms: cpuMs } });
  buttons.forEach((b) => b.dataset.value === q.a && b.classList.add("correct"));
  for (const p of players) {
    const a = answers.get(p.id);
    out.set(p.id, a ? { value: a.value, left: a.left, ok: a.value === q.a } : { value: null, left: 0, ok: false });
  }
  fb.textContent = `The answer is ${q.a}.`;
  if (q.why) fb.append(h("div", { class: "explain" }, q.why));
  return out;
}

/**
 * Two-way pick: kind "tf" (Truth / Lie, value true/false) or "lr" (left / right, value "l"/"r").
 * Solo: the TV's two big buttons and the ← → keys. Returns the same Map shape; ok is filled by the caller.
 */
export async function binaryRound(players, { kind, left: L, right: R, labels, ms, bar, life, status, q }) {
  const values = kind === "tf" ? [true, false] : ["l", "r"];
  if (!isParty(players)) {
    const v = await new Promise((resolve) => {
      const t = ms ? countdown(ms, (l) => bar && bar.set(l / ms), () => done(null)) : null;
      if (t && life) life.track(t);
      function done(val) { t && t.stop(); window.removeEventListener("keydown", key); resolve({ value: val, left: t ? t.left() : 0 }); }
      function key(e) {
        if (e.key === "ArrowLeft") { e.preventDefault(); done(values[0]); }
        if (e.key === "ArrowRight") { e.preventDefault(); done(values[1]); }
      }
      window.addEventListener("keydown", key);
      L.onclick = () => done(values[0]);
      R.onclick = () => done(values[1]);
    });
    return new Map([[players[0].id, v]]);
  }
  [L, R].forEach((b) => b.classList.add("static"));
  const answers = await collect(players, kind === "tf" ? { kind: "tf", q } : { kind: "lr", q, l: labels[0], r: labels[1] }, { ms, status, bar });
  const out = new Map();
  for (const p of players) out.set(p.id, answers.get(p.id) || { value: null, left: 0 });
  return out;
}

export { statusRow };
export const lifeOf = lifecycle;
