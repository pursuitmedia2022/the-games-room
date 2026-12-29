// Chess, Night Bar: the winner's poster, a full screen of its own between the board and the scores (Kevin 2026-12-30 on the four paintings: "these are genuinely
// beautiful... can i use them all?", "i love the white writing with the red under it"). A different one after every game: the king that towers over the
// little one, the crown in the glass, the queen that pours herself, the squares that tumble up into a king's cross. Red as painted when red has won, red and
// teal change places when teal has. Pictures and PIECES: tools/chess/bar/posters.py. Sizes are the painting's own (474 x 1308). Test: tests/chess.mjs.
import { h } from "./util.js";

const SRC = "/brand/chess/bar/w/", OUT = "cubic-bezier(.16,1,.3,1)", IN = "cubic-bezier(.5,0,.9,.5)";
// one square each: where it belongs (left, top, width, height) and where it is on the sheet
const PIECES = [[119,0,355,385,0,0],[36,199,226,369,358,0],[154,682,108,238,587,0],[196,560,113,198,0,388],[87,516,118,179,116,388],[335,371,139,175,237,388],[333,521,125,153,379,388],[181,226,85,112,507,388],[325,649,91,100,595,388],[244,751,81,85,0,589],[117,823,67,75,84,589],[103,753,63,73,154,589],[81,688,64,69,220,589],[261,833,67,68,287,589],[136,891,58,63,357,589],[56,827,56,60,418,589],[46,767,53,58,477,589],[83,880,51,58,533,589],[331,829,52,54,587,589],[99,933,48,52,642,589],[166,943,48,51,0,677],[36,895,41,46,51,677],[57,944,40,43,95,677],[241,917,37,38,138,677],[65,985,35,38,178,677],[101,992,32,36,216,677],[5,936,30,32,251,677],[10,870,29,31,284,677],[5,970,28,31,316,677],[32,977,30,31,347,677],[33,1008,30,30,380,677],[49,1031,28,30,413,677],[81,1035,29,30,444,677],[8,1002,27,29,476,677],[428,546,21,28,506,677],[0,906,26,28,530,677],[137,964,24,25,559,677],[0,1033,21,23,586,677],[152,998,21,22,610,677],[36,947,22,20,634,677]] ;
export const POSTERS = ["king", "rings", "queen", "squares"];
const LINE = { king: "Long live the king", rings: "Cheers to the winner", queen: "Poured by the queen", squares: "Checkmate" };
const NEEDS = { king: ["king-?", "fallen-?"], rings: ["rings-?", "crown-?", "beam"], queen: ["queen-?", "wine-?", "cup-?"], squares: ["squares-?"] };
// Where the painting stands: [left, top, scale] on the wide stage (1600 x 900) and on the upright one (500 wide, H high), and the middle and the room of the words
const WIDE = { king: [0, 0, .9, 1010, 1020], rings: [70, 0, 1.12, 1150, 760], queen: [0, -34, .88, 1000, 980], squares: [1186, -6, .875, 610, 1000] };

/** The poster that comes next: another one every game. */
export function nextPoster() { let n = 0; try { n = (+localStorage.getItem("chess-poster") || 0) % 4; localStorage.setItem("chess-poster", (n + 1) % 4); } catch {} return POSTERS[n]; }
const files = (id, side) => NEEDS[id].map((n) => SRC + n.replace("?", side) + ".webp");
/** Fetches a poster's pictures ahead of time. */
export const fetchPoster = (id, side) => Promise.all(files(id, side).map((src) => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); }));

