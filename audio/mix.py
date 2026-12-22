"""Музыка (синтез), звуковые эффекты и сведение с голосом -> public/reel-mix.m4a"""
import json, os, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
H=os.path.dirname(os.path.abspath(__file__)); T=json.load(open(H+'/../src/reel/timeline.json')); V=T['voice']; SC=T['scenes']
SR=44100; BAR=T['bar']; B=T['beat']; N=int(SC['end']*SR); R=np.random.default_rng(7)
mus=np.zeros((N+SR*3,2)); fx=np.zeros((N+SR*3,2)); vo=np.zeros(N+SR*3)
tt=lambda d: np.arange(int(d*SR))/SR
def flt(x,f,k='low',o=2): return sosfilt(butter(o,np.array(f)/(SR/2),k,output='sos'),x)
def put(bus,at,x,g=1.,pan=0.):
    i=int(round(at*SR)); 
    if i<0: x=x[-i:]; i=0
    n=min(len(x),len(bus)-i); 
    if n>0: bus[i:i+n,0]+=x[:n]*g*np.sqrt((1-pan)/2)*1.414; bus[i:i+n,1]+=x[:n]*g*np.sqrt((1+pan)/2)*1.414
fade=lambda x,a=.003,r=.01: x*np.minimum(1,np.minimum(np.arange(len(x))/(a*SR+1),(len(x)-1-np.arange(len(x)))/(r*SR+1)))
hz=lambda m:440*2**((m-69)/12)
noise=lambda d:R.standard_normal(int(d*SR))
word=lambda k,i:V[k]['at']+V[k]['words'][i][1]
# ---------- инструменты
def kick(): t=tt(.32); return np.sin(2*np.pi*(48*t+ (150/28)*(1-np.exp(-28*t))))*np.exp(-9*t)+.25*fade(flt(noise(.32),3000)*np.exp(-160*t))
def snare(): t=tt(.22); return .55*np.sin(2*np.pi*190*t)*np.exp(-26*t)+.55*flt(noise(.22),[1200,8500],'band')*np.exp(-19*t)
def clap(): t=tt(.25); e=sum(np.where(t>=d,np.exp(-90*np.maximum(0,t-d)),0) for d in(0,.011,.022))+1.1*np.where(t>=.03,np.exp(-20*np.maximum(0,t-.03)),0); return .5*flt(noise(.25),[900,5200],'band')*e
def hat(d=.05): t=tt(d+.03); return .5*flt(noise(d+.03),7500,'high')*np.exp(-t/d*3)
def pluck(m,d=.45,br=.5):
    f=hz(m); t=tt(d); x=sum((np.exp(-(3+2.2*n)*t*2.2)/n**(1.6-br))*np.sin(2*np.pi*f*n*t+n) for n in range(1,9)); return fade(x*.5,.002,.03)
