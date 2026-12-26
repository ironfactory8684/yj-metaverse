// Gravity karts have no engine: rolling tyres, wind, squeal and the boost make the noise.
export function gravitySound(){
 let audio,out,roll,hum,wind,squeal,jet,muted=false,beat=0,next=0
 try{muted=localStorage.getItem('race981-muted')==='1'}catch{}
 function build(){
  audio=new AudioContext();out=audio.createGain();out.gain.value=0
  const limiter=audio.createDynamicsCompressor();out.connect(limiter);limiter.connect(audio.destination)
  const buffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const noise=(type,frequency,q)=>{const s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();s.buffer=buffer;s.loop=true;f.type=type;f.frequency.value=frequency;f.Q.value=q;g.gain.value=0;s.connect(f);f.connect(g);g.connect(out);s.start();return {f,g}}
  roll=noise('lowpass',160,.7);wind=noise('bandpass',700,.5);squeal=noise('bandpass',1250,9);jet=noise('bandpass',420,1.2)
  hum=audio.createOscillator();const g=audio.createGain();hum.type='triangle';g.gain.value=0;hum.connect(g);g.connect(out);hum.start();hum.level=g
 }
 function note(frequency,length=.12,level=.2,type='square',delay=0,to=frequency){
  if(!audio||muted)return
  const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain()
  o.type=type;o.frequency.setValueAtTime(frequency,t);o.frequency.exponentialRampToValueAtTime(to,t+length)
  g.gain.setValueAtTime(level,t);g.gain.exponentialRampToValueAtTime(.001,t+length);o.connect(g);g.connect(out);o.start(t);o.stop(t+length+.02)
 }
 const bass=[55,55,82,55,65,65,98,73]
 return {
  get muted(){return muted},
  toggle(){muted=!muted;try{localStorage.setItem('race981-muted',muted?'1':'0')}catch{}},
  start(){try{if(!audio)build();audio.resume().catch(()=>{});next=0}catch{audio=undefined}},
  lamp:()=>note(440,.16,.25),go:()=>note(880,.6,.3),bump:x=>note(150,.18,Math.min(.5,.15+x*.15),'triangle',0,45),
  boost:()=>note(220,.5,.16,'sawtooth',0,900),chime:()=>[659,988].forEach((f,i)=>note(f,.14,.14,'square',i*.08)),
  finish:won=>(won?[523,659,784,1047]:[523,587,659]).forEach((f,i)=>note(f,.3,.2,'square',i*.14)),
  // The master level falls by itself when updates stop, so pausing needs no hook.
  update({speed=0,slip=0,kerb=false,turbo=false,music=false}){
   if(!audio)return
   const t=audio.currentTime,to=(p,v)=>p.setTargetAtTime(v,t,.06)
   out.gain.cancelScheduledValues(t);out.gain.setTargetAtTime(muted?0:.55,t,.05);out.gain.setTargetAtTime(0,t+.25,.06)
   to(roll.g.gain,Math.min(.55,speed*.045)*(kerb?1.7:1));to(roll.f.frequency,120+speed*26+(kerb?260:0))
   to(wind.g.gain,Math.min(.4,(speed/16)**2*.3));to(wind.f.frequency,420+speed*55)
   to(squeal.g.gain,slip*.5);to(jet.g.gain,turbo?.45:0)
   to(hum.level.gain,Math.min(.09,speed*.008));to(hum.frequency,70+speed*17)
   if(!music||muted){next=0;return}
   if(!next||next<t-.2)next=t
   while(next<t+.12){
    const d=next-t,i=beat++%32
    if(i%4===0)note(120,.12,.32,'sine',d,45)
    if(i%4===2)note(5200,.03,.035,'square',d)
    if(i%2===0)note(bass[(i>>2)%8]*(i%8===6?2:1),.13,.10,'sawtooth',d)
    if(i%8===4)note(1900,.05,.05,'square',d,300)
    next+=turbo?.095:.107
   }
  }
 }
}
