"""Готовая озвучка одним файлом (audio/voiceover.flac) -> реплики по ключам lines.json и время каждого слова.
Нужны sherpa-onnx и модель распознавания в VOICE_MODELS (см. tts.py)."""
from tts import *
import json, re, difflib
H=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.dirname(os.path.abspath(__file__));  # папка ролика
L=json.load(open(H+'/lines.json')); x,sr=sf.read(H+'/voiceover.flac',dtype='float32'); r=asr()
norm=lambda w: re.sub(r'[^а-я0-9]','',w.lower().replace('ё','е')).replace('30','тридцать')
hop=int(.005*sr); HT=hop/sr; e=np.array([np.sqrt((x[i:i+hop]**2).mean()) for i in range(0,len(x)-hop,hop)]); e=np.convolve(e,np.ones(5)/5,'same')
# распознаём перекрывающимися окнами между паузами
on=e>.007; segs=[]; i=0
while i<len(on):
    if on[i]:
        j=i; g=0
        while j<len(on) and g<44: g=0 if on[j] else g+1; j+=1
        if (j-g-i)*HT>.08: segs.append((i*HT,(j-g)*HT))
        i=j
    else: i+=1
ch=[]; ts=[]
for a,b in segs:
    a0=max(0,a-.05); y=np.concatenate([np.zeros(sr//4,np.float32),x[int(a0*sr):int((b+.08)*sr)],np.zeros(sr//4,np.float32)]); q=rec(r,y,sr)
    for tok,t in zip(q.tokens,q.timestamps):
        for c in norm(tok): ch.append(c); ts.append(min(max(t-.25+a0,a),b))
words=[(k,i,w) for k,(s,c) in L.items() for i,w in enumerate(c.split())]
tgt=''; own=[]
for n,(k,i,w) in enumerate(words): m=norm(w); tgt+=m; own+=[(n,q) for q in range(len(m))]
st=[None]*len(words); hits=[0]*len(words)
for b in difflib.SequenceMatcher(None,tgt,''.join(ch),autojunk=False).get_matching_blocks():
    for j in range(b.size):
        n,q=own[b.a+j]; hits[n]+=1
        if st[n] is None: st[n]=ts[b.b+j]-q*.055   # начало слова могло не распознаться
for n in range(len(st)):
    if st[n] is None or (n and st[n]<=st[n-1]):
        p=st[n-1] if n else 0; nx=next((s for s in st[n+1:] if s is not None and s>p),len(x)/sr); st[n]=None; st[n]=p+(nx-p)*.5
# если слово начинается после паузы, ставим его точно на начало звука
starts=set()
for a,b in segs:
    n=next((n for n in range(len(st)) if abs(st[n]-a)<.24),None)
    if n is not None: st[n]=a; starts.add(n)
for n in range(1,len(st)):
    if n not in starts: st[n]=max(st[n],st[n-1]+.13)
out={}; keys=list(L); first={k:next(st[n] for n,w in enumerate(words) if w[0]==k) for k in keys}; os.makedirs(H+'/voice',exist_ok=True)
def quiet(t,w=.16): a=max(0,int((t-w)/HT)); b=int((t+.03)/HT); return (a+int(np.argmin(e[a:b])))*HT
ss=[a for a,b in segs]; cut={k:max(0,first[k]-.07) if any(abs(first[k]-a)<.02 for a in ss) else quiet(first[k]) for k in keys}
for n,k in enumerate(keys):
    a=cut[k]; b=cut[keys[n+1]] if n+1<len(keys) else len(x)/sr
    ii=np.where(e[int(a/HT):int(b/HT)]>.006)[0]; a1=max(a,a+ii[0]*HT-.015); b1=min(b,a+ii[-1]*HT+.05)
    y=x[int(a1*sr):int(b1*sr)].copy(); f=int(.006*sr); y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f); sf.write(f'{H}/voice/{k}.flac',y,sr)
    W=[(w[2],max(0,st[m]-a1),hits[m]) for m,w in enumerate(words) if w[0]==k]; W[0]=(W[0][0],0,W[0][2])
    out[k]={'dur':round(b1-a1,3),'words':[[w,round(t,3)] for w,t,_ in W]}
    z=np.concatenate([np.zeros(sr//4,np.float32),y,np.zeros(sr//4,np.float32)]); print(f'{k:7}{a1:6.2f} {b1-a1:5.2f}',' '.join(f'{w}{"" if h else "?"}@{t:.2f}' for w,t,h in W),'|',rec(r,z,sr).text)
json.dump(out,open(H+'/voice.json','w'),ensure_ascii=False,indent=0)
