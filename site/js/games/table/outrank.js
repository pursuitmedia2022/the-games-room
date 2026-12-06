// Outrank (Classic hub, Kevin 2026-12-06): an original hidden-rank capture-the-banner game. Two armies, the Sun and
// the Moon, set up 30 pieces each in secret, then take turns moving one piece. Walk into an enemy and both ranks are
// shown: the higher rank wins, equal ranks both fall, Traps stop everyone but a Sapper, an Assassin who strikes first
// takes down the Warlord. Capture the other Banner (or leave them with nothing that can move) to win.
// Solo: you (Sun) against the computer, ranks of your own pieces shown on the TV. Party: the first two phones play,
// each phone shows its own ranks only; the TV only shows emblems plus any piece that has fought (known to both).
// Rules engine + computer: lib/rankfile.js. Art: lib/rankart.js. Phones: phone/rankfile.js. Concepts: tools/rankfile.
import { h, lifecycle } from "../../lib/util.js";
import { shell, finish, nextOrAuto } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait, phoneTell } from "../../lib/party.js";
import { choose, wait, cpuPlayer } from "../../lib/tablegame.js";
import { badge } from "../../lib/players.js";
import { tableTheme, rail } from "../../lib/classic3.js";
import { COLS, ROWS, UNITS, BY, SIDES, TOWERS, ICONS, iconSvg, pieceSvg } from "../../lib/rankart.js";
import { N, cellName, randomSetup, validSetup, boardFrom, legalMoves, applyMove, movable, cpuMove } from "../../lib/rankfile.js";
import { sfx } from "../../lib/sfx-classic.js";
import { lobbyWithSave, saver } from "../../lib/save.js";

const MAX_MOVES = 700; // after this many moves the armies call a truce
const PTS = { warlord: 90, champion: 80, knight: 70, lancer: 60, swordsman: 50, guard: 40, sapper: 30, rider: 20, assassin: 60, trap: 30, banner: 0 };

/** Tally of what a side has left: unit -> count. */
const tallyOf = (b, s) => { const t = Object.fromEntries(UNITS.map((u) => [u.id, 0])); for (const p of b) if (p && p.s === s) t[p.u]++; return t; };

