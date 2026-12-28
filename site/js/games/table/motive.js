// Motive (rebuilt 2026-12-25, Kevin's pick "Dolls' House with Lights Out"): a comic murder at the Grand Hotel for 1 to 8 detectives.
// Sir Monty Grand is dead. One of eight suspects did it, with one of six weapons, in one of nine rooms. Nobody waits for a turn:
// every hour everybody picks a room at the same time and runs there, then questions a suspect or searches it in secret. Each answer
// rules things out in your own notebook. One detective an hour gets a theory, which the suspects act out, and anybody who can disprove
// it shows them why. Each hour a room loses its lights for good. Twice a night all the power goes: every phone is a torch that sweeps
// the TV for clues, and then the whole room holds its torches on a suspect's face until they crack.
// Accuse whenever you like: right wins the case, wrong locks you in the wine cellar for an hour. At dawn everybody has to accuse.
// Solo: you against two rival detectives, with your notebook on the TV. The stage and its pictures: lib/mostage.js, lib/motivecast.js.
import { h, lifecycle, shuffle, countdown } from "../../lib/util.js";
import { shell, finish } from "../../lib/ui.js";
import { earn } from "../../lib/trophies.js";
import { gamePlayers, isParty, collect, party, phoneWait } from "../../lib/party.js";
import { cpuPlayer } from "../../lib/tablegame.js";
import { chipEl } from "../../lib/players.js";
import { tableTheme, rail } from "../../lib/classic3.js";
import { lobbyWithSave, saver, loadSave, clearSave } from "../../lib/save.js";
import { themeSong, musicStart, musicDuck } from "../../lib/music.js";
import { SUSPECTS, WEAPONS, ROOMS, LISTS, BY, HOURS, QUESTIONS, hourName, theoryLine, person, caseBoard, tilePic } from "../../lib/motivecast.js";
import { stage, moSfx, loadMotive, anim } from "../../lib/mostage.js";
import { playFilm, warm } from "../../lib/film.js";
import { PARTY_FILM } from "../../lib/mofilm.js";
import { cellFilm } from "../../lib/mowinfilm.js";
import { SAYS, HUNCH } from "../../data/motivelines.js";
import { brief } from "../../lib/brief.js";

const CPU_NAMES = ["Miss Prentiss", "Sergeant Doyle"];
const NIGHT = HOURS.length, BLACKOUTS = [2, 5], OPEN = 3; // hours in a night, the hours that end with the lights out, and the rooms that never go dark
const ids = (k) => LISTS[k].map((x) => x.id), any = (l) => l[Math.floor(Math.random() * l.length)];
const names = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);

/** What a detective hasn't ruled out yet. */
export function candidates(known) { return Object.fromEntries(["s", "w", "r"].map((k) => [k, ids(k).filter((id) => !known.has(id))])); }

