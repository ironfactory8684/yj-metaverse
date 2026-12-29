require('node:fs').mkdirSync('artifacts/screenshots',{recursive:true})
const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1200,height:690}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e);console.error(e)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,500))}})
 await p.goto(BASE+'/?port')
 await p.waitForSelector('#pan:visible',{timeout:12000})
 for(let i=0;i<10;i++){
  if(i)await p.click('#pan')
  await p.waitForTimeout(320)
  if(i===6||i===8)require('node:assert/strict').equal(await p.isVisible('#harborStart'),true)
  await p.screenshot({path:'artifacts/screenshots/port'+i+'.png'})
 }
 await p.mouse.move(660,320);await p.mouse.down();await p.mouse.move(490,355,{steps:4});await p.mouse.up()
 await p.keyboard.press("Escape");await p.waitForSelector("body:not(.viewing)")
 await p.setViewportSize({width:390,height:844});await p.click("#pan");await p.waitForSelector("body.viewing")
 await p.click("#w");await p.waitForSelector("body:not(.viewing)")
 await p.keyboard.down('w');await p.waitForTimeout(1400)
 if(+await p.locator('#speed').textContent()<=0||errors.length)throw Error('harbor check failed')
 }finally{await b.close()}
})()
