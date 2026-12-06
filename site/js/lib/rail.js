// The table rail along the bottom of every game on a wide screen (Kevin 2026-12-06, copied from Motive's rail):
// one thin gold line that curves down into the bottom corners, with the round/score captions on the left,
// the subject printed on the felt in the middle and the timer as a gold ring on the right. All captions are the
// same small spaced-out gold Games Room lettering, on one line. Narrow screens keep the old header pills.
import { h, clock } from "./util.js";
import { subjectIconSvg, subjectName } from "../data/subjects.js";

const WIDE = "(min-width: 901px) and (min-height: 520px)";
let el = null, ringTimer = 0;

export const railOn = () => matchMedia(WIDE).matches && !document.documentElement.classList.contains("phone");

function build() {
  el = h("div", { class: "grail" });
  el.innerHTML = '<svg class="grail-line" viewBox="0 0 1600 200" preserveAspectRatio="none" aria-hidden="true"><path d="M26 196 Q26 72 150 64 H1450 Q1574 72 1574 196" fill="none" stroke="#d4b07a" stroke-opacity=".7" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>'
    + '<div class="grail-who" aria-label="Who has answered"></div><div class="grail-l"></div><div class="grail-m"></div>'
    + '<div class="grail-next"></div><div class="grail-r" role="timer" aria-label="Time left"><svg viewBox="0 0 70 70" aria-hidden="true"><circle cx="35" cy="35" r="30" fill="rgba(0,0,0,.25)" stroke="rgba(226,192,127,.25)" stroke-width="4"/>'
    + '<circle class="arc" cx="35" cy="35" r="30" fill="none" stroke="#e2c07f" stroke-width="4" stroke-dasharray="188.5 188.5" transform="rotate(-90 35 35)"/></svg><b></b></div>';
  document.body.append(el);
  document.body.classList.add("has-rail");
  clock.onBar = (frac, left) => {
    const r = el && el.querySelector(".grail-r");
    if (!r) return;
    r.classList.add("on");
    r.classList.toggle("low", frac < 0.25);
    r.querySelector(".arc").setAttribute("stroke-dasharray", `${(188.5 * Math.max(0, Math.min(1, frac))).toFixed(1)} 188.5`);
    const n = String(Math.ceil(left / 1000));
    const b = r.querySelector("b");
    if (b.textContent !== n) b.textContent = n;
    clearTimeout(ringTimer);
    ringTimer = setTimeout(() => r.classList.remove("on"), 600);
  };
}

/** The rail (built on first use). Returns null on narrow screens. */
export function rail() {
  if (!railOn()) return null;
  if (!el || !el.isConnected) build();
  return el;
}

/** Puts the game's HUD (Round / Score / Lives captions) on the left of the rail. */
export function railHud(hud) {
  const r = rail();
  if (!r) return false;
  r.querySelector(".grail-l").replaceChildren(hud);
  return true;
}

/** Moves a "who has answered" row onto the rail line (the players' named chips sit on it). */
export function railWho(row) {
  const r = rail();
  if (!r || !row) return false;
  row.classList.add("on-rail");
  r.querySelector(".grail-who").replaceChildren(row);
  return true;
}

/** Puts the Next button row at the right end of the rail (where the timer ring sits while the question runs). */
export function railNext(row) {
  const r = rail();
  if (!r) return false;
  r.querySelector(".grail-next").replaceChildren(row);
  return true;
}

/** Shows the subject (or none) in the middle of the rail. */
export function railSubject(id) {
  const r = el && el.isConnected ? el : null;
  if (!r) return;
  const m = r.querySelector(".grail-m");
  if (!id) { m.replaceChildren(); m.dataset.subject = ""; return; }
  if (m.dataset.subject === id) return;
  m.dataset.subject = id;
  const icon = h("span", { class: "grail-icon" });
  icon.innerHTML = subjectIconSvg(id);
  m.replaceChildren(icon, h("span", {}, subjectName(id)));
}

function remove() {
  if (el) el.remove();
  el = null;
  clock.onBar = null;
  document.body.classList.remove("has-rail");
}
window.addEventListener("gamesroom:leave", remove);
