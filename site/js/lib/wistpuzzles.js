// The puzzles in Behind the Wisteria. make(kind, easy) builds one as plain data, so the TV can send it to a phone; mount(host, kind, data, opts) plays it, and the same screen is used on both.
// Everything sits on a square that is as big as the space allows; inside it 1em is a hundredth of its side. Buttons only, so the arrows and OK work on a TV.
// Wrong answers cost a few seconds, and after d.tries of them the puzzle is lost.
import { h, shuffle, pick } from "./util.js";
import { ART, BOOKS, FAMILY, HOURS, MINUTES, RIDDLES, THINGS } from "../data/wisteria.js";

const rnd = (n) => Math.floor(Math.random() * n), one = (l) => l[rnd(l.length)], range = (n) => Array.from({ length: n }, (_, i) => i);
const img = (id, cls = "") => h("img", { class: cls, src: `${ART}${id}.webp`, alt: "", draggable: "false" });
const svg = (html, box = "0 0 100 100", cls = "") => { const el = document.createElementNS("http://www.w3.org/2000/svg", "svg"); el.setAttribute("viewBox", box); el.setAttribute("aria-hidden", "true"); if (cls) el.setAttribute("class", cls); el.innerHTML = html; return el; };
const u = (n) => `calc(var(--e) * ${n})`, at = (x, y, w, hh = w) => ({ left: u(x), top: u(y), width: u(w), height: u(hh) }); // --e = the same hundredth, whatever size the writing is
const btn = (cls, label, style, onclick, ...kids) => h("button", { type: "button", class: "wz-b " + cls, "aria-label": label, style, onclick }, ...kids);

/* ---------- building them ---------- */
const STAR_MAPS = [ // name, stars [x, y], lines: each can be drawn in one go
  ["The Paper Boat", [[50, 12], [50, 52], [12, 52], [28, 84], [72, 84], [88, 52], [78, 40]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 1], [0, 6], [6, 1]]],
  ["The House", [[50, 10], [20, 40], [80, 40], [20, 86], [80, 86]], [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [1, 4], [2, 3]]],
  ["The Swallow", [[12, 22], [44, 40], [88, 14], [60, 56], [84, 84], [48, 72]], [[0, 1], [1, 2], [2, 3], [3, 1], [3, 4], [4, 5], [5, 3]]],
  ["The Crown", [[12, 30], [30, 54], [50, 16], [70, 54], [88, 30], [80, 84], [20, 84]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [1, 6], [1, 3]]],
  ["The Moth", [[50, 30], [14, 14], [20, 56], [50, 62], [80, 56], [86, 14], [50, 88]], [[0, 1], [1, 2], [2, 0], [0, 4], [4, 5], [5, 0], [0, 3], [3, 6]]],
  ["The Key", [[28, 20], [60, 20], [72, 46], [44, 60], [16, 46], [44, 90], [70, 90]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [3, 5], [5, 6], [0, 3]]]];
const LAMP_MAPS = [[[[18, 16], [50, 10], [82, 18], [12, 52], [50, 44], [88, 54], [30, 84], [70, 84]], [[0, 1], [1, 2], [0, 3], [0, 4], [1, 4], [2, 4], [2, 5], [3, 4], [3, 6], [4, 6], [4, 7], [5, 7], [6, 7]]],
  [[[50, 10], [18, 30], [82, 30], [50, 46], [12, 66], [88, 66], [36, 86], [66, 86]], [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [2, 5], [3, 6], [3, 7], [4, 6], [5, 7], [6, 7], [1, 2]]]];
