const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1100,height:680}})
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(e)})
  page.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
  await page.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
    window.hostTest=async()=>{
     const {shopHosts}=await import('./regions/eulwang-hosts.js')
     const group=scene.clone(false)
     const isolated=shopHosts(group,avatar)
     isolated.add({p:()=>[player.position.x,.05,player.position.z+6],a:0},0,6,'바다횟집')
     const {x,z}=player.position
     const v=player.position.clone()
     const t={e:true,o:{visible:true,position:v},parked:true,velocity:3}
     const check=time=>{
      isolated.update(x,z,time,.016,[t],null)
      return group.children.filter(o=>o.visible&&o.name==='가게 인사').length
     }
     const parked=check(100)
     t.parked=false
     const moving=check(101)
     t.velocity=0
     const stopped=check(108)
     t.velocity=2
     const sameCar=check(109)
     v.x+=50
     check(110)
     v.x-=50
     return [parked,moving,stopped,sameCar,check(111)]
    }
    window.beachDrive=()=>{let hosts=0,calls=0
     scene.traverseVisible(o=>{
      if(o.name.startsWith('을왕리 안내 직원'))hosts++
      if(o.name==='가게 인사')calls++
     })
     return {hosts,calls,speed,mode,z:player.position.z}
    }`})
  })
  await page.goto((process.env.BASE_URL||'http://127.0.0.1:8092')+'/?eulwang&drive')
  await page.waitForSelector('#pan:visible',{timeout:12000})
  await page.waitForFunction(()=>window.beachDrive().hosts>0)
  assert.equal((await page.evaluate(()=>window.beachDrive())).mode,'car')
  await page.keyboard.down('w')
  await page.waitForFunction(()=>{const b=window.beachDrive();return b.calls&&b.speed>1},{},{timeout:9000})
  await page.screenshot({path:'/tmp/eulwang-drive.jpg'})
  await page.keyboard.up('w')
  const [parked,moving,stopped,sameCar,returned]=await page.evaluate(()=>window.hostTest())
  assert.deepEqual([parked,stopped,sameCar],[0,0,0])
  assert.ok(moving>0&&returned>0)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
