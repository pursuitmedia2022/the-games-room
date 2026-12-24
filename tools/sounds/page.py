# Build the listening page: index.html plus one file of sounds per group.
import base64,json,os,subprocess
from concurrent.futures import ThreadPoolExecutor
from catalogue import C
A="/tmp/el/pick/a/";T="/tmp/el/page/a/";O="/mnt/project-files/sounds/listen2/";os.makedirs(O,exist_ok=True)
dur=lambda f:float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
ids=json.load(open("/mnt/project-files/sounds/takes.json"));b64=lambda f:base64.b64encode(open(f,"rb").read()).decode()
def group(n):
    t,s,L=C[n];rows=[];snd=[]
    for i,lab,now,_,d,also in L:
        ab=[A+f"{i}-{k}.mp3" for k in "abc"[:len(ids[i])]]
        if now: snd.append([f"now-{i}",b64(T+now+".mp3")])
        snd+=[[f"{i}-{k}",b64(f)] for k,f in zip("abc",ab)]
        rows.append([i,lab,1 if now else 0,round(dur(T+now+".mp3"),1) if now else 0,d,also,[round(dur(f),1) for f in ab]])
    if i[:2]=="m-": # tunes are big: a file each
        for i,*_ in L: open(O+f"g{i}.json","w").write(json.dumps([x for x in snd if i in (x[0][4:],x[0][:-2])]))
    else: open(O+f"g{n}.json","w").write(json.dumps(snd))
    return [t,s,rows]
with ThreadPoolExecutor(8) as t: G=list(t.map(group,range(len(C))))
m=len(C[-1][2]);n=sum(len(g[2]) for g in C)
h=open("page.html").read().replace("/*DATA*/","const G="+json.dumps(G)+";").replace("{{SFX}}",str(n-m)).replace("{{MUS}}",str(m))
open(O+"index.html","w").write(h);print(n-m,m,sum(os.path.getsize(O+f) for f in os.listdir(O))//2**20,"MB")
