// Films the two films of Sum of the Gods with the site's own code. node film.mjs <site url> <out dir> intro|win [t,t,...|all] [part/parts] [winners]   all = every frame at 30 a second
// [winners] = how many are tied at the top, to see what that looks like. The copy in the app has one.
// Then: ffmpeg -framerate 30 -i <out>/%04d.jpg -c:v libx264 -an -crf 28 -pix_fmt yuv420p -movflags +faststart site/brand/gods/film/intro.mp4 (or win.mp4)
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"), [url, dir, which = "intro", times = "all", part = "0/1", wins = "1"] = process.argv.slice(2), FPS = 30; fs.mkdirSync(dir, { recursive: true });
const [a, n] = part.split("/").map(Number), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on("pageerror", (e) => console.log("ERR", e.message)); await p.goto(url + "/?nobrief&nowelcome#/sum-of-the-gods"); await p.waitForSelector(".lobby-start");
const len = await p.evaluate(async ([which, wins]) => {
  const F = await import("/js/lib/sgfilm.js"), { castOf } = await import("/js/lib/film.js"), film = which === "intro" ? F.BORED_FILM : F.powerFilm([]); if (!await film.load()) throw new Error("pictures missing");
  const c = document.createElement("canvas"); c.width = 1280; c.height = 720; const g = c.getContext("2d", { willReadFrequently: true }), cast = await castOf([]), draw = which === "intro" ? await film.make(g, []) : F.power(g, cast, +wins);
  window.grab = async (t) => { if (which === "intro") await F.doorsAt(t); draw(t); return c.toDataURL("image/jpeg", .92); }; return film.length;
}, [which, wins]);
const jobs = (times !== "all" ? times.split(",").map((t) => [+t, `t${(+t).toFixed(2).padStart(5, "0")}`]) : Array.from({ length: Math.round(len * FPS) }, (_, i) => [i / FPS, String(i).padStart(4, "0")])).filter((_, i) => i % n === a);
for (const [t, name] of jobs) fs.writeFileSync(`${dir}/${name}.jpg`, Buffer.from((await p.evaluate((t) => window.grab(t), t)).slice(23), "base64"));
console.log(jobs.length, "frames"); await b.close();
