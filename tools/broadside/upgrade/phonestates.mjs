// Broadside's screens with words or buttons on them, drawn straight away at any size: picker, hiding ships, special shots, a captain speaking, 8 and 6 players.
// usage: node phonestates.mjs <out prefix> <w> <h> [notch] [1 phone, 0 TV]   (web server for site/ on 8790; fonts in /tmp/ff6)
import { createRequire } from "node:module"; import fs from "node:fs"; const { chromium } = createRequire(import.meta.url)("playwright");
const [out,w,h,pad="0",lp="1"]=process.argv.slice(2), b=await chromium.launch(), c=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:2,hasTouch:lp==="1",isMobile:lp==="1",userAgent:lp==="1"?"Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/126 Mobile Safari/537.36":undefined}),p=await c.newPage(); p.on("pageerror",e=>console.log(e.message));
const fonts=fs.readdirSync("/tmp/ff6").map(f=>[f.replace(/\.\w+$/,""),"data:font/ttf;base64,"+fs.readFileSync("/tmp/ff5/"+f,"base64")]);
await p.goto("http://127.0.0.1:8790/?nobrief&nowelcome"); await p.waitForTimeout(800);
await p.evaluate(async([fonts,pad])=>{document.body.className="ingame";document.body.dataset.felt="lk-seaplay";document.querySelectorAll("body > *").forEach(x=>!x.matches("script,.topbar")&&(x.style.display="none"));
 for(const[a,u]of fonts)document.fonts.add(await new FontFace(a,`url(${u})`).load()); if(pad!=="0")document.body.style.paddingLeft=pad+"px";
 if(innerHeight<500)document.documentElement.classList.add("lphone"); document.documentElement.style.setProperty("--ih",innerHeight);
 for(const f of ["classic3","chips","landscape","broadside","phone-play"]) if(![...document.styleSheets].some(s=>(s.href||"").includes(f+".css"))){const l=document.createElement("link");l.rel="stylesheet";l.href=`/css/${f}.css`;document.head.append(l);await new Promise(r=>l.onload=r);}
 const{stage}=await import("/js/lib/bstage.js");const{rail}=await import("/js/lib/chrome3.js").catch(()=>({}));window.S=stage();const m=document.createElement("main"),d=document.createElement("div");m.append(d);document.body.append(m);d.append(S.el);
 const r=document.createElement("div");r.className="c3-rail";r.innerHTML='<div class="c3-cap l">ROUND 8</div><div class="c3-cap">ALL THAT NOISE AND NOBODY HIT A THING</div><div></div>';window.RR=r;d.append(r);
 window.all=["dregs","olga","wigglesworth","baguette","gouda","fondue","churro","buck"];window.nm=["Kevin","Annabelle","Dot","Christopher","Fran","Eli","Bea","Gus"];
 window.crew=(n,note)=>{const s={};all.slice(0,n).forEach((x,i)=>s[x]={id:x,right:i%2===1});S.cast(s);S.crew(all.slice(0,n).map((x,i)=>({p:{name:nm[i]},side:x,note,loaded:!note,ships:[{len:3,hits:0},{len:2,hits:0},{len:3,hits:1}]})));};
 window.btn=(l)=>S.acts.replaceChildren(Object.assign(document.createElement("div"),{className:"tg-actions",innerHTML:l.map((x,i)=>`<button class="btn tg-btn ${i?"alt":""}">${x}</button>`).join("")}));
 window.spec=(l)=>S.acts.replaceChildren(Object.assign(document.createElement("div"),{className:"b2-specials",innerHTML:l.map((x,i)=>`<button class="b2-special" aria-pressed="${!i}">${x}</button>`).join("")}));S.begin();},[fonts,pad]);
const shot=async n=>p.screenshot({path:`${out}-${n}.png`}),ev=f=>p.evaluate(f);
await ev(()=>{window.P=S.picker("Choose your captain","Tap one to meet them, tap again to sail");P.show("dregs",false);P.take("fondue","Christopher");void P.pick();});await p.waitForTimeout(3200);await shot("1pick");
await ev(()=>P.show("wigglesworth",false));await p.waitForTimeout(2800);await shot("2pick");await ev(()=>P.close());
await ev(()=>{crew(2,"Hiding ships");btn(["Ready, set sail","Shuffle ships"]);});await p.waitForTimeout(1500);await shot("3place");
await ev(()=>{crew(4,"");spec(["Broadside","Chain shot","Spyglass"]);});await p.waitForTimeout(1200);await shot("4special");
await ev(()=>{S.acts.replaceChildren();void S.say("dregs","Before the battle","Kevin");});await p.waitForTimeout(2600);await shot("5say");await p.waitForTimeout(2500);
await ev(()=>{crew(8,"Hiding ships");});await p.waitForTimeout(1300);await shot("6eight");
await ev(()=>{crew(6,"");void S.say("olga","Taking too long","Kevin",undefined,true);});await p.waitForTimeout(2200);await shot("7six");
await ev(()=>{S.hush();S.title(S.versusTitle("dregs","olga","Christopher","Annabelle"));});await p.waitForTimeout(1200);await shot("8vs");
await b.close();
