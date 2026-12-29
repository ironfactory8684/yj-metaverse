const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:920,height:570}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e);console.error(e)})
 await p.route('**/game.js*',async route=>{
 const response=await route.fetch()
 await route.fulfill({response,body:await response.text()+`
 window.go=()=>{for(let j=0;j<100&&mode==='walk';j++)explore(.05,1);if(nearbyCar())switchMode();for(let i=0;accessMotion&&i<240;i++)tick(.05);tick(0);hud();return [waiting?"boarding":mode,...player.position.toArray()]}`})
 })
 for(const key of ['walk','seaside','incheon','sky','yeongjong']){
 await p.goto(BASE+'/?'+key)
 await p.waitForFunction(()=>window.go!==undefined,null,{timeout:12000})
 const snap=async s=>p.screenshot({path:'/tmp/'+key+s+'.png'})
 await snap('-before')
 const [mode,x,y,z]=await p.evaluate(()=>window.go())
 if(mode!==(key==='seaside'?'walk':'car'))throw Error(key+' boarding failed')
 if(!['walk','seaside'].includes(key)&&y<30)throw Error(key+' road elevation')
 console.log(key,mode,y)
 if(!['walk','seaside'].includes(key))await p.keyboard.press('v')
 await p.waitForTimeout(300);await snap('-after')
 }
 if(errors.length)throw errors[0]
 }finally{await b.close()}
})()