/** The TV board: a field tilted back in 3D with upright tiles. show(side) decides which ranks are face up. */
function fieldBoard() {
  const cells = [], grid = h("div", { class: "rf-grid", role: "grid", "aria-label": "Outrank field" });
  for (let i = 0; i < N; i++) {
    const b = h("button", { type: "button", class: "rf-cell" + (TOWERS.has(i) ? " tower" : ""), disabled: true, "data-i": i, "aria-label": cellName(i) });
    cells.push(b); grid.append(b);
  }
  let lines = "";
  for (let i = 1; i < COLS; i++) lines += `<path d="M${i * 10} 0 V80" />`;
  for (let i = 1; i < ROWS; i++) lines += `<path d="M0 ${i * 10} H100" class="${i === 3 || i === 5 ? "mid" : ""}"/>`;
  const art = h("div", { class: "rf-art", html: `<svg viewBox="0 0 100 80" preserveAspectRatio="none" class="rf-lines">${lines}<rect x="0" y="0" width="100" height="80" class="edge"/></svg>` });
  for (const [r, c, w] of [[3, 2, 1], [3, 4, 2], [3, 7, 1]]) art.append(h("div", { class: "rf-tower", style: { left: `calc(var(--cw) * ${c})`, top: `calc(var(--ch) * ${r})`, width: `calc(var(--cw) * ${w})` }, html: `<svg viewBox="0 0 100 100">${ICONS.tower}</svg>` }));
  const pcs = h("div", { class: "rf-pcs" });
  const plane = h("div", { class: "rf-plane" }, art, pcs, grid);
  const el = h("div", { class: "rf-scene" }, plane);
  const slots = new Map(); // piece object -> element
  let uid = 0;
  const pos = (slot, i) => { slot.style.left = `calc(var(--cw) * ${i % COLS})`; slot.style.top = `calc(var(--ch) * ${Math.floor(i / COLS)})`; slot.style.zIndex = String(Math.floor(i / COLS) * 2 + 2); };
  function draw(b, face, { sel = -1, dests = [], last = null } = {}) {
    const seen = new Set();
    b.forEach((p, i) => {
      if (!p) return;
      seen.add(p);
      let slot = slots.get(p);
      const show = p.s === face || p.k || face === "all";
      const key = `${show ? p.u : "x"}|${p.k ? 1 : 0}|${i === sel ? 1 : 0}`;
      if (!slot) { slot = h("div", { class: "rf-pc", "data-s": p.s }, h("div", { class: "rf-stand" })); slots.set(p, slot); pcs.append(slot); }
      if (slot.dataset.key !== key) { slot.dataset.key = key; slot.firstChild.innerHTML = pieceSvg(p.s, show ? p.u : null, 60, { known: p.k && face !== "all", sel: i === sel, gid: "t" + uid++ }); }
      pos(slot, i);
    });
    for (const [p, slot] of slots) if (!seen.has(p)) { slot.remove(); slots.delete(p); }
    cells.forEach((c, i) => { c.classList.toggle("dest", dests.includes(i)); c.classList.toggle("attack", dests.includes(i) && !!b[i]); c.classList.toggle("sel", i === sel); c.classList.toggle("last", !!last && (last.from === i || last.to === i)); });
  }
  /** Let the player click: resolves { from, to } using the legal moves list. */
  function pick(b, face, moves, opts = {}) {
    return new Promise((resolve) => {
      let sel = -1;
      const froms = new Set(moves.map((m) => m.from));
      const refresh = () => {
        const dests = sel >= 0 ? moves.filter((m) => m.from === sel).map((m) => m.to) : [];
        draw(b, face, { sel, dests, last: opts.last });
        cells.forEach((c, i) => { c.disabled = !(froms.has(i) || dests.includes(i)); c.classList.toggle("can", froms.has(i) && sel < 0); });
      };
      const done = (m) => { grid.removeEventListener("click", onClick); cells.forEach((c) => { c.disabled = true; c.classList.remove("can", "dest", "sel"); }); resolve(m); };
      const onClick = (e) => {
        const c = e.target.closest(".rf-cell"); if (!c || c.disabled) return;
        const i = Number(c.dataset.i);
        const m = moves.find((x) => x.from === sel && x.to === i);
        if (m) { done(m); return; }
        if (froms.has(i)) { sel = sel === i ? -1 : i; sfx("rfTick"); refresh(); const d = cells.find((x) => x.classList.contains("dest")); (d || cells[i]).focus({ preventScroll: true }); }
      };
      grid.addEventListener("click", onClick);
      grid.onkeydown = (e) => {
        const cur = Number(document.activeElement?.dataset?.i); if (Number.isNaN(cur)) return;
        const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLS, ArrowDown: COLS }[e.key]; if (!d) return;
        e.preventDefault();
        for (let j = cur + d, k = 0; j >= 0 && j < N && k < COLS; j += d, k++) { if (Math.abs(d) === 1 && Math.floor(j / COLS) !== Math.floor(cur / COLS)) break; if (!cells[j].disabled) { cells[j].focus(); return; } }
      };
      window.addEventListener("gamesroom:leave", () => done(null), { once: true });
      refresh();
      cells.find((c) => !c.disabled)?.focus({ preventScroll: true });
    });
  }
  const slotOf = (p) => slots.get(p);
  return { el, draw, pick, slotOf, cells };
}

