// THREE=/path/to/three node film.cjs <outdir> <fps> [t,t,...|all] [pad]   frames of action.html as JPEG (repo root served on :8790)
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const [out, fps, only, look = ""] = process.argv.slice(2), T = process.env.THREE, n = 3;
(async () => { const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  await Promise.all(Array.from({ length: n }, async (_, w) => { const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); p.on("pageerror", (e) => console.log(e.message));
    await p.route("**/three/**", (r) => { const f = path.join(T, new URL(r.request().url()).pathname.split("/three/")[1]); r.fulfill({ body: fs.readFileSync(f), contentType: "text/javascript" }); });
    await p.goto("http://localhost:8790/tools/game-looks/r3/action.html?" + look); await p.waitForFunction("window.filmReady", null, { timeout: 60000 }); await p.waitForFunction(() => [...document.images].every((i) => i.complete));
    const ts = only && only !== "all" ? only.split(",").map(Number) : Array.from({ length: Math.round((await p.evaluate("LEN")) * fps) }, (_, i) => i / fps);
    for (let i = w; i < ts.length; i += n) { await p.evaluate((t) => window.frame(t), ts[i]); await p.screenshot({ path: `${out}/${String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 93 }); } }));
  await b.close(); })();
