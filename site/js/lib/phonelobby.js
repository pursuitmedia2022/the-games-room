// The lobby on a sideways phone (Kevin 2026-12-30, "Tiles"): a big logo with Start, restart and "?" under it on the left; on the
// right one line about the game, a tile for each choice (a tap goes on to the next answer) and the high scores.
// Every game draws the same lobby as on the TV (ui.js intro, Final Reel's renderSetup). This moves the logo and the buttons across and
// makes the tiles from the choices it finds, so a new game's lobby needs nothing extra. The real choices stay on the page, hidden,
// and a tile presses them. main.js fitLobby calls it after every change; it only touches the page when something is different.
import { h } from "./util.js";

const TROPHY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5H3.5c0 3 1.3 5 3.8 5.2M17 5h3.5c0 3-1.3 5-3.8 5.2M12 14v4M8.5 20.5h7M10 18h4"/></svg>';
// Final Reel's short words, said in full on a tile. Its Sound choice is left out: the corner menu has it.
const SAY = { "Quick · 3": "Quick game", "Full · 6": "Full game", Off: "No timer", "20s": "20 seconds", "30s": "30 seconds" };
const NAME = { "Game length": "Length", "Answer timer": "Timer", Difficulty: "Questions" };

let sheet = ""; // "scores" or "players" while that page is open over the tiles; Final Reel draws its lobby again after every tap

/** The choices in this lobby: { label, list: [{ text, small, el, on }] }. */
function choices(g) {
  const one = (label, els, on, text = (e) => e.textContent.trim()) => ({ label, list: [...els].map((el) => ({ el, on: on(el), text: text(el), small: el.querySelector("small")?.textContent || "" })) });
  const pressed = (e) => e.getAttribute("aria-pressed") === "true", out = [];
  for (const o of g.querySelectorAll(".lsub .tg-opt, .lsub .dd-mode, .lsub .fr-opt")) {
    if (o.matches(".tg-opt")) out.push(one(o.querySelector(".lbl").textContent, o.querySelectorAll("button"), pressed));
    else if (o.matches(".dd-mode")) out.push(one(o.getAttribute("aria-label") || "", o.querySelectorAll("button"), pressed, (e) => (e.querySelector("b") || e).textContent.trim()));
    else if (!o.querySelector('[data-k="sound"]')) { const n = o.querySelector("span").textContent; out.push(one(NAME[n] || n, o.querySelectorAll("button"), (e) => e.classList.contains("on"), (e) => SAY[e.textContent.trim()] || e.textContent.trim())); }
  }
  return out;
}

const label = (t, more) => h("span", { class: "pl-lb" }, h("span", {}, t), more ? h("i", { "aria-hidden": "true" }, more) : null);

function build(g) {
  const logo = g.querySelector(".lhead .intro-logo, .lhead .intro-title"), row = g.querySelector(".lsub .btn-row"), lead = g.querySelector(".lhead .lead");
  if (!logo || !row) return null;
  const home = [logo, row].map((el) => { const mark = document.createComment(""); el.before(mark); return [el, mark]; });
  // Final Reel's TV lobby has no "?"; its phone one does, like every other game's (games/final-reel.js "howto")
  const ask = g.matches(".fr-lobby") ? h("button", { type: "button", class: "lobby-howto", "data-f": "", "data-a": "howto", "aria-label": "How to play", title: "How to play" }, "?") : null;
  if (ask) row.append(ask);
  const face = g.querySelector(".lsub .subject-row, .lsub .lc-castpick"), tiles = h("div", { class: "pl-tiles" }), scores = h("button", { type: "button", class: "pl-tile pl-scores", onclick: () => open(g, "scores") });
  const pick = face && h("div", { class: "pl-tile pl-pick" }, label(face.matches(".subject-row") ? "Subject" : "Up to 3"), h("b", { class: "pl-val" }));
  if (face) { const mark = document.createComment(""); face.before(mark); home.push([face, mark]); pick.append(face); face.addEventListener("click", () => phoneLobby(g)); }
  const note = g.querySelector(".lsub .drink-note"), page = h("div", { class: "pl-page" }), stack = h("div", { class: "pl-stack" }, h("p", { class: "pl-say" }, lead?.dataset.short || lead?.textContent || ""), pick, tiles, scores, note ? h("p", { class: "pl-note" }, note.textContent) : null);
  const left = h("div", { class: "pl-left" }, h("div", { class: "pl-logo" }, logo), row), right = h("div", { class: "pl-right" }, stack, page);
  g.classList.add("pl"); g.append(left, right);
  g._pl = { left, right, stack, tiles, scores, page, pick, face, logo, was: {}, undo() { home.forEach(([el, mark]) => mark.replaceWith(el)); ask?.remove(); left.remove(); right.remove(); logo.style.width = ""; g.classList.remove("pl"); g._pl = null; } };
  return g._pl;
}

function open(g, which) { sheet = which; phoneLobby(g); }

