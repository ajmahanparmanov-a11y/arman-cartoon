"""Единый таймлайн: 128 BPM, такт 1.875 c. Пишет src/reel/timeline.json для картинки и микса."""
import json, os
H=os.path.dirname(os.path.abspath(__file__)); V=json.load(open(H+'/voice.json'))
B=1.875; b=B/4
# границы сцен и ударов — в тактах, всегда на доле музыки
sc={k:v*B for k,v in dict(hook=0,boom=3,code=4,hero=7.5,style=11,move=16.5,crash=20,hit=20.5,brk=21.75,format=22,full=24.75,shut=26,iter=28,drop=31,cta=31.5,end=34.4).items()}
s0=sc['style']+7*b; sc['st']=[s0,s0+4*b,s0+8*b,s0+11*b]
at=dict(hook1=.12,hook2=2.85,boom=sc['boom']+.07,code1=sc['code']+.08,code2=10.82,hero1=sc['hero']+.09,hero2=16.62,style0=sc['style']+.07,
 style1=sc['st'][0]+.05,style2=sc['st'][1]+.05,style3=sc['st'][2]+.12,style4=sc['st'][3]+.08,move1=sc['move']+.08,move2=34.38,crash=sc['crash']+.07,
 format=41.62,full=sc['full']+.08,iter1=sc['iter']+.06,iter2=29*B,iter3=29*B+3*b,iter4=57.16,cta=sc['cta']+.1)
json.dump(dict(bpm=128,bar=B,beat=b,scenes=sc,voice={k:dict(at=round(at[k],4),**V[k]) for k in V}),open(H+'/../src/reel/timeline.json','w'),ensure_ascii=False,indent=1)
prev=0
for k in V: print(f"{k:7}{at[k]:6.2f} {at[k]+V[k]['dur']:6.2f}  пауза {at[k]-prev:.2f}",'ПЕРЕКРЫТИЕ' if at[k]<prev else ''); prev=at[k]+V[k]['dur']
