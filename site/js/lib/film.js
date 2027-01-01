// Plays a game's intro film: a picture drawn live on a canvas in time with a song, over the whole screen.
// The film itself is a function draw(T) that paints the picture T seconds in, so it runs at whatever speed the TV manages
// and never loses the beat. A TV, or anything else too slow to draw it, gets the same film as a video instead.
// A video needs a moment before it has a picture, and Android TVs fill that moment with a grey play button (Kevin 2026-12-26: "a horrible
// blank screen with a play button on it"). So a still from the film lies on top until the video is moving: intro.mp4 has intro-still.webp
// beside it, made by tools/films/stills.py. RUN THAT AFTER FILMING A NEW OR CHANGED FILM (tests/filmstart.mjs checks there is one for each).
import { h } from "./util.js";
import { AVATARS } from "../data/avatars.js";
import { playerChipCanvas } from "./chips.js";
import { filmSong, loadSong, musicStop } from "./music.js";
import { curtainsOpen, holdCurtain } from "./curtain.js";
import { audioOut } from "./fx.js";
import { navBar } from "./remote.js";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const canPlay = () => !!document.createElement("video").canPlayType('video/mp4; codecs="avc1.4d401f"');
let tooSlow = false; // this screen has failed the drawing test once, so later films don't try again
/** Straight to the video? Then none of the pictures the film is drawn with are fetched, which also saves a TV a lot of memory. */
const asVideo = (film) => (film.pre || tooSlow || document.documentElement.classList.contains("tv")) && canPlay();
const stillOf = (film) => film.video.replace(/\.mp4$/, "-still.webp");

/** Get a film ready while people are still in the lobby. */
export function warm(film) {
  if (film.pre && !canPlay()) return;
  if (asVideo(film)) new Image().src = stillOf(film); else film.load();
}

/** Play it. Resolves when it ends, is skipped, or the game is left.
 *  film = { label, song, length, video, load() -> true when its pictures are ready, make(ctx, players) -> draw, busy: a moment with a lot going on, stop(): when it is over, look: a class for the screen round the picture, wide: how many pixels across it is drawn (1280) }
 *  over(el, video) -> stop(): puts something on top of the video, such as the real winner.
 *  A film that was made as a video and can't be drawn here has pre: true instead of load, make and busy (skipped where videos don't play), */
