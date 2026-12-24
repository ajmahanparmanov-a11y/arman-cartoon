"""Рил «Колесо катастроф»: партитура и эффекты -> audio/wheel/mix_raw.wav"""
import os, sys
D=os.path.dirname(os.path.abspath(__file__)); os.environ['REEL']=D; os.environ['REEL_TIMELINE']=D+'/../../src/wheel/timeline.json'; sys.path.insert(0,D+'/..')
from synth import *
near=lambda t: round(t/B)*B
at=lambda k: V[k]['at']
P,RU,A,BB,CC,DD,WI,FA,CT,E=(SC[k] for k in('plague','rule','a','b','c','d','win','fact','cta','end'))
pickA=at('a3')-.12; flea=word('a3',4); stA=word('a3',5)+.25; on=word('b1',1); no=at('b2')-.12; line=word('b2',2); sh=word('c1',4); pickC=at('c2')-.14; rats=at('c2'); go=word('c2',6); stC=word('c2',4)+.4
ill=word('d1',1); ask=word('d1',5); pickD=at('d2')-.1; jug=word('d2',2); cgh=word('d2',5); alive=word('win',2); dist=word('win',3); kar=word('fact',6); dig=word('cta1',5); sw=at('cta2')-.12
# ---------- музыка
drums(0,P,1,'light'); verse(0,P,lead=False)
for i,m in enumerate((36,31)): put(mus,P+i*.25,brass([m+12,m+15,m+19],.9),.75); put(mus,P+i*.25,bass(m,.8),1.)
put(mus,P,crashc(),.6); put(mus,P+.5,saw(36,1.,500),.5)
for i in range(int(round((A-RU)/(B/2)))): put(mus,RU+i*B/2,marimba(84 if i%2 else 79,.12),.6,(-1)**i*.4)
for i in range(int(round((A-RU)/B))): put(mus,RU+i*B,bass(36,.3),.7)
verse(A,near(flea)); drums(A,near(flea),1,'wood'); verse(near(flea),BB,lead=False); drums(near(flea),BB)
verse(BB,near(no),oct=12); drums(BB,near(no),1,'tuba'); verse(near(no)+B,CC,lead=False); drums(near(no)+B,CC,1,'light')
for i in range(int(round((near(pickC)-CC)/B))):   # склад: крадёмся
    t=CC+i*B; put(mus,t,bass([36,39,38,35][i%4],.3),.9); put(mus,t+B/2,pluck([60,63,62,59][i%4],.14,.3),.4,.3); put(mus,t+B/2,hat(.03),.25)
