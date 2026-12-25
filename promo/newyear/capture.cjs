const {chromium}=require('playwright'),fs=require('fs')
// seconds, place, spawn x/z, heading, solar bearing, start/end height, walk seconds, camera distance
const shots=[
 [2.5,'선녀바위해수욕장',-10817,5482,2.98,2.896,.095,.05,1.8,4],
 [2.5,'마시안해변',-7293,6480,2.83,2.75,.42,.39,2.5,4],
 [2.5,'왕산해수욕장',-11530,3925,2.0,2.45,.28,.22,2.5,5],
 [4,'왕산해수욕장',-11542,3925,2.88,2.88,.146,-.024,1.7,4.7],
 [2.5,'을왕리해수욕장',-11247,4686,.07,3,.04,.02,2.5,4],
 [2.5,'마시안해변',-7276,6526,-.24,3,.02,.01,2.5,5],
 [2.5,'거잠포선착장',-6636,7525,1.135,.4,.008,.018,2.5,4],
 [4.5,'거잠포선착장',-6606,7588,.39,.39,.026,.166,1,4.5],
 [2.5,'마시안해변',-7278,6527,2.83,.6,.32,.36,2.5,4],
 [2.5,'백운산',1395,-380,1.17,1.055,.13,.17,1.3,4.6],
 [8,'마시안해변',-7348,6575,2.6,2.62,.26,.24,0,2],
 [4.5,'을왕리해수욕장',-11274,4740,0,3,.044,.032,0,2],
 [4.5,'마시안해변',-7348,6575,0,2.6,.26,.3,0,2]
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
  if(init){
   jump(places.find(p=>p.label===label))
   setFoot({x,z},a)
   parkedCar.visible=false
   renderer.shadowMap.enabled=true
   Object.assign(sun.shadow.camera,{left:-24,right:24,bottom:-24,top:24})
   sun.shadow.camera.updateProjectionMatrix()
  }
  keys.w=t*len<walk
  const alt=h+(end-h)*t
  const night=i===5||i===6
  scene.fog.color.set(night?0x594d79:i===4?0xe17353:i===7?0xee9392:0xfc8353).lerp(new T.Color(0xc8d6df),Math.min(1,alt*2.3))
  sunOffset.set(Math.cos(b),alt,Math.sin(b)).multiplyScalar(205)
  sky.material.uniforms.sunDir.value.copy(sunOffset).normalize()
  sun.intensity=night?.32:1.5+alt*3
  sun.color.set(alt>.25?0xffe1bf:0xffad70)
  scene.children.find(o=>o.isHemisphereLight).intensity=night?.94:i===4?1:1.48
  tick(dt)
  const pos=player.position,angle=a+(i===0?.063:i===3||i===7?.115:i===2?.34:0)+(t-.5)*.13
  const dist=d+.8*(1-t)
  const eye=i===5?3.1:i===2?2.97-t*.99:2.05
  cam.position.set(pos.x-dist*Math.cos(angle),pos.y+eye,pos.z-dist*Math.sin(angle))
  cam.lookAt(pos.x+Math.cos(angle),pos.y+(i===5?2.75:i===9?1.02:i===2?1.15:i===1||i===4||i===8?1.84:1.48),pos.z+Math.sin(angle))
  if(i>=10){
   tideUniform.value=sea.position.y=-.195
   animatePerson.root.visible=false
   dining??=seasideTable(scene)
   if(i===10){
    const seconds=t*8
    const action=seconds<1.2?null:seconds<4.6?'coffee':'bread'
    dining(i,action?(seconds-(action==='coffee'?1.2:4.6))/3.4:0,cam,pos,dt,action)
   }else dining(i,t,cam,pos,dt)
  }
  if(i===1||i===8){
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
   const data=await p.evaluate(args=>window.take(args),{shot,i,t:preview?(i===10?[.04,.374,.81]:[.065,.44,.633])[j]:j/(n-1),init:false,dt:1/fps})
   fs.writeFileSync('/tmp/yj27/'+i+'-'+(preview?['early','test','late'][j]:String(j).padStart(3,'0'))+'.jpg',Buffer.from(data,'base64'))
  }
  console.log(i,new Date())
 }
 }finally{await b.close()}
}
run()
