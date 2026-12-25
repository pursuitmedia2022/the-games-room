// The answer reveal (Kevin 2026-12-06): after a trivia question the question and answer tiles make way for the answer,
// the question in small, and "Did you know?" facts, in the same spot and the same fonts and sizes as the question page.
// The picture stays exactly where it was. Games register what to show with revealFor(el, info) when they ask the
// question; nextOrAuto() calls applyReveal() just before it waits, by which time the verdict text is final.
import { h } from "./util.js";
import { factsFor } from "../data/facts.js";
import { refreshSide } from "./qside.js";
import { nameChipEl } from "./players.js";

const TICK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CROSS = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6.5 6.5l7 7M13.5 6.5l-7 7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>';

/* Did-you-know icons (Kevin 2026-12-08): a small gold line icon per fact, picked from what the fact is about. */
const G = 'fill="none" stroke="#e2c07f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const ICONS = {
  bulb: `<path ${G} d="M11.5 20.5c-2.4-1.8-3.8-4.3-3.8-7.2A8.3 8.3 0 0 1 16 5a8.3 8.3 0 0 1 8.3 8.3c0 2.9-1.4 5.4-3.8 7.2V23h-9v-2.5zM12.5 26.5h7M16 9.5a3.8 3.8 0 0 0-3.8 3.8"/>`,
  star: `<path ${G} d="M16 4.5l3.4 7 7.6 1.1-5.5 5.4 1.3 7.6L16 22l-6.8 3.6 1.3-7.6L5 12.6l7.6-1.1z"/>`,
  hourglass: `<path ${G} d="M9 4.5h14M9 27.5h14M10.5 4.5c0 6 5.5 7.5 5.5 11.5S10.5 21.5 10.5 27.5M21.5 4.5c0 6-5.5 7.5-5.5 11.5s5.5 5.5 5.5 11.5M13 24.5h6"/>`,
  pin: `<path ${G} d="M16 28s-8-8.3-8-14a8 8 0 0 1 16 0c0 5.7-8 14-8 14z"/><circle cx="16" cy="14" r="3" ${G}/>`,
  trophy: `<path ${G} d="M10 5h12v7a6 6 0 0 1-12 0zM10 8H6c0 4 2 6 4.5 6.5M22 8h4c0 4-2 6-4.5 6.5M16 18v5M11 27h10M12.5 23h7v4h-7z"/>`,
  note: `<path ${G} d="M12 23V7l13-3v16"/><circle cx="9" cy="23" r="3.2" ${G}/><circle cx="22" cy="20" r="3.2" ${G}/>`,
  film: `<rect x="5" y="9" width="22" height="16" rx="2" ${G}/><path ${G} d="M5 9l20-5 1 4M10 7.7l2.6 3.2M16 6.2l2.6 3.2M22 4.7l2.6 3.2"/>`,
  flask: `<path ${G} d="M13 4.5h6M14 4.5v8L7.5 24.5a2 2 0 0 0 1.8 3h13.4a2 2 0 0 0 1.8-3L18 12.5v-8M10.5 19h11"/>`,
  number: `<path ${G} d="M7 26V14M13 26V8M19 26V17M25 26V5M4.5 26.5h23"/>`,
  book: `<path ${G} d="M16 8c-3-2-7-2.5-11-2v19c4-.5 8 0 11 2 3-2 7-2.5 11-2V6c-4-.5-8 0-11 2zM16 8v19"/>`,
  crown: `<path ${G} d="M5 23l-1-13 7 6 5-9 5 9 7-6-1 13zM6 27h20"/>`,
};
const RULES = [
  ["trophy", /\b(won|wins|winning|champion\w*|title|medal|record|gold|olympic\w*|cup|trophy|award\w*|oscar\w*|grammy\w*|prize)\b/i],
  ["note", /\b(song|songs|album|single|band|sang|sings|singer|music\w*|chart|hit|lyric\w*|guitar|piano|orchestra|opera|tune)\b/i],
  ["film", /\b(film|films|movie|movies|director|directed|actor|actress|starred|stars|episode|series|tv|television|sequel|cast|screen)\b/i],
  ["crown", /\b(king|queen|emperor|empress|prince|princess|royal|throne|crowned|reign\w*|pharaoh|monarch)\b/i],
  ["hourglass", /\b(1\d{3}s?|20\d\ds?|centur\w+|years? (old|ago)|ancient|era|dynasty|bc|ad)\b/i],
  ["flask", /\b(atom\w*|cell\w*|chemical|element|molecule\w*|planet\w*|species|gene\w*|scien\w+|discovered|invented|invent\w+|energy|gravity|oxygen|carbon|dna)\b/i],
  ["book", /\b(book|books|novel|wrote|written|author|poem|poet|play|playwright|word|words|name|named|means|meaning|language|latin|greek)\b/i],
  ["pin", /\b(city|cities|country|countries|island\w*|capital|river|mountain\w*|ocean|sea|lake|continent|border\w*|state|town|desert|coast)\b/i],
  ["number", /\b(\d[\d,.]*|million|billion|thousand|hundred|percent|largest|biggest|smallest|tallest|longest|highest|fastest|most)\b/i],
];
function factIcon(text, i, used) {
  const plain = String(text).replace(/<[^>]+>/g, "");
  const hit = RULES.find(([k, re]) => !used.has(k) && re.test(plain)) || RULES.find(([, re]) => re.test(plain));
  const k = hit ? hit[0] : ["star", "bulb", "star"][i] || "bulb";
  used.add(k);
  const el = h("i", { class: "rv-ico", "aria-hidden": "true" });
  el.innerHTML = `<svg viewBox="0 0 32 32">${ICONS[k]}</svg>`;
  return el;
}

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
  // Kevin 2026-12-08: say what the player picked ("You said Pink"), never a bare "Wrong" above the answer.
  const wb = src.querySelector(".answer.wrong");
  let picked = wb?.querySelector(".label")?.textContent;
  if (wb && picked == null) { const c = wb.cloneNode(true); c.querySelectorAll(".key, .achip, svg").forEach((k) => k.remove()); picked = c.textContent; }
  picked = picked?.replace(/^[^\p{L}\p{N}]+/u, "").trim();
  const word = good ? "You got it" : /^time/i.test(t) ? "Time's up" : picked ? `You said ${picked}` : /^(close|nearly|so close)/i.test(t) ? "So close" : "Not this time";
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
  // Kevin 2026-12-08: "THE ANSWER WAS" comes first, then the answer, then how it went: a "You said ..." line (solo)
  // or a row of the players' named chips with ticks and crosses (party).
  let good = false, how = null;
  if (party) {
    const who = src.querySelector(".round-line")?._who || [];
    if (who.length) how = h("div", { class: "rv-who" }, who.map(({ p, ok }, i) => {
      const c = nameChipEl(p, "rv-pc " + (ok ? "good" : "bad"));
      c.style.setProperty("--d", (0.6 + i * 0.08) + "s");
      const m = h("i", {}); m.innerHTML = ok ? TICK : CROSS; c.append(m);
      c.setAttribute("aria-hidden", "false"); c.setAttribute("aria-label", `${p.name} ${ok ? "right" : "wrong"}`);
      return c;
    }));
    else {
      const v = src.querySelector(".round-line .verdict");
      if (v) how = h("div", { class: "meta rv-how" }, v.textContent);
    }
  } else {
    const s = typeof info.verdict === "function" ? info.verdict() : soloVerdict(src);
    if (s) {
      good = s.good;
      const mark = h("i", { class: "rv-mark " + (s.good ? "good" : "bad") }); mark.innerHTML = s.good ? TICK : CROSS;
      how = h("div", { class: "meta rv-how" }, h("span", { class: "rv-ok " + (s.good ? "good" : "bad") }, mark, s.word, s.pts ? h("b", {}, s.pts) : null));
    }
  }
  const head = h("div", { class: "meta rv-head" }, good ? "The answer is" : "The answer was");
  const facts = factsFor(info.key || info.question, info.why);
  // Extra notes the game added (e.g. "Out: Ann, Ben.") stay with the reveal.
  const notes = [...src.querySelectorAll(".explain, .scoreboard")].filter((n) => !info.before.has(n) && !n.closest(".feedback") && !n.closest(".rv"));
  const box = h("div", { class: "rv" },
    head,
    h("p", { class: "question rv-a" }, info.answer),
    how,
    info.question ? h("p", { class: "rv-q" }, info.question) : null,
    facts.length ? h("div", { class: "rv-rule" }) : null,
    facts.length ? h("div", { class: "meta rv-dyk" }, "Did you know?") : null,
    facts.length ? h("ul", { class: "rv-facts" }, (() => { const used = new Set(); return facts.map((f, i) => h("li", {}, factIcon(f, i, used), h("span", {}, f))); })()) : null,
    notes.length ? h("div", { class: "rv-notes" }, notes) : null);
  host.classList.add("rv-on");
  host.append(box);
  src.classList.add("rv-shown");
  return box;
}