R0=near(rats); verse(R0,DD); drums(R0,DD)
for i in range(int(round((near(pickD)-DD)/B))):   # ночь: музыкальная шкатулка
    t=DD+i*B; put(mus,t,marimba([84,87,91,86,84,79,82,83][i%8],.9),.42,.3); 
    if i%2==0: put(mus,t,pluck([48,43,44,43][i//2%4],.9,.4),.6)
verse(near(pickD),WI,lead=False,bg=.8); drums(near(pickD),WI,1,'light')
chorus(WI,FA); drums(WI,FA); put(mus,WI,crashc(),.5)
verse(FA,CT,oct=12); drums(FA,CT,1,'wood'); chorus(CT,near(sw)); drums(CT,near(sw)); verse(near(sw),E,lead=False); drums(near(sw),E,1,'light')
# ---------- эффекты
def clang(d=.9): return sum(np.sin(2*np.pi*f*tt(d))*np.exp(-tt(d)*k)*g for f,k,g in((412,6,.5),(1130,8,.4),(1870,11,.3),(2910,15,.2)))
def bell(d=2.2): return sum(np.sin(2*np.pi*f*tt(d))*np.exp(-tt(d)*k)*g for f,k,g in((130,1.2,.5),(262,1.6,.45),(311,2.,.3),(523,3.,.2),(790,5.,.12)))
def cough(f=300,d=.2): t=tt(d); return (flt(noise(d),[f,f*7],'band')*np.exp(-t*20)*1.4+.5*np.sign(np.sin(2*np.pi*f*.55*t))*np.exp(-t*26))*np.minimum(1,t/.006)
def coughs(a,g=.6,pan=.3): put(fx,a,cough(),g,pan); put(fx,a+.17,cough(260),g*.75,pan)
def squeak(f=2600,d=.09): t=tt(d); return fade(np.sin(2*np.pi*np.cumsum(f*(1+.35*np.sin(np.pi*t/d)))/SR)*np.exp(-t*12),.004,.02)*.5
def tick(): t=tt(.045); return flt(noise(.045),[1500,8000],'band')*np.exp(-t*150)+.7*np.sin(2*np.pi*820*t)*np.exp(-t*110)
def stamp(a,ok=False):
    put(fx,a,thud(.35,80),1.1); put(fx,a,flt(noise(.07),[700,5000],'band')*np.exp(-tt(.07)*50),.8)
    if ok: [put(fx,a+.08+i*.07,ding(84+[0,4,7][i],.5),.5) for i in range(3)]
    else: put(fx,a+.05,sweep(330,150,.45),.35)
def press(a): put(fx,a,thud(.12,150),.7); put(fx,a,popx(240),.5)
def timer(a,b):
    t=a;i=0
    while t<b-.04: put(fx,t,marimba(96 if i%2 else 91,.06),.35,(-1)**i*.3); t+=max(.09,(b-t)*.22); i+=1
# трещотка колеса: те же формулы, что в scenes.tsx
W0,POW,UP=820,2.1,.7; TURN=W0*P/POW; END=round((TURN+120)/360)*360-120
def ang(t):
    b0=END-TURN
    if t<-UP: return b0-W0*UP/2
    if t<0: return b0-W0*UP/2+W0*(t+UP)**2/(2*UP)
    return END-TURN*(1-t/P)**POW if t<P else END
for off,t0,t1 in((0,0,P),(E,-UP,0)):
    ts=np.arange(t0,t1,.001); k=np.floor((np.array([ang(q) for q in ts])+20)/40)
    for q in ts[1:][np.diff(k)>0]: put(fx,off+q,tick(),.75,.1)
put(fx,0,whoosh(.5,200,2000),.35)
put(fx,P,thud(.9,46),1.4); put(fx,P,bell(),.9); put(fx,P+.1,sweep(900,250,.4),.3); put(fx,P+.5,boing(.5,170),.5); put(fx,P+.5,popx(300),.5); put(fx,P+1.,bell(1.4),.5)
put(fx,RU-.1,whoosh(.3),.7); n24=word('rule',3); put(fx,n24,thud(.6,55),1.2); put(fx,n24,clang(.8),.4)
for i in range(6): put(fx,n24+.25+i*.1,marimba(60,.05),.35,(-1)**i*.5)
for i,a in enumerate((A,BB,CC,DD,FA)): put(fx,a-.14,whoosh(.3),.8,(-1)**i*.3)
put(fx,A,popx(),.5); put(fx,A+.3,flt(noise(2.2),[200,1100],'band')*np.sin(np.pi*tt(2.2)/2.2)*(.6+.4*np.sin(2*np.pi*.9*tt(2.2))),.28)   # волны
for q in(.5,.75,1.6): put(fx,A+q,sweep(1500,1100,.16,.03),.14,.5)   # чайки
for q in(word('a1',5),word('a1',5)+.75,word('a2',2)): coughs(q)
put(fx,word('a2',3),popx(420),.6); timer(word('a2',3)+.1,pickA); press(pickA); put(fx,pickA+.05,whoosh(.25),.6)
for i in range(12): put(fx,flea-.05+i*.07,boing(.12,R.uniform(420,800)),.28,R.uniform(-.7,.7))
put(fx,flea-.1,popx(300),.6); stamp(stA)
put(fx,on-.12,whoosh(.2,300,3000,False),.6); put(fx,on+.12,thud(.25,110),.7); timer(on+.2,no); press(no); put(fx,no+.18,splat(),.35); put(fx,no+.18,whoosh(.35,600,7000),.8)
put(fx,line,sweep(260,1150,at('b2')+V['b2']['dur']-line-.15),.2); put(fx,at('b2')+V['b2']['dur']-.15,ding(91),.6); put(fx,no+.9,popx(),.5)
for q in(sh,sh+.36,sh+.74): put(fx,q,flt(noise(.24),[1500,7000],'band')*np.abs(np.sin(2*np.pi*13*tt(.24))),.4,.4)
timer(word('c1',5)-.3,pickC); press(pickC); put(fx,pickC-.1,sweep(300,520,.2),.25)
put(fx,rats,thud(.5,70),1.); put(fx,rats,whoosh(.3),.7)
for i in range(16): put(fx,rats+R.uniform(0,1.5),squeak(R.uniform(2000,3400)),.42,R.uniform(-.8,.8))
stamp(stC); put(fx,go,whoosh(.35),.8); steps(go,go+.6,4)
for i in range(5): put(fx,DD+.2+i*.42,sweep(4300,4250,.05),.10,-.6); put(fx,DD+.27+i*.42,sweep(4300,4250,.05),.10,-.6)   # сверчки
for q in(ill,ill+.9,cgh+.25,cgh+.95): coughs(q,.5,.5)
for i in range(3): put(fx,ask-.5+i*.17,thud(.12,140),.75,.2)
timer(ask,pickD); press(pickD); put(fx,jug-.15,flt(noise(.8),[500,2200],'band')*(np.sin(2*np.pi*15*tt(.8))>0),.14); put(fx,jug+.7,thud(.16,160),.55); put(fx,jug+.72,sweep(500,900,.12),.25); stamp(cgh,True)
put(fx,WI-.1,sweep(300,900,.5),.25); put(fx,WI+.1,squeak(700,.18),.5,-.5); put(fx,WI+.3,squeak(900,.4),.5,-.5)   # петух
put(fx,alive,thud(.7,50),1.2); put(fx,alive,crashc(1.2),.4); [put(fx,alive+i*.07,ding(84+[0,4,7,12][i],.6),.45) for i in range(4)]
put(fx,dist,whoosh(.5,300,4000),.8); put(fx,dist+.1,boing(.5,240),.4)
for i in range(15): put(fx,FA+.3+i*1.6/15,popx(330+i*24),.26,(i%5-2)*.2)
put(fx,kar,thud(.5,60),1.); put(fx,kar,ding(88),.5)
put(fx,CT-.02,whoosh(.35),.7)
for i in range(4): put(fx,CT+.12+i*.08,marimba([72,75,79,84][i],.35),.6); put(fx,dig+i*.16,popx(380+i*90),.6,(-1)**i*.4)
put(fx,sw,whoosh(.4,300,3500,False),.9); put(fx,sw+.35,thud(.3,85),.7); put(fx,E-UP,sweep(200,700,UP-.02),.2)
finish(D+'/mix_raw.wav')