const colourable = (n, edges, c = []) => { const i = c.length; if (i === n) return c; for (const k of shuffle([0, 1, 2])) if (!edges.some(([a, b]) => (a === i && c[b] === k) || (b === i && c[a] === k))) { const r = colourable(n, edges, [...c, k]); if (r) return r; } return null; };
const oneLine = (n, edges) => { const go = (s, left) => !left.length || left.some(([a, b], i) => (a === s || b === s) && go(a === s ? b : a, left.filter((_, j) => j !== i))); return range(n).filter((s) => go(s, edges)); };
export const GLASS = [["Red", [235, 64, 58]], ["Yellow", [255, 222, 70]], ["Blue", [70, 130, 240]], ["Pink", [255, 150, 205]], ["Turquoise", [96, 226, 205]], ["Amber", [255, 170, 80]]];
export const mix = (l) => l.reduce((a, i) => a.map((v, k) => v * GLASS[i][1][k] / 255), [255, 255, 255]).map(Math.round);
const far = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
function mazeOf(n) { // walls[y][x] = [right, down] still standing
  const w = range(n).map(() => range(n).map(() => [1, 1])), seen = new Set(["0,0"]), st = [[0, 0]];
  while (st.length) { const [x, y] = st[st.length - 1], go = shuffle([[1, 0], [-1, 0], [0, 1], [0, -1]]).find(([a, b]) => x + a >= 0 && y + b >= 0 && x + a < n && y + b < n && !seen.has(`${x + a},${y + b}`)); if (!go) { st.pop(); continue; } const [a, b] = go, X = x + a, Y = y + b; if (a) w[y][Math.min(x, X)][0] = 0; else w[Math.min(y, Y)][x][1] = 0; seen.add(`${X},${Y}`); st.push([X, Y]); }
  return w;
}
// Who tells the truth: each of three says something about the others, and only one reading has exactly one of them honest.
const SAYS = [[(t, me, a) => !t[a], (a) => `${a} is lying.`], [(t, me, a) => t[a], (a) => `${a} is telling the truth.`], [(t, me, a, b) => !t[a] && !t[b], (a, b) => `${a} and ${b} are both lying.`], [(t, me, a, b) => t[a] !== t[b], (a, b) => `Only one of ${a} and ${b} is lying.`], [(t, me, a, b) => t[a] || t[b], (a, b) => `${a} or ${b} is telling the truth.`]];
function liars() {
  for (;;) {
    const who = pick([0, 1, 2, 4, 5, 6, 7, 8], 3), says = range(3).map((i) => { const [a, b] = shuffle(range(3).filter((x) => x !== i)); return [rnd(SAYS.length), a, b]; }); if (new Set(says.map((s) => s[0])).size < 2) continue;
    const fits = range(3).filter((k) => { const t = range(3).map((i) => i === k); return says.every(([s, a, b], i) => SAYS[s][0](t, i, a, b) === t[i]); });
    if (fits.length === 1) return { who, a: fits[0], says: says.map(([s, a, b]) => SAYS[s][1](FAMILY[who[a]][0], FAMILY[who[b]][0])) };
  }
}
const MAKE = {
  cogs() { // c = cogs touching, b = a belt, x = a crossed belt. Touching and crossed turn it round the other way.
    const flips = (l) => l.filter((k) => k !== "b").length % 2, row = (odd) => { for (;;) { const l = range(2 + rnd(3)).map(() => one(["c", "c", "b", "x"])); if (flips(l) === odd) return l; } };
    const a = rnd(4); return { rows: range(4).map((i) => row(i === a ? 0 : 1)), a, tries: 2 };
  },
  bee: (e) => { const n = e ? 4 : 5, swaps = range(e ? 6 : 9).map(() => pick(range(n), 2)); let a = rnd(n); const from = a; for (const [x, y] of swaps) a = a === x ? y : a === y ? x : a; return { n, from, swaps, a, tries: 1 }; },
  tray: (e) => { const t = pick(Object.keys(THINGS), e ? 11 : 13), on = t.slice(0, e ? 7 : 9), a = on[0]; return { on: shuffle(on), then: shuffle(on.slice(1)), a, ask: shuffle([a, ...t.slice(-4)]), tries: 2 }; },
  books: () => { const [q, l] = one(BOOKS); let s; do s = shuffle(l); while (s.every((x, i) => x === l[i])); return { q, l, s, tries: 3 }; },
  stars: () => { const [name, dots, lines] = one(STAR_MAPS); return { name, dots, lines, hint: oneLine(dots.length, lines)[0] }; },
  clock: () => { const H = 1 + rnd(12), M = rnd(12) * 5; return { H, M, h: one(HOURS[H]), m: one(MINUTES[M]), tries: 3 }; },
  riddle: (e) => { const [q, a, near] = one(RIDDLES), others = pick(Object.keys(THINGS).filter((t) => ![a, near].includes(t)), e ? 2 : 4); return { q, a, opts: shuffle([a, near, ...others]), tries: 2 }; },
  panes: (e) => { for (;;) { const on = pick(range(e ? 4 : 6), 2).sort(), t = mix(on), n = e ? 4 : 6; if (range(n).every((i) => range(i).every((j) => (on.includes(i) && on.includes(j)) || far(mix([i, j]), t) > 46))) return { n, on, tries: 3 }; } },
  maze: (e) => ({ n: e ? 7 : 9, w: mazeOf(e ? 7 : 9) }),
  feathers: (e) => { const n = e ? 6 : 9, all = shuffle(range(64).map((i) => [i % 4, (i >> 2) % 4, i >> 4])), l = all.slice(0, n - 1); return { l: shuffle([...l, l[0]]), tries: 3 }; },
  window: (e) => { let s; do { s = shuffle(range(9)); } while (s.filter((x, i) => x !== i).length < 7); if (e) { s = range(9); for (const [a, b] of [pick(range(9), 2), pick(range(9), 2)]) [s[a], s[b]] = [s[b], s[a]]; if (s.every((x, i) => x === i)) [s[0], s[8]] = [s[8], s[0]]; } return { s }; },
  lanterns: () => { const [dots, lines] = one(LAMP_MAPS); return { dots, lines, c: range(dots.length).map(() => 0) }; },
  moths: (e) => { const l = range(e ? 4 : 6); return { l: shuffle([...l, ...l]) }; },
  tune: (e) => ({ t: range(e ? 4 : 5).map(() => rnd(5)), from: e ? 2 : 3, tries: 3 }),
  path: (e) => { let x = rnd(5), l = [[x, 4]]; for (let y = 4; y > 0; y--) { if (!e || Math.random() < .4) { const d = one([-1, 1]); if (x + d >= 0 && x + d < 5) { x += d; l.push([x, y]); } } l.push([x, y - 1]); } return { l, tries: 3 }; },
  liars: () => ({ ...liars(), tries: 1 }),
  horses: () => { const turn = () => { const a = range(6).map(() => rnd(6)), i = rnd(6), b = [...a]; b[i] = (a[i] + 1 + rnd(5)) % 6; return { a, b, i }; }; return { turns: [turn(), turn()], tries: 2 }; },
};
export const make = (kind, easy = false) => { return MAKE[kind](easy); };
export const KINDS = Object.keys(MAKE);

