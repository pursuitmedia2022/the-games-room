import json,glob,os,re,hashlib,urllib.request,concurrent.futures as cf
D='/tmp/el/full/'; M=D+'manifest.json'
man=json.load(open(M)) if os.path.exists(M) else {}
links={};pr={}
for f in sorted(glob.glob('/tmp/claude-tool-results/030cf7e7*/*.txt')):
    t=open(f).read()
    if 'generation_links' not in t: continue
    try: j=json.loads(t)
    except Exception:
        try: j,_=json.JSONDecoder().raw_decode(t[t.index('{'):])
        except Exception as e: print('bad',f,e); continue
    if j.get('flow_id')!='x4rhgzmDpcXB3dcwozDH': continue
    for g in j.get('generation_links',[]): links[g['generation_id']]=g['fallback_download_url']
    def walk(o):
        if isinstance(o,dict):
            i=o.get('id') or o.get('generation_id')
            if i and o.get('prompt'): pr[i]=(o['prompt'],o.get('status'))
            for v in o.values(): walk(v)
        elif isinstance(o,list):
            for v in o: walk(v)
    walk(j)
def get(i):
    p=D+i+'.mp3'
    if not os.path.exists(p):
        try: open(p+'.t','wb').write(urllib.request.urlopen(links[i],timeout=40).read()); os.rename(p+'.t',p)
        except Exception as e: return i,str(e)
    man[i]=pr.get(i,('?',))[0]; return i,None
with cf.ThreadPoolExecutor(16) as ex:
    bad=[r for r in ex.map(get,links) if r[1]]
json.dump(man,open(M,'w'),indent=1)
c={}
for v in man.values(): c[v]=c.get(v,0)+1
print(len(links),len(man),'bad',bad[:3]); [print(n,k[:80]) for k,n in c.items()]
