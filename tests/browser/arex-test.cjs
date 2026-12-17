const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  p.setDefaultTimeout(10000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e);console.error(e)})
  await p.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:(await response.text()).replace('frame(last)','tick(0);hud()')+`
   window.atExit=()=>{indoor.x=-11;indoor.z=5.55;window.advance()}
   window.faceDoor=()=>{heading=Math.atan2((indoor.aboard?-1:0)-indoor.z,5*Math.round(indoor.x/5)-indoor.x)}
   window.advance=(seconds=0)=>{
    for(let i=0;i<seconds*10;i++)tick(.1)
    tick(0);hud();renderer.render(indoor?.hall.scene??scene,cam)
    return [indoor?.n,indoor?.aboard,indoor?.travel,indoor?.site.key,player.position.x,player.position.z]
   }`})
  })
  const run=(n=0)=>p.evaluate(n=>window.advance(n),n)
  const tap=async sel=>{await p.tap(sel);return run()}
  const shot=async name=>p.screenshot({path:'/tmp/train-'+name+'.png'})
  await p.goto('http://127.0.0.1:8092/?yeongjong-station')
  await p.waitForFunction(()=>!!window.advance)
  await run();await shot('outside')
  await tap('#arex')
  for(const dir of [1,-1]){
   for(let i=dir>0?0:4;i>=0&&i<=4;i+=dir){
    const state=await run()
    console.log(state)
    assert.deepEqual(state.slice(0,2),[i,false])
    await shot('platform'+i+'-'+dir)
    assert.equal(await p.isVisible('#descend'),false)
    await p.evaluate(()=>window.atExit())
    const out=await tap('#descend')
    if(i>=3)assert.equal(out[3],'t'+(i-2))
    await shot('exit'+i+'-'+dir)
    await tap('#arex')
    if(i+dir<0||i+dir>4)break
    const car=await tap(dir===1||i===4?'#inside':'#lift')
    assert.equal(car[1],true)
    await run(7)
    await p.keyboard.press('e')
    assert.equal((await run())[2],true)
    if(i!==0||dir<0)await p.keyboard.press('e')
    await shot('ride'+i+'-'+dir)
    assert.equal((await run(16))[0],i+dir)
    await shot('stop'+i+'-'+dir)
    if(i===0&&dir>0)assert.equal((await run())[1],false)
    else await tap('#inside')
   }
   await p.setViewportSize({width:1100,height:680})
  }
  await tap('#inside')
  const through=await run(87)
  assert.deepEqual(through.slice(0,3),[4,true,false])
  await run(1)
  for(const aboard of [false,true]){
   await p.evaluate(()=>window.faceDoor())
   await p.keyboard.down('w')
   assert.equal((await run(1.5))[1],aboard)
   await p.keyboard.up('w')
  }
  await p.goto('http://127.0.0.1:8092/?arex=yeongjong')
  await p.waitForFunction(()=>!!window.advance)
  assert.equal((await run())[0],0)
  await tap('#inside');await run(11);await shot('windows')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
