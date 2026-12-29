// Films Snakes Alive!'s intro, or the winner's film (add win at the end), with the site's own code. node film.mjs <site url> <out dir> [t,t,...|all] [part/parts] [win]   all = every frame at 30 a second
// Then: ffmpeg -framerate 30 -i <out>/%04d.jpg -c:v libx264 -an -crf 28 -pix_fmt yuv420p -movflags +faststart site/brand/double-bill/film/intro.mp4    (add win: the winner's film, places only, into temple.mp4: the game draws the real winner over it)
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"), [url, dir, times = "all", part = "0/1", which] = process.argv.slice(2), FPS = 30; fs.mkdirSync(dir, { recursive: true });
const [a, n] = part.split("/").map(Number), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on("pageerror", (e) => console.log("ERR", e.message)); await p.goto(url + "/?nowelcome#/double-bill"); await p.waitForSelector(".lobby-start");
const len = await p.evaluate(async (won) => {
  const c = document.createElement("canvas"); c.width = won ? 1920 : 1280; c.height = c.width * 9 / 16; const g = c.getContext("2d", { willReadFrequently: true }); let draw, len;
  if (won) { const W = await import("/js/lib/junglewin.js"); draw = await W.bare(g); len = W.templeFilm({}).length; }
  else { const D = await import("/js/lib/junglefilm.js"), { castOf } = await import("/js/lib/film.js"); if (!await D.LOG_FILM.load()) throw new Error("pictures missing"); draw = D.intro(g, await castOf([], ["shock", "sly", "flat"])); len = D.LOG_FILM.length; }
  window.grab = (t) => { draw(t); return c.toDataURL("image/jpeg", .94); }; return len;
}, which === "win");
const jobs = (times !== "all" ? times.split(",").map((t) => [+t, `t${(+t).toFixed(2).padStart(5, "0")}`]) : Array.from({ length: Math.round(len * FPS) }, (_, i) => [i / FPS, String(i).padStart(4, "0")])).filter((_, i) => i % n === a);
for (const [t, name] of jobs) fs.writeFileSync(`${dir}/${name}.jpg`, Buffer.from((await p.evaluate((t) => window.grab(t), t)).slice(23), "base64"));
console.log(jobs.length, "frames"); await b.close();
