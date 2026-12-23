"""Озвучка: Piper (голос dmitri, CC0) -> лёгкий подъём тона -> проверка распознаванием и тайминги слов."""
from tts import *
import json, re, difflib, os
from scipy.signal import resample_poly, butter, sosfilt
H=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.dirname(os.path.abspath(__file__));  # папка ролика
L=json.load(open(H+'/lines.json')); v=tts('dmitri'); r=asr()
os.makedirs(H+'/voice',exist_ok=True); out={}
norm=lambda w: re.sub(r'[^а-яa-z0-9]','',w.lower().replace('ё','е'))
for k,(say_t,cap) in L.items():
    best=None
    for att in range(14):
        x,sr=say(v,say_t,length=0.98+0.02*(att%5))
        hop=220; e=np.array([np.abs(x[i:i+hop]).max() for i in range(0,len(x)-hop,hop)]); a=np.where(e>0.015)[0]
        x=x[max(0,a[0]*hop-300):(a[-1]+2)*hop+400]
        x=resample_poly(x,100,107)               # +1.2 полутона, чуть бодрее
        pad=np.concatenate([np.zeros(6000,np.float32),x.astype(np.float32),np.zeros(6000,np.float32)])
        q=rec(r,pad,sr); sc=difflib.SequenceMatcher(None,norm(say_t),norm(q.text)).ratio()
        if best is None or sc>best[0]: best=(sc,x,q)
        if sc>0.985: break
    sc,x,q=best; dur=len(x)/sr
    # посимвольные времена распознавателя -> слова субтитров
    chars=[];ts=[]
    for tok,t in zip(q.tokens,q.timestamps):
        for c in norm(tok): chars.append(c); ts.append(min(max(t-6000/sr,0),dur))
    words=cap.split(); target=''; own=[]
    say_words=[w for w in say_t.replace(' - ',' ').split()]
    for i,w in enumerate(words): 
        n=norm(w) or '_'; target+=n; own+=[i]*len(n)
    st=[None]*len(words)
    for b in difflib.SequenceMatcher(None,target,''.join(chars),autojunk=False).get_matching_blocks():
        for j in range(b.size):
            i=own[b.a+j]
            if st[i] is None: st[i]=ts[b.b+j]
    st[0]=0
    for i in range(1,len(st)):
        if st[i] is None or st[i]<st[i-1]: 
            nx=next((st[j] for j in range(i+1,len(st)) if st[j] is not None),dur); st[i]=(st[i-1]+nx)/2
    sf.write(f'{H}/voice/{k}.flac',x,sr); out[k]={'dur':round(dur,3),'words':[[w,round(t,3)] for w,t in zip(words,st)]}
    print(f'{k:7}{dur:5.2f} {sc:.2f}',q.text,'|',' '.join(f'{t:.2f}' for t in st))
json.dump(out,open(H+'/voice.json','w'),ensure_ascii=False,indent=0)
