// SINCE 2026-12-28 the letters are the Phantom's signature (signature.py), so only the mask made here is still used.
// The live moving logo's pieces, "On the beat" (Kevin's pick 2026-12-26): node pieces.cjs <work folder> <site url>
// The work folder holds page.html, eye.json, cd.woff2 (the site's cinzel-decorative.woff2) and m/ (the 39 mask turns from turn.py; they are
// in the project files, concepts/sound-check/logo/moving/src/). Writes PNGs to <work folder>/out, then pieces.py turns them into webp.
const {chromium}=require("playwright"),fs=require("fs"),path=require("path");(async()=>{const[,,dir,url]=process.argv,out=path.join(dir,"out"),b=await chromium.launch(),p=await b.newPage();fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);
await p.route("**/_m/**",r=>r.fulfill({path:path.join(dir,new URL(r.request().url()).pathname.slice(4))}));await p.goto(url+"/_m/page.html");await p.waitForFunction(()=>document.title==="ok");
const save=(n,d)=>fs.writeFileSync(path.join(out,n+".png"),Buffer.from(d.slice(22),"base64"));
const L=await p.evaluate(()=>[["Sound",342],["Check",550]].flatMap(([w,y])=>word(w,458,198).map(o=>{
  const one=(im)=>{const k=cv(im.width/S,im.height/S),g=k.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(im,0,0,k.width,k.height);return k};const k=one(o.l.k),s=one(o.l.s);
  const d=k.getContext("2d").getImageData(0,0,k.width,k.height),W=k.width,H=k.height;let a=W,b=H,c=0,e=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d.data[(y*W+x)*4+3]>3){a=Math.min(a,x);c=Math.max(c,x+1);b=Math.min(b,y);e=Math.max(e,y+1)}
  const cut=(im)=>{const q=cv(c-a,e-b);q.getContext("2d").drawImage(im,-a,-b);return q.toDataURL()};
  return{pic:cut(k),lit:cut(s),box:[o.x-o.l.P+a,y-o.l.bl+b,c-a,e-b],at:[o.l.P+o.w/2-a,o.l.bl-b]}})));
L.forEach((l,i)=>{save("l"+i,l.pic);save("w"+i,l.lit)});fs.writeFileSync(path.join(out,"letters.json"),JSON.stringify(L.map(l=>[...l.box,...l.at].map(v=>Math.round(v*10)/10))));
// the mask on its own, turning for four seconds, with the blinking eye: 460 x 560 round its middle, at three quarters size
for(let i=0;i<120;i++)save("m"+String(i).padStart(3,"0"),await p.evaluate(t=>{c.width=345;c.height=420;X.setTransform(.75,0,0,.75,172.5,210);mask(0,0,530,-3+7*sin(t/DUR*TAU),{glow:0,open:blink(t,2.2)});return c.toDataURL()},i/30));
// the still logo, and the mask alone at full size for the film
for(const n of["still","mask"])save(n,await p.evaluate(n=>{c.width=n==="still"?1280:460;c.height=n==="still"?720:560;X.setTransform(1,0,0,1,0,0);if(n==="still"){for(const[w,y]of[["Sound",342],["Check",550]])for(const o of word(w,458,198))put(o,y);mask(1076,362,530,-3,{glow:0})}else mask(230,280,530,-3,{glow:0});return c.toDataURL()},n));
await b.close()})();
