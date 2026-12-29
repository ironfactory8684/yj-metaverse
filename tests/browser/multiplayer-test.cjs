const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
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
     constructor(...args){super(...args);window.testSocket=this;this.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.type==='state')window.latest=m})}
    }
   })
   await p.goto(BASE+'/?seaside')
   await p.waitForFunction(()=>window.statusGame&&document.querySelector('#online').textContent.includes('명'),null,{timeout:20000})
   return p
  }
  const a=await enter(),b=await enter()
  const read=p=>p.evaluate(()=>statusGame())
  const id=await b.evaluate(()=>latest.id)
  const sees=()=>a.waitForFunction(id=>latest.peers.some(p=>p.id===id),id)
  await sees()
  const start=await a.evaluate(id=>latest.peers.find(p=>p.id===id).x,id)
  await b.keyboard.down('w')
  await a.waitForFunction(([id,x])=>latest.peers.some(p=>p.id===id&&Math.abs(p.x-x)>.2),[id,start])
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
  await a.waitForFunction(()=>document.querySelector('#online').textContent.includes('접속'))
  await sees()
  assert.equal((await read(a)).ticket.depart,A.ticket.depart)
  assert.equal((await read(a)).mode,'ride')
  await b.close();await a.waitForFunction(id=>!latest.peers.some(p=>p.id===id),id)
  const departed=A.ticket.depart
  await a.keyboard.press('e');assert.equal((await read(a)).mode,'walk')
  await a.waitForFunction(d=>!(d in latest.fleet),departed)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
