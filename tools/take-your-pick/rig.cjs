// THREE=<three> node tools/take-your-pick/rig.cjs <outdir>   renders the bare truss and poles (rig_5, rig_1); the repo root must be served on :8790
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), out = process.argv[2], T = process.env.THREE;
(async () => { const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage(); p.on("pageerror", (e) => console.log(e.message));
  await p.route("**/three/**", (r) => r.fulfill({ body: fs.readFileSync(path.join(T, new URL(r.request().url()).pathname.split("/three/")[1])), contentType: "text/javascript" }));
  await p.goto("http://localhost:8790/tools/music-trivia/render.html"); await p.waitForFunction("window.ready");
  for (const [n, q] of [["rig_5", .6], ["rig_1", .55]]) fs.writeFileSync(`${out}/${n}.png`, Buffer.from((await p.evaluate(([n, q]) => { window.Q = q; return shoot(n); }, [n, q])).split(",")[1], "base64")); await b.close(); })();
