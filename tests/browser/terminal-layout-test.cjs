const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage()
  p.on('pageerror',console.error)
  await p.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
   window.selectFloor=n=>enterHall(indoor.site,n)
   window.checkLayout=()=>{
    const failures=[],levels=halls.get(indoor.site.key)
    for(const x of levels[3].doors)if(!levels[3].free(x,levels[3].depth-2.5))failures.push(['door',x])
    if(indoor.site.key==='t2'){
     for(const x of [1.12,2.88,5.6]){
      for(let z=-16;z<=10.6;z+=.2)if(!levels[0].free(x,z)){
       failures.push(['rail',x,z]);break
      }
     }
    }
    for(const [floor,hall] of levels.slice(0,3).entries()){
     for(const x of hall.doors)if(!hall.free(x,hall.depth-2.5))failures.push(['entry',floor,x])
     // Flood-fill a half-metre grid from the actual starting point.
     enterHall(indoor.site,floor)
     const stride=4*hall.half+1,seen=new Uint8Array(stride*(4*hall.depth+1))
     const key=(x,z)=>Math.round(2*(z+hall.depth))*stride+Math.round(2*(x+hall.half))
     const queue=[[Math.round(2*indoor.x)/2,Math.round(2*indoor.z)/2]]
     for(let i=0;i<queue.length;i++){
      const [x,z]=queue[i]
      for(const [u,v] of [[x-.5,z],[x+.5,z],[x,z-.5],[x,z+.5]]){
       const k=key(u,v)
       if(seen[k])continue
       seen[k]=hall.free(u,v)?1:2
       if(seen[k]===1)queue.push([u,v])
      }
     }
     for(const {x,z,width,name} of hall.amenities){
      const hits=hall.barriers.filter(([u,v,w,d])=>Math.abs(x-u)<width/2+w-.33&&Math.abs(z-v)<1.6+d-.33)
      if(hits.length!==1)failures.push(['overlap',floor,name,x,hits])
      if(seen[key(x,z+2.5)]!==1&&seen[key(x,z-2.5)]!==1)failures.push(['access',floor,name])
     }
    }
    const flights=indoor.site.key==='t1'?t1Flights:t2Flights
    for(const f of flights.filter(f=>f.length)){
      enterHall(indoor.site,f.from)
      indoor.x=f.x-f.dx*1.4;indoor.z=f.z-f.dz*1.4
      heading=Math.atan2(f.dz,f.dx)
      for(let j=0;j<8&&!indoor.stair;j++)walkHall(.1,1)
      if(!indoor.stair)failures.push(['boarding',f])
      for(let j=0;j<110&&indoor.stair;j++)rideEscalator(indoor,.1,0)
      if(indoor.floor!==f.to||!indoor.hall.free(indoor.x,indoor.z))failures.push(['arrival',f])
      for(const d of [-1.4,f.length+1.4]){
       const hall=levels[d<0?f.from:f.to]
       if(!hall.free(f.x+d*f.dx,f.z+d*f.dz))failures.push(['escalator',f,d])
      }
     }
    for(const [x,z,landing,exitX=x] of levels[3].lifts){
     indoor.x=exitX;indoor.z=landing
     const floors=levels[0].lifts.some(v=>v[0]===x&&v[1]===z)?[1,0,1,2,3]:[1,2,3]
     for(const floor of floors){
      rideLift(floor)
      if(indoor.x!==exitX||indoor.z!==landing)failures.push(['lift',floor,x,z])
     }
    }
    return failures
   }`})
  })
  for(const site of ['t1','t2']){
   await p.goto(BASE+'/?'+site+'&inside')
   await p.waitForSelector('#lift:visible')
   assert.deepEqual(await p.evaluate(()=>window.checkLayout()),[])
   for(const n of [0,1,2]){
    await p.evaluate(n=>window.selectFloor(n),n)
    await p.keyboard.press('m')
    await p.waitForSelector('#map[width="600"]')
    await p.locator('#map').screenshot({path:'/tmp/'+site+'-facilities-'+n+'.png'})
    await p.keyboard.press('m')
    await p.waitForSelector('#map[width="300"]')
   }
  }
 }finally{await browser.close()}
})()
