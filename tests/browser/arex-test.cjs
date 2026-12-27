const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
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
   window.boardEscalator=()=>{
    for(let j=0;j<140&&!indoor.flight;j++)tick(.1)
    return window.advance(2.5)
   }
   window.downToRail=manual=>{
    if(!manual&&indoor.site.key==='t1'){
     const f=t1Flights.find(f=>f.to===0&&f.dx<0)
     indoor.x=f.x+1.4;indoor.z=f.z;heading=Math.PI
    }else{indoor.x=manual?5.6:2.88;indoor.z=26;heading=-Math.PI/2}
   }
   window.finishStairs=()=>{for(let j=0;j<90&&indoor.floor!==0;j++)tick(.1)}
   window.turnTo=yaw=>{heading=yaw}
   window.aisle=()=>{heading=0;pitch=0}
   window.seatTarget=()=>{
    heading=Math.atan2(-3.08-indoor.z,1.25);pitch=-.42
    window.advance()
    cam.updateMatrixWorld()
    const hit=new V(indoor.x+1.25,.76,-3.3).project(cam)
    return [(1+hit.x)*innerWidth/2,(1-hit.y)*innerHeight/2]
   }
   window.cabin=()=>[indoor.x,indoor.z,!!indoor.cabinSeat,sitting,indoor.request]
   window.onSteps=()=>indoor.flight?.manual
   window.walkIn=()=>{
    for(let j=0;j<360&&!indoor;j++)tick(.1)
    return window.advance()
   }
   window.stairs=()=>{indoor.z=5.75;heading=indoor.concourse?0:Math.PI}
   window.faceDoor=()=>{heading=Math.atan2((indoor.aboard?-1:0)-indoor.z,5*Math.round(indoor.x/5)-indoor.x)}
   window.advance=(seconds=0)=>{
    for(let i=0;i<seconds*10;i++)tick(.1)
    tick(0);hud();renderer.render(indoor?.hall.scene??scene,cam)
    return [indoor?.n,indoor?.aboard,indoor?.travel,indoor?.site.key,player.position.x,player.position.z,indoor?.floor,indoor?.y]
   }`})
  })
  const run=(n=0)=>p.evaluate(n=>window.advance(n),n)
  const tap=async sel=>{await p.tap(sel);return run()}
  const shot=async name=>p.screenshot({path:'/tmp/train-'+name+'.png'})
  await p.goto(BASE+'/?yeongjong-station')
  await p.waitForFunction(()=>!!window.advance)
  await run();await shot('outside')
  const enterLocal=async i=>{
   await p.keyboard.down('w')
   const entry=await p.evaluate(()=>window.walkIn())
   await p.keyboard.up('w')
   assert.equal(entry[0],i,JSON.stringify(entry))
   assert.equal((await run())[7],i===1?-6:6)
   await shot('hall'+i)
   await p.keyboard.down('w')
   await run(5)
   await p.keyboard.up('w')
   assert.ok(Math.abs((await run(2))[7])>2)
   await shot('flight'+i)
   assert.equal((await run(4))[7],0)
  }
  await enterLocal(0)
  for(const dir of [1,-1]){
   for(let i=dir>0?0:4;i>=0&&i<=4;i+=dir){
    const state=await run()
    console.log(state)
    assert.deepEqual(state.slice(0,2),[i,false])
    await shot('platform'+i+'-'+dir)
    assert.equal(await p.isVisible('#descend'),true)
    await tap('#descend')
    if(i<3){
     assert.equal((await run(22))[7],i===1?-6:6)
     await p.evaluate(()=>window.stairs())
     await p.keyboard.down('w')
     await run(2)
     await p.keyboard.up('w')
     const y=(await run())[7]
     assert.ok(Math.abs(y)>2&&Math.abs(y)<5)
     assert.equal((await run(1))[7],y)
     await p.keyboard.down('s')
     assert.equal((await run(3))[7],i===1?-6:6)
     await p.keyboard.up('s')
     if(i===2){
      for(const expected of [0,6]){
       await p.evaluate(()=>window.stairs())
       await p.keyboard.down('w')
       await run(3)
       await p.keyboard.up('w')
       const halfway=(await run(1))[7]
       assert.ok(halfway>1&&halfway<5)
       await p.keyboard.down('w')
       assert.equal((await run(3))[7],expected)
       await p.keyboard.up('w')
       assert.match(await p.locator('#goal').innerText(),expected?/B1/:/B2/)
      }
     }
     await tap('#descend')
    }
    if(i>=3){
     const midway=await p.evaluate(()=>window.boardEscalator())
     assert.ok(midway[7]>2.8&&midway[7]<3.2)
     await shot('ascent'+i)
     const height=i===3?18:12
     assert.equal((await run(16))[7],height)
     await shot('link'+i)
     await p.keyboard.down('w')
     const out=await run(5.8)
     await p.keyboard.up('w')
     assert.equal(out[3],'t'+(i-2))
     assert.equal(out[6],0)
     assert.match(await p.locator('#place').innerText(),/B1/)
     await shot('concourse'+i)
     await p.keyboard.down('w')
     await run(8)
     await shot('gates'+i)
     await run(4)
     await p.keyboard.up('w')
     assert.equal((await run(5))[6],1)
     await shot('arrivals'+i)
     const manual=dir<0
     await p.evaluate(m=>window.downToRail(m),manual)
     await p.keyboard.down('w')
     if(manual){
      const mid=await run(2.5)
      assert.ok(mid[7]<0&&mid[7]>-7)
      await p.keyboard.up('w')
      assert.equal((await run(1))[7],mid[7])
      await p.keyboard.down('s')
      assert.equal((await run(3))[7],0)
      await p.keyboard.up('s')
      await p.keyboard.down('w')
     }
     if(i===3&&manual){
      // Leave the stairs, pass between the lifts, then return to the stair lane.
      await p.evaluate(()=>window.finishStairs())
      for(const [angle,seconds] of [[Math.PI,.8],[-Math.PI/2,2.4],[0,.8],[-Math.PI/2,.4]]){
       await p.evaluate(a=>window.turnTo(a),angle)
       await run(seconds)
      }
     }else await run(8)
     await p.keyboard.up('w')
     assert.equal((await run())[6],0)
     await p.keyboard.down('w')
     await run(8)
     await p.keyboard.up('w')
     await p.keyboard.down('w')
     const link=await run(4)
     assert.equal(link[0],i)
     assert.ok(link[7]>0&&link[7]<height)
     assert.equal(await p.evaluate(()=>window.onSteps()),manual)
     await shot('down'+i)
     if(manual){
      await p.keyboard.up('w')
      assert.equal((await run(1))[7],link[7])
      await p.keyboard.down('w')
     }
     await run(i===3?16:10)
     await p.keyboard.up('w')
     assert.equal((await run())[7],0)
     assert.match(await p.locator('#goal').innerText(),i===3?/B4/:/B3/)
    }
    await shot('exit'+i+'-'+dir)
    if(i<3)await enterLocal(i)
    else assert.deepEqual((await run()).slice(0,2),[i,false])
    if(i+dir<0||i+dir>4)break
    const car=await tap(dir===1||i===4?'#inside':'#lift')
    assert.equal(car[1],true)
    if(i===0&&dir===1){
     const point=await p.evaluate(()=>window.seatTarget())
     await p.touchscreen.tap(...point)
     await run(6)
     await shot('seated-mobile')
     assert.deepEqual((await p.evaluate(()=>window.cabin())).slice(2,4),[true,true])
     await tap('#seat')
     const start=await p.evaluate(()=>window.cabin())
     await p.evaluate(()=>window.aisle())
     await p.keyboard.down('w')
     await run(1)
     await p.keyboard.up('w')
     assert.ok((await p.evaluate(()=>window.cabin()))[0]>start[0]+2)
     await tap('#seat')
    }else await run(7)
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
  await p.goto(BASE+'/?arex=yeongjong')
  await p.waitForFunction(()=>!!window.advance)
  assert.equal((await run())[0],0)
  await tap('#inside');await run(7);await shot('aisle')
  const cabin=()=>p.evaluate(()=>window.cabin())
  for(const key of ['w','s']){
   await p.keyboard.down(key)
   await run(key==='w'?6:17)
   await p.keyboard.up(key)
   const [x]=await cabin()
   assert.ok(key==='w'?x>18:x< -18)
   await p.keyboard.press('x')
   await run()
   assert.deepEqual((await cabin()).slice(2,4),[true,true])
   await shot('seat-'+key)
   await p.keyboard.press('x')
   await run()
   assert.deepEqual((await cabin()).slice(2,4),[false,false])
  }
  await p.keyboard.press('x')
  await run(7)
  await shot('windows')
  assert.ok((await cabin())[2])
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
