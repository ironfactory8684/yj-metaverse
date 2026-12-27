const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  for(const [name,width,height] of [['yonggungsa',980,640],['baegunsan',390,820]]){
   if(process.env.BAEGUN_MOBILE_ONLY&&name!=='baegunsan')continue
   const p=await browser.newPage({viewport:{width,height}})
   const errors=[]
   p.on("console",m=>{if(m.type()==="error")console.log(m.text().slice(0,500))})
   p.on('pageerror',e=>{console.error(e);errors.push(e)})
   await p.route('**/game.js*',async route=>{
    const response=await route.fetch()
    await route.fulfill({response,body:await response.text()+`
     import {hikes} from './regions/baegun-layout.js'
     window.downhill=()=>{
      setFoot({x:2382,z:-745},-.49)
      pitch=.32
     }
     window.clearance=()=>cam.position.y-elevation(cam.position.x,cam.position.z)
     window.hike=()=>{
      for(const [label,hikingRoute] of hikes){
      let y=floorAt(...hikingRoute[0],0)
      for(let i=1;i<hikingRoute.length;i++){
       const [x,z]=hikingRoute[i-1],[u,v]=hikingRoute[i],n=Math.ceil(Math.hypot(x-u,z-v)*2)
       for(let j=0;j<=n;j++){
        const a=x+(u-x)*j/n,b=z+(v-z)*j/n
        if(!canWalk(a,b,y))return [label,a,b,y]
        y=floorAt(a,b,y)
       }
      }
      }
      return floorAt(1400,-400,255)
     }`})
   })
   await p.goto(BASE+'/?'+name)
   await p.waitForSelector('#pan:visible',{timeout:45000})
   await p.waitForFunction(()=>!!window.hike)
   await p.waitForSelector('#splash',{state:'hidden'})
   assert.equal(await p.locator('#place').textContent(),name==='baegunsan'?'백운산 정상':'용궁사')
   await p.screenshot({path:'/tmp/'+name+'.png'})
   console.log(name,await p.locator('#place').textContent())
   assert.equal(await p.evaluate(()=>window.hike()),255)
   const views=name==='baegunsan'?8:3
   for(let i=0;i<views;i++){
    await p.keyboard.press('v')
    await p.waitForSelector('body.viewing')
    await p.waitForTimeout(220)
    if(i>=5)await p.screenshot({path:'/tmp/ridge-'+i+'.jpg'})
   }
   await p.screenshot({path:'/tmp/'+name+'-view.png'})
   await p.keyboard.press('Escape')
   await p.waitForSelector('body:not(.viewing)')
   if(name==='yonggungsa'){
    await p.evaluate(()=>window.downhill())
    await p.keyboard.down('w')
    await p.waitForTimeout(700)
    await p.keyboard.up('w')
    assert.ok(await p.evaluate(()=>window.clearance()>.6))
    await p.screenshot({path:'/tmp/temple-down.jpg'})
    for(const trail of ['approach','south','lookout','haneul','unseo','east']){
     await p.goto(BASE+'/?baegunsan&hike='+trail)
     await p.waitForSelector('#splash',{state:'hidden'})
     await p.waitForFunction(()=>!!window.hike)
     await p.waitForTimeout(550)
     await p.screenshot({path:'/tmp/hike-'+trail+'.jpg'})
     assert.match(await p.locator('#place').textContent(),/백운산/)
     console.log(trail,await p.locator('#place').textContent(),await p.locator('#goal').textContent())
    }
   }
   assert.equal(errors.length,0)
   console.log(name,'views passed')
   await p.close()
  }
 }finally{await browser.close()}
})()
