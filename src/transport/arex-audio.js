import {trainSound} from './arex-sound.js'

const spoken=name=>name.replace('1터미널',' 제일 터미널').replace('2터미널',' 제이 터미널')
const english=name=>name==='Cargo Terminal'?'Incheon International Airport Cargo Terminal':name

export function railAudio(){
 const synth=window.speechSynthesis
 let context,effects,muted=false,paused=false
 const voices=new Set()
 try{muted=localStorage.getItem('arex-muted')==='1'}catch{}
 function unlock(){
  if(muted||paused||document.hidden)return
  try{
   if(window.AudioContext){
    context??=new AudioContext()
    effects??=trainSound(context)
    if(context.state==='suspended')context.resume().catch(()=>{})
   }
   synth?.getVoices()
  }catch{}
 }
 function clearVoice(){
  if(!voices.size)return
  voices.clear()
  synth.cancel()
 }
 function stop(){
  clearVoice()
  effects?.stop()
 }
 function sync(value){
  if(value===paused)return
  paused=value
  if(paused)stop()
  else if(context)unlock()
 }
 function toggle(){
  muted=!muted
  try{localStorage.setItem('arex-muted',muted?'1':'0')}catch{}
  if(muted)stop()
  else unlock()
 }
 function speak(text,lang,rate){
  if(!synth||!window.SpeechSynthesisUtterance)return
  const message=new SpeechSynthesisUtterance(text)
  message.lang=lang
  const candidates=synth.getVoices().filter(v=>v.lang.split(/[-_]/)[0]===lang.slice(0,2))
  const preferred=candidates.find(v=>v.lang===lang&&v.localService)??candidates.find(v=>v.lang===lang)??candidates[0]
  if(preferred)message.voice=preferred
  message.rate=rate
  message.volume=.9
  voices.add(message)
  message.onend=message.onerror=()=>voices.delete(message)
  synth.speak(message)
 }
 function update(h,before,after,stops){
  const audible=!paused&&!muted&&!document.hidden
  const fx=audible&&context?.state==='running'?effects:null
  const {remaining,opening,closing}=after
  if(before.dwell>closing+.85&&h.dwell<=closing+.85)fx?.warning()
  if(before.dwell>closing&&h.dwell<=closing)fx?.slide(false,closing)
  if(before.remaining>10&&remaining<=10){
   const [name,en]=stops[h.n+h.dir]
   h.announcement='다음 역은 '+name+'입니다. · Next stop: '+en
   if(audible){
    clearVoice()
    speak('다음 역은 '+spoken(name)+'입니다.','ko-KR',1.1)
    speak('The next stop is '+english(en)+'.','en-US',1.05)
   }
  }
  if(before.n!==h.n){
   const [name]=stops[h.n]
   h.announcement=''
   h.captionTime=4
   if(audible){
    clearVoice()
    fx?.slide(true,opening)
    fx?.chime()
    speak('이번 역은 '+spoken(name)+'입니다.','ko-KR',.98)
   }
  }
  fx?.drive(after,voices.size>0)
 }
 return {unlock,stop,sync,toggle,update,get muted(){return muted}}
}
