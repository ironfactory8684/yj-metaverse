"""Shared look of the '영종도 만들기' reels: full-bleed picture, one white line, narration, synthesized sound."""
import subprocess, wave
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
RATE=48000
# BM Yeonsung ships with macOS as a downloadable font.
FONT=str(next(Path('/System/Library/AssetsV2/com_apple_MobileAsset_Font8').rglob('BMYeongSung-Regular.otf')))
INK='#2b211b'
def write(d,x,y,s,size,fill='white',anchor='mm',edge=7,width=900):
 while ImageFont.truetype(FONT,size).getlength(s)>width:size-=1
 f=ImageFont.truetype(FONT,size)
 d.text((x,y+4),s,(43,33,27,110),f,anchor,stroke_width=edge+3,stroke_fill=(43,33,27,110))
 d.text((x,y),s,fill,f,anchor,stroke_width=edge,stroke_fill=INK)
def layer(*lines):
 im=Image.new('RGBA',(1080,1920));d=ImageDraw.Draw(im)
 for y,s,size,fill in lines:write(d,520,y,s,size,fill,edge=7 if size>50 else 4)
 return im
CREDIT=(1490,'영종 메타버스 게임 화면  ·  지도 자료 © OpenStreetMap contributors',30,'white')
def seconds(d):return np.arange(int(d*RATE))/RATE
def fade(x,a=.15,b=.15):
 x=x.copy();i,j=int(a*RATE),int(b*RATE);x[:i]*=np.linspace(0,1,i);x[-j:]*=np.linspace(1,0,j);return x
class Sound:
 def __init__(s,total):s.x=np.zeros(round(total*RATE));s.rng=np.random.default_rng(10)
 def add(s,at,x):i=round(at*RATE);x=x[:len(s.x)-i];s.x[i:i+len(x)]+=x
 def noise(s,d,lo,hi):
  f=np.fft.rfft(s.rng.normal(size=int(d*RATE)));hz=np.fft.rfftfreq(int(d*RATE),1/RATE)
  f[(hz<lo)|(hz>hi)]=0;x=np.fft.irfft(f,int(d*RATE));return x/np.abs(x).max()
 def thud(s,at,vol,hz=52,d=.9):
  t=seconds(d);s.add(at,vol*(np.sin(2*np.pi*(hz*t+hz*.09*(1-np.exp(-t*18))))*np.exp(-5*t)+.35*s.noise(d,60,900)*np.exp(-22*t)))
 def rumble(s,at,d,vol):s.add(at,vol*s.noise(d,45,260)*np.sin(np.pi*np.clip(seconds(d)/d,0,1))**.7)
 def bell(s,at,hz,vol,d=1.6):
  t=seconds(d);s.add(at,vol*sum(a*np.sin(2*np.pi*hz*m*t)*np.exp(-k*t) for m,a,k in ((1,1,3),(2.76,.35,6),(5.4,.15,11)))*np.minimum(1,t/.004))
 def swish(s,at,vol=.16,d=.45):
  n=int(d*RATE);s.add(at,vol*(s.noise(d,300,1500)*np.linspace(1,0,n)+s.noise(d,1500,6000)*np.linspace(0,1,n))*np.sin(np.pi*np.arange(n)/n)**2)
 def pad(s,at,d,notes,vol):
  t=seconds(d);s.add(at,fade(vol*sum(np.sin(2*np.pi*f*t+k)+.4*np.sin(2*np.pi*f*1.004*t)+.18*np.sin(4*np.pi*f*t) for k,f in enumerate(notes))/len(notes),min(1.2,d/3),min(1,d/3)))
 def sea(s,at,d,vol):s.add(at,fade(vol*s.noise(d,120,1600)*(1+.4*np.sin(2*np.pi*.3*seconds(d))),.4,.6))
def speak(line,cache):
 """macOS Korean voice, a little lower and calmer. Put your own wav in the cache folder to replace a line."""
 cache.mkdir(exist_ok=True);f=cache/(line.replace(' ','_').replace('?','')+'.wav')
 if not f.exists():
  raw=cache/'raw.aiff'
  subprocess.run(['say','-v','Yuna','-r','165','-o',str(raw),line],check=True)
  subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(raw),'-af',f'aresample={RATE},asetrate={RATE}*.92,aresample={RATE}','-ac','1',str(f)],check=True);raw.unlink()
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(f),'-af','highpass=f=80','-ac','1','-ar',str(RATE),'-f','f32le','-']),np.float32).astype(float)
 loud=np.flatnonzero(np.abs(x)>.01*np.abs(x).max());x=x[loud[0]:loud[-1]+1]
 return x*.17/np.sqrt(np.mean(x[np.abs(x)>.05*np.abs(x).max()]**2))
def render(target,frames,fps,layers,says,sound,work):
 """frames: image paths. layers: (from, to, picture). says: (at, line)."""
 missing=[str(f) for f in frames if not Path(f).exists()];assert not missing,missing[:3]
 total=len(frames)/fps;voice=np.zeros(len(sound.x));talking=voice.copy()
 for n,(at,line) in enumerate(says):
  x=speak(line,Path(target).parent/'voice');end=at+len(x)/RATE;room=says[n+1][0] if n+1<len(says) else total
  assert end<room+.001,(line,round(end-room,2),'s too long')
  i=round(at*RATE);voice[i:i+len(x)]+=x;talking[i:i+len(x)]=1
 ramp=np.hanning(int(.24*RATE));talking=np.convolve(talking,ramp/ramp.sum(),'same')
 pcm=np.tanh(sound.x*1.4)*.89*(1-.6*talking)+voice;pcm/=max(1,np.abs(pcm).max()/.95);pcm[-RATE//4:]*=np.linspace(1,0,RATE//4)
 wav=Path(work)/(Path(target).stem+'.wav')
 with wave.open(str(wav),'wb') as w:w.setparams((1,2,RATE,0,'NONE',''));w.writeframes((pcm*32767).astype('<i2').tobytes())
 ff=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r',str(fps),'-i','-','-i',str(wav),
  '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
  '-af','loudnorm=I=-16:TP=-1.5','-ar',str(RATE),'-c:v','libx264','-preset','medium','-crf','17','-c:a','aac','-b:a','192k','-movflags','+faststart',str(target)],stdin=subprocess.PIPE)
 for i,f in enumerate(frames):
  im=Image.open(f).convert('RGB');now=i/fps
  for a,b,l in layers:
   # The very first line is there from frame 0, it is also the cover.
   k=min(1,1 if a==0 else (now-a)/.1,(b-now)/.1)
   if k>0:im.paste(l,mask=l.getchannel('A').point(lambda v:int(v*k)))
  if i==round(fps*.8):im.save(Path(target).with_suffix('.jpg'),quality=95)
  ff.stdin.write(im.tobytes())
 ff.stdin.close();assert ff.wait()==0
 print(target,total)
