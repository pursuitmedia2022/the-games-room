// Films the scenes inside Double Bill (lib/dbscenes.js). node scenes.mjs <site url> <out dir> <gulp|toss|inside|chat|treasure> [t,t,...|all] [0/4] [how many people] [chat script as JSON]
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"), [url, dir, name, times, part, many = "3", script = "[]"] = process.argv.slice(2), FPS = 30; fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on("pageerror", (e) => console.log("ERR", e.message)); await p.goto(url + "/?nowelcome#/double-bill"); await p.waitForSelector(".lobby-start");
const long = await p.evaluate(async ([name, many, script]) => {
  const { scenes, scenesReady } = await import("/js/lib/dbscenes.js"), { castOf } = await import("/js/lib/film.js"); if (!await scenesReady()) throw new Error("pictures missing"); await document.fonts.load('800 40px "Open Sans"');
  const c = document.createElement("canvas"); c.width = 1280; c.height = 720; const cast = await castOf([{ color: "--p4", icon: "fedora", name: "Somebody" }]), s = scenes(c.getContext("2d", { willReadFrequently: true }), cast), all = [...cast.keys()].slice(0, many), names = cast.map((x) => x.name);
  const args = name === "treasure" ? [[0], all.slice(1), "Hank wins!"] : name === "chat" ? [all, script] : [all]; window.grab = (t) => { s[name](t, ...args); return c.toDataURL("image/jpeg", .92); }; const l = s.long[name]; return typeof l === "function" ? l(script) : l;
}, [name, +many, JSON.parse(script)]);
let jobs = times && times !== "all" ? times.split(",").map((t) => [+t, `t${(+t).toFixed(2).padStart(5, "0")}`]) : Array.from({ length: Math.round(long * FPS) }, (_, i) => [i / FPS, String(i).padStart(4, "0")]);
if (part && part !== "-") { const [a, n] = part.split("/").map(Number); jobs = jobs.filter((_, i) => i % n === a); }
for (const [t, n] of jobs) fs.writeFileSync(`${dir}/${n}.jpg`, Buffer.from((await p.evaluate((t) => window.grab(t), t)).slice(23), "base64"));
console.log(name, jobs.length, "frames", long, "s"); await b.close();
