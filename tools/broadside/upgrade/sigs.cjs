// node sigs.cjs <opentype.js> <fonts> <out>: the eight captains' signatures as plain shapes; <id>.svg
const fs=require('fs'),[,,OT,FD,OUT]=process.argv,ot=require(OT);fs.mkdirSync(OUT,{recursive:true});
const P=(d,c,w=6,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`,F=(d,c)=>`<path d="${d}" fill="${c}"/>`,C=(x,y,r,c,w)=>w?`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`:`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`,G=(x,y,r,s,b)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${b}</g>`;
const star=c=>F('M0-20L5-7L19-6L8 3L12 16L0 9L-12 16L-8 3L-19-6L-5-7Z',c),Z=(x,y,s,c)=>G(x,y,-8,s,P('M-10-10H10L-10 10H10',c,6));
const S={
// a rum stain, and X marks the spot
dregs:['Capt. Dregs','RockSalt-Regular',62,'#7a1620','#3a2a1c',-5,(w,c,a)=>`<g opacity=".34">${C(w-30,-22,58,'#a4662a',7)}${C(w-26,-19,54,'#a4662a',2.5)}${C(w+44,30,5,'#a4662a')}${C(w+30,48,8,'#a4662a')}</g>`+P(`M4 44C${w*.2} 26 ${w*.4} 58 ${w*.62} 38`,a,5,'stroke-dasharray="16 13"')+P(`M${w*.7} 28l26 26m0-26l-26 26`,c,8)],
// as many loops as money can buy, and a crown
wigglesworth:['General Wigglesworth','PinyonScript-Regular',104,'#1c3f94','#b88a24',-3,(w,c,a)=>P(`M${w*.96} 8C${w*1.07} 34 ${w*.8} 58 ${w*.5} 44S${w*.08} 30 ${w*.1} 52S${w*.36} 78 ${w*.5} 56S${w*.86} 40 ${w*.94} 62`,c,3.4)+G(-20,-66,-10,.85,F('M-26 14L-30-14L-14-2L0-22L14-2L30-14L26 14Z',a)+C(-30,-18,4.5,a)+C(0,-27,4.5,a)+C(30,-18,4.5,a))],
// a tulip at the end, and the holes from his cheese
gouda:['van Gouda','KaushanScript-Regular',98,'#d4600a','#c9202c',-4,(w,c,a)=>P(`M6 34C${w*.35} 18 ${w*.7} 48 ${w+6} 22`,'#e8b21c',13)+[[w*.2,30,3.4],[w*.42,31,4.2],[w*.63,34,3],[w*.84,30,4]].map(b=>C(b[0],b[1],b[2],'#8c5a06')).join('')+G(w+38,-34,12,1,P('M0 0C2 22 -4 40 -10 60','#3f8f3a',6)+F('M-4 34C-24 24 -28 8 -26 0C-12 6 -4 18 -4 34Z','#3f8f3a')+F('M-18-4C-22-24 -18-38 -16-42L-7-28L0-44L7-28L16-42C18-38 22-24 18-4C10 6 -10 6 -18-4Z',a))],
// one flourish that is really a baguette
baguette:['Baron de Baguette','MonsieurLaDoulaise-Regular',92,'#2a47a8','#c98a34',-4,(w,c,a)=>P(`M${w*.16} 46C${w*.4} 34 ${w*.7} 34 ${w*.94} 44`,'#a8661c',22)+P(`M${w*.16} 45C${w*.4} 33 ${w*.7} 33 ${w*.94} 43`,'#e0a24a',16)+[.28,.4,.52,.64,.76].map(k=>P(`M${w*k-9} 32L${w*k+9} 44`,'#fbe3b0',5)).join('')],
// shouted, with stars and three stripes
buck:['BUCK THUNDER','PermanentMarker-Regular',74,'#26345f','#c4202c',-3,(w,c,a)=>[0,1,2].map(i=>P(`M${w*.02+i*22} ${26+i*13}H${w*.98-i*30}`,a,7)).join('')+G(-26,-28,-8,1.1,star(a))+G(w+30,-32,10,1.1,star(a))],
// falls asleep before the end
churro:['Don Churro','MrDeHaviland-Regular',150,'#b8181c','#c98a1c',-2,(w,c,a)=>P(`M${w-6}-6C${w+20}-10 ${w+36} 8 ${w+56} 10S${w+84} 40 ${w+104} 40H${w+150}`,c,4)+Z(w+72,-18,.7,a)+Z(w+100,-48,.95,a)+Z(w+136,-84,1.25,a)],
// carved with an axe that is still in it
olga:['OLGA!','CaesarDressing-Regular',120,'#1f6a66','#6a4a2a',-4,(w,c,a)=>P(`M0 34L${w*.24} 26L${w*.5} 38L${w*.76} 27L${w} 36`,c,8)+G(w+44,-20,24,1,P('M0-52V66',a,10)+F('M4-54C34-66 54-48 58-22C40-24 20-22 4-10Z','#8b98a4')+P('M55-48C61-38 61-30 58-22','#dfe8ee',4))],
// dotted with an edelweiss, dripping
fondue:['Heidi Fondue','EmilysCandy-Regular',88,'#a01c2a','#e8b21c',-3,(w,c,a)=>F(`M0 22C${w*.3} 12 ${w*.7} 12 ${w} 22C${w+6} 30 ${w-2} 34 ${w-8} 34V${52}C${w-8} 62 ${w-24} 62 ${w-24} 52V34H${w*.7}V${64}C${w*.7} 76 ${w*.7-18} 76 ${w*.7-18} 64V36H${w*.34}V${48}C${w*.34} 58 ${w*.34-16} 58 ${w*.34-16} 48V34H8C-4 34 -4 24 0 22Z`,a)+G(w+46,-46,0,1,[0,45,90,135,180,225,270,315].map(r=>`<ellipse cy="-15" rx="6.500" ry="13" fill="#fff" stroke="#c9b48a" stroke-width="1.500" transform="rotate(${r})"/>`).join('')+C(0,0,7.5,a))]};
const J={};for(const [id,[t,f,z,c,a,r,d]] of Object.entries(S)){const F0=(b=>ot.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)))(fs.readFileSync(`${FD}/${f}.ttf`)),p=F0.getPath(t,0,0,z),b=p.getBoundingBox(),w=b.x2,path=p.toPathData(1);
 const body=`<g transform="rotate(${r})">${d(w,c,a).replace(/^/,'')}<path d="${path}" fill="${c}" stroke="${c}" stroke-width="${/Pinyon|Monsieur|Haviland/.test(f)?2.2:0}"/></g>`,x0=Math.min(-60,b.x1-40),y0=Math.min(b.y1,-110)-40-(r<0?w*Math.sin(-r*Math.PI/180):0),W=w+230,H=-y0+110;
 fs.writeFileSync(`${OUT}/${id}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0.toFixed(0)} ${y0.toFixed(0)} ${W.toFixed(0)} ${H.toFixed(0)}" width="${W.toFixed(0)}" height="${H.toFixed(0)}">${body}</svg>`);J[id]=[Math.round(W),Math.round(H)]}
fs.writeFileSync(OUT+'/sizes.json',JSON.stringify(J));
