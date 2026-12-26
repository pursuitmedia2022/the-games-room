// The end-of-game page for the games with a set of their own (Kevin 2026-12-25): the winner on the throne with gold and bags of money, the others
// in the dungeon, and so on. Every other game keeps the Cashier (lib/cashier.js). The sets are pictures (tools/cashier), one for each number of
// players, with the players' own chips standing in them. Laid out on a 1600 x 900 page; --k scales all of it to the screen.
import { h } from "./util.js";
import { nameChipEl } from "./players.js";
import { rimOf } from "../data/avatars.js";
import { crownOn } from "./crown.js";
import { godOf } from "./gods.js";
import { tyPic } from "../data/capcast.js";
import { VAL, skinOf, spelling } from "./wordsmith.js";
import SETS from "../data/endsets.js";

const verb = (names, one, many) => (names.length > 1 || names[0] === "You" ? many : one);
/* chip = how wide the winner's and the others' chips are; up = the names sit this much higher than drawn; alone = a solo player who lost (or else out); win, none = the title; out = what the others read on their phones; crown = the winner wears the King's; lift = two rows of winners stand this much higher; goat = he is beside the mountain, or on top of it when nobody won; face = the picture of who they were in the game, in place of their own chip */
const LOOK = {
  outrank: { chip: [130, 58], up: 12, win: (w) => `Long live ${w === "You" ? "you" : w}!`, none: "Off to the dungeon!", out: "Off to the dungeon!" },
  broadside: { chip: [128, 68], up: 22, win: (w, n) => `${w} ${verb(n, "keeps", "keep")} the treasure`, none: "Lost at sea!", out: "Lost at sea!" },
  spectrum: { chip: [150, 68], win: (w) => `${w} struck gold`, none: "Nobody struck gold", out: "Not quite gold" },
  "one-take": { chip: [150, 68], win: (w, n) => `And the ${n.length > 1 ? "winners are" : "winner is"} ${w === "You" ? "you" : w}`, none: "No winners tonight", out: "Down the trapdoor!" },
  "last-million": { chip: [150, 68], up: 13, money: true, win: (w, n) => `${w} ${verb(n, "walks", "walk")} away rich`, none: "Nobody walks away rich", out: "Your box is empty!" },
  phony: { chip: [127, 58], win: (w, n) => `${w} ${verb(n, "steals", "steal")} the show`, none: "Nobody stole the show", out: "Upstaged!" },
  motive: { chip: [102, 53], win: (w, n) => `${w} ${verb(n, "inherits", "inherit")} the hotel`, none: "The case goes cold", alone: "The case goes cold", out: "Enjoy your room!" },
  timeline: { chip: [140, 66], win: (w) => `${w} made it home`, none: "Still stuck in the past", out: "Stuck in the past!" },
  "most-likely-to": { chip: [150, 68], win: (w) => `Hot off the press: ${w === "You" ? "you" : w}!`, none: "Nobody made the news", out: "Yesterday’s news!" },
  "balls-deep": { chip: [128, 70], win: (w, n) => `${w} ${verb(n, "wins", "win")} the golden cup`, none: "Dead even!", alone: "The House wins!", out: "Down with the dregs!" },
  "truth-or-sip": { chip: [122, 68], win: (w, n) => (w === "You" ? "All hail you, the saint of the pub" : n.length > 3 ? `All hail our ${n.length} saints` : `All hail Saint${n.length > 1 ? "s" : ""} ${w}`), none: "Not a saint among you", out: "Back to the pew!" },
  "odd-one-out": { chip: [126, 70], win: (w, n) => `${w} ${verb(n, "gets", "get")} the $9 back`, none: "No refunds today!", alone: "Hung out to dry!", out: "Hung out to dry!" },
  "never-have-i-ever": { chip: [156, 66], win: (w) => `${w} found the party`, none: "Everybody is stuck in heaven", alone: "Stuck in heaven!", out: "Stuck in heaven!" },
  "last-orders": { chip: [122, 74], win: (w, n) => (w === "You" ? "Welcome to your local" : n.length > 2 ? "Welcome to the winners’ local" : `Welcome to ${w}’${/s$/.test(w) ? "" : "s"} local`), none: "Everybody’s barred!", alone: "Barred!", out: "You’re barred!", sign: (n) => (n.length === 1 && n[0] !== "You" ? `The ${n[0]} Arms` : n.length > 1 ? "The Winners’ Arms" : n.length ? "The Winner’s Arms" : "The Empty Arms") },
  "kings-cup": { chip: [124, 68], lift: 20, crown: true, win: (w) => `${w} kept the bath`, none: "Everybody out of the bath", out: "Here’s your towel!" },
  "ride-the-bus": { chip: [108, 68], win: (w, n) => `${w} ${verb(n, "has", "have")} the best seat`, none: "Nobody gets the best seat", alone: "Next stop, down!", out: "Back on the bus!" },
  "doodle-duel": { chip: [124, 68], win: (w) => `${w} made the wall`, none: "Nobody made the wall", alone: "Not on this wall!", out: "You got a rock!" },
  "get-off-my-mountain": { chip: [118, 66], goat: { won: ["scowl", [766, 402, 134, 134]], lost: ["laugh", [553, 238, 174, 174]] }, win: (w) => `${w} took the mountain`, none: "The goat keeps his mountain", alone: "The goat keeps his mountain", out: "Mounted on his wall!" },
  craps: { chip: [100, 62], win: (w, n) => `${w} ${verb(n, "tops", "top")} the volcano`, none: "The volcano beat everybody", alone: "He blew his top!", out: "Stone cold!" },
  "mines-bigger": { chip: [112, 62], win: (w, n) => (w === "You" ? "Yours is bigger!" : n.length > 1 ? "Theirs are bigger!" : `${w}’${/s$/.test(w) ? "" : "s"} is bigger!`), none: "The Pharaoh is not impressed", alone: "Theirs was bigger!", out: "Back to work!" },
  "five-dice": { chip: [116, 72], money: true, win: (w, n) => `${w} ${verb(n, "runs", "run")} this town`, none: "Nobody runs this town", out: "Thrown out!" },
  chess: { chip: [136, 96], win: (w, n) => `${w} ${verb(n, "feasts", "feast")} tonight`, none: "The computer ate the goose", alone: "The computer ate the goose", out: "Under the table!" },
  "final-reel": { chip: [132, 72], win: (w, n) => `${w} ${verb(n, "is", "are")} a smash hit`, none: "A box office flop", out: "You got the small one!" },
  capitalism: { chip: [130, 96], money: true, unit: "K", face: (p) => tyPic(p.ty), win: (w, n) => `${w} ${verb(n, "tops", "top")} the bill`, none: "The computer drank the lot", alone: "The computer drank the lot", out: "Holding up the rich!" },
  "sum-of-the-gods": { chip: [186, 92], face: (p, won) => `/brand/gods/${godOf(p.color)}${won ? "" : "-stone"}.webp`, win: (w) => `${w} saw Medusa coming`, none: "Medusa got everybody", alone: "Medusa got you!", out: "Turned to stone!" },
  "last-card": { chip: [138, 64], win: (w) => `${w} got the last cape`, none: "Nobody got the cape", alone: "No cape for you!", out: "Still getting changed!" },
  holdem: { chip: [140, 60], win: (w) => `Best in show: ${w === "You" ? "you" : w}!`, none: "The dogs win again", alone: "Cone of shame!", out: "Cone of shame!" },
  blackjack: { chip: [112, 66], win: (w, n) => `${w} ${verb(n, "tames", "tame")} the panther`, none: "The panther got everybody", alone: "On ice!", out: "Chill out!" },
  roulette: { chip: [120, 68], win: (w, n) => `${w} ${verb(n, "keeps", "keep")} the car and the house`, none: "The house keeps the house", alone: "It’s the bus home!", out: "Wait for the bus!" },
  "close-call": { chip: [120, 70], win: (w, n) => `${w} ${verb(n, "leads", "lead")} the parade`, none: "Everybody missed", alone: "Off with the clowns!", out: "Back in the bucket!" },
  "full-house": { chip: [118, 66], win: (w, n) => `${w} ${w === "You" || n.length > 1 ? "are" : "is"} top of the charts`, none: "Nobody made the charts", alone: "Not a hit tonight", out: "You’re a B-side!" },
  "take-your-pick": { chip: [122, 66], win: (w, n) => (w === "You" ? "You rock, they wait" : `${w} ${verb(n, "rocks", "rock")}, you wait`), none: "Nobody’s on stage", alone: "Back of the queue!", out: "Back of the queue!" },
  "double-bill": { chip: [112, 62], win: (w) => `${w} can read a map`, none: "Everybody’s lost", alone: "Lost in the jungle!", out: "Lost in the jungle!" },
  "sound-check": { chip: [124, 70], win: (w, n) => `${w} ${verb(n, "outshines", "outshine")} them all`, none: "Lights out, everybody!", alone: "Lights out!", out: "Snuffed out!" },
  "lie-detector": { chip: [120, 68], win: (w) => `${w} stayed dry`, none: "Everybody got gunged", alone: "Gunged!", out: "You got gunged!" },
  wordsmith: { chip: [124, 64], win: (w, n) => `${w} ${verb(n, "has", "have")} the last word`, none: "The computer has the last word", alone: "The computer has the last word", out: "Lost for words!" },
  "inside-job": { chip: [128, 62], win: () => "Your side wins", none: "Your side lost", out: "You're on dish duty!" },
};
export const hasSet = (id) => !!(LOOK[id] && SETS[id]);

