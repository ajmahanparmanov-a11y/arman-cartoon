"""Таймлайн рила «Колесо катастроф»: раскладывает реплики по сценам сам, поэтому озвучку можно менять свободно.
120 BPM; границы сцен всегда на доле. Пишет src/wheel/timeline.json."""
import json, os, math
H=os.path.dirname(os.path.abspath(__file__)); V=json.load(open(H+'/voice.json')); b=.5; B=4*b
snap=lambda t: math.ceil(t/b-1e-6)*b
# сцена: [(реплика, пауза до неё)], хвост после последней реплики
PLAN=[('spin',[('spin1',.1)],.3),('plague',[('spin2',.1)],.45),('rule',[('rule',.1)],.45),
 ('a',[('a1',.15),('a2',.15),('a3',.75)],.75),('b',[('b1',.15),('b2',.75)],.6),('c',[('c1',.15),('c2',.7)],.65),('d',[('d1',.15),('d2',.75)],.8),
 ('win',[('win',.15)],.5),('fact',[('fact',.1)],.5),('cta',[('cta1',.1),('cta2',.75)],.25)]
t=0; sc={}; at={}
for name,ls,tail in PLAN:
    sc[name]=round(t,5)
    for k,g in ls: t+=g; at[k]=t; t+=V[k]['dur']
    t=snap(t+tail)
sc['end']=round(math.ceil(t*60-1e-6)/60,5)
json.dump(dict(bpm=120,bar=B,beat=b,scenes=sc,voice={k:dict(at=round(at[k],4),**V[k]) for k in V}),open(H+'/../../src/wheel/timeline.json','w'),ensure_ascii=False,indent=1)
print({k:round(v,2) for k,v in sc.items()})
