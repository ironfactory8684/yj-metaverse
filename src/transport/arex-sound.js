// Synthesised cabin sounds. The noise source is shared, but each layer has
// its own filter and envelope. Nothing loops while the train is stopped.
export function trainSound(ctx){
 const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 const mix=ctx.createGain()
 mix.gain.value=.68
 mix.connect(ctx.destination)
 const active=new Set()
 let running,lastJoint
 function layer(hz,level,band){
  const src=band?ctx.createBufferSource():ctx.createOscillator()
  const gain=ctx.createGain()
  let pitch
  if(band){
   src.buffer=noise;src.loop=true
   const filter=ctx.createBiquadFilter()
   filter.type='bandpass';filter.Q.value=band
   pitch=filter.frequency
   src.connect(filter).connect(gain)
  }else{
   pitch=src.frequency
   src.connect(gain)
  }
  pitch.value=hz;gain.gain.value=level
  gain.connect(mix)
  active.add(src)
  src.onended=()=>{active.delete(src);src.disconnect();gain.disconnect()}
  return {src,gain:gain.gain,pitch}
 }
 function hit(at,length,hz,level,band=0,end=hz,attack=.008,hold=0){
  const sound=layer(hz,0,band)
  sound.pitch.setValueAtTime(hz,at)
  sound.pitch.exponentialRampToValueAtTime(end,at+length)
  sound.gain.setValueAtTime(0,at)
  sound.gain.linearRampToValueAtTime(level,at+attack)
  sound.gain.setValueAtTime(level,at+attack+hold)
  sound.gain.exponentialRampToValueAtTime(.00001,at+length)
  sound.src.start(at)
  sound.src.stop(at+length+.01)
 }
 function stopRunning(){
  if(!running)return
  for(const {gain,src} of running){
   gain.setTargetAtTime(0,ctx.currentTime,.03)
   src.stop(ctx.currentTime+.16)
  }
  running=null
 }
 function drive({speed,distance,tunnel,braking},speaking){
  if(!speed){stopRunning();return}
  if(!running){
   running=[layer(90,0,.68),layer(530,0,.74),layer(80,0),layer(170,0),layer(900,0),layer(1700,0,6)]
   for(const {src} of running)src.start()
   lastJoint=Math.floor(distance/26)
  }
  const now=ctx.currentTime
  const level=Math.sqrt(speed)*(speaking?.42:1)
  const set=(i,hz,volume)=>{
   running[i].pitch.setTargetAtTime(hz,now,.055)
   running[i].gain.setTargetAtTime(volume*level,now,.07)
  }
  // Low rolling rumble, air rush, traction motor and its inverter harmonics.
  set(0,72+74*speed,.72+tunnel*.19)
  set(1,410+690*speed,(.09+.18*speed)*(1+tunnel*.65))
  const motor=53+154*speed
  set(2,motor,braking?.019:.034)
  set(3,motor*2.015,.013)
  set(4,430+motor*3.2,.006*(1-speed*.72))
  set(5,1550+600*speed,braking?.15*(1-speed):0)
  // One wheel pair per track joint, spaced by distance rather than frame rate.
  const joint=Math.floor(distance/26)
  if(joint!==lastJoint){
   lastJoint=joint
   for(const delay of [0,.065/(.35+speed)]){
    hit(now+delay,.12,172,.34*level,1.6,92)
    hit(now+delay,.09,910,.06*level,1.2,570)
   }
  }
 }
 function warning(){
  for(const delay of [0,.25,.5])hit(ctx.currentTime+delay,.19,988,.057,0,988,.012,.075)
 }
 function slide(opening,seconds){
  const now=ctx.currentTime
  hit(now,.24,opening?2300:1750,.15,.68,900,.016)
  hit(now,seconds,opening?460:630,.19,1.3,opening?810:380,.06,seconds*.54)
  hit(now,seconds,opening?216:305,.021,0,opening?319:190,.08,seconds*.45)
  const end=now+seconds
  hit(end,.13,260,opening?.32:.47,1,90)
  hit(end+.034,.085,1260,.11,1.5,630)
  if(!opening)hit(end+.075,.105,120,.045,0,70)
 }
 function chime(){
  hit(ctx.currentTime,.58,659.25,.085)
  hit(ctx.currentTime+.16,.58,880,.085)
 }
 function stop(){
  for(const source of active)source.stop()
  active.clear();running=null
 }
 return {drive,warning,slide,chime,stop}
}
