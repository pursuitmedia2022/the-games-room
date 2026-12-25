// Final Reel's film set (Kevin 2026-12-25: same game, but "more fun and dynamic"): the board as a 3D picture with the players'
// chips standing on it, the subject models rising out of the middle, a die that really tumbles across the table, and film
// sets behind it all that change as the game goes on. The TV (games/final-reel.js) and the phones (phone/reel.js) both use it.
// The pictures come from tools/final-reel/stage/ and all share one 1600 x 900 view; the board fills CX, CY, CW, CH of it.
import { CATS } from "../data/reel.js";
import { SPACES, NSP, STEP } from "./reelboard.js";

const DIR = "/brand/final-reel/", CX = 574, CY = 100, CW = 996, CH = 800, FPS = 60, LAST = 73, CELL = 240, ACROSS = 9;
// Where a point on the table top (in board units, 5 = the rim) lands in the picture.
const spot = (r, a) => { const t = a * Math.PI / 180, X = r * Math.sin(t), Y = r * Math.cos(t), w = 1 + .02603 * Y; return [(97.85236 * X + 27.9086 * Y + 1072) / w, (441.03074 - 54.32512 * Y) / w, w]; };
const px = ([x, y]) => `${(x - CX).toFixed(1)} ${(y - CY).toFixed(1)}`;
const pc = (v, of) => (v / of * 100).toFixed(3) + "%";
const HOLES = CATS.map((c, k) => spot(2.3, k * 60 + 30));

function spaces() {
  let s = "";
  for (let i = 0; i < NSP; i++) {
    const big = SPACES[i].t === "piece", R = big ? 4.98 : 4.84, r = big ? 3.66 : 3.86, a = i * STEP, w = STEP / 2 - .35, out = [], back = [];
    for (let k = -2; k <= 2; k++) { out.push(px(spot(R, a + w * k / 2))); back.unshift(px(spot(r, a + w * k / 2))); }
    s += `<path id="fr-sp-${i}" class="sp" data-a="go-sp" data-i="${i}" d="M${[...out, ...back].join("L")}Z"/>`;
  }
  return s;
}
/** The whole board. toks = the html inside each player's chip. */
export const stageHtml = (toks, die = 5) => `<div class="fr-bsq rs"><div class="rs-shadow"></div><img class="rs-board" src="${DIR}board.webp" alt="" draggable="false">` +
  `<svg class="fr-bsvg" viewBox="0 0 ${CW} ${CH}" aria-hidden="true">${spaces()}</svg>` +
  CATS.map((c, k) => { const [x, y] = HOLES[k]; return `<div class="rs-set" data-c="${c.id}" style="--c:${c.color};left:${pc(x - CX, CW)};top:${pc(y - CY + 17, CH)};z-index:${Math.round(y)}"><i></i><img src="${DIR}set-${c.id}.webp" alt="" draggable="false"></div>`; }).join("") +
  `<div class="rs-dsh"></div><div class="fr-dicebox"><canvas class="fr-die" width="${CELL}" height="${CELL}" data-v="${die}"></canvas></div>` +
  `<div class="fr-btoks" id="fr-btoks">${toks.map((t, i) => `<div class="fr-btok" id="fr-bt-${i}"><div class="rs-chip">${t}</div></div>`).join("")}</div></div>`;

/* ---------- the die: 74 pictures for each way it can land, all on the same path ---------- */
let path = null; const sheets = {};
const ready = () => (path ||= fetch(DIR + "die.json").then((r) => r.json()));
const sheet = (v) => (sheets[v] ||= fetch(`${DIR}die${v}.webp`).then((r) => r.blob()).catch(() => { sheets[v] = null; }));
/** Fetch everything the board needs, so nothing pops in later. */
export function loadStage() {
  document.fonts?.load('40px Marcellus').catch(() => {}); // for the big gold words
  ready().catch(() => { path = null; }); for (let v = 1; v <= 6; v++) sheet(v);
  for (const n of ["board", "felt", ...CATS.map((c) => "set-" + c.id), ...SETS.map((s) => "film/" + s)]) new Image().src = `${DIR}${n}.webp`;
}
const cut = (cv, im, f) => { const x = cv.getContext("2d"); x.clearRect(0, 0, CELL, CELL); x.drawImage(im, f % ACROSS * CELL, Math.floor(f / ACROSS) * CELL, CELL, CELL, 0, 0, CELL, CELL); };

