const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:960,height:620}})
 p.on('pageerror',e=>console.log(e.message))
 p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,180))})
 await p.route('**/game.js*',async r=>{
 const res=await r.fetch()
 await r.fulfill({response:res,body:(await res.text()).replace('frame(last)','paused=true')+`
window.step=(n,forward=false,run=false)=>{
 keys.shift=run;keys.w=forward
 paused=false;for(let i=0;i<n;i++)tick(1/60)
 hud();renderer.render(scene,cam);paused=true
 return [mode,animatePerson.root?.userData.action,Math.max(...Object.values(parkedCar.userData.doors).map(d=>Math.abs(d.rotation.y)))]
}
window.allowInput=()=>{paused=false}
`})
 })
 await p.goto(BASE+'/?walk')
 await p.waitForFunction(()=>window.step!==undefined,null,{timeout:10000})
 async function shot(name,n,gas=false,run=false){
 const state=await p.evaluate(a=>window.step(...a),[n,gas,run])
 console.log(name,state)
 const expected={idle:'idle',walk:'walk',run:'run',open:'enter',out:'exit',done:'idle'}[name]
 if(expected&&state[1]!==expected||name==='in'&&state[0]!=='car'||['in','done'].includes(name)&&state[2]||['out','seat'].includes(name)&&state[2]<.8)throw Error(name)
 await p.screenshot({path:'/tmp/person-'+name+'.png'})
 }
 await shot('idle',8)
 await p.evaluate(()=>window.allowInput())
 await p.keyboard.press('b')
 await p.evaluate(()=>window.step(2))
 await p.screenshot({path:'/tmp/person-face.png'})
 await shot('walk',36,true)
 await shot('run',19,true,true)
 await shot('reach',115,true)
 await shot('wait',90)
 if(!await p.locator('#mode').isVisible()||!await p.evaluate(()=>window.step(0)[1]==='idle'))throw Error('manual boarding')
 await p.evaluate(()=>window.allowInput());await p.click('#mode')
 await shot('approach',76)
 await shot('handle',32)
 await shot('open',34)
 await shot('seat',42)
 await shot('close',48)
 await shot('in',75)
 await p.evaluate(()=>window.allowInput());await p.keyboard.press('c')
 await shot('out',57)
 await shot('done',270)
 }finally{await b.close()}
})()
