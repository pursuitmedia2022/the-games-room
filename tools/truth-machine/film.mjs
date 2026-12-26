// Films Lie Detector's music video, or the winner's film, with the site's own code. node film.mjs <site url> <out dir> [t,t,...|all] [part/parts] [intro|win] [how many won]   all = every frame at 30 a second
// Then: ffmpeg -framerate 30 -i <out>/%04d.jpg -c:v libx264 -an -crf 28 -pix_fmt yuv420p -movflags +faststart intro.mp4 (or win.mp4)
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"), [url, dir, times = "all", part = "0/1", which = "intro", won = "1"] = process.argv.slice(2), FPS = 30; fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on("pageerror", (e) => console.log("ERR", e.message)); await p.goto(url + "/?nowelcome#/lie-detector"); await p.waitForSelector(".lobby-start");
const len = await p.evaluate(async ([won, nameless]) => {
  const { GUNGE_FILM, director } = await import("/js/lib/tmfilm.js"), { profFilm, turn } = await import("/js/lib/tmwin.js"), { castOf } = await import("/js/lib/film.js"); if (!await GUNGE_FILM.load()) throw new Error("pictures missing");
  const c = document.createElement("canvas"); c.width = 1280; c.height = 720; const draw = director(c.getContext("2d", { willReadFrequently: true }), await castOf([{ color: "--p4", icon: "fedora", name: "Somebody" }], ["shock", "flat", "sly"]), 0, won ? (kit) => turn(kit, won, nameless) : null); window.grab = (t) => { draw(t); return c.toDataURL("image/jpeg", .92); }; return (won ? profFilm([]) : GUNGE_FILM).length;
}, [which === "win" ? +won : 0, times === "all"]);
const [a, n] = part.split("/").map(Number), jobs = (times !== "all" ? times.split(",").map((t) => [+t, `t${(+t).toFixed(2).padStart(5, "0")}`]) : Array.from({ length: Math.round(len * FPS) }, (_, i) => [i / FPS, String(i).padStart(4, "0")])).filter((_, i) => i % n === a); // 0/3, 1/3, 2/3: share it between runs
for (const [t, name] of jobs) fs.writeFileSync(`${dir}/${name}.jpg`, Buffer.from((await p.evaluate((t) => window.grab(t), t)).slice(23), "base64"));
console.log(jobs.length, "frames"); await b.close();
