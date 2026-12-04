// Final Reel: roll the die, race round the reel and win a piece in every category. 1 to 8 players.
// The reel is a ring of 28 squares. Each of the 7 subjects has a Reel square (big icon): answer right there to win its piece.
// Right answer anywhere else: roll again. Wrong: next player's turn. ★ squares: free roll.
// Once you hold every piece, your next right answer on any square is the Final Reel question. Get it right to win.
import { h, shuffle, timerBar, lifecycle, sleep } from "../lib/util.js";
import { shell, finish } from "../lib/ui.js";
import { gamePlayers, isParty, phoneWait, collect, party as room } from "../lib/party.js";
import { choiceRound } from "../lib/rounds.js";
import { bank } from "../data/questions.js";
import { SUBJECTS, subjectName } from "../data/subjects.js";

const SIDE = 8; // ring around an 8x8 grid = 28 squares
const MS = 25_000;
const MAX_ROUNDS = 30;
const TOPICS = SUBJECTS.filter((s) => s.id !== "mixed");
const COLOR = { general: "--game-1", history: "--game-3", science: "--game-2", geography: "--game-5", sport: "--game-8", music: "--game-7", screen: "--game-4" };
export const TOKENS = ["--game-1", "--game-2", "--game-7", "--game-5", "--game-3", "--game-8", "--game-4", "--game-10"];

function ringCells() {
  // Clockwise from top-left: [row, col], 1-based.
  const c = [];
  for (let x = 1; x <= SIDE; x++) c.push([1, x]);
  for (let y = 2; y <= SIDE; y++) c.push([y, SIDE]);
  for (let x = SIDE - 1; x >= 1; x--) c.push([SIDE, x]);
  for (let y = SIDE - 1; y >= 2; y--) c.push([y, 1]);
  return c;
}

function buildBoard(n) {
  // 7 sections of 4: Reel square, then 3 squares, one of them a ★.
  const sq = [];
  for (let i = 0; i < n; i++) {
    const section = Math.floor(i / 4), k = i % 4;
    if (k === 0) sq.push({ type: "reel", s: TOPICS[section % TOPICS.length].id });
    else if (k === 2) sq.push({ type: "bonus" });
    else sq.push({ type: "topic", s: TOPICS[(section * 3 + k + 2) % TOPICS.length].id });
  }
  return sq;
}

function partySetup(body, phones) {
  return new Promise((resolve) => {
    body.replaceChildren(h("div", { class: "panel intro" },
      h("p", { class: "question" }, "Roll the dice, race round the reel and win a piece in every category."),
      h("ul", {},
        h("li", {}, "On your turn, roll on your phone, then answer on your phone."),
        h("li", {}, "Right on a big Reel square wins that subject's piece. Right anywhere else: roll again."),
        h("li", {}, "Wrong answer: the turn passes on. ★ squares give a free roll."),
        h("li", {}, "Hold all 7 pieces, then answer the Final Reel question to win.")),
      h("div", { class: "meta" }, `${phones.length} playing`),
      h("div", { class: "who-row big" }, phones.map((p) => h("span", { class: "who in", style: { "--c": `var(${p.color})` } }, p.name))),
      h("div", { class: "btn-row" }, h("button", { class: "btn", onclick: () =>
        resolve(phones.map((p) => ({ ...p, pos: 0, score: 0, pieces: new Set() }))) }, "Start"))));
    body.querySelector(".btn").focus();
  });
}

