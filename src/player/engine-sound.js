// Synthesised drivetrain: firing-order harmonics for the combustion cars, a rising
// two-tone hum for the electric one, plus wind and tyres from filtered noise.
export function engineSound(){
 let audio,out,voices,tone,engine,wind,tyre,electric,gear,muted=false,held=true,on=false
 try{muted=localStorage.getItem('bmw-muted')==='1'}catch{}
 function build(){
  audio=new AudioContext();out=audio.createGain();out.gain.value=0
  const limiter=audio.createDynamicsCompressor();out.connect(limiter);limiter.connect(audio.destination)
  engine=audio.createGain();engine.gain.value=0;tone=audio.createBiquadFilter();tone.type='lowpass';tone.Q.value=1.1
  const drive=audio.createWaveShaper();drive.curve=Float32Array.from({length:257},(_,i)=>Math.tanh((i/128-1)*2.6))
  drive.connect(tone);tone.connect(engine);engine.connect(out)
  voices=[['sawtooth',1,.34],['sawtooth',.5,.30],['square',1.502,.13],['triangle',2,.2]].map(([type,ratio,level])=>{
   const o=audio.createOscillator(),g=audio.createGain();o.type=type;g.gain.value=level;o.connect(g);g.connect(drive);o.start();return {o,g,ratio,level}
  })
  const buffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const noise=(type,frequency,q)=>{const s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();s.buffer=buffer;s.loop=true;f.type=type;f.frequency.value=frequency;f.Q.value=q;g.gain.value=0;s.connect(f);f.connect(g);g.connect(out);s.start();return {f,g}}
  wind=noise('bandpass',500,.5);tyre=noise('bandpass',1050,5)
 }
 const level=()=>{if(audio)out.gain.setTargetAtTime(on&&!held&&!muted?.5:0,audio.currentTime,.05)}
 return {
  get muted(){return muted},
  start(model){
   electric=!!model.electric;gear=undefined;on=true
   try{if(!audio)build();audio.resume().catch(()=>{})}catch{audio=undefined}
   level()
  },
  stop(){on=false;level()},
  hold(value){if(held!==value){held=value;level()}},
  toggle(){muted=!muted;try{localStorage.setItem('bmw-muted',muted?'1':'0')}catch{}level()},
  update({rpm,gear:next,load,speed,slip,edge}){
   if(!audio||!on)return
   const t=audio.currentTime,f=electric?90+rpm*520:32+rpm*205
   for(const {o,g,ratio,level} of voices){
    o.frequency.setTargetAtTime(f*(electric&&ratio===1.502?1.335:ratio),t,.03)
    g.gain.setTargetAtTime(electric?(ratio===2?.34:ratio===1.502?.03:.02):level,t,.05)
   }
   tone.frequency.setTargetAtTime(electric?1500:380+rpm*1500+load*2300,t,.05)
   engine.gain.setTargetAtTime((electric?.10+.16*load:.16+.30*load)*(.55+.45*rpm),t,.05)
   if(!electric&&gear!==undefined&&next>gear){engine.gain.cancelScheduledValues(t);engine.gain.setValueAtTime(.03,t);engine.gain.setTargetAtTime(.42,t+.05,.03)} // upshift cut
   gear=next
   wind.g.gain.setTargetAtTime(Math.min(.5,(speed/70)**2*.42),t,.1);wind.f.frequency.setTargetAtTime(300+speed*16,t,.1)
   tyre.g.gain.setTargetAtTime(edge?.3:Math.min(.3,slip*.3),t,.05);tyre.f.frequency.setTargetAtTime(edge?170:950+slip*180,t,.05)
  }
 }
}
