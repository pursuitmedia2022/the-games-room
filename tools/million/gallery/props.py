# Cuts the cut scenes' props (forklift, vacuum, gavel, glass case, wallet, moth, chandelier) out of their magenta sheet: run beside sheet.png
# (project files concepts/million/redesign/round-10/src; ElevenLabs flow 2Hzu3GgkFGDALjjFfirm). The auctioneer: tools/profile-chips/auctioneer.js.
from PIL import Image;import numpy as np
im=np.asarray(Image.open('sheet.png').convert('RGB')).astype(float)
for n,b in dict(p1=(30,40,392,290),p2=(388,18,835,290),p3=(850,88,1268,288),p4=(98,300,308,700),p5=(450,396,776,668),moth=(680,342,764,418),p6=(900,300,1232,700)).items():
  c=im[b[1]:b[3],b[0]:b[2]];k=np.minimum(c[...,0],c[...,2])-c[...,1];a=1-np.clip((k-40)/(235-40),0,1);bg=np.array([255,0,255.])
  A=np.maximum(a,.02)[...,None];f=np.clip((c-bg*(1-a[...,None]))/A,0,255);e=np.clip(np.minimum(f[...,0],f[...,2])-f[...,1]-(0 if n in('p6','p4') else 25),0,255);e=e*(n not in('p2',));f[...,0]-=e*.95;f[...,2]-=e
  a[a<.06]=0
  if n=='p6': m=f[...,2]>f[...,1]*.8; f[...,0]=np.where(m,np.minimum(f[...,0],f[...,1]*1.08),f[...,0])
  if n=='p5': a[:46,240:]=0
  o=Image.fromarray(np.dstack([f,a*255]).clip(0,255).astype(np.uint8),'RGBA');o=o.crop(o.getchannel('A').point(lambda v:255*(v>20)).getbbox());o=o.resize((o.width*2,o.height*2),Image.LANCZOS);o.save(n+'.png');print(n,o.size)
