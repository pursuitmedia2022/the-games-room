// node shot.cjs <site url> <out dir>  -> logo-1.png ... logo-4.png, 2560 x 1440, see-through
const {chromium}=require("playwright"),path=require("path");(async()=>{const [,,url,out]=process.argv,b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:2});
await p.route("**/_logo/*",r=>r.fulfill({path:path.join(__dirname,path.basename(new URL(r.request().url()).pathname))}));
for(let n=1;n<=4;n++){await p.goto(`${url}/_logo/logos.html?n=${n}`);await p.waitForFunction(()=>document.title==="ok");await p.screenshot({path:`${out}/logo-${n}.png`,omitBackground:true})}await b.close()})();
