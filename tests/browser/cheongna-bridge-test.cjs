const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1100,height:660}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
    import {skyTollX} from './transport/cheongna-bridge.js'
    const origin=[...skyBridge.skyViews.bike]
    window.pathDelta=()=>Math.hypot(skyBridge.skyViews.bike[0]-origin[0],skyBridge.skyViews.bike[2]-origin[2])
    window.flowSky=()=>traffic.filter(t=>t.e?.crossing===skyBridge&&t.o.visible&&t.velocity>8).map(t=>[t.e.b.x>t.e.a.x,t.bridgeLane])
    window.testPath=()=>{
     const v=streetViews[panorama],start=[...v]
     keys.w=true
     for(let i=0;i<60;i++)tick(1/60)
     keys.w=false
     return Math.hypot(v[0]-start[0],v[2]-start[2])
    }
    window.crossSky=(side,lane)=>{
     const x0=skyTollX-side*33
     const e=net.edges.find(e=>e.crossing===skyBridge&&(e.b.x-e.a.x)*side>0&&(e.a.x-x0)*(e.b.x-x0)<=0)
     jump({e,s:(x0-e.a.x)/cos(e.angle)},true)
     for(const t of traffic){t.e=null;t.retry=Infinity}
     const x=x0-lane*3.55*sin(e.angle),z=player.position.z+lane*3.55*cos(e.angle)
     driver.pose={x,z,yaw:e.angle,level:player.position.y,wheel:0}
     player.position.set(x,player.position.y,z)
     keys.w=true;notice=''
     let count=0
     for(let i=0;i<480;i++){
      tick(1/60)
      if(notice.includes('하이패스 2,000원')){count++;notice=''}
     }
     keys.w=false
     return {count,passed:(player.position.x-skyTollX)*side>22,speed}
    }`})
  })
  await p.goto(process.env.BASE_URL+'/?sky')
  await p.waitForSelector('#pan:visible',{timeout:15000})
  for(const name of ['청라하늘대교 해상 전경','해수면에서 보기','청라하늘대교 본선','SKY184 전망대','자전거도로','보행로','청라하늘대교 요금소','SKY184 전망실','하부전망대']){
   await p.click('#pan')
   await p.waitForFunction(n=>document.querySelector('#pan').textContent.startsWith(n),name,{timeout:6000})
   await p.screenshot({path:'/tmp/sky-'+name.replaceAll(' ','-')+'.png'})
   if(name==='청라하늘대교 본선'){
    const flow=await p.evaluate(()=>window.flowSky())
    assert.equal(new Set(flow.map(t=>t[1])).size,3)
    assert.equal(new Set(flow.map(t=>t[0])).size,2)
   }
   if(['자전거도로','보행로'].includes(name)){
    await p.keyboard.down('w')
    const d=await p.evaluate(()=>window.testPath())
    await p.keyboard.up('w')
    assert.ok(await p.locator('body.viewing').count())
    assert.ok(Math.abs(d-(name==='보행로'?1.55:20/3.6))<.12)
   }
  }
  await p.keyboard.press('Escape')
  await p.keyboard.press('p')
  for(const side of [1,-1])for(const lane of [-1,0,1]){
   const result=await p.evaluate(([s,l])=>window.crossSky(s,l),[side,lane])
   console.log(side,lane,result)
   assert.ok(result.passed&&result.count===1&&result.speed>10&&result.speed<16.7)
  }
  await p.setViewportSize({width:390,height:844})
  await p.goto(process.env.BASE_URL+'/?sky&view=bike')
  await p.waitForSelector('body.viewing #stick:visible',{timeout:12000})
  const stick=await p.locator('#stick').boundingBox()
  const x=stick.x+stick.width/2,y=stick.y+stick.height/2
  await p.mouse.move(x,y)
  await p.mouse.down()
  await p.mouse.move(x,stick.y+4)
  await p.waitForFunction(()=>window.pathDelta()>1,null,{timeout:5000})
  await p.mouse.up()
  await p.screenshot({path:'/tmp/sky-mobile.png'})
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
