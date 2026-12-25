const {chromium}=require('playwright'),fs=require('fs')
// seconds, place, spawn x/z, heading, solar bearing, start/end height, walk seconds, camera distance
const shots=[
 [2.5,'선녀바위해수욕장',-10817,5482,2.98,2.896,.095,.05,1.8,4],
 [2.5,'마시안해변',-7293,6480,2.83,2.75,.42,.39,2.5,4],
 [2.5,'왕산해수욕장',-11530,3925,2.0,2.45,.28,.22,2.5,5],
 [4,'왕산해수욕장',-11542,3925,2.88,2.88,.146,-.024,1.7,4.7],
 [2.5,'을왕리해수욕장',-11247,4686,.07,3,.04,.02,2.5,4],
 [2.5,'마시안해변',-7276,6526,-.31,3,.02,.01,2.5,6.5],
 [2.5,'거잠포선착장',-6636,7525,1.135,.4,-.15,-.14,2.5,4],
 [4.5,'거잠포선착장',-6606,7588,.39,.39,.026,.166,1,4.5],
 [2.5,'마시안해변',-7278,6527,2.83,.6,.32,.36,2.5,4],
 [2.5,'백운산',1395,-380,1.17,1.055,.13,.17,1.3,4.6],
 [8,'마시안해변',-7348,6575,2.6,2.62,.26,.24,0,2],
 [4.5,'을왕리해수욕장',-11274,4740,0,3,.044,.032,0,2],
 [4.5,'마시안해변',-7348,6575,0,2.6,.26,.3,0,2],
 [3],[3],[4],[4],[3],[3],[3.5],[3],[2.5],[4],[3.5],[2.5],[3],
 [2.5],[2.5],[3.5],[3.5],[3],[3],[3.5],[5],[2.5],
 [3,'백운산',1401,-393,-1.72,.65,-.085,-.06,2.1,4],
 [3,'백운산',1405,-393,-2.32,.65,-.06,-.043,1.4,4],
 [3,'백운산',1400,-387,1.57,.65,-.043,-.02,3,4.2],
 [5,'백운산',1395,-380,1.17,1.15,.015,.14,1.1,3.8],
 [3,'백운산',1396,-378,1.06,1.09,.14,.2,0,2.4]
]
async function run(){
 fs.mkdirSync('/tmp/yj27',{recursive:true})
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1080,height:1920}})
 p.on('pageerror',console.error)
 p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,700))})
 await p.route('**/src/game.js*',async r=>{
  const res=await r.fetch()
  await r.fulfill({response:res,body:"import {seasideTable} from './regions/seaside-table.js';let dining;"+(await res.text()).replace('}else frame(last)', '}else window.take='+take.toString())})
 })
 function take({shot,i,t,init,dt}){
  const [len,label,x,z,a,b,h,end,walk,d]=shot
  if(i===34){
   if(init){
    visitDining(diningSpots.find(s=>s.id===12))
    tick(dt);startDining()
   }
   mealTime=(t-1)*2.5-.001-dt
   drawDining(dt)
   renderer.render(scene,cam)
   return renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
  }
  if(i>=26&&i<35){
   if(init){
    keys.w=false
    returnStart()
    tick(.04)
    window.breakfastTime=0
    pierAction()
    if(i>=27){
     setFoot({x:-6649,z:7497.8},-2.63)
     pierIndex=2
    }
    if(i>=28){
     for(let k=0;k<65&&pierStage==='returning';k++)tick(.08)
     if(pierStage!=='board')throw Error('Return walk failed')
     pierAction()
    }
    if(i>=29){
     while(accessMotion&&mode==='walk')tick(.05)
    }
    if(i>=30){
     while(accessMotion)tick(.05)
     if(!driver.target?.breakfast)throw Error('Missing breakfast route')
     const left=driver.e.length-driver.s+driver.path.slice(0,-1).reduce((n,e)=>n+e.length,0)+driver.target.s
     move(driver,i===30?left-47:left+.01)
     place(player,driver);tick(dt)
    }
    if(i>=31)pierAction()
    if(i>=32){
     while(accessMotion)tick(.05)
     tick(dt);pierAction()
    }
    if(i>=33){
     while(accessMotion)tick(.05)
     tick(dt);pierAction()
    }
    tick(.001)
   }
   const duration=[3,3.74,3.53,6.98,3,5,3.48,7.1][i-26]
   let elapsed=(t-window.breakfastTime)*duration
   if(i===30){
    move(driver,47.001*((1-window.breakfastTime)**2-(1-t)**2))
    place(player,driver)
    for(const vehicle of traffic)vehicle.o.visible=false
   }else while(elapsed>1e-6&&!meal){tick(Math.min(.05,elapsed));elapsed-=.05}
   window.breakfastTime=t
   const pos=player.position
   if(i===26||i===27||i===30||i===33){
    const a=i===26?-2.01:i===27?-2.08:i===30?driver.e.angle:2.83
    const dist=i===30?8:i===33?5.4-2*t:5.1
    cam.position.set(pos.x-dist*cos(a),i===30?3.8:2.14,pos.z-dist*sin(a))
    cam.lookAt(pos.x+cos(a),i===30?.96:i===33?1.88:1.38,pos.z+sin(a))
   }

   sky.position.copy(cam.position)
   renderer.render(scene,cam)
   return renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
  }
  if(i>=22&&i<35){
   if(init){
    keys.w=false
    arriveAtPier()
    tick(dt)
    pierAction()
    if(i>22){
     while(accessMotion)tick(.1)
     tick(dt)
     pierAction()
    }
    if(i>=24){
     while(accessMotion)tick(.05)
     pierAction()
     if(i===25){
      setFoot({x:-6609.4,z:7580.8},1.13)
      pierIndex=2
      climate.select('day','clear')
      advanceSun.sunrise()
     }
    }
    window.lastPierTime=0
    tick(.001)
   }
   const duration=i===22?6:len
   let elapsed=(t-window.lastPierTime)*duration
   window.lastPierTime=t
   while(elapsed>1e-6){tick(Math.min(.05,elapsed));elapsed-=.05}
   if(i===24||i===25){
    const pos=player.position,angle=i===24?.81:1.13-.51*t
    cam.position.set(pos.x-5*cos(angle),pos.y+2.42,pos.z-5*sin(angle))
    cam.lookAt(pos.x+cos(angle),pos.y+1.29,pos.z+sin(angle))
   }
   if(i===25){sky.material.uniforms.sunDir.value.set(.92,-.044,.39).normalize()}
   if(i!==25){
    sky.material.uniforms.night.value=.85
    scene.fog.color.set(0x596586)
    ambient.intensity=1.15
   }
   climate.render(cam,clock)
   sky.position.copy(cam.position)
   renderer.render(scene,cam)
   return renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
  }
  if(i>=19&&i<35){
   if(init){
    jump(places.find(p=>p.label==='마시안해변'))
    tick(dt)
    leaveHotel()
    if(i>19){
     while(accessMotion)accessMotion.step(dt,animatePerson)
     if(!driver.target)throw Error("No route to pier")
     if(i===21)move(driver,driver.path.reduce((n,e)=>n+e.length,0)+driver.e.length-driver.s-driver.target.e.length+driver.target.s-35)
     place(player,driver);tick(dt)
    }
   }
   sky.material.uniforms.night.value=.87
   scene.fog.color.set(0x596586)
   sun.intensity=.45
   scene.children.find(o=>o.isHemisphereLight).intensity=1.12
   if(i===19){tick(dt);if(dt>.1)for(let n=0;n<25&&accessMotion;n++)tick(.04)}
   else{
    if(t>0&&driver.target){
     const previous=t-1/(len*24-1)
     move(driver,i===21?35.001*((1-previous)**2-(1-t)**2):14*dt)
     if(i===20)advanceTraffic(dt,null,clock+t*len)
    }
    place(player,driver)
    if(i===21)for(const vehicle of traffic)vehicle.o.visible=false
    player.visible=true;parkedCar.visible=false
    const pos=player.position,angle=driver.e.angle+(i===21?.32*(1-t):0)
    cam.position.set(pos.x-8*cos(angle),pos.y+3.1,pos.z-8*sin(angle))
    cam.lookAt(pos.x+3*cos(angle),pos.y+.7,pos.z+3*sin(angle))
   }
   climate.render(cam,clock)
   cam.fov=62;cam.updateProjectionMatrix()
   sky.position.copy(cam.position)
   renderer.render(scene,cam)
   return renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
  }
  if(i>=13&&i<35){
   stay??=oceanStay()
   stay.draw(i-13,t,dt,cam.aspect)
   renderer.render(stay.scene,stay.camera)
   return renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
  }
  if(init){
   jump(places.find(p=>p.label===label))
   if(i===6||i===7)climate.select("day","clear")
   setFoot({x,z},a)
   parkedCar.visible=false
   renderer.shadowMap.enabled=true
   Object.assign(sun.shadow.camera,{left:-24,right:24,bottom:-24,top:24})
   sun.shadow.camera.updateProjectionMatrix()
  }
  keys.w=t*len<walk
  const alt=h+(end-h)*t
  const night=i===5||i===6
  scene.fog.color.set(night?0x594d79:i===4?0xe17353:i===7?0xff956b:0xfc8353).lerp(new T.Color(0xc8d6df),Math.min(1,alt*2.3))
  sunOffset.set(Math.cos(b),alt,Math.sin(b)).multiplyScalar(205)
  sky.material.uniforms.sunDir.value.copy(sunOffset).normalize()
  sun.intensity=night?.32:i===7?.89+alt*2:1.5+alt*3
  sun.color.set(alt>.25?0xffe1bf:0xffad70)
  scene.children.find(o=>o.isHemisphereLight).intensity=night?.94:i===7?.66:i===4?1:1.48
  tick(dt)
  const pos=player.position,angle=a+(i===0?.063:i===7?.016:i===3?.115:i===2?.34:0)+(t-.5)*.13
  const dist=i===7?8-4.3*t:d+.8*(1-t)
  const eye=i===7?2.28-.58*t:i===5?3.55:i===2?2.97-t*.99:2.05
  cam.position.set(pos.x-dist*Math.cos(angle),pos.y+eye,pos.z-dist*Math.sin(angle))
  cam.lookAt(pos.x+Math.cos(angle),pos.y+(i===5?3.65:i===9?1.02:i===2?1.15:i===1||i===4||i===8?1.84:1.48),pos.z+Math.sin(angle))
  if(i>=10&&i<35){
   tideUniform.value=sea.position.y=-.195
   animatePerson.root.visible=false
   dining??=seasideTable(scene)
   if(i===10){
    const seconds=t*8
    const action=seconds<1.2?null:seconds<4.6?'coffee':'bread'
    dining(i,action?(seconds-(action==='coffee'?1.2:4.6))/3.4:0,cam,pos,dt,action)
   }else dining(i,t,cam,pos,dt)
  }
  if(i===39){
   cam.position.set(pos.x, pos.y+1.86+t*.42,pos.z)
   cam.lookAt(pos.x+cos(1.01+.17*t),pos.y+1.9+t*.42,pos.z+sin(1.01+.17*t))
   animatePerson.root.visible=false
   cam.fov=48;cam.updateProjectionMatrix()
  }else if(i===1||i===8){
   cam.fov=i===8?81:75;cam.updateProjectionMatrix()
  }else{cam.fov=62;cam.updateProjectionMatrix()}
  sky.position.copy(cam.position)
  renderer.render(scene,cam)
  return renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
 }
 await p.goto('http://127.0.0.1:8187/?masian&winter')
 await p.waitForFunction(()=>window.take!==undefined)
 await p.waitForLoadState('networkidle',{timeout:8000}).catch(()=>{})
 const preview=!process.env.FULL,fps=24
 for(const [i,shot] of shots.entries()){
  if(process.env.ONLY&&!process.env.ONLY.split(',').includes(String(i)))continue
  const n=preview?3:shot[0]*fps
  for(let j=0;j<n;j++){
   if(!j)for(let k=0;k<5;k++)await p.evaluate(args=>window.take(args),{shot,i,t:0,init:k===0,dt:1/fps})
   const data=await p.evaluate(args=>window.take(args),{shot,i,t:preview?(i===10?[.04,.374,.81]:[.12,.55,.98])[j]:j/(n-1),init:false,dt:preview&&i===19?.12:1/fps})
   fs.writeFileSync('/tmp/yj27/'+i+'-'+(preview?['early','test','late'][j]:String(j).padStart(3,'0'))+'.jpg',Buffer.from(data,'base64'))
  }
  console.log(i,new Date())
 }
 }finally{await b.close()}
}
run()
