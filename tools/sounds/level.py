import subprocess,glob,numpy as np,os
from concurrent.futures import ThreadPoolExecutor
O="/tmp/el/page/a";os.makedirs(O,exist_ok=True);A="/home/user/the-games-room/site/audio"
src=[(os.path.basename(f)[:-4],f) for f in glob.glob("/tmp/el/now/*.s16")]+[("new-"+os.path.basename(f)[:-4],f) for f in glob.glob("/tmp/el/raw/*.mp3")]
src+=[("fh-"+os.path.basename(f)[:-4],f) for f in glob.glob(A+"/fh/*.ogg")]+[("lc-"+os.path.basename(f)[:-4],f) for f in glob.glob(A+"/lc/*.ogg")]
src+=[("m-"+os.path.basename(f)[:-4],f) for f in glob.glob(A+"/*.ogg")]+[("m-banker",A+"/capitalism-banker.mp3")]
def go(s):
    n,f=s;a=["-f","s16le","-ar","44100","-ac","2"] if f.endswith("s16") else []
    x=np.frombuffer(subprocess.run(["ffmpeg","-v","error",*a,"-i",f,"-f","f32le","-ac","2","-ar","44100","-"],capture_output=True).stdout,"f4").reshape(-1,2).copy()
    m=abs(x).max(1);p=m.max()
    if p<1e-4: return n+" SILENT"
    if n[:2]!="m-":
        w=np.flatnonzero(m>p*.03);x=x[max(0,w[0]-220):min(len(x),w[-1]+2205)]
        k=min(1300,len(x));x[-k:]*=np.linspace(1,0,k)[:,None]
    # match loudness: loudest 200 ms window to one level, peaks held under 0.95
    e=(x**2).mean(1);w=min(8820,len(e));r=np.sqrt(np.convolve(e,np.ones(w)/w,"valid").max()) if len(e)<2e6 else np.sqrt(e.mean())
    g=min((.09 if n[:2]=="m-" else .16)/r,.95/abs(x).max());x=x*g
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar","44100","-ac","2","-i","-","-b:a","128k",f"{O}/{n}.mp3"],input=x.astype("f4").tobytes(),check=True)
    return f"{n} {len(x)/44100:.2f}"
with ThreadPoolExecutor(4) as t: r=list(t.map(go,src))
print("\n".join(q for q in r if "SILENT" in q or q.startswith("new-") or q.startswith("m-") or q.startswith("bed") or q.startswith("fr")));print(len(r))
