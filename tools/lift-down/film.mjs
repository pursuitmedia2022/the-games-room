// Films Never Have I Ever's intro with the site's own code. node film.mjs <site url> <out dir> [t,t,...|all] [part/parts] [players] [winners]   all = every frame at 30 a second
// Then: ffmpeg -framerate 30 -i <out>/%04d.jpg -c:v libx264 -an -crf 30 -pix_fmt yuv420p -movflags +faststart site/brand/liftdown/film/intro.mp4 (or win.mp4: 4 players, 1 winner)
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"), [url, dir, times = "all", part = "0/1", many = "1", wins = "0"] = process.argv.slice(2), FPS = 30; fs.mkdirSync(dir, { recursive: true });
const [a, n] = part.split("/").map(Number), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on("pageerror", (e) => console.log("ERR", e.message)); await p.goto(url + "/?nobrief&nowelcome#/never-have-i-ever"); await p.waitForSelector(".lobby-start");
const len = await p.evaluate(async ([many, wins]) => {
  const { BORING_FILM, FACES, prizeFilm, intro } = await import("/js/lib/ldfilm.js"), { castOf } = await import("/js/lib/film.js"); if (!await BORING_FILM.load()) throw new Error("pictures missing");
  const c = document.createElement("canvas"); c.width = 1280; c.height = 720; const draw = intro(c.getContext("2d", { willReadFrequently: true }), await castOf([], FACES), many, wins, wins > 1 ? ["Bernadette", "Maximilian Long", "Cal", "D", "E", "F", "G", "H"].slice(0, wins) : []);
  window.grab = (t) => { draw(t); return c.toDataURL("image/jpeg", .92); }; return (wins ? prizeFilm([]) : BORING_FILM).length;
}, [+many, +wins]);
const jobs = (times !== "all" ? times.split(",").map((t) => [+t, `t${(+t).toFixed(2).padStart(5, "0")}`]) : Array.from({ length: Math.round(len * FPS) }, (_, i) => [i / FPS, String(i).padStart(4, "0")])).filter((_, i) => i % n === a);
for (const [t, name] of jobs) fs.writeFileSync(`${dir}/${name}.jpg`, Buffer.from((await p.evaluate((t) => window.grab(t), t)).slice(23), "base64"));
console.log(jobs.length, "frames"); await b.close();
