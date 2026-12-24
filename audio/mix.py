"""Рил «Как делать мультики»: партитура и эффекты -> audio/mix_raw.wav"""
from synth import *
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
finish(H+'/mix_raw.wav')
