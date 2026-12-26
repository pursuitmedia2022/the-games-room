// Most Likely To: The Daily Disgrace (Kevin's pick 2026-12-26). A scandal newspaper wants tomorrow's front page. Everyone votes on their phone for
// who's most likely to..., the presses roll, and whoever got the most votes is the headline and takes a sip. Voting with the room scores 10.
// Without phones: point on three, then pick who the room chose on the conveyor belt with the remote.
// Stories: data/disgrace.js. Look: css/disgrace.css. Pictures: tools/most-likely-to/paint.py. Test: tests/disgrace.mjs.
import { musicStart, musicStop, themeSong } from "../../lib/music.js";
import { h, lifecycle, shuffle, getPref, setPref } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { isParty, phoneWait, timerBar, roundLine } from "../../lib/party.js";
import { choose, wait } from "../../lib/tablegame.js";
import { drinkLobby, seated, SAFE } from "../../lib/drinks.js";
import { chipEl } from "../../lib/players.js";
import { lookFelt } from "../../lib/looks.js";
import { play as sound } from "../../lib/fx.js";
import { levelOf } from "../../data/drinking.js";
import { LIKELY, printed } from "../../data/disgrace.js";
import { playFilm, warm } from "../../lib/film.js";
import { NEWS_FILM, bossFilm } from "../../lib/ddfilm.js";
import { brief } from "../../lib/brief.js";

const ROUNDS = 12, SEEN = "disgrace:seen";
const ASK = ["I need a name, and I need it now!", "Who’s it going to be, people?", "The presses are getting cold!", "Give me a face for the front page!", "Somebody in this room did it.", "I smell a story. Or it’s the ink."];
const GOT = ["Stop the presses! No, start them!", "This is going to sell millions!", "Ooh, their mother will see this.", "Print it before they call a lawyer!", "I’ve waited years for this one.", "Beautiful. I might cry.", "Get me another photo. A worse one."];
const TIE = ["Two for the price of one!", "Bigger page! We need a bigger page!"];
const NONE = ["Nobody? I’ve got a page to fill!"];
const SIP = ["Take a sip. No comment.", "Take a sip and face the cameras.", "Take a sip. Your lawyer agrees.", "Take a sip. It’s all in print now."];

const names = (ps) => ps.map((p) => p.name).join(ps.length > 2 ? ", " : " and ");
/** Deals questions this TV hasn't printed yet first. */
function deal(level) {
  let seen; try { seen = JSON.parse(getPref(SEEN, "[]")); } catch { seen = []; }
  const all = shuffle(levelOf(LIKELY, level)), fresh = all.filter((s) => !seen.includes(s.what));
  const deck = [...fresh, ...all.filter((s) => seen.includes(s.what))].slice(0, ROUNDS);
  if (fresh.length < ROUNDS) seen = seen.filter((w) => !all.some((s) => s.what === w)); // been through them all: start again
  setPref(SEEN, JSON.stringify([...new Set([...seen, ...deck.map((s) => s.what)])]));
  return deck;
}
/** Shrinks a line of print until it fits its own box. */
function fit(node, max, min) {
  const run = () => { if (!node.isConnected) return; let n = max; node.style.fontSize = n + "px"; while (n > min && (node.scrollHeight > node.clientHeight + 2 || node.scrollWidth > node.clientWidth + 1)) node.style.fontSize = (n -= 2) + "px"; };
  run(); document.fonts?.ready.then(run);
}
const mast = (...strap) => [h("div", { class: "dg-mast" }, "The Daily Disgrace"), h("div", { class: "dg-strap" }, strap.map((s) => h("span", {}, s)))];

const TICKER = ["Duck refuses to comment", "Mayor stuck in own hat", "Weather: damp, with blame", "Sip taken, witnesses confirm", "Vicar wins raffle again, police called", "Lost: one shoe, one dignity", "Man bites pie", "Goat elected treasurer", "Local genius locks keys in car", "Psychic convention cancelled, nobody saw it coming", "Sofa found under laundry", "Fish denies everything"];