const list = (n) => (n.length < 3 ? n.join(" and ") : n.length === 3 ? `${n[0]}, ${n[1]} and ${n[2]}` : `${["Four", "Five", "Six", "Seven", "Eight"][n.length - 4]} players`);
const px = (v) => `calc(var(--k) * ${Math.round(v * 10) / 10}px)`;
const art = (id, which, front) => `/brand/ends/${id}-${SETS[id][which]?.a || which}${front ? "-front" : ""}.webp`;
const X0 = 225, Y0 = 196, WIDE = 830, HIGH = 550; // the part of the 1600 x 900 page the sets were drawn in

/** One picture, where it was drawn. */
const layer = (src, [x, y, w, hh], cls, dx = 0) => h("img", { class: cls, src, alt: "", draggable: "false", style: { left: px(x - X0 + dx), top: px(y - Y0), width: px(w), height: px(hh) } });
const faceEl = (src, cls = "") => h("span", { class: "es-chip es-face " + cls }, h("img", { src, alt: "", draggable: "false" }));
const chipAt = (p, [x, y], d, cls, wait, face) => { const c = face ? faceEl(face(p, cls === "win"), cls) : nameChipEl(p, "es-chip " + cls); Object.assign(c.style, { left: px(x - X0), top: px(y - Y0), width: px(d), height: px(d), animationDelay: `${wait}s` }); return c; };

