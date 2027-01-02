// BEHIND THE WISTERIA (Kevin's own game and story, 2027-01-03). Papa has died and left his enchanted estate to all of you, with a letter: somewhere in the garden is a
// door that shows itself to whoever finds all six clues. Everybody secretly picks a place on the map, solves the puzzle there, and the quickest wins the glass petal
// that was hidden in it. Six different petals wake the door; one last riddle opens it, and behind it is one of six magical lands, where Papa is waiting for the winner.
// The words and places: data/wisteria.js. The puzzles, the same ones on the TV and on phones: lib/wistpuzzles.js. Phones: phone/wisteria.js. The look: css/wisteria.css.
import { musicStart } from "../lib/music.js";
import { h, shuffle, sleep, lifecycle, timerBar, countdown } from "../lib/util.js";
import { shell, intro, finish } from "../lib/ui.js";
import { collect, gamePlayers, party, phoneTell, phoneWait } from "../lib/party.js";
import { lookFelt } from "../lib/looks.js";
import { soundSet } from "../lib/fx.js";
import { knows, slip, think, withRivals } from "../lib/rivals.js";
import { ART, CAST, DOOR, FAMILY, LANDS, PETALS, PLACES, castOf, placeOf } from "../data/wisteria.js";
import { make, mount } from "../lib/wistpuzzles.js";
import { castPic, flower, petalEl, placeGrid, riddleBox } from "../lib/wistparts.js";

const PICK_MS = 40_000, PUZZLE_MS = 80_000, DOOR_MS = 40_000, ROUNDS = 14, FILM = ART + "film/";
const sfx = soundSet({ pick: "press", go: "swipe", tap: "press", good: "right", bad: "phonewrong", petal: "bonus", wake: "harp", duel: "dun", letter: "envelope", glow: "ripple", open: "victory", note: "bell" });
const list = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);

