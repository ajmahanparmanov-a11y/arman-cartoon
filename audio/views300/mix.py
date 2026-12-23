"""Рил «300 просмотров»: партитура и эффекты -> audio/views300/mix_raw.wav"""
import os, sys
D=os.path.dirname(os.path.abspath(__file__)); os.environ['REEL']=D; os.environ['REEL_TIMELINE']=D+'/../../src/views/timeline.json'; sys.path.insert(0,D+'/..')
from synth import *
near=lambda t: round(t/B)*B
BONK,BURST,SMASH=SC['bonk'],SC['burst'],SC['smash']; no=word('ban1',1); hit0=no+.4; chk=V['ban2']['at']; bad=word('ban2',2)+.35
big=word('hall2',1); sw=word('hall3',0)+.15; fin=word('hall3',1); talk=V['one2']['at']; empty=word('one3',0)
ch=V['two2']['at']-.06; duo=V['three2']['at']-.05; thr=duo+.45; got=word('three2',5)-.12; say=got+.12
logo=word('four1',2); slap=word('four1',3); shut=near(word('four2',3)+.1); cta=SC['cta']; dig=word('cta1',7); send=V['cta2']['at']; E=SC['end']
# ---------- музыка
verse(0,BONK); drums(0,BONK)
verse(SC['ban'],SC['hall'],lead=False,bg=.8); drums(near(hit0),SC['hall'],1,'light')
b2=near(big); verse(SC['hall'],b2); drums(SC['hall'],b2-B,1,'light'); chorus(b2,near(sw)); drums(b2,near(sw)); put(mus,b2,crashc(),.5)
for i,m in enumerate([55,54,53,48]): put(mus,fin+i*.13,brass([m,m+4,m+7],.3 if i==3 else .13),.5)
drums(SC['one'],near(talk),1,'tuba'); verse(SC['one'],near(talk),lead=False); lame(near(talk),near(empty))
chorus(BURST,SC['two']); drums(BURST,SC['two']); put(mus,BURST,crashc(),.7)
lame(SC['two'],ch-.25,2)
root=[36,41,36,43,39]; tune=[72,75,79,75]
for j,st in enumerate(['kit','chip','wood','synth','tuba']):   # каждые две доли новая аранжировка, вместе с картинкой
    a=ch+j*2*B; e=min(a+2*B,SC['three'])
    if e-a<.05: break
    drums(a,e,1,st); put(mus,a,crashc(.7),.35)
    for q in range(int(round((e-a)/(B/2)))):
        t=a+q*B/2; n=tune[q%4]+[0,2,0,5,3][j]
        [lambda:put(mus,t,pluck(n,.3,.7),.5,.2),lambda:put(mus,t,square(n+12,.1),.42,.2),lambda:put(mus,t,marimba(n,.4),.7,.2),lambda:put(mus,t,saw(n-12,.18,2400),.5),lambda:put(mus,t,whistle(n+12,.18),.35,.2)][j]()
        put(mus,t,bass(root[j]+(12 if q%2 else 0),.2),.65)
verse(SC['three'],near(duo)); drums(SC['three'],near(duo),1,'light'); chorus(near(duo),SC['four']); drums(near(duo),SC['four'])
verse(SC['four'],near(slap)); drums(SC['four'],near(slap),1,'tuba'); verse(near(slap),shut,lead=False); drums(near(slap),shut,1,'light')
t=SC['win']; n=int(round((SMASH-t)/(B/4)))
for i in range(n): put(mus,t+i*B/4,snare(),.1+.3*i/n)
for i in range(int(round((SMASH-t)/B))): put(mus,t+i*B,bass(43,.3),.7)
chorus(SMASH,cta); drums(SMASH,cta); put(mus,SMASH,crashc(),.8)
verse(cta,near(send),oct=12); drums(cta,near(send)); verse(near(send),E); drums(near(send),E)
# ---------- эффекты
steps(0,BONK-.05,1.5)
for i in range(9): put(fx,.06+i*(BONK-.25)/9,popx(300+i*55),.28,(-1)**i*.3)
put(fx,BONK,thud(.7,55),1.4); put(fx,BONK,splat(),.6); put(fx,BONK+.03,boing(.7,150),.7); put(fx,BONK+.55,sweep(700,170,.7,.03),.3)
for i in range(6): put(fx,BONK+.3+i*.13,whistle(96+(i%2)*3,.07),.28,(-1)**i*.6)
put(fx,SC['ban']-.2,whoosh(.25,300,4000,False),.8); put(fx,SC['ban']+.17,thud(.4,80),1.)
clang=lambda d=.9:sum(np.sin(2*np.pi*f*tt(d))*np.exp(-tt(d)*k)*g for f,k,g in((412,6,.5),(1130,8,.4),(1870,11,.3),(2910,15,.2)))
put(fx,SC['ban']+.17,clang(),.5); put(fx,no+.05,whoosh(.18,1200,7000),.6); put(fx,no+.08,sweep(260,120,.32),.3); put(fx,hit0,thud(.6,60),1.2); put(fx,hit0,clang(1.1),.75)
put(fx,chk-.15,whoosh(.3),.6)
for i in range(3): put(fx,chk+.42+i*.2,square(47,.13,.5),.6,.2)
put(fx,bad,thud(.35,90),1.); put(fx,bad,sweep(330,150,.45),.4)
put(fx,SC['hall']-.14,whoosh(.32),.8); put(fx,word('hall1',3)-.25,whoosh(.5,200,2500),.45); put(fx,word('hall1',3),popx(),.5)
put(fx,big-.05,whoosh(.45),.7); 
for i in range(24): put(fx,big+.02+i*.022,popx(R.uniform(260,800)),.24,R.uniform(-.7,.7))
def crowd(d): t=tt(d); return flt(noise(d),[500,3200],'band')*np.sin(np.pi*np.minimum(1,t/d))**.6*(.7+.3*np.sin(2*np.pi*7*t))*.5
def claps(a,d,n,g):
    for _ in range(n): put(fx,a+R.uniform(0,d),flt(noise(.03),[900,4000],'band')*np.exp(-tt(.03)*110),g*R.uniform(.5,1),R.uniform(-.8,.8))
