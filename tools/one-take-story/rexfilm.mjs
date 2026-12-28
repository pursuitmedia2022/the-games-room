// Films Rex Sparkle's cut scenes for the TVs with the site's own code. node rexfilm.mjs <site url> <out dir> <scene> [t,t,...|all] [how many fell, 5]   all = every frame at 30 a second, straight into ffmpeg
// all -> site/brand/one-take/film/rex-<scene>.mp4. Then: python3 tools/films/stills.py one-take/film/rex
import { createRequire } from "node:module"; import fs from "node:fs"; import { spawn } from "node:child_process";
const { chromium } = createRequire(import.meta.url)("playwright"), [url, dir, scene, times = "all", fell = "0"] = process.argv.slice(2), FPS = 30, site = new URL("../../site/", import.meta.url).pathname; fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on("pageerror", (e) => console.log("ERR", e.message)); await p.goto(url + "/?nobrief&nowelcome#/one-take"); await p.waitForSelector(".lobby-start");
const len = await p.evaluate(async ([scene, fell]) => {
  const { rexScene } = await import("/js/lib/rexscenes.js"), { AVATARS } = await import("/js/data/avatars.js"), film = rexScene(scene, Array.from({ length: fell }, (_, i) => ({ color: `--p${i + 1}`, icon: AVATARS[i * 2].id, name: "x" })));
  if (!await film.load()) throw new Error("pictures missing");
  const c = document.createElement("canvas"); c.width = 1280; c.height = 720; const draw = await film.make(c.getContext("2d", { willReadFrequently: true })); window.grab = (t) => { draw(t); return c.toDataURL("image/jpeg", .92); }; return film.length;
}, [scene, +fell]);
const shot = async (t) => Buffer.from((await p.evaluate((t) => window.grab(t), t)).slice(23), "base64");
if (times !== "all") for (const t of times.split(",")) fs.writeFileSync(`${dir}/${scene}-${(+t).toFixed(2).padStart(5, "0")}.jpg`, await shot(+t));
else {
  const f = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-an", "-crf", "27", "-pix_fmt", "yuv420p", "-movflags", "+faststart", `${site}brand/one-take/film/rex-${scene}.mp4`], { stdio: ["pipe", "inherit", "inherit"] });
  for (let i = 0; i < Math.round(len * FPS); i++) { const j = await shot(i / FPS); if (!f.stdin.write(j)) await new Promise((r) => f.stdin.once("drain", r)); }
  f.stdin.end(); await new Promise((r) => f.on("close", r));
}
console.log(scene, len, "s"); await b.close();