/** One side's panel: the player's capsule and what that army has left. */
function sidePanel(p, s) {
  const S = SIDES[s];
  const cap = badge(p, "", "");
  cap.classList.add("rf-who");
  cap.append(h("span", { class: "rf-army", title: S.name + " army", html: iconSvg(S.id, 26) }));
  const tally = h("div", { class: "rf-tally" });
  const el = h("div", { class: "rf-side s" + s }, cap, h("div", { class: "rf-lbl" }, `${S.name} army left`), tally);
  return {
    el, on: (v) => cap.classList.toggle("on", v),
    set(t) {
      tally.replaceChildren(...UNITS.map((u) => h("div", { class: "rf-tl" + (t[u.id] ? "" : " gone") }, h("span", { html: iconSvg(u.id, 22) }), h("span", {}, u.name), h("em", {}, String(t[u.id])))));
    },
  };
}

/** The local player's setup on the TV: tap two pieces to swap them, Shuffle, Ready. */
function tvSetup(body, start) {
  return new Promise((resolve) => {
    let lay = start.slice(), sel = -1;
    const grid = h("div", { class: "rf-setgrid" });
    const info = h("div", { class: "rf-setinfo" });
    const paint = () => {
      grid.replaceChildren(...[2, 1, 0].flatMap((row) => Array.from({ length: COLS }, (_, c) => {
        const k = row * COLS + c, u = lay[k];
        return h("button", { type: "button", class: "rf-setcell" + (k === sel ? " sel" : ""), "aria-label": BY[u].name, "data-k": k, html: pieceSvg(0, u, 64, { sel: k === sel, gid: "s" + k }),
          onclick: () => {
            if (sel < 0) { sel = k; sfx("rfTick"); }
            else if (sel === k) sel = -1;
            else { [lay[sel], lay[k]] = [lay[k], lay[sel]]; sel = -1; sfx("rfStep"); }
            paint(); grid.querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true });
          } });
      })));
      const u = BY[lay[sel >= 0 ? sel : -1]];
      info.replaceChildren(u ? h("span", {}, h("b", {}, `${u.rank ? u.rank + " · " : ""}${u.name}`), u.tip || "Beats any lower rank. Equal ranks both fall.", " Now pick a piece to swap with.")
        : h("span", {}, "Pick a piece, then another to swap them. Your Banner and Traps never move, so hide the Banner well."));
    };
    const btns = h("div", { class: "tg-actions" },
      h("button", { class: "btn tg-btn alt", onclick: () => { lay = randomSetup(); sel = -1; sfx("shuffle"); paint(); } }, "Shuffle"),
      h("button", { class: "btn tg-btn", onclick: () => resolve(lay) }, "Ready, to battle"));
    body.replaceChildren(h("div", { class: "rf-setup" }, h("h2", { class: "rf-title" }, "Set up your army"), info, grid, h("div", { class: "rf-print" }, "Your side of the field · the front line is at the top"), btns));
    paint();
    btns.lastChild.focus({ preventScroll: true });
    window.addEventListener("gamesroom:leave", () => resolve(null), { once: true });
  });
}

