// Films the videos of Don't Count Your Chickens with the site's own code, for the TVs that can't draw them: node tools/chickens/film.mjs <site url> <intro|win> <out dir> [t,t,...|all] [part/parts]   all = every frame at 30 a second
// Then: ffmpeg -framerate 30 -i <out>/%04d.jpg -c:v libx264 -an -crf 27 -pix_fmt yuv420p -movflags +faststart site/brand/chickens/film/<intro|win>.mp4   and   python3 tools/films/stills.py chickens
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"), [url, which, dir, times = "all", part = "0/1"] = process.argv.slice(2), FPS = 30; fs.mkdirSync(dir, { recursive: true });
const [a, n] = part.split("/").map(Number), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on("pageerror", (e) => console.log("ERR", e.message)); await p.goto(url + "/?nowelcome#/chickens"); await p.waitForSelector(".lobby-start");
const len = await p.evaluate(async (which) => {
  const D = await import("/js/lib/henfilm.js"), { castOf } = await import("/js/lib/film.js"), F = which === "win" ? D.barnDance({}) : D.EGG; if (!await F.load()) throw new Error("pictures missing");
  const c = document.createElement("canvas"); c.width = 1280; c.height = 720; const g = c.getContext("2d", { willReadFrequently: true }), cast = await castOf([], ["shock", "sly"]), draw = which === "win" ? D.danceFilm(g, cast, 1, "Winner, winner!", "Chicken dinner!") : D.eggFilm(g, cast); window.grab = (t) => { draw(t); return c.toDataURL("image/jpeg", .92); }; return F.length;
}, which);
const jobs = (times !== "all" ? times.split(",").map((t) => [+t, `t${(+t).toFixed(2).padStart(5, "0")}`]) : Array.from({ length: Math.round(len * FPS) }, (_, i) => [i / FPS, String(i).padStart(4, "0")])).filter((_, i) => i % n === a);
for (const [t, name] of jobs) fs.writeFileSync(`${dir}/${name}.jpg`, Buffer.from((await p.evaluate((t) => window.grab(t), t)).slice(23), "base64"));
console.log(jobs.length, "frames"); await b.close();