export default async function play(root, game) {
  const life = lifecycle(), ui = shell(root, game);
  delete document.body.dataset.felt;
  await intro(ui.body, game, { rules: ["Everybody secretly picks a place on the map. Each one is hiding a glass petal.", "Solve the puzzle you find there. If somebody else went to the same place, only the quickest gets the petal.",
    "Collect all six different petals: sun, moon, rose, leaf, swallow and moth.", "With all six, the hidden door shows itself. Answer its riddle to open it, and see what’s behind."] });
  if (!life.alive) return;
  ui.body.querySelector(".lobby3")?.remove(); lookFelt("wisteria");

  const players = withRivals(gamePlayers().slice(0, 8)), me = players.find((p) => !p.remote && !p.cpu) || null, phones = players.filter((p) => p.remote);
  for (const p of players) { p.cast = castOf(p.color); if (p.cpu) p.name = p.cast.name.split(" ")[0]; p.petals = new Set(); p.score = 0; p.help = false; }
  const wait = async (ms) => { await sleep(ms); return life.alive; }, need = (p) => PETALS.filter((x) => !p.petals.has(x.id)), full = (p) => p.petals.size >= 6;

  /* ---------- the stage ---------- */
  const map = h("div", { class: "bw-map" }, h("span", { class: "bw-title" }, "Behind the Wisteria")), say = h("div", { class: "bw-say", "aria-live": "polite" }), seats = h("div", { class: "bw-seats", "data-n": players.length }), over = h("div", { class: "bw-over" }), bar = timerBar(), stage = h("div", { class: "bw", id: "bw" }, h("div", { class: "bw-blur" }), map, seats, say, over);
  bar.el ? stage.append(h("div", { class: "bw-bar" }, bar.el)) : stage.append(h("div", { class: "bw-bar" }, bar));
  ui.body.append(stage);
  const tell = (big, small = "") => say.replaceChildren(h("b", {}, big), small && h("p", {}, small));
  const marks = new Map(PLACES.map((p) => { const b = h("button", { type: "button", class: "bw-mark", disabled: true, style: { left: p.x * 100 + "%", top: p.y * 100 + "%" } }, h("i"), h("span", {}, p.name)); map.append(b); return [p.id, b]; }));
  const seat = new Map(players.map((p) => { const f = flower(p.petals), el = h("div", { class: "bw-seat", style: { "--c": `var(${p.color})` } }, castPic(p.cast), h("div", {}, h("b", {}, p.name), f)); seats.append(el); return [p.id, { el, paint: () => el.querySelector(".bw-flower").replaceWith(flower(p.petals)) }]; }));
  const tokens = new Map(players.map((p) => { const el = h("div", { class: "bw-token" }, castPic(p.cast)); map.append(el); return [p.id, el]; }));
  const putTokens = (show) => { const at = {}; for (const p of players) { const t = tokens.get(p.id), pl = show && p.place && placeOf(p.place); t.classList.toggle("on", !!pl); if (!pl) continue; const k = (at[p.place] = (at[p.place] ?? -1) + 1), all = players.filter((x) => x.place === p.place).length; t.style.left = `calc(${pl.x * 100}% + ${(k - (all - 1) / 2) * 3.4}em)`; t.style.top = `calc(${pl.y * 100}% - 4.4em)`; } };

  /* ---------- petals ---------- */
  const hidden = {}; { const deal = shuffle([...PETALS, ...PETALS, ...shuffle(PETALS).slice(0, 3)].map((x) => x.id)); PLACES.forEach((p, i) => (hidden[p.id] = deal[i])); }
  const paintMarks = () => marks.forEach((b, id) => { const x = PETALS.find((q) => q.id === hidden[id]); b.querySelector("i").replaceChildren(petalEl(x)); b.setAttribute("aria-label", `${placeOf(id).name}, ${x.name} petal`); });
  const refill = (id) => { const count = (x) => PLACES.filter((p) => p.id !== id && hidden[p.id] === x).length, low = PETALS.filter((x) => count(x.id) < 2); hidden[id] = shuffle(low.length ? low : PETALS)[0].id; };
  paintMarks();

  /* ---------- films and big moments ---------- */
  /** Plays a clip over everything. The next thing starts on its last picture, so there's never a gap. */
  const film = (name, { cls = "" } = {}) => new Promise((res) => {
    const v = h("video", { class: `bw-film ${cls}`, playsinline: "", muted: "", poster: `${FILM}${name}-still.webp` }); v.muted = true; let t;
    const done = () => { clearTimeout(t); window.removeEventListener("gamesroom:leave", done); res(v); };
    v.addEventListener("ended", done, { once: true }); v.addEventListener("error", done, { once: true }); window.addEventListener("gamesroom:leave", done, { once: true }); t = setTimeout(done, 16_000);
    over.replaceChildren(v); over.classList.add("on"); v.src = `${FILM}${name}.mp4`; v.play().catch(() => {}); // the picture stays up if a TV can't play it
  });
  const clearOver = () => { over.classList.remove("on"); over.replaceChildren(); };
  /** Waits ms, or for the button (or Skip on any phone). */
  const pause = (box, ms, label) => new Promise((res) => {
    const b = h("button", { type: "button", class: "bw-btn", onclick: () => done() }, label); box.append(b); b.focus({ preventScroll: true });
    const t = setTimeout(() => done(), ms), heard = (e) => e.detail?.msg?.t === "bw" && e.detail.msg.do === "skip" && done(); party.room?.addEventListener("from", heard); window.addEventListener("gamesroom:leave", done, { once: true });
    for (const p of phones) phoneTell(p.id, { t: "bw", step: "skip", label, text: "Eyes on the big screen." });
    function done() { clearTimeout(t); party.room?.removeEventListener("from", heard); window.removeEventListener("gamesroom:leave", done); b.remove(); phoneWait("Eyes on the big screen."); res(); }
  });

  musicStart("wisteria");
  await film("gates"); if (!life.alive) return;
  sfx("letter"); await film("letter"); if (!life.alive) return;
  { const l = h("div", { class: "bw-letter" }, h("img", { src: ART + "letter.webp", alt: "My dears, The house belongs to all of you now, and so does its mystery. Legend says there is a hidden door in the garden, and that it will reveal itself to whoever finds all six clues. Ten generations of our family have tried. My great grandfather found four. I found five. So here is one last treasure hunt, like the ones we had when you were small. Begin where the sun tells the time and the moon tells lies. Papa" })); over.append(l); await pause(l, 26_000, "Begin the hunt"); }
  if (!life.alive) return; clearOver();

  /* ---------- asking everybody ---------- */
  /** Asks phones, the person at the TV and the computer players together. Gives a Map of id -> { value, left }. local(answer) draws it on the TV and returns a tidy-up. */
  async function askAll(who, { prompt, ms, cpu, local, pace, onAnswer }) {
    if (!me || !who.includes(me)) { if (!who.some((p) => p.remote)) { await wait(1200); return new Map(who.filter((p) => p.cpu).map((p) => [p.id, { value: cpu(p), left: Math.random() * ms * .6 }])); } return collect(who, prompt, { ms, cpu, bar, pace, onAnswer }); }
    const out = new Map(), bots = think(who, ms, cpu, { ...pace, onAnswer });
    await new Promise((res) => { let tidy, timer, over_ = false; const end = (value, left) => { if (over_) return; over_ = true; timer.stop(); window.removeEventListener("gamesroom:leave", gone); tidy?.(); if (value !== undefined) { out.set(me.id, { value, left }); onAnswer?.(me.id, value, left); } res(); }, gone = () => end(); window.addEventListener("gamesroom:leave", gone);
      timer = life.track(countdown(ms, (l) => bar.set(l / ms), () => end())); tidy = local((v) => end(v, timer.left())); });
    bar.set(0); for (const [id, a] of bots.done()) out.set(id, a); return out;
  }
  const facing = () => matchMedia("(max-aspect-ratio: 1/1)").matches;

  /* ---------- a round ---------- */
  let round = 0, told = 0, woken = false; const seen = [];
  for (; life.alive; ) {
    round++; players.forEach((p) => (p.place = null)); putTokens(false); stage.classList.remove("busy");
    const hunting = players.filter((p) => !full(p));
    if (hunting.length) {
      tell(round === 1 ? "Where will you start?" : "Where to next?", me && !full(me) ? "Pick a place. You need one of each petal." : "Everybody picks in secret.");
      const pick = (p) => { const n = need(p).map((x) => x.id), l = PLACES.filter((x) => n.includes(hidden[x.id])); return shuffle(l)[0].id; }, got = new Set();
      const ans = await askAll(hunting, { ms: PICK_MS, cpu: pick, pace: { from: .06, to: .22 }, onAnswer: (id) => { got.add(id); seat.get(id)?.el.classList.add("in"); },
        prompt: (p) => ({ t: "bw", step: "map", cast: p.cast.id, have: [...p.petals], petals: hidden }),
        local: (answer) => {
          if (facing()) { const g = placeGrid(hidden, me.petals, (id) => { sfx("pick"); answer(id); }), s = h("div", { class: "bw-sheet" }, g); stage.append(s); s.querySelector("button:not(:disabled)")?.focus({ preventScroll: true }); return () => s.remove(); }
          const ok = []; marks.forEach((b, id) => { const can = !me.petals.has(hidden[id]); b.disabled = !can; b.classList.toggle("dim", !can); if (can) ok.push(b); b.onclick = () => { sfx("pick"); answer(id); }; }); ok[Math.floor(ok.length / 2)]?.focus({ preventScroll: true });
          return () => marks.forEach((b) => { b.disabled = true; b.onclick = null; b.classList.remove("dim"); });
        } });
      if (!life.alive) return;
      for (const p of hunting) { const v = ans.get(p.id)?.value; p.place = placeOf(v) ? v : pick(p); } seats.querySelectorAll(".in").forEach((e) => e.classList.remove("in"));
      putTokens(true); sfx("go");
      const at = PLACES.map((pl) => ({ pl, who: hunting.filter((p) => p.place === pl.id) })).filter((x) => x.who.length), duel = at.filter((x) => x.who.length > 1).sort((a, b) => b.who.length - a.who.length)[0];
      const petalName = (id) => PETALS.find((x) => x.id === hidden[id]).name.toLowerCase();
      if (duel) { setTimeout(() => life.alive && sfx("duel"), 700); tell(duel.who.length > 2 ? "It’s a stampede!" : "It’s a duel!", `${list(duel.who.map((p) => p.name))} ${duel.who.length > 2 ? "are all" : "are both"} at the ${duel.pl.name}. Only the quickest gets the ${petalName(duel.pl.id)} petal.`); }
      else tell("Off you go!", "Everybody’s gone a different way. Solve it and the petal is yours.");
      phoneWait("Eyes on the big screen."); if (!(await wait(duel ? 3400 : 2400))) return;
      const star = (me && me.place) || shuffle((duel ? [duel] : at).map((x) => x.pl.id))[0]; if (!seen.includes(star)) { seen.push(star); await film(star); if (!life.alive) return; }

      // everybody's puzzle, all at once
      stage.classList.add("busy"); const last = Math.min(...players.map((p) => p.petals.size)), lead = Math.max(...players.map((p) => p.petals.size)), jobs = {};
      for (const { pl, who } of at) { const kind = shuffle(pl.kinds)[0], a = make(kind), b = make(kind, true); for (const p of who) { p.cat = lead - last > 1 && p.petals.size === last; jobs[p.id] = { kind, place: pl.id, d: p.help || p.cat ? b : a, cat: p.cat }; } }
      const cards = h("div", { class: "bw-places", "data-n": Math.min(8, at.length) }, at.map(({ pl, who }) => h("figure", { style: { backgroundImage: `url(${ART}p-${pl.id}.webp)` } }, h("figcaption", {}, pl.name), h("div", { class: "bw-who" }, who.map((p) => h("span", { "data-pid": p.id, class: "bw-solver" }, castPic(p.cast), h("em")))))));
      const mark = (id, v) => { const e = cards.querySelector(`[data-pid="${CSS.escape(String(id))}"]`); if (e) { e.classList.add(v?.ok ? "ok" : "no"); e.querySelector("em").textContent = v?.ok ? "✓" : "✕"; } sfx(v?.ok ? "good" : "bad"); };
      if (me && hunting.includes(me)) over.replaceChildren(); else { over.replaceChildren(cards); over.classList.add("on"); }
      const cat = hunting.filter((p) => p.cat); tell(me && hunting.includes(me) ? placeOf(me.place).name : "Solve it first!", cat.length && !me ? `Biscuit the cat is helping ${list(cat.map((p) => p.name))}.` : "");
      const res = await askAll(hunting, { ms: PUZZLE_MS, cpu: (p) => ({ ok: knows(p, p.help ? .25 : .5) }), pace: { from: .4, to: .85 }, onAnswer: (id, v) => { if (!me) mark(id, v); },
        prompt: (p) => ({ t: "bw", step: "puzzle", cast: p.cast.id, ...jobs[p.id] }),
        local: (answer) => {
          const j = jobs[me.id], host = h("div", { class: "bw-host" }), view = h("div", { class: "bw-play", style: { backgroundImage: `linear-gradient(rgba(14,10,34,.62), rgba(14,10,34,.74)), url(${ART}p-${j.place}.webp)` } }, host, (j.cat || me.help) && h("div", { class: "bw-cat" }, h("img", { src: ART + "i-cat.webp", alt: "" }), h("span", {}, j.cat ? "Biscuit has made this one easier." : "You made a friend here last time. This one’s easier.")));
          over.replaceChildren(view); over.classList.add("on"); let live; live = mount(host, j.kind, j.d, { me: `c-${me.cast.id}`, feel: { tap: () => sfx("tap"), good: () => sfx("good"), bad: () => sfx("bad"), note: (i) => sfx("note") }, done: (ok) => answer({ ok }) });
          return () => live.stop();
        } });
      if (!life.alive) return; await wait(me ? 200 : 900);

      // who won what
      const wins = [], extra = []; players.forEach((p) => (p.help = false));
      for (const { pl, who } of at) { const ok = who.filter((p) => res.get(p.id)?.value?.ok).sort((a, b) => res.get(b.id).left - res.get(a.id).left); if (ok[0]) { ok[0].petals.add(hidden[pl.id]); ok[0].score += 100; wins.push({ p: ok[0], pl, petal: hidden[pl.id] }); ok.slice(1).forEach((p) => { p.help = true; extra.push(p); }); } }
      clearOver(); stage.classList.remove("busy");
      if (wins.length) { const mine = me && wins.find((w) => w.p === me); tell(mine ? `The ${PETALS.find((x) => x.id === mine.petal).name} petal is yours!` : wins.length === 1 ? `${wins[0].p.name} found a petal!` : `${wins.length} petals found!`, me && !mine && res.get(me.id)?.value?.ok ? "You solved it, but somebody got there first. Your next puzzle will be easier." : extra.length && !me ? `${list(extra.map((p) => p.name))} ${extra.length > 1 ? "were" : "was"} just too slow, so the next puzzle will be easier.` : list(wins.map((w) => w.p.name)) + (wins.length > 1 ? " each put one in their window." : " puts it in their window.")); sfx("petal"); }
      else tell("No petals this time.", "The estate is keeping its secrets.");
      for (const p of phones) { const w = wins.find((x) => x.p === p); phoneTell(p.id, { t: "bw", step: "got", cast: p.cast.id, have: [...p.petals], petal: w?.petal || "", ok: !!res.get(p.id)?.value?.ok }); }
      for (const w of wins) { fly(w); refill(w.pl.id); } if (!(await wait(3000))) return; paintMarks(); wins.forEach((w) => seat.get(w.p.id).paint());

      // one of the family wakes up and says what they found out
      if (wins.length && told < FAMILY.length && round % 2 === 1) { const [name, line] = FAMILY[told]; sfx("wake"); const card = h("div", { class: "bw-ghost" }, h("img", { src: `${ART}a-${told}.webp`, alt: "" }), h("div", {}, h("b", {}, name), h("p", {}, `“${line}”`))); told++; say.replaceChildren(); stage.append(card); if (!(await wait(5200))) return; card.remove(); }
    }

    // the door
    let asked = players.filter(full); if (!asked.length && round >= ROUNDS) { const top = Math.max(...players.map((p) => p.petals.size)); asked = players.filter((p) => p.petals.size === top); tell("The wisteria won’t wait any longer.", `${list(asked.map((p) => p.name))} found the most petals, so the door will speak to ${asked.length > 1 ? "them" : "them"} now.`); if (!(await wait(3600))) return; }
    if (!asked.length) continue;
    say.replaceChildren(); if (!woken) { woken = true; sfx("glow"); await film("reveal"); if (!life.alive) return; }
    const winner = await atTheDoor(asked.sort((a, b) => b.petals.size - a.petals.size)); if (!life.alive) return;
    if (winner) { await ending(winner); return; }
    clearOver();
  }

  /** The petal flies from its place on the map down to the winner's window. */
  function fly({ p, pl, petal }) {
    const a = marks.get(pl.id).getBoundingClientRect(), b = seat.get(p.id).el.getBoundingClientRect(), e = h("div", { class: "bw-fly" }, petalEl(PETALS.find((x) => x.id === petal))); document.body.append(e);
    const m = (r, s) => `translate(${r.left + r.width / 2}px, ${r.top + r.height / 2}px) translate(-50%, -50%) scale(${s})`; e.animate([{ transform: m(a, .4), opacity: 0 }, { transform: m(a, 2.2), opacity: 1, offset: .3 }, { transform: m(a, 2), opacity: 1, offset: .5 }, { transform: m(b, .6), opacity: 1 }], { duration: 2200, easing: "ease-in-out" }).finished.catch(() => {}).then(() => e.remove()); seat.get(p.id).el.classList.add("won"); setTimeout(() => seat.get(p.id).el.classList.remove("won"), 4000);
  }

  /** Everybody with a full window hears the same riddle. The quickest right answer opens the door. */
  async function atTheDoor(who) {
    const [q, all] = (DOOR.left ||= []).length ? DOOR.left.pop() : (DOOR.left = shuffle(DOOR)).pop(), opts = shuffle(all), right = all[0], box = h("div", { class: "bw-door", style: { backgroundImage: `url(${ART}door.webp)` } }), rb = riddleBox(q, opts, null, `${list(who.map((p) => p.name))}, the door is listening.`);
    box.append(rb); over.replaceChildren(box); over.classList.add("on"); phoneWait("Somebody has reached the door. Eyes on the big screen.");
    const a = await askAll(who, { ms: DOOR_MS, cpu: (p) => (knows(p, .5) ? right : slip(opts, right)), pace: { from: .35, to: .7 }, prompt: () => ({ t: "bw", step: "door", q, opts }),
      local: (answer) => { const live = riddleBox(q, opts, (v) => { sfx("tap"); answer(v); }, "The door is listening."); rb.replaceWith(live); live.querySelector("button").focus({ preventScroll: true }); return () => live.querySelectorAll("button").forEach((b) => (b.disabled = true)); } });
    if (!life.alive) return null; const ok = who.filter((p) => a.get(p.id)?.value === right).sort((x, y) => a.get(y.id).left - a.get(x.id).left)[0];
    box.querySelectorAll(".bw-opt").forEach((b) => b.classList.add(b.textContent === right ? (ok ? "yes" : "quiet") : "quiet")); sfx(ok ? "good" : "bad");
    box.append(h("p", { class: "bw-verdict" }, ok ? `“${right}.” ${ok.name} is right.` : "The vines creep closer. That isn’t the answer.")); phoneWait(ok ? `${ok.name} has opened the door!` : "The door stays shut. Keep hunting."); await wait(ok ? 2600 : 3600); return ok;
  }

  async function ending(win) {
    win.score += 500; say.replaceChildren(); sfx("open"); await film("open"); if (!life.alive) return;
    const land = shuffle(LANDS)[0], words = h("p", { class: "bw-words" }), scene = h("div", { class: "bw-land" }, landArt(land), h("h2", {}, land.name), h("div", { class: "bw-meet" }, h("div", { class: "bw-papa" }, h("img", { src: ART + "papa.webp", alt: "Papa" })), words, h("div", { class: "bw-hero" }, castPic(win.cast), h("b", {}, win.name))));
    over.append(scene); for (const p of phones) phoneTell(p.id, { t: "bw", step: "end", won: p === win, who: win.name, land: land.id, name: land.name, papa: land.papa });
    if (!(await wait(3200))) return; scene.classList.add("meet"); if (!(await wait(1400))) return;
    words.append(...land.papa.split(" ").map((w, i) => h("span", { style: { animationDelay: i * 130 + "ms" } }, w + " "))); await wait(land.papa.split(" ").length * 130 + 900); if (!life.alive) return; scene.querySelector(".bw-papa img").src = ART + "papa-wink.webp"; scene.classList.add("wink");
    await pause(scene, 12_000, "Keep exploring"); if (!life.alive) return;
    finish(ui.body, game, players, { lines: [`${win.name} found ${land.name}.`], onAgain: () => play(root, game), end: { winners: [win] } });
  }
  function landArt(l) { const pic = h("img", { class: "bw-view", src: `${ART}land-${l.id}.webp`, alt: "" }); if (!l.film) return h("div", { class: "bw-view-wrap" }, pic); const v = h("video", { class: "bw-view", playsinline: "", muted: "", loop: "", poster: `${ART}land-${l.id}.webp` }); v.muted = true; v.src = `${FILM}land-${l.id}.mp4`; v.play().catch(() => {}); return h("div", { class: "bw-view-wrap" }, v); }
}
