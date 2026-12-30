// Login gate check against `npm run dev` (login on). Needs the setup token: SETUP_TOKEN=... node tests/login.mjs http://127.0.0.1:8787
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787";
const token = process.env.SETUP_TOKEN;
const fail = (m) => { console.error("FAIL", m); process.exit(1); };
if (token) {
  const r = await fetch(base + "/api/admin/users", { method: "POST", headers: { authorization: "Bearer " + token, "content-type": "application/json" },
    body: JSON.stringify({ username: "tester", password: "Ilovegames" }) });
  if (!r.ok) fail("could not add test user");
}
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
await page.goto(base + "/");
if (page.url().includes("/login")) fail("the marketing homepage should stay public, got " + page.url());
await page.goto(base + "/app");
if (!page.url().includes("/login")) fail("the game hub should send you to the login page, got " + page.url());
await page.fill("#user", "tester"); await page.fill("#pass", "wrong-password"); await page.click("#submit");
await page.waitForSelector("#error:not([hidden])");
await page.fill("#pass", "Ilovegames"); await page.click("#submit");
await page.waitForURL((u) => !u.pathname.startsWith("/login"));
await page.waitForSelector("#app .pcard", { state: "attached", timeout: 15000 }) /* the opening film covers the table on a first visit */;
const ph = await (await browser.newContext({ ...devices["iPhone 13"] })).newPage();
await ph.goto(base + "/play?code=ABCD");
if (ph.url().includes("/login")) fail("phones joining a room must not need a login");
console.log("login ok: gate, wrong password, right password, phone join stays open");
await browser.close();
