const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1200,height:690}})
 const errors=[]
 await p.route('**/game.js*',async route=>{
  const response=await route.fetch()
  await route.fulfill({response,body:await response.text()+'\nwindow.roadLevel=()=>player.position.y'})
 })
 p.on('pageerror',e=>{errors.push(e);console.error(e)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,500))}})
 for(const site of ["t1","t2"]){
 await p.goto(BASE+'/?'+site)
 await p.waitForSelector('#pan:visible',{timeout:12000})
 for(let i=0;i<5;i++){
  if(i)await p.click('#pan')
  await p.waitForTimeout(320)
  await p.screenshot({path:'/tmp/'+site+'-'+i+'.png'})
 }
 await p.keyboard.press('Escape');await p.waitForSelector('body:not(.viewing)')
 await p.keyboard.down('w');await p.waitForTimeout(1000);await p.keyboard.up('w')
 await p.screenshot({path:'/tmp/'+site+'-5.png'})
 if(await p.evaluate(()=>window.roadLevel())!==9)throw Error('departure height')
 await p.goto(BASE+'/?'+site+'&arrival&drive')
 await p.waitForSelector('#pan:visible')
 await p.keyboard.down('w');await p.waitForTimeout(850);await p.keyboard.up('w')
 if(await p.evaluate(()=>window.roadLevel())!==0)throw Error('arrival height')
 await p.screenshot({path:'/tmp/'+site+'-ground.png'})
 }
 if(errors.length)throw errors[0]
 }finally{await b.close()}
})()
