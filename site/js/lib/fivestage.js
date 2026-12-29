// Five Dice on the TV: Wanted! (Kevin's pick 2026-12-25). A saloon at sunset with a wanted poster for every player, one to eight of them. Your score is the
// bounty on your poster. The dice roll out of the cup across the table, and the score card of whoever's turn it is hangs on the right. Take a zero and you
// are thrown out through the swing doors. The stage is 1600 x 900 units, scaled to the screen; the painting runs past it (css/fivedice.css, tools/five-dice/paint.py).
import { h } from "./util.js";
import { chipEl } from "./players.js";
import { diceRow, cupRow } from "./rolldice.js";
import { play as sound } from "./fx.js";

const MANY = ["", "ones", "twos", "threes", "fours", "fives", "sixes"];
/** What the dice show, in words. */
export function handName(dice) {
  const c = [0, 0, 0, 0, 0, 0, 0]; dice.forEach((n) => c[n]++);
  const best = Math.max(...c), at = c.lastIndexOf(best), pairs = c.filter((n) => n === 2).length;
  const has = (...n) => n.every((x) => c[x]);
  if (best === 5) return `Five ${MANY[at]}`;
  if (has(2, 3, 4, 5) && (c[1] || c[6])) return "Large straight";
  if (best === 4) return `Four ${MANY[at]}`;
  if (best === 3) return pairs ? "Full house" : `Three ${MANY[at]}`;
  if (has(1, 2, 3, 4) || has(2, 3, 4, 5) || has(3, 4, 5, 6)) return "Small straight";
  if (pairs === 2) return "Two pairs";
  return best === 2 ? `Two ${MANY[at]}` : "Nothing yet";
}

const SRC = "/brand/five-dice/", PICS = ["saloon", "card", "poster"], got = new Map();
/** Fetches the paintings, so the saloon is there when the lobby closes. */
export const saloonReady = () => Promise.race([Promise.all(PICS.map((n) => { if (!got.has(n)) { const i = new Image(); i.src = `${SRC}${n}.webp`; got.set(n, i); } return got.get(n).decode().catch(() => {}); })), new Promise((r) => setTimeout(r, 6000))]);

// Where the posters hang, by how many there are: how many to a row, their size, and how far apart. The wall between the window and the door is 135 to 875.
const WALL = { x: 505, y: 306 }, HIGH = { x: 532, y: 284 }, HANG = [null, [[1], 1.9], [[2], 1.7, 296], [[3], 1.4, 236], [[4], 1.13, 180], [[3, 2], 1.02, 212, 196], [[3, 3], 1.02, 212, 196], [[4, 3], 1, 179, 196], [[4, 4], 1, 179, 196]];
const TILT = [-1.4, .9, -.6, 1.5, 1.1, -1.2, .7, -.9];
export function hang(n) {
  const [rows, size, dx = 0, dy = 0] = HANG[Math.min(8, n)], out = [], at = rows.length > 1 ? HIGH : WALL; // two rows hang clear of the cup
  rows.forEach((k, r) => { for (let i = 0; i < k; i++) out.push({ x: at.x + (i - (k - 1) / 2) * dx, y: at.y + (r - (rows.length - 1) / 2) * dy, size }); });
  return out;
}
const DOOR = { x: 956, y: 420 }, SPOTS = [[352, 712, -2], [499, 704, 2], [646, 714, -1], [793, 704, 2], [940, 712, -2]], CUP = [300, 650];
const money = (n) => `$${n.toLocaleString("en-US")}`;

