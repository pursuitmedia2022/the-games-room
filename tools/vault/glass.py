# Cuts crystal trophies off a flat dark green sheet and keeps the glass see-through: each pixel becomes the least solid colour that gives the same picture over that green.
import sys,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as N
def cut(src,names,out,size=640):
    im=Image.open(src).convert('RGB').filter(ImageFilter.MedianFilter(3)) if 0 else Image.open(src).convert('RGB')
    im=im.resize((im.width*2,im.height*2),3);a=np.asarray(im).astype(np.float32)
    bg=np.median(np.concatenate([a[:12].reshape(-1,3),a[-12:].reshape(-1,3)]),0)
    d=a-bg;al=np.max(np.where(d>0,d/(255-bg),-d/np.maximum(bg,14)),2)
    dist=np.abs(d).max(2);al=al*np.clip((dist-7)/10,0,1)
    m=N.binary_dilation(dist>16,iterations=5);l,n=N.label(m);sz=N.sum(m,l,range(1,n+1))
    # split into columns
    big=[i+1 for i in np.argsort(sz)[::-1] if sz[i]>sz.max()*.004]
    cols=(m&np.isin(l,big)).any(0);cl,cn=N.label(N.binary_dilation(cols,iterations=6))
    if cn<len(names): cols=((dist>30)&np.isin(l,big)).sum(0)>1;cl,cn=N.label(cols) # close neighbours: the narrow gaps count too
    w=[(cl==i).sum() for i in range(1,cn+1)]
    keep=[i+1 for i in range(cn) if w[i]>60];assert len(keep)==len(names),(len(keep),names)
    for i,nm in zip(keep,names):
        xs=np.where(cl==i)[0];sl=slice(xs[0],xs[-1]+1);A=al[:,sl]*np.isin(l[:,sl],big);S=a[:,sl]
        C=np.where(A[...,None]>.004,bg+(S-bg)/np.maximum(A,.004)[...,None],255).clip(0,255)
        o=Image.fromarray(np.dstack([C,A*255]).round().astype('uint8'),'RGBA');o=o.crop(o.getchannel('A').point(lambda v:255*(v>12)).getbbox());o.thumbnail((size,size));o.save(f'{out}/{nm}.png');print(nm,o.size)
if __name__=='__main__': cut(sys.argv[1],sys.argv[2].split(','),sys.argv[3])
