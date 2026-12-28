# 2 of 2: the nine front-on sets, the prop sheet and the tycoons turned 11 ways. Run after cut.py.
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
from scipy import ndimage
import os; W=os.path.dirname(os.path.abspath(__file__)); SITE=W+'/../../../site/brand/capitalism/'; CS='/mnt/project-files/concepts/capitalism/'
R=CS+'dance/src/raw/round-2'; T=CS+'cut-scenes/src/t/'; F=SITE+'film/'
box=lambda i:i.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox()
def plain(i):
    # Rhett's little red sign loses its lettering
    a=np.asarray(i).astype(int).copy(); r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3]; red=(r>170)&(g<70)&(b<80)&(al>200); lab,n=ndimage.label(red); red=lab==(1+np.argmax(np.bincount(lab.ravel())[1:])) if n else red
    ys,xs=np.nonzero(red)
    if len(xs)<30: return i
    x0,x1=np.percentile(xs,[.5,99.5]).astype(int); y0,y1=np.percentile(ys,[.5,99.5]).astype(int); s=a[y0:y1+1,x0:x1+1]; m=red[y0:y1+1,x0:x1+1]
    for row,k in zip(s,m):
        q=np.flatnonzero(k)
        if len(q)<4: continue
        c=np.median(row[q],axis=0); z=np.arange(len(row)); w=(z>=q[0])&(z<=q[-1])&(~k); row[w]=c
    return Image.fromarray(a.astype('uint8'))
def st(n): i=Image.open(f'{R}/{n}.png').convert('RGBA'); i.save(f'a/set-{n}.png')
def big(a):
    n,d=a; i=Image.open(f'{T}{n}_{d}.png').convert('RGBA'); i=plain(i) if n=='rhett' else i; i.resize((480,549),Image.LANCZOS).save(f'a/{n}@{d}.png')
if __name__=='__main__':
    p=Image.open(R+'/props.png').convert('RGBA'); w,h=p.size
    for k,n in enumerate('rocket storey throne card shell moon'.split()):
        c=p.crop((k%3*w//3,k//3*h//2,(k%3+1)*w//3,(k//3+1)*h//2)); c=c.crop(box(c)); c.save(f'a/{n}.png'); print(n,c.size)
    for n in ('train','bottle','tower','scraper'): Image.open(F+n+'.webp').convert('RGBA').save(f'a/{n}.png')
    q=Image.open('a/rhett.png').convert('RGBA'); fw=q.width//12
    for k in range(12): c=q.crop((k*fw,0,k*fw+fw,q.height)); q.paste(plain(c),(k*fw,0))
    q.save('a/rhett.png')
    N='tiffany rex harry chip duchess judy max rhett banker'.split()
    with ProcessPoolExecutor(4) as e: list(e.map(st,'tiffany harry duchess chip judy rex max rhett finale'.split())); list(e.map(big,[(n,d) for n in N for d in range(-35,36,7)]))
