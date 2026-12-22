"""Единый таймлайн: 128 BPM, такт 1.875 c. Пишет src/reel/timeline.json для картинки и микса."""
import json, os
H=os.path.dirname(os.path.abspath(__file__)); V=json.load(open(H+'/voice.json'))
B=1.875; b=B/4
start=dict(hook1=.12,hook2=2.08,boom=3.8,code1=5.72,code2=8.38,hero1=11.33,hero2=13.58,style0=16.93,
 style1=11*B-2*b+.02,style2=11*B+b+.02,style3=11*B+4*b+.12,style4=11*B+7*b+.08,
 move1=26.33,move2=29.1,crash=31.93,format=35.7,full=39.45,iter1=45.08,iter2=25*B,iter3=25*B+3*b,iter4=49.86,cta=51.66)
sc=dict(hook=0,boom=2*B,code=3*B,hero=6*B,style=9*B,move=14*B,crash=17*B,format=19*B,full=21*B,iter=24*B,cta=27.5*B,end=30*B)
sc['st']=[11*B-2*b,11*B+b,11*B+4*b,11*B+7*b]
json.dump(dict(bpm=128,bar=B,beat=b,scenes=sc,voice={k:dict(at=round(start[k],4),**V[k]) for k in V}),open(H+'/../src/reel/timeline.json','w'),ensure_ascii=False,indent=1)
prev=0
for k in V: print(k,round(start[k],2),round(start[k]+V[k]['dur'],2),'ПЕРЕКРЫТИЕ' if start[k]<prev else ''); prev=start[k]+V[k]['dur']