/** What a phone may see: every cell from its own side's view. Enemy ranks only if known. */
function phoneCells(b, s) {
  const out = [];
  b.forEach((p, i) => { if (p) out.push([i, p.s, p.s === s || p.k ? p.u : "", p.k ? 1 : 0]); });
  return out;
}

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  tableTheme("slate");
  const saved = await lobbyWithSave(ui.body, game, {
    rules: ["Set up your 30 pieces in secret. The other side only sees your emblem.", "Take turns moving one piece a square. Walk into an enemy to fight: both ranks are shown, and the higher rank wins.",
      "Traps stop anyone but a Sapper. An Assassin who strikes first takes down the Warlord. Riders gallop any distance.", "Capture the other army's Banner to win."],
  });
  if (!life.alive) return;
  const humans = gamePlayers();
  const party = isParty(humans);
  const A = humans[0], B = humans[1] || cpuPlayer(0, "The Computer");
  const players = [A, B];
  players.forEach((p) => { p.score = 0; });
  for (const p of humans.slice(2)) if (p.remote) phoneWait(`${A.name} and ${B.name} are at war. Watch the TV!`, p.id);
  const opp = (s) => 1 - s;
  // which ranks the TV shows face up: solo = your own Sun army; party = nobody's (only pieces that have fought)
  const face = party || A.cpu ? -1 : 0;
  const store = saver(game, !party);

  /* ---------- setting up ---------- */
  let b, moveNo = 0, turn = 0, hist = [[], []], last = null;
  if (saved) {
    b = saved.b; moveNo = saved.moveNo; turn = saved.turn; hist = saved.hist; last = saved.last;
    players.forEach((p, k) => { p.score = saved.scores[k]; });
  } else {
    const R0 = rail();
    R0.set("", "SET UP YOUR ARMIES", "");
    const acts = h("div", { class: "tg-actbar" });
    ui.body.replaceChildren(h("p", { class: "question center rf-waitq" }, party ? "Generals, set up your armies on your phones." : "Setting up…"), acts, R0.el);
    const setups = await Promise.all(players.map(async (p, s) => {
      if (p.cpu) return randomSetup();
      const start = randomSetup();
      if (p.remote) {
        const r = await choose([p], acts, { q: "Set up your army", buttons: [{ id: "auto", label: "Set up for me" }], phone: () => ({ look: "rfsetup", setup: start, side: s }) });
        let lay = null; try { lay = JSON.parse(r.get(p.id)); } catch {}
        if (p.remote && humans.length > 1) phoneTell(p.id, { t: "rf", side: s, text: `Waiting for ${players[opp(s)].name} to set up…`, cells: [], tally: [] });
        return validSetup(lay) ? lay : start;
      }
      return (await tvSetup(ui.body, start)) || start;
    }));
    R0.el.remove();
    if (!life.alive) return;
    b = boardFrom(setups);
  }

  /* ---------- the battle ---------- */
  const R = rail();
  const field = fieldBoard();
  const panels = players.map((p, s) => sidePanel(p, s));
  const acts = h("div", { class: "tg-actbar rf-acts" });
  ui.body.replaceChildren(h("div", { class: "rf-wrap" }, panels[0].el, field.el, panels[1].el), acts, R.el);
  const lostOf = (s) => { const t = tallyOf(b, s), out = {}; for (const u of UNITS) out[u.id] = u.n - t[u.id]; return out; };
  const refresh = () => { panels.forEach((pn, s) => pn.set(tallyOf(b, s))); field.draw(b, face, { last }); };
  const tellIdle = (s, text, extra = {}) => { const p = players[s]; if (p.remote) phoneTell(p.id, { t: "rf", side: s, text, cells: phoneCells(b, s), foe: players[opp(s)].name, tally: Object.entries(tallyOf(b, opp(s))), ...extra }); };
  const saveNow = () => store.save({ b, moveNo, turn, hist, last, scores: players.map((p) => p.score) });
  refresh();

  let winner = null, why = "";
  while (life.alive && winner == null) {
    const s = turn % 2, p = players[s], foe = players[opp(s)];
    const moves = legalMoves(b, s, hist[s]);
    if (!moves.length) { winner = opp(s); why = `${p.name === "You" ? "You have" : p.name + " has"} nothing left that can move.`; break; }
    if (moveNo >= MAX_MOVES) { winner = -1; why = "The armies call a truce."; break; }
    saveNow();
    moveNo++;
    panels.forEach((pn, k) => pn.on(k === s));
    R.set(`MOVE ${moveNo}`, `${p.name === "You" ? "YOUR MOVE" : p.name.toUpperCase() + " TO MOVE"}`, h("span", { class: "rf-railarmy", html: iconSvg(SIDES[s].id, 34) }));
    acts.replaceChildren();
    let m;
    if (p.cpu) {
      field.draw(b, face, { last });
      await wait(650);
      m = cpuMove(b, s, hist[s], lostOf(opp(s)));
    } else if (p.remote) {
      field.draw(b, face, { last });
      tellIdle(opp(s), `${p.name} is moving…`);
      const r = await choose([p], acts, { q: "Your move", buttons: [{ id: "auto", label: "Move for me" }],
        phone: () => ({ look: "rfmove", side: s, cells: phoneCells(b, s), moves: moves.map((x) => [x.from, x.to]), foe: foe.name, tally: Object.entries(tallyOf(b, opp(s))), last: last ? [last.from, last.to] : null }) });
      const [f, t] = String(r.get(p.id) || "").split(",").map(Number);
      m = moves.find((x) => x.from === f && x.to === t) || cpuMove(b, s, hist[s], lostOf(opp(s)));
    } else {
      m = await field.pick(b, face, moves, { last });
    }
    if (!life.alive || !m) return;
    hist[s].push([m.from, m.to]); if (hist[s].length > 8) hist[s].shift();
    const mover = b[m.from], target = b[m.to];

    if (!target) {
      // a plain move: the tile slides (a Rider gallops) to its new square
      applyMove(b, m);
      last = m;
      sfx(mover.u === "rider" && mover.k ? "rfGallop" : "rfStep");
      R.set(null, `${p.name === "You" ? "YOU MOVE" : p.name.toUpperCase() + " MOVES"} ${mover.k ? BY[mover.u].name.toUpperCase() + " " : ""}TO ${cellName(m.to)}`, null);
      refresh();
      await wait(p.cpu ? 750 : 550);
      turn++;
      continue;
    }

    // a fight: the attacker steps up, both tiles are shown big, the loser falls
    R.set(null, `${p.name === "You" ? "YOU ATTACK" : p.name.toUpperCase() + " ATTACKS"} ${cellName(m.to)}`, null);
    field.draw(b, face, { sel: m.from, last });
    const sl = field.slotOf(mover);
    sl?.classList.add("lunge");
    sfx("rfCharge");
    await wait(500);
    const res = applyMove(b, m);
    last = m;
    const winSide = res.result === "a" ? s : res.result === "d" ? opp(s) : -1;
    const wPts = res.result === "a" ? PTS[res.def.u] : res.result === "d" ? PTS[res.att.u] : 0;
    if (winSide >= 0) players[winSide].score += wPts;
    if (res.result === "both") { p.score += PTS[res.def.u] / 2; foe.score += PTS[res.att.u] / 2; }
    const verdict = duelText(res, p, foe);
    await duel(ui.body, res, p, foe, verdict);
    if (!life.alive) return;
    sl?.classList.remove("lunge");
    refresh();
    R.set(null, verdict.rail, null);
    for (const k of [0, 1]) tellIdle(k, verdict.phone(k === s), { duel: [res.att.u, res.def.u, s, res.result] });
    await wait(900);
    if (res.banner) { winner = s; why = `${p.name === "You" ? "You" : p.name} captured the ${SIDES[opp(s)].name} Banner!`; break; }
    if (!movable(b, opp(s))) { winner = s; why = `${foe.name === "You" ? "You have" : foe.name + " has"} nothing left that can move.`; break; }
    turn++;
  }
  if (!life.alive) return;
  store.done();
  panels.forEach((pn) => pn.on(false));
  if (winner >= 0) {
    const w = players[winner];
    w.score += 500 + 10 * b.filter((x) => x && x.s === winner).length;
    sfx("rfVictory");
    R.set("", `${w.name === "You" ? "YOU WIN" : w.name.toUpperCase() + " WINS"}`, "");
  } else R.set("", "A TRUCE", "");
  field.draw(b, "all", { last });
  const good = winner < 0 ? "" : party ? (players[winner].cpu ? "" : "good") : winner === 0 ? "good" : "bad";
  acts.replaceChildren(h("div", { class: "feedback tg-verdict " + good }, why));
  phoneWait(winner >= 0 ? `${players[winner].name} wins! ${why}` : why);
  await nextOrAuto(acts, humans, "Final scores", 7000);
  finish(ui.body, game, humans.slice(0, 2), {
    lines: [winner >= 0 ? `${players[winner].name} wins${players[winner].cpu ? " (computer)" : ""} in ${moveNo} moves.` : `A truce after ${moveNo} moves.`, "Points for every piece you take (more for higher ranks), 500 for the win plus 10 for every piece still standing."],
    onAgain: () => play(root, game),
  });
}

