const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const out=process.argv[2]||'artifacts/nature/after'
fs.mkdirSync(out,{recursive:true})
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
    window.woods={
     move(x,z,road){
      const {e,s}=net.nearest(x,z,e=>!road||e.name===road)
      jump({e:e.reverse,s:e.length-s},true)
     },
     stats(){
      const {calls,triangles}=renderer.info.render
      let trees=0,stands=0
      scene.traverse(o=>{
       if(o.name==='vegetation'){
        stands++
        for(const mesh of o.children)if(mesh.material.isMeshBasicMaterial)trees+=mesh.count
       }
      })
      return {trees,stands,calls,triangles,...renderer.info.memory,x:player.position.x,z:player.position.z}
     }
    }`})
  })
  await page.goto(BASE+'/?drive')
  await page.waitForFunction(()=>window.woods)
  const results={}
  for(const [name,x,z,road] of [['hill',-10230,4929,'용유서로'],['muui',-7200,10880],['city',5355,191],['warm',-10230,4929,'용유서로'],['repeat',-7200,10880],['return',-10230,4929,'용유서로']]){
   await page.evaluate(args=>window.woods.move(...args),[x,z,road])
   const stats=await page.evaluate(async()=>{
    const frames=[]
    for(let i=0;i<17;i++)frames.push(await new Promise(requestAnimationFrame))
    const ms=frames.slice(5).map((t,i)=>t-frames[i+4]).sort((a,b)=>a-b)
    return {...window.woods.stats(),medianMs:(ms[5]+ms[6])/2}
   })
   console.log(name,stats)
   results[name]=stats
   await page.screenshot({path:out+'/'+name+'.png'})
   assert.deepEqual(errors,[])
  }
  fs.writeFileSync(out+'/stats.json',JSON.stringify(results,null,2))
  assert.ok(results.hill.trees>500&&results.muui.trees>1000)
  assert.equal(results.return.stands,results.warm.stands)
  assert.equal(results.return.trees,results.warm.trees)
  assert.equal(results.repeat.trees,results.muui.trees)
 }finally{await browser.close()}
})()
