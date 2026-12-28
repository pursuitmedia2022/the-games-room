# 1 of 2: the overhead paintings, the dancers and the moving logo, cut into sprites for dance.html. usage, in this folder: mkdir a; python3 cut.py; python3 cut2.py   (a/ is not kept in the repo)
import numpy as np
from PIL import Image
import os; W=os.path.dirname(os.path.abspath(__file__)); SITE=W+'/../../../site/brand/capitalism/'; CS='/mnt/project-files/concepts/capitalism/'
R=CS+'dance/src/raw'; S=SITE
box=lambda i:i.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox()
def save(i,n,m): i=i.crop(box(i)); i.thumbnail((m,m),Image.LANCZOS); i.save(f'a/{n}.png'); return i.size
g=Image.open(R+'/gems.png').convert('RGBA'); N='dia eme rub sap pear marq coin pearl coupe bar note cush'.split()
al=np.asarray(g.getchannel('A'))>40
def runs(v):
    d=np.flatnonzero(np.diff(np.r_[0,v.astype(int),0])); return [(a,b) for a,b in zip(d[::2],d[1::2]) if b-a>40]
k=0
for a,b in runs(al.sum(1)>3):
    for c,d in runs(al[a:b].sum(0)>3): print(N[k],save(g.crop((c-3,a-3,d+3,b+3)),N[k],260)); k+=1
assert k==12
p=Image.open(R+'/plumes.png').convert('RGBA'); al=np.asarray(p.getchannel('A'))>60; n=0
r=sorted(sorted(runs(al.sum(0)>2),key=lambda q:q[0]-q[1])[:3]); print(r)
for (a,b),nm in zip(r,('plume','fan','gold')): print(nm,save(p.crop((max(0,a-12),0,min(p.width,b+12),p.height)),nm,900))
for n in ('diamond','pool'):
    i=Image.open(f'{R}/{n}.png').convert('RGBA'); b=box(i); print(n,b); c=((b[0]+b[2])//2,(b[1]+b[3])//2); h=max(b[2]-b[0],b[3]-b[1])//2+6; q=Image.new('RGBA',(2*h,2*h)); q.paste(i,(h-c[0],h-c[1])); q.resize((1500,1500),Image.LANCZOS).save(f'a/{n}.png')
for n in 'tiffany rex harry chip duchess judy max rhett butler showgirl hoofer swimmer'.split(): Image.open(S+f'film/{n}.webp').save(f'a/{n}.png')
for n in ('duchess','tiffany','banker'):
    i=Image.open(CS+f'cut-scenes/src/t/{n}_0.png').convert('RGBA'); print(n,i.size,box(i)); i.save(f'a/{n}-big.png')
m=Image.open(CS+'logo-greedwich/live/moving.webp')
for f in range(m.n_frames): m.seek(f); m.convert('RGBA').save(f'a/logo{f:02d}.png')
