// Truth or Sip: The Last Confession (Kevin's pick 2026-12-26). A chapel turned pub: everyone sits in the pew and takes turns in the booth with
// Father Pint. Answer the question out loud and the room votes on whether it believes you (a halo and 10 points), or take a sip (devil horns).
// Phones: the question and the votes are on the phones. No phones: pass the remote and vote out loud.
import { h, lifecycle, shuffle, getPref, setPref } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { isParty, phoneWait, phoneTell } from "../../lib/party.js";
import { choose, wait } from "../../lib/tablegame.js";
import { drinkLobby, seated, SAFE, softMode } from "../../lib/drinks.js";
import { chipEl } from "../../lib/players.js";
import { avatarPic } from "../../data/avatars.js";
import { lookFelt } from "../../lib/looks.js";
import { preload } from "../../lib/samples.js";
import { play as sound } from "../../lib/fx.js";
import { musicStart, themeSong } from "../../lib/music.js";
import { TRUTHS } from "../../data/drinking.js";

const PICK_MS = 45_000, VOTE_MS = 60_000; // the vote waits for the story, so it gets longer
const LINES = {
  ask: ["Go on, my child. Nobody’s listening. Well, just the whole pub.", "Speak freely. I’ve heard worse. Mostly from {n}.", "Truth, or the bar? Both are open.", "Take your time. The barrels aren’t going anywhere.",
    "Let it out, {n}. The walls are thick. The door isn’t.", "I shall tell no one. I can’t speak for the pew.", "Confess, {n}, or wet your whistle.", "Remember, {n}: he who dodges, drinks.", "I left my glasses at the bar, but I can still see that face, {n}.", "Bless you, {n}. This should be good."],
  tell: ["Out loud, please. The back pew is deaf.", "Lean in, everyone. Here it comes.", "And the whole truth, {n}. I can smell the other kind.", "Pew, watch the eyebrows. It’s always the eyebrows.", "Go on. Leave nothing out, especially names."],
  yes: ["An honest soul! In this pub!", "I believe you, {n}. I wish I didn’t.", "Bless you, {n}. And yikes.", "A miracle. Somebody told the truth.", "Halo’s on the house, {n}.", "Forgiven. Not forgotten. Never forgotten."],
  no: ["Fibbing in a chapel, {n}? Bold.", "The pew has spoken. The pew says pants on fire.", "I’ve poured straighter pints than that story.", "Horns suit you, {n}.", "That’s a sip, and three Hail Marys. The cocktail."],
  sip: ["Your secret is safe. Your glass isn’t.", "Ah, the coward’s communion.", "Bottoms up, {n}. We’ll all just imagine it, then.", "Silence! The guiltiest sound there is.", "Drink, my child. We’ll assume the worst."],
  late: ["{n} has gone quiet. The Lord hates a time waster.", "Too slow, {n}. That’s a sip."],
};
const decks = {};
const lineOf = (key, p) => { if (!decks[key]?.length) decks[key] = shuffle(LINES[key].slice()); return decks[key].pop().replaceAll("{n}", p.name); };

const HALO = '<svg class="vow-halo" viewBox="0 0 30 18" aria-hidden="true"><ellipse cx="15" cy="9" rx="12" ry="6"/></svg>';
const HORNS = '<svg class="vow-horns" viewBox="0 0 30 21.6" aria-hidden="true"><path d="M3 0C-2 10 2 20 13 21.6L14 12C9 11 5 7 3 0ZM27 0C32 10 28 20 17 21.6L16 12C21 11 25 7 27 0Z"/></svg>';
// The big pair for a chip: shaded, one on each side of the head
const HORN = '<path d="M12 40C-6 27 -5 8 9 -3C8 9 14 17 27 22C25 31 20 37 12 40Z" fill="url(#vow-horn)" stroke="#6d0818" stroke-width="1.2"/><path d="M4 12C2 21 6 29 13 34" fill="none" stroke="#ffb3a8" stroke-width="2.6" stroke-linecap="round" opacity=".75"/>';
const BIG_HORNS = `<svg class="vow-horns" viewBox="0 0 100 44" aria-hidden="true"><g>${HORN}</g><g transform="matrix(-1 0 0 1 100 0)">${HORN}</g></svg>`;
const FLAG = '<svg class="vow-cloth" viewBox="0 0 114 118" preserveAspectRatio="none" aria-hidden="true"><path class="c" d="M3 0H111V90L57 115L3 90Z"/><path d="M3 0H111V90L57 115L3 90Z" fill="url(#vow-fold)"/><path class="s" d="M9 0V86L57 108L105 86V0"/><path class="e" d="M3 0V90L57 115L111 90V0"/><circle cx="57" cy="119" r="6"/></svg>';
const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="vow-fold"><stop offset="0" stop-opacity=".28"/><stop offset=".3" stop-color="#fff" stop-opacity=".16"/><stop offset=".6" stop-opacity=".06"/><stop offset="1" stop-opacity=".3"/></linearGradient><linearGradient id="vow-horn" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#ff7a5c"/><stop offset=".45" stop-color="#e3203c"/><stop offset="1" stop-color="#8f0d22"/></linearGradient></defs></svg>';

