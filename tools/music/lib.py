import mido, re, random, subprocess, numpy as np, wave, os
SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'
PC={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def n(s):
    m=re.fullmatch(r'([A-G])([#b]?)(-?\d)',s); p=PC[m[1]]+{'#':1,'b':-1,'':0}[m[2]]
    return p+12*(int(m[3])+1)
Q={'maj7':[0,4,7,11],'m7':[0,3,7,10],'7':[0,4,7,10],'m7b5':[0,3,6,10],'7b9':[0,4,7,10,13],
   'm6':[0,3,7,9],'dim':[0,3,6,9],'6':[0,4,7,9],'':[0,4,7],'m':[0,3,7],'9':[0,4,7,10,14],
   '7sus':[0,5,7,10],'m9':[0,3,7,10,14],'maj9':[0,4,7,11,14],'13':[0,4,10,14,21],'m11':[0,3,7,10,14,17]}
def chord(sym):
    m=re.fullmatch(r'([A-G][#b]?)(.*)',sym); r=PC[m[1][0]]+{'#':1,'b':-1}.get(m[1][1:],0)
    return r%12, Q[m[2]]
def voice(sym,lo,drop_root=False,top=None):
    r,iv=chord(sym); iv=iv[1:] if drop_root else iv
    out=[]
    for i in iv:
        pc=(r+i)%12; p=lo+((pc-lo)%12); out.append(p)
    return sorted(out)
def bassnote(sym,lo=40):
    r,_=chord(sym); return lo+((r-lo)%12)
class Tr:
    def __init__(s,ch,prog,vol=100,pan=64,rev=40,cho=0,bank=0):
        s.ch,s.prog,s.vol,s.pan,s.rev,s.cho,s.bank=ch,prog,vol,pan,rev,cho,bank; s.ev=[]; s.cc=[]; s.pb=[]
    def add(s,t,d,note,vel):
        if isinstance(note,str): note=n(note)
        s.ev.append((t,d,note,max(1,min(127,int(vel)))))
    def addcc(s,t,c,v): s.cc.append((t,c,int(v)))
    def bend(s,t,v): s.pb.append((t,int(v)))
def sw(t,amt=1/6):
    b=int(t); f=t-b
    if abs(f-.5)<1e-6: return b+.5+amt
    return t
def build(tracks,bpm,beats,reps,path,tpq=960):
    mf=mido.MidiFile(ticks_per_beat=tpq); meta=mido.MidiTrack(); mf.tracks.append(meta)
    meta.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(bpm)))
    for tr in tracks:
        msgs=[(0,0,mido.Message('control_change',channel=tr.ch,control=0,value=min(tr.bank,127) if tr.ch!=9 else 0)),
              (0,0,mido.Message('program_change',channel=tr.ch,program=tr.prog)),
              (0,0,mido.Message('control_change',channel=tr.ch,control=7,value=tr.vol)),
              (0,0,mido.Message('control_change',channel=tr.ch,control=10,value=tr.pan)),
              (0,0,mido.Message('control_change',channel=tr.ch,control=91,value=tr.rev)),
              (0,0,mido.Message('control_change',channel=tr.ch,control=93,value=tr.cho))]
        for r in range(reps):
            o=r*beats
            for t,d,no,v in tr.ev:
                a=round((t+o)*tpq)+1; b=max(a+1,round((t+d+o)*tpq))
                msgs.append((a,1,mido.Message('note_on',channel=tr.ch,note=no,velocity=v)))
                msgs.append((b,0,mido.Message('note_off',channel=tr.ch,note=no,velocity=0)))
            for t,c,v in tr.cc: msgs.append((round((t+o)*tpq),0,mido.Message('control_change',channel=tr.ch,control=c,value=v)))
            for t,v in tr.pb: msgs.append((round((t+o)*tpq),0,mido.Message('pitchwheel',channel=tr.ch,pitch=max(-8192,min(8191,v)))))
        msgs.sort(key=lambda x:(x[0],x[1]))
        mt=mido.MidiTrack(); last=0
        for t,_,m in msgs: mt.append(m.copy(time=t-last)); last=t
        mf.tracks.append(mt)
    mf.save(path)
def render(name,tracks,bpm,beats,outdir,gain=0.5,target_db=-24.0):
    mid=f'/tmp/capmusic/{name}.mid'; wav=f'/tmp/capmusic/{name}_raw.wav'
    build(tracks,bpm,beats,3,mid)
    subprocess.run(['fluidsynth','-ni','-q','-g',str(gain),'-r','44100','-F',wav,SF,mid],check=True,capture_output=True)
    w=wave.open(wav); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2).astype(np.float64)/32768
    L=beats*60/bpm; a=round(L*sr); seg=x[a:2*a].copy()
    N=int(.06*sr); r=np.linspace(0,1,N)[:,None]; seg[:N]=x[2*a:2*a+N]*(1-r)+x[a:a+N]*r
    peak=np.abs(seg).max(); rms=np.sqrt((seg**2).mean())
    g=10**(target_db/20)/rms; seg*=g
    pk=np.abs(seg).max()
    if pk>0.5: seg*=0.5/pk   # keep peaks at -6 dBFS max
    os.makedirs(outdir,exist_ok=True)
    out=f'{outdir}/{name}.wav'
    ww=wave.open(out,'wb'); ww.setnchannels(2); ww.setsampwidth(2); ww.setframerate(sr)
    ww.writeframes((seg*32767).astype(np.int16).tobytes()); ww.close()
    print(name, f'{L:.1f}s raw peak {peak:.2f} final rms {20*np.log10(np.sqrt((seg**2).mean())):.1f}dB peak {20*np.log10(np.abs(seg).max()):.1f}dB')
    return out
