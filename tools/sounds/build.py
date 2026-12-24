# Turn Kevin's picks into the app's files: site/audio/s/<id>.ogg + .m4a (effects) and site/audio/n-<id>.ogg + .m4a (tunes).
# usage: python3 build.py [id ...]     Prints each sound's loudness today (as played by the app) next to the new one.
import json,os,subprocess,sys,numpy as np
from concurrent.futures import ThreadPoolExecutor
from catalogue import C,LOOPS
S="/mnt/project-files/sounds/";R=S+"full/";SITE="../../site/audio/"
P=json.load(open("picks.json"));T=json.load(open(S+"takes.json"));SR=44100
P2=json.load(open("picks2.json"));T2=json.load(open(S+"takes2.json"));T["m-tobacco"]=json.load(open(S+"takes3.json"))["m-tobacco"] # round two: these win over round one
P2["coinstep"]="B";T2["coinstep"]=json.load(open(S+"takes4.json"))["step"] # round four: moving spaces in Capitalism (music: Kevin kept Smug Lounge)
NOW={i:n for _,_,L in C for i,_,n,*_ in L}
def rd(f,raw=False): return np.frombuffer(subprocess.run(["ffmpeg","-v","error",*(["-f","s16le","-ar","44100","-ac","2"] if raw else []),"-i",f,"-f","f32le","-ac","2","-ar","44100","-"],capture_output=True,check=True).stdout,"f4").reshape(-1,2).astype("f8")
def loud(x,w=8820): # the loudest 200 ms
    e=(x**2).mean(1);w=min(w,len(e));c=np.concatenate([[0],np.cumsum(e)]);return float(np.sqrt((c[w:]-c[:-w]).max()/w))
def wr(x,f,br):
    for ext,a in (("ogg",["-c:a","libvorbis","-q:a",br[0]]),("m4a",["-c:a","aac","-b:a",br[1]])):
        subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar","44100","-ac","2","-i","-",*a,"-map_metadata","-1",f+"."+ext],input=x.astype("f4").tobytes(),check=True)
def feats(x): # 20 ms steps: 12 pitch classes plus how hard each step hits
    m=x.mean(1);n=4096;h=882;w=np.hanning(n);F=np.fft.rfftfreq(n,1/SR);ok=(F>60)&(F<4000);pc=(np.round(12*np.log2(F[ok]/440))%12).astype(int)
    fr=np.array([abs(np.fft.rfft(m[i:i+n]*w))[ok] for i in range(0,len(m)-n,h)]);ch=np.zeros((len(fr),12))
    for k in range(12): ch[:,k]=fr[:,pc==k].sum(1)
    ch/=np.linalg.norm(ch,axis=1,keepdims=True)+1e-9
    on=np.maximum(0,np.diff(np.log1p(fr*20),axis=0)).mean(1);on=np.concatenate([[0],on]);on/=on.max()+1e-9
    return np.hstack([ch,3*on[:,None]]),fr.sum(1)
def seam(x): # the two moments that sound most alike, as far apart as possible, so the tune can loop
    f,lv=feats(x);n=len(f);w=60;best=(1e9,0,0);quiet=lv<np.median(lv)*.25
    end=n-w-1
    while end>n//2 and quiet[end:end+w].any(): end-=1
    for s in range(w,int(n*.4),2):
        for e in range(max(s+int(n*.45),end-int(n*.35)),end):
            if e-s<n*.45: continue
            d=((f[s-w//2:s+w//2]-f[e-w//2:e+w//2])**2).sum()/w-.25*(e-s)/n
            if d<best[0]: best=(d,s,e)
    return best[1]*882,best[2]*882,best[0]
def tune(i):
    k="ab".index(P.get(i,"A").lower());x=rd(R+T[i][k]+".mp3");s,e,d=seam(x)
    a,b=x[s-6000:s+6000],x[e-6000:e+6000];A,B=a.mean(1),b.mean(1);best=max(range(-1300,1300,4),key=lambda q:float((A[3000:9000]*B[3000+q:9000+q]).sum()));e+=best # line the waves up
    y=x[s:e].copy();n=11025;r=np.linspace(0,1,n)[:,None];y[-n:]=y[-n:]*np.cos(r*np.pi/2)+x[s-n:s]*np.sin(r*np.pi/2)
    old=rd(SITE+NOW[i][2:]+".ogg");q=np.sqrt((old**2).mean())/np.sqrt((y**2).mean());y*=min(q,.95/abs(y).max())
    wr(y,SITE+"n-"+i[2:],("4","128k"));return i,len(y)/SR,round(d,3),round(float(q),3)
def fx2(i): # round two; Last Card! is mastered louder and soft limited, so it hits hard
    x=rd(R+T2[i]["ABCDEF".index(P2[i])]+".mp3");m=abs(x).max(1);w=np.flatnonzero(m>m.max()*.03);x=x[max(0,w[0]-120):min(len(x),w[-1]+2205)].copy()
    n=min(17000 if len(x)>SR else 1300,len(x));x[-n:]*=np.linspace(1,0,n)[:,None];big=i[:3]=="lc-";x*=(.24 if big else .16)/loud(x);x=np.tanh(x/.95)*.95 if big else x*min(1,.95/abs(x).max())
    wr(x,SITE+"s/"+i,("4","112k"));return i,len(x)/SR,round(loud(x),3),"round 2"
def fx(i):
    p=P.get(i,"A").lower();now=NOW[i];nf="/tmp/el/now/"+now+".s16" if now else ""
    tl=0
    if now:
        for f in (nf,SITE+now.replace("fh-","fh/").replace("lc-","lc/")+".ogg"):
            if os.path.exists(f): tl=loud(rd(f,f.endswith("s16")))
    x=rd(nf,True) if p in("today","none") else rd(R+T[i]["abc".index(p)]+".mp3")
    m=abs(x).max(1);pk=m.max();w=np.flatnonzero(m>pk*.03)
    if i in LOOPS and i!="metronome":
        x=x[w[0]:w[-1]];n=int(1.2*SR);r=np.linspace(0,1,n)[:,None];y=x[:-n].copy();y[:n]=x[:n]*np.sin(r*np.pi/2)+x[-n:]*np.cos(r*np.pi/2);x=y # fold the tail over the head: no seam
    else:
        x=x[max(0,w[0]-120):min(len(x),w[-1]+2205)].copy();n=min(15000 if len(x)>SR and abs(x[-2205:]).max()>pk*.1 else 1300,len(x));x[-n:]*=np.linspace(1,0,n)[:,None]
    g=min(.16/loud(x),.95/abs(x).max());x*=g;wr(x,SITE+"s/"+i,("3","96k"));return i,len(x)/SR,round(loud(x),3),round(tl,3)
os.makedirs(SITE+"s",exist_ok=True);want=sys.argv[1:]
E_=[i for _,_,L in C for i,*_ in L if (not want or i in want) and i not in ("m-lounge","m-jingle") and not (C[11][0]=="Last Card!" and i in {r[0] for r in C[11][2]})]
E_+=[i for i in P2 if i not in E_ and (not want or i in want)]
def go(i):
    if i in P2: return fx2(i)
    if i[:2]=="m-": return tune(i) if P.get(i,"A") not in("today","none") else (i,"kept")
    return fx(i)
from concurrent.futures import ProcessPoolExecutor
if __name__=="__main__":
    with ProcessPoolExecutor(4) as t:
        for r in t.map(go,E_): print(*r)
