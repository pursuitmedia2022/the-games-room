// node still.cjs   -> site/brand/games/timeline.webp, the still logo: the Egyptian word in front of the spiral with a few sparks, drawn by lib/stormlogo.js itself
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const site = path.join(__dirname, "../../../../site"), type = { js: "text/javascript", webp: "image/webp", html: "text/html" };
const s = http.createServer((q, r) => { const u = q.url.split("?")[0]; if (u === "/") { r.setHeader("content-type", "text/html"); return r.end("<canvas width=1280 height=640></canvas>"); } fs.readFile(path.join(site, path.normalize(u)), (e, b) => { r.writeHead(e ? 404 : 200, { "content-type": type[u.split(".").pop()] || "text/plain" }); r.end(b); }); }).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto(`http://localhost:${s.address().port}/`);
  const u = await p.evaluate(async () => {
    const { drawStorm } = await import("/js/lib/stormlogo.js"), k = document.querySelector("canvas"), c = k.getContext("2d"), sw = new Image(); sw.src = "/brand/timeline/logo/swirl.webp"; await sw.decode();
    while (!drawStorm(c, 1.45)) await new Promise((r) => setTimeout(r, 50));
    c.globalCompositeOperation = "destination-over"; c.drawImage(sw, 335, 15, 610, 610); return k.toDataURL();
  });
  fs.writeFileSync("/tmp/still.png", Buffer.from(u.slice(22), "base64")); execFileSync("python3", ["-c", "import sys;from PIL import Image;Image.open('/tmp/still.png').save(sys.argv[1],quality=88,method=6)", path.join(site, "brand/games/timeline.webp")]);
  await b.close(); s.close();
});
