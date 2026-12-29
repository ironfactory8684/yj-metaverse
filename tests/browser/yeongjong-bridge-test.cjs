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
    import {airportPoint} from './transport/yeongjong-bridge.js'
    window.flowYJ=()=>traffic.filter(t=>t.e?.crossing===yjBridge&&t.o.visible&&t.velocity>8).map(t=>[t.e.width,t.e.b.x>t.e.a.x,t.bridgeLane])
    window.crossYJ=index=>{
     jump(deckStart(yjBridge.deckViews[index]),true)
     for(const t of traffic){t.e=null;t.retry=Infinity}
     keys.w=true
     let peak=0
     for(let i=0;i<60*24;i++){
      tick(1/60)
      peak=Math.max(peak,player.position.y)
      if((driver.e.width>10)!==(index===0))throw Error('changed decks')
     }
     keys.w=false
     return {x:player.position.x,peak}
    }
    window.driveYJ=(side,lane)=>{
     const [x,z]=airportPoint(side,-50,(lane-3)*4.2)
     jump(net.nearest(x,z,e=>e.name===yjBridge.road&&(e.b.x-e.a.x)*side>0),true)
     driver.pose={x,z,yaw:driver.e.angle,level:0,wheel:0};player.position.set(x,0,z)
     for(const t of traffic){t.e=null;t.retry=Infinity}
     keys.w=true;notice=''
     let receipt=false,stopped=0
     for(let i=0;i<600;i++){
      tick(1/60)
      if(!speed&&Math.abs(player.position.x-13600)<2)stopped++
      if(notice.includes('3,200원'))receipt=true
     }
     keys.w=false
     return {passed:(player.position.x-13600)*side>25,receipt,stopped:stopped>40}
    }`})
  })
  await p.goto(process.env.BASE_URL+'/?yeongjong')
  await p.waitForSelector('#pan:visible',{timeout:15000})
  for(const name of ['영종대교 해상 전경','해수면에서 보기','영종대교 상부도로','영종대교 하부도로','공항철도 통과','인천공항 요금소','영종대교휴게소']){
   await p.click('#pan')
   await p.waitForFunction(n=>document.querySelector('#pan').textContent.startsWith(n),name,{timeout:5000})
   await p.screenshot({path:'/tmp/yj-'+name.replaceAll(' ','-')+'.png'})
   if(name==='영종대교 하부도로'){
    const flow=await p.evaluate(()=>window.flowYJ())
    for(const i of [0,1,2])assert.equal(new Set(flow.map(t=>t[i])).size,2)
   }
  }
  await p.keyboard.press('Escape')
  await p.keyboard.press('p')
  for(const index of [0,1]){
   const pass=await p.evaluate(i=>window.crossYJ(i),index)
   console.log(index,pass)
   assert.ok(pass.x>7500&&Math.abs(pass.peak-(index?34:44))<.2)
  }
  for(const side of [1,-1])for(let lane=1;lane<=5;lane++){
   const result=await p.evaluate(([s,l])=>window.driveYJ(s,l),[side,lane])
   console.log(side,lane,result)
   assert.deepEqual(result,{passed:true,receipt:true,stopped:lane>3})
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
