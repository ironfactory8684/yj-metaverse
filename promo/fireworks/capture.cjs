// node capture.cjs <scene> <out> [seconds,seconds,...]   (small stills when times are given)
// Loads the game as it is, sets night over the plaza and hands the picture to show.js.
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path')
const root=path.resolve(__dirname,'../..'),fps=30,shots=require('./shots.cjs')
const [scene,out,times]=process.argv.slice(2),shot=shots[scene]
if(!shot)throw Error('scene: '+Object.keys(shots))
function take({shot,t,dt,init}){
 if(init){
  jump(places.find(p=>p.label==='하늘구름광장'));advanceSun.night();climate.select('night','clear')
  renderer.setPixelRatio(1);renderer.shadowMap.enabled=false;buses.update=()=>{}
  for(let i=0;i<4;i++)tick(.05)
  const [x,,z]=shot.keys[0].slice(1)
  terrain(x,z,clock);if(coast.visible)coast.update(x,z,clock,clock)
  window.play=window.show({scene,renderer,cam,shot,traffic,floor:shot.jam?(x,z)=>terrainHeight(x,z)+.02:floorAt})
 }
 parkedCar.visible=false;tick(dt);for(const v of traffic)v.o.visible=false
 player.visible=animatePerson.root.visible=false
 const K=shot.keys,n=Math.max(1,K.findIndex((k,i)=>i&&(k[0]>=t||i===K.length-1))),[A,B]=[K[n-1],K[n]]
 let k=Math.min(1,Math.max(0,(t-A[0])/(B[0]-A[0])));k=k*k*(3-2*k)
 const [x,y,z,yaw,slope]=A.slice(1).map((a,i)=>a+(B[i+1]-a)*k)
 terrain(x,z,clock);if(coast.visible)coast.update(x,z,clock,clock)
 cam.fov=shot.fov??62;cam.near=.3;cam.position.set(x,y,z);cam.lookAt(x+cos(yaw),y+slope,z+sin(yaw));cam.updateProjectionMatrix()
 cam.updateMatrix();cam.matrixWorldNeedsUpdate=true;cam.updateMatrixWorld()
 climate.render(cam,clock);sky.position.copy(cam.position);scene.fog.density=shot.fog??.0006
 window.play(t,shot.show+t*(shot.rate??1))
 return renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]
}
;(async()=>{
 const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp'}
 const server=http.createServer((q,r)=>{
  const f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname))
  if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404);return r.end()}
  r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 fs.mkdirSync(`${out}/${scene}`,{recursive:true})
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:times?{width:540,height:960}:{width:1080,height:1920}})
  p.on('pageerror',e=>console.error('page',e.message));p.on('console',m=>{if(m.type()==='error'&&!/WebSocket|404/.test(m.text()))console.log(m.text().slice(0,1200))})
  await p.route('**/src/game.js*',async r=>{
   const res=await r.fetch(),s=await res.text()
   if(!s.includes('}else frame(last)'))throw Error('game.js entry point moved')
   await r.fulfill({response:res,body:s.replace('}else frame(last)','}else window.take='+take)})
  })
  await p.goto(`http://127.0.0.1:${server.address().port}/index.html`)
  await p.waitForFunction(()=>window.take,null,{timeout:90000})
  await p.evaluate(async()=>{const m=await import('/promo/fireworks/show.js');window.show=m.show;window.list=m.programme()})
  fs.writeFileSync(out+'/programme.json',JSON.stringify(await p.evaluate(()=>list)))
  const one=a=>p.evaluate(a=>take(a),{shot,dt:1/fps,...a})
  await one({t:0,init:true});await p.waitForTimeout(2500) // textures
  const list=times?times.split(',').map(Number):Array.from({length:Math.round(shot.length*fps)},(_,i)=>i/fps),began=Date.now()
  for(const [i,t] of list.entries())fs.writeFileSync(`${out}/${scene}/${times?'t'+t:i}.jpg`,Buffer.from(await one({t}),'base64'))
  console.log(scene,list.length,Date.now()-began+'ms')
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
