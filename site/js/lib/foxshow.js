// The fox who hosts Don't Count Your Chickens (Kevin 2026-12-28: "more like a game show host... barn artwork of him with the comment next to him
// to break the game up"). Each moment fills the screen: a painted scene, the fox, and what he says beside him, a word at a time as he says it.
// His lines and their timing: data/foxlines.js (made by tools/sounds/chickens.py). The pictures: tools/chickens/pack.py. The look: css/chickens.css.
import { h, countdown, clock } from "./util.js";
import { play } from "./fx.js";
import { musicDuck } from "./music.js";
import { FOX_LINES } from "../data/foxlines.js";

const DIR = "/brand/chickens/", LEAD = .55; // he bounces in before he speaks
// Where the fox stands in each painting (x = his middle, b = his feet, w = how wide), where his words go, and which side he comes from. In 1600 x 900 units.
const SCENES = {
  stage: { fox: "host", x: 397, b: 556, w: 350, tx: 1160, ty: 390, from: "0, 420px", size: 54 },
  office: { fox: "phone", x: 1262, b: 606, w: 320, tx: 560, ty: 370, from: "420px, 0" },
  storm: { fox: "cry", x: 262, b: 452, w: 320, tx: 1010, ty: 370, from: "0, -620px", shake: true },
  stink: { fox: "peg", x: 1400, b: 470, w: 330, tx: 720, ty: 350, from: "460px, 0" },
  tractor: { fox: "smug", x: 650, b: 392, w: 250, tx: 1160, ty: 270, from: "-900px, 0", drive: true, size: 54 },
  perch: { fox: "hen", x: 1030, b: 612, w: 330, tx: 424, ty: 190, from: "0, 380px", size: 52 },
};
const pics = {};
const pic = (name) => (pics[name] ||= Object.assign(new Image(), { src: `${DIR}${name}.webp` }));
const ready = (name) => { const p = pic(name); return p.decode ? p.decode().catch(() => {}) : Promise.resolve(); };
/** Fetch the scenes of these lines ahead of time, so the screen never waits for a painting. */
export const warmFox = (...ids) => ids.forEach((id) => { const s = FOX_LINES[id]?.scene || id; pic("s-" + s); pic("fox-" + SCENES[s].fox); });
export const foxPic = (mood) => `${DIR}fox-${mood}.webp`;

/**
 * One moment. what = the id of a spoken line, or { scene, fox, rows } for words he doesn't say out loud (names and prices are different every time).
 * Goes on when he has finished, or when somebody presses OK or clicks. root = the game's body; life = its lifecycle.
 */
export async function foxSays(root, life, what, { hold = .7 } = {}) {
  const said = typeof what === "string" ? { id: what, ...FOX_LINES[what] } : what, S = SCENES[said.scene], mood = said.fox || S.fox, W0 = 1600, H0 = 900;
  await Promise.race([Promise.all([ready("s-" + said.scene), ready("fox-" + mood)]), new Promise((r) => setTimeout(r, 2500))]);
  if (!life.alive) return;
  let n = 0, total = 0;
  const lines = said.rows.map((r, j) => h("div", { class: r[0] === "*" ? "big" : "" }, r.replace("*", "").split(" ").map((w) => {
    const at = said.at ? said.at[n] : .1 + j * .35 + n * .09; n++; total = Math.max(total, at);
    return h("span", { style: { animationDelay: `${(LEAD + at - .05).toFixed(2)}s` } }, w + " ");
  })));
  const face = h("img", { src: foxPic(mood), alt: "", draggable: "false" });
  const fox = h("div", { class: "fx-fox" + (S.shake ? " sob" : S.drive ? " drive" : ""), style: { "--from": S.from, width: S.w + "px" } }, face);
  const scene = h("div", { class: "fx-scene" + (S.drive ? " drive" : ""), style: { backgroundImage: `url(${DIR}s-${said.scene}.webp)` } }, fox);
  const words = h("div", { class: "fx-words", style: { fontSize: (S.size || 60) + "px" } }, lines);
  const el = h("div", { class: "fx-show", role: "status" }, scene, h("div", { class: "fx-layer" }, words));
  // The painting covers the screen as well as it can without losing the fox off the side; the words stay inside the screen on every shape.
  const place = () => {
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, W = innerWidth - x0, H = innerHeight, k = Math.min(W / W0, H / H0), K = Math.min(Math.max(W / W0, H / H0), k * 1.22);
    const spare = Math.max(0, W0 * K - W) / 2, foxAt = W / 2 + (S.x - W0 / 2) * K, half = S.w * K * .56, dx = Math.max(-spare, Math.min(spare, foxAt + half > W ? W - foxAt - half : foxAt - half < 0 ? half - foxAt : 0));
    scene.style.transform = `translate(${x0 + W / 2 - W0 / 2 * K + dx}px, ${H / 2 - H0 / 2 * K}px) scale(${K})`;
    scene.style.setProperty("--edge", K * H0 < H - 1 ? "0 90px" : "0 0"); scene.classList.toggle("bars", K * H0 < H - 1); scene.classList.toggle("sides", K * W0 < W - 1);
    words.parentNode.style.transform = `translate(${x0 + W / 2 - W0 / 2 * k}px, ${H / 2 - H0 / 2 * k}px) scale(${k})`;
  };
  Object.assign(fox.style, { left: `${S.x - S.w / 2}px`, bottom: `${H0 - S.b}px` });
  Object.assign(words.style, { left: `${S.tx}px`, top: `${S.ty}px` });
  root.append(el); place();
  const wide = words.offsetWidth, room = 2 * Math.min(S.tx, W0 - S.tx) - 90; if (wide > room) words.style.fontSize = `${Math.floor((S.size || 60) * room / wide)}px`; // long names window.addEventListener("resize", place); musicDuck(true);
  const hush = said.id ? play(`fox-${said.id}`, { delay: LEAD }) : () => {};
  const len = (LEAD + (said.len || total + 1.7) + hold) * 1000;
  await new Promise((done) => {
    let over = false; const t = life.track(countdown(len, (left) => { // his face stretches with how loud he is
      if (!said.loud) return; const v = +said.loud[Math.floor(((len - left) / 1000 - LEAD) * 20)] || 0; face.style.transform = `scale(${1 - .004 * v}, ${1 + .008 * v})`;
    }, () => end()));
    const key = (e) => { if ((e.key === "Enter" || e.key === " ") && !clock.paused) { e.preventDefault(); e.stopPropagation(); end(); } };
    function end() { if (over) return; over = true; t.stop(); window.removeEventListener("keydown", key, true); window.removeEventListener("gamesroom:leave", end); done(); }
    window.addEventListener("gamesroom:leave", end);
    setTimeout(() => { if (over) return; window.addEventListener("keydown", key, true); el.addEventListener("click", end); }, 700);
  });
  hush(); musicDuck(false); window.removeEventListener("resize", place);
  el.classList.add("out"); setTimeout(() => el.remove(), 320);
}
