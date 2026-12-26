// node shot.cjs <folder with the pictures and font> <out dir> [1,2,..]  -> logo-1.png ..., 2560 x 1440, see-through
const {chromium}=require("playwright"),path=require("path"),fs=require("fs");(async()=>{const [,,dir,out,which="1,2,3,4"]=process.argv,b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:2});
await p.route("http://logo/**",r=>{const f=path.basename(new URL(r.request().url()).pathname);r.fulfill({path:f==="logos.html"?path.join(__dirname,f):path.join(dir,f)})});
for(const n of which.split(",")){await p.goto(`http://logo/logos.html?n=${n}`);await p.waitForFunction(()=>document.title==="ok");await p.screenshot({path:`${out}/logo-${n}.png`,omitBackground:true})}await b.close()})();
