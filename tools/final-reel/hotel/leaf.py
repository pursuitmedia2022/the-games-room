import numpy as np,sys
from PIL import Image as I,ImageFilter as Fl
A=float(sys.argv[1]) if len(sys.argv)>1 else .2
W,H=1920,1080;Y,X=np.mgrid[0:H,0:W]
d=np.hypot((X-1400)/1500,(Y-540)/900).clip(0,1)[...,None]
c0,c1,c2=[np.array(c,float) for c in ((24,80,68),(14,54,46),(6,28,23))]
base=np.where(d<.5,c0+(c1-c0)*d*2,c1+(c2-c1)*(d-.5)*2)
r=np.random.RandomState(3);n=sum(np.asarray(I.fromarray((r.rand(H//s+2,W//s+2)*255).astype('u1')).resize((W,H),I.BICUBIC),float)/255*w for s,w in ((90,.35),(24,.3),(6,.2),(2,.15)))
leaf=(.5+.9*(n-.18)).clip(.35,1.15)
gold=np.array((236,192,104),float)
for k in 'scallops fans towers circles chevrons feathers'.split():
    m=np.asarray(I.open(f'm-{k}.png').convert('L'),float)/255
    a=(m*leaf*A*(1.15-.5*d[...,0])).clip(0,1)[...,None]
    o=base*(1-a)+gold*a+(r.rand(H,W,1)-.5)*3
    I.fromarray(o.clip(0,255).astype('u1')).save(f'bg-{k}.webp',quality=84,method=6)