/** Lay this lobby out for a sideways phone, or put it back. */
export function phoneLobby(g, on = true) {
  if (!on) return g._pl?.undo();
  if (!g.isConnected) return;
  const P = g._pl || build(g);
  if (!P) return;
  const same = (key, now) => { const s = JSON.stringify(now), y = P.was[key] === s; P.was[key] = s; return y; };

  // the tiles
  const list = choices(g), who = g.querySelector(".fr-lwho");
  if (!who && sheet === "players") sheet = "";
  if (!same("tiles", [list.map((c) => [c.label, c.list.map((x) => [x.text, x.on])]), who?.textContent, who && [...who.querySelectorAll(".pchip")].map((x) => x.innerHTML.length)])) {
    const all = list.map((c, i) => {
      const at = Math.max(0, c.list.findIndex((x) => x.on)), cur = c.list[at];
      return h("button", { type: "button", class: "pl-tile", "aria-label": `${c.label}: ${cur.text}. Tap to change.`, onclick: () => { const l = choices(g)[i].list; l[(Math.max(0, l.findIndex((x) => x.on)) + 1) % l.length].el.click(); phoneLobby(g); } },
        label(c.label.replace(/\?$/, ""), "›"), h("b", { class: "pl-val" }, cur.text), cur.small ? h("small", {}, cur.small) : null);
    });
    if (who) {
      const chips = [...who.querySelectorAll(".fr-pchip .pchip")];
      all.push(h("button", { type: "button", class: `pl-tile pl-who n${chips.length > 4 ? "8" : "4"}`, "aria-label": `Players: ${chips.length}. Tap to add or change them.`, onclick: () => open(g, "players") },
        label("Players", "+"), h("span", { class: "pl-faces" }, chips.map((c) => c.cloneNode(true)))));
    }
    P.tiles.replaceChildren(...all); P.tiles.classList.toggle("odd", all.length % 2 === 1); P.tiles.hidden = !all.length;
  }
  if (P.face) { const v = [...P.face.querySelectorAll('[aria-pressed="true"]')].map((b) => b.getAttribute("aria-label").replace(/^The /, "")).join(", "); if (!same("face", v)) P.pick.querySelector(".pl-val").textContent = v || "Nobody"; }

  // the high scores: as many lines as there is room for
  const table = g.querySelector(".lside .hiscores"), rows = [...(table?.rows || [])].map((r) => [...r.cells].map((c) => c.textContent.trim())), none = g.querySelector(".lside .explain")?.textContent || "";
  const room = [innerWidth, innerHeight];
  if (!same("scores", [rows, none, room, P.was.tiles])) {
    const line = (r) => h("span", { class: "pl-row" }, h("i", {}, r[0]), h("span", {}, r[1]), h("b", {}, r[2]));
    const slim = () => { const t = h("span", { class: "pl-cup" }); t.innerHTML = TROPHY; P.scores.className = "pl-tile pl-scores slim"; P.scores.replaceChildren(t, ...(rows.length ? rows.slice(0, 2).map((r) => h("span", { class: "pl-one" }, h("span", {}, r[1]), h("b", {}, r[2]))) : [h("span", { class: "pl-one" }, h("span", {}, none))]), h("i", { "aria-hidden": "true" }, "›")); };
    const full = (n) => { P.scores.className = "pl-tile pl-scores"; P.scores.replaceChildren(label("High scores", "›"), ...(rows.length ? rows.slice(0, n).map(line) : [h("span", { class: "pl-none" }, none)])); };
    const over = () => P.stack.scrollHeight > P.right.clientHeight + 1;
    P.stack.classList.remove("tight");
    P.scores.setAttribute("aria-label", "High scores"); P.scores.disabled = !rows.length;
    let n = Math.min(5, rows.length || 1);
    for (full(n); n > (rows.length > 1 ? 2 : 1) && over(); full(--n));
    if (over()) slim();
    if (over()) P.stack.classList.add("tight");
  }

  // the page over the tiles: all the scores, or Final Reel's players
  const editing = g.querySelector(".fr-prow.editing");
  g.classList.toggle("naming", !!editing);
  if (!same("page", [sheet, rows, who?.childElementCount, !!who && who.isConnected])) {
    P.right.classList.toggle("open", !!sheet);
    const shut = h("button", { type: "button", class: "pl-shut", "aria-label": "Done", onclick: () => open(g, "") });
    shut.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    const top = (t) => h("div", { class: "pl-top" }, h("span", { class: "pl-lb" }, h("span", {}, t)), shut);
    if (sheet === "scores") P.page.replaceChildren(top("High scores"), h("div", { class: "pl-list" }, rows.map((r) => h("span", { class: "pl-row" }, h("i", {}, r[0]), h("span", {}, r[1]), h("b", {}, r[2])))));
    else if (sheet === "players" && who) P.page.replaceChildren(top("Players"), who);
    else { if (who) g.querySelector(".lside").append(who); P.page.replaceChildren(); }
  }

  // the logo: about four fifths of its column, and never too tall (Kevin 2026-12-30: 10% smaller than in the first picture)
  const pic = P.logo.querySelector(":scope > img"), [rw, rh] = pic ? [pic.naturalWidth, pic.naturalHeight] : getComputedStyle(P.logo).aspectRatio.split("/").map(Number), box = P.logo.parentElement;
  if (rw && rh) { const w = Math.round(Math.min(box.clientWidth * .81, box.clientHeight * .77 * (rw / rh))) + "px"; if (P.logo.style.width !== w) P.logo.style.setProperty("width", w, "important"); }
}
/** A new game's lobby starts on its tiles. */
addEventListener("hashchange", () => { sheet = ""; });

// The name strip sits in what the keyboard leaves of the screen.
const vv = window.visualViewport;
const seen = () => { const s = document.documentElement.style; s.setProperty("--vvh", `${Math.round(vv.height)}px`); s.setProperty("--vvt", `${Math.round(vv.offsetTop)}px`); };
if (vv) { seen(); vv.addEventListener("resize", seen); vv.addEventListener("scroll", seen); }
