// Shared screens used by every game: header/HUD, intro with subject picker, results, multiple choice.
import { h, shuffle, recordScore, getPref, setPref } from "./util.js";
import { SUBJECTS } from "../data/subjects.js";

/** Builds the game frame. Returns { body, hud(name, value, hot) , clearHud() }. */
export function shell(root, game) {
  root.replaceChildren();
  const hud = h("div", { class: "hud" });
  const body = h("div");
  root.append(
    h("div", { class: "game-head" },
      h("a", { class: "back", href: "#/" }, "← Games"),
      h("h2", {}, game.emoji + " " + game.name),
      hud),
    body);
  const pills = {};
  return {
    body,
    hud(name, value, hot = false) {
      if (!pills[name]) { pills[name] = h("span", { class: "pill" }); hud.append(pills[name]); }
      pills[name].textContent = `${name} ${value}`;
      pills[name].classList.toggle("hot", hot);
    },
    clearHud() { hud.replaceChildren(); for (const k in pills) delete pills[k]; },
  };
}

/** Intro panel. subjects: true to show the subject picker. Resolves with the chosen subject id. */
export function intro(body, game, { rules = [], subjects = false } = {}) {
  return new Promise((resolve) => {
    let chosen = getPref("subject:" + game.id, "mixed");
    if (!SUBJECTS.some((s) => s.id === chosen)) chosen = "mixed";
    const chips = subjects
      ? h("div", { class: "subject-row", role: "group", "aria-label": "Subject" },
          SUBJECTS.map((s) => {
            const b = h("button", { class: "chip", "aria-pressed": String(s.id === chosen), onclick: () => {
              chosen = s.id;
              chips.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
            } }, `${s.emoji} ${s.name}`);
            return b;
          }))
      : null;
    body.replaceChildren(h("div", { class: "panel intro" },
      h("p", { class: "question" }, game.blurb),
      rules.length ? h("ul", {}, rules.map((r) => h("li", {}, r))) : null,
      subjects ? h("div", { class: "meta" }, "Pick a subject") : null,
      chips,
      h("div", { class: "btn-row" },
        h("button", { class: "btn", autofocus: true, onclick: () => {
          if (subjects) setPref("subject:" + game.id, chosen);
          resolve(chosen);
        } }, "Start"))));
  });
}

/** Result panel. Records the score and offers Play again. */
export function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["--game-1", "--game-2", "--game-3", "--game-4", "--game-5", "--game-7"];
  const box = h("div", { class: "confetti", "aria-hidden": "true" },
    Array.from({ length: 80 }, () => h("i", { style: {
      left: Math.random() * 100 + "vw",
      background: `var(${colors[Math.floor(Math.random() * colors.length)]})`,
      animationDuration: 1.6 + Math.random() * 1.6 + "s",
      animationDelay: Math.random() * 0.4 + "s",
    } })));
  document.body.append(box);
  setTimeout(() => box.remove(), 4000);
}

export function results(body, game, score, { lines = [], onAgain } = {}) {
  const rec = recordScore(game.id, score);
  if (rec.newBest && rec.games > 1) confetti();
  body.replaceChildren(h("div", { class: "panel result" },
    h("div", { class: "meta" }, "Final score"),
    h("div", { class: "big-score" }, score),
    rec.newBest && rec.games > 1 ? h("p", { class: "new-best" }, "New personal best!")
      : h("p", { class: "explain" }, `Your best: ${rec.best}`),
    lines.map((l) => h("p", { class: "explain" }, l)),
    h("div", { class: "btn-row", style: { justifyContent: "center" } },
      h("button", { class: "btn", onclick: onAgain }, "Play again"),
      h("a", { class: "btn secondary", href: "#/", style: { textDecoration: "none" } }, "All games"))));
}

/**
 * Shows one multiple-choice question. q = { q, a, w: [...], why? }.
 * Resolves with { correct, picked } after the player answers, or { correct:false, timeout:true } if stop() is called.
 */
export function askChoice(container, q, { meta = "", big = false, options } = {}) {
  let done = false;
  let resolveFn;
  const opts = options || shuffle([q.a, ...q.w]);
  const fb = h("div", { class: "feedback" });
  const buttons = opts.map((o, i) => {
    const b = h("button", { class: "answer", onclick: () => choose(o) }, big ? null : h("span", { class: "key", "aria-hidden": "true" }, "ABCD"[i] || ""), h("span", { class: "label" }, o));
    b.dataset.value = o;
    return b;
  });
  // Keyboard: 1-4 or A-D picks an answer.
  const onKey = (e) => {
    if (done || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    const i = "1234".includes(k) && k ? Number(k) - 1 : "abcd".includes(k) && k ? "abcd".indexOf(k) : -1;
    if (i >= 0 && buttons[i]) { e.preventDefault(); choose(opts[i]); }
  };
  window.addEventListener("keydown", onKey);
  if (meta) container.append(h("div", { class: "meta" }, meta));
  container.append(
    h("p", { class: "question" }, q.q),
    h("div", { class: "answers" + (big ? " big" : "") }, buttons),
    fb);
  function reveal(picked) {
    window.removeEventListener("keydown", onKey);
    buttons.forEach((b) => {
      b.disabled = true;
      if (b.dataset.value === q.a) b.classList.add("correct");
      else if (b.dataset.value === picked) b.classList.add("wrong");
    });
  }
  function choose(o) {
    if (done) return;
    done = true;
    const correct = o === q.a;
    reveal(o);
    fb.className = "feedback " + (correct ? "good" : "bad");
    fb.textContent = correct ? "Correct!" : `The answer is ${q.a}.`;
    if (q.why) fb.append(h("div", { class: "explain" }, q.why));
    resolveFn({ correct, picked: o });
  }
  const promise = new Promise((r) => (resolveFn = r));
  promise.stop = () => {
    if (done) return;
    done = true;
    reveal(null);
    fb.className = "feedback bad";
    fb.textContent = `Time's up. The answer is ${q.a}.`;
    if (q.why) fb.append(h("div", { class: "explain" }, q.why));
    resolveFn({ correct: false, timeout: true });
  };
  return promise;
}

/** Waits for a "Next" click (or Enter). */
export function nextButton(container, label = "Next") {
  return new Promise((resolve) => {
    const b = h("button", { class: "btn", onclick: () => resolve() }, label);
    container.append(h("div", { class: "btn-row" }, b));
    b.focus({ preventScroll: true });
  });
}
