const {chromium}=require("playwright"),fs=require("fs");(async()=>{const[,,n,out,times]=process.argv,b=await chromium.launch(),p=await b.newPage();p.on("pageerror",e=>console.log(String(e)));
await p.route("**/_m/**",r=>r.fulfill({path:"/tmp/w/mv/"+new URL(r.request().url()).pathname.slice(4)}));
await p.goto("http://127.0.0.1:8787/_m/page.html"+(n==3?"?s":""));await p.waitForFunction(()=>document.title==="ok");fs.mkdirSync(out,{recursive:true});
const T=times?times.split(",").map(Number):[...Array(120)].map((_,i)=>i/30);for(let i=0;i<T.length;i++){const d=await p.evaluate(([n,t])=>{frame(n,t);return c.toDataURL("image/jpeg",.93)},[n,T[i]]);fs.writeFileSync(`${out}/${String(i).padStart(3,"0")}.jpg`,Buffer.from(d.slice(23),"base64"))}await b.close()})();
