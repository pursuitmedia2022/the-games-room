// THREE=/path/to/node_modules/three node rolls.cjs <outdir>   (repo root served on :8790)
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), out = process.argv[2], T = process.env.THREE;
(async () => { const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  await Promise.all([[1, 2], [3, 4], [5, 6]].map(async (ns) => { const p = await b.newPage(); p.on("pageerror", (e) => console.log(e.message));
    await p.route("**/three/**", (r) => { const f = path.join(T, new URL(r.request().url()).pathname.split("/three/")[1]); r.fulfill({ body: fs.readFileSync(f), contentType: "text/javascript" }); });
    await p.goto("http://localhost:8790/tools/game-looks/r3/rolls.html"); await p.waitForFunction("window.sheet", null, { timeout: 60000 });
    const save = (n, u) => fs.writeFileSync(`${out}/${n}.png`, Buffer.from(u.split(",")[1], "base64"));
    for (const n of ns) for (const k of ["in", "up"]) { save(k + n + "-rest", await p.evaluate(([k, x]) => still(k, x), [k, n])); if (!process.argv[3]) save(k + n, await p.evaluate(([k, x]) => sheet(k, x), [k, n])); } }));
  await b.close(); })();