/** The questions for a game: mostly from the level that was picked, never the same one twice, and ones this device hasn't had lately first. */
export function deal(level, n) {
  const seen = String(getPref("tos:seen", "")).split(",").filter(Boolean), at = new Map(seen.map((k, i) => [k, i]));
  const bank = (lv) => shuffle(TRUTHS[lv].map((q, i) => ({ q, k: lv[0] + i }))).sort((a, b) => (at.get(a.k) ?? -1) - (at.get(b.k) ?? -1));
  const mix = { mild: [["mild", 1]], spicy: [["spicy", .75], ["mild", 1]], wild: [["wild", .7], ["spicy", .8], ["mild", 1]] }[level], out = [];
  for (const [lv, part] of mix) out.push(...bank(lv).slice(0, Math.ceil((n - out.length) * part)));
  const used = new Set(out.map((x) => x.k));
  setPref("tos:seen", [...seen.filter((k) => !used.has(k)), ...used].slice(-400).join(","));
  return shuffle(out).map((x) => x.q);
}

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  themeSong("fatherpint", "backpew"); // sung once on the start screen
  const opts = drinkLobby({ levels: true, key: game.id });
  preload(["bell", "choir", "boing", "laugh", "gasp", "m-glug", "tick"]);
  await intro(ui.body, game, { extra: opts,
    rules: ["Everyone sits in the pew. One at a time, you're called into the booth and your question goes up on the board.", "Truth: answer it out loud, honestly. Then the room votes. If they believe you, it's a halo and 10 points. If they don't, you sip.", "Sip: keep your secret, take a drink and wear the devil horns.", "Most halos at the end wins."] });
  if (!life.alive) return;
  musicStart("backpew");
  lookFelt("truth");
  const players = await seated(ui.body, 2);
  if (!life.alive) return;
  const party = isParty(players), n = players.length, rounds = n < 4 ? 5 : n < 6 ? 4 : 3, turns = n * rounds;
  const deck = deal(opts.level(), turns), T = chapel(ui, players);
  phoneWait("Take a pew. Father Pint is on his way.");
  await wait(party ? 3000 : 900); // the curtain is still opening
  for (let t = 0; t < turns && life.alive; t++) {
    const p = players[t % n], q = deck[t], others = players.filter((x) => x !== p);
    T.round(Math.floor(t / n) + 1, rounds, t + 1, turns);
    T.board(h("p", { class: "vow-who big" }, `${p.name}, you’re up`));
    T.enter(p); sound("bell");
    if (party) { for (const o of others) phoneTell(o.id, { t: "wait", text: `${p.name} is in the booth…` }); phoneTell(p.id, { t: "wait", text: "You’re up. Into the booth!" }); }
    await wait(1500);
    if (!life.alive) return;

    // truth or sip?
    const acts = h("div", { class: "vow-acts" });
    T.board(h("p", { class: "vow-who" }, `${p.name}, confess…`), T.question(q), acts);
    T.say(lineOf("ask", p));
    if (p.remote) acts.append(h("span", { class: "vow-pill" }, "Truth"), h("span", { class: "vow-pill dodge" }, "Sip"));
    const ms = p.remote ? PICK_MS : 0;
    const pick = (await choose([p], acts, { q, ms, bar: ms ? T.clock(ms) : null, cls: "vow-pick", buttons: [{ id: "truth", label: "Truth" }, { id: "sip", label: "Sip", style: "alt" }], phone: () => ({ look: "tos" }) })).get(p.id);
    if (!life.alive) return;
    T.clock(0);

    // the answer, and what the room makes of it
    let good = false, votes = null;
    if (pick === "truth") {
      T.say(lineOf("tell", p));
      const box = h("div", { class: "vow-acts" }), left = h("p", { class: "vow-sub" });
      const count = (k) => { left.textContent = k ? `${k} still to vote on ${k === 1 ? "their phone" : "their phones"}` : "The votes are in"; };
      T.board(h("p", { class: "vow-who" }, `Out loud, ${p.name}. Do we believe it?`), T.question(q, true), party ? left : null, box);
      let todo = others.length;
      if (party) { count(todo); phoneTell(p.id, { t: "wait", text: "Out with it! Tell the room." }); }
      const buttons = [{ id: "yes", label: "We believe it" }, { id: "no", label: "Nonsense", style: "alt" }];
      if (party) {
        votes = await choose(others, null, { q, ms: VOTE_MS, bar: T.clock(VOTE_MS), buttons, phone: () => ({ look: "tosv", who: p.name }), onIn: (o) => { count(--todo); T.voted(o); sound("tick"); } });
      } else votes = await choose([p], box, { q: "Does the room believe it?", cls: "vow-pick", buttons });
      if (!life.alive) return;
      T.clock(0);
      const no = [...votes.values()].filter((v) => v === "no").length, yes = [...votes.values()].filter((v) => v === "yes").length;
      good = yes >= no; // a tie, or a room that didn't vote, gives you the benefit of the doubt
      if (party) T.votes(votes);
    }
    if (good) { p.score += 10; p.truths = (p.truths || 0) + 1; } else p.dodged = (p.dodged || 0) + 1;
    T.judge(p, good);
    sound(good ? "choir" : "boing");
    if (!good) sound(pick === "truth" ? "gasp" : "laugh", { delay: .35 });
    const drink = softMode() ? "Take a sip of your soft drink!" : "Take a sip!";
    const tally = votes && party ? [...votes.values()] : [], ys = tally.filter((v) => v === "yes").length, ns = tally.filter((v) => v === "no").length;
    const head = good ? "Believed!" : pick === "truth" ? "Nonsense!" : "Sip!";
    const sub = good ? `${p.name} gets a halo and 10 points` : pick === "truth" ? `Nobody’s buying it, ${p.name}. ${drink}` : pick === "sip" ? `${p.name}’s secret is safe. ${drink}` : `Time’s up, ${p.name}. ${drink}`;
    const foot = h("div", { class: "vow-acts", "data-own": "1" });
    T.board(h("p", { class: "vow-big" + (good ? "" : " dodge") }, head), h("p", { class: "vow-sub" }, !good && ys && pick === "truth" ? `The pew has spoken, ${p.name}. ${drink}` : sub), ys + ns ? h("p", { class: "vow-tally", "aria-label": `${ys} believed it, ${ns} didn't` }, tallyEl(HALO, ys), tallyEl(HORNS, ns)) : null, foot);
    T.say(lineOf(good ? "yes" : pick === "truth" ? "no" : pick === "sip" ? "sip" : "late", p));
    if (party) { for (const o of others) phoneTell(o.id, { t: "wait", text: good ? `${p.name} told the truth!` : pick === "truth" ? `${p.name} takes a sip!` : `${p.name} kept it secret.` }); phoneTell(p.id, { t: "wait", text: good ? "They believe you! +10" : drink }); }
    await nextOrAuto(foot, players, t + 1 < turns ? "Next confession" : "Final scores", 12000);
    if (!life.alive) return;
    T.leave(p);
  }
  if (!life.alive) return;
  T.stop();
  finish(ui.body, game, players, { lines: ["10 points for every truth the room believed.", SAFE], onAgain: () => play(root, game) });
}
const tallyEl = (svg, k) => { const e = h("span", {}); e.innerHTML = svg; e.append(h("b", {}, k)); return e; };

