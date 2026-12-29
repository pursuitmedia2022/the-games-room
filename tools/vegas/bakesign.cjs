// Bakes the app's pictures of the Las Vegas welcome sign and the numbers css/vegas.css needs: node bakesign.cjs <picture folder> <css file>
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),http=require('http'),fs=require('fs'),D=__dirname+'/',O=process.argv[2],CSS=process.argv[3];(async()=>{
const s=http.createServer((q,r)=>{try{r.end(fs.readFileSync(D+q.url.slice(1)))}catch{r.statusCode=404;r.end()}}).listen(0);
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));await p.goto(`http://127.0.0.1:${s.address().port}/sign.html`);await p.evaluate(()=>ready);
const R=await p.evaluate(()=>{render('scat',5);const BX=130,BY=14,BW=1800,BH=1116,K=1200/BW,url=(k,q)=>k.toDataURL('image/webp',q),out={pics:{},items:[]};
const lay=f=>mk(1200,Math.round(BH*K),g=>{g.scale(K,K);g.translate(-BX,-BY);f(g)});
out.pics.sign=url(lay(g=>{g.globalAlpha=.6;g.translate(12,22);drawBlur(g,A.signS);g.translate(-12,-22);g.globalAlpha=1;g.drawImage(I['sign-off'],0,0)}),.88);
for(const c of[0,1])out.pics[c?'lit-gold':'lit-red']=url(lay(g=>J.sign.forEach((b,i)=>{if(b[3]!=c)return;const k=A.sbS[i];g.drawImage(k,b[0]-k.width/2,b[1]-k.height/2);const R=60*b[2];g.globalAlpha=.34;g.drawImage(c?A.halo:A.haR,b[0]-R,b[1]-R,2*R,2*R);g.globalAlpha=1})),.82);
// one object, turned the way it stands, with its shadow
const one=(im,w,rot,pad=26)=>{const h=w*im.height/im.width,c=Math.abs(Math.cos(rot)),n=Math.abs(Math.sin(rot)),W=w*c+h*n+2*pad,H=w*n+h*c+2*pad;const sh=blur(im,im.width*.05,.25,'brightness(0)');
 return{W,H,k:mk(Math.round(W*K),Math.round(H*K),g=>{g.scale(K,K);g.translate(W/2,H/2);const d=()=>{g.rotate(rot);g.scale(w/im.width,w/im.width);g.translate(-im.width/2,-im.height/2)};g.save();g.translate(8,14);d();g.globalAlpha=.45;drawBlur(g,sh);g.restore();d();g.drawImage(im,0,0)})}};
const place=(o,x,y)=>({left:(x-o.W/2-BX)/BW*100,top:(y-o.H/2-BY)/BH*100,width:o.W/BW*100});
SC.forEach((o,i)=>{const nm=o[0].slice(2),q=one(I[o[0]],o[3],0,18);out.pics[nm]=url(q.k,.88);const dx=o[1]-1024,dy=o[2]-600,n=Math.hypot(dx,dy),IN=300;out.items.push({nm,...place(q,o[1],o[2]),s:dx<0?-1:1,x:-dx/n*IN/q.W*100,y:-dy/n*IN/q.H*100,hx:dx/n*46/q.W*100,hy:dy/n*46/q.H*100})});
out.conf=CO.map(([x,y,c],i)=>({left:(x-BX)/BW*100,top:(y-BY)/BH*100,c:COL[c],k:i%4==3?'r':i%4==1?'d':'p'}));
const di=one(I['sign-dice'],236,0,20);out.pics.dice=url(di.k,.9);out.dice=place(di,1030,1003);
out.pics.spark=url(mk(160,160,g=>{g.globalAlpha=.9;g.drawImage(A.spark,0,0,160,160)}),.8);out.spark={left:(1021-150-BX)/BW*100,top:(180-150-BY)/BH*100,width:300/BW*100};return out});
for(const k in R.pics)fs.writeFileSync(`${O}/${k}.webp`,Buffer.from(R.pics[k].split(',')[1],'base64'));
const n=v=>+v.toFixed(2),pos=o=>`left: ${n(o.left)}%; top: ${n(o.top)}%; width: ${n(o.width)}%;`,C=20,pc=t=>n(t/C*100)+'%';
let css=fs.readFileSync(D+'vegas-head.css','utf8');
css+=`.vs-spark { ${pos(R.spark)} }\n.vs-dice { ${pos(R.dice)} }\n`;
R.items.forEach((o,i)=>{const s=o.s,b=.7+(i*5%12)*.03,near=.14,far=.06+.03*(i%4),at=(t,css)=>`${pc(t)} { ${css} }`;
 // Each 20 seconds: bursts out from behind the sign, hangs close to it, drifting only a little, and fades away (Kevin 2026-12-29: it went "way too far away from the logo"). Then the sign stands alone.
 const hid=`transform: translate(${n(o.x)}%, ${n(o.y)}%) rotate(${-140*s}deg) scale(.6);`;
 css+=`.vs-${o.nm} { ${pos(o)} animation-name: vs-${o.nm}; }\n@keyframes vs-${o.nm} { 0%, ${pc(b)} { ${hid} opacity: 0; animation-timing-function: cubic-bezier(.15,.6,.5,.92); } ${at(b+.08,'opacity: 1;')} ${at(b+.6,`transform: translate(${n(o.x*near)}%, ${n(o.y*near)}%); animation-timing-function: cubic-bezier(.3,.3,.7,1);`)} ${at(b+1,'opacity: 1; animation-timing-function: linear;')} ${pc(b+2.7)}, 100% { transform: translate(${n(-o.x*far)}%, ${n(-o.y*far)}%) rotate(${30*s}deg); opacity: 0; } }\n`});
R.conf.forEach((c,i)=>{css+=`.vs-conf i:nth-child(${i+1}) { left: ${n(c.left)}%; top: ${n(c.top)}%; ${c.k=='r'?`background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 26 60'%3E%3Cpath d='M13 4c14 6 14 8 0 13s-14 8 0 13s14 8 0 13s-14 8 0 13' fill='none' stroke='%23${c.c.slice(1)}' stroke-width='7' stroke-linecap='round'/%3E%3C/svg%3E") center / contain no-repeat; width: 1.5%; height: 5.4%;`:`background: ${c.c}; ${c.k=='d'?'width: 1.25%; height: 2%; border-radius: 50%;':'width: 1.15%; height: 3%;'}`} --r: ${(i*75)%360}deg; animation-duration: ${n(3+(i*7%5)*.45)}s; animation-delay: -${n(i*.7%3)}s; }\n`});
fs.writeFileSync(CSS,css);await b.close();s.close()})()
