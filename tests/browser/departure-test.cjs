const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1200,height:690}})
 const errors=[]
 await p.route('**/game.js*',async route=>{
  const response=await route.fetch()
  await route.fulfill({response,body:await response.text()+'\nwindow.returnStep=()=>{if(accessMotion)tick(1/30);else if(mode==="walk"){explore(1/30,-1);if(nearbyCar())switchMode()}};window.walkTest=()=>{for(let i=0;accessMotion&&i<300;i++)tick(.05);if(!platformWalk)throw Error("not on deck");for(let j=0;j<520&&local(platformWalk.platform.site,player.position.x,player.position.z)[1]>18;j++)explore(1/30,1);return [...local(platformWalk.platform.site,player.position.x,player.position.z),player.position.y]};window.roadLevel=()=>player.position.y'})
 })
 p.on('pageerror',e=>{errors.push(e);console.error(e)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,500))}})
 for(const site of ["t1","t2"]){
 await p.goto(BASE+'/?'+site+'&taxi')
 await p.waitForSelector('#pan:visible',{timeout:10000})
 await p.screenshot({path:'/tmp/'+site+'-taxi.png'})
 await p.keyboard.press('c')
 await p.waitForTimeout(300)
 await p.screenshot({path:'/tmp/'+site+'-walk.png'})
 const [x,z,y]=await p.evaluate(()=>window.walkTest())
 console.log(site,x,z,y)
 if(z>19||y<9)throw Error('crossing failed')
 await p.keyboard.down('s')
 await p.evaluate(()=>{for(let i=0;i<720;i++)window.returnStep()})
 await p.keyboard.up('s')
 if(await p.evaluate(()=>window.roadLevel())!==9)throw Error('return failed')
 }
 if(errors.length)throw errors[0]
 }finally{await b.close()}
})()
