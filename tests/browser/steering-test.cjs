const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:800,height:520},hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
    const origin=player.position.clone(),axis=heading
    window.steeringState=()=>({
     lateral:(player.position.z-origin.z)*cos(axis)-(player.position.x-origin.x)*sin(axis),
     wheel:driver.pose?.wheel??0,angle:wrap(-player.rotation.y-PI/2-axis),speed,paused
    })
    window.replay=(seconds)=>{for(let i=0;i<Math.round(seconds*60);i++)tick(1/60)}
   `})
  })
  await p.goto('http://127.0.0.1:8092/?city')
  await p.waitForFunction(()=>window.steeringState!==undefined)
  const state=()=>p.evaluate(()=>window.steeringState())
  const run=seconds=>p.evaluate(t=>window.replay(t),seconds)
  await p.keyboard.down('w')
  await p.waitForFunction(()=>window.steeringState().speed>8)
  await p.keyboard.down('d')
  await p.waitForFunction(()=>window.steeringState().lateral>.32)
  await p.keyboard.up('d')
  await p.keyboard.up('w')
  await p.keyboard.press('p')
  const right=await state()
  assert.ok(right.lateral>0)
  await run(.6)
  const settled=await state()
  assert.ok(Math.abs(settled.wheel)<.002&&settled.lateral>.3)
  await p.keyboard.down('ArrowLeft');await run(.38)
  await p.keyboard.up('ArrowLeft')
  const left=await state()
  assert.ok(left.angle<0&&left.lateral<settled.lateral)
  await p.keyboard.press('r')
  await p.keyboard.press('p')
  await p.keyboard.down('s');await run(.6)
  await p.keyboard.down('d');await run(.35)
  const reverse=await state()
  assert.ok(reverse.speed<0&&reverse.angle<0)
  await p.keyboard.up('s');await p.keyboard.up('d')
  await p.keyboard.press('r')
  await p.setViewportSize({width:390,height:844})
  const cdp=await p.context().newCDPSession(p)
  const points=[]
  for(const id of ['w','a']){
   const rect=await p.locator('#'+id).boundingBox()
   points.push({x:rect.x+rect.width/2,y:rect.y+rect.height/2,id:points.length})
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points})
  }
  await p.waitForFunction(()=>window.steeringState().lateral<-.1)
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await p.waitForFunction(()=>Math.abs(window.steeringState().wheel)<.02)
  console.log({right,settled,left,reverse,touch:await state()})
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
