const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage()
  await p.goto(BASE+'/src/transport/arex-sound.js')
  const levels=await p.evaluate(async()=>{
   const {trainSound}=await import('/src/transport/arex-sound.js')
   const out={}
   for(const effect of ['warning','opening','closing','drive','tunnel','speech','mute']){
    const ctx=new OfflineAudioContext(1,48000,48000)
    const sound=trainSound(ctx)
    if(effect==='warning')sound.warning()
    else if(effect==='opening'||effect==='closing')sound.slide(effect==='opening',effect==='opening'?.5:.65)
    else{
     sound.drive({speed:.9,distance:7,tunnel:Number(effect==='tunnel'),braking:false},effect==='speech')
     if(effect==='mute')sound.stop()
    }
    const channel=(await ctx.startRendering()).getChannelData(0)
    const rms=(a,b)=>Math.sqrt(channel.slice(a,b).reduce((n,x)=>n+x*x,0)/(b-a))
    out[effect]={level:rms(0,48000),peak:channel.reduce((n,x)=>Math.max(n,Math.abs(x)),0),tail:rms(44000,48000)}
   }
   return out
  })
  console.table(levels)
  for(const [key,{level,peak,tail}] of Object.entries(levels)){
   assert.ok(peak<.95,key+' clips')
   if(key==='mute')assert.equal(peak,0)
   else assert.ok(level>.004,key+' inaudible')
   if(['warning','opening','closing'].includes(key))assert.equal(tail,0)
  }
  assert.ok(levels.tunnel.level>levels.drive.level)
  assert.ok(levels.speech.level<levels.drive.level*.55)
 }finally{await browser.close()}
})()
