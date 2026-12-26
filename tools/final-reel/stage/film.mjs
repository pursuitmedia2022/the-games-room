// Films Final Reel's trailer with the site's own code, for TVs too slow to draw it.
// node film.mjs <site url> <out dir> [t,t,...|all] [part/parts]   no times = every frame at 30 a second; 0/3, 1/3, 2/3 share it between runs
// Then: ffmpeg -framerate 30 -i <out>/%04d.jpg -c:v libx264 -profile:v main -an -crf 30 -pix_fmt yuv420p -movflags +faststart site/brand/final-reel/film/trailer.mp4
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"), [url, dir, times, part] = process.argv.slice(2), FPS = 30; fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on("pageerror", (e) => console.log("ERR", e.message)); await p.goto(url + "/?nobrief&nowelcome#/final-reel"); await p.waitForSelector(".lobby-start");
const len = await p.evaluate(async () => {
  const { REEL_FILM } = await import("/js/lib/reelfilm.js"); if (!await REEL_FILM.load()) throw new Error("pictures missing");
  const c = document.createElement("canvas"); c.width = 1280; c.height = 720; const draw = await REEL_FILM.make(c.getContext("2d", { willReadFrequently: true }), []); window.grab = (t) => { draw(t); return c.toDataURL("image/jpeg", .92); }; return REEL_FILM.length;
});
let jobs = times && times !== "all" ? times.split(",").map((t) => [+t, `t${(+t).toFixed(2).padStart(5, "0")}`]) : Array.from({ length: Math.round(len * FPS) }, (_, i) => [i / FPS, String(i).padStart(4, "0")]);
if (part) { const [a, b] = part.split("/").map(Number); jobs = jobs.filter((_, i) => i % b === a); }
for (const [t, name] of jobs) fs.writeFileSync(`${dir}/${name}.jpg`, Buffer.from((await p.evaluate((t) => window.grab(t), t)).slice(23), "base64"));
console.log(jobs.length, "frames"); await b.close();