/** Words for a fight, for the TV card, the rail and each phone. */
function duelText(res, p, foe) {
  const a = BY[res.att.u], d = BY[res.def.u], you = (x) => x.name === "You";
  let big, rail;
  if (res.def.u === "banner") { big = "The Banner is taken!"; rail = "BANNER CAPTURED"; }
  else if (res.def.u === "trap") { big = res.result === "a" ? "The Sapper clears the Trap" : `The ${a.name} walks into a Trap`; rail = res.result === "a" ? "TRAP CLEARED" : "TRAP SPRUNG"; }
  else if (res.att.u === "assassin" && res.def.u === "warlord") { big = "The Assassin takes down the Warlord!"; rail = "THE WARLORD FALLS"; }
  else if (res.result === "both") { big = `Both ${a.name}s fall`; rail = "BOTH FALL"; }
  else if (res.result === "a") { big = `The ${a.name} wins the fight`; rail = `${a.name.toUpperCase()} WINS`; }
  else { big = `The ${d.name} holds`; rail = `${d.name.toUpperCase()} HOLDS`; }
  const phone = (attacker) => {
    const mine = attacker ? res.att.u : res.def.u, theirs = attacker ? res.def.u : res.att.u, them = attacker ? foe.name : p.name;
    const iWon = (attacker && res.result === "a") || (!attacker && res.result === "d");
    if (res.result === "both") return `Your ${BY[mine].name} and ${them}'s ${BY[theirs].name} both fell.`;
    return iWon ? `Your ${BY[mine].name} beat ${them}'s ${BY[theirs].name}.` : `${them}'s ${BY[theirs].name} beat your ${BY[mine].name}.`;
  };
  return { big, rail, phone, sub: `${you(p) ? "You attack" : p.name + " attacks"} · ${you(foe) ? "you defend" : foe.name + " defends"}` };
}

