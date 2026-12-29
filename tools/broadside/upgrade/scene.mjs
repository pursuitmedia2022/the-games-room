// usage: node bss.mjs out w h dpr t  name:a:b...
import { createRequire } from "node:module"; const { chromium } = createRequire(import.meta.url)("playwright");
const [out,w,h,d,t,...L]=process.argv.slice(2); const b=await chromium.launch();
await Promise.all(L.map(async(s)=>{const [n,a,c]=s.split(":"),p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:+d});p.on("pageerror",e=>console.log(n,e.message));p.on("console",m=>m.type()=="error"&&console.log(n,m.text()));
await p.goto("http://127.0.0.1:8790/?nobrief",{waitUntil:"load"});
const r=await p.evaluate(async([n,a,c,t])=>{const D=await import("/js/data/bsscenes.js");for(const k in D.WHEN)D.WHEN[k]=[n];document.body.className="ingame";document.body.innerHTML='<div id="q" class="b2-stage"></div>';const l=document.createElement("link");l.rel="stylesheet";l.href="/css/broadside.css";document.head.append(l);await new Promise(r=>l.onload=r);const {scenes}=await import("/js/lib/bsscene.js");const S=scenes(q);window.fin="playing";S.play("start",a,c,"Three hits in a row").then(v=>window.fin=v);await new Promise(r=>setTimeout(r,t*1000));return window.fin},[n,a,c,+t]);
await p.screenshot({path:`${out}-${n}.png`});console.log(n,r)}));await b.close();
