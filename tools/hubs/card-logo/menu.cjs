// node menu.cjs <svg dir> <out dir>: the real home menu (served from site/ on 8787) with each idea swapped in, the card cut out
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch();
await Promise.all(fs.readdirSync(process.argv[2]).filter(f=>f.endsWith('.svg')).map(async f=>{
const p=await b.newPage({viewport:{width:1600,height:900},deviceScaleFactor:2});
await p.route('**/card-games.svg*',r=>r.fulfill({contentType:'image/svg+xml',body:fs.readFileSync(process.argv[2]+'/'+f,'utf8').replace('</style>','*{animation-play-state:paused!important}</style>')}));
await p.goto('http://127.0.0.1:8787/');await p.waitForTimeout(14000);
await p.screenshot({path:`${process.argv[3]}/m${f[0]}.png`});await p.close()}));await b.close()})()
