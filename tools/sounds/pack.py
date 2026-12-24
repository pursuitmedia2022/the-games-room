import os,json,base64,subprocess
P="/tmp/el/page";B={"new":{},"effects":{},"music":{}}
for f in sorted(os.listdir(P+"/a")):
    n=f[:-4];d=P+"/a/"+f
    if n[:2]=="m-" or n[:4]=="bed-":
        d="/tmp/el/x.mp3";subprocess.run(["ffmpeg","-v","error","-y","-i",P+"/a/"+f,"-b:a","96k",d],check=True)
    k="music" if n[:2]=="m-" else "effects"
    if n[:4]=="new-" or n in("right-marquee","wrong-buzzer","phone-tap","classic-capDice","phony-vote","classic-hit"): k="new"
    B[k][n]=base64.b64encode(open(d,"rb").read()).decode()
O="/mnt/project-files/sounds/listen";os.makedirs(O,exist_ok=True)
for k,v in B.items(): open(f"{O}/{k}.json","w").write("[\n"+",\n".join(json.dumps([a,b]) for a,b in v.items())+"\n]"); print(k,len(v),os.path.getsize(f"{O}/{k}.json"))
h=open(P+"/index.html").read()
a='au.src=`a/${b.dataset.f}.mp3`;au.play().catch(()=>{if(on===b)stop()})'
assert a in h
h=h.replace(a,'const u=S[b.dataset.f];if(!u){stop();$("said").textContent=failed?"Some sounds did not load. Refresh the page.":"Still loading, try again in a moment";return}au.src=u;au.play().catch(()=>{if(on===b)stop()})')
h=h.replace("let on=null;",'let on=null,failed=false;const S={};\n(async()=>{for(const k of["new","effects","music"])try{const r=await fetch(k+".json");if(!r.ok)throw 0;for(const[n,d]of await r.json())S[n]=URL.createObjectURL(new Blob([Uint8Array.from(atob(d),c=>c.charCodeAt(0))],{type:"audio/mpeg"}))}catch{failed=true}document.body.dataset.ready=Object.keys(S).length})();',1)
open(O+"/index.html","w").write(h)