/** What is written on the pub's sign: as large as the name lets it be. */
const lettering = (text, w, hh) => { const e = h("div", { class: "es-sign", html: `<svg viewBox="0 0 ${w} ${hh}"><text x="${w / 2}" y="${hh / 2}" text-anchor="middle" dominant-baseline="central" font-size="${Math.round(Math.min(32, w / text.length * 1.62) * 10) / 10}"></text></svg>` }); e.querySelector("text").textContent = text.toUpperCase(); return e; };

/** Spectrum's tins of paint are the players' own colours, so they are pictures of their own. */
const tin = (p, [x]) => { const n = "t" + Math.min(8, rimOf(p.color)); return layer(art("spectrum", n), SETS.spectrum[n].b, "es-front", x - 640); };

/** Balls Deep: a golden cup for each of the winning team (one empty cup when nobody won), standing behind the others' red ones: [{ x, w, top, high }]. */
const golds = (n) => Array.from({ length: n || 1 }, (_, i) => { const w = [215, 200, 178, 160][(n || 1) - 1] || 143, high = n > 1 ? 280 : 305; return { x: 640 + (i - ((n || 1) - 1) / 2) * w * 1.03, w, high, top: 674 - high }; });

/** Wordsmith: the winners' names in golden tiles on the rack, with the winners on top (the word is OOPS when the computer won), and everybody else on their own first letter. */
const tileEl = (l, x, y, w, skin, wait) => { const v = l === "&" ? "" : VAL[l] ?? "", e = h("div", { class: "es-tile", html: `<svg viewBox="0 0 100 101"><image href="/brand/wordsmith/film/tile-${skin}.webp" width="100" height="101"/><g fill="${{ cream: "#3b2430", gold: "#5a3200" }[skin] || "#fff"}" font-family="Open Sans, sans-serif" font-weight="800" text-anchor="middle"><text x="47" y="73" font-size="60"></text><text x="82" y="88" font-size="19">${v}</text></g></svg>` }); e.querySelector("text").textContent = l; Object.assign(e.style, { left: px(x - X0), top: px(y - Y0), width: px(w), height: px(w * 1.01), animationDelay: `${wait}s` }); return e; };
function nameTiles(up, S, d) {
  const l = [...(up.length ? spelling(up.map((p) => p.name)) : "OOPS")], at = []; let len = 0; for (const c of l) { if (c !== " ") at.push([c, len]); len += c === " " ? .4 : 1.03; }
  const w = Math.min(S.s ? 104 : 150, 730 / len), left = 640 - len * w / 2, y = S.b[1] + 3 - w, n = up.length, s = n < 2 ? (S.s ? d : d * 1.35) : Math.min(d * .8, len * w / n, 730 / n), gap = n > 1 ? Math.max(s, len * w * .9 / n) : 0;
  return { tiles: at.map(([c, x], i) => tileEl(c, left + x * w, y, w, n ? "gold" : skinOf(c), .3 + i * .09)), spots: up.map((_, i) => [640 + (i - (n - 1) / 2) * gap, y - s / 2 + 3, s]) };
}