/** The press hall: the page in the middle, the editor on the left, everyone on the conveyor belt. */
function hall(ui, players) {
  const el = (cls, ...kids) => h("div", { class: cls }, ...kids);
  const page = el("dg-page"), quote = h("div", { class: "dg-quote" }), side = el("dg-side"), belt = el("dg-belt"), say = h("div", { class: "dg-say", "aria-live": "polite" }), round = el("dg-round"), acts = el("dg-acts");
  acts.dataset.own = "1"; // the Next button goes here, not on the menus' bottom row
  const n = players.length, gap = Math.min(190, 1300 / Math.max(1, n - 1));
  const spots = new Map(players.map((p, i) => {
    const score = h("b", {}, String(p.score));
    const b = h("button", { type: "button", class: "dg-p", disabled: true, "aria-label": p.name, style: { left: 800 + (i - (n - 1) / 2) * gap + "px", "--w": Math.min(170, gap - 14) + "px" } }, chipEl(p, "dg-chip"), h("span", { class: "dg-name" }, h("span", {}, p.name), score));
    belt.append(b);
    return [p.id, { b, score }];
  }));
  const editor = el("dg-editor", h("img", { src: "/brand/disgrace/scoop.webp", alt: "" }));
  const stage = el("dg-stage", h("i", { class: "dg-hall" }), h("i", { class: "dg-run" }), editor, quote, side, page, belt);
  const ticker = h("div", { class: "dg-ticker", "aria-hidden": "true" }), filler = shuffle(TICKER);
  const low = el("dg-low", el("dg-band"), el("dg-rail", round, say, acts), ticker);
  ui.body.replaceChildren(h("div", { class: "dg", id: "dg" }, stage, low));
  const size = () => {
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, k = Math.min(w / 1600, innerHeight / 900), x = x0 + w / 2 - 800 * k;
    stage.style.transform = `translate(${x}px, ${innerHeight / 2 - 450 * k}px) scale(${k})`;
    low.style.transform = `translate(${x}px, 0) scale(${k})`;
  };
  size(); window.addEventListener("resize", size);
  let last = "";
  return {
    stage, page, side, acts, spots,
    speak(list) { const pool = list.filter((x) => x !== last); last = (pool.length ? pool : list)[Math.floor(Math.random() * (pool.length || list.length))]; quote.textContent = `“${last}”`; editor.classList.remove("talk"); void editor.offsetWidth; editor.classList.add("talk"); },
    say(big, small = "") { say.replaceChildren(h("b", { class: big.length > 34 ? "long" : "" }, big), small ? h("span", {}, small) : ""); },
    /** The small stories along the bottom, led by the night's own headlines. Four copies, so the join is never on screen. */
    news(lines = []) {
      const all = [...lines, ...filler].slice(0, Math.max(filler.length, lines.length));
      ticker.getAnimations().forEach((a) => a.cancel());
      ticker.replaceChildren(...[0, 1, 2, 3].flatMap(() => all.map((t) => h("span", {}, t))));
      ticker.animate([{ opacity: 0 }, { opacity: 1 }], 500);
      const run = ticker.scrollWidth / 4;
      ticker.animate([{ transform: "none" }, { transform: `translateX(${-run}px)` }], { duration: run * 16, iterations: Infinity });
    },
    round(t) { round.replaceChildren(h("span", {}, "Edition"), h("b", {}, t)); },
    scores() { for (const p of players) spots.get(p.id).score.textContent = p.score; },
    stop() { window.removeEventListener("resize", size); },
  };
}

/** The photo on a front page: whoever it is, in black and white. */
const photo = (ps, cls = "") => h("div", { class: `dg-photo n${Math.min(ps.length, 5)} ${cls}` }, ps.map((p) => chipEl(p, "dg-face")));

