// node tools/timeline-past/logo/shot.cjs <outdir> [vortex-logos.html]
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const out = process.argv[2], site = path.join(__dirname, "../../../site");
const s = http.createServer((q, r) => { const u = q.url.split("?")[0], f = u === "/" ? path.join(__dirname, process.argv[3] || "logos.html") : u.startsWith("/__logo/") ? path.join(__dirname, path.basename(u)) : path.join(site, path.normalize(u)); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { "content-type": f.endsWith("html") ? "text/html" : "image/webp" }); r.end(b); }); }).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on("pageerror", (e) => console.log(e.message)); await p.goto(`http://localhost:${s.address().port}/`); await p.waitForFunction(() => document.title === "ready"); await p.waitForTimeout(400);
  const n = await p.locator(".l").count(); for (let i = 1; i <= n; i++) await p.locator(`#l${i}`).screenshot({ path: `${out}/logo-${i}.png`, omitBackground: true }); await b.close(); s.close(); });
