// Films the moving logo (lib/dblogo.js) on the green felt. node logofilm.mjs <site url> <out dir> <popcorn|bridge|gerald> [t,t,...|all] [0/2]
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"), [url, dir, name, times = "all", part = "0/1"] = process.argv.slice(2), FPS = 30; fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch(), p = await b.newPage(); p.on("pageerror", (e) => console.log("ERR", e.message)); await p.goto(url + "/play");
const long = await p.evaluate(async (name) => {
  const { drawLogo, logoReady, logoLoop, PAD } = await import("/js/lib/dblogo.js"); if (!await logoReady()) throw new Error("pictures missing");
  const c = document.createElement("canvas"), l = document.createElement("canvas"); c.width = 1280; c.height = 720; l.width = 1024 + PAD[0] * 2; l.height = 576 + PAD[1] * 2; const X = c.getContext("2d", { willReadFrequently: true }), Y = l.getContext("2d"), g = X.createRadialGradient(640, 330, 60, 640, 360, 800); g.addColorStop(0, "#1f7a55"); g.addColorStop(1, "#0c3a2a");
  window.grab = (t) => { Y.setTransform(1, 0, 0, 1, 0, 0); Y.clearRect(0, 0, l.width, l.height); Y.translate(...PAD); drawLogo(Y, name, t); X.fillStyle = g; X.fillRect(0, 0, 1280, 720); const k = 1; X.drawImage(l, 640 - l.width * k / 2, 360 - l.height * k / 2, l.width * k, l.height * k); return c.toDataURL("image/jpeg", .92); }; return logoLoop(name);
}, name);
let jobs = times !== "all" ? times.split(",").map((t) => [+t, `t${(+t).toFixed(2).padStart(5, "0")}`]) : Array.from({ length: Math.round(long * FPS) }, (_, i) => [i / FPS, String(i).padStart(4, "0")]);
const [a, n] = part.split("/").map(Number); jobs = jobs.filter((_, i) => i % n === a); for (const [t, f] of jobs) fs.writeFileSync(`${dir}/${f}.jpg`, Buffer.from((await p.evaluate((t) => window.grab(t), t)).slice(23), "base64")); console.log(name, jobs.length); await b.close();