/** players: everyone with a poster. bonus(card): what the top half has so far. total(card): the whole card. */
export function fiveStage(body, cats, players, { bonus, total }) {
  const off = h("div", { class: "fw-off" }), older = () => { const d = diceRow({ spots: SPOTS, from: CUP, size: .88 }); d.el.prepend(h("i", { class: "rd-cup" })); return d; };
  let now = null, k1 = 1; // what the dice were last asked to show, in case the graphics chip lets go of them
  let row = cupRow(() => { const was = row.el; row = older(); was.replaceWith(row.el); if (now) row.show(...now); }) || older();
  const dice = { get cup() { return !!row.cup; }, show(...a) { now = a; row.show(...a); }, focus: (i) => row.focus(i), roll: (...a) => row.roll(...a), gone: () => row.gone?.() };
  const title = h("b", { class: "fw-title" }), sub = h("span", { class: "fw-sub" }), act = h("div", { class: "fw-act" });
  // the belt along the bottom: a cartridge for every turn, the news in the middle, the button on the right, all on one line
  const shots = cats.map(() => h("i")), belt = h("div", { class: "fw-shots", role: "img" }, shots);
  const bar = h("div", { class: "fw-bar" }, belt, h("div", { class: "fw-say", "aria-live": "polite" }, title, sub), act);
  const at = hang(players.length), posters = players.map((p, i) => {
    const sum = h("b", {}, money(total(p.card))), top = h("span", { class: "fw-want" }, "Wanted"), chip = chipEl(p, "fw-chip");
    const el = h("div", { class: "fw-poster", "data-pid": String(p.id), style: { left: `${at[i].x}px`, top: `${at[i].y}px`, "--size": at[i].size, "--tilt": `${TILT[i % 8]}deg` } }, top, chip, h("span", { class: "fw-name" }, h("span", {}, p.name), sum));
    return { p, el, top, chip, sum, shown: total(p.card), timer: 0 };
  });
  const head = h("div", { class: "fw-head" });
  const rows = cats.map((c) => { const n = h("b", {}); return { n, el: h("button", { type: "button", class: "fw-row" }, h("span", {}, c.name), n) }; });
  const extra = h("b", {}), sums = h("b", {});
  const card = h("div", { class: "fw-card" }, head, rows.slice(0, 6).map((r) => r.el), h("div", { class: "fw-row small" }, h("span", {}, "Bonus for 63"), extra), rows.slice(6).map((r) => r.el), h("div", { class: "fw-row sum" }, h("span", {}, "Bounty"), sums));
  const doors = h("div", { class: "fw-doors" }, h("i"), h("i")), fly = h("div", { class: "fw-fly" });
  const stage = h("div", { class: "fw-stage", id: "fw" }, h("i", { class: "fw-room" }), h("i", { class: "fw-lamp" }), h("i", { class: "fw-lamp two" }), doors, h("i", { class: "fw-flash" }), posters.map((x) => x.el), card, row.el, fly);
  let placed = false;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); dice.gone(); return; }
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, k = Math.min(w / 1600, innerHeight / 900);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight / 2 - 450 * k}px) scale(${k})`; bar.style.setProperty("--k", `${k}px`); if (k !== k1) row.fit?.(k1 = k);
  };
  body.replaceChildren(stage, h("div", { class: "fw-rail" }), bar, off); place(); placed = true; window.addEventListener("resize", place);

  const poster = (p) => posters.find((x) => x.p === p);
  /** The bounty counts up to the new score. */
  function pay(x, to) {
    if (to === x.shown) return;
    clearInterval(x.timer); const from = x.shown, t0 = performance.now(), ms = 700; x.shown = to; x.el.classList.remove("up"); void x.el.offsetWidth; x.el.classList.add("up");
    x.timer = setInterval(() => { const u = Math.min(1, (performance.now() - t0) / ms); x.sum.textContent = money(Math.round(from + (to - from) * u)); if (u === 1) clearInterval(x.timer); }, 40);
  }
  return {
    off, dice, live: () => stage.isConnected,
    say(p, text, small) { title.textContent = text; title.classList.toggle("long", text.length > 22); sub.textContent = small || ""; },
    /** Turn n of the game: the cartridges of the turns that are over are gone. */
    turn(n) { shots.forEach((e, i) => e.classList.toggle("spent", i < n - 1)); shots.forEach((e, i) => e.classList.toggle("now", i === n - 1)); belt.setAttribute("aria-label", `Turn ${n} of ${shots.length}`); },
    /** The card of whoever's turn it is: what's scored is in ink; what `now` (the dice) could score is faint, the best one lit up. */
    board(cur, now, { pick = null, just = null } = {}) {
      const open = cats.filter((c) => cur.card[c.id] == null), best = now ? Math.max(0, ...open.map((c) => c.score(now))) : 0;
      // the best box; when several tie, Chance is the last resort
      const ties = best ? open.filter((c) => c.score(now) === best) : [], crown = ties.filter((c) => c.id !== "ch").pop() || ties[0];
      head.textContent = `${cur.name}’s card`; head.classList.toggle("long", head.textContent.length > 15);
      cats.forEach((c, i) => {
        const { el, n } = rows[i], have = cur.card[c.id], free = have == null, could = free && now ? c.score(now) : 0, can = !!pick && free;
        n.textContent = free ? (now ? could : "") : have;
        el.className = "fw-row" + (free ? " free" : "") + (free && now && !could ? " zero" : "") + (free && now && c === crown ? " best" : "") + (just === c.id ? " just" : "") + (can ? " open" : "");
        el.disabled = !can; el.onclick = can ? () => pick(c.id) : null;
        el.setAttribute("aria-label", can ? `${c.name}, ${could} points` : c.name);
      });
      const b = bonus(cur.card); extra.textContent = b >= 63 ? "35" : b ? `${b} so far` : ""; extra.classList.toggle("won", b >= 63); sums.textContent = money(total(cur.card));
      const lead = Math.max(...posters.map((x) => total(x.p.card))), first = posters.filter((x) => total(x.p.card) === lead);
      for (const x of posters) {
        pay(x, total(x.p.card)); x.el.classList.toggle("turn", x.p === cur);
        const most = lead > 0 && first.length === 1 && first[0] === x; x.el.classList.toggle("most", most); x.top.textContent = most ? "Most wanted" : "Wanted";
      }
    },
    /** The button in the bottom row (when someone plays with the remote). */
    button(label, small, onclick) { const b = h("button", { type: "button", class: "btn fw-roll", onclick }, label, small ? h("small", {}, small) : null); act.replaceChildren(b); return b; },
    /** What was just won is stamped on the player's poster. */
    points(p, n) { const s = h("i", { class: "fw-stamp" }, `+${n}`); poster(p).el.append(s); sound("stamp"); setTimeout(() => s.remove(), 1900); },
    /** A zero: out you go, through the swing doors. You are back on your poster a moment later. */
    out(p) {
      const x = poster(p), i = players.indexOf(p), a = at[i], z = 54 * a.size, el = chipEl(p, "fw-chip"), y0 = a.y - 8 * a.size;
      Object.assign(el.style, { width: `${z}px`, height: `${z}px`, left: `${-z / 2}px`, top: `${-z / 2}px` }); fly.replaceChildren(el); x.el.classList.add("gone"); sound("swipe");
      const steps = Array.from({ length: 21 }, (_, k) => { const u = k / 20; return { transform: `translate(${a.x + (DOOR.x - a.x) * u}px, ${y0 + (DOOR.y - y0) * u - 4 * u * (1 - u) * 150}px) rotate(${u * 900}deg) scale(${1 - .62 * u * u * (54 / z) - (z > 54 ? .3 * u : 0)})`, opacity: k === 20 ? 0 : 1 }; });
      el.animate(steps, { duration: 900, easing: "linear", fill: "both" });
      setTimeout(() => { if (!stage.isConnected) return; sound("slap"); doors.classList.remove("go"); void doors.offsetWidth; doors.classList.add("go");
        const dust = h("div", { class: "fw-dust" }, Array.from({ length: 9 }, (_, k) => h("i", { style: { "--dx": `${Math.round(Math.cos(k * .7) * 74)}px`, "--dy": `${-Math.round(Math.abs(Math.sin(k * .7)) * 46)}px` } }))); fly.replaceChildren(dust); }, 860);
      setTimeout(() => { fly.replaceChildren(); doors.classList.remove("go"); x.el.classList.remove("gone"); }, 2300);
    },
    clear() { act.replaceChildren(); stage.classList.remove("five"); },
    /** Five of a kind: the room lights up and it rains money. */
    party() {
      stage.classList.remove("five"); void stage.offsetWidth; stage.classList.add("five"); sound("jackpot");
      const rain = h("div", { class: "fw-rain" }, Array.from({ length: 54 }, (_, k) => h("i", { style: { left: `${(k * 137) % 1600}px`, "--w": `${(k * 53) % 900}ms`, "--t": `${1700 + (k * 71) % 900}ms`, "--r": `${(k % 2 ? 1 : -1) * (200 + (k * 67) % 400)}deg`, "--s": .7 + (k % 5) * .13 } }, "$")));
      stage.append(rain); setTimeout(() => rain.remove(), 3600);
    },
  };
}
