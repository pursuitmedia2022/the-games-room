// Films Mischief in Colour's intro with the site's own code, for TVs: node tools/mischief/film.mjs <site url> <out dir> [every, 1 = all frames]
// The frames are made in order in one page, because each one moves on from the last.
// Then: ffmpeg -framerate 30 -i <out>/%04d.jpg -c:v libx264 -an -crf 28 -pix_fmt yuv420p -movflags +faststart site/brand/mischief/film/intro.mp4, and python3 tools/films/stills.py mischief
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"), [url, dir, every = "1"] = process.argv.slice(2), FPS = 30; fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on("pageerror", (e) => console.log("ERR", e.message)); await p.goto(url + "/app/?nowelcome#/mischief"); await p.waitForSelector(".lobby-start");
const len = await p.evaluate(async () => {
  const c = document.createElement("canvas"); c.width = 1280; c.height = 720; const g = c.getContext("2d", { willReadFrequently: true }), F = (await import("/js/lib/mischieffilm.js")).GALLERY_FILM; if (!await F.load()) throw new Error("pictures missing");
  const draw = await F.make(g); window.grab = (t, keep) => { draw(t); return keep ? c.toDataURL("image/jpeg", .94) : ""; }; return F.length;
});
for (let i = 0; i < Math.round(len * FPS); i++) { const keep = i % +every === 0, d = await p.evaluate(([t, k]) => window.grab(t, k), [i / FPS, keep]); if (keep) fs.writeFileSync(`${dir}/${String(i).padStart(4, "0")}.jpg`, Buffer.from(d.slice(23), "base64")); }
await b.close(); console.log("filmed");
