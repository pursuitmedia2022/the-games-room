// Films Double Bill's intro with the site's own code. node film.mjs <site url> <out dir> [t,t,...|all] [0/4]   no times = every frame at 30 a second
// Then: ffmpeg -framerate 30 -i <out>/%04d.jpg -c:v libx264 -an -crf 32 -pix_fmt yuv420p -movflags +faststart site/brand/double-bill/film/intro.mp4
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"), [url, dir, times, part] = process.argv.slice(2), FPS = 30; fs.mkdirSync(dir, { recursive: true });
let jobs = times && times !== "all" ? times.split(",").map((t) => [+t, `t${(+t).toFixed(2).padStart(5, "0")}`]) : Array.from({ length: Math.round(31.1 * FPS) }, (_, i) => [i / FPS, String(i).padStart(4, "0")]);
if (part) { const [a, b] = part.split("/").map(Number); jobs = jobs.filter((_, i) => i % b === a); } // 0/4 .. 3/4: share it between runs
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on("pageerror", (e) => console.log("ERR", e.message)); await p.goto(url + "/?nowelcome#/double-bill"); await p.waitForSelector(".lobby-start");
await p.evaluate(async () => {
  const { JUNGLE_FILM, director } = await import("/js/lib/dbfilm.js"), { castOf } = await import("/js/lib/film.js"); if (!await JUNGLE_FILM.load()) throw new Error("pictures missing");
  const c = document.createElement("canvas"); c.width = 1280; c.height = 720; const draw = director(c.getContext("2d", { willReadFrequently: true }), await castOf([{ color: "--p4", icon: "fedora", name: "Somebody" }]), 0); window.grab = (t) => { draw(t); return c.toDataURL("image/jpeg", .92); };
});
for (const [t, name] of jobs) fs.writeFileSync(`${dir}/${name}.jpg`, Buffer.from((await p.evaluate((t) => window.grab(t), t)).slice(23), "base64"));
console.log(jobs.length, "frames"); await b.close();
