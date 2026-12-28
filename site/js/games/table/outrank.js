// Outrank: The Empty Throne (Kevin 2026-12-25, replacing the two-army game of the same name). King Gerald has choked on a grape at his own
// birthday party. Two to eight players each have a court of five courtiers with secret ranks. Every time the bell strikes everybody moves one
// at the same moment, from their phone. Courtiers who meet show their ranks: the highest stays, the rest go to the dungeon, but a Maid gets
// rid of any King. Whoever is on the throne when the twelfth bell stops rules for life. Solo: you against five of the court.
// Everybody picks one of the eight characters and is that character all game (data/courtiers.js).
// Rules and computer players: lib/court.js. The room on the TV: lib/thronestage.js. The intro: lib/thronefilm.js. Phones: phone/throne.js.
import { h, lifecycle, countdown } from "../../lib/util.js";
import { shell, finish } from "../../lib/ui.js";
import { earn } from "../../lib/trophies.js";
import { gamePlayers, isParty, party as room, phoneWait, phoneTell, COLORS } from "../../lib/party.js";
import { choose } from "../../lib/tablegame.js";
import { rail } from "../../lib/classic3.js";
import { play as sound } from "../../lib/fx.js";
import { sfx } from "../../lib/sfx-classic.js";
import { themeSong, musicStart } from "../../lib/music.js";
import { curtainsOpen } from "../../lib/curtain.js";
import { lobbyWithSave, saver } from "../../lib/save.js";
import { playFilm, warm } from "../../lib/film.js";
import { THRONE_FILM } from "../../lib/thronefilm.js";
import { partyFilm } from "../../lib/orwinfilm.js";
import { throneStage, courtier, pic } from "../../lib/thronestage.js";
import { chooser, movePad } from "../../lib/thronepad.js";
import { COURTIERS, WHO, spareWho } from "../../data/courtiers.js";
import { newCourt, reach, strike, think, alive, sitter, BELLS, THRONE, HAND, TITLE, PTS } from "../../lib/court.js";
import { brief } from "../../lib/brief.js";

const MOVE_MS = 35_000, TABLE = 4, SOLO = 6; // a party is topped up to TABLE players by the computer; on your own there are SOLO of you
const SOLO_DOORS = [2, 4, 5, 6, 7, 1]; // you sit front left, with the seat above you left empty for your courtiers
const list = (names) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);
const NUMBER = ["", "one", "two", "three", "four", "five", "six", "seven", "eight"];
let filmShown = false; // once each time the app is opened, so "play again" goes straight to the game

/** What just happened between these courtiers, in one line. name(seat) = who they belong to. */
function verdict({ who, won, out }, name) {
  const T = (p) => TITLE[p.n], top = Math.max(...out.map((p) => p.n)), dupes = [9, 8, 6, 4, 1].map((n) => out.filter((p) => p.n === n)).find((l) => l.length > 1);
  if (!won) return who.length === 2 ? `Two ${T(who[0])}s. They knock each other out.` : "Nobody is left standing.";
  if (won.n === 1) return out.some((p) => p.n === 9) ? "The Maid beats the King. She knows everything." : `Everybody else is out, and ${name(won.s)}\u2019s Maid tiptoes in.`;
  if (dupes && dupes[0].n > won.n) return `The ${T(dupes[0])}s knock each other out, and ${name(won.s)}\u2019s ${T(won)} strolls in.`;
  if (top > won.n) return `The Maid sees off the King, and ${name(won.s)}\u2019s ${T(won)} sees off the Maid.`;
  return out.length === 1 ? `${name(won.s)}\u2019s ${T(won)} beats ${name(out[0].s)}\u2019s ${T(out[0])}.` : `${name(won.s)}\u2019s ${T(won)} beats all ${NUMBER[out.length]} of them.`;
}

