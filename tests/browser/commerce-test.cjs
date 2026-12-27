const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const out=process.argv[2]||'artifacts/commerce/after'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1120,height:650}})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/game.js*',async route=>{
   const response=await route.fetch()
   const body=(await response.text()).replace('renderer.render(indoor?.hall.scene??scene,cam)',`
    if(window.fixed){
     const [a,b]=window.fixed
     cam.position.copy(a);cam.lookAt(b)
    }
    renderer.render(indoor?.hall.scene??scene,cam)`)
   await route.fulfill({response,body:body+`
    window.visit=(region,a,b)=>{
     const project=region==='port'?street:region==='city'?cityPoint:(...p)=>new V(...p)
     const eye=project(...a)
     jump(net.nearest(eye.x,eye.z),true)
     window.fixed=[eye,project(...b)]
     window.stats=()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometry:renderer.info.memory.geometries})
    }`})
  })
  await page.goto(BASE+'/?drive')
  await page.waitForFunction(()=>!!window.visit)
  const record={}
  for(const [name,region,a,b] of [
   ['market','port',[98,3.2,-7],[107,5.3,10]],
   ['port','port',[-19,2.42,2.4],[18,1.7,0]],
   ['plaza','city',[74,2.65,-8],[74,10,24]],
   ['station','unseo',[-638,2.6,-266],[-595,5,-240]],
   ['shops','unseo',[-665,2.6,-350],[-706,5,-364]],
   ['skyline','unseo',[-635,78,-285],[-800,14,-400]],
   ['return','port',[98,3.2,-7],[107,5.3,10]]
  ]){
   await page.evaluate(args=>window.visit(...args),[region,a,b])
   await page.waitForTimeout(450)
   await page.screenshot({path:out+'/'+name+'.png'})
   record[name]=await page.evaluate(()=>window.stats())
   assert.deepEqual(errors,[])
  }
  // Exercise the normal map, view selector and exit outside the camera fixture.
  await page.evaluate(()=>window.fixed=null)
  await page.keyboard.press('m')
  await page.getByRole('button',{name:'운서역',exact:true}).click()
  await page.click('#jump')
  for(const title of ['운서역 광장','메가스타 영종','운서역 상권 전경']){
   await page.click('#pan')
   await page.waitForFunction(title=>document.querySelector('#pan').textContent.includes(title),title)
  }
  await page.keyboard.press('Escape')
  await page.waitForSelector('body:not(.viewing)')
  assert.deepEqual(errors,[])
  console.log(record)
  fs.writeFileSync(out+'/stats.json',JSON.stringify(record,null,2))
 }finally{await browser.close()}
})()
