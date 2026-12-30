"""Last night of 2026: node capture.cjs <each scene> <folder>, then python3 edit.py <folder>"""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent.parent/'quiz'))
from reel import *
root=Path(sys.argv[1]);FPS=30;GOLD='#ffe08b'
# scene, seconds, programme time at its first frame (shots.cjs)
cuts=[('jam',4.2,-29.6),('crowd',3.6,9.7),('walk',3.8,-28.9),('home',3.8,13.1),('drone',7.8,2.6),('fire',2.6,11),('aerial',3.6,15.2),('finale',5.4,17.1),('bye',6.4,21.6)]
frames,at=[],{}
for name,d,_ in cuts:
 at[name]=len(frames)/FPS;frames+=[root/name/f'{i}.jpg' for i in range(round(d*FPS))]
total=len(frames)/FPS;s=Sound(total);rng=np.random.default_rng(3)
# Every burst on screen is heard, a little late, duller from the traffic and from the air
def crackle(t,d,vol):
 n=int(d*RATE);x=np.zeros(n);hits=rng.integers(0,n-400,int(d*70))
 for h in hits:x[h:h+400]+=rng.normal(size=400)*np.exp(-np.arange(400)/60)*rng.uniform(.3,1)
 s.add(t,vol*x*np.exp(-seconds(d)*1.1))
for name,d,start in cuts:
 near={'jam':.2,'walk':.4,'home':.22,'aerial':.6}.get(name,1)
 for b in json.loads((root/'programme.json').read_text()):
  t=b['t']-start+.12
  if not 0<=t<d-.05:continue
  if b['kind']=='fan':s.add(at[name]+t,.035*near*s.noise(.35,500,5000)*np.exp(-seconds(.35)*9));continue
  v=near*min(1,b['size']/75);s.thud(at[name]+t,.34*v,44+rng.uniform(-6,10),1.1)
  if near==1:s.add(at[name]+t,.12*v*s.noise(.5,200,3500)*np.exp(-seconds(.5)*12))
  if b['kind']=='willow' and near>.5:crackle(at[name]+t+.7,2.2,.05*v)
def crowd(t,d,vol):s.add(t,fade(vol*s.noise(d,300,2200)*(1+.35*np.sin(2*np.pi*.7*seconds(d))),.5,.6))
# Idling engines and a horn or two
s.add(0,fade(.12*s.noise(4.2,50,190),.05,.3));s.add(at['walk'],fade(.05*s.noise(3.8,50,190),.1,.3))
# Unhurried steps on the pavement
for k in range(12):s.add(at['walk']+.1+k*.29,.05*s.noise(.09,500,2600)*np.exp(-seconds(.09)*45))
for t,hz in((.05,392),(3.4,349)):
 q=seconds(.3);s.add(t,fade(.05*sum(np.sign(np.sin(2*np.pi*f*q)) for f in (hz,hz*1.26)),.02,.05))
for n,d,v in(('crowd',3.6,.05),('walk',3.8,.012),('drone',7.8,.03),('fire',2.6,.06),('finale',5.4,.09),('bye',6.4,.05)):crowd(at[n],d,v)
# The tune only starts once the sky does
for n,d,notes,v in(('crowd',3.6,(146.8,220,293.7),.05),('walk',3.8,(164.8,246.9,392),.08),('home',3.8,(130.8,196,329.6,493.9),.09),('drone',7.8,(174.6,261.6,349.2,440),.1),('fire',2.6,(130.8,196,329.6),.1),('aerial',3.6,(146.8,220,370),.1),('finale',5.4,(98,196,293.7,493.9),.13),('bye',6.4,(73.4,146.8,220,370),.13)):s.pad(at[n],min(d+.5,total-at[n]),notes,v)
for k,hz in enumerate((523.3,659.3,784,1046.5)):s.bell(at['drone']+.3+k*.25,hz,.07);s.bell(at['drone']+2.9+k*.3,hz*1.122,.08)
s.swish(at['bye']+4,.14,1);s.bell(at['bye']+5,587.3,.16);s.bell(at['bye']+5.1,880,.1)
line=lambda *l:layer(*l)
A=at;Y=1330
layers=[(0,4.1,line((300,'2025.10.18 영종 불꽃페스타',50,GOLD),(1215,'불꽃 10분 보려고',92,'white'),(1335,'3시간 갇혔던 그날 밤',104,GOLD))),
 (A['crowd']+.1,A['crowd']+1.7,line((Y,'예상은 5천 명',100,'white'))),(A['crowd']+1.8,A['crowd']+3.55,line((Y,'온 사람은 3만 명',112,GOLD))),
 (A['walk']+.1,A['walk']+3.75,line((1215,'근데 영종도 사람들은',88,'white'),(1335,'슬슬 걸어 나가서 보고',98,GOLD))),
 (A['home']+.2,A['home']+3.7,line((330,'거실 창문으로도 봤죠',98,GOLD))),
 (A['drone']+.4,A['drone']+2.7,line((Y,'하늘엔 드론 비행기',98,'white'))),(A['drone']+3.7,A['drone']+7.7,line((Y,'그리고 우리 인천대교',104,GOLD))),
 (A['fire']+.1,A['fire']+2.55,line((Y,'막힌 사람도, 걸어온 사람도',86,'white'))),
 (A['aerial']+.1,A['aerial']+3.55,line((Y,'이 하늘은 잊을 수가 없어서',90,GOLD))),
 (A['finale']+1.5,A['finale']+5.3,line((1215,'2026년 마지막 밤',96,GOLD),(Y,'게임에서 다시 쏘아 올렸어요',88,'white'))),
 (A['bye']+1.6,A['bye']+6.35,line((1215,'그날 밤을 같이 본',84,'white'),(Y,'그 사람한테 보내주세요',98,GOLD),CREDIT))]
says=[(.15,'불꽃 십 분 보려고 세 시간 갇혔던 그날 밤'),(A['crowd']+.1,'예상은 오천 명'),(A['crowd']+1.8,'온 사람은 삼만 명'),
 (A['walk']+.1,'근데 영종도 사람들은 슬슬 걸어 나가서 보고'),(A['home']+.2,'거실 창문으로도 봤죠'),(A['drone']+.4,'하늘엔 드론 비행기'),(A['drone']+3.7,'그리고 우리 인천대교'),
 (A['fire']+.05,'막힌 사람도 걸어온 사람도'),(A['aerial']+.1,'이 하늘은 잊을 수가 없어서'),(A['finale']+1.5,'이천이십육 년 마지막 밤 게임에서 다시 쏘아 올렸어요'),(A['bye']+1.6,'그날 밤을 같이 본 그 사람한테 보내주세요')]
render(Path(__file__).parent/'Yeongjong-Last-Night-2026.mp4',frames,FPS,layers,says,s,root)