export default async function play(root, game) {
  const life = lifecycle(), ui = shell(root, game), film = !filmShown;
  document.body.dataset.felt = "slate"; // the lobby keeps its usual look (Kevin 2026-12-25: a redesign leaves the lobby alone)
  const unfelt = () => { delete document.body.dataset.felt; }; addEventListener("gamesroom:leave", unfelt, { once: true }); addEventListener("hashchange", unfelt, { once: true });
  if (film) warm(THRONE_FILM);
  ["board", "pieces", "crown", ...COURTIERS.map((c) => "c-" + c.id)].forEach(pic);
  themeSong(film ? "outrank" : "outranksong", "outrank"); // when the film is due, the song is left for the film
  let saved = await lobbyWithSave(ui.body, game, {
    rules: ["King Gerald has choked on a grape. Be on the throne when the twelfth bell stops, and you rule for life.", "You have five courtiers with secret ranks: a Maid (1), a Cook (4), a Knight (6), a Duke (8) and a King (9).",
      "Every bell, everybody moves one courtier at once: in through your door, or up to two tiles towards the throne.", "Walk into somebody and the higher rank stays. The other goes to the dungeon. Equal ranks knock each other out.",
      "But the Maid beats the King. She knows everything.", "Whoever is on the throne has to show their rank, and earns 20 points a bell. Midnight is worth 500."],
  });
  if (!life.alive) return;
  if (saved && !saved.g) saved = null; // a game saved by the old Outrank
  ui.body.querySelector(".lobby3")?.remove(); // the lounge music plays for as long as a lobby is on the page
  const humans = gamePlayers().slice(0, 8), party = isParty(humans), solo = !party, store = saver(game, solo);
  document.body.dataset.felt = "lk-throne";
  if (film && !saved) {
    filmShown = true; phoneWait("Eyes on the TV. The King is having a birthday.");
    await playFilm(THRONE_FILM, humans); if (!life.alive) return;
  }
  const music = musicStart("outrank"), S = throneStage(), R = rail(), end = () => S.off();
  addEventListener("gamesroom:leave", end, { once: true }); addEventListener("hashchange", end, { once: true });
  ui.body.replaceChildren(S.el, R.el); S.place();
  /** Waits, standing still while the game is paused. A click, Enter or Space moves on early. */
  const hold = (ms, skip = true) => new Promise((done) => {
    const t = life.track(countdown(ms, null, () => fin())), key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fin(); } }, tap = (e) => { if (!e.target.closest?.("a, button, .topbar")) fin(); };
    function fin() { t.stop(); removeEventListener("keydown", key); removeEventListener("pointerdown", tap); removeEventListener("gamesroom:leave", fin); done(); }
    addEventListener("gamesroom:leave", fin); if (skip) { addEventListener("keydown", key); addEventListener("pointerdown", tap); }
  });
  await curtainsOpen(); if (!life.alive) return;

  if (!saved) { await brief(game); if (!life.alive) return; }
  /* ---------- who is who ---------- */
  const small = () => document.documentElement.classList.contains("lphone") || innerHeight > innerWidth; // playing on a phone's own screen
  const seats = humans.map((p) => ({ p, who: null }));
  if (saved) seats.splice(0, seats.length, ...saved.seats.map((x, i) => (i ? { p: { ...x.p, cpu: true }, who: x.who } : { p: humans[0], who: x.who })));
  else {
    R.set("", "WHO WILL YOU BE?", "");
    const C = chooser({ tv: true, title: "Who will you be?", note: party ? "Pick on your phone. First in gets them." : "Then you\u2019re that character all game." }); ui.body.append(C.el);
    if (solo) { seats[0].who = await C.pick(); if (!life.alive) return; sound("join"); C.take({ [seats[0].who]: seats[0].p.name }); await hold(600); }
    else {
      const gone = {};
      await Promise.all(seats.map(async (x) => {
        for (let beaten = ""; !x.who && life.alive;) {
          const got = (await choose([x.p], null, { q: "Who will you be?", ms: 45_000, buttons: [{ id: "auto", label: "Surprise me" }], phone: () => ({ look: "thwho", taken: { ...gone }, beaten }) })).get(x.p.id);
          const id = WHO[got] ? got : spareWho(Object.keys(gone)); if (gone[id]) { beaten = id; continue; }
          gone[id] = x.p.name; x.who = id; if (!life.alive) return;
          sound("join"); C.take(gone); seats.forEach((q) => !q.who && phoneTell(q.p.id, { t: "thgone", taken: gone })); phoneWait(`${WHO[id].name} is all yours. Watch the TV!`, x.p.id);
        }
      }));
      if (!life.alive) return; await hold(900);
    }
    if (!life.alive) return; C.el.remove();
    for (let i = seats.length; i < (solo ? SOLO : TABLE); i++) { const who = spareWho(seats.map((x) => x.who)); seats.push({ who, p: { id: "cpu" + i, name: WHO[who].name, color: COLORS[i], cpu: true, score: 0 } }); }
  }
  const g = saved ? saved.g : newCourt(seats.length), n = seats.length, name = (s) => seats[s].p.name, nerve = seats.map(() => Math.random());
  if (solo) g.doors = SOLO_DOORS;
  S.cast(seats.map((x, s) => ({ p: x.p, who: x.who, door: g.doors[s] })));
  const face = (p) => solo && p.s === 0, draw = (o = {}) => { S.show(g, { face, ...o }); S.tally(g); S.sit(sitter(g)); seats.forEach((x, s) => { x.p.score = g.pts[s]; }); };
  draw(); S.el.classList.add("on");

  /** What a phone may see: everybody's courtiers, but a rank only if it is their own or has been shown. */
  const view = (s) => ({ me: s, bell: g.bell + 1, bells: BELLS, doors: g.doors, who: seats.map((x) => x.who), names: seats.map((x) => x.p.name), pts: g.pts[s], pcs: g.pieces.map((p) => [p.id, p.s, p.at, p.s === s || p.k ? p.n : 0, p.k ? 1 : 0]) });
  const here = (p) => !p.remote || room.online().some((q) => q.pid === p.id);
  const away = (p) => new Promise((r) => { const t = setInterval(() => { if (!life.alive || !here(p)) { clearInterval(t); r(); } }, 1500); life.track({ stop: () => clearInterval(t) }); });
  const say = async (s, moment, rival) => { if (!life.alive) return; const text = S.line(s, moment, rival); await hold(S.say(s, text, { lose: "shock", off: "shock", beaten: "shock", win: "talk", tie: "cross" }[moment] || "talk")); S.close(); };

  if (!saved) {
    S.call("The throne is empty", solo ? "Five rivals. One chair. Twelve bells." : `${NUMBER[n][0].toUpperCase() + NUMBER[n].slice(1)} at court. One chair. Twelve bells.`); R.set("", "BE ON THE THRONE AT MIDNIGHT", ""); sound("gasp");
    await hold(2600); S.close(); if (!life.alive) return;
  }

  /* ---------- the bells ---------- */
  let res = null, talked = 0;
  while (life.alive && !res?.over) {
    store.save({ g, bell: g.bell, seats: seats.map((x) => ({ who: x.who, p: { id: x.p.id, name: x.p.name, color: x.p.color } })) });
    const bell = g.bell + 1, extra = bell > BELLS, left = BELLS - bell;
    ui.hud("Bell", extra ? "13!" : `${bell} of ${BELLS}`);
    R.set(extra ? "ONE MORE BELL" : left ? `${left + 1} BELLS TO MIDNIGHT` : "THE LAST BELL", solo ? "YOUR MOVE" : "EVERYBODY MOVE", "");
    if (bell === BELLS || (extra && bell === BELLS + 1)) { S.call(extra ? "The bell strikes thirteen" : "The last bell", extra ? "Nobody is on the throne. Fight for it." : "Whoever is on the throne when it stops rules for life."); sound("tension"); await hold(2300); S.close(); if (!life.alive) return; }

    const got = Array(n).fill(null), ready = (s) => S.seatMark(s, { ready: true });
    const play1 = async (x, s) => {
      if (x.p.cpu || !here(x.p)) { got[s] = think(g, s, nerve[s]); if (!solo) await hold(500 + Math.random() * 3500, false); return ready(s); }
      if (!x.p.remote) { got[s] = small() ? await movePad(ui.body, view(s)) : await S.pick(g, s, (p) => reach(g, p)); return ready(s); }
      const a = (await choose([x.p], null, { q: "Your move", ms: MOVE_MS, until: away, buttons: [{ id: "stay", label: "Stay put" }], phone: () => ({ look: "thmove", ...view(s) }) })).get(x.p.id);
      const m = /^(\d+):(\d+)$/.exec(String(a)); got[s] = m ? { id: +m[1], to: +m[2] } : a == null ? think(g, s, .2) : null; ready(s); // ran out of time: the court moves by itself
      if (life.alive) sound("click");
    };
    let shown = null; const t = solo ? null : life.track(countdown(MOVE_MS, (l) => { const s = Math.ceil(l / 1000); if (s !== shown && s <= 15) R.set(null, null, `${s}s`); shown = s; }));
    await Promise.all(seats.map(play1)); t?.stop(); if (!life.alive) return;
    seats.forEach((x, s) => S.seatMark(s, { ready: false }));

    /* everybody walks at once */
    const before = sitter(g), seen = new Set(g.pieces.filter((p) => p.k).map((p) => p.id)), was = new Map(g.pieces.map((p) => [p.id, p.at]));
    res = strike(g, got);
    R.set(null, "", ""); sound("bell", { rate: .55, vol: 1.3 }); await hold(420, false); if (!life.alive) return;
    // where they stand before anybody has lost: side by side on the tiles that are being fought over
    const side = new Map(), lost = new Map(); res.fights.forEach((f) => f.who.forEach((p, i) => { side.set(p.id, (i - (f.who.length - 1) / 2) * .95 || .001); if (p !== f.won) lost.set(p.id, f.at); }));
    const mid = { ...g, pieces: g.pieces.map((p) => { const back = res.back.includes(p); return { ...p, k: seen.has(p.id), at: lost.get(p.id) ?? (back ? null : p.at), ref: p }; }) };
    if (res.moves.length) sfx("rfStep"); else R.set(null, "NOBODY MOVED. SUSPICIOUS.", "");
    if (before && before.at !== THRONE) S.sit(null);
    const walk = () => S.show(mid, { face, dx: (p) => side.get(p.id) || 0, ms: 850 }); walk();
    if (res.fights.some((f) => f.at === THRONE)) S.sit(null);
    await hold(1000, false); if (!life.alive) return;

    /* and then the meetings, the throne last */
    for (const f of res.fights) {
      const F = S.fight(f.who, new Set(f.who.filter((p) => !seen.has(p.id) && !face(p)).map((p) => p.id))), at = f.at === THRONE;
      R.set(null, at ? "A FIGHT FOR THE THRONE" : f.who.length > 2 ? "IT\u2019S A CROWD" : "THEY MEET", ""); sfx("rfCharge"); await hold(at ? 900 : 650, false); if (!life.alive) return;
      F.reveal(); sfx("rfReveal"); await hold(620, false); if (!life.alive) return;
      const maid = f.won?.n === 1 && f.out.some((p) => p.n === 9); sfx("rfClash"); if (maid) sound("ooh", { delay: .3 });
      F.done(f.won, verdict(f, name)); f.out.forEach((p) => { S.seatMark(p.s, { mood: "shock" }); S.topple(p); }); if (f.won) S.seatMark(f.won.s, { mood: "talk" });
      mid.pieces = mid.pieces.filter((p) => !f.out.includes(p.ref)); mid.pieces.forEach((p) => { if (f.who.includes(p.ref)) p.k = true; }); if (f.won) side.delete(f.won.id);
      sound("fall", { delay: .35 }); await hold(maid || at ? 2500 : 1900); if (!life.alive) return;
      F.close(); S.show(mid, { face, dx: (p) => side.get(p.id) || 0, ms: 250 }); if (at && f.won) S.sit(f.won); S.tally(g); await hold(260, false); if (!life.alive) return;
    }
    draw({ ms: 200 });

    /* what came of it */
    const sat = res.sat, fresh = sat && sat !== before, ousted = before && before.at === null && sat && sat.s !== before.s ? before : null, big = res.fights.find((f) => f.won?.n === 1 && f.out.some((p) => p.n === 9)) || res.fights.at(-1);
    seats.forEach((x, s) => {
      if (!x.p.remote) return; const mine = res.fights.filter((f) => f.who.some((p) => p.s === s)).map((f) => (f.won?.s === s ? `Your ${TITLE[f.won.n]} won.` : `Your ${TITLE[f.who.find((p) => p.s === s).n]} is in the dungeon.`));
      phoneWait([...mine, sat?.s === s ? "You\u2019re on the throne!" : sat ? `${name(sat.s)} is on the throne.` : "The throne is empty.", res.back.some((p) => p.s === s) ? "Your court is gone, but the Maid has a key. She\u2019s back." : ""].filter(Boolean).join(" "), x.p.id);
    });
    if (fresh) { const k = seats[sat.s]; k.sat = (k.sat || 0) + 1; if (k.sat === 3) earn("throne", k.p); }
    if (fresh) { sfx("rfBanner"); R.set(null, `${name(sat.s).toUpperCase()} ${name(sat.s) === "You" ? "TAKE" : "TAKES"} THE THRONE`, `+${PTS.throne}`); await hold(1500); } else if (sat) { R.set(null, `${name(sat.s).toUpperCase()} ${name(sat.s) === "You" ? "HOLD" : "HOLDS"} THE THRONE`, `+${PTS.throne}`); await hold(900); }
    else if (res.moves.length) { R.set(null, "NOBODY IS ON THE THRONE", ""); await hold(700); }
    for (const p of res.back) if (life.alive) { R.set(null, `${name(p.s).toUpperCase()}\u2019S MAID HAS A KEY TO THE DUNGEON`, ""); await hold(1500); }
    if (!life.alive) return;
    if (!res.over) {
      const quiet = g.bell - talked, maid = big && big.won?.n === 1 && big.out.some((p) => p.n === 9);
      if (maid) { await say(big.won.s, "maid", ""); talked = g.bell; }
      else if (ousted) { await say(ousted.s, "off", name(sat.s)); talked = g.bell; }
      else if (fresh && quiet > 1) { await say(sat.s, "sit", ""); talked = g.bell; }
      else if (big && (quiet > 1 || Math.random() < .35)) { const o = big.out[0], w = big.won; if (!w) await say(seats.findIndex((_, s) => !big.out.some((p) => p.s === s)) >= 0 ? pickOne(seats.map((_, s) => s).filter((s) => !big.out.some((p) => p.s === s))) : o.s, "tie", ""); else if (Math.random() < .5) await say(w.s, "win", name(o.s)); else await say(o.s, "lose", name(w.s)); talked = g.bell; }
    }
    seats.forEach((x, s) => S.seatMark(s, { mood: "calm" }));
  }
  if (!life.alive) return;

  /* ---------- midnight ---------- */
  store.done(); const champ = res.champ, you = name(champ) === "You", title = `${name(champ)} ${you ? "rule" : "rules"} for life!`;
  R.set("MIDNIGHT", `${name(champ).toUpperCase()} ${you ? "RULE" : "RULES"} FOR LIFE`, `+${PTS.midnight}`); phoneWait(`${title} Everybody else, mind the bucket.`);
  music(); sfx("rfVictory"); draw();
  const rest = n - 1, k = S.midnight(champ, title, res.sat ? `The other ${NUMBER[rest]} share one dungeon.` : "Nobody was on the throne, so the most points take it.");
  await hold(3600); if (!life.alive) return;
  const lose = pickOne(seats.map((_, s) => s).filter((s) => s !== champ)); k.mood("calm");
  await say(champ, "champ", ""); await say(lose, "beaten", name(champ)); if (!life.alive) return;
  // the winner's film, when it is a person who rules
  if (!seats[champ].p.cpu) {
    phoneWait("Eyes on the TV. Can you hear music under the floor?"); const taken = seats.filter((x) => !x.p.cpu).map((x) => x.who);
    await playFilm(partyFilm(seats[champ].p, humans.filter((p) => p !== seats[champ].p), COURTIERS.map((c) => c.id).filter((id) => !taken.includes(id))), humans); if (!life.alive) return;
  }
  end(); R.el.remove(); document.body.dataset.felt = "slate";
  finish(ui.body, game, humans, {
    end: { winners: humans.filter((p) => p === seats[champ].p) },
    lines: [`${name(champ)} ${you ? "were" : "was"} on the throne at midnight.`.replace(/^(.*)$/, res.sat ? "$1" : `Nobody was on the throne at midnight, so ${name(champ)} took it on points.`), `${PTS.throne} points for every bell on the throne, ${PTS.dungeon} for every courtier sent to the dungeon, ${PTS.midnight} for midnight.`],
    onAgain: () => play(root, game),
  });
}
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
