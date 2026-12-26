// Press Play with logins switched on (run `npm run dev` with --var SIGNUPS_PER_HOUR:1000 first): only signed-in screens get in, names come from the
// login and not from the page, and nonsense from one screen can't upset a table. Usage: node tests/onlinelogin.mjs http://127.0.0.1:8787
import { createRequire } from "node:module";
const WS = createRequire(import.meta.url)("ws");
const base = process.argv[2] || "http://127.0.0.1:8787", at = `t${Date.now()}`, errors = [], check = (ok, what) => { if (!ok) errors.push(what); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), name = (s) => `${s}${Math.random().toString(36).slice(2, 8)}`;
async function login(u) {
  const r = await fetch(base + "/api/signup", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ username: u, email: `${u}@example.com`, password: "longenough1", adult: true }) });
  check(r.ok, `sign-up ${r.status}`); return (r.headers.get("set-cookie") || "").split(";")[0];
}
function join(cookie, query) {
  const ws = new WS(`${base.replace("http", "ws")}/api/online/one-take/ws?${new URLSearchParams(query)}`, { headers: cookie ? { cookie } : {} }), me = { ws, got: [], status: 0, last: (t) => me.got.filter((m) => m.t === t).at(-1) };
  ws.on("message", (m) => me.got.push(JSON.parse(m))); ws.on("unexpected-response", (_, r) => { me.status = r.statusCode; }); ws.on("error", () => {}); ws.on("close", () => { me.shut = true; }); return me;
}
const u1 = name("ann"), u2 = name("bea"), [c1, c2] = await Promise.all([login(u1), login(u2)]);
const none = join("", { v: at }), a = join(c1, { v: at, name: "Somebody Else", icon: "nonsense", color: "red" }); await sleep(700); const b = join(c2, { v: at }), other = join(c2, { v: at + "x" });
await sleep(1200);
check(none.status === 401, `without a login: ${none.status}`);
check(a.last("table")?.seats.length === 2, "Ann and Bea didn't meet"); check(other.last("table")?.seats.length === 1, "another version of the game shouldn't meet them");
check(a.last("table")?.seats.map((s) => s.name.toLowerCase()).join() === `${u1},${u2}`.slice(0, 99) || a.last("table")?.seats.every((s, i) => [u1, u2][i].startsWith(s.name.toLowerCase())), `names ${JSON.stringify(a.last("table")?.seats)}`);
check(a.last("table")?.seats.every((s) => /^--p[1-8]$/.test(s.color) && s.icon !== "nonsense"), "colours or characters");
a.ws.send('{"t":"now"}'); await sleep(300);
const g = b.last("go"); check(g?.seats.length === 6 && g.seats.filter((s) => s.cpu).length === 4, "six seats, four computers"); check(new Set(g?.seats.map((s) => s.color)).size === 6, "six colours");
for (const junk of ["{", "null", "[]", '{"t":"s"}', '{"t":"s","k":5}', '{"t":"now"}', "x".repeat(9000)]) b.ws.send(junk);
a.ws.send(JSON.stringify({ t: "s", k: "one", v: { i: 2 }, w: 5000 })); await sleep(200); check(b.last("in")?.k === "one" && !("v" in b.last("in")) && !b.last("r"), "an answer should stay secret until everybody has finished");
b.ws.send(JSON.stringify({ t: "s", k: "one", v: { i: 3 } })); b.ws.send(JSON.stringify({ t: "s", k: "one", v: { i: 0 } })); await sleep(200);
check(JSON.stringify(a.last("r")) === JSON.stringify(b.last("r")) && b.last("r").vals[1].i === 3, `results differ: ${JSON.stringify(a.last("r"))} ${JSON.stringify(b.last("r"))}`);
const thief = join(c2, { table: g.table, key: "guess" }); await sleep(300); check(thief.last("lost") && thief.shut, "a seat was given to somebody without its key");
a.ws.send(JSON.stringify({ t: "s", k: "two", v: null, w: 1000 })); await sleep(1300); check(a.last("r")?.k === "two" && !a.last("r").gone.length, "being late once is forgiven");
a.ws.send(JSON.stringify({ t: "s", k: "three", v: null, w: 1000 })); await sleep(1300); check(a.last("r")?.gone.join() === "1", "late twice: the computer should take over"); check(b.shut, "the late one should have been told");
for (const x of [a, other]) x.ws.close();
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("Press Play with logins: all good");
