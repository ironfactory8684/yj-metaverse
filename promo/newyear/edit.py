from PIL import Image, ImageDraw, ImageFont
import numpy as np, wave, subprocess, pathlib
root=pathlib.Path('/tmp/yj27')
out=pathlib.Path(__file__).parent
scenes=[
(2.5,'2026 → 2027','영종도에서','두 해를 만나요','해넘이와 해맞이  ·  1박 2일'),
(2.5,'15:00','마시안해변','바다 앞 카페','따뜻한 커피로 여행 시작'),
(2.5,'16:00','왕산해수욕장','모래사장 산책','해가 지기 전 천천히 걸어요'),
(4,'17:00','왕산의 해넘이','잘 가, 2026','올해 마지막 노을을 기다려요'),
(2.5,'18:00','을왕리에서','조개구이','해변 따라 저녁 먹으러'),
(2.5,'20:00','마시안 근처','숙소 체크인','내일은 새벽 출발이에요'),
(2.5,'06:00','거잠포선착장','새벽 산책','혼잡을 피해 일찍 도착해요'),
(4.5,'07:30','매도랑 너머','안녕, 2027','거잠포에서 새해 첫 해를 만나요'),
(2.5,'08:30','아침은 뜨끈한','해물칼국수','마시안에서 마무리'),
(2.5,'다른 해맞이 명소','산에서 본다면','백운산 정상','다음 여행을 위해 저장해 두세요')]
scenes.extend([
 (8,'15:00','바다 보며','커피와 크루아상','마시안 오션뷰 테라스'),
 (4.5,'18:00','불판에서 바로','가리비 한 입','을왕리 조개구이'),
 (4.5,'08:30','조개 듬뿍','면도 한 젓가락','마시안 해물칼국수')])
order=[0,1,10,2,3,4,11,5,6,7,8,12,9]
scenes=[scenes[i] for i in order]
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
 stamp=('12.31   |   ' if i<8 else '01.01   |   ')+time if key not in [0,9] else time
 w=font(42,'ExtraBold').getlength(stamp)/2+32
 d.rounded_rectangle((520-w,221,520+w,292),36,fill=gold)
 write(520,258,stamp,42,'#14182c','ExtraBold')
 if key in (10,11,12):
  write(510,1358,a+' '+b,69,gold,edge=4)
 else:
  write(520,367,a,94,edge=4)
  write(520,480,b,107,gold,edge=4)
 if key not in [10,11,12]:write(514,1385,sub,54,'white','ExtraBold',edge=3)
 write(514,1484,'영종 메타버스    /    '+(sub if key in [10,11,12] else '선녀바위해변' if key==0 else '1박 2일 추천 코스' if key!=9 else '해맞이 여행'),32,'white','Bold',edge=1)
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
start=0
for i,(duration,*_) in enumerate(scenes):
 n=int(duration*sr)
 if order[i] in [1,4,5,8,11,12]:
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
 if i==0:shot.convert('RGB').save(out/'cover-winter.jpg',quality=96)
 end=sum(s[0] for s in scenes[:i+1])
 graph.append(f'[{i+2}:v]overlay=enable=gte(t\\,{end-duration})*lt(t\\,{end})')
cmd+=['-filter_complex','[0:v]'+ '[v];[v]'.join(graph)+',fade=t=out:st=45.1:d=0.4[vout]','-map','[vout]','-map','1:a','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',str(out/'Yeongjong-2027-cafe.mp4')]
proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
for i,(duration,*_) in enumerate(scenes):
 for j in range(int(duration*24)):
  proc.stdin.write((root/f'{order[i]}-{j:03}.jpg').read_bytes())
proc.stdin.close()
assert proc.wait()==0
