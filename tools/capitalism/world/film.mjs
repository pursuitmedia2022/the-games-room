// Films Capitalism's winner's film (the intro is made in ../dance), with the site's own code. node film.mjs <site url> <out dir> [t,t,...|all] [part/parts] [players] win [winner's tycoon] [winner's name]   all = every frame at 30 a second
// Then: ffmpeg -framerate 30 -i <out>/%04d.jpg -c:v libx264 -an -preset slow -crf 32 -pix_fmt yuv420p -movflags +faststart site/brand/capitalism/film/win.mp4
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"), [url, dir, times = "all", part = "0/1", many = "1", which = "win", ty = "tiffany", name = "The Winner"] = process.argv.slice(2), FPS = 30; fs.mkdirSync(dir, { recursive: true });
const [a, n] = part.split("/").map(Number), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on("pageerror", (e) => console.log("ERR", e.message)); await p.goto(url + "/?nowelcome#/capitalism"); await p.waitForSelector(".lobby-start");
const len = await p.evaluate(async ([many, ty, name]) => {
  const { winFilm } = await import("/js/lib/capwinfilm.js"), { TYCOONS } = await import("/js/data/capcast.js");
  const film = winFilm({ ty, name }, TYCOONS.map((t) => t.id).filter((n) => n !== ty).slice(0, many - 1)); if (!await film.load()) throw new Error("pictures missing");
  const c = document.createElement("canvas"); c.width = 1280; c.height = 720; const x = c.getContext("2d", { willReadFrequently: true }), draw = await film.make(x);
  window.grab = (t) => { draw(t); return c.toDataURL("image/jpeg", .92); }; return film.length;
}, [+many, ty, name]);
const jobs = (times !== "all" ? times.split(",").map((t) => [+t, `t${(+t).toFixed(2).padStart(5, "0")}`]) : Array.from({ length: Math.round(len * FPS) }, (_, i) => [i / FPS, String(i).padStart(4, "0")])).filter((_, i) => i % n === a);
for (const [t, name] of jobs) fs.writeFileSync(`${dir}/${name}.jpg`, Buffer.from((await p.evaluate((t) => window.grab(t), t)).slice(23), "base64"));
console.log(jobs.length, "frames"); await b.close();
