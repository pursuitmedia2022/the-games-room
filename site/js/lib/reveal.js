// The answer reveal (Kevin 2026-12-06): after a trivia question the question and answer tiles make way for the answer,
// the question in small, and "Did you know?" facts, in the same spot and the same fonts and sizes as the question page.
// The picture stays exactly where it was. Games register what to show with revealFor(el, info) when they ask the
// question; nextOrAuto() calls applyReveal() just before it waits, by which time the verdict text is final.
import { h } from "./util.js";
import { factsFor } from "../data/facts.js";
import { refreshSide } from "./qside.js";

const TICK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CROSS = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6.5 6.5l7 7M13.5 6.5l-7 7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>';

/** Marks el as a trivia question that gets the reveal. info = { answer, question, why?, key? } (key = facts lookup, defaults to question). */
export function revealFor(el, info) {
  if (!el || !info) return;
  el.classList.add("rv-src");
  // Notes the game adds after this point (e.g. "Out: Ann, Ben.", Close Call's guesses table) move onto the reveal.
  el._rv = { ...info, before: new Set(el.querySelectorAll(".explain, .scoreboard")) };
}

/** The solo verdict, read from the game's own feedback line ("Correct! +23", "Time's up…", "Wrong…"). */
function soloVerdict(src) {
  const fbs = [...src.querySelectorAll(".feedback")].filter((f) => f.textContent.trim());
  const fb = fbs[fbs.length - 1];
  if (!fb) return null;
  const t = (fb.firstChild?.textContent || fb.textContent).trim();
  const good = fb.classList.contains("good") || /^correct/i.test(t);
  const pts = (t.match(/\+\s?[\d,]+/) || [""])[0].replace(/\s/g, "");
  const word = good ? "Correct" : /^time/i.test(t) ? "Time's up" : /^(close|nearly|so close)/i.test(t) ? "Close" : "Wrong";
  return { good, word, pts };
}

/** Swaps the question and answers for the reveal. Safe to call on anything: does nothing without revealFor(). */
export function applyReveal(container) {
  if (!container) return null;
  const src = container.classList?.contains("rv-src") ? container : container.closest?.(".rv-src") || container.querySelector?.(".rv-src");
  if (!src || !src._rv || src.querySelector(":scope .rv")) return null;
  refreshSide(src); // the score has changed by now
  const info = src._rv;
  const qEl = src.querySelector(".question");
  const host = qEl ? qEl.parentElement : src;
  const party = !!src.querySelector(".round-line") || !!document.querySelector(".grail-who .who[data-pid]");
  let head;
  if (party) {
    const v = src.querySelector(".round-line .verdict");
    head = h("div", { class: "meta rv-head" }, v ? v.textContent : "");
  } else {
    const s = typeof info.verdict === "function" ? info.verdict() : soloVerdict(src);
    head = h("div", { class: "meta rv-head" });
    if (s) {
      const mark = h("i", { class: "rv-mark " + (s.good ? "good" : "bad") }); mark.innerHTML = s.good ? TICK : CROSS;
      head.append(h("span", { class: "rv-ok " + (s.good ? "good" : "bad") }, mark, s.word, s.pts ? h("b", {}, s.pts) : null));
    }
  }
  const facts = factsFor(info.key || info.question, info.why);
  // Extra notes the game added (e.g. "Out: Ann, Ben.") stay with the reveal.
  const notes = [...src.querySelectorAll(".explain, .scoreboard")].filter((n) => !info.before.has(n) && !n.closest(".feedback") && !n.closest(".rv"));
  const box = h("div", { class: "rv" },
    head,
    h("p", { class: "question rv-a" }, info.answer),
    info.question ? h("p", { class: "rv-q" }, info.question) : null,
    facts.length ? h("div", { class: "rv-rule" }) : null,
    facts.length ? h("div", { class: "meta rv-dyk" }, "Did you know?") : null,
    facts.length ? h("ul", { class: "rv-facts" }, facts.map((f) => h("li", {}, h("span", {}, f)))) : null,
    notes.length ? h("div", { class: "rv-notes" }, notes) : null);
  host.classList.add("rv-on");
  host.append(box);
  src.classList.add("rv-shown");
  return box;
}
