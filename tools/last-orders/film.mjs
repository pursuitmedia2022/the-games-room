// Films Last Orders' two films with the site's own code. node film.mjs <site url> <out dir> intro|win|win<n winners> [t,t,...|all] [part/parts] [width] [the winner's name, only for a copy to show]   all = every frame at 30 a second
// Then: ffmpeg -framerate 30 -i <out>/%04d.jpg -c:v libx264 -an -crf 28 -pix_fmt yuv420p -movflags +faststart site/brand/last-orders/film/intro.mp4 (or win.mp4)
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"), [url, dir, which = "intro", times = "all", part = "0/1", width = "1280", name = ""] = process.argv.slice(2), FPS = 30; fs.mkdirSync(dir, { recursive: true });
const [a, n] = part.split("/").map(Number), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on("pageerror", (e) => console.log("ERR", e.message)); await p.addInitScript(() => localStorage.setItem("gamesroom:adult", "1")); await p.goto(url + "/?nobrief&nowelcome#/last-orders"); await p.waitForSelector(".lobby-start");
const len = await p.evaluate(async ([w, which, name]) => {
  const F = await import("/js/lib/lofilm.js"), { castOf } = await import("/js/lib/film.js"), film = which === "intro" ? F.PUB_FILM : F.winFilm([]); if (!await film.load()) throw new Error("pictures missing");
  const c = document.createElement("canvas"); c.width = w; c.height = w * 9 / 16; const g = c.getContext("2d", { willReadFrequently: true }), draw = which === "intro" ? await film.make(g, []) : F.win(g, await castOf([], F.FACES), +which.slice(3) || 1, name);
  window.grab = (t) => { draw(t); return c.toDataURL("image/jpeg", .92); }; return film.length;
}, [+width, which, name]);
const jobs = (times !== "all" ? times.split(",").map((t) => [+t, `t${(+t).toFixed(2).padStart(5, "0")}`]) : Array.from({ length: Math.round(len * FPS) }, (_, i) => [i / FPS, String(i).padStart(4, "0")])).filter((_, i) => i % n === a);
for (const [t, name] of jobs) fs.writeFileSync(`${dir}/${name}.jpg`, Buffer.from((await p.evaluate((t) => window.grab(t), t)).slice(23), "base64"));
console.log(jobs.length, "frames"); await b.close();
