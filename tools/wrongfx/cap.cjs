// node cap.cjs <id> [stillsOnly]
const { chromium } = require("playwright"); const fs = require("fs"); const { execSync } = require("child_process");
(async () => {
  const id = process.argv[2], stills = process.argv[3] === "stills", FPS = 30, dir = `/tmp/wfx/f-${id}`;
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  p.on("pageerror", e => console.log("ERR", e.message)); p.on("console", m => m.type() === "warning" && console.log(m.text()));
  await p.addStyleTag; await p.goto("http://127.0.0.1:8787/#/one-take"); await p.addStyleTag({ content: ".gs-fx{display:none!important}" });
  for (let k = 0; k < 8; k++) {
    await p.goto("http://127.0.0.1:8787/#/one-take"); await p.reload(); await p.addStyleTag({ content: ".gs-fx{display:none!important}" });
    await p.waitForTimeout(800); await p.getByRole("button", { name: "Start" }).click(); await p.waitForSelector(".answer"); await p.waitForTimeout(1200);
    await p.locator(".answer").nth(k % 4).click(); await p.waitForTimeout(900);
    if (!/correct/i.test(await p.evaluate(() => document.querySelector(".feedback")?.textContent || ""))) break;
  }
  await p.evaluate(async () => { window.W = await import("/_wrongfx.js"); });
  const sub = await p.evaluate(() => { const f = document.querySelector(".feedback"); const m = f && f.textContent.match(/answer (?:is|was) ([^.]+)/i); return m ? "The answer was " + m[1] : "The answer was Queen Victoria"; });
  const T = await p.evaluate(([id, sub]) => { window.R = W.setup(id, { sub }); return R.T; }, [id, sub]);
  const times = stills ? [0.2, 0.5, 0.9, 1.3, 1.7, 2.2] : Array.from({ length: Math.round((0.3 + T + 0.4) * FPS) }, (_, i) => i / FPS - 0.3);
  let i = 0;
  for (const t of times) { await p.evaluate((t) => R.draw(t), t); await p.screenshot({ path: `${dir}/${String(i++).padStart(4, "0")}.png` }); }
  if (!stills) {
    const b64 = await p.evaluate(([id, T]) => W.renderSound(id, T), [id, T]);
    const pcm = Buffer.from(b64, "base64"), hdr = Buffer.alloc(44); hdr.write("RIFF", 0); hdr.writeUInt32LE(36 + pcm.length, 4); hdr.write("WAVEfmt ", 8); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(2, 22); hdr.writeUInt32LE(44100, 24); hdr.writeUInt32LE(44100 * 4, 28); hdr.writeUInt16LE(4, 32); hdr.writeUInt16LE(16, 34); hdr.write("data", 36); hdr.writeUInt32LE(pcm.length, 40);
    fs.writeFileSync(`${dir}.wav`, Buffer.concat([hdr, pcm]));
    execSync(`ffmpeg -y -loglevel error -framerate ${FPS} -i ${dir}/%04d.png -i ${dir}.wav -c:v libx264 -pix_fmt yuv420p -crf 20 -preset medium -c:a aac -b:a 160k -shortest -movflags +faststart /tmp/wfx/${id}.mp4`);
  }
  console.log(id, "done", sub); await b.close();
})();
