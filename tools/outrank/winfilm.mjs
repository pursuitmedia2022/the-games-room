// Films Outrank's winner's film with the site's own code. node winfilm.mjs <site url> <out dir> [t,t,...|all] [part/parts] [people in the game] [the winner's name]   all = every frame at 30 a second
// Then: ffmpeg -framerate 30 -i <out>/%04d.jpg -c:v libx264 -an -crf 28 -pix_fmt yuv420p -movflags +faststart site/brand/outrank/film/win.mp4
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"), [url, dir, times = "all", part = "0/1", champs = 1, names = "You"] = process.argv.slice(2), FPS = 30; fs.mkdirSync(dir, { recursive: true });
const [a, n] = part.split("/").map(Number), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on("pageerror", (e) => console.log("ERR", e.message)); await p.goto(url + "/?nobrief&nowelcome#/outrank"); await p.waitForSelector(".lobby-start");
const len = await p.evaluate(async ([champs, names]) => {
  const F = await import("/js/lib/orwinfilm.js"), { castOf } = await import("/js/lib/film.js"), film = F.partyFilm({}); if (!await film.load()) throw new Error("pictures missing");
  const c = document.createElement("canvas"); c.width = 1280; c.height = 720; const draw = F.dungeon(c.getContext("2d", { willReadFrequently: true }), (await castOf([])).slice(0, champs), ["clank", "fumbles", "keith", "crumb", "prunella", "backstab", "timothy"].slice(champs - 1), names);
  window.grab = (t) => { draw(t); return c.toDataURL("image/jpeg", .92); }; return film.length;
}, [+champs, names]);
const jobs = (times !== "all" ? times.split(",").map((t) => [+t, `t${(+t).toFixed(2).padStart(5, "0")}`]) : Array.from({ length: Math.round(len * FPS) }, (_, i) => [i / FPS, String(i).padStart(4, "0")])).filter((_, i) => i % n === a);
for (const [t, name] of jobs) fs.writeFileSync(`${dir}/${name}.jpg`, Buffer.from((await p.evaluate((t) => window.grab(t), t)).slice(23), "base64"));
console.log(jobs.length, "frames"); await b.close();
