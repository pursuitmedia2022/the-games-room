// THREE=/path/to/node_modules/three node render.cjs <outdir> <name...>   (repo root served on :8790)
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const [out, ...names] = process.argv.slice(2), T = process.env.THREE, n = 3;
(async () => { const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  await Promise.all(Array.from({ length: n }, async (_, w) => { const p = await b.newPage(); p.on("pageerror", (e) => console.log(e.message)); p.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 300)));
    await p.route("**/three/**", (r) => { const f = path.join(T, new URL(r.request().url()).pathname.split("/three/")[1]); r.fulfill({ body: fs.readFileSync(f), contentType: "text/javascript" }); });
    await p.goto("http://localhost:8790/tools/game-looks/r3/render.html"); await p.waitForFunction("window.ready", null, { timeout: 60000 });
    for (let i = w; i < names.length; i += n) { const u = await p.evaluate((x) => x === "oak" ? window.oak() : window.shoot(x), names[i]); console.log(names[i], JSON.stringify(await p.evaluate("window.pts"))); fs.writeFileSync(`${out}/${names[i]}.png`, Buffer.from(u.split(",")[1], "base64")); } }));
  await b.close(); })();
