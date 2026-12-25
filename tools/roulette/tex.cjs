// draws every flat print: the table layouts and the wheel head
const {chromium}=require('playwright');const fs=require('fs');
const W=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const RED=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.setContent('<link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;900&family=Marcellus&family=Limelight&family=Open+Sans:wght@700;800&display=block"><p style="font:900 20px Cinzel">1</p><p style="font:700 20px Marcellus">1</p><p style="font:400 20px Limelight">1</p><p style="font:800 20px Open Sans">1</p>',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
const out=await p.evaluate(([W,RED])=>{const col=n=>n==0?'g':RED.includes(n)?'r':'b',C={r:'#b80d22',b:'#0b0b0d',g:'#0d7a3c'},R={};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
// wheel head, seen from above; radius 1024 = r .70
{const[c,x]=mk(2048,2048);x.translate(1024,1024);const k=1024/.70,s=2*Math.PI/37;
W.forEach((n,i)=>{const a=i*s-Math.PI/2;x.fillStyle=C[col(n)];x.beginPath();x.arc(0,0,1024,a-s/2,a+s/2);x.arc(0,0,.40*k,a+s/2,a-s/2,true);x.fill();
x.save();x.rotate(i*s);x.translate(0,-.628*k);x.fillStyle='#fff8e8';x.font='800 92px "Open Sans"';x.textAlign='center';x.textBaseline='middle';x.fillText(n,0,4);x.restore()});
x.strokeStyle='#d9ab55';x.lineWidth=7;for(let i=0;i<37;i++){x.save();x.rotate((i+.5)*s);x.beginPath();x.moveTo(0,-.56*k);x.lineTo(0,-1024);x.stroke();x.restore()}
R.wheel=c.toDataURL()}
// flat layout. 14.0 x 5.15 units, 280px a unit
const flat=(o)=>{const U=280,w=14.4*U,RH=o.rh,D=o.d,h=(3*RH+2*D+.4)*U,[c,x]=mk(w,h);x.fillStyle=o.felt;x.fillRect(0,0,w,h);x.translate(.2*U,.2*U);
const big=o.big||1;const G=o.gold,box=(X,Y,A,B,f)=>{if(f){x.fillStyle=f;x.fillRect(X*U,Y*U,A*U,B*U)}x.strokeStyle=G;x.lineWidth=9;x.strokeRect(X*U,Y*U,A*U,B*U)};
const t=(s,X,Y,z,f=o.ink,ls=0)=>{x.fillStyle=f;z*=big;x.font=`${o.wt} ${z}px "${o.font}"`;x.letterSpacing=ls+'px';x.textAlign='center';x.textBaseline='middle';x.fillText(s,X*U+ls/2,Y*U+z*.03)};
x.beginPath();x.moveTo(1*U,0);x.lineTo(.35*U,0);x.lineTo(0,RH*1.5*U);x.lineTo(.35*U,RH*3*U);x.lineTo(1*U,RH*3*U);x.closePath();x.fillStyle=C.g;x.fill();x.strokeStyle=G;x.lineWidth=9;x.stroke();t('0',.58,RH*1.5,190,'#fff8e8');
for(let n=1;n<=36;n++){const X=1+Math.floor((n-1)/3),Y=(2-(n-1)%3)*RH;box(X,Y,1,RH,C[col(n)]);x.strokeStyle='rgba(240,205,130,.4)';x.lineWidth=3;x.strokeRect((X+.07)*U,(Y+.07)*U,.86*U,(RH-.14)*U);t(n,X+.46,Y+RH*.41,138,'#fff8e8')}
for(let i=0;i<3;i++){box(13,i*RH,1,RH,o.box);t('2 to 1',13.5,i*RH+RH/2,78,o.ink)}
['1st 12','2nd 12','3rd 12'].forEach((s,i)=>{box(1+i*4,3*RH,4,D,o.box);t(s,3+i*4,3*RH+D/2,125,o.ink,6)});
['1 to 18','EVEN','','','ODD','19 to 36'].forEach((s,i)=>{const Y=3*RH+D;box(1+i*2,Y,2,D,o.box);if(s)t(s,1.78+i*2,Y+D/2,s.length>5?88:104,o.ink,2);else{x.save();x.translate((2+i*2)*U,(Y+D/2)*U);x.beginPath();x.moveTo(-.62*U,0);x.lineTo(0,-.33*U);x.lineTo(.62*U,0);x.lineTo(0,.33*U);x.closePath();x.fillStyle=i==2?C.r:C.b;x.fill();x.strokeStyle=G;x.lineWidth=9;x.stroke();x.restore()}});
return c.toDataURL()};
R.boardA=flat({rh:1.38,d:1.0,felt:'#06402c',box:'#084a33',gold:'#e8bd62',ink:'#ffe9b8',font:'Cinzel',wt:900});
R.boardB=flat({rh:1.62,d:1.05,felt:'#0f2f5c',box:'#123768',gold:'#edc873',ink:'#ffeebf',font:'Marcellus',wt:700,big:1.12});
{const[c,x]=mk(2400,360);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#e8bd62';x.font='900 190px Cinzel';x.letterSpacing='34px';x.fillText('THE GAMES ROOM',1217,190);x.fillRect(120,40,2160,6);x.fillRect(120,318,2160,6);R.logo=c.toDataURL()}
{const U=200,cw=1.9,dw=1.15,w=8.4*U,h=14.4*U,[c,x]=mk(w,h);x.fillStyle='#06402c';x.fillRect(0,0,w,h);x.translate(.2*U,.2*U);const G='#e8bd62';
const bx=(X,Y,A,B,f)=>{x.fillStyle=f;x.fillRect(X*U,Y*U,A*U,B*U);x.strokeStyle=G;x.lineWidth=7;x.strokeRect(X*U,Y*U,A*U,B*U)},tt=(s,X,Y,z,rot,f='#fff8e8')=>{x.save();x.translate(X*U,Y*U);if(rot)x.rotate(Math.PI/2);x.font=`900 ${z}px Cinzel`;x.fillStyle=f;x.textAlign='center';x.textBaseline='middle';x.fillText(s,0,z*.04);x.restore()};
bx(0,0,3*cw,1,C.g);tt('0',1.5*cw,.5,130);for(let n=1;n<=36;n++){const X=((n-1)%3)*cw,Y=1+Math.floor((n-1)/3);bx(X,Y,cw,1,C[col(n)]);tt(n,X+cw*.42,Y+.5,130)}
for(let i=0;i<3;i++){bx(i*cw,13,cw,1,'#084a33');tt('2 to 1',(i+.5)*cw,13.5,80,0,'#ffe9b8')}
['1st 12','2nd 12','3rd 12'].forEach((s,i)=>{bx(3*cw,1+i*4,dw,4,'#084a33');tt(s,3*cw+dw/2,3+i*4,125,1,'#ffe9b8')});
['1 to 18','EVEN','','','ODD','19 to 36'].forEach((s,i)=>{const X=3*cw+dw,Y=1+i*2;bx(X,Y,dw,2,i==2?C.r:i==3?C.b:'#084a33');tt(s||(i==2?'RED':'BLACK'),X+dw/2,Y+1,85,1,'#ffe9b8')});R.phone=c.toDataURL()}
// round layout, 4096 = 2.0 radius either side
{const S=4096,[c,x]=mk(S,S),k=S/2/2.0,s=2*Math.PI/37;x.fillStyle='#07382c';x.fillRect(0,0,S,S);x.translate(S/2,S/2);const G='#eec46c';
const arc=(r0,r1,a0,a1,f)=>{x.beginPath();x.arc(0,0,r1*k,a0,a1);x.arc(0,0,r0*k,a1,a0,true);x.closePath();x.fillStyle=f;x.fill();x.strokeStyle=G;x.lineWidth=8;x.stroke()};
W.forEach((n,i)=>{const a=i*s-Math.PI/2;arc(1.1,1.5,a-s/2,a+s/2,C[col(n)]);x.fillStyle='#fff8e8';x.font='400 142px Limelight';x.textAlign='center';x.textBaseline='middle';x.fillText(n,Math.cos(a)*1.3*k,Math.sin(a)*1.3*k+6)});
const O=[['EVEN',0],['1ST 12',0],['2ND 12',0],['3RD 12',0],['ODD',0],['19 TO 36',0],['BLACK','b'],['ROW 3',0],['ROW 2',0],['ROW 1',0],['RED','r'],['1 TO 18',0]],q=2*Math.PI/12;
O.forEach(([l,f],i)=>{const a=i*q-Math.PI/2-1.5*q+q/2;arc(1.55,1.86,a-q/2+.012,a+q/2-.012,f?C[f]:'#0a4a39');
// lettering bent round the ring, upright in the bottom half too
const m=((a%(2*Math.PI))+2*Math.PI)%(2*Math.PI),low=m>.02&&m<Math.PI-.02;x.font=(l.length>7?'400 82px':'400 116px')+' Limelight';x.fillStyle='#ffe9b8';x.textAlign='center';x.textBaseline='middle';const w=[...l].map(ch=>x.measureText(ch).width+14),tot=w.reduce((A,B)=>A+B,0);let u=-tot/2;const r=1.705*k;[...l].forEach((ch,j)=>{const mid=u+w[j]/2;u+=w[j];const th=a+(low?-1:1)*mid/r;x.save();x.rotate(th);x.translate(r,0);x.rotate(low?-Math.PI/2:Math.PI/2);x.fillText(ch,0,4);x.restore()})});
for(const r of[1.075,1.525,1.89]){x.beginPath();x.arc(0,0,r*k,0,7);x.strokeStyle=G;x.lineWidth=12;x.stroke()}
R.ring=c.toDataURL()}
return R},[W,RED]);for(const k in out)fs.writeFileSync(k+'.png',Buffer.from(out[k].split(',')[1],'base64'));await b.close()})()