def marimba(m,d=.6): f=hz(m); t=tt(d); return fade(np.sin(2*np.pi*f*t)*np.exp(-7*t)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-22*t)+.12*np.sin(2*np.pi*f*9.2*t)*np.exp(-45*t),.002,.03)
def bass(m,d=.3): f=hz(m); t=tt(d); x=np.sin(2*np.pi*f*t)+.45*np.sin(4*np.pi*f*t)*np.exp(-6*t)+.2*np.sin(6*np.pi*f*t)*np.exp(-12*t); return fade(np.tanh(1.5*x)*np.exp(-2.2*t),.004,.04)*.7
def square(m,d=.12,du=.25): f=hz(m); t=tt(d); return fade(np.where((f*t)%1<du,1.,-1.)*np.exp(-5*t),.001,.01)*.35
def saw(m,d=.4,cut=2600): t=tt(d); x=sum(((hz(m)*(1+q)*t+q*90)%1)*2-1 for q in(-.006,0,.006)); return fade(flt(x/3,cut),.006,.05)*.6
def brass(ms,d=.2): t=tt(d); x=sum(saw(m,d,3400) for m in ms); return x*np.minimum(1,t/.02)*np.exp(-3*t)*.6
def whistle(m,d=.3): f=hz(m); t=tt(d); ph=np.cumsum(f*(1+.008*np.sin(2*np.pi*6*t)*np.minimum(1,t*6)))/SR; return fade((np.sin(2*np.pi*ph)+.12*np.sin(4*np.pi*ph)+.05*flt(noise(d),[1500,5000],'band'))*.5,.02,.05)
def crashc(d=1.6): t=tt(d); return flt(noise(d),4200,'high')*np.exp(-3*t)*.45
# ---------- гармония и темы
VER=[(36,[60,63,67]),(41,[60,65,68]),(36,[60,63,67]),(43,[59,62,65])]
CHO=[(39,[58,63,67]),(46,[58,62,65]),(36,[60,63,67]),(44,[56,60,63])]
THEME=[[67,0,70,0,75,74,70,0],[65,0,70,0,74,72,70,0],[75,0,75,74,72,0,67,0],[72,0,70,68,67,0,65,0]]
RIFF=[[60,0,63,0,0,67,66,67],[68,0,65,0,0,60,0,0],[60,0,63,0,0,67,66,67],[65,0,62,0,59,0,55,0]]
SW=.022
def step(b0,i): return b0+i*B/2+(SW if i%2 else 0)
def drums(b0,b1,lvl=1.,style='kit'):
    t=b0;i=0
    while t<b1-1e-3:
        at=t+(SW if i%2 else 0); q=i%8
        if style=='kit':
            if q in(0,3,4) : put(mus,at,kick(),.85*lvl)
            if q in(2,6): put(mus,at,clap(),.62*lvl); put(mus,at,snare(),.4*lvl)
            put(mus,at,hat(.03 if i%2==0 else .07),.34*lvl,.25)
        if style=='light':
            if q in(0,4): put(mus,at,kick(),.6*lvl)
            put(mus,at,hat(.03),.3*lvl,.3)
            if q in(2,6): put(mus,at,marimba(91,.08),.18*lvl,-.4)
        if style=='chip':
            if q in(0,3,4): put(mus,at,np.sign(kick())*.3,.8)
            if q in(2,6): put(mus,at,fade(np.repeat(noise(.02),6)[:int(.1*SR)]*np.linspace(1,0,min(int(.1*SR),len(np.repeat(noise(.02),6)[:int(.1*SR)])))),.17)
        if style=='wood':
            if q in(0,4): put(mus,at,kick(),.45)
            put(mus,at,flt(noise(.06),[3000,9000],'band')*np.exp(-tt(.06)*50),.22,.3); 
            if q in(2,5,6): put(mus,at,marimba(84,.09),.5,-.3)
        if style=='synth':
            if q%2==0: put(mus,at,kick(),.9)
            if q in(2,6): put(mus,at,snare(),.7); put(mus,at,flt(noise(.3),[700,6000],'band')*np.exp(-tt(.3)*9),.28)
            put(mus,t+B/4,hat(.05),.3,-.2)
        if style=='tuba':
            if q in(0,4): put(mus,at,kick(),.6)
            if q in(2,6): put(mus,at,clap(),.45)
            if i%2: put(mus,at,marimba(79,.07),.3,.3)
        t+=B/2;i+=1
