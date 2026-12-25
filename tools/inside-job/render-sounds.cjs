// Renders every Inside Job sound to MP3 so it can be heard outside the app.
// node tools/inside-job/render-sounds.cjs <outdir>   (serves the repo itself on port 8791)
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const root = path.join(__dirname, "../.."), out = process.argv[2] || "/tmp/sounds";
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": f.endsWith(".js") ? "text/javascript" : "text/html" }); r.end(d); }); }).listen(8791);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage();
  p.on("console", (m) => console.log("page:", m.text())); p.on("pageerror", (e) => console.log("err:", e.message));
  await p.goto("http://127.0.0.1:8791/tools/inside-job/sounds.html"); await p.waitForSelector("body[data-ready]");
  const list = await p.evaluate(() => window.soundList());
  for (const [k, game] of list) {
    const b64 = await p.evaluate((k) => window.renderWav(k), k);
    const wav = `/tmp/${k}.wav`; fs.writeFileSync(wav, Buffer.from(b64, "base64"));
    const name = `${game.toLowerCase()}-${k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}.mp3`;
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", wav, "-b:a", "160k", path.join(out, name)]); console.log(name);
  }
  await b.close(); srv.close();
})();
