// node tools/rankfile/shoot.cjs <outdir> [views...]  (serves the repo root itself). DSF=2 for final shots.
const { chromium } = require("playwright"); const http = require("http"); const fs = require("fs"); const path = require("path");
const ROOT = path.join(__dirname, "../.."), out = process.argv[2] || "/tmp/rf", only = process.argv.slice(3);
const V = { logos: [1600, 1120], icons: [1600, 820], tv: [1600, 900], battle: [1600, 900], phones: [1690, 924], final: [604, 400] };
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); r.end(d); }); }).listen(0);
(async () => { fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(); const port = srv.address().port;
  for (const [v, [w, h]] of Object.entries(V)) { if (only.length && !only.includes(v)) continue;
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: Number(process.env.DSF || 1) });
    p.on("pageerror", (e) => console.log("ERR", v, e.message));
    await p.goto(`http://localhost:${port}/tools/rankfile/concepts.html?v=${v}`); await p.waitForSelector("body[data-ready]"); await p.waitForTimeout(500);
    if (v === "final") await p.locator("#logo").screenshot({ path: `${out}/${v}.png`, omitBackground: true }); else await p.screenshot({ path: `${out}/${v}.png`, fullPage: true }); await p.close(); console.log(v); }
  await b.close(); srv.close(); })();
