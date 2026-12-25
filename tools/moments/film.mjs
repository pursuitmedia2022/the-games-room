// Films the right and wrong answer moments with the site's own code, or takes stills of them.
// node film.mjs <site url> <out dir> <moment id> <won>/<lost> [t,t,...] [sub line]      no times (or "all") = every frame at 30 a second
// won and lost are how many chips of each. reel.py puts films together with their sounds.
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"), [url, dir, ids, cast, times, sub = ""] = process.argv.slice(2), FPS = 30;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on("pageerror", (e) => console.log("ERR", e.message)); p.on("console", (m) => m.type() === "warning" && console.log(m.text()));
await p.goto(url + "/?nowelcome#/"); await p.waitForTimeout(500); fs.mkdirSync(dir, { recursive: true });
for (const id of ids.split(",")) {
  const T = await p.evaluate(async ([id, cast, sub]) => {
    const M = await import("/js/lib/moments.js"), m = [...M.RIGHT, ...M.WRONG].find((x) => x.id === id), pics = await M.ready(m); if (!pics) throw new Error("pictures missing for " + id); await document.fonts.load("80px 'Montserrat Black'"); await document.fonts.load("800 34px 'Open Sans'");
    const who = [["--p2", "shield"], ["--p7", "slipper"], ["--p4", "gauntlet"], ["--p1", "chocs"], ["--p5", "fin"], ["--p3", "hover"], ["--p8", "flux"], ["--p6", "tricorn"]].map(([color, icon]) => ({ color, icon })), [w, l] = cast.split("/").map(Number);
    const c = document.createElement("canvas"); c.width = 1280; c.height = 720; const paint = await M.stageOf(m, c.getContext("2d", { willReadFrequently: true }), { won: who.slice(0, w), lost: who.slice(w, w + l), sub }, pics);
    window.grab = (t) => { paint(t); return c.toDataURL("image/jpeg", .93); }; return m.T;
  }, [id, cast, sub]);
  const jobs = times && times !== "all" ? times.split(",").map((t) => [+t, `${id}-${(+t).toFixed(2)}`]) : Array.from({ length: Math.round(T * FPS) }, (_, i) => [i / FPS, `${id}-${String(i).padStart(4, "0")}`]);
  for (const [t, n] of jobs) fs.writeFileSync(`${dir}/${n}.jpg`, Buffer.from((await p.evaluate((t) => window.grab(t), t)).slice(23), "base64"));
}
await b.close();
