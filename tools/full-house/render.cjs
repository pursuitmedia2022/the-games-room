// THREE=/path/to/node_modules/three node render.cjs <outdir>   (repo root served on :8790), then python3 pack.py <outdir>
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), out = process.argv[2], T = process.env.THREE;
const names = ["stand", "ballw", "ballb", ...[0, 1, 2, 3, 4, 5].flatMap((k) => ["back_" + k, "front_" + k]), ...Array.from({ length: 24 }, (_, k) => "crank_" + k)];
(async () => { const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  await Promise.all([0, 1, 2].map(async (w) => { const p = await b.newPage(); p.setDefaultTimeout(180000); p.on("pageerror", (e) => console.log(e.message));
    await p.route("**/three/**", (r) => r.fulfill({ body: fs.readFileSync(path.join(T, new URL(r.request().url()).pathname.split("/three/")[1])), contentType: "text/javascript" }));
    await p.goto("http://localhost:8790/tools/full-house/render.html"); await p.waitForFunction("window.ready");
    for (let i = w; i < names.length; i += 3) fs.writeFileSync(`${out}/${names[i]}.png`, Buffer.from((await p.evaluate((n) => layer(n), names[i])).split(",")[1], "base64")); }));
  await b.close(); })();
