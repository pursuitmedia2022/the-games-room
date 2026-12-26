// Plays a game's intro film: a picture drawn live on a canvas in time with a song, over the whole screen.
// The film itself is a function draw(T) that paints the picture T seconds in, so it runs at whatever speed the TV manages
// and never loses the beat. A TV that is too slow to draw it gets the same film as a video instead.
import { h } from "./util.js";
import { AVATARS } from "../data/avatars.js";
import { playerChipCanvas } from "./chips.js";
import { filmSong, loadSong, musicStop } from "./music.js";
import { curtainsOpen } from "./curtain.js";
import { audioOut } from "./fx.js";
import { navBar } from "./remote.js";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const canPlay = () => !!document.createElement("video").canPlayType('video/mp4; codecs="avc1.4d401f"');

/** Play it. Resolves when it ends, is skipped, or the game is left.
 *  film = { label, song, length, video, load() -> true when its pictures are ready, make(ctx, players) -> draw, busy: a moment with a lot going on, stop(): when it is over, look: a class for the screen round the picture } */
export async function playFilm(film, players) {
  const canvas = h("canvas", { width: 1280, height: 720 });
  const skip = h("button", { type: "button", class: "btn film-skip" }, "Skip");
  const el = h("div", { class: `film ${film.look || ""}`, role: "dialog", "aria-label": film.label }, canvas, skip);
  let done = false, finish, t0 = Infinity, video = null;
  const over = new Promise((r) => (finish = () => { done = true; r(); }));
  const now = () => (performance.now() - t0) / 1000;
  const key = (e) => { if (["Enter", " ", "Escape"].includes(e.key)) { e.preventDefault(); e.stopPropagation(); finish(); } };
  window.addEventListener("keydown", key, true);
  window.addEventListener("gamesroom:leave", finish);
  skip.addEventListener("click", finish);
  const offBar = navBar([{ id: "skip", label: "Skip" }], finish);
  document.body.append(el);
  skip.focus({ preventScroll: true });
  let stopSong = () => {};
  musicStop(); // nothing plays under the film but its own song
  loadSong(film.song);

  const ok = await Promise.race([film.load(), wait(5000), over]);
  let draw = null;
  if (ok && !done) {
    try {
      draw = await film.make(canvas.getContext("2d"), players);
      if (slow(canvas, draw, film.busy) && canPlay()) draw = null;
      else draw(0);
    } catch (e) { console.warn("film", e); draw = null; }
  }
  await Promise.race([curtainsOpen(), over]);
  const showVideo = async (from) => {
    video = h("video", { src: film.video, playsinline: "", muted: "", preload: "auto" });
    video.muted = true; video.currentTime = from;
    video.onended = video.onerror = finish;
    canvas.replaceWith(video);
    await video.play().catch(finish);
  };
  if (!done && (draw || canPlay())) {
    if (!draw) await Promise.race([showVideo(0), over]);
    if (!done) { t0 = performance.now(); stopSong = joinIn(film.song, now); }
    if (draw) {
      let frames = 0;
      const step = () => {
        if (done || video) return;
        const T = now();
        if (T >= film.length) return finish();
        draw(T);
        // far too slow for this screen after all: carry on as a video from the same moment
        if (++frames === 24 && T > 2.4 && canPlay()) { showVideo(T); return; }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
    await Promise.race([over, wait((film.length + 1.5) * 1000)]);
  }
  done = true;
  window.removeEventListener("keydown", key, true);
  window.removeEventListener("gamesroom:leave", finish);
  offBar(); stopSong(); film.stop?.();
  el.classList.add("out");
  setTimeout(() => { video?.pause(); el.remove(); }, 450);
}

/** The film's song. A browser that has not had a click or key press yet holds all sound back: then the song joins in, at the right place, once it is allowed. */
function joinIn(song, now) {
  const a = audioOut()?.a; let stop = () => {}, gone = false;
  const go = () => { if (gone || a.state !== "running") return; a.removeEventListener("statechange", go); stop = filmSong(song, now); };
  if (!a || a.state === "running") stop = filmSong(song, now); else a.addEventListener("statechange", go);
  return () => { gone = true; a?.removeEventListener("statechange", go); stop(); };
}

/** Can this screen draw the busiest moments quickly enough? Reading a pixel back makes it finish each one. */
function slow(canvas, draw, busy) {
  const x = canvas.getContext("2d");
  draw(busy); x.getImageData(0, 0, 1, 1); // the first go also warms everything up, so it doesn't count
  const t = performance.now();
  for (let i = 0; i < 4; i++) { draw(busy + .05 + i / 30); x.getImageData(0, 0, 1, 1); }
  return (performance.now() - t) / 4 > 45;
}

/** Turn an svg into a picture a canvas can draw quickly. */
export async function svgPic(svg, w, hh) {
  const t = document.createElement("template"); t.innerHTML = svg;
  const s = t.content.firstElementChild, css = getComputedStyle(document.documentElement);
  s.setAttribute("xmlns", "http://www.w3.org/2000/svg"); s.setAttribute("width", w); s.setAttribute("height", hh);
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf8," + encodeURIComponent(s.outerHTML.replace(/var\((--[\w-]+)\)/g, (_, v) => css.getPropertyValue(v).trim() || "#fff"));
  await img.decode();
  const c = document.createElement("canvas"); c.width = w; c.height = hh;
  c.getContext("2d").drawImage(img, 0, 0, w, hh);
  return c;
}

const SEATS = ["--p1", "--p3", "--p7", "--p2", "--p4", "--p5", "--p8", "--p6"]; // the colours the stand-ins take first
const FACES = ["gauntlet", "shield", "chocs", "fin", "slipper", "hover", "tricorn", "flux"];
/** Eight stars: the players first, then stand-ins in the colours and characters nobody has taken.
 *  chip is 720 x 750 with the chip itself 500 wide, its middle at 360, 415; the rest is room for the hats. */
export async function castOf(players) {
  const real = players.slice(0, 8).map((p) => ({ color: p.color || "--p4", icon: p.icon, name: p.name || "You" }));
  const used = new Set(real.map((p) => p.color)), faces = new Set(real.map((p) => p.icon)), free = AVATARS.filter((a) => !faces.has(a.id));
  const spare = [...free.filter((a) => FACES.includes(a.id)), ...free.filter((a) => !FACES.includes(a.id))];
  for (const color of SEATS) if (real.length < 8 && !used.has(color)) { const a = spare.shift(); real.push({ color, icon: a.id, name: a.name || a.n }); }
  return Promise.all(real.map(async (p) => ({ chip: await playerChipCanvas(p.color, p.icon, 720, 750, [-22, -33, 144, 150]), color: p.color, icon: p.icon, name: p.name })));
}