let filmShown = false; // the intro film plays before the first game each time the app is opened

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const film = !filmShown;
  if (film) warm(NEWS_FILM); else themeSong("extraextra", "thegossip"); // sung on the start screen, unless the film is about to sing it
  const opts = drinkLobby({ levels: true, key: game.id });
  await intro(ui.body, game, { extra: opts,
    rules: ["The Daily Disgrace needs a front page: who's most likely to...?", "Everyone votes on their phone (no phones? Point on three and pick on the remote).", "Most votes is tomorrow's headline, and takes a sip. Voting with the room scores 10."] });
  if (!life.alive) return;
  if (film) musicStop(); else musicStart("thegossip"); // the end page's song takes over from it
  const players = await seated(ui.body, 3);
  if (!life.alive) return;
  lookFelt("likely");
  if (film) {
    filmShown = true; if (isParty(players)) phoneWait("Eyes on the TV. It’s a slow news day.");
    await playFilm(NEWS_FILM, players); if (!life.alive) return;
    musicStart("thegossip");
  }
  await brief(game, players); if (!life.alive) return;
  const party = isParty(players), deck = deal(opts.level()), T = hall(ui, players), printedPages = [];
  window.addEventListener("gamesroom:leave", () => T.stop(), { once: true });

  for (let i = 0; i < deck.length && life.alive; i++) {
    const { what } = deck[i], q = `Who's most likely to ${what}?`;
    /* the vote */
    T.stage.classList.remove("out", "rolling"); T.side.replaceChildren(); T.acts.replaceChildren();
    for (const { b } of T.spots.values()) { b.className = "dg-p"; b.querySelectorAll(".dg-up, .dg-in").forEach((x) => x.remove()); }
    T.news(printedPages.map((x) => x.story.head).reverse());
    T.round(`${i + 1} of ${deck.length}`);
    const ask = h("div", { class: "dg-ask" }, what + "?"), foot = h("div", { class: "dg-foot" });
    T.page.className = "dg-page asking";
    T.page.replaceChildren(...mast("Tomorrow's edition", "Front page wanted"), h("div", { class: "dg-who" }, "Who’s most likely to"), ask, foot);
    fit(ask, 76, 30);
    T.page.animate([{ transform: "translateY(-120%) rotate(-7deg)" }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.2,1.2,.4,1)" });
    T.speak(ASK);
    const count = new Map();
    let picked = [], line = null;
    if (party) {
      const bar = timerBar(), off = h("div", { hidden: true });
      foot.append(h("span", {}, "Deadline"), bar.el, off);
      T.say("Vote on your phone", "Nobody sees who you picked.");
      const votes = await choose(players, off, { q, ms: 30_000, bar, buttons: players.map((p) => ({ id: p.id, label: p.name })),
        onIn: (p) => { const s = T.spots.get(p.id); if (s && !s.b.querySelector(".dg-in")) s.b.append(h("i", { class: "dg-in" }, "Voted")); },
        phone: () => ({ look: "point", people: players.map((x) => ({ id: x.id, name: x.name, icon: x.icon, color: x.color })) }) });
      if (!life.alive) return;
      for (const v of votes.values()) if (v) count.set(v, (count.get(v) || 0) + 1);
      const most = Math.max(0, ...count.values());
      picked = players.filter((p) => most && count.get(p.id) === most);
      line = new Map(players.filter((p) => votes.get(p.id)).map((p) => {
        const ok = picked.some((x) => x.id === votes.get(p.id));
        if (ok) p.score += 10;
        return [p.id, { ok, pts: ok ? 10 : 0 }];
      }));
    } else {
      T.say("Everybody ready to point?", "On three, point at who it is.");
      await wait(2600); if (!life.alive) return;
      for (const n of ["3", "2", "1", "Point!"]) { foot.replaceChildren(h("b", { class: "dg-count" }, n)); sound("tick"); await wait(850); if (!life.alive) return; }
      foot.replaceChildren(h("span", {}, "Pick them on the belt"));
      T.say("Who got the most fingers?", "Pick them on the conveyor belt.");
      const who = await new Promise((resolve) => {
        players.forEach((p, k) => { const { b } = T.spots.get(p.id); b.disabled = false; b.onclick = () => resolve(p); if (!k) b.focus({ preventScroll: true }); });
        window.addEventListener("gamesroom:leave", () => resolve(null), { once: true });
      });
      if (!life.alive) return;
      for (const { b } of T.spots.values()) { b.disabled = true; b.onclick = null; }
      picked = who ? [who] : [];
      picked.forEach((p) => (p.score += 10));
    }

    if (!picked.length) { // nobody voted
      T.speak(NONE); T.say("Nobody voted!", "No news is good news."); phoneWait("Nobody voted! Next one coming up…");
      await nextOrAuto(T.acts, players, i + 1 < deck.length ? "Next" : "The night’s news", 5000);
      continue;
    }

    /* the presses roll */
    phoneWait("The presses are rolling. Eyes on the TV!");
    T.say("The presses are rolling…"); T.acts.replaceChildren(); T.stage.classList.add("rolling"); sound("typing");
    T.page.animate([{ transform: "none" }, { transform: "translateY(-130%) rotate(5deg)" }], { duration: 380, easing: "ease-in", fill: "forwards" });
    await wait(1700); if (!life.alive) return;

    /* the front page */
    const story = printed(deck[i], picked.map((p) => p.name));
    printedPages.push({ story, picked });
    const top = [...count].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, v]) => `${players.find((p) => p.id === id)?.name} ${v}`).join(", ");
    const head = h("h1", {}, story.head), body = h("div", { class: "dg-story" }, h("b", {}, story.sub), h("p", {}, story.body));
    T.page.getAnimations().forEach((a) => a.cancel());
    T.page.className = "dg-page news";
    T.page.replaceChildren(...mast("Late edition", party ? `The vote: ${top}` : "Voted for by your friends"), head, h("div", { class: "dg-cols" }, photo(picked), body), h("div", { class: "dg-stamp" }, "Take a sip!"));
    fit(head, 64, 26); fit(body, 19, 12);
    T.stage.classList.remove("rolling"); T.stage.classList.add("out");
    picked.forEach((p) => T.spots.get(p.id).b.classList.add("news"));
    T.page.animate([{ transform: "rotate(-1080deg) scale(.04)" }, { transform: "rotate(0) scale(1.06)", offset: .86 }, { transform: "none" }], { duration: 1050, easing: "cubic-bezier(.3,.6,.4,1)" });
    T.side.replaceChildren(h("small", {}, "Most likely to"), h("div", {}, what)); fit(T.side.lastChild, 42, 24);
    sound("dun", { delay: .85 }); sound("stamp", { delay: 1.75 });
    T.speak(picked.length > 1 ? TIE : GOT);
    T.say(`${names(picked)}, you’re front page news!`, SIP[i % SIP.length]);
    if (line) {
      roundLine(players, line); // each phone says how its vote did
      for (const p of players) if (line.get(p.id)?.ok) T.spots.get(p.id).b.append(h("i", { class: "dg-up" }, "+10"));
      T.scores();
      await wait(2600); if (!life.alive) return;
      for (const p of players) if (p.remote) phoneWait(picked.includes(p) ? "You’re front page news! Take a sip." : `${names(picked)} made the front page. Next one coming up…`, p.id);
    } else T.scores();
    await nextOrAuto(T.acts, players, i + 1 < deck.length ? "Next" : "The night’s news", 5000);
  }
  if (!life.alive) return;

  /* the whole night's front pages on one wall */
  if (printedPages.length) {
    const tally = new Map(); printedPages.forEach(({ picked }) => picked.forEach((p) => tally.set(p, (tally.get(p) || 0) + 1)));
    const most = Math.max(...tally.values()), stars = [...tally].filter(([, v]) => v === most).map(([p]) => p);
    for (const { b } of T.spots.values()) { b.classList.remove("news"); b.querySelectorAll(".dg-up").forEach((x) => x.remove()); }
    const wall = h("div", { class: "dg-wall", style: { "--cols": Math.ceil(printedPages.length / 2) } }, printedPages.map(({ story, picked }, k) => h("div", { class: "dg-mini", style: { "--r": [-2.2, 1.4, -.8, 2, -1.5, 1][k % 6] + "deg", "--d": k * .13 + "s" } }, h("div", { class: "dg-mast" }, "The Daily Disgrace"), h("h2", {}, story.head), photo(picked, "small"))));
    T.stage.classList.add("walled"); T.stage.append(wall); T.acts.replaceChildren(); T.round("The night");
    wall.querySelectorAll("h2").forEach((x) => fit(x, 25, 12));
    sound("applause");
    T.say(stars.length > 3 ? "Everybody’s been disgraced!" : `${names(stars)}: most disgraced!`, most > 1 ? `On the front page ${most} times tonight.` : "What a night for the papers.");
    phoneWait("Look at the TV: tonight’s front pages!");
    await nextOrAuto(T.acts, players, "Final scores", 12000);
  }
  T.stop();
  if (!life.alive) return;
  const top = Math.max(...players.map((p) => p.score));
  if (top) { if (party) phoneWait("Eyes on the TV! The paper has a new boss."); await playFilm(bossFilm(players.filter((p) => p.score === top)), players); if (!life.alive) return; } // whoever read the room best gets the editor's chair
  finish(ui.body, game, players, { lines: [party ? "10 points every time you voted with the room." : "10 points every time you made the front page.", SAFE], onAgain: () => play(root, game) });
}
