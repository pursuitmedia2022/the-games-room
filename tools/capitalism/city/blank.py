import numpy as np
from PIL import Image
D='blk gut blk gut blk blk skid blk skid skid cool blk blk cool cool blk strip blk strip strip blk inf blk inf fin blk fin fin blk old old old blk blk bill blk blk bill blk bill'.split()
assert len(D)==40
cache={}
def face(d,s):
    if (d,s) in cache: return cache[d,s]
    im=np.asarray(Image.open(f't/glass-{d}-{s}.png').convert('RGB').resize({'p':(873,1180),'l':(1180,873),'c':(1180,1180)}[s])).astype('f4'); h,w=im.shape[:2]
    y,x=np.mgrid[0:h,0:w]; cy=.34 if s=='p' and d!='blk' else .5; r=np.hypot((x/w-.5)/.75,(y/h-cy)/.6); a=np.clip(1-r,0,1)*(.35 if d=='bill' else .16); c=np.array([255,236,180] if d=='bill' else [0,0,0])
    cache[d,s]=Image.fromarray((im*(1-a[...,None])+c*a[...,None]).astype('u1')); return cache[d,s]
for i,d in enumerate(D):
    c=i in(0,12,20,32); top=i<13 or 20<=i<33
    face(d,'c' if c else 'p' if top else 'l').save(f'f/glass-W{i}.png')
    r=(i+8)%40; s2='c' if c else 'l' if (i<12 or 20<i<32) else 'p'
    face(d,s2).save(f'f/glass-T{r}.png')