/** wide = how wide a picture is for its height. The winner's chip, or several smaller ones side by side when they tie: [{ x, y, d }]. */
function share([x, y], d, n, wide = 1) {
  if (n < 2) return [[x, y, d]];
  const rows = n > 3 ? 2 : 1, per = Math.ceil(n / rows), s = d * (n === 2 ? .7 : n < 5 ? .56 : .46);
  return Array.from({ length: n }, (_, i) => { const r = Math.floor(i / per), c = Math.min(per, n - r * per); return [x + (i % per - (c - 1) / 2) * s * 1.04 * wide, y + (r - (rows - 1) / 2) * s * 1.05, s]; });
}

/**
 * ranked = everybody, winners first. winners = how many of them won. title = a line of the game's own.
 * side = the high score board; foot = the two buttons.
 */
export function endPage(id, ranked, winners, { title, side, foot, value }) {
  const L = LOOK[id], up = ranked.slice(0, winners), rest = ranked.slice(winners), table = id === "inside-job", words = id === "wordsmith", cups = id === "balls-deep" ? golds(up.length) : null;
  const which = id === "motive" ? "7" : String(Math.min(table ? 5 : 8, rest.length)), S = SETS[id][which], say = value || ((p) => (L.money ? "$" : "") + p.score.toLocaleString() + (L.unit || ""));
  const cupArt = (front) => (cups || []).map((c) => layer(art(id, "gold", front), [c.x - c.w / 2, c.top, c.w, c.high], front ? "es-front" : "es-art"));
  const set = h("div", { class: "es-set" }, layer(art(id, which), S.b, "es-art"));
  if (S.c?.length > 7) set.style.setProperty("--cap", 93);
  const cap = (at, name, p, cls = "") => at && set.append(h("div", { class: "es-cap" + cls, style: { left: px(at[0] - X0), top: px(at[1] - Y0) } }, name ? h("b", {}, name) : null, h("span", { class: ranked.length === 1 ? "big-score" : null }, say(p))));
  const seat = (i) => S.s[i] || S.w || S.s[i % S.s.length]; // an eighth guest in the hotel has the roof when nobody won it
  rest.forEach((p, i) => set.append(chipAt(p, seat(i), L.chip[1], "", .5 + (rest.length - i) * .1, L.face)));
  const spell = words ? nameTiles(up, S, L.chip[0]) : null; if (spell) { set.append(...spell.tiles); rest.forEach((p, i) => { const [x, y] = seat(i), c = [...spelling([p.name])][0]; set.prepend(tileEl(c, x - 29, y + 29, 58, skinOf(c), .3 + i * .06)); }); }
  const spots = spell ? spell.spots : table ? up.map((_, i) => [...(S.t[i] || S.t[0]), i ? 92 : L.chip[0]]) : cups ? cups.map((c) => [c.x, c.top - c.w * .1, up.length > 1 ? c.w * .62 : L.chip[0]]) : share(S.w, L.chip[0], up.length, L.face ? .72 : 1);
  if (L.lift && up.length > 3) spots.forEach((s) => { s[1] -= L.lift; });
  up.forEach((p, i) => { const c = chipAt(p, spots[i], spots[i][2], "win", 1.3 + i * .12, L.face); if (L.crown) crownOn(c, p); set.append(c); });
  if (L.goat) { const [face, at] = L.goat[up.length ? "won" : "lost"]; set.append(layer(`/brand/mountain/goat-${face}.webp`, at, "es-front")); }
  if (cups) set.prepend(...cupArt(), ...set.querySelectorAll(".win"), ...cupArt(true)); // behind the others and their cups
  if (S.n) { const [x, y, w, hh] = S.n, e = lettering(L.sign(up.map((p) => p.name)), w, hh); Object.assign(e.style, { left: px(x - X0), top: px(y - Y0), width: px(w), height: px(hh) }); set.append(e); }
  if (S.f) set.append(layer(art(id, which, true), S.f, "es-front"));
  if (id === "spectrum") rest.forEach((p, i) => set.append(tin(p, seat(i))));
  rest.forEach((p, i) => cap(S.c?.[i] && [S.c[i][0], S.c[i][1] - (L.up || 0)], p.name, p));
  if (table) up.forEach((p, i) => cap(S.tc[i], p.name, p, " card")); else if (cups && up.length > 1) up.forEach((p, i) => cap([cups[i].x, cups[i].top + 40], p.name, p, " card")); else if (up.length) cap(S.cw, "", up[0], " top");
  const names = up.map((p) => p.name), line = title || (up.length ? L.win(list(names), names) : ranked.length > 1 ? L.none : L.alone || L.out);
  const page = h("div", { class: "cashier result es", "data-g": id, "data-n": ranked.length },
    h("div", { class: "es-main" }, h("h1", { class: "es-title", style: { "--len": Math.max(1, line.length / 30) } }, line), set, h("div", { class: "es-foot" }, foot)),
    h("div", { class: "es-side" }, side, ranked.length > 1 ? h("table", { class: "es-list" }, ranked.map((p) => h("tr", {}, h("td", {}, p.name), h("td", {}, say(p))))) : null));
  fit(page);
  return page;
}

