const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e))
  await p.route('**/game.js*',async r=>{
   const response=await r.fetch()
   await r.fulfill({response,body:await response.text()+`
    import {point as fromPark,local as toPark} from './regions/football.js'
    window.signalCheck=()=>{
     buses.positions.length=0
     traffic.splice(2)
     for(const t of traffic){t.o.visible=false;t.e=null;t.retry=Infinity}
     const pair=traffic
     for(const [i,t] of pair.entries()){
      const q=fromPark(stadium,67-i*10,154)
      Object.assign(t,net.nearest(q.x,q.z,e=>e.name==='하늘중앙로'))
      if(Math.cos(t.e.angle+stadium.r)<0){t.e=t.e.reverse;t.s=t.e.length-t.s}
      t.retry=0;t.parked=false
      t.o.visible=true;t.velocity=10;t.dx=t.dz=0;place(t.o,t)
     }
     function step(seconds,frames){
      for(let i=0;i<frames;i++)advanceTraffic(.05,null,seconds+i*.05)
      return pair.map(t=>({x:toPark(stadium,t.o.position).x,v:t.velocity}))
     }
     return [step(24,160),step(32,80),step(48,60)]
    }
   `})
  })
  await p.goto(BASE+'/?sports')
  await p.waitForFunction(()=>window.signalCheck!==undefined)
  const [red,held,green]=await p.evaluate(()=>signalCheck())
  console.log({red,held,green})
  assert.ok(Math.abs(red[0].x+2.44-96.0)<.05)
  assert.ok(red[0].x-red[1].x>5.9)
  assert.deepEqual(red,held)
  assert.ok(green.every((c,i)=>c.v>0&&c.x>held[i].x+3))
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
