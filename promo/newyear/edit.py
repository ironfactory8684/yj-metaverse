from PIL import Image, ImageDraw, ImageFont
import sys
import numpy as np, wave, subprocess, pathlib
root=pathlib.Path('/tmp/yj27')
out=pathlib.Path(__file__).parent
scenes=[
(2.5,'2026 → 2027','영종도에서','두 해를 만나요','해넘이와 해맞이  ·  1박 2일'),
(2.5,'15:00','마시안해변','바다 앞 카페','따뜻한 커피로 여행 시작'),
(2.5,'16:00','왕산해수욕장','모래사장 산책','해가 지기 전 천천히 걸어요'),
(4,'17:26','왕산해수욕장','마지막 해넘이','영종도 일몰 예보 · 17시 26분'),
(2.5,'18:00','을왕리에서','조개구이','해변 따라 저녁 먹으러'),
(2.5,'20:00','오늘 묵을 곳은','오션 스테이','마시안 근처 오션뷰 호텔'),
(2.5,'06:00','거잠포선착장','새벽 산책','혼잡을 피해 일찍 도착해요'),
(4.5,'07:49','매도랑 너머','안녕, 2027','영종도 일출 예보 · 7시 49분'),
(2.5,'08:30','아침은 뜨끈한','해물칼국수','마시안에서 마무리'),
(2.5,'다른 해맞이 명소','산에서 본다면','백운산 정상','다음 여행을 위해 저장해 두세요')]
scenes.extend([
 (8,'15:00','바다 보며','커피와 크루아상','마시안 오션뷰 테라스'),
 (4.5,'18:00','불판에서 바로','가리비 한 입','을왕리 조개구이'),
 (4.5,'08:30','조개 듬뿍','면도 한 젓가락','마시안 해물칼국수')])
scenes.extend([
 (3,'20:00','체크인하고','603호 키 받기','오션 스테이 · 프런트'),
 (3,'20:10','문을 열면','통창 너머 서해','오션 스테이 · 603호'),
 (4,'20:15','창가에서 만난','달빛 바다','오션 스테이 · 오션뷰')])
scenes.extend([
 (4,'22:30','포근한','이불 속으로','603호 · 올해 마지막 밤'),
 (3,'05:10','새해 첫','기상','해 뜨기 전에 일어나요'),
 (3,'05:30','카드키 반납하고','체크아웃','오션 스테이 · 로비'),
 (3.5,'05:40','차에 타고','출발','마시란로'),
 (3,'05:45','가로등 따라','새벽 드라이브','거잠포선착장 가는 길'),
 (2.5,'05:55','거잠포선착장','도착','잠진도길')])
scenes.extend([
 (4,'05:55','선착장에','주차하고','거잠포선착장'),
 (3.5,'05:57','차에서','내려요','바닷바람에 옷깃을 여며요'),
 (2.5,'05:58','불빛 따라','부두로','거잠포선착장'),
 (3,'07:25','첫 해를','기다리는 사람들','매도랑이 보이는 곳')])
scenes.extend([
 (2.5,'07:53','첫 해를 뒤로하고','돌아가는 길','거잠포선착장'),
 (2.5,'07:55','주차장에','다시 도착','거잠포선착장'),
 (3.5,'08:00','차에 타고','아침 먹으러','오늘의 첫 끼는 해물칼국수'),
 (3.5,'08:00','마시안해변으로','출발','거잠포에서 마시안까지'),
 (3,'08:15','해변 따라','마시란로','마시안해변'),
 (3,'08:20','식당 앞에','주차하고','마시안 해물칼국수'),
 (3.5,'08:20','차에서 내려','식당으로','마시안해변'),
 (5,'08:25','따뜻한','가게 안으로','마시안 해물칼국수')])
scenes.append((2.5,'08:25','자리에 앉으면','한 그릇 가득','마시안 해물칼국수'))
order=[0,1,10,2,3,4,11,5,13,14,15,16,17,18,19,20,21,22,23,24,6,25,7,26,27,28,29,30,31,32,33,34,12,9]
episode=int(sys.argv[1]) if len(sys.argv)>1 else 0
names=['Yeongjong-2027-breakfast','01-Wangsan-sunset','02-Geojampo-sunrise','03-Baegunsan']
if episode:
 scenes.extend([
  (3,'새해 해맞이','영종도 백운산','정상에서 맞는 새해','2027. 1. 1.  ·  백운산 정상'),
  None,
  (3,'해 뜨기 전','정상 데크로','한 걸음 더','동쪽 능선 너머로 밝아오는 하늘'),
  (5,'07:49','능선 위로','새해 첫 해','07:49는 영종도 해수면 기준 예보'),
  (3,'새해 아침','새해 복 많이','받으세요','정상에선 해가 보이는 시각이 달라져요')])
 scenes[0]=(2.5,'2026. 12. 31.','영종도에서','올해 마지막 노을','왕산 해넘이부터 오션뷰 숙소까지')
 scenes[17]=(3,'05:10','거잠포 해맞이','새해 첫 아침','2027. 1. 1.  ·  숙소에서 눈을 떠요')
 scenes[16]=(4,'22:30','올해 마지막','잠자리','다음 편  ·  거잠포에서 첫 해 보기')
 scenes[12]=(4.5,'08:30','새해 첫 끼는','해물칼국수','다음 편  ·  백운산 정상 해맞이')
 order={1:order[:12],2:order[12:-1],3:[35,37,38,39]}[episode]
