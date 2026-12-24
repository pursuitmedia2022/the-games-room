const { chromium } = require("playwright"), fs = require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage();const base="http://127.0.0.1:8790/audio/";
const enc=`const enc=(chs)=>{const n=chs[0].length,i=new Int16Array(n*2);for(let k=0;k<n;k++){i[k*2]=Math.max(-1,Math.min(1,chs[0][k]))*32767;i[k*2+1]=Math.max(-1,Math.min(1,chs[1][k]))*32767}const u=new Uint8Array(i.buffer);let s="";for(let k=0;k<u.length;k+=32768)s+=String.fromCharCode(...u.subarray(k,k+32768));return btoa(s)};`;
const off=`const off=new OfflineAudioContext(2,44100*LEN,44100);off.resume=()=>Promise.resolve();window.AudioContext=function(){return off};`;
const run=async(n,len,code)=>{await p.goto(base);const r=await p.evaluate(new Function("return (async()=>{"+enc+off.replace("LEN",len)+code+"const r=await off.startRendering();return enc([r.getChannelData(0),r.getChannelData(1)])})()"));fs.writeFileSync("/tmp/el/now/"+n+".s16",Buffer.from(r,"base64"))};
for(const k of["haven","hall","jail","scandal","tax","tip"]){await p.goto(base);const r=await p.evaluate(new Function("return (async()=>{"+enc+`const m=await import("/js/lib/sfx-classic.js");const r=await m.renderAmb("${k}");return enc(r.ch)})()`));fs.writeFileSync("/tmp/el/now/bed-"+k+".s16",Buffer.from(r,"base64"))}
await run("card-hover",0.5,`await new Promise(r=>setTimeout(r,150));(await import("/js/lib/ambience.js")).cardFlick("hover");`);
await run("lc-draw",0.5,`(await import("/js/lib/lastcard.js")).sfx("draw");`);
const fr=`const t=await(await fetch("/js/games/final-reel.js")).text();const a=t.indexOf("let AC = null;"),z=t.indexOf("/* ---------- celebrations");`;
await run("fr-tick",0.4,fr+`new Function("globalSound",t.slice(a,z)+";sndTick()")(()=>true);`);
await run("fr-fanfare",4,fr+`new Function("globalSound","setTimeout",t.slice(a,z).replace("setTimeout(() => tone([523, 659, 784, 1046], 0.35, \\"triangle\\", 0.12), 650);","")+";sndFanfare()")(()=>true);`);
await run("curtain",1.2,`const t=await(await fetch("/js/lib/curtain.js")).text();const a=t.indexOf("let ac;"),z=t.indexOf("function ensure");new Function("soundOn",t.slice(a,z)+";swish(true)")(()=>true);`);
await b.close();console.log("ok")})();
