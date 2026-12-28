# Like glass.py, for things in rows: python3 grid.py sheet names(reading order) out
import sys,numpy as np
from PIL import Image
from scipy import ndimage as N
src,names,out=sys.argv[1],sys.argv[2].split(','),sys.argv[3]
im=Image.open(src).convert('RGB');im=im.resize((im.width*2,im.height*2),3);a=np.asarray(im).astype(np.float32)
bg=np.median(np.concatenate([a[:12].reshape(-1,3),a[-12:].reshape(-1,3)]),0);d=a-bg
al=np.max(np.where(d>0,d/(255-bg),-d/np.maximum(bg,14)),2);dist=np.abs(d).max(2);al*=np.clip((dist-7)/10,0,1)
l,n=N.label(N.binary_dilation(dist>16,iterations=6));bx=N.find_objects(l)
b=sorted(range(n),key=lambda i:-(bx[i][0].stop-bx[i][0].start)*(bx[i][1].stop-bx[i][1].start))[:len(names)]
b.sort(key=lambda i:(round((bx[i][0].start+bx[i][0].stop)/2/400),bx[i][1].start))
for i,nm in zip(b,names):
    s=bx[i];A=al[s]*(l[s]==i+1);S=a[s]
    if '--solid' in sys.argv: A=np.where(N.binary_fill_holes(A>.05),np.maximum(A,np.clip(dist[s]/24,0,1)),A);A=np.where(N.binary_erosion(N.binary_fill_holes(A>.05),iterations=4),1,A)
    C=np.where(A[...,None]>.004,bg+(S-bg)/np.maximum(A,.004)[...,None],255).clip(0,255)
    o=Image.fromarray(np.dstack([C,A*255]).round().astype('uint8'),'RGBA');o=o.crop(o.getchannel('A').point(lambda v:255*(v>12)).getbbox());o.save(f'{out}/{nm}.png');print(nm,o.size)