/* ---------- playing them ---------- */
const ASK = {
  cogs: () => "Every handle turns clockwise. Which sail turns clockwise too?", bee: () => "One bee, lots of hives. Don’t lose it.", tray: () => "The butler has a tray of treasures. Remember them all.", books: (d) => `“${d.q}”`,
  stars: (d) => `${d.name}. Draw every line once without lifting your finger.`, clock: (d) => `Set the hour to ${d.h}, and the minutes to ${d.m}.`, riddle: (d) => d.q, panes: () => "Pick two panes of glass to make the light match the flower.",
  maze: () => "Find your way to the middle.", feathers: () => "Two feathers match exactly. Find them.", window: () => "Put the broken window back together. Swap any two pieces.", lanterns: () => "Joined lanterns can’t be the same colour. Press one to change it.",
  moths: () => "Wake two moths at a time. Find the pairs.", tune: () => "Listen to the drips, then play them back.", path: () => "Remember the lily pads that don’t sink.", liars: () => "Three of the family are arguing. Only one is telling the truth. Who?", horses: () => "One horse changes as they go round. Which one?",
};
/**
 * Plays a puzzle inside host. opts: done(ok) once it is solved or lost, feel = { tap, good, bad, note(i) }, me = the player's picture (for the maze).
 * Returns { stop, el }.
 */
