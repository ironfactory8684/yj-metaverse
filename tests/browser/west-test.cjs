const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1080,height:640}})
  const errors=[]
  p.on('console',m=>{if(m.type()==='error')errors.push(Error(m.text()))})
  p.on('pageerror',e=>{console.error(e);errors.push(e)})
  await p.route('**/game.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
    window.checkEntrance=()=>{
     const roads=net.edges.filter(e=>e.name==='을왕로'&&e.a.z>4700&&e.a.z<4950)
     return roads.length>=12&&roads.every(({a,b})=>{
      for(let i=0;i<20;i++){
       if(!west.outside(a.x+(b.x-a.x)*i/20,a.z+(b.z-a.z)*i/20))return false
      }
      return true
     })
    }
    window.checkMarina=()=>{
     const start=player.position.clone()
     for(let i=0;i<540;i++)explore(.05,1)
     const p=player.position
     return [start.distanceTo(p),west.outside(p.x,p.z)]
    }`})
  })
  for(const name of ['wangsan-beach','masian','wangsan','eulwang']){
   await p.goto(BASE+'/?'+name+(name==='eulwang'?'&view=gate':''))
   await p.waitForSelector('#pan:visible',{timeout:15000})
   for(let i=0;i<(name==='wangsan'?10:4);i++){
    if(i){
     await p.click('#pan')
     await p.waitForSelector('body.viewing')
    }
    await p.waitForTimeout(400)
    await p.screenshot({path:'/tmp/'+name+i+'.png'})
   }
   await p.keyboard.press('Escape')
   await p.waitForSelector('body:not(.viewing)')
   if(name==='eulwang'&&!await p.evaluate(()=>window.checkEntrance()))throw Error('Blocked Eulwang-ro')
   if(name==='wangsan'){
    const [distance,clear]=await p.evaluate(()=>window.checkMarina())
    console.log('Marina walk',distance,clear)
    if(!clear||distance<24||distance>44)throw Error('Unexpected marina entrance collision')
   }
   await p.keyboard.down('w');await p.waitForTimeout(700);await p.keyboard.up('w')
   if(errors.length)throw errors[0]
  }
 }finally{await browser.close()}
})()
