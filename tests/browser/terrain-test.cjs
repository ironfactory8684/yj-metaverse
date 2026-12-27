const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
const out='artifacts/terrain'
require('node:fs').mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1120,height:650}})
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
    window.slopeTest={
     start(reverse){
      const {e,s}=net.nearest(-10230,4929,e=>e.name==='용유서로')
      jump(reverse?{e:e.reverse,s:e.length-s}:{e,s},true)
     },
     state(){
      const {x,y,z}=player.position
      return {x,y,z,ground:terrainHeight(x,z),pitch:player.rotation.x,camera:cam.position.y,mode}
     }
    }`})
  })
  await page.goto(BASE+'/?drive')
  await page.waitForFunction(()=>window.slopeTest)
  for(const reverse of [false,true]){
   await page.evaluate(r=>window.slopeTest.start(r),reverse)
   const initial=await page.evaluate(()=>window.slopeTest.state())
   await page.keyboard.down('w')
   await page.waitForFunction(y=>Math.abs(window.slopeTest.state().y-y)>.55,initial.y)
   await page.keyboard.up('w')
   const state=await page.evaluate(()=>window.slopeTest.state())
   console.log(initial,state)
   assert.ok(Math.abs(state.ground-state.y)<.02&&state.camera>state.y)
   assert.ok((reverse?-1:1)*(state.y-initial.y)>.5)
   assert.ok((reverse?-1:1)*state.pitch>.03)
   await page.screenshot({path:out+(reverse?'/down.png':'/up.png')})
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