lengths=[scenes[k][0] for k in order]
cuts={1:{0:2,1:1.5,10:5,2:2,4:1.5,11:3.5,5:1.5,13:2,14:2,15:3,16:3},
      2:{17:2.5,18:1.5,19:2,20:1.5,21:1.5,22:2,23:2,24:1.5,6:1.5,25:2,26:1.5,27:1.5,28:2,29:1.5,30:1.5,31:2,32:2,33:3,34:2,12:4}}
scenes=[(cuts.get(episode,{}).get(k,scenes[k][0]),*scenes[k][1:]) for k in order]
def frame(i,j):
 n=int(scenes[i][0]*24)
 count=int(lengths[i]*24)
 # Keep short walking and driving excerpts at normal pace.
 if episode and order[i] in [1,2,4,5,6,20,21,24,25,26,27,30]:
  return j+(count-n)//2
 return round(j*(count-1)/(n-1))

def font(size,weight='Black'):
 return ImageFont.truetype(str(pathlib.Path.home()/'Library/Fonts'/('Pretendard-'+weight+'.otf')),size)
def layer(i):
 _,time,a,b,sub=scenes[i]
 key=order[i]
 im=Image.new('RGBA',(1080,1920))
 d=ImageDraw.Draw(im)
 for y in range(1920):
  alpha=int(156*max(0,1-y/705)**.7+156*max(0,min(1,(y-1200)/480)))
  d.line((0,y,1080,y),fill=(10,18,35,alpha))
 gold='#ffdf73'
 def write(x,y,s,size,ink='white',weight='Black',anchor='mm',edge=0):
  f=font(size,weight)
  while f.getlength(s)>878:
   size-=2
   f=font(size,weight)
  if edge:d.text((x+2,y+6),s,font=f,anchor=anchor,fill='#151624b0',stroke_width=edge+1,stroke_fill='#151624b0')
  d.text((x,y),s,font=f,anchor=anchor,fill=ink,stroke_width=edge,stroke_fill='#16182b')
 if episode:
  write(520,167,f'영종도 새해 여행    /    {episode:02d}   ·   03',34,'white','Bold',edge=2)
 stamp=('12.31   |   ' if episode==1 or (not episode and i<12) else '01.01   |   ')+time if key not in [0,9,35,37,39] else time
 w=font(42,'ExtraBold').getlength(stamp)/2+32
 d.rounded_rectangle((520-w,221,520+w,292),36,fill=gold)
 write(520,258,stamp,42,'#14182c','ExtraBold')
 lower=10<=key<=34 and key!=17
 if lower:
  write(510,1358,a+' '+b,69,gold,edge=4)
 else:
  write(520,367,a,94,edge=4)
  write(520,480,b,107,gold,edge=4)
  write(514,1385,sub,54,'white','ExtraBold',edge=3)
 write(514,1484,'영종 메타버스    /    '+(sub if lower else '백운산 정상' if episode==3 else '1박 2일 추천 코스'),32,'white','Bold',edge=1)
 write(514,1540,'© OpenStreetMap contributors  ·  openstreetmap.org/copyright',22,'#eeeeee','Medium')
 return im
sr=48000
rng=np.random.default_rng(2027)
def wash(n,scale):
 noise=rng.standard_normal(n//scale+2)
 return np.interp(np.arange(n)/scale,np.arange(len(noise)),noise)
N=int(sum(s[0] for s in scenes)*sr)
t=np.arange(N)/sr
# Original synthesized surf, no music or sampled recordings.
audio=(wash(N,70)*.042+wash(N,13)*.024+wash(N,3)*.012)*(.64+.32*np.sin(1.85*t)+.16*np.sin(3*t))
if episode==3:audio*=.35
start=0
for i,(duration,*_) in enumerate(scenes):
 n=int(duration*sr)
 if order[i] in [1,4,5,8,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34]:
  ramp=np.minimum(1,np.minimum(np.arange(n),np.arange(n)[::-1])/(sr*.32))
  audio[start:start+n]*=1-.55*ramp
 start+=n
audio*=np.minimum(1,np.minimum(t,t[-1]-t)*2)
with wave.open(str(root/'sea.wav'),'wb') as file:
 file.setparams((1,2,sr,0,'NONE','NONE'))
 file.writeframes((audio.clip(-1,1)*32767).astype('<i2').tobytes())
cmd=['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','-','-i',str(root/'sea.wav')]
graph=[]
for i,(duration,*_) in enumerate(scenes):
 overlay=layer(i)
 overlay.save(root/f'text{i}.png')
 cmd+=['-i',str(root/f'text{i}.png')]
 shot=Image.open(root/f'{order[i]}-030.jpg').convert('RGBA')
 shot.alpha_composite(overlay)
 shot.convert('RGB').save(root/f'{i}-view.jpg',quality=92)
 if i==0:shot.convert('RGB').save(out/((names[episode] if episode else 'cover-winter')+'.jpg'),quality=96)
 end=sum(s[0] for s in scenes[:i+1])
 graph.append(f'[{i+2}:v]overlay=enable=gte(t\\,{end-duration})*lt(t\\,{end})')
cmd+=['-filter_complex','[0:v]'+ '[v];[v]'.join(graph)+f',fade=t=out:st={end-.4}:d=0.4[vout]','-map','[vout]','-map','1:a','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',str(out/(names[episode]+'.mp4'))]
proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
for i,(duration,*_) in enumerate(scenes):
 for j in range(int(duration*24)):
  proc.stdin.write((root/f'{order[i]}-{frame(i,j):03}.jpg').read_bytes())
proc.stdin.close()
assert proc.wait()==0