/** The biggest the page can be with room round it. Too small for the names in the picture? Then they are listed beside it (es-list). */
function fit(page) {
  const set = () => {
    const w = innerWidth - (parseFloat(getComputedStyle(document.body).paddingLeft) || 0), tall = innerHeight > w, low = !tall && innerHeight < 560;
    const k = tall ? Math.min(1.5, w / 880) : low ? Math.min(w / 1230, (innerHeight - 96) / 600) : Math.min(w / 1600, innerHeight / 900);
    page.style.setProperty("--k", k.toFixed(3)); page.classList.toggle("tall", tall); page.classList.toggle("low", low);
  };
  set();
  const again = () => (page.isConnected ? set() : removeEventListener("resize", again));
  addEventListener("resize", again);
}

/** The same thing on a player's own phone: their chip on the throne, or in a cell. m = { id, score, place, of, won, title, icon }. */
export function phoneEnd(m, chip, color, ordinal) {
  const L = LOOK[m.id], sets = SETS[m.id], which = !m.won ? "l" : sets.w ? "w" : "0", S = sets[which], tins = m.id === "spectrum" && !m.won ? "t" + Math.min(8, rimOf(color)) : "";
  const all = [S.b, S.f, tins && sets[tins].b].filter(Boolean), at = m.won ? (S.t ? S.t[0] : S.w) : S.s[0], d = m.won ? L.chip[0] : L.chip[1] * .88;
  const x = Math.min(...all.map((b) => b[0])), r = Math.max(...all.map((b) => b[0] + b[2])), y = Math.min(at[1] - d * (L.crown && m.won ? 1.15 : .85), ...all.map((b) => b[1])), b = Math.max(...all.map((q) => q[1] + q[3])), w = r - x, hh = b - y;
  const put = (e, [a, c, u, v]) => { Object.assign(e.style, { left: `${(a - x) / w * 100}%`, top: `${(c - y) / hh * 100}%`, width: `${u / w * 100}%`, height: `${v / hh * 100}%` }); return e; };
  const img = (src, box) => put(h("img", { src, alt: "", draggable: "false" }), box); if (L.face) chip = faceEl(L.face({ ...m, color }, m.won)); chip.classList.add("es-chip"); if (L.crown && m.won) crownOn(chip, { color, icon: m.icon });
  return h("div", { class: "pc-cashier pe", "data-g": m.id },
    h("h1", { class: "es-title" }, m.won ? m.title : L.out),
    h("div", { class: "pe-set", style: { "--w": w, "--h": hh } }, img(art(m.id, which), S.b), put(chip, [at[0] - d / 2, at[1] - d / 2, d, d]), S.f ? img(art(m.id, which, true), S.f) : null, S.n ? put(lettering(L.sign(["You"]), S.n[2], S.n[3]), S.n) : null, tins ? img(art(m.id, tins), sets[tins].b) : null),
    h("div", { class: "pe-score" }, m.of > 1 ? h("span", {}, `${ordinal(m.place)} of ${m.of}`) : null, h("b", { class: "big-score" }, (L.money ? "$" : "") + (typeof m.score === "number" ? m.score.toLocaleString() : m.score) + (L.unit || ""))));
}
/** What the winner's phone says at the top. */
export const ownTitle = (id, title) => title || LOOK[id].win("You", ["You"]);
