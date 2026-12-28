# glow.py key...: a building painted with no ground gets a faint mirror and a warm pool of light under it
import sys
from PIL import Image,ImageFilter
import numpy as np
X,R=260,420;s=Image.new('RGB',(500*len(sys.argv[1:]),640),(10,8,10))
for n,k in enumerate(sys.argv[1:]):
  a=np.array(Image.open(f'/tmp/pg/img/g_{k}.png').convert('RGBA'));a[a[...,3]<14]=0;im=Image.fromarray(a);im=im.crop(im.getchannel('A').point(lambda v:255*(v>40)).getbbox());a=np.array(im);H,W=a.shape[:2]
  al=a[...,3]>120;low=H-1-np.argmax(al[::-1],0);o=np.zeros((H+R,W,4),'u1');yy=np.arange(H+R)
  for x in np.flatnonzero(al.any(0)):
    b=low[x];src=2*b-yy;ok=(yy>b)&(src>=0)&(yy-b<R)
    if b<H*.74:continue
    v=np.zeros((H+R,4),'u1');v[ok]=a[src[ok],x];d=(yy-b)/R;v[...,3]=(v[...,3]*np.clip(.38*(1-d),0,1)*(d>0)).astype('u1');o[:,x]=v
  g=Image.new('RGBA',(W+2*X,H+R));w,h=g.size;y,x=np.mgrid[0:h//4,0:w//4].astype('f4')*4
  r=np.sqrt(((x-w/2)/(w*.5))**2+((y-H+95)/330)**2);p=np.zeros(r.shape+(4,),'u1');p[...,:3]=(255,176,84);p[...,3]=(np.clip(1-r,0,1)**1.7*165).astype('u1')
  g.alpha_composite(Image.fromarray(p).resize((w,h),1));g.alpha_composite(Image.fromarray(o).filter(ImageFilter.GaussianBlur(5)),(X,0));g.alpha_composite(im,(X,0));g.save(f'/tmp/nb/p/o_{k}.png');print(k,W,H,g.size)
  g.thumbnail((490,630));s.paste(g,(n*500+5,5),g)
s.save('/tmp/nb/b.jpg')