let filmShown = false; // once each time the app is opened

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  tableTheme("wine");
  loadMotive();
  const film = !filmShown;
  if (film) warm(PARTY_FILM);
  // When the intro film is about to play, the start screen has the background tune and leaves the song to the film, so nobody hears it twice in a row.
  themeSong(film ? "motive" : "motivesong", "motive");
  if (loadSave(game.id)?.v !== 2) clearSave(game.id); // a game saved before the rebuild can't be carried on
  const saved = await lobbyWithSave(ui.body, game, {
    rules: ["Sir Monty Grand has been murdered at his own hotel. Work out who did it, with what, and where.", "Every hour, everyone picks a room at the same time. Question whoever is there, or search the room. What you learn is crossed off in your own secret notebook.",
      "Go alone and you learn two things. Crowd into a room and you each learn one.", "Take turns to put forward a theory. The suspects act it out, and anyone who can prove it wrong shows you why.",
      "When the lights go out, your phone is a torch. Sweep the TV for clues, then hold every torch on a suspect’s face until they crack.", "Accuse whenever you’re sure. Right and you win. Wrong and you’re locked in the wine cellar for an hour. The night ends at dawn."],
  });
  if (!life.alive) return;
  if (film && !saved) { // carrying on a saved game goes straight back to the hotel
    ui.body.querySelector(".lobby3")?.remove(); // before the film: the lounge music plays for as long as a lobby is on the page
    filmShown = true;
    if (party.room) phoneWait("Eyes on the TV. Trust nobody.");
    await playFilm(PARTY_FILM, gamePlayers());
    if (!life.alive) return;
  }
  const music = musicStart("motive"), humans = gamePlayers().slice(0, 8), solo = !isParty(humans), players = humans.slice(), me = solo ? players[0] : null;
  if (!saved) { await brief(game); if (!life.alive) return; }
  for (let i = 0; players.length < 3; i++) players.push(cpuPlayer(i, CPU_NAMES[i]));
  players.forEach((p) => { p.score = 0; p.known = new Set(); p.room = "lobby"; p.jail = 0; p.wrong = 0; });
  /** Nothing goes on once the player has left the game. */
  const live = (x) => Promise.resolve(x).then((v) => (life.alive ? v : new Promise(() => {})));

  const S = stage(life), R = rail(), store = saver(game, solo), { hold } = S;
  document.body.classList.add("mo-on"); window.addEventListener("gamesroom:leave", () => document.body.classList.remove("mo-on"), { once: true });
  ui.body.replaceChildren(S.far, S.el, R.el);

  /* ---------- the case ---------- */
  const st = saved?.v === 2 ? saved : null;
  const sol = st ? st.sol : { s: any(ids("s")), w: any(ids("w")), r: any(ids("r")) }, isSol = (id) => id === sol.s || id === sol.w || id === sol.r;
  let hour = st ? st.hour : 0, dark = st ? st.dark : [], theorist = st ? st.theorist : 0; const where = new Map(st ? st.where : []), lit = () => ids("r").filter((r) => !dark.includes(r));
  /** Up to n true things p doesn't know yet, from the kinds in order. */
  function learn(p, kinds, n) { const out = []; for (const k of kinds) for (const id of shuffle(ids(k))) if (out.length < n && !isSol(id) && !p.known.has(id) && !out.includes(id)) out.push(id); out.forEach((id) => p.known.add(id)); return out; }
  if (st) players.forEach((p, i) => { const q = st.players[i]; p.known = new Set(q.known); p.room = q.room; p.jail = q.jail; p.wrong = q.wrong; });
  else players.forEach((p) => { learn(p, ["s"], 1); learn(p, ["w"], 1); if (players.length < 6) learn(p, ["r"], 1); });
  const scatter = (all = false) => { const open = shuffle(lit()); shuffle(ids("s")).forEach((id, i) => { if (all || dark.includes(where.get(id)) || Math.random() < .6) where.set(id, open[i % open.length]); }); };
  if (!st) scatter(true);

  /* ---------- the side of the hotel: Hunch, and who is playing (or your own notebook) ---------- */
  const roster = h("div", { class: "mo-roster" }), side = h("div", { class: "mo-side" });
  S.left.className = "mo-left" + (solo ? " solo" : ""); S.left.append(S.quote, S.hunch, solo ? side : roster);
  function paintSide(fresh = []) {
    if (solo) return side.replaceChildren(caseBoard({ known: [...me.known], fresh, cls: "side" }));
    roster.replaceChildren(...players.map((p) => h("div", { class: "mo-pl" + (p.jail ? " out" : ""), style: { "--c": `var(${p.color})` } }, chipEl(p, "c"), h("span", {}, p.name), h("i", { "aria-label": `${p.known.size} ruled out` }, h("u", { style: { width: Math.min(100, p.known.size * 5) + "%" } })))));
  }
  const settle = (ms) => S.settle(new Map([...where, ...players.map((p) => [p.id, p.jail ? "cellar" : p.room])]), { s: ids("s"), p: players }, ms);
  const say = (key, fill = {}, ms) => { const f = { s: BY[any(ids("s"))].name, w: BY[any(ids("w"))].name.toLowerCase(), r: BY[any(ids("r"))].name.toLowerCase(), p: "", ...fill }; S.inspector(any(HUNCH[key]).replace(/(^|[.!?] )?\{(\w)\}/g, (_, start, k) => (start ?? "") + (start !== undefined && k === "p" ? f[k][0].toUpperCase() + f[k].slice(1) : f[k])), ms); };
  const secs = h("span", { class: "mo-secs" });
  let tick = null;
  /** The clock in the bottom row. */
  function clockOn(ms) { tick?.stop(); secs.textContent = ""; if (ms) tick = life.track(countdown(ms, (l) => { const n = Math.ceil(l / 1000); if (secs.textContent !== String(n)) secs.textContent = n; }, () => { secs.textContent = ""; })); }
  const row = (mid, ms = 0) => { R.set(hour < NIGHT ? hourName(hour) : "Dawn", mid, secs); clockOn(ms); };

  /* ---------- phones ---------- */
  const tell = (p, msg, keep = true) => { if (p.remote) party.room?.to(p.id, { t: "mo", ...msg }, keep); }, base = (p) => ({ nb: [...p.known], hour: hour < NIGHT ? hourName(hour) : "Dawn" });
  const idle = (p, text, extra = {}) => tell(p, { step: "idle", text, ...base(p), ...extra }), idleAll = (text, not = []) => players.forEach((p) => p.remote && !not.includes(p) && idle(p, text));
  /** Asks several phones at once. Resolves Map(player id -> answer). after(p, value) runs as each one answers. */
  async function ask(list, step, fields, ms, after) {
    list = list.filter((p) => p.remote); if (!list.length) return new Map(); clockOn(ms);
    const got = await live(collect(list, (p) => ({ kind: "buttons", buttons: [], look: "motive", step, ...base(p), ...fields(p) }), { ms, onAnswer: (pid, v) => { const p = players.find((x) => x.id === pid); if (after) after(p, v); else idle(p, "Got it. Eyes on the TV."); } }));
    clockOn(0); return new Map([...got].map(([k, v]) => [k, v.value]));
  }
  const trio = (v) => (v && BY[v.s]?.kind === "s" && BY[v.w]?.kind === "w" && BY[v.r]?.kind === "r" ? { s: v.s, w: v.w, r: v.r } : null);

  /** Solo: choose a suspect, a weapon and a room on the TV. back: a way out. */
  function choose3(title, go, back = null) {
    return new Promise((done) => {
      const sel = {}, b = h("button", { type: "button", class: "mo-btn gold", disabled: true, onclick: () => end({ ...sel }) }, go), box = h("div", { class: "mo-pick", role: "dialog", "aria-label": title }, h("h3", {}, title), caseBoard({ known: [...me.known], sel, cls: "wide", pick: () => { moSfx("clue"); b.disabled = !(sel.s && sel.w && sel.r); if (!b.disabled) b.focus({ preventScroll: true }); } }), h("div", { class: "mo-row" }, back ? h("button", { type: "button", class: "mo-btn", onclick: () => end(null) }, back) : null, b));
      const end = (v) => { box.remove(); if (life.alive) done(v); };
      S.el.append(box); box.querySelector(".mc-t:not(.out)")?.focus({ preventScroll: true });
    });
  }
  /** A row of buttons under a close-up. */
  const pick = (list) => new Promise((done) => { S.acts.className = "mo-acts c"; S.acts.replaceChildren(...list.map(([v, t, cls]) => h("button", { type: "button", class: "mo-btn " + (cls || ""), onclick: () => { S.acts.replaceChildren(); moSfx("ask"); if (life.alive) done(v); } }, t))); S.acts.firstChild?.focus({ preventScroll: true }); });

  /* ================= the evening begins ================= */
  S.people(ids("s"), players); S.dark(dark); paintSide(); S.rain(); await settle(0);
  if (!st) {
    for (const m of S.hotel.querySelectorAll(".mo-tk")) m.classList.add("off");
    row("The Grand Hotel"); idleAll("Sir Monty Grand is dead. One of the guests did it."); S.thunder();
    S.inspector(HUNCH.open[0], 3200); await hold(3300, true); S.inspector(HUNCH.open[1], 3000);
    const toks = shuffle([...S.hotel.querySelectorAll(".mo-tk:not(.you)")]), you = [...S.hotel.querySelectorAll(".mo-tk.you")];
    for (const m of toks) { m.classList.remove("off"); moSfx("arrive"); anim(m.firstChild, [{ transform: "scale(0)" }, { transform: "scale(1.2)", offset: .7 }, { transform: "none" }], { duration: 380 }); await hold(260); }
    await hold(1100, true); S.inspector(HUNCH.open[2], 3000); you.forEach((m) => m.classList.remove("off")); await hold(2600, true);
  }

  let winners = [];
  for (; hour < NIGHT && !winners.length; hour++) {
    store.save({ v: 2, sol, hour, dark, theorist, where: [...where], players: players.map((p) => ({ known: [...p.known], room: p.room, jail: p.jail, wrong: p.wrong })) });
    if (hour || st) { scatter(); await settle(900); }
    moSfx("bell"); say(hour ? "round" : "hint"); paintSide();

    /* ---------- everybody picks a room ---------- */
    const free = players.filter((p) => !p.jail), rooms = () => lit().map((id) => ({ id, sus: ids("s").filter((s) => where.get(s) === id) })), accs = [];
    row(solo ? "Pick a room, or accuse" : "Pick a room on your phone"); players.filter((p) => p.jail).forEach((p) => idle(p, "You’re locked in the wine cellar this hour. Nice wine, though."));
    if (solo) {
      if (free.includes(me)) for (;;) {
        const v = await S.pickRoom(lit(), [["acc", "I know who did it", "gold"]]);
        if (v !== "acc") { me.room = v; break; }
        const a = await choose3("Who did it?", "Accuse", "Not yet"); if (a) { accs.push([me, a]); break; }
      } else { S.inspector("You’re in the cellar this hour. Mind the 1921."); await hold(2600, true); }
    } else {
      const got = await ask(free, "move", () => ({ rooms: rooms(), dark }), 30_000, (p, v) => { S.token(p.id)?.classList.add("set"); idle(p, v?.acc ? "You’re about to accuse somebody. Deep breath." : `You’re off to ${BY[v]?.say || "look around"}.`); });
      for (const p of free) { const v = got.get(p.id), a = v?.acc && trio(v.acc); if (a) accs.push([p, a]); else if (p.remote) p.room = lit().includes(v) ? v : lit().includes(p.room) ? p.room : any(lit()); S.token(p.id)?.classList.remove("set"); }
    }
    for (const p of free) if (p.cpu) { const c = candidates(p.known); if (c.s.length * c.w.length * c.r.length === 1) accs.push([p, { s: c.s[0], w: c.w[0], r: c.r[0] }]); else p.room = any(lit().filter((r) => rooms().find((x) => x.id === r).sus.length).concat(lit())); }

    /* ---------- somebody thinks they know ---------- */
    accs.sort((a, b) => right(a[1]) - right(b[1]));
    for (const [p, a] of accs) { if (right(a) && winners.length) { winners.push(p); continue; } if (await accuse(p, a)) winners.push(p); }
    if (winners.length) break;
    const out = new Set(accs.map((a) => a[0])), busy = free.filter((p) => !out.has(p));
    row("Everybody runs"); idleAll("Run!"); await settle(1300);

    /* ---------- questions, in private ---------- */
    const crowd = (p) => busy.filter((q) => q.room === p.room).length, inRoom = (r) => ids("s").filter((s) => where.get(s) === r);
    /** What p finds out. v = { who, q } or { search: true } */
    const answer = (p, v) => {
      const n = crowd(p) > 1 ? 1 : 2;
      if (!v || v.search || !inRoom(p.room).includes(v.who)) {
        const got = learn(p, ["w", "s"], 1), here = p.room === sol.r; if (!here && !p.known.has(p.room)) { p.known.add(p.room); got.unshift(p.room); }
        return { line: here ? `There’s a chalk outline here. It happened in ${BY[p.room].say}!` : `No sign of a struggle. It didn’t happen in ${BY[p.room].say}.`, here, ruled: got, room: p.room };
      }
      const order = { where: ["r", "s", "w"], who: ["s", "r", "w"], gone: ["w", "r", "s"] }[v.q] || ["r", "s", "w"];
      return { who: v.who, line: any(SAYS[v.who][v.q] || SAYS[v.who].where), ruled: learn(p, order, v.q === "gone" ? Math.min(n, candidates(p.known).w.length > 3 ? 2 : 1) : n), room: p.room };
    };
    busy.filter((p) => p.cpu).forEach((p) => { const who = any(inRoom(p.room)), c = candidates(p.known), q = c.r.length > c.s.length ? "where" : c.s.length > c.w.length ? "who" : "gone"; answer(p, who ? { who, q } : { search: true }); });
    if (solo && busy.includes(me)) await question(me, answer, inRoom(me.room), crowd(me));
    else if (!solo) {
      row("Ask your questions in secret"); let done = false; const late = new Set(busy.filter((p) => p.remote));
      const show = (p, v) => { late.delete(p); const f = answer(p, v); tell(p, { step: "fact", ...base(p), ...f }); };
      const asked = ask(busy, "ask", (p) => ({ room: p.room, sus: inRoom(p.room), crowd: crowd(p) - 1 }), 30_000, show).then(() => { [...late].forEach((p) => show(p, null)); done = true; });
      const tour = shuffle(ROOMS.map((r) => r.id).filter((r) => busy.some((p) => p.room === r))); let i = 0;
      do { await visit(tour[i++ % Math.max(1, tour.length)], busy); } while (!done);
      await asked; await S.home(); await hold(2200);
    }
    paintSide();

    /* ---------- one theory ---------- */
    let who = null; for (let i = 0; i < players.length && !who; i++) { const p = players[(theorist + i) % players.length]; if (busy.includes(p)) { who = p; theorist = (theorist + i + 1) % players.length; } }
    if (who) await putForward(who);

    /* ---------- the hotel gets darker ---------- */
    players.forEach((p) => { if (p.jail) p.jail--; });
    if (hour < NIGHT - 1) {
      await S.home(); let gone = null;
      if (lit().length > OPEN) { const busyRooms = lit().filter((r) => r !== players.find((p) => p.jail)?.room); gone = any(busyRooms); row("The lights are failing"); await S.blackout(gone); dark = [...dark, gone]; await hold(500); }
      if (BLACKOUTS.includes(hour)) await lightsOut(gone || any(lit()));
    }
  }

  /* ================= dawn ================= */
  store.done();
  if (!winners.length) {
    hour = NIGHT; await S.home(); S.el.classList.add("dawn"); moSfx("bell"); S.inspector("Dawn! Everybody name your killer. Last chance.", 3000); row("Everyone accuses now", 45_000);
    const picks = new Map();
    if (solo) { const a = await choose3("Dawn. Last chance. Who did it?", "Accuse"); picks.set(me.id, a); clockOn(0); } else (await ask(humans, "accuse", () => ({ final: true }), 45_000)).forEach((v, k) => picks.set(k, trio(v)));
    for (const p of players) if (p.cpu) { const c = candidates(p.known); picks.set(p.id, { s: any(c.s), w: any(c.w), r: any(c.r) }); }
    const good = players.filter((p) => picks.get(p.id) && right(picks.get(p.id)));
    if (good.length) { await accuse(good[0], sol, names(good.map((p) => p.name))); winners = good; }
    else { say("cold"); await hold(2600, true); const k = await S.lineup("Nobody. It", sol.s, ids("s")).then(live); await confess(k); }
  }
  winners.forEach((p) => { p.score += 500 + 50 * Math.max(0, NIGHT - 1 - hour); });
  players.forEach((p) => { p.score += 10 * p.known.size; });
  const line = theoryLine(sol), cap = line[0].toUpperCase() + line.slice(1);
  humans.forEach((p) => idle(p, `${winners.includes(p) ? "You solved it!" : winners.length ? `${names(winners.map((w) => w.name))} solved it.` : "Nobody solved it."} ${cap}.`, { good: winners.includes(p) }));
  await hold(1200); if (solo) await pick([["go", "Final scores", "gold"]]); else await hold(5000);
  music(); S.dry();
  const best = humans.filter((p) => winners.includes(p));
  if (best.length) { // the jail puts on a show for whoever solved it (not for the computer)
    if (isParty(players)) phoneWait("Eyes on the TV! The jail is putting on a show.");
    await playFilm(cellFilm(best, sol.s), humans); if (!life.alive) return;
  }
  document.body.classList.remove("mo-on"); R.el.remove();
  best.forEach((p) => !p.wrong && earn("house", p));
  finish(ui.body, game, humans, { end: { winners: best }, lines: [winners.length ? `${names(winners.map((w) => w.name + (w.cpu ? " (computer)" : "")))} solved it ${hour < NIGHT ? `at ${hourName(hour).replace("Midnight", "midnight").replace(/^\w/, (c) => c.toLowerCase())}` : "at dawn"}.` : "Nobody solved it.", "500 for solving the case, 50 for every hour left, and 10 for everything you ruled out."], onAgain: () => play(root, game) });

  /* ================= the pieces of an hour ================= */
  function right(a) { return a.s === sol.s && a.w === sol.w && a.r === sol.r; }

  /** The killer owns up. */
  async function confess(k) {
    row("It was..."); const T = S.words(any(SAYS[sol.s].guilty), { x: 800, y: 104, size: 46, by: BY[sol.s].name }); moSfx("solved"); S.thunder(0);
    [...S.scene.querySelectorAll(".mo-man")].forEach((m) => m !== k && m.classList.add("shade")); k.classList.remove("shade"); k.classList.add("up");
    S.over.replaceChildren(T, h("div", { class: "mo-answer" }, [sol.s, sol.w, sol.r].map((id) => h("div", { class: "k-" + BY[id].kind }, h("span", {}, tilePic(id)), h("b", {}, BY[id].name))))); S.talk(k, 2600);
    anim(k, [{ transform: "none" }, { transform: "translateY(-34px)" }, { transform: "none" }], { duration: 420, iterations: 4 }); await hold(5200, true);
  }
  async function accuse(p, a, label = p.name) {
    await S.home(); musicDuck?.(true); idleAll(`${label} ${label === p.name ? "is accusing" : "are accusing"} somebody...`); row("An accusation!"); say("accuse", { p: p === me ? "our friend" : p.name }); await hold(2600, true);
    const k = await S.lineup(label, a.s, ids("s")).then(live); S.over.replaceChildren(S.words(theoryLine(a), { x: 800, y: 104, size: 44, by: p === me ? "Your accusation" : `${label}’s accusation` })); S.talk(k, 900); await hold(1900);
    const ok = right(a); musicDuck?.(false);
    if (ok) { await confess(k); return true; }
    moSfx("wrong"); S.over.replaceChildren(S.words(any(SAYS[a.s].accused), { x: 800, y: 104, size: 44, by: BY[a.s].name })); S.talk(k, 1500); row(p === me ? "You got it wrong" : `${p.name} got it wrong`); await hold(2700, true);
    p.jail = 1; p.wrong++; p.room = "cellar"; idle(p, "Wrong! You’re locked in the wine cellar for an hour.", { bad: true }); await S.home(); say("wrong", { p: p === me ? "our friend" : p.name }); moSfx("cellar"); await settle(900); paintSide(); await hold(2200, true); return false;
  }

  /** Solo: you, a suspect and three questions. */
  async function question(p, answer, sus, n) {
    S.close(p.room); const fy = 712, z = sus.length > 2 ? 190 : 230, xs = sus.map((_, i) => (sus.length > 2 ? 630 : 660) + (i - (sus.length - 1) / 2) * (sus.length > 2 ? 310 : 460)), men = sus.map((id, i) => S.stand(id, xs[i], fy, z, i % 2 ? 400 : -400)); S.stand(p, 130, 784, 110);
    row(BY[p.room].name); let v = null;
    S.over.append(h("i", { class: "mo-top" }), S.words(sus.length ? any(SAYS[sus[0]].quip) : "Nobody here. Only dust.", { x: sus.length ? Math.max(400, xs[0]) : 800, y: 110, w: 640, size: 34, by: sus.length ? BY[sus[0]].name : "" })); S.talk(men[0], 1200); await hold(900);
    if (sus.length) { let who = sus.length > 1 ? await pick([...sus.map((id) => [id, BY[id].name]), ["search", "Search the room"]]) : sus[0]; if (who !== "search") { const q = await pick([...QUESTIONS, ["search", "Search the room"]]); if (q !== "search") v = { who, q }; } } else await pick([["search", "Search the room", "gold"]]);
    const f = answer(p, v || { search: true }), at = v ? sus.indexOf(v.who) : -1; men.forEach((m, i) => v && i !== at && m.classList.add("shade")); if (v) S.talk(men[at], Math.min(2600, 600 + f.line.length * 36));
    moSfx("ask"); S.over.replaceChildren(h("i", { class: "mo-top" }), S.words(f.line, { x: v ? Math.max(440, xs[at]) : 800, y: 104, w: v ? 760 : 1200, size: v ? 38 : 42, by: v ? BY[v.who].name : "" })); await hold(1300);
    if (f.here) { moSfx("found"); S.over.append(h("div", { class: "mo-ruled hit by" }, h("small", {}, "It happened here"), h("div", {}, h("div", { class: "mc-t k-r on" }, h("span", { class: "mc-pic" }, tilePic(p.room)), h("b", {}, BY[p.room].name))))); ids("r").forEach((r) => r !== sol.r && p.known.add(r)); await hold(2400, true); S.over.querySelector(".mo-ruled")?.remove(); }
    if (f.ruled.length) { const e = S.ruled(f.ruled, n > 1 ? "Ruled out. You had to share." : "Ruled out"); e.classList.add("by"); S.over.append(e); f.ruled.forEach((_, i) => setTimeout(() => life.alive && moSfx("clue"), 350 + i * 260)); } paintSide(f.ruled);
    row(BY[p.room].name); await pick([["ok", "Write it down", "gold"]]); await S.home();
  }
  /** Party: the TV looks in on a room while the phones ask their questions. */
  async function visit(r, busy) {
    if (!r) return hold(1200); const sus = ids("s").filter((s) => where.get(s) === r), here = busy.filter((p) => p.room === r); S.close(r); const fy = Math.min(775, S.floor(r) + 10), z = sus.length > 2 ? 205 : 225;
    const men = sus.map((id, i) => S.stand(id, 860 + (i - (sus.length - 1) / 2) * (sus.length > 2 ? 320 : 460), fy, z, i % 2 ? 300 : -300)); here.forEach((p, i) => S.stand(p, 110 + i * 105, 786, 100, -200));
    S.over.append(h("i", { class: "mo-top" })); const t = sus.length ? any(sus) : null; S.over.append(S.words(t ? any(SAYS[t].quip) : `${names(here.map((p) => p.name))} ${here.length > 1 ? "are" : "is"} searching ${BY[r].say}`, { x: t ? Math.max(420, Math.min(1180, 860 + (sus.indexOf(t) - (sus.length - 1) / 2) * 400)) : 800, y: 110, w: 760, size: 42, by: t ? BY[t].name : "" }));
    if (t) S.talk(men[sus.indexOf(t)], 1700); await hold(3600);
  }

  async function putForward(p) {
    const whose = p === me ? "Your theory" : `${p.name}’s theory`; await S.home(); row(whose); let a = null; const c = candidates(p.known);
    if (p === me) a = await choose3("Your theory", "Act it out");
    else if (p.cpu) { await hold(900); a = { s: any(c.s), w: any(c.w), r: any(c.r) }; }
    else { idleAll(`${p.name} is working on a theory.`, [p]); S.inspector(`${p.name} has a theory. I had one once.`); a = trio((await ask([p], "theory", () => ({}), 45_000)).get(p.id)) || { s: any(c.s), w: any(c.w), r: any(c.r) }; }
    row(whose); idleAll(`${p.name} thinks it was ${theoryLine(a)}.`); const { killer } = await S.theory(a, whose).then(live);
    const said = S.words(any(SAYS[a.s].accused), { x: 800, y: 250, w: 900, size: 34, by: BY[a.s].name }); S.over.append(said); S.talk(killer, 1500); await hold(2300);
    // the next detective round the table who can prove any of it wrong shows them, and only them
    const wrong = [a.s, a.w, a.r]; let by = null, card = null;
    for (let i = 1; i < players.length && !by; i++) { const q = players[(players.indexOf(p) + i) % players.length], can = wrong.filter((id) => q.known.has(id)); if (can.length) { by = q; card = any(can.filter((id) => !p.known.has(id))) || can[0]; } }
    said.remove(); const nu = card && !p.known.has(card);
    if (by) {
      p.known.add(card); moSfx("ooh"); killer.classList.add("up"); S.over.append(h("div", { class: "mo-proof" }, chipEl(by, "c"), h("b", {}, by === me ? "You can prove that’s wrong" : `${by.name} can prove that’s wrong`)));
      if (p === me) S.over.append(S.ruled([card], `${by.name} showed you`)); else if (p.remote) tell(p, { step: "fact", ...base(p), from: by.name, line: `${by.name} can prove it wasn’t ${BY[card].say}.`, ruled: [card], old: !nu });
      if (by.remote) idle(by, `You showed ${p.name} it wasn’t ${BY[card].say}.`); row(`${by.name} proved it wrong`);
    } else { moSfx("gasp"); S.over.append(h("div", { class: "mo-proof big" }, h("b", {}, "Nobody can prove it wrong!"))); row("Nobody can prove it wrong"); if (p.remote) idle(p, "Nobody could prove you wrong. Interesting."); }
    paintSide(p === me && nu ? [card] : []); if (p === me) await pick([["ok", by ? "Write it down" : "Interesting...", "gold"]]); else await hold(3400, true); await S.home(); S.inspector(any(HUNCH[by ? "proof" : "noproof"]), 1600); await hold(1500);
  }

  /* ---------- lights out ---------- */
  function beamsFor(list) {
    const beams = new Map(); list.forEach((p, i) => { const x = 200 + (i + .5) * 1200 / list.length; beams.set(p.id, { p, x, y: 700, tx: x, ty: 700, me: p === me, col: getComputedStyle(document.body).getPropertyValue(p.color).trim() || "#fff", n: 0, fill: 0 }); });
    const on = (e) => { const { pid, msg } = e.detail, b = beams.get(pid); if (b && msg?.t === "mo" && msg.k === "beam" && Number.isFinite(msg.x) && Number.isFinite(msg.y)) { b.tx = Math.max(0, Math.min(1, msg.x)) * 1600; b.ty = 80 + Math.max(0, Math.min(1, msg.y)) * 740; } };
    party.room?.addEventListener("from", on); const off = () => party.room?.removeEventListener("from", on); window.addEventListener("gamesroom:leave", off, { once: true }); return { beams, off };
  }
  async function lightsOut(r) {
    musicDuck?.(true); S.dark(ids("r")); S.hotel.classList.add("out"); moSfx("power"); S.thunder(); say("dark", {}, 2600); row("The lights are out!"); players.forEach((p) => tell(p, { step: "torch", ...base(p), wait: "The power’s out! Your phone is a torch now." })); await hold(3000, true);
    // hide things about the room: weapons lie on the floor, and one or two suspects are lurking
    const bag = shuffle(ids("w")), n = Math.min(8, players.length + 3), lurk = shuffle(ids("s")).slice(0, 2), slots = shuffle([140, 330, 520, 710, 900, 1090, 1280, 1460]).slice(0, n), hid = slots.map((x, i) => (i < 2 ? { id: lurk[i], man: true, x, y: 770 } : { id: bag[i % 6], x, y: [690, 640, 380, 300, 670, 460][i % 6] + Math.random() * 25 }));
    const { beams, off } = beamsFor(players); let left = 26, found = 0; S.home(); S.scene.hidden = false; S.scene.className = "mo-scene"; S.over.replaceChildren();
    const cpu = [...beams.values()].filter((b) => b.p.cpu); cpu.forEach((b) => { b.next = 1 + Math.random() * 2; });
    const mids = (o) => (o.man ? [o.x, o.y - 75] : [o.x, o.y]);
    await new Promise((done) => {
      const get = (b, o) => {
        o.got = true; b.n++; b.fill = 0; found++; const ruled = learn(b.p, shuffle(["s", "w", "r"]), 2), [x, y] = mids(o); moSfx("found"); const label = S.words(o.man ? any(["Boo!", "I was never here.", "Do you mind?", "Wrong cupboard!"]) : BY[o.id].name, { x: Math.max(230, Math.min(1370, x)), y: Math.max(100, y - 190), w: 420, size: 32, by: `${b.p.name} found ${o.man ? BY[o.id].name : "it"}` }); S.over.append(label); setTimeout(() => label.remove(), 2600);
        tell(b.p, { step: "found", ...base(b.p), what: o.id, ruled }, false); if (b.p === me && ruled.length) { S.over.querySelector(".mo-ruled")?.remove(); const e = S.ruled(ruled, "Ruled out"); e.classList.add("low"); S.over.append(e); }
      };
      const T = S.torches("r-" + r, { beams, sprites: () => hid.filter((o) => !o.got).map((o) => (o.man ? S.actor(o.id, o.x, o.y, 150) : S.thing(o.id, o.x, o.y, o.id === "piano" ? 210 : o.id === "trifle" || o.id === "chandelier" ? 150 : 190))), tick: (dt) => {
        left -= dt; const n = Math.max(0, Math.ceil(left)); if (secs.textContent !== String(n)) secs.textContent = n;
        for (const b of cpu) { b.next -= dt; if (b.next < 0) { b.next = 1.6 + Math.random() * 1.6; const o = any(hid.filter((q) => !q.got)); if (o && b.n < 2 && Math.random() < .5) { [b.tx, b.ty] = mids(o); b.next = 2.2; } else { b.tx = 150 + Math.random() * 1300; b.ty = 250 + Math.random() * 480; } } }
        for (const b of beams.values()) { const o = b.n < 3 && hid.find((q) => !q.got && Math.hypot(b.x - mids(q)[0], b.y - mids(q)[1]) < 100); b.fill = o && o === b.o ? b.fill + dt / .8 : 0; b.o = o; if (o && b.fill >= 1) get(b, o); }
        if (left <= 0 || found >= hid.length) { T.off(); if (life.alive) done(); }
      } });
      tick?.stop(); R.set("Lights out", solo ? "Move your torch and find the clues" : "Aim your phone like a torch", secs); players.forEach((p) => tell(p, { step: "torch", ...base(p), go: true })); if (solo) S.over.append(S.words("Find the clues", { x: 800, y: 110, size: 44, by: "Move the mouse, drag, or use the arrow keys", cls: "brief" }));
    });
    secs.textContent = ""; off(); paintSide(); await hold(1500);

    /* ---------- under the lamp ---------- */
    const who = any(lurk), T0 = beamsFor(players); let time = 20, fill = 0, t = 0, x = 960, sayAt = 2.5; const bar = h("i"), meter = h("div", { class: "mo-meter" }, h("b", {}, "Make them talk"), h("div", {}, bar)), line = h("div", { class: "mo-lines" }); S.over.replaceChildren(line, meter); moSfx("heart");
    const lamp = (text) => line.replaceChildren(S.words(text, { x: 320, y: 150, w: 480, size: 38, by: BY[who].name })); lamp(SAYS[who].sweat[0]); say("lamp"); players.forEach((p) => tell(p, { step: "torch", ...base(p), go: true, face: who }));
    R.set("Interrogation", "Keep every torch on that face", secs); const lag = [...T0.beams.values()].filter((b) => b.p.cpu);
    const ok = await new Promise((done) => {
      const T = S.torches("cell", { beams: T0.beams, desk: true, sprites: () => [S.actor(who, x, 640 + Math.sin(t * 5) * 4, 250, { ghost: .22 })], tick: (dt) => {
        t += dt; time -= dt; x = 960 + 290 * Math.sin(t * .62) * Math.cos(t * .27 + 1) + 70 * Math.sin(t * 1.7); const n = Math.max(0, Math.ceil(time)); if (secs.textContent !== String(n)) secs.textContent = n;
        for (const b of lag) { b.tx += (x + 60 * Math.sin(t * 2 + b.p.name.length) - b.tx) * dt * 2.2; b.ty += (520 - b.ty) * dt * 3; }
        const all = [...T0.beams.values()], on = all.filter((b) => Math.hypot(b.x - x, b.y - 515) < 135), part = solo ? (on.some((b) => b.me) ? 1 : on.length * .15) : on.length / all.length; fill = Math.max(0, Math.min(1, fill + (part > .2 ? part * dt / 9 : -dt / 30))); bar.style.transform = `scaleX(${fill})`; meter.classList.toggle("hot", part > .6);
        if (t > sayAt) { sayAt = t + 5; lamp(any(SAYS[who].sweat)); } if (fill >= 1 || time <= 0) { T.off(); if (life.alive) done(fill >= 1); }
      } });
    });
    T0.off(); secs.textContent = ""; meter.remove();
    if (ok) {
      const need = (k) => shuffle(ids(k).filter((id) => !isSol(id))).sort((a, b) => players.filter((p) => p.known.has(a)).length - players.filter((p) => p.known.has(b)).length)[0], facts = [need("s"), need("r")]; const fresh = me ? facts.filter((id) => !me.known.has(id)) : []; players.forEach((p) => facts.forEach((id) => p.known.add(id)));
      moSfx("crack"); lamp(any(SAYS[who].crack)); S.over.append(S.ruled(facts, "Ruled out for everybody")); say("cracked"); row("They cracked!"); players.forEach((p) => tell(p, { step: "fact", ...base(p), who, line: any(SAYS[who].crack), ruled: facts })); paintSide(fresh); await hold(4600, true);
    } else { moSfx("walk"); lamp("I’m leaving. Goodnight."); say("walked"); row("They walked out"); idleAll("They walked out. Hold the torches steadier next time."); await hold(2800, true); }
    S.hotel.classList.remove("out"); S.dark(dark); musicDuck?.(false); await S.home(); moSfx("lights");
  }
}