/** The battle card: attacker face up, the defender flips over, then the loser tips and fades. */
async function duel(body, res, p, foe, verdict) {
  const sA = SIDES.findIndex((x) => x.id === SIDES[res.att.s].id), sD = res.def.s;
  const card = (s, u, who, cls) => h("div", { class: "rf-f " + cls }, h("div", { class: "rf-flip" }, h("div", { class: "rf-face front", html: pieceSvg(s, u, 150, { gid: "dl" + cls }) }), h("div", { class: "rf-face back", html: pieceSvg(s, null, 150, { gid: "db" + cls }) })),
    h("b", {}, BY[u].name), h("small", {}, who));
  const fa = card(sA, res.att.u, p.name === "You" ? "YOU ATTACK" : p.name.toUpperCase() + " ATTACKS", "att");
  const fd = card(sD, res.def.u, foe.name === "You" ? "YOU DEFEND" : foe.name.toUpperCase() + " DEFENDS", "def hidden");
  const line = h("div", { class: "rf-verdict" }, "");
  const el = h("div", { class: "rf-duel", role: "status" }, fa, h("div", { class: "rf-vs" }, "vs"), fd, line);
  document.body.append(el);
  const off = () => el.remove();
  window.addEventListener("gamesroom:leave", off, { once: true });
  await wait(700);
  fd.classList.remove("hidden"); sfx("rfReveal");
  await wait(800);
  if (res.def.u === "trap" && res.result === "d") sfx("rfTrap"); else if (res.def.u === "banner") sfx("rfBanner"); else sfx("rfClash");
  if (res.result !== "a") fa.classList.add("lose");
  if (res.result !== "d") fd.classList.add("lose");
  line.textContent = verdict.big;
  line.classList.add("in");
  await wait(res.def.u === "banner" ? 2600 : 1900);
  el.classList.add("out");
  await wait(300);
  off();
}
