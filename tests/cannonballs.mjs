// Close Call, The Human Cannonballs: the rules, a solo game and a TV with phones, all to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/cannonballs.mjs http://127.0.0.1:8787 [shots-dir] [rules|solo|party] [phones, 2 to 8] [width x height]
import { createRequire } from "node:module";
import { ESTIMATES } from "../site/js/data/closecall.js";
import { TARGETS, land } from "../site/js/lib/cannonrules.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 4), [W, H] = (process.argv[6] || "1600x900").split("x").map(Number), errors = [];
const check = (ok, what) => { if (!ok) errors.push(what); };
const Q = new Map(ESTIMATES.map((q) => [q.q, q])), num = (t) => +(t || "").replace(/[^\d.]/g, ""), K = 2.5;

/* ---------- the rules ---------- */
{
  const q = { a: 200, tol: 100, step: 1, min: 0, max: 400 }, go = (g, t = 0) => land(new Map(g.map((v, i) => [i, v])), q, TARGETS[t]), pts = (g, t) => [...go(g, t).values()].map((r) => r.pts);
  check(pts([200, 240, 320]).join() === "150,60,0", `three players: ${pts([200, 240, 320])}`);
  check(pts([200, 200, 200], 3).join() === "450,450,450", "a tie in the teacup"); check(pts([260, 260, 260]).join() === "40,40,40", "all the same miss: nobody leaves");
  check(go([200, 210, 220]).get(2).roof === false, "somebody in the pool went through the roof"); check(go([210, 230], 2).get(1).roof === false, "two players: a near miss stays"); check(go([210, 350]).get(1).roof === true, "two players: a wild one leaves");
  check(pts([192, 260, 100], 3).join() === "420,120,0", `teacup: ${pts([192, 260, 100], 3)}`);
  for (const e of ESTIMATES) check(e.a >= e.min && e.a <= e.max && e.tol > 0, `bad question: ${e.q}`);
}
if (only !== "rules") {
  const browser = await chromium.launch();
  const fast = (ctx) => ctx.addInitScript((k) => {
    const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval;
    performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
    const an = Element.prototype.animate; Element.prototype.animate = function (f, o) { const a = an.call(this, f, o); a.playbackRate = k; return a; };
  }, K);
  const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
  const taken = new Set(), shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }); } };
  // the winner's film, at the end of a party: seen once, then skipped
  let filmSeen = false; const winFilm = async (p) => { const f = p.locator('.film[aria-label^="The winner"]'); if (filmSeen || !await f.count()) return; filmSeen = true; await shot(p, "winfilm", 600); await p.locator(".film-skip").click({ timeout: 2000 }).catch(() => {}); };
  const state = (p) => p.evaluate(() => { const box = document.querySelector(".cb-in-box"), r = box?.getBoundingClientRect(), on = [...document.querySelectorAll(".cb-sand > :is(.cb-p, .cb-tgt)")].map((e) => parseFloat(e.style.left));
    return { q: document.querySelector(".cb-in-box .question")?.textContent, aim: !!document.querySelector(".cb-go:not(:disabled)"), full: !!document.querySelector(".cb-box.full"), fresh: !!document.querySelector(".cb-box.new"), final: !!document.querySelector(".cb-box.final"), over: !!document.querySelector(".result"), guns: document.querySelectorAll(".cb-cans:not(.away) .cb-gun").length, head: document.querySelector(".full .cb-big")?.textContent, boxLow: r ? r.bottom / innerHeight : 0, spill: box ? box.scrollWidth > box.clientWidth + 2 : false, on }; });

  const solo = async () => {
    const ctx = await browser.newContext({ viewport: { width: W, height: H } }); await fast(ctx); const p = await ctx.newPage(); watch(p, "solo"); await p.goto(`${base}/?nowelcome#/close-call`); await p.locator(".lobby-start").waitFor(); await shot(p, "solo-lobby", 500); await p.locator(".lobby-start").click();
    await p.locator(".film").waitFor({ timeout: 15_000 }); await shot(p, "solo-film", 1500); await p.locator(".film-skip").click({ timeout: 3000 }); await p.locator(".film").waitFor({ state: "detached" });
    let last = "", n = 0, want = 0; const end = Date.now() + 110_000;
    while (Date.now() < end) {
      const s = await state(p); if (s.over) break; check(!s.spill && s.boxLow < 0.84, `solo: a box does not fit (${s.head || s.q})`);
      if (s.aim && s.q !== last) { last = s.q; const q = Q.get(s.q); n++; check(!!q, `unknown question ${s.q}`); if (n === 1) await shot(p, "solo-aim", 200);
        const g = n === 3 ? q.min : n === 4 ? Math.min(q.max, q.a + q.step * Math.round((q.tol * 0.5) / q.step)) : q.a; want += [...land(new Map([[1, g]]), q, TARGETS[Math.floor((n - 1) / 2)]).values()][0].pts;
        await p.locator(".cb-stage input").evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, g); await p.locator(".cb-go").click(); }
      else if (s.full) { await shot(p, `solo-shot-${n}`, 100); await p.waitForTimeout(60); await p.keyboard.press("Enter"); }
      await p.waitForTimeout(40);
    }
    check((await state(p)).over, "solo did not finish"); check(n === 8, `solo had ${n} shots`); await shot(p, "solo-result", 900); const got = num(await p.locator(".big-score").first().textContent().catch(() => "")); check(got === want, `solo scored ${got}, not ${want}`); console.log(`solo: ${n} shots, ${got}`); await ctx.close();
  };

  /** Everyone aims somewhere different: the first is usually right, the last is miles off, and one never lights the fuse in shot three. */
  const group = async () => {
    const ctx = await browser.newContext({ viewport: { width: W, height: H } }); await fast(ctx); const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/?nowelcome`);
    const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
    const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N).map(async (name, i) => { const d = devices["iPhone 13"], c = await browser.newContext(i === 1 ? { ...d, viewport: { width: 750, height: 342 } } : i === 2 ? { ...d, viewport: { width: 360, height: 560 } } : d); await fast(c); const ph = await c.newPage(); watch(ph, name);
      await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph; }));
    await tv.goto(`${base}/?nowelcome#/close-call`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click();
    await tv.locator(".film").waitFor({ timeout: 15_000 }); await shot(tv, `tv${N}-film`, 1500); await shot(phones[0], "phone-film"); check(/short of a star/.test(await phones[0].locator("body").innerText()), "the phones should say to watch the TV"); await tv.locator(".film-skip").click({ timeout: 3000 });
    const T = `tv${N}-${W}x${H}-`, score = Array(N).fill(0), offs = [0, 0.1, 0.3, 0.3, 0.45, 0.6, 0.02, 1.6]; let last = "", n = 0, done = 0; const end = Date.now() + 200_000;
    while (Date.now() < end) {
      await winFilm(tv); const s = await state(tv); if (s.over) break; check(!s.spill && s.boxLow < 0.84, `TV: a box does not fit (${s.head || s.q})`);
      if (s.fresh) await shot(tv, `${T}target-${Math.floor(n / 2)}`, 250); if (s.final) await shot(tv, `${T}final`, 700);
      if (s.q && s.q !== last && s.guns === N) {
        last = s.q; n++; const q = Q.get(s.q), guess = new Map(), sit = n === 3 ? N - 1 : -1; await shot(tv, `${T}aim`, 300);
        await Promise.all(phones.map(async (ph, i) => { if (i === sit) return; await ph.locator(".pcb .cb-go").waitFor({ timeout: 9000 });
          const o = n === 4 ? 0.0 : i === N - 1 ? 1.6 : offs[(i + (n > 5 ? 1 : 0)) % 8], dir = i % 2 ? 1 : -1; let g = q.a + dir * o * q.tol; if (g < q.min || g > q.max) g = q.a - dir * o * q.tol; g = Math.min(q.max, Math.max(q.min, g)); g = +(q.min + Math.round((g - q.min) / q.step) * q.step).toFixed(2); 
          await ph.locator(".pcb input").evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, g); guess.set(i, Number(await ph.locator(".pcb input").inputValue()));
          if (n === 1) { const fits = await ph.evaluate(() => { const b = document.querySelector(".pcb .cb-go").getBoundingClientRect(); return b.bottom <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1; }); check(fits, `phone ${i}: the button is off the screen`); if (i < 3) await shot(ph, `phone-aim-${i}`, 200); }
          await ph.locator(".pcb .cb-go").click(); }));
        for (const [i, r] of land(guess, q, TARGETS[Math.floor((n - 1) / 2)])) score[i] += r.pts;
      } else if (s.full && done < n) { done = n; await tv.waitForTimeout(150); const on = (await state(tv)).on.sort((a, b) => a - b); check(on.every((x, i) => !i || x - on[i - 1] > 70), `shot ${n}: people on top of each other: ${on}`); await shot(tv, `${T}shot-${n}`, 250); if (n === 1) await Promise.all(phones.map((ph, i) => (i < 3 || i === N - 1) && shot(ph, `phone-after-${i}`, 100))); await tv.keyboard.press("Enter"); }
      else if (s.full) await tv.keyboard.press("Enter");
      await tv.waitForTimeout(30);
    }
    check((await state(tv)).over, "party did not finish"); check(n === 8, `party had ${n} shots`); await shot(tv, `${T}result`, 1200);
    const got = await Promise.all(phones.map((ph) => ph.locator(".big-score").textContent({ timeout: 8000 }).then(num).catch(() => -1))); check(got.join() === score.join(), `phones say ${got}, should be ${score}`); console.log(`party of ${N} at ${W}x${H} (${code}): ${got.join(", ")}`);
  };
  await Promise.all([only !== "party" && solo(), only !== "solo" && group()].filter(Boolean)); await browser.close();
}
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Close Call: all good");
