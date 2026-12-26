# Name the downloaded takes by sound, trim and level them for the listening page, report anything odd.
import json,os,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
from catalogue import C,LOOPS
R="/tmp/el/full/";O="/tmp/el/pick/a/";os.makedirs(O,exist_ok=True)
M=json.load(open(R+"manifest.json"));jobs=[];ids={}
Q="/tmp/el/peaks.json";PK=json.load(open(Q)) if os.path.exists(Q) else {}
def peak(g):
    if g not in PK: PK[g]=float(abs(np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",R+g+".mp3","-f","f32le","-ac","1","-ar","22050","-"],capture_output=True,check=True).stdout,"f4")).max())
with ThreadPoolExecutor(4) as t: list(t.map(peak,M))
json.dump(PK,open(Q,"w"))
for _,_,L in C:
    for i,label,now,pre,*_ in L:
        t=sorted(g for g,p in M.items() if p.startswith(pre) and PK[g]>.01) # a silent take is no choice at all
        good=[g for g in t if PK[g]>=.05];t=(good if len(good)>1 else t)[:3];ids[i]=t
        if len(t)<2: print("FEW TAKES",i,len(t))
        jobs+=[(i,"abc"[k],g) for k,g in enumerate(t)]
def go(j):
    i,k,g=j
    x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",R+g+".mp3","-f","f32le","-ac","2","-ar","44100","-"],capture_output=True,check=True).stdout,"f4").reshape(-1,2).copy()
    m=abs(x).max(1);p=float(m.max());raw=len(x)/44100
    if p<.01: return i,k,raw,0,p,0
    lead=np.flatnonzero(m>p*.03)[0]/44100
    mus=i[:2]=="m-"
    if not mus and i not in LOOPS:
        w=np.flatnonzero(m>p*.03);x=x[max(0,w[0]-220):min(len(x),w[-1]+2205)].copy()
        n=min(15000 if len(x)>44100 and abs(x[-2205:]).max()>p*.1 else 1300,len(x)); # still sounding at the end: longer fade
        x[-n:]*=np.linspace(1,0,n)[:,None]
    if mus and lead>.25: x=x[int(lead*44100)-441:].copy()
    e=(x**2).mean(1);w=min(8820,len(e));c=np.concatenate([[0],np.cumsum(e,dtype="f8")])
    r=np.sqrt(e.mean()) if mus else np.sqrt((c[w:]-c[:-w]).max()/w)
    x=x*min((.09 if mus else .16)/r,.95/abs(x).max())
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar","44100","-ac","2","-i","-","-b:a","96k",f"{O}{i}-{k}.mp3"],input=x.astype("f4").tobytes(),check=True)
    return i,k,raw,len(x)/44100,p,lead
with ThreadPoolExecutor(4) as t: r=list(t.map(go,jobs))
json.dump(ids,open("/mnt/project-files/sounds/takes.json","w"),indent=1)
for i,k,raw,n,p,lead in r:
    if p<.05 or lead>.4 or n<.05: print(f"ODD {i}-{k} raw {raw:.2f}s kept {n:.2f}s peak {p:.3f} lead {lead:.2f}")
print(len(ids),"sounds",len(r),"takes")
