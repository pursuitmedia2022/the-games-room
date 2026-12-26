// Renders props.js and packs the pictures: cd to an empty folder, `npm i three@0.170`, then: node props.cjs <that folder> <out dir for png> [names,...]; then python3 pack.py <out dir>
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), [lib, out, only] = process.argv.slice(2), ROOT = path.join(__dirname, "../..");
const TYPE = { ".js": "text/javascript", ".html": "text/html", ".woff2": "font/woff2" };
const srv = http.createServer((q, r) => { const u = q.url.split("?")[0], f = u.startsWith("/site/") ? ROOT + u : u.startsWith("/three/") ? `${lib}/node_modules${u}` : u === "/" ? null : __dirname + u; r.setHeader("content-type", TYPE[path.extname(u)] || "text/html");
  if (!f) return r.end(`<!DOCTYPE html><meta charset=utf-8><link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@800&display=block"><body>.<script type=importmap>{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type=module src=/props.js></script>`);
  fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; r.end(); } else r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage(); p.on("pageerror", (e) => console.log("ERR", e.message)); await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction("window.ready");
  fs.mkdirSync(out, { recursive: true }); const save = async (n, a, f = n) => fs.writeFileSync(`${out}/${f}.png`, Buffer.from((await p.evaluate(([n, a]) => window.shoot(n, a), [n, a])).split(",")[1], "base64"));
  const names = only ? only.split(",") : ["stage", "dance", "table", "rack", "bag", "tile-cream", "tile-blue", "tile-olive", "tile-red", "tile-gold", "tumble"];
  for (const n of names) if (n === "tumble") for (let i = 0; i < 96; i++) await save(n, i, `tumble-${String(i).padStart(2, "0")}`); else await save(n);
  await b.close(); srv.close(); });