export function mount(host, kind, d, { done, feel = {}, me = "c-flora" } = {}) {
  if (window.__d) window.__d = d; // tests/wisteria.mjs plays from this
  const ask = h("p", { class: "wz-ask", "aria-live": "polite" }, ASK[kind](d)), sq = h("div", { class: `wz-sq wz-${kind}` }), note = h("p", { class: "wz-note", "aria-live": "polite" }), box = h("div", { class: "wz" }, ask, h("div", { class: "wz-room" }, sq), note);
  host.replaceChildren(box);
  let over = false, left = d.tries || 99, timers = new Set(), cleanup = [];
  const fit = () => { const r = sq.parentNode.getBoundingClientRect(), s = Math.floor(Math.min(r.width, r.height)); if (s > 0) { sq.style.fontSize = s / 100 + "px"; sq.style.setProperty("--e", s / 100 + "px"); } }, ro = new ResizeObserver(fit); ro.observe(sq.parentNode); fit();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (!over) fn(); }, ms); timers.add(t); return t; }, wait = (ms) => new Promise((r) => later(r, ms));
  const stop = () => { over = true; timers.forEach(clearTimeout); ro.disconnect(); cleanup.forEach((f) => f()); };
  const end = (ok) => { if (over) return; stop(); box.classList.add(ok ? "won" : "lost"); note.textContent = ok ? "You did it!" : "Not this time."; ok ? feel.good?.() : feel.bad?.(); setTimeout(() => done?.(ok), ok ? 900 : 1300); };
  const win = () => end(true);
  /** A wrong answer: one try gone, and a few seconds' wait. True if that was the last one. */
  const miss = (say = "Not quite.", ms = 2600) => { if (--left <= 0) { end(false); return true; } feel.bad?.(); note.textContent = `${say} ${left === 1 ? "One more try." : `${left} tries left.`}`; box.classList.add("held"); later(() => { box.classList.remove("held"); if (note.textContent.startsWith(say)) note.textContent = ""; }, ms); return false; };
  const held = () => over || box.classList.contains("held"), tap = () => feel.tap?.(), focus = (e) => e?.focus?.({ preventScroll: true });
  /** A row of choices: presses on a wrong one cross it out. */
  const choices = (list, right, draw) => list.map((v, i) => { const b = draw(v, i); b.addEventListener("click", () => { if (held() || b.disabled) return; if (v === right) { b.classList.add("yes"); win(); } else { b.classList.add("no"); b.disabled = true; miss(); } }); return b; });

  const PLAY = {
    cogs() {
      const R = 7.2, gear = (x, y, c, dir, cls) => `<g class="${cls}" style="--ox:${x}px;--oy:${y}px"><path d="${range(10).map((i) => { const a = i * 36 * Math.PI / 180, p = (r, k) => `${(x + r * Math.cos(a + k)).toFixed(2)} ${(y + r * Math.sin(a + k)).toFixed(2)}`; return `${i ? "L" : "M"}${p(R - 1.1, -.2)}L${p(R + .5, -.12)}L${p(R + .5, .12)}L${p(R - 1.1, .2)}`; }).join("")}Z" fill="${c}" stroke="#3c240f" stroke-width=".6"/><circle cx="${x}" cy="${y}" r="3.9" fill="none" stroke="#3c240f" stroke-width=".5"/><circle cx="${x}" cy="${y}" r="1.5" fill="#3c240f"/></g>`;
      sq.append(...choices(d.rows.map((_, i) => i), d.a, (i) => {
        const l = d.rows[i], gap = l.map((k) => (k === "c" ? R * 2 - .7 : R * 2 + 5)), y = 11; let x = R + 3, s = "", g = "";
        range(l.length + 1).forEach((j) => {
          if (j) { const X = x + gap[j - 1], k = l[j - 1]; if (k !== "c") s += [[-1, -1], [1, 1]].map(([a]) => { const b = k === "x" ? -a : a; return `<line x1="${x}" y1="${y + a * 4.2}" x2="${X}" y2="${y + b * 4.2}" stroke="#f3dca0" stroke-width="1.5"/><line x1="${x}" y1="${y + a * 4.2}" x2="${X}" y2="${y + b * 4.2}" stroke="#6b3d14" stroke-width=".7"/>`; }).join(""); x = X; }
          g += gear(x, y, j === 0 ? "#f2c14e" : j === l.length ? "#c98bff" : "#c9a06a", 0, "wz-gear");
        });
        return btn("wz-row", `Sail ${i + 1}`, at(0, i * 25, 100, 23.5), null, svg(s + g + `<path d="M${R - 3} ${y - 9.2}a10 10 0 0 1 12 0" fill="none" stroke="#fff3d2" stroke-width="1.1"/><path d="M${R + 9.6} ${y - 11}l.4 3.4l-3.4 -.6z" fill="#fff3d2"/>`, "0 0 84 22", "wz-chain"), img("i-windmill", "wz-sail"));
      })); focus(sq.firstChild);
    },
    async bee() {
      const X = (i) => (i + .5) * 100 / d.n - 9, slot = range(d.n), hives = range(d.n).map((i) => btn("wz-hive", `Hive ${i + 1}`, { ...at(0, 40, 18, 20), transform: `translateX(${X(i)}em)` }, () => { if (held() || !ready) return; hives.forEach((b) => (b.disabled = true)); bee.style.transform = `translate(${X(slot[d.from]) + 4}em, 26em)`; bee.classList.remove("in"); slot[i] === slot[d.from] ? (note.textContent = "There it is!", win()) : end(false); }, img("i-beehive")));
      const bee = img("i-bee", "wz-bee"); let ready = false; bee.style.transform = "translate(44em, 2em)"; sq.append(...hives, bee);
      await wait(900); bee.style.transform = `translate(${X(d.from) + 4}em, 44em)`; await wait(900); bee.classList.add("in"); await wait(500);
      let ms = 560; for (const [a, b] of d.swaps) { const i = slot.indexOf(a), j = slot.indexOf(b); [slot[i], slot[j]] = [b, a]; for (const [k, up] of [[i, -1], [j, 1]]) { hives[k].style.transitionDuration = ms + "ms"; hives[k].style.zIndex = up + 2; hives[k].style.transform = `translate(${X(slot[k])}em, 0)`; hives[k].animate([{ marginTop: "0" }, { marginTop: `${up * 13}em` }, { marginTop: "0" }], { duration: ms, easing: "ease-in-out" }); } tap(); await wait(ms + 70); ms = Math.max(330, ms - 34); }
      ready = true; note.textContent = "Which hive is it in?"; focus(hives[slot.indexOf(0)]);
    },
    async tray() {
      const lay = (l, top, cls) => l.map((t, i) => h("span", { class: cls, style: at((i % 3) * 33 + 4, top + Math.floor(i / 3) * 31, 26, 27) }, img("i-" + t)));
      sq.append(h("i", { class: "wz-tray" }), ...lay(d.on, 4, "wz-thing")); await wait(d.on.length * 800); sq.classList.add("dark"); await wait(900); sq.classList.remove("dark");
      sq.replaceChildren(h("i", { class: "wz-tray small" }), ...d.then.map((t, i) => h("span", { class: "wz-thing", style: at((i % 4) * 23.5 + 5, 4 + Math.floor(i / 4) * 24, 20, 21) }, img("i-" + t))), ...choices(d.ask, d.a, (t, i) => btn("wz-pick", THINGS[t], at(i * 20, 68, 18.5, 30), null, img("i-" + t))));
      ask.textContent = "Achoo! Something fell off the tray. What was it?"; focus(sq.querySelector(".wz-pick"));
    },
    books() {
      let n = 0; const cols = ["#8e2f35", "#2b5a7a", "#3e6b3b", "#7b4a8c"];
      const b = d.s.map((t, i) => btn("wz-book", t, { ...at(i * 25 + 1.5, 16, 22, 68), "--c": cols[i] }, () => { if (held() || b[i].disabled) return; if (d.l[n] === t) { b[i].disabled = true; b[i].classList.add("out"); b[i].append(h("em", {}, ++n)); tap(); if (n === 4) win(); else focus(b.find((x) => !x.disabled)); } else if (!miss("They all slide back in.")) { n = 0; b.forEach((x) => { x.disabled = false; x.classList.remove("out"); x.querySelector("em")?.remove(); }); } }, h("span", {}, t)));
      sq.append(h("i", { class: "wz-shelf" }), ...b); focus(b[0]);
    },
    stars() {
      const spot = d.dots.map(([x, y]) => [x, y * .88]); let cur = -1, used = new Set(), trail = []; const lines = svg(""), key = (i) => d.lines[i], dots = spot.map(([x, y], i) => btn("wz-star", `Star ${i + 1}`, at(x - 7, y - 7, 14), () => go(i), img("i-stars")));
      const paint = () => { lines.innerHTML = d.lines.map(([a, b], i) => { const [p, q] = [spot[a], spot[b]]; return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" class="${used.has(i) ? "on" : ""}"/>`; }).join(""); dots.forEach((b, i) => { b.classList.toggle("cur", i === cur); b.classList.toggle("can", cur >= 0 && d.lines.some(([a, c], k) => !used.has(k) && ((a === cur && c === i) || (c === cur && a === i)))); }); back.disabled = cur < 0; };
      const go = (i) => { if (held() || i === cur) return; if (cur < 0) { cur = i; trail = [[i, -1]]; tap(); return paint(); } const k = d.lines.findIndex(([a, b], j) => !used.has(j) && ((a === cur && b === i) || (b === cur && a === i))); if (k < 0) { note.textContent = "No line left between those two."; return; } note.textContent = ""; used.add(k); cur = i; trail.push([i, k]); tap(); paint(); if (used.size === d.lines.length) win(); else if (!d.lines.some(([a, b], j) => !used.has(j) && (a === cur || b === cur))) note.textContent = "Stuck! Go back a step or start again."; };
      const back = btn("wz-word", "Go back a step", { ...at(4, 93, 40, 9) }, () => { if (!trail.length || over) return; const [, k] = trail.pop(); used.delete(k); cur = trail.length ? trail[trail.length - 1][0] : -1; note.textContent = ""; paint(); }, "Back a step"), again = btn("wz-word", "Start again", at(56, 93, 40, 9), () => { if (over) return; used.clear(); trail = []; cur = -1; note.textContent = ""; paint(); }, "Start again");
      sq.append(h("div", { class: "wz-sky" }, lines), ...dots, back, again); paint(); focus(dots[0]); later(() => { if (!used.size) note.textContent = "Here’s a good star to start from."; dots[d.hint].classList.add("glow"); }, 20000);
    },
    clock() {
      let H = 12, M = 0; const face = svg(""), paint = () => { const line = (a, r, w, c) => `<line x1="50" y1="50" x2="${50 + r * Math.sin(a)}" y2="${50 - r * Math.cos(a)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; face.innerHTML = `<circle cx="50" cy="50" r="47" fill="#f8ecd0" stroke="#b9862f" stroke-width="5"/>${range(12).map((i) => `<text x="${50 + 37 * Math.sin((i + 1) * Math.PI / 6)}" y="${50 - 37 * Math.cos((i + 1) * Math.PI / 6)}" text-anchor="middle" dominant-baseline="central" font-size="9.5">${i + 1}</text>`).join("")}${line(((H % 12) + M / 60) * Math.PI / 6, 22, 4.2, "#7a1f35")}${line(M * Math.PI / 30, 33, 2.6, "#1f3d3a")}<circle cx="50" cy="50" r="3" fill="#b9862f"/>`; read.textContent = `${H}:${String(M).padStart(2, "0")}`; };
      const read = h("b", { class: "wz-read" }), b = (t, l, x, y, f) => btn("wz-turn", l, at(x, y, 15, 12), () => { if (held()) return; f(); tap(); paint(); }, t);
      sq.append(h("div", { class: "wz-face" }, face), h("span", { class: "wz-cap", style: at(0, 62, 34, 7) }, "Hour"), h("span", { class: "wz-cap", style: at(66, 62, 34, 7) }, "Minutes"), b("−", "Hour back", 1, 70, () => (H = H === 1 ? 12 : H - 1)), b("+", "Hour forward", 18, 70, () => (H = H % 12 + 1)), b("−", "Minutes back", 67, 70, () => (M = (M + 55) % 60)), b("+", "Minutes forward", 84, 70, () => (M = (M + 5) % 60)), read,
        btn("wz-go", "Set the clock", at(28, 87, 44, 13), () => { if (held()) return; if (H === d.H && M === d.M) win(); else miss(H === d.H ? "The hour is right, the minutes aren’t." : M === d.M ? "The minutes are right, the hour isn’t." : "The bell stays quiet."); }, "Set the clock")); paint(); focus(sq.querySelector(".wz-turn"));
    },
    riddle() { const n = d.opts.length, c = n > 4 ? 3 : 2, w = 100 / c; sq.append(...choices(d.opts, d.a, (t, i) => btn("wz-pick", THINGS[t], at((i % c) * w + 1, Math.floor(i / c) * 50 + 2, w - 2, 46), null, img("i-" + t), h("span", {}, THINGS[t])))); focus(sq.firstChild); },
    panes() {
      const on = new Set(), rgb = (l) => `rgb(${mix(l).join()})`, want = h("div", { class: "wz-flower", style: { ...at(8, 2, 36, 36), "--c": rgb(d.on) } }, petals(), h("b", {}, "The flower")), got = h("div", { class: "wz-flower", style: { ...at(56, 2, 36, 36), "--c": "#fff8e6" } }, petals(), h("b", {}, "Your light"));
      function petals() { return svg(range(8).map((i) => `<path d="M50 50C34 34 36 8 50 2C64 8 66 34 50 50Z" transform="rotate(${i * 45} 50 50)" fill="var(--c)" stroke="#3c240f" stroke-width="1.2"/>`).join("") + `<circle cx="50" cy="50" r="9" fill="#f2c14e" stroke="#3c240f"/>`); }
      const b = range(d.n).map((i) => btn("wz-pane", GLASS[i][0], { ...at((i % 3) * 33.3 + 3.6, 45 + Math.floor(i / 3) * 21, 26, 19), "--c": `rgb(${GLASS[i][1].join()})` }, () => { if (held()) return; if (on.has(i)) on.delete(i); else { if (on.size === 2) on.delete([...on][0]); on.add(i); } b.forEach((x, k) => x.setAttribute("aria-pressed", String(on.has(k)))); go.disabled = on.size !== 2; tap(); }, h("span", {}, GLASS[i][0])));
      const go = btn("wz-go", "Let the light in", at(25, 88, 50, 12), () => { if (held() || on.size !== 2) return; got.style.setProperty("--c", rgb([...on])); if (d.on.every((x) => on.has(x))) win(); else miss("That isn’t the same colour."); }, "Let the light in"); go.disabled = true; sq.append(want, got, ...b, go); focus(b[0]);
    },
    maze() {
      const n = d.n, c = 100 / n, mid = (n - 1) / 2; let x = 0, y = n - 1; const open = (X, Y, a, b) => X + a >= 0 && Y + b >= 0 && X + a < n && Y + b < n && !(a ? d.w[Y][Math.min(X, X + a)][0] : d.w[Math.min(Y, Y + b)][X][1]);
      let p = `<rect x="1" y="1" width="98" height="98" rx="2"/>`; d.w.forEach((r, j) => r.forEach(([a, b], i) => { if (a && i < n - 1) p += `<line x1="${(i + 1) * c}" y1="${j * c}" x2="${(i + 1) * c}" y2="${(j + 1) * c}"/>`; if (b && j < n - 1) p += `<line x1="${i * c}" y1="${(j + 1) * c}" x2="${(i + 1) * c}" y2="${(j + 1) * c}"/>`; }));
      const dot = img(me, "wz-me"), goal = img("i-sundial", "wz-goal"), put = () => (dot.style.transform = `translate(${(x + .08) * c}em, ${(y + .08) * c}em)`); for (const e of [dot, goal]) { e.style.width = e.style.height = c * .84 + "em"; } goal.style.transform = `translate(${(mid + .08) * c}em, ${(mid + .08) * c}em)`;
      const move = (a, b) => { if (over || !open(x, y, a, b)) return; let k = 0; do { x += a; y += b; k++; if (x === mid && y === mid) break; } while (open(x, y, a, b) && !(a ? open(x, y, 0, 1) || open(x, y, 0, -1) : open(x, y, 1, 0) || open(x, y, -1, 0)) && k < n); tap(); put(); if (x === mid && y === mid) win(); };
      const key = (e) => { const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (m) { e.preventDefault(); e.stopPropagation(); move(...m); } }; window.addEventListener("keydown", key, true); cleanup.push(() => window.removeEventListener("keydown", key, true));
      const field = h("div", { class: "wz-maze" }, svg(`<g class="a">${p}</g><g class="b">${p}</g>`), goal, dot); let from = null; field.addEventListener("pointerdown", (e) => { from = [e.clientX, e.clientY]; field.setPointerCapture?.(e.pointerId); });
      field.addEventListener("pointermove", (e) => { if (!from) return; const a = e.clientX - from[0], b = e.clientY - from[1]; if (Math.max(Math.abs(a), Math.abs(b)) < 22) return; from = [e.clientX, e.clientY]; Math.abs(a) > Math.abs(b) ? move(Math.sign(a), 0) : move(0, Math.sign(b)); }); field.addEventListener("pointerup", () => (from = null));
      sq.append(field); put(); note.textContent = matchMedia("(pointer: coarse)").matches ? "Slide your finger to walk." : "Walk with the arrows.";
    },
    feathers() {
      const A = ["#1f6fe5", "#8a3fe0", "#d8324a", "#111a3a"], B = ["#2fc7a0", "#f6b80f", "#f07cb8", "#f2f0df"], C = ["#1f7a4d", "#7a4a1f", "#2a4f8f", "#8f2f5f"]; let first = -1; const k = d.l.length > 6 ? 3 : 3, w = 100 / k, hh = 100 / Math.ceil(d.l.length / k);
      const b = d.l.map(([a, r, c], i) => btn("wz-feather", `Feather ${i + 1}`, at((i % k) * w + 1, Math.floor(i / k) * hh + 1, w - 2, hh - 2), () => { if (held()) return; if (first === i) { first = -1; b[i].classList.remove("sel"); return; } b[i].classList.add("sel"); tap(); if (first < 0) { first = i; return; } const ok = d.l[first].every((v, j) => v === d.l[i][j]), p = first; first = -1; if (ok) { b[p].classList.add("yes"); b[i].classList.add("yes"); win(); } else { later(() => { b[p].classList.remove("sel"); b[i].classList.remove("sel"); }, 700); miss("Look closer.", 1600); } },
        svg(`${range(13).map((n) => `<path d="M50 ${92 - n * 5}Q${28 - n * .6} ${78 - n * 5.4} ${16 + n * .9} ${62 - n * 4.6}M50 ${92 - n * 5}Q${72 + n * .6} ${78 - n * 5.4} ${84 - n * .9} ${62 - n * 4.6}" stroke="${C[c]}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`).join("")}<path d="M50 100V40" stroke="#e8d9a8" stroke-width="2.4"/><ellipse cx="50" cy="32" rx="23" ry="26" fill="${C[c]}"/><ellipse cx="50" cy="33" rx="18.5" ry="21" fill="${B[r]}"/><ellipse cx="50" cy="36" rx="12" ry="14" fill="${A[a]}"/><ellipse cx="46" cy="31" rx="3" ry="4" fill="#fff" opacity=".55"/>`)));
      sq.append(...b); focus(b[0]);
    },
    window() {
      const s = [...d.s]; let first = -1; const b = range(9).map((i) => btn("wz-tile", `Piece ${i + 1}`, at((i % 3) * 31.3 + 3, Math.floor(i / 3) * 31.3 + 3, 30.8), () => { if (held()) return; if (first < 0) { first = i; b[i].classList.add("sel"); return tap(); } b[first].classList.remove("sel"); [s[first], s[i]] = [s[i], s[first]]; first = -1; tap(); paint(); if (s.every((x, k) => x === k)) { sq.classList.add("whole"); win(); } }));
      const paint = () => b.forEach((e, i) => { e.style.backgroundPosition = `${(s[i] % 3) * 50}% ${Math.floor(s[i] / 3) * 50}%`; e.classList.toggle("right", s[i] === i); }); sq.append(...b); paint(); focus(b[0]);
    },
    lanterns() {
      const c = [...d.c], col = ["#ff5f57", "#ffc93c", "#5ab0ff"], lines = svg(""), bad = ([a, b]) => c[a] === c[b];
      const b = d.dots.map(([x, y], i) => btn("wz-lamp", "Lantern", at(x - 8.5, y - 10, 17, 24), () => { if (over) return; c[i] = (c[i] + 1) % 3; tap(); paint(); if (!d.lines.some(bad)) win(); }, img("i-lantern"), h("i")));
      const paint = () => { b.forEach((e, i) => { e.style.setProperty("--c", col[c[i]]); e.setAttribute("aria-label", `Lantern ${i + 1}, ${["red", "yellow", "blue"][c[i]]}`); }); lines.innerHTML = d.lines.map((l) => { const [p, q] = l.map((k) => d.dots[k]); return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" class="${bad(l) ? "bad" : "ok"}"/>`; }).join(""); }; sq.append(h("div", { class: "wz-ropes" }, lines), ...b); paint(); focus(b[0]);
    },
    moths() {
      let open = [], lock = false, left = d.l.length; const k = 4, r = d.l.length / k, b = d.l.map((m, i) => btn("wz-moth", "Sleeping moth", at((i % k) * 25 + .6, Math.floor(i / k) * (96 / r) + 2, 23.8, 96 / r - 2), async () => { if (over || lock || b[i].classList.contains("up")) return; b[i].classList.add("up"); tap(); open.push(i); if (open.length < 2) return; const [p, q] = open; open = []; if (d.l[p] === d.l[q]) { b[p].classList.add("pair"); b[q].classList.add("pair"); if (!(left -= 2)) win(); return; } lock = true; await wait(850); b[p].classList.remove("up"); b[q].classList.remove("up"); lock = false; }, h("i", { class: "wz-shut" }), img("i-moth" + m))); sq.append(...b); focus(b[0]);
    },
    async tune() {
      const P = [[10, 52], [28, 24], [50, 12], [72, 24], [90, 52]]; let n = d.from, k = 0, my = false; const b = P.map(([x, y], i) => btn("wz-stone", `Stone ${i + 1}`, at(x - 13 + (50 - x) * .09, y, 26, 24), () => { if (!my || held()) return; ring(i); if (d.t[k] !== i) { my = false; if (!miss("A wrong drip. Listen again.", 1500)) later(play, 1700); return; } if (++k < n) return; my = false; if (n === d.t.length) return win(); n++; note.textContent = "Good. One more drip."; later(play, 1100); }, img("i-stone"), h("i", { style: { "--c": ["#8fd3ff", "#8ef0c6", "#fff08a", "#ffb58a", "#e7a2ff"][i] } })));
      const ring = (i) => { feel.note ? feel.note(i) : tap(); b[i].classList.remove("ring"); void b[i].offsetWidth; b[i].classList.add("ring"); };
      const play = async () => { k = 0; my = false; sq.classList.add("hear"); await wait(500); for (let i = 0; i < n; i++) { ring(d.t[i]); await wait(620); } sq.classList.remove("hear"); note.textContent = "Your turn."; my = true; if (!sq.contains(document.activeElement)) focus(b[2]); };
      sq.append(img("i-frog", "wz-frog"), ...b); await wait(700); play();
    },
    async path() {
      const key = (x, y) => y * 5 + x, good = d.l.map(([x, y]) => key(x, y)); let k = 0, my = false; const b = range(25).map((i) => btn("wz-pad", `Lily pad ${i + 1}`, at((i % 5) * 20 + 1, Math.floor(i / 5) * 18 + 9, 18, 16), () => { if (!my || held() || b[i].classList.contains("on")) return; if (good[k] === i) { b[i].classList.add("on"); tap(); swan(i); if (++k === good.length) win(); } else { my = false; b[i].classList.add("sunk"); if (!miss("Splash! The frogs wake up.", 1300)) later(show, 1300); } }));
      const boat = img("i-swan", "wz-swan"), swan = (i) => (boat.style.transform = `translate(${(i % 5) * 20 + 3}em, ${Math.floor(i / 5) * 18 + 6}em)`);
      const show = async () => { k = 0; my = false; b.forEach((x) => x.classList.remove("on", "sunk")); boat.style.transform = `translate(${(good[0] % 5) * 20 + 3}em, 92em)`; note.textContent = "Watch."; await wait(600); for (const g of good) { b[g].classList.add("lit"); await wait(300); } await wait(700); b.forEach((x) => x.classList.remove("lit")); note.textContent = "Cross from the bottom to the top."; my = true; focus(b[22]); };
      sq.append(...b, boat); show();
    },
    liars() { sq.append(...choices([0, 1, 2], d.a, (i) => btn("wz-liar", FAMILY[d.who[i]][0], at(1, i * 33.3 + 1, 98, 31), null, img("a-" + d.who[i]), h("span", {}, h("b", {}, FAMILY[d.who[i]][0]), h("em", {}, `“${d.says[i]}”`))))); focus(sq.firstChild); },
    async horses() {
      const P = range(6).map((i) => [(i % 3) * 33.3 + 1.6, Math.floor(i / 3) * 48 + 3]); let round = 0;
      const show = async () => {
        const t = d.turns[round], draw = (l, press) => l.map((c, i) => btn("wz-horse", `Horse ${i + 1}`, at(...P[i], 30, 44), press ? () => { if (held()) return; if (i === t.i) { all.forEach((x) => (x.disabled = true)); all[i].classList.add("yes"); tap(); if (++round === d.turns.length) win(); else { note.textContent = "Yes! Round they go again."; later(show, 1100); } } else if (!all[i].disabled) { all[i].disabled = true; miss(undefined, 1600); } } : null, img("i-horse" + c)));
        let all = draw(t.a); all.forEach((x) => (x.disabled = true)); sq.replaceChildren(...all); if (!round) note.textContent = "Remember their colours."; await wait(3600); sq.classList.add("spin"); await wait(1000); all = draw(t.b, true); sq.replaceChildren(...all); sq.classList.remove("spin"); note.textContent = "Which horse has changed?"; focus(all[0]);
      }; show();
    },
  };
  PLAY[kind]();
  return { stop, el: box };
}
