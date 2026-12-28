const{chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log(e));await p.goto('http://localhost:8123/spr.html');await p.waitForFunction('window.ok',null,{timeout:90000});
fs.mkdirSync('spr',{recursive:true});const g=async(n,...a)=>fs.writeFileSync(`spr/${n}.png`,Buffer.from((await p.evaluate(a=>grab(...a),a)).split(',')[1],'base64'));
for(let i=0;i<16;i++)await g('c'+String(i).padStart(2,0),{look:-.09,yaw:i/16*Math.PI/2},i/16/.55,0,1,'',2.3,1.12,-.24,280);
for(let i=0;i<2;i++)await g('a'+i,{look:-.09,yaw:0},(i+.5)/7,2,1,'',2.3,1.12,-.24,280);
for(let i=0;i<14;i++)await g('t'+String(i).padStart(2,0),{look:-.09,yaw:0,tip:i/13,spin:i},i/14,1,1,'hull',2.3,2.3,0,200);
await g('rim',{tip:1},0,0,0,'rim',2.3,2.3,0,330);await g('hub',{tip:1},0,0,0,'hub',.36,.36,0,330);await g('ptr',{tip:1,pointer:1},0,0,0,'ptr',.4,.4,-.8,330);
await g('hull',{look:-.09,yaw:.2},.9,3,1,'hull',2.3,1.12,-.24,330);
for(let i=0;i<8;i++)await g('h'+i,{look:-.09,yaw:.2+i/8*Math.PI/2},i/8/.55*.5,3,1,'hull',2.3,1.12,-.24,250);
await b.close()})()
