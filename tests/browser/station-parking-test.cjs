const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1080,height:670}})
  p.on('pageerror',console.error)
  await p.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
    window.trip=(gas,end)=>{
     const pos=()=>stationLocal(player.position.x,player.position.z)
     for(let i=0;i<500&&gas*(end-pos()[0])>0;i++){
      if(gas<0){
       const [u,v]=pos(),err=Math.max(-.39,Math.min(.39,(v-34)*.23))-(driver.pose.yaw-parkingLot.start.yaw)
       keys.a=err>.03;keys.d=err<-.03
      }
      speed=gas*3
      parkingLot.update(player.position,driver.pose.yaw,speed,.05,true)
      driveSafely(.05,gas)
      if(!speed&&pos()[0]>93&&end!==82)break
     }
     speed=0;keys.a=keys.d=false
     parkingLot.update(player.position,driver.pose.yaw,0,.05,true)
     return [...pos(),driver.pose.yaw,document.getElementById('station-parking').textContent.slice(0,70)]
    }`})
  })
  await p.goto(process.env.BASE_URL+'/?yeongjong-station&drive&view=gate')
  await p.waitForFunction(()=>window.trip!==undefined,null,{timeout:20000})
  await p.waitForTimeout(800)
  await p.screenshot({path:'/tmp/station-plaza-12.jpg'})
  const result=await p.evaluate(()=>{
   const park=trip(1,139.9),exit=trip(-1,87)
   window.dispatchEvent(new KeyboardEvent('keydown',{key:'e',code:'KeyE'}))
   return [park,exit,trip(-1,82)]
  })
  assert.match(result[0][3],/주차 완료/)
  assert.match(result[1][3],/카드 정산/)
  assert.match(result[2][3],/출차 완료/)
  assert.ok(result[0][0]>139&&result[1][0]>93&&result[2][0]<83)
 }finally{await b.close()}
})()
