// The moving versions side by side. node film.mjs <site url> <out dir> [t,t,...|all] [part/parts], then ffmpeg -framerate 30 -i <out>/%04d.jpg ...
import { createRequire } from "node:module"; import fs from "node:fs"; import path from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright"), [url, dir, times = "all", part = "0/1"] = process.argv.slice(2), [a, n] = part.split("/").map(Number), here = import.meta.dirname; fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on("pageerror", (e) => console.log("ERR", e.message)); await p.route("**/_logo/*", (r) => r.fulfill({ path: path.join(here, path.basename(new URL(r.request().url()).pathname)) }));
await p.goto(url + "/_logo/moving.html"); await p.waitForFunction(() => document.title === "ok");
const jobs = (times === "all" ? Array.from({ length: 180 }, (_, i) => [i / 30, String(i).padStart(4, "0")]) : times.split(",").map((t) => [+t, "t" + t])).filter((_, i) => i % n === a);
for (const [t, name] of jobs) fs.writeFileSync(`${dir}/${name}.jpg`, Buffer.from((await p.evaluate((t) => window.frame(t), t)).slice(23), "base64")); await b.close();
