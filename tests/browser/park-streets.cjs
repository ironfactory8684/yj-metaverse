const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1050,height:660}})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e);console.error(e.message)})
  await p.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
    import {local as parkCoords} from './regions/football.js'
    window.parkView=name=>{
     panorama=waterfront.find(s=>s.key==='sports').views.findIndex(v=>v?.[5]===name)
     tick(.05);hud()
     return panorama
    }
    window.tryParking=()=>{
     panorama=0
     const lot=lotCars.filter(t=>inParkLot(t.position))
     const car=lot.find(t=>{
      const p=parkCoords(stadium,t.position)
      return p.z>105&&p.z<107&&p.x> -65
     })
     const {x,z,c,s}=car.body
     setFoot({x:x+3*c,z:z+3*s},Math.atan2(-s,-c))
     const ready=nearbyCar()===car
     const settle=()=>{for(let i=0;i<240&&accessMotion;i++)tick(.05)}
     switchMode();settle()
     const entered=mode==='car'&&!car.o.visible
     const shift=player.position.distanceTo(car.position)
     key('w',true)
     for(let j=0;j<24;j++)tick(.05)
     key('w',false)
     const travel=player.position.distanceTo(car.position)
     // Follow the aisle and the driveway using the game's normal steering
     // and collision solver. Never move the car by assigning its position.
     const start=parkCoords(stadium,player.position)
     let maxStep=0
     for(const [gx,gz] of [[start.x-5,119],[-91,120],[-97,126],[-96,149]]){
      for(let i=0;i<250;i++){
       const a=parkCoords(stadium,player.position)
       if(Math.hypot(gx-a.x,gz-a.z)<1.6)break
       const delta=wrap(Math.atan2(gz-a.z,gx-a.x)-stadium.r-driver.pose.yaw)
       pad.steer=Math.max(-1,Math.min(1,delta*2))
       speed=4
       driveSafely(.05)
       const b=parkCoords(stadium,player.position)
       maxStep=Math.max(maxStep,Math.hypot(a.x-b.x,a.z-b.z))
      }
     }
     pad.steer=0
     const end=parkCoords(stadium,player.position)
     speed=0;switchMode();settle()
     return {count:lot.length,ready,entered,shift,travel,end,maxStep,exited:mode==='walk'&&!accessMotion}
    }
   `})
  })
  await p.goto(BASE+'/?sports')
  await p.waitForFunction(()=>window.tryParking!==undefined)
  for(const [i,name] of ['영종하늘체육공원 정류장','우미린2단지 앞 횡단보도','공원 주차장','영종중앙교회 사거리'].entries()){
   assert.ok(await p.evaluate(n=>parkView(n),name)>0)
   await p.waitForTimeout(300)
   await p.screenshot({path:'/tmp/park-street'+i+'.png'})
  }
  const result=await p.evaluate(()=>tryParking())
  console.log(result)
  assert.ok(result.count>20&&result.ready&&result.entered&&result.exited&&result.shift<.2&&result.travel>2)
  assert.ok(result.end.z>146&&Math.abs(result.end.x+96)<4&&result.maxStep<.5)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
