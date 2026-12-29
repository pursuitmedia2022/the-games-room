// Redraws the icon pictures from icon-src.svg. Run from the repo root: node android-phone/assets-src/make-icons.cjs
const {chromium}=require('playwright'),fs=require('fs');(async()=>{
const src=fs.readFileSync('android-phone/assets-src/icon-src.svg','utf8');
const g=src.slice(src.indexOf('<g transform="translate(36'),src.lastIndexOf('</svg>')); // the dice
const grad=src.match(/<radialGradient[\s\S]*?<\/radialGradient>/)[0];
const svg=(vb,inner)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="100%" height="100%">${inner}</svg>`;
// adaptive layers are 108dp with the middle 72dp showing; dice at 256*? : 184px wide of 256 -> want about 70% of the visible 72dp
const k=(0.78*72/108*256)/184;
const jobs=[['res/drawable-nodpi/icon_front.png',432,svg('0 0 256 256',`<g transform="translate(128 128) scale(${k}) translate(-128 -128)">${g}</g>`)],
['res/drawable-nodpi/icon_back.png',432,svg('0 0 256 256',`<defs>${grad}</defs><rect width="256" height="256" fill="url(#tg)"/>`)],
['res/mipmap-xxxhdpi/ic_launcher.png',192,src],['res/mipmap-xhdpi/ic_launcher.png',96,src]];
const b=await chromium.launch();for(const[f,n,s]of jobs){const p=await b.newPage({viewport:{width:n,height:n}});await p.setContent(`<style>body{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${s}`);await p.screenshot({path:'android-phone/'+f,omitBackground:true});}
const p=await b.newPage({viewport:{width:432,height:432}});const u=f=>'data:image/png;base64,'+fs.readFileSync('android-phone/res/drawable-nodpi/'+f).toString('base64');
await p.setContent(`<body style="margin:0;background:#fff"><img src="${u('icon_back.png')}" style="position:absolute;clip-path:circle(144px)"><img src="${u('icon_front.png')}" style="position:absolute;clip-path:circle(144px)">`);await p.screenshot({path:'/tmp/icon-preview.png'});await b.close()})()
