"""Таймлайн рила «300 просмотров»: раскладывает реплики по сценам сам, поэтому озвучку можно менять свободно.
126 BPM; границы сцен всегда на доле. Пишет src/views/timeline.json."""
import json, os, math
H=os.path.dirname(os.path.abspath(__file__)); V=json.load(open(H+'/voice.json')); b=60/126*1; B=4*b
snap=lambda t,q=b: math.ceil(t/q-1e-6)*q
# сцена: [(реплика, пауза до неё)], хвост после последней реплики
PLAN=[('wall',[('wall1',.1),('wall2',.12)],.75),('ban',[('ban1',.1),('ban2',.25)],.35),('hall',[('hall1',.1),('hall2',.3),('hall3',.35)],.55),
 ('one',[('one1',.1),('one2',.3),('one3',.3)],.75),('two',[('two1',.1),('two2',.35)],1.7),('three',[('three1',.1),('three2',.45)],.8),
 ('four',[('four1',.1),('four2',.35)],.55),('win',[('win',.1)],1.35),('cta',[('cta1',.1),('cta2',.9)],.12)]
t=0; sc={}; at={}
for name,ls,tail in PLAN:
    sc[name]=round(t,5)
    for k,g in ls: t+=g; at[k]=t; t+=V[k]['dur']
    t=snap(t+tail)
sc['end']=round(math.ceil(t*60-1e-6)/60,5)
w=lambda k,i: at[k]+V[k]['words'][i][1]
near=lambda t: round(t/b)*b
sc['bonk']=near(w('wall2',2)); sc['smash']=near(w('win',5)+.2); sc['burst']=near(w('one3',6))
json.dump(dict(bpm=126,bar=B,beat=b,scenes=sc,voice={k:dict(at=round(at[k],4),**V[k]) for k in V}),open(H+'/../../src/views/timeline.json','w'),ensure_ascii=False,indent=1)
print({k:round(v,2) for k,v in sc.items()})
