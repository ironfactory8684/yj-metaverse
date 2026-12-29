const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1024,height:640}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
    import {at as gateAt,local as gateLocal,laneCentre as gateLane,tollRoad as onToll} from './transport/toll-plaza.js'
    window.bridgeFlow=()=>{
     const cars=traffic.filter(t=>t.e?.crossing?.key==='incheon'&&t.o.visible)
     const start=cars.map(t=>t.o.position.clone())
     for(let i=0;i<30;i++)tick(1/60)
     const moving=cars.filter((t,i)=>t.o.position.distanceTo(start[i])>4&&t.velocity>10)
     return {lanes:new Set(moving.map(t=>t.bridgeLane)).size,directions:new Set(moving.map(t=>Math.sign(t.e.b.x-t.e.a.x))).size}
    }
    // Start 40 m before the gate in the given lane and hold the accelerator.
    window.passGate=(side,lane)=>{
     const [x,z]=gateAt(-40*side,side*gateLane(lane))
     jump(net.nearest(x,z,e=>onToll(e)&&(gateLocal(e.b.x,e.b.z).u-gateLocal(e.a.x,e.a.z).u)*side>0),true)
     for(const t of traffic){t.e=null;t.retry=Infinity}
     driver.pose={x,z,yaw:driver.e.angle,level:0,wheel:0};player.position.set(x,0,z)
     notice=""
     keys.w=true
     let stopped=0,receipt=false
     for(let i=0;i<60*9;i++){
      tick(1/60)
      if(Math.abs(gateLocal(player.position.x,player.position.z).u)<2&&speed===0)stopped++
      if(notice.includes('2,000원 결제 완료'))receipt=true
     }
     keys.w=false
     const q=gateLocal(player.position.x,player.position.z)
     return {stopped,receipt,u:q.u*side,v:q.v*side,speed}
    }`})
  })
  await p.goto(BASE+'/?incheon')
  await p.waitForFunction(()=>window.passGate)
  await p.waitForSelector('#pan:visible')
  for(const name of ['인천대교 해상 전경','해수면에서 보기','인천대교 요금소','하이패스 진입','인천대교 본선','영종IC 방음벽']){
   await p.click('#pan')
   await p.waitForFunction(n=>document.querySelector('#pan').textContent.startsWith(n),name)
   if(name==='인천대교 본선')assert.deepEqual(await p.evaluate(()=>window.bridgeFlow()),{lanes:3,directions:2})
   await p.screenshot({path:'/tmp/incheon-'+name.replaceAll(' ','-')+'.png'})
  }
  await p.keyboard.press('Escape');await p.waitForSelector('body:not(.viewing)')
  await p.keyboard.press('p')
  for(const side of [1,-1])for(const lane of [1,2,3,4,5,6,7]){
   const end=await p.evaluate(([s,l])=>window.passGate(s,l),[side,lane])
   console.log(side,lane,JSON.stringify(end))
   // Further on, a bus on the crossing street may legitimately stop the car.
   assert.ok(end.receipt)
   assert.equal(end.stopped>45,[3,4,6].includes(lane))
   assert.ok(end.u>60,'blocked at the gate')
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