claps(big+.1,.7,60,.45); put(fx,big+.05,crowd(.9),.35)
put(fx,sw-.02,whoosh(.28,500,7000),1.); 
for i in range(14): put(fx,sw+.05+i*.035,whoosh(.16,600,6000),.28,R.uniform(-.8,.8))
put(fx,fin,thud(.6,48),1.2); put(fx,fin,clang(.4),.25)
put(fx,SC['one']-.02,whoosh(.45,200,2500),.6); put(fx,V['one1']['at'],popx(),.5); put(fx,talk-.05,popx(300),.5)
put(fx,talk+.02,sweep(2600,2500,.3,.004),.09)   # микрофон свистнул
rr=np.random.default_rng(3)
for i in range(16): put(fx,talk+.3+i*(V['one2']['dur']-.1)/16,sweep(500+rr.uniform(0,250),1100,.1),.17,rr.uniform(-.8,.8))
put(fx,empty+.05,flt(noise(1.),[300,900],'band')*np.sin(np.pi*tt(1.))**2,.3)   # ветер
for i in range(3): put(fx,empty+.25+i*.22,sweep(4300,4250,.05),.12,.6)   # сверчок
put(fx,BURST-.34,sweep(300,1200,.3),.35); put(fx,BURST,thud(.9,46),1.5); put(fx,BURST,splat(),.5); claps(BURST+.1,SC['two']-BURST-.15,90,.45); put(fx,BURST+.05,crowd(1.1),.4)
put(fx,SC['two']-.14,whoosh(.3),.8); put(fx,V['two1']['at'],popx(),.5); put(fx,V['two1']['at']+.1,sweep(620,150,ch-V['two1']['at']-.3,.01),.26)
for j in range(5):
    a=ch+j*2*B
    if a<SC['three']-.1: put(fx,a-.1,whoosh(.25),.75,(-1)**j*.3); put(fx,a,popx(300+j*90),.7); put(fx,a+.03,ding(84+j*2,.5),.35)
put(fx,SC['three']-.14,whoosh(.28),.9); put(fx,V['three1']['at'],popx(),.5); fl=word('three1',3); put(fx,fl,sweep(800,220,.8,.03),.25); put(fx,fl+.9,thud(.2,120),.5)
put(fx,duo-.1,popx(260),.7); put(fx,thr,whoosh(got-thr,500,5000),.9); put(fx,thr,sweep(500,1200,(got-thr)*.5),.2); put(fx,got,popx(520),.8); put(fx,got+.02,ding(91),.5); put(fx,say,boing(.45,220),.45)
for i in range(7): put(fx,say+.35+i*.11,sweep(640-i*18,480-i*14,.08),.26,.4)   # смех друга
put(fx,SC['four']-.14,whoosh(.3),.8); put(fx,V['four1']['at'],popx(),.5); put(fx,logo-.5,sweep(300,900,.18),.35)
for i in range(5): a=slap+(0 if i==0 else .16+(i-1)*.12); put(fx,a,thud(.16,110),.8); put(fx,a,flt(noise(.06),[900,5000],'band')*np.exp(-tt(.06)*60),.8)
put(fx,V['four2']['at']-.25,whoosh(.35,200,2500),.5); steps(V['four2']['at'],shut-.1,2); put(fx,shut-.18,flt(noise(.18),[700,5000],'band')*(np.sin(2*np.pi*48*tt(.18))>0),.5); put(fx,shut,thud(.6,55),1.3); put(fx,shut,clang(.8),.7)
put(fx,SC['win']-.14,whoosh(.28),.8)
for i in range(4): put(fx,V['win']['at']+.06+i*.13,ding(84+[0,3,7,12][i],.4),.45); put(fx,V['win']['at']+.06+i*.13,popx(350+60*i),.4)
steps(SMASH-.42,SMASH-.03,5); put(fx,SMASH-.45,whoosh(.45),.9); put(fx,SMASH-.9,sweep(180,1500,.88),.2)
put(fx,SMASH,thud(1.,42),1.7); put(fx,SMASH,glass(1.2,50,.4),.5); put(fx,SMASH+.02,flt(noise(.9),[120,1400],'band')*np.exp(-tt(.9)*5),1.)
for i in range(9): put(fx,SMASH+.25+R.uniform(0,.9),thud(.14,R.uniform(90,160)),.35,R.uniform(-.7,.7))
claps(SMASH+.3,cta-SMASH-.35,150,.5); put(fx,SMASH+.2,crowd(2.2),.5); put(fx,SMASH+.5,ding(96),.5)
put(fx,cta-.03,whoosh(.35),.8)
for i in range(4): put(fx,cta+.14+i*.09,marimba([72,75,79,84][i],.35),.6)
put(fx,word('cta1',3),popx(),.6)
for i in range(4): put(fx,dig+.13+i*B*.29,popx(380+i*90),.55,(-1)**i*.4)
put(fx,send,whoosh(.4),1.); put(fx,send+.25,whoosh(E-send-.4,600,4000),.35); steps(near(send+.35),E-.02,1.5)
finish(D+'/mix_raw.wav')