/** Builds a poster. side = "w" (red) or "b" (teal). Returns { el, act (where the button goes), run() (starts it, answers with the animations), fit() }. */
export function buildPoster(id, side, name, line = LINE[id]) {
  const todo = [], mv = (el, frames, o) => { todo.push([el, frames, { fill: "both", ...o }]); return el; };
  const pic = (n, x, y, w) => h("img", { src: SRC + n.replace("?", side) + ".webp", alt: "", draggable: "false", style: { left: x + "px", top: y + "px", width: w + "px" } });
  const art = h("div", { class: "wp-art" }), low = h("div", { class: "wp-art" }); let t = 0; // t = when the name comes
  if (id === "king") {
    art.append(mv(pic("king-?", 0, 0, 474), [{ transform: "translateY(1040px)" }, { transform: "none" }], { duration: 1900, easing: OUT }));
    // the little one stands there for a moment, and then it doesn't
    low.append(mv(h("span", { class: "wp-fall" }, pic("fallen-?", 0, 0, 274)), [{ transform: "rotate(90deg)", opacity: 0 }, { transform: "rotate(90deg)", opacity: 1, offset: .12 }, { transform: "rotate(94deg)", offset: .5 }, { transform: "rotate(84deg)", offset: .6, easing: IN }, { transform: "rotate(0deg)", offset: .8, easing: "ease-out" }, { transform: "rotate(9deg)", offset: .88, easing: "ease-in" }, { transform: "none" }], { duration: 2500, delay: 300 })); t = 1500;
  } else if (id === "rings") {
    art.append(mv(pic("rings-?", -60, -60, 760), [{ transform: "scale(.2) rotate(-160deg)", opacity: 0 }, { opacity: 1, offset: .3 }, { transform: "none" }], { duration: 1500, easing: OUT }),
      mv(h("span", { class: "wp-beam" }, pic("beam", 0, 0, 403)), [{ transform: "rotate(-96deg)", opacity: 0 }, { opacity: 1, offset: .25 }, { transform: "rotate(9deg)", offset: .8 }, { transform: "none" }], { duration: 1900, delay: 900, easing: "ease-in-out" }));
    const crown = h("span", { class: "wp-crown" }, h("i", { class: "wp-bob" }, pic("crown-?", 0, 0, 160))); art.append(mv(crown, [{ transform: "translateY(-150px) scale(2.1)", opacity: 0 }, { opacity: 1, offset: .4 }, { transform: "scale(.86)", offset: .75 }, { transform: "none" }], { duration: 800, delay: 900, easing: IN })); t = 1700;
  } else if (id === "queen") {
    art.append(mv(pic("cup-?", 155, 630, 319), [{ opacity: 0, transform: "translateY(40px)" }, { opacity: 1, transform: "none" }], { duration: 900, delay: 200, easing: OUT }),
      mv(pic("queen-?", 0, 0, 474), [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 58% 0)", offset: .62 }, { clipPath: "inset(0 0 45% 0)" }], { duration: 2100, delay: 300, easing: "linear" }),
      mv(pic("wine-?", 170, 700, 304), [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 80% 0)" }], { duration: 160, delay: 2380 }), mv(pic("wine-?", 170, 700, 304), [{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 1500, delay: 2480, easing: "ease-out" })); t = 2300;
  } else {
    const order = PIECES.map((p, i) => [p, i]).sort((a, b) => (b[0][1] + b[0][3]) - (a[0][1] + a[0][3])); // from the bottom up
    order.forEach(([[x, y, w, hh, sx, sy]], k) => { const far = .35 + (1 - y / 1060) * .9, el = h("i", { class: "wp-sq", style: { left: x + "px", top: y + "px", width: w + "px", height: hh + "px", background: `url(${SRC}squares-${side}.webp) -${sx}px -${sy}px` } });
      art.append(mv(el, [{ transform: `translate(${-620 * far}px, ${1060 - y + 260 * far}px) rotate(${(k % 2 ? 1 : -1) * (160 + k * 37 % 200)}deg) scale(.25)`, opacity: 0 }, { opacity: 1, offset: .25 }, { transform: "none", opacity: 1 }], { duration: 1500, delay: 60 + k * 34, easing: OUT })); }); t = 1700;
  }
  const who = h("b", {}, name), say = h("span", {}, line), act = h("div", { class: "fe-act wp-act" }); act.dataset.own = "1";
  mv(who, [{ opacity: 0, transform: "translateY(46px)" }, { opacity: 1, transform: "none" }], { duration: 1000, delay: t, easing: OUT }); mv(say, [{ opacity: 0, letterSpacing: ".6em" }, { opacity: 1, letterSpacing: ".22em" }], { duration: 1100, delay: t + 350, easing: OUT }); mv(act, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: t + 1000 });
  const words = h("div", { class: "wp-words" }, who, say, act), stage = h("div", { class: "wp-stage" }, art, low, words), el = h("div", { class: "wp " + id, role: "img", "aria-label": `${name}. ${line}` }, stage);
  const put = (e, x, y, z) => { e.style.transform = `translate(${x}px, ${y}px) scale(${z})`; };
  const fit = () => {
    const W = innerWidth, H = innerHeight, tall = W < H, z = tall ? Math.min(W / 500, H / 860) : Math.min(W / 1600, H / 900), w = W / z, hh = H / z; // the stage is as big as the screen, whatever its shape: a painting that is cut off at a side stands at that side
    stage.style.width = w + "px"; stage.style.height = hh + "px"; stage.style.transform = `scale(${z})`; el.classList.toggle("tall", tall);
    const long = Math.max(1, name.length); let mid, room;
    if (tall) { const s = Math.min(1.05, (hh - 250) / 1110), x = (w - 474 * s) / 2, side0 = { king: 0, queen: 0, squares: w - 474 * s, rings: w / 2 - 320 * s * .9 }[id]; mid = w / 2; room = w - 50;
      put(art, side0, id === "rings" ? hh * .4 - 320 * s : 0, id === "rings" ? s * .9 : s); put(low, id === "king" ? 470 * s - 274 * s + 20 : x, 1000 * s, s); }
    else { const [ax, ay, s, m, r] = WIDE[id], up = hh / 900; mid = id === "squares" ? m * w / 1600 : w - (1600 - m) * w / 1600; room = r;
      put(art, id === "squares" ? w - 474 * s * up : id === "rings" ? ax : ax, id === "rings" ? hh / 2 - 345 * s : ay, id === "rings" ? s : s * up); put(low, 452 * up, hh - 215, 1.5); }
    who.style.fontSize = Math.min(tall ? 74 : 168, room / long * 1.9) * .8 + "px"; // Kevin 2026-12-30: the names "about 20% smaller", the red line as it was
    words.style.left = mid + "px"; words.style.width = room + "px";
  };
  return { el, act, fit, run: () => todo.map(([e, f, o]) => e.animate(f, o)) };
}

/** Puts the poster on the screen. Returns { el, act, gone() }: gone fades it off whatever is behind it by then. */
export async function winnerPoster(side, name, line) {
  const id = nextPoster(); await Promise.race([fetchPoster(id, side), new Promise((r) => setTimeout(r, 3000))]);
  const p = buildPoster(id, side, name, line && id === "squares" ? line : undefined); document.body.append(p.el); p.fit(); p.el.animate([{ opacity: 0 }, { opacity: 1 }], 500); p.run(); addEventListener("resize", p.fit);
  p.el.addEventListener("click", (e) => { if (!e.target.closest("button")) p.act.querySelector("button")?.click(); });
  const off = () => { removeEventListener("resize", p.fit); removeEventListener("gamesroom:leave", off); p.el.remove(); }; addEventListener("gamesroom:leave", off);
  return { el: p.el, act: p.act, gone() { p.el.style.pointerEvents = "none"; p.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, fill: "forwards" }).onfinish = off; } };
}