/* ---------------- the chapel ---------------- */
// Stage units, 1600 x 900: the pew's seats, and the two booths.
const SEAT_Y = 632, BOOTH = { x: 1417, y: 520 };
function chapel(ui, players) {
  const el = (cls, ...kids) => h("div", { class: cls }, ...kids), n = players.length, gap = n > 6 ? 130 : 150, x = (i) => 800 + (i - (n - 1) / 2) * gap;
  const board = el("vow-board"), say = h("b", { "aria-live": "polite" }), round = el("vow-end l"), time = el("vow-end r"), flare = el("vow-flare"), pint = h("img", { class: "vow-pint", src: "/brand/confession/pint.webp", alt: "" });
  board.setAttribute("aria-live", "polite");
  const chips = new Map(), flags = new Map();
  for (const [i, p] of players.entries()) {
    const c = el("vow-chip", chipEl(p)), top = avatarPic(p.icon, p.color).box[1]; // how high the hat goes, in hundredths of the chip
    c.style.cssText = `--x:${x(i)}px;--y:${SEAT_Y}px;--top:${top}`; chips.set(p.id, c);
    const f = el("vow-flag"); f.innerHTML = FLAG; f.style.cssText = `--x:${x(i)}px;--c:var(${p.color})`;
    const good = h("b", {}, "0"), bad = h("b", {}, "0"), a = h("span", {}), b = h("span", {}); a.innerHTML = HALO; b.innerHTML = HORNS; a.append(good); b.append(bad);
    const nm = h("div", { class: "vow-nm" }, h("span", {}, p.name));
    f.append(nm, h("div", { class: "vow-sc" }, a, b)); flags.set(p.id, { f, a, b, good, bad, nm });
  }
  const defs = h("i"); defs.innerHTML = DEFS;
  const stage = el("vow-stage", defs, el("vow-room"), el("vow-room side l"), el("vow-room side r"), flare, el("vow-dust"), pint, board, el("vow-pew", ...chips.values()), el("vow-front"), el("vow-front side l"), el("vow-front side r"),
    el("vow-rail", el("vow-velvet"), round, el("vow-say", h("small", {}, "Father Pint"), say), time), el("vow-flags", ...[...flags.values()].map((v) => v.f)));
  ui.body.replaceChildren(h("div", { class: "vow", id: "vow" }, stage));
  // The bench and the velvet stay on the bottom edge whatever shape the screen is; a squarer screen sees more of the ceiling.
  const fit = () => {
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, k = Math.min(w / 1480, innerHeight / 900);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight - 900 * k}px) scale(${k})`;
  };
  fit(); window.addEventListener("resize", fit);
  const names = () => { for (const { nm } of flags.values()) { const s = nm.firstChild, size = () => { let z = 29; nm.style.fontSize = z + "px"; while (s.offsetWidth > nm.clientWidth && z > 11) nm.style.fontSize = --z + "px"; return z; }; if (size() < 18 && s.textContent.includes(" ")) { s.textContent = s.textContent.split(" ")[0]; size(); } } }; // a long full name goes by its first name
  names(); document.fonts?.ready.then(names);
  const T = {
    stop() { window.removeEventListener("resize", fit); },
    round(r, of, t, turns) { round.replaceChildren(h("small", {}, "Round"), `${r} of ${of}`); T.idle = [h("small", {}, "Confession"), `${t} of ${turns}`]; T.clock(0); },
    /** The seconds on the velvet; without a clock it shows how many confessions there have been. Returns the bar collect() moves. */
    clock(ms) {
      if (!ms) { time.classList.remove("low"); time.replaceChildren(...(T.idle || [])); return null; }
      const b = h("em", {}), set = (f) => { const s = Math.ceil((f * ms) / 1000); b.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; time.classList.toggle("low", s <= 10); };
      time.replaceChildren(b); set(1); return { set };
    },
    board(...kids) { const b = el("vow-in", ...kids); board.replaceChildren(b); const q = b.querySelector(".vow-q"); if (q) { const small = q.classList.contains("small"); let z = small ? 34 : 46; const at = () => { q.style.fontSize = z + "px"; return q.offsetHeight / (z * 1.2); }; if (at() > 2.1) { z = small ? 31 : 40; while (at() > 3.1 && z > 22) z--; } } },
    question: (q, small) => h("p", { class: "vow-q" + (small ? " small" : "") }, q),
    say(text) { say.textContent = `“${text}”`; let z = 31; say.style.fontSize = z + "px"; while (say.offsetWidth > 820 && z > 20) say.style.fontSize = --z + "px"; pint.classList.remove("talk"); void pint.offsetWidth; pint.classList.add("talk"); },
    enter(p) { const c = chips.get(p.id); c.classList.add("in"); c.style.setProperty("--x", BOOTH.x + "px"); c.style.setProperty("--y", BOOTH.y + "px"); flags.get(p.id).f.classList.add("on"); },
    leave(p) {
      const c = chips.get(p.id); c.classList.remove("in", "good", "bad"); c.querySelectorAll(":scope > svg").forEach((s) => s.remove());
      c.style.setProperty("--x", x(players.indexOf(p)) + "px"); c.style.setProperty("--y", SEAT_Y + "px"); flags.get(p.id).f.classList.remove("on"); flare.className = "vow-flare";
      for (const o of chips.values()) o.querySelector(".vow-vote")?.remove();
    },
    voted(o) { chips.get(o.id).append(h("span", { class: "vow-vote" }, "✓")); },
    /** What each person in the pew voted, over their chip. */
    votes(m) { for (const [id, v] of m) { const c = chips.get(id); c.querySelector(".vow-vote")?.remove(); if (!v) continue; const e = h("span", { class: "vow-vote " + v }); e.innerHTML = v === "yes" ? HALO : HORNS; c.append(e); } },
    /** The halo drops on, or the horns sprout, and the flag counts it. */
    judge(p, good) {
      const c = chips.get(p.id), v = flags.get(p.id); c.classList.add(good ? "good" : "bad"); c.insertAdjacentHTML("beforeend", good ? HALO : BIG_HORNS); flare.className = "vow-flare " + (good ? "good" : "bad");
      v.good.textContent = p.truths || 0; v.bad.textContent = p.dodged || 0; const s = good ? v.a : v.b; s.classList.remove("new"); void s.offsetWidth; s.classList.add("new");
    },
  };
  return T;
}