/** Take charge of a board on the page: root holds the html from stageHtml(). */
export function stageBoard(root) {
  const sq = root.querySelector(".fr-bsq"), box = sq.querySelector(".fr-dicebox"), cv = sq.querySelector(".fr-die"), dsh = sq.querySelector(".rs-dsh");
  let run = 0; const at = [];
  const rest = async (v, then) => {
    const me = ++run; cv.dataset.v = v; cv.style.transform = ""; dsh.style.cssText = "";
    try { const [bm] = await Promise.all([sheet(v).then((b) => createImageBitmap(b, LAST % ACROSS * CELL, Math.floor(LAST / ACROSS) * CELL, CELL, CELL))]); if (me === run) { cv.getContext("2d").clearRect(0, 0, CELL, CELL); cv.getContext("2d").drawImage(bm, 0, 0); } bm.close?.(); } catch { /* the number is on the buttons too */ }
    then?.();
  };
  return {
    sq, box,
    /** Show a face without rolling. */
    face(v) { if (+cv.dataset.v !== v || !cv.dataset.on) { cv.dataset.on = 1; rest(v); } },
    /** Throw it: it comes in from the left, bounces and settles on v about 1.2 seconds later. */
    async throw(v) {
      const me = ++run; cv.dataset.v = v; cv.dataset.on = 1;
      let im, P; try { [im, P] = await Promise.all([sheet(v).then((b) => createImageBitmap(b)), ready()]); } catch { return rest(v); }
      if (me !== run) return im.close?.();
      const k = sq.clientWidth / CW, [ex, ey] = P[LAST], [, , sx, sy] = P[LAST], t0 = performance.now(); let was = -1;
      const step = () => {
        const f = Math.min(LAST, Math.floor((performance.now() - t0) / 1000 * FPS));
        if (me !== run || !cv.isConnected) return im.close?.();
        if (f !== was) {
          const [x, y, gx, gy, z] = P[f]; was = f; cut(cv, im, f);
          cv.style.transform = `translate(${(x - ex) * k}px, ${(y - ey) * k}px)`;
          dsh.style.transform = `translate(${(gx - sx) * k}px, ${(gy - sy) * k}px)`; dsh.style.opacity = Math.max(0, 1 - z / 5);
        }
        if (f < LAST) requestAnimationFrame(step); else { cv.style.transform = dsh.style.transform = ""; im.close?.(); }
      };
      step();
    },
    /** Stand the chips on their spaces, side by side when they share one. list = [{ el, pos }]; hop: the chip that moved jumps there. */
    place(list, turn, hop = false) {
      const on = {}; list.forEach((p, i) => (on[p.pos] ||= []).push(i));
      list.forEach((p, i) => {
        if (!p.el) return;
        const g = on[p.pos], n = g.length, [x0, y0, w] = spot(4.35, p.pos * STEP), me = i === turn;
        // sharing: a ring round the space, whoever's turn it is at the front
        const order = g.includes(turn) ? [turn, ...g.filter((j) => j !== turn)] : g, a = order.indexOf(i) / n * Math.PI * 2, far = n > 1 ? 20 + n * 3 : 0;
        const x = x0 + Math.sin(a) * far, y = y0 + Math.cos(a) * far * .6, d = (me ? 80 : n > 3 ? 54 : 62) / w * (28.5 / 28.16), Y = y - d * .42;
        p.el.className = "fr-btok" + (me ? " me" : "");
        p.el.style.cssText = `left:${pc(x - CX, CW)};top:${pc(Y - CY, CH)};--d:${(d / CW * 100).toFixed(3)};z-index:${Math.round(y)}`;
        const was = at[i]; at[i] = [x, Y, p.pos];
        if (hop && was && was[2] !== p.pos) {
          const k = sq.clientWidth / CW, dx = (was[0] - x) * k, dy = (was[1] - Y) * k, inn = p.el.firstElementChild;
          p.el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 225, easing: "linear" });
          inn.animate(Array.from({ length: 9 }, (_, j) => { const f = j / 8, up = 4 * f * (1 - f); return { transform: `translateY(${-up * 62}%) scale(${1 - .07 * up + .06 * (f === 0 || f === 1)}, ${1 + .07 * up - .08 * (f === 0 || f === 1)})` }; }), { duration: 225, easing: "linear" });
        }
      });
    },
    /** Fill the middle with the pieces won. won(id) says which; pop = one that has just been won, which rises into the light. */
    fill(won, pop) {
      sq.querySelectorAll(".rs-set").forEach((s) => { const id = s.dataset.c; s.classList.toggle("won", !!won(id)); s.classList.toggle("pop", id === pop); });
    },
    light(...is) { sq.querySelectorAll(".sp.hl").forEach((s) => s.classList.remove("hl")); is.forEach((i) => sq.querySelector(`.sp[data-i="${i}"]`)?.classList.add("hl")); },
    /** Bring the camera in on a space, or back out with no space. */
    look(pos) {
      if (pos == null) { sq.style.transform = ""; return; }
      const [x, y] = spot(4.35, pos * STEP), z = 1.42;
      sq.style.transform = `translate(${pc((CX + CW * .5 - x) * z * .8, CW)}, ${pc((CY + CH * .46 - y) * z * .8, CH)}) scale(${z})`;
    },
  };
}

/* ---------- the film sets behind the game ---------- */
const SETS = ["studio", "street", "rome", "temple", "sky", "palace"];
/** A layer of film sets that fade from one to the next, under a sheet of burgundy felt. next() changes the set. */
export function backdrop() {
  const el = document.createElement("div"); el.className = "rs-back"; el.setAttribute("aria-hidden", "true");
  const pics = SETS.map((n, i) => { const im = new Image(); im.alt = ""; im.decoding = "async"; im.className = i % 2 ? "b" : "a"; im.dataset.src = `${DIR}film/${n}.webp`; el.append(im); return im; });
  const felt = document.createElement("i"); el.append(felt);
  let n = Math.floor(Math.random() * SETS.length);
  const show = () => { for (const k of [n, (n + 1) % pics.length]) if (!pics[k].src) pics[k].src = pics[k].dataset.src; pics.forEach((p, i) => p.classList.toggle("on", i === n)); };
  show();
  return { el, next() { n = (n + 1) % pics.length; show(); } };
}