function setup(body) {
  return new Promise((resolve) => {
    let count = 2;
    const names = TOKENS.map((_, i) => `Player ${i + 1}`);
    const list = h("div", { class: "player-list" });
    const countRow = h("div", { class: "subject-row", role: "group", "aria-label": "Number of players" },
      [1, 2, 3, 4, 5, 6, 7, 8].map((n) => h("button", { class: "chip", "data-n": n, onclick: () => { count = n; draw(); } }, n === 1 ? "Solo" : `${n}`)));
    function draw() {
      list.replaceChildren(...names.slice(0, count).map((n, i) =>
        h("label", { class: "player-row", style: { "--c": `var(${TOKENS[i]})` } },
          h("span", { class: "token-dot", "aria-hidden": "true" }),
          h("input", { value: n, maxlength: 14, "aria-label": `Name for player ${i + 1}`, oninput: (e) => (names[i] = e.target.value) }))));
      countRow.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(Number(c.dataset.n) === count)));
    }
    body.replaceChildren(h("div", { class: "panel intro" },
      h("p", { class: "question" }, "Roll the dice, race round the reel and win a piece in every category."),
      h("ul", {},
        h("li", {}, "Land on a square and answer a question in its subject."),
        h("li", {}, "Right on a big Reel square wins that subject's piece. Right anywhere else: roll again."),
        h("li", {}, "Wrong answer: the turn passes on. ★ squares give a free roll."),
        h("li", {}, "Hold all 7 pieces, then answer the Final Reel question to win.")),
      h("div", { class: "meta" }, "Who's playing? Pass the remote each turn."),
      countRow, list,
      h("div", { class: "btn-row" }, h("button", { class: "btn", onclick: () =>
        resolve(names.slice(0, count).map((n, i) => ({ id: "local" + i, name: n.trim() || `Player ${i + 1}`, pos: 0, score: 0, pieces: new Set(), color: TOKENS[i] }))) }, "Start"))));
    draw();
  });
}

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  // Party: the players are the phones in the room. Otherwise, pass the remote.
  const phones = gamePlayers();
  const players = isParty(phones)
    ? await partySetup(ui.body, phones)
    : await setup(ui.body);
  if (!life.alive) return;
  const party = isParty(players);
  const coords = ringCells();
  const board = buildBoard(coords.length);
  const decks = {};
  const draw = (s, hard) => {
    const key = s + (hard ? ":hard" : "");
    if (!decks[key] || !decks[key].length) {
      const pool = shuffle(bank(s));
      decks[key] = hard ? pool.filter((q) => q.d < 3).concat(pool.filter((q) => q.d === 3)) : pool;
    }
    return decks[key].pop();
  };

  const cells = board.map((sq, i) => {
    const t = sq.s && TOPICS.find((x) => x.id === sq.s);
    const cell = h("div", { class: `sq ${sq.type}`, title: t ? subjectName(sq.s) + (sq.type === "reel" ? " Reel square" : "") : "Free roll",
      style: { gridRow: String(coords[i][0]), gridColumn: String(coords[i][1]), ...(t ? { "--c": `var(${COLOR[sq.s]})` } : {}) } },
      h("span", { class: "sq-label" }, sq.type === "bonus" ? "★" : t.emoji), h("span", { class: "sq-tokens" }));
    return cell;
  });
  const hubBox = h("div", { class: "reel-hub" });
  const boardEl = h("div", { class: "board ring", "aria-label": "Game board" }, cells, hubBox);
  const stage = h("div", { class: "panel turn" });
  ui.body.replaceChildren(h("div", { class: "reel-layout" }, h("div", { class: "panel board-panel" }, boardEl), stage));

  const pieceRow = (p) => h("span", { class: "pieces" }, TOPICS.map((t) =>
    h("i", { class: p.pieces.has(t.id) ? "have" : "", style: { "--c": `var(${COLOR[t.id]})` }, title: t.name })));
  const paint = (active) => {
    cells.forEach((c) => c.querySelector(".sq-tokens").replaceChildren());
    players.forEach((p, i) => cells[p.pos].querySelector(".sq-tokens")
      .append(h("i", { class: "token" + (i === active ? " active" : ""), style: { "--c": `var(${p.color})` }, title: p.name })));
    hubBox.replaceChildren(
      h("div", { class: "reel-title" }, "🎬 Final Reel"),
      h("div", { class: "standings" }, players.map((p, i) => h("div", { class: "stand" + (i === active ? " active" : ""), style: { "--c": `var(${p.color})` } },
        h("span", { class: "token-dot" }), h("span", { class: "nm" }, p.name), pieceRow(p)))));
  };

  let winner = null, rounds = 0, turns = 0;
  outer: while (!winner && rounds < MAX_ROUNDS && life.alive) {
    rounds++;
    for (let i = 0; i < players.length && life.alive; i++) {
      const p = players[i];
      let again = true;
      let first = true;
      while (again && life.alive) {
        again = false;
        turns++;
        paint(i);
        ui.hud("Round", `${rounds}`);
        const die = h("div", { class: "die", "aria-live": "polite" }, "🎲");
        const rollBtn = h("button", { class: "btn" }, "Roll");
        stage.replaceChildren(
          h("div", { class: "meta" }, first && players.length > 1 ? "Pass the remote to" : "Roll again"),
          h("p", { class: "question", style: { color: `var(${p.color})` } }, p.name),
          pieceRow(p), die, h("div", { class: "btn-row" }, rollBtn));
        first = false;
        rollBtn.focus({ preventScroll: true });
        const tvRoll = new Promise((res) => (rollBtn.onclick = res));
        if (p.remote) {
          for (const o of players) if (o !== p) phoneWait(`${p.name} is rolling…`, o.id);
          await collect([p], { kind: "buttons", q: "Your turn!", buttons: [{ id: "roll", label: "🎲 Roll the die" }] }, { until: tvRoll });
        } else await tvRoll;
        if (!life.alive) return;
        rollBtn.disabled = true;
        let roll = 1;
        for (let k = 0; k < 8; k++) { roll = 1 + Math.floor(Math.random() * 6); die.textContent = "⚀⚁⚂⚃⚄⚅"[roll - 1]; await sleep(70); }
        for (let s = 0; s < roll; s++) { p.pos = (p.pos + 1) % board.length; paint(i); await sleep(170); }
        const sq = board[p.pos];
        if (sq.type === "bonus") {
          stage.append(h("p", { class: "feedback good" }, "★ Free roll!"));
          await sleep(900);
          again = true;
          continue;
        }
        const allPieces = p.pieces.size === TOPICS.length;
        const final = allPieces;
        const subject = sq.s;
        const q = draw(subject, final);
        const bar = timerBar();
        const qbox = h("div");
        stage.replaceChildren(bar.el, qbox);
        const label = final ? `🎬 Final Reel question · ${subjectName(subject)}`
          : sq.type === "reel" && !p.pieces.has(subject) ? `${p.name} · for the ${subjectName(subject)} piece`
          : `${p.name} · ${subjectName(subject)}`;
        const r = (await choiceRound([p], qbox, q, { meta: label, ms: MS, bar, life })).get(p.id);
        r.correct = r.ok;
        if (!life.alive) return;
        if (p.remote) {
          const fbx = qbox.querySelector(".feedback");
          if (r.correct) fbx.className = "feedback good";
        }
        const fb = qbox.querySelector(".feedback");
        if (r.correct) {
          p.score += 10;
          if (final) { p.score += 200; winner = p; paint(i); fb.firstChild.textContent = `🎬 ${p.name} wins the Final Reel!`; await sleep(1800); break outer; }
          if (sq.type === "reel" && !p.pieces.has(subject)) {
            p.pieces.add(subject); p.score += 50;
            fb.firstChild.textContent = `Correct! ${p.name} wins the ${subjectName(subject)} piece.`;
            if (p.pieces.size === TOPICS.length) fb.firstChild.textContent += " That's every piece: next right answer wins!";
          } else fb.firstChild.textContent = "Correct! Roll again.";
          again = true;
        }
        paint(i);
        await sleep(r.correct ? 1500 : 2000);
      }
    }
  }
  if (!life.alive) return;
  const ranked = players.slice().sort((a, b) => (b === winner) - (a === winner) || b.pieces.size - a.pieces.size || b.score - a.score);
  finish(ui.body, game, players, {
    lines: [
      winner ? `🎬 ${winner.name} won the Final Reel!` : "Out of rounds, so most pieces wins.",
      players.length > 1 ? "Pieces: " + ranked.map((p) => `${p.name} ${p.pieces.size}`).join(" · ") : `${players[0].pieces.size} of 7 pieces in ${turns} rolls.`,
    ],
    onAgain: () => play(root, game),
  });
}