def verse(b0,b1,lead=True,bg=1.,oct=0):
    k=int(round(b0/BAR*8)); t=b0
    while t<b1-1e-3:
        bar=(k//8)%4; q=k%8; root,ch=VER[bar]; at=t+(SW if q%2 else 0)
        if q%2==0: put(mus,at,bass(root+[0,7,12,7][q//2],.26),.72*bg)
        else: 
            for n in ch: put(mus,at,pluck(n,.16,.2),.17*bg,-.35)
        if lead and RIFF[bar][q]: put(mus,at,pluck(RIFF[bar][q]+12+oct,.35,.7),.42*bg,.2)
        t+=B/2;k+=1
def chorus(b0,b1,off=None,lead=True):
    k0=int(round(b0/(B/2))); k=0;t=b0
    while t<b1-1e-3:
        bar=(k//8)%4;q=k%8;root,ch=CHO[bar];at=t+(SW if q%2 else 0)
        put(mus,at,bass(root+(12 if q%2 else 0),.22),.7)
        if q in(0,3,6): put(mus,at,brass(ch,.2),.42,-.15)
        n=THEME[bar][q]
        if n and lead: put(mus,at,marimba(n+12,.4),.5,.25); put(mus,at,whistle(n+12,.2),.24,.1)
        if q%2: 
            for m in ch: put(mus,at,pluck(m+12,.14,.4),.11,.45)
        t+=B/2;k+=1
def lame(b0,b1,ph=0):
    t=b0;i=ph
    while t<b1-1e-3:
        put(mus,t,fade(np.sin(2*np.pi*hz([64,60,62,59][i%4])*tt(.42)*(1+.006*np.sin(tt(.42)*30)))*np.exp(-4*tt(.42)),.004,.05),.3); put(mus,t,hat(.02),.16); t+=B;i+=1
# ---------- форма
C0=SC
E=SC['end']-56.25; H2=V['hook2']['at']; BM=SC['boom']; MV=SC['move']
lame(0,BM-.35)
chorus(C0['boom'],C0['code']); drums(C0['boom'],C0['code']); put(mus,C0['boom'],crashc(),.6)
verse(C0['code'],C0['hero'],lead=False,bg=.8); drums(C0['code'],C0['hero'],1,'light')
verse(C0['hero'],SC['st'][0]); drums(C0['hero'],SC['st'][0]-B); put(mus,C0['hero'],crashc(1),.35)
s1,s2,s3,s4=SC['st']; ed=C0['move']
drums(s1,s2,1,'chip'); drums(s2,s3,1,'wood'); drums(s3,s4,1,'synth'); drums(s4,ed,1,'tuba')
def seq(b0,b1,fn):
    t=b0;i=0
    while t<b1-1e-3: fn(t,i); t+=B/4;i+=1
arp=[60,63,67,72]
seq(s1,s2,lambda t,i:(put(mus,t,square(arp[i%4]+(12 if i%8>3 else 0)+12,.09),.42,.2),i%2==0 and put(mus,t,square([36,36,43,48][i//2%4],.16,.5),.62)))
seq(s2,s3,lambda t,i:(i%2==0 and put(mus,t+(SW if i%4 else 0),pluck([72,75,79,75,77,72][i//2%6],.3,.9),.55,.2), i%4==0 and put(mus,t,pluck([36,43,41][i//4%3],.45,.9),1.)))
for n in [48,60,63,67,70]: x=saw(n,s4-s3,1900); x*=np.minimum(1,.15+np.maximum(0,np.arange(len(x))/SR-.5)*4); put(mus,s3,x*(.35+.65*np.minimum(1,((np.arange(len(x))/SR)%B)/(B*.6))),.26,0)
seq(s3,s4,lambda t,i:put(mus,t,saw([36,36,48,36][i%4],.11,1500),.55))
seq(s4,ed,lambda t,i:(i%2==0 and put(mus,t+(SW if i%4 else 0),marimba([72,79,75,84,79,75,72,67][i//2%8],.5),.75,.2), i%4==0 and put(mus,t,bass([36,31][i//4%2],.34),1.)))
cr=word('move1',4); land=word('move2',4)+.1
verse(ed,cr-.05); drums(ed,cr-.05)
v0=SC['crash']-2*B; verse(v0,SC['crash'],lead=False); drums(v0,SC['crash']); 
HIT=SC['hit']; BRK=SC['brk']; SHUT=SC['shut']; DROP=SC['drop']
seq(SC['crash'],HIT,lambda t,i:put(mus,t,snare(),.16+.05*i)); 
for i in range(3): put(mus,HIT+B*(i+.6),kick(),.55); put(mus,HIT+B*(i+.6),bass(31,.4),.5)
chorus(BRK,SC['format'],lead=False); drums(BRK,SC['format']); put(mus,BRK,crashc(),.6)
verse(SC['format'],SC['full']); drums(SC['format'],SC['full'])
chorus(SC['full'],SC['iter']); drums(SC['full'],SC['iter']-B); put(mus,SC['full'],crashc(),.5)
f,q2,i4=V['iter2']['at'],V['iter3']['at'],V['iter4']['at']
verse(SC['iter'],f,lead=False,bg=.8); drums(SC['iter'],f,1,'light')
verse(f,q2,oct=12); drums(f,q2,1,'tuba')
seq(q2,i4-.1,lambda t,i:(put(mus,t,kick() if i%2==0 else hat(.05),.75 if i%2==0 else .4), i%4==2 and put(mus,t,clap(),.55), put(mus,t,pluck([72,75,79,84,82,79,75,74][i%8],.12,.8),.42,.2), i%2==0 and put(mus,t,bass(36+(i//2%2)*12,.12),.7)))
chorus(SC['cta'],E+55.1); drums(SC['cta'],E+55.1); put(mus,SC['cta'],crashc(),.5)
# "остановка плёнки" перед петлёй
a,b=int((E+54.95)*SR),int((E+55.22)*SR); seg=mus[a:b].copy(); u=np.linspace(0,1,b-a); idx=(u-u*u/2)*(b-a); 
for c in(0,1): mus[a:b,c]=np.interp(idx,np.arange(b-a),seg[:,c])*(1-u**3)
mus[b:]=0; lame(E+55.63,SC['end'],0)
# ---------- эффекты
def whoosh(d=.35,lo=300,hi=5000,up=True):
    n=int(d*SR); x=noise(d); u=np.linspace(0,1,n); o=np.zeros(n); K=10
    for k in range(K): c=lo*(hi/lo)**((k+.5)/K); p=(k+.5)/K; w=np.exp(-((u-(p if up else 1-p))*4.2)**2); o+=flt(x,[c*.7,min(c*1.4,20000)],'band')*w
    return o*np.sin(np.pi*u)**.7*.9
def sweep(f0,f1,d,vib=0,sh='sin'): t=tt(d); f=f0*(f1/f0)**(t/d)*(1+vib*np.sin(2*np.pi*24*t)); ph=np.cumsum(f)/SR; return fade(np.sin(2*np.pi*ph)+.2*np.sin(4*np.pi*ph),.004,.03)*.5
popx=lambda f=420: sweep(f,f*2.4,.07)*np.exp(-tt(.07)*18)*1.7
def boing(d=.55,f=170): t=tt(d); ph=np.cumsum(f*(1+.55*np.exp(-5*t)*np.sin(2*np.pi*(17-9*t)*t)))/SR; return fade((np.sin(2*np.pi*ph)+.4*np.sin(6*np.pi*ph))*np.exp(-5*t),.003,.05)*.7
def thud(d=.5,f=62): t=tt(d); return np.tanh(2*np.sin(2*np.pi*(f*t+5*(1-np.exp(-30*t))))*np.exp(-8*t))*.9+flt(noise(d),900)*np.exp(-22*t)*.7
def key(): t=tt(.035); return flt(noise(.035),[1800,7000],'band')*np.exp(-t*150)*.7+np.sin(2*np.pi*R.uniform(700,1000)*t)*np.exp(-t*170)*.2
def glass(d=1.2,n=40,sp=.35):
    o=np.zeros(int(d*SR))
    for _ in range(n):
        a=int(R.uniform(0,1)**2*sp*SR); L=R.uniform(.06,.4); t=tt(L); x=np.sin(2*np.pi*R.uniform(2200,9500)*t)*np.exp(-t*R.uniform(12,40))*R.uniform(.05,.22); m=min(len(x),len(o)-a); o[a:a+m]+=x[:m]
    return o+flt(noise(d),3500,'high')*np.exp(-tt(d)*20)*.5
def splat(): t=tt(.35); return flt(noise(.35),[200,1500],'band')*np.exp(-t*17)*1.3*(1+.6*np.sin(2*np.pi*38*t))+sweep(320,70,.35)*np.exp(-t*9)
def ring(d=.6): t=tt(d); return fade((np.sin(2*np.pi*2100*t)+.7*np.sin(2*np.pi*2640*t)+.3*np.sin(2*np.pi*5300*t))*(.5+.5*np.sign(np.sin(2*np.pi*23*t))),.005,.06)*.25
def ding(m=88,d=.9): t=tt(d); f=hz(m); return fade((np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.76*t)*np.exp(-6*t))*np.exp(-5*t),.002,.05)*.4
def typing(a,s,cps,g=.22):
    for i,c in enumerate(s):
        if c!=' ' : put(fx,a+i/cps,key(),g*R.uniform(.6,1),R.uniform(-.2,.2))
typing(0,' крутое видео',19/3.2); put(fx,H2,popx(300),.4)
put(fx,word('hook2',3),sweep(500,330,.14),.3); put(fx,word('hook2',3)+.16,sweep(330,180,.3),.3)   # унылый "ту-ту"
put(fx,BM-.35,whoosh(.36),.9); put(fx,BM,sweep(260,900,.42),.35); put(fx,BM+.67,thud(),.9); put(fx,BM+.67,boing(),.5); put(fx,BM+.67,glass(.5,10,.1),.2)
put(fx,SC['code']-.18,whoosh(.2,200,2500,False),.7); put(fx,SC['code'],thud(.35),.8)
x=word('code1',1)+.14; put(fx,x,sweep(170,120,.32,0)*1.6,.55); w5=word('code1',5); put(fx,w5-.06,whoosh(.35),.8); typing(w5,'x'*22,30,.25); c7=word('code1',7)+.05; put(fx,c7,popx(300),.8); put(fx,c7,ding(84),.5); put(fx,c7,boing(.4,220),.35)
for i in range(5): put(fx,word('code2',4)+.28+i*.07,thud(.14,110),.45); put(fx,word('code2',7)+i*.09,marimba([72,75,79,82,84][i],.3),.6)
put(fx,SC['hero']-.27,whoosh(.32,300,3500,False),.7); d=SC['hero']+.12; put(fx,d,thud(.3,90),.7); put(fx,d,boing(.5,140),.5)
k=word('hero1',4); put(fx,k,popx(260),.9); put(fx,k+.08,popx(420),.7); put(fx,k+.16,popx(560),.7); put(fx,V['hero2']['at'],splat(),.5)
g=word('hero2',5); put(fx,g-.12,sweep(1500,500,.22),.25); put(fx,g+.13,glass(.35,7,.05),.35); put(fx,g+.13,thud(.2,130),.5); l=word('hero2',8); put(fx,l-.25,popx(500),.6)
for r in(0,.42,.84): put(fx,l+r,ring(.34),.42,.3)
def steps(a,b,sp=1):
    t=a;i=0
    while t<b: put(fx,t,flt(noise(.05),[250,1800],'band')*np.exp(-tt(.05)*70),.5,(-1)**i*.3); t+=B/2/sp;i+=1
steps(l+.1,SC['style'],1.5); put(fx,SC['style']-.16,whoosh(.32),.8); steps(SC['style'],SC['move']-.05)
for i,a in enumerate(SC['st']): put(fx,a-.12,whoosh(.28),.75,(-1)**i*.3)
seq(s1+.05,s1+.4,lambda t,i:put(fx,t,square([84,88,91,96][i%4],.06),.35)); put(fx,s2,flt(noise(.3),[1500,9000],'band')*np.exp(-tt(.3)*9)*(1+np.sin(tt(.3)*400)),.35); put(fx,s3,flt(np.sign(np.sin(2*np.pi*100*tt(.45))),3000)*np.exp(-tt(.45)*4)*(noise(.45)>-.6),.08); put(fx,s4-.12,splat(),.4)
put(fx,SC['move'],thud(.3),.6); put(fx,MV+.45,sweep(300,340,.1),.25); put(fx,MV+1.25,sweep(260,200,.12),.25)
jump=word('move2',0)+.02; t=tt(jump-cr); put(fx,cr-.1,sweep(210,95,.4,.05),.5); put(fx,cr+.25,fade(flt(noise(jump-cr),[600,2600],'band')*(np.sin(2*np.pi*(12+22*t)*t)>0)*np.linspace(.2,1,len(t)),.01,.02),.2)
put(fx,jump,whoosh(.3),.8); put(fx,jump,sweep(420,1350,(land-jump)*.45),.32); put(fx,jump+(land-jump)*.45,sweep(1350,300,(land-jump)*.55),.32); put(fx,land,splat(),1.); put(fx,land,thud(),1.); put(fx,land+.42,boing(.7,190),.8)
put(fx,SC['crash']-.16,whoosh(.3),.9); steps(SC['crash'],HIT-.05,3); put(fx,SC['crash'],sweep(180,1400,HIT-SC['crash']),.22); put(fx,HIT,thud(.8,50),1.3); put(fx,HIT,glass(1,30,.12),.8)
put(fx,HIT+.33,glass(.4,8,.06),.5); put(fx,HIT+.61,glass(.4,8,.06),.5); put(fx,HIT+.5,sweep(900,620,.8,.03),.13); put(fx,BRK,glass(1.8,120,.8),1.15); put(fx,BRK,thud(.6,55),.9)
vt=word('format',2); put(fx,vt,sweep(300,900,.18),.45); put(fx,vt+.15,boing(.5,240),.6); put(fx,word('format',3),popx(),.8); put(fx,word('format',5),ding(91),.5); put(fx,word('format',5)+.12,ding(95),.4); put(fx,word('format',7),popx(560),.8)
for i in range(6): put(fx,SC['full']-.02+i*.075,whoosh(.14,600,5000),.4,(-1)**i*.5)
put(fx,SC['full']+.35,popx(350),.6); 
for dl in(0,.07): put(fx,SHUT+dl,flt(noise(.05),[1500,9000],'band')*np.exp(-tt(.05)*60),1.1)
put(fx,SHUT,ding(96),.3); put(fx,SC['iter']-.24,whoosh(.28),.8)
put(fx,f,popx(),.7); seq(f+.1,q2-.1,lambda t,i:i%2==0 and put(fx,t,sweep(500 if i%4 else 700,900 if i%4 else 420,.09),.2)); put(fx,q2-.05,whoosh(.35),.8); steps(q2,i4-.05,4); put(fx,i4-.05,popx(300),.7)
put(fx,i4+.1,sweep(1500,240,DROP-i4-.1),.3); put(fx,DROP,thud(1.,44),1.6); put(fx,DROP,splat(),.7); put(fx,DROP,crashc(1.2),.5)
for i in range(5): put(fx,DROP+.28+i*.12,whistle(96+(i%2)*3,.07),.3,(-1)**i*.6)   # птички
put(fx,SC['cta']-.14,whoosh(.28),.8); put(fx,V['cta']['at']+.06,popx(),.7); put(fx,word('cta',1),ding(88),.5)
for i in range(3): put(fx,word('cta',5)+.42+i*.3,popx(380+i*90),.7,(-1)**i*.4)
put(fx,E+54.2,ring(.6),.55,.4); put(fx,E+54.72,sweep(300,180,.14),.4); put(fx,E+54.86,whoosh(.4),1.); steps(E+54.86,E+55.2,4); put(fx,E+55.25,sweep(900,260,.38),.22); put(fx,E+55.63,thud(.3,85),.8); put(fx,E+55.7,popx(300),.4); typing(E+55.75,'сделай',19/3.2)
# ---------- голос: срез низа, лёгкий компрессор, присутствие
for k,v in V.items():
    x,sr=sf.read(f'{H}/voice/{k}.flac'); x=x if sr==SR else resample_poly(x,SR//50,sr//50); x=flt(x,75,'high'); x+=.18*flt(x,3000,'high',1); x/=np.abs(x).max()
    e=np.sqrt(flt(x*x,18,'low',1).clip(1e-6)); x=x*np.minimum(1.9,(.24/np.maximum(e,.05))**.5); x=np.tanh(x*1.2); x=x/np.sqrt((x[np.abs(x)>.03]**2).mean())*.2
    i=int(v['at']*SR); vo[i:i+len(x)]+=fade(x,.004,.02)
ir=noise(.35)*np.exp(-tt(.35)*16); ir/=np.sqrt((ir**2).sum())
for c in(0,1): mus[:,c]+=.10*fftconvolve(mus[:,c],ir)[:len(mus)]; fx[:,c]+=.12*fftconvolve(fx[:,c],ir)[:len(fx)]
env=np.sqrt(flt(vo*vo,9,'low',1).clip(0)); duck=1/(1+3.8*np.minimum(1,env/.13)); dfx=1/(1+1.9*np.minimum(1,env/.13))
mus*=.34; fx*=.56; mix=(mus*duck[:,None]+fx*dfx[:,None]+vo[:,None]*1.0)[:N]
mix=np.tanh(mix*1.05); mix[-int(.004*SR):]*=np.linspace(1,0,int(.004*SR))[:,None]
sf.write(H+'/mix_raw.wav',mix,SR); os.makedirs(H+'/../public',exist_ok=True)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); s=vo[:N]!=0
print('voice',round(rms(vo[:N][s]),1),'music under voice',round(rms((mus*duck[:,None])[:N][s]),1),'fx under voice',round(rms((fx*dfx[:,None])[:N][s]),1),'music solo',round(rms((mus*duck[:,None])[:N][~s]),1))
