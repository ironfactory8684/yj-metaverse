const {chromium}=require('playwright')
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
    window.visit=(name,v=0)=>{
     const site=waterfront.find(s=>s.key===name)
     jump(places.find(p=>p.label===(site?.label??'씨사이드파크')))
     panorama=v;tick(.05);hud()
    }
    window.checkWalk=()=>{
     key('w',true);key('w',false);key('w',true)
     for(let i=0;i<22;i++)tick(.05)
     const running=speed;key('w',false)
     return {running,waiting,mode}
    }
    window.seawall=()=>{
     const p=track(320,10)
     setFoot(p,p.yaw-PI/2)
     tick(.05);hud()
    }
    window.shoreState=()=>({sitting,vault,b:shorePoint(player.position.x,player.position.z)?.b})
   `})
  })
  await p.goto((process.env.BASE_URL||'http://127.0.0.1:8092')+'/?sports')
  await p.waitForFunction(()=>window.visit!==undefined)
  async function photo(name){await p.waitForTimeout(280);await p.screenshot({path:'/tmp/'+name+'.png'})}
  for(const [site,n] of [['sports',0],['sports',1],['sports',2],['camp',0],['camp',2]]){
   await p.evaluate(([key,n])=>visit(key,n),[site,n]);await photo(site+n)
  }
  await p.evaluate(()=>visit('station'))
  const check=await p.evaluate(()=>checkWalk())
  console.log(check)
  assert.ok(check.running>4&&!check.waiting&&check.mode==='walk')
  await p.evaluate(()=>seawall())
  await p.click('#shoreAction')
  await p.waitForFunction(()=>!shoreState().vault&&shoreState().b>12)
  await p.keyboard.down('w')
  await p.waitForFunction(()=>shoreState().b>=14.3)
  await p.keyboard.up('w')
  await p.click('#shoreAction')
  assert.ok((await p.evaluate(()=>shoreState())).sitting)
  await photo('seated')
  await p.keyboard.press('e')
  assert.ok(!(await p.evaluate(()=>shoreState())).sitting)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