export async function playFilm(film, players) {
  if (film.pre && !canPlay()) return;
  const straight = asVideo(film), canvas = straight ? null : h("canvas", { width: film.wide || 1280, height: (film.wide || 1280) * 9 / 16 });
  let cover = canvas; // what is on screen until the video moves
  let done = false, finish, t0 = Infinity, video = null, offTop = null;
  const over = new Promise((r) => (finish = () => { done = true; r(); }));
  window.addEventListener("gamesroom:leave", finish);
  if (straight) cover = h("img", { class: "film-still", alt: "", src: stillOf(film) });
  // Nothing opens on a film that isn't ready: a shut curtain keeps its logo up, and without a curtain the last screen stays where it is.
  let ready; const readied = new Promise((r) => (ready = r)), behind = holdCurtain(Promise.race([readied, over]));
  let open = false; // people can see it
  const skip = h("button", { type: "button", class: "btn film-skip" }, "Skip");
  const el = h("div", { class: `film ${film.look || ""}${behind ? "" : " getting"}`, role: "dialog", "aria-label": film.label }, cover, skip);
  const now = () => (performance.now() - t0) / 1000;
  const key = (e) => { if (["Enter", " ", "Escape"].includes(e.key)) { e.preventDefault(); e.stopPropagation(); if (open || e.key === "Escape") finish(); } }; // OK does nothing until there is something to skip
  window.addEventListener("keydown", key, true);
  skip.addEventListener("click", finish);
  const offBar = navBar([{ id: "skip", label: "Skip" }], finish);
  document.body.append(el);
  skip.focus({ preventScroll: true });
  let stopSong = () => {};
  musicStop(); // nothing plays under the film but its own song
  const song = loadSong(film.song);

  /** Put the video under the cover, where it starts to download. */
  const openVideo = () => {
    video = h("video", { src: film.video, poster: stillOf(film), playsinline: "", muted: "", preload: "auto" });
    video.muted = true; video.disableRemotePlayback = true;
    video.onended = video.onerror = finish;
    el.prepend(video);
    offTop = film.over?.(el, video);
  };
  let shown = false;
  const moving = async () => { for (const at = video.currentTime; !done && video.currentTime <= at;) await wait(40); };
  /** Out of sight: start the video, and stop it again as soon as it moves. After that it starts at once. */
  const prime = async () => {
    openVideo();
    await video.play().catch(finish);
    await moving();
    if (done || shown) return;
    video.pause();
    for (let i = 0; i < 50 && !done && !shown && video.readyState < 4; i++) await wait(40); // and has enough in hand to keep going
  };
  /** Play it, and take the cover off once the picture is moving. */
  const showVideo = async (from) => {
    shown = true;
    if (!video) openVideo();
    if (from) video.currentTime = from;
    const slowStart = setTimeout(finish, 15000); // nothing is coming: on with the game
    await video.play().catch(finish);
    await moving();
    clearTimeout(slowStart);
    if (done) return;
    cover.classList.add("gone"); setTimeout(() => cover.remove(), 300);
  };

  let draw = null;
  if (straight) await Promise.race([Promise.all([prime(), song, cover.decode().catch(() => {})]), wait(behind ? 15000 : 6000), over]);
  else if (await Promise.race([film.load(), wait(5000), over]) && !done) {
    try {
      draw = await film.make(canvas.getContext("2d"), players);
      if (slow(canvas, draw, film.busy) && canPlay()) { draw = null; tooSlow = true; }
      else draw(0);
    } catch (e) { console.warn("film", e); draw = null; }
  }
  ready(); el.classList.remove("getting");
  await Promise.race([curtainsOpen(), over]);
  open = true;
  if (!done && (draw || canPlay())) {
    if (!draw) await Promise.race([showVideo(0), over]);
    if (!done) { t0 = performance.now() - (video?.currentTime || 0) * 1000; stopSong = joinIn(film.song, now); }
    if (draw) {
      let frames = 0;
      const step = () => {
        if (done || video) return;
        const T = now();
        if (T >= film.length) return finish();
        draw(T);
        // far too slow for this screen after all: carry on as a video from the same moment
        if (++frames === 24 && T > 2.4 && canPlay()) { tooSlow = true; showVideo(T); return; }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    } else if (!done) {
      // the internet was too slow and the video stopped to wait: the song goes back to where the picture is
      video.onplaying = () => { if (done || now() - video.currentTime < .5) return; t0 = performance.now() - video.currentTime * 1000; stopSong(); stopSong = joinIn(film.song, now); };
    }
    await Promise.race([over, wait((film.length + (draw ? 1.5 : 20)) * 1000)]);
  }
  done = true;
  window.removeEventListener("keydown", key, true);
  window.removeEventListener("gamesroom:leave", finish);
  offBar(); stopSong(); film.stop?.();
  el.classList.add("out");
  video?.pause();
  setTimeout(() => { el.remove(); offTop?.(); if (video) { video.onended = video.onerror = video.onplaying = null; video.removeAttribute("src"); video.load(); } }, 450); // without its address it gives its memory back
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
const FACES = ["gauntlet", "shield", "chocs", "fin", "slipper", "hover", "tricorn", "nacho"];
/** Eight stars: the players first, then stand-ins in the colours and characters nobody has taken.
 *  chip is 720 x 750 with the chip itself 500 wide, its middle at 360, 415; the rest is room for the hats.
 *  moods: the other faces a film needs, "shock", "flat" or "sly": each star then has a second chip under that name. moods(i) can ask for different ones for each star. */
export async function castOf(players, moods = []) {
  const real = players.slice(0, 8).map((p) => ({ color: p.color || "--p4", icon: p.icon, name: p.name || "You" }));
  const used = new Set(real.map((p) => p.color)), faces = new Set(real.map((p) => p.icon)), free = AVATARS.filter((a) => !faces.has(a.id));
  const spare = [...free.filter((a) => FACES.includes(a.id)), ...free.filter((a) => !FACES.includes(a.id))];
  for (const color of SEATS) if (real.length < 8 && !used.has(color)) { const a = spare.shift(); real.push({ color, icon: a.id, name: a.name || a.n }); }
  const draw = (p, mood) => playerChipCanvas(p.color, p.icon, 720, 750, [-22, -33, 144, 150], mood);
  return Promise.all(real.map(async (p, i) => { const list = typeof moods === "function" ? moods(i) : moods, [chip, ...faces] = await Promise.all([draw(p), ...list.map((m) => draw(p, m))]);
    return { chip, color: p.color, icon: p.icon, name: p.name, ...Object.fromEntries(list.map((m, k) => [m, faces[k]])) }; }));
}
