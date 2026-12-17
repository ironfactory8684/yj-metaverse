const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
 try{
  const errors=[]
  async function enter(){
   const p=await browser.newPage({viewport:{width:800,height:520}})
   p.on('pageerror',e=>{errors.push(e);console.log(e.message)})
   p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())})
   await p.route('**/game.js*',async route=>{
    const response=await route.fetch()
    await route.fulfill({response,body:await response.text()+`
     window.statusGame=()=>({mode,ticket,waiting,rideDistance,visitors:scene.children.filter(g=>g.children.some(c=>c.isSprite&&c.material.map?.image?.width===256)).map(g=>g.children.find(c=>c.isSprite).position.x)})
    `})
   })
   await p.addInitScript(()=>{
    const Socket=WebSocket
    window.WebSocket=class extends Socket{
     constructor(...args){super(...args);window.testSocket=this}
    }
   })
   await p.goto((process.env.BASE_URL||'http://127.0.0.1:8092')+'/?seaside')
   await p.waitForFunction(()=>window.statusGame&&document.querySelector('#online').textContent.includes('명'),null,{timeout:20000})
   return p
  }
  const a=await enter(),initial=parseInt((await a.textContent('#online')).match(/\d+/)[0]),b=await enter()
  const count=n=>a.waitForFunction(n=>document.querySelector('#online').textContent.includes('접속 '+n+'명'),n)
  await count(initial+1)
  const read=p=>p.evaluate(()=>statusGame())
  await a.waitForFunction(()=>statusGame().visitors.length>0)
  console.log('connected',await read(a))
  const start=(await read(a)).visitors[0]
  await b.keyboard.down('w')
  await a.waitForFunction(start=>Math.abs(statusGame().visitors[0]-start)>.2,start)
  await b.keyboard.up('w')
  assert.equal((await read(b)).mode,'walk')
  await b.click('#ride')
  await b.waitForFunction(()=>statusGame().mode==='ride')
  await a.waitForFunction(()=>document.querySelector('#ride').textContent.includes('함께'))
  await a.keyboard.press('e')
  await a.waitForFunction(()=>statusGame().mode==='ride')
  const A=await read(a),B=await read(b)
  console.log(A,B)
  assert.equal(A.ticket.depart,B.ticket.depart)
  assert.notEqual(A.ticket.seat,B.ticket.seat)
  await a.screenshot({path:'/tmp/online.png'})
  await Promise.all([a,b].map(p=>p.waitForFunction(()=>statusGame().mode==='ride'&&statusGame().rideDistance>4)))
  console.log('riding',await read(a),await read(b))
  await a.screenshot({path:'/tmp/riding.png'})
  await a.evaluate(()=>window.testSocket.close())
  await a.waitForFunction(()=>document.querySelector('#online').textContent.includes('재연결'))
  await count(initial+1)
  assert.equal((await read(a)).ticket.depart,A.ticket.depart)
  assert.equal((await read(a)).mode,'ride')
  await b.close();await count(initial)
  await a.keyboard.press('e');assert.equal((await read(a)).mode,'walk')
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
