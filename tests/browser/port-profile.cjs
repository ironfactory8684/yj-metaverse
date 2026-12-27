const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const fs=require('node:fs')
const dir=process.argv[2]||'artifacts/port'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  for(const [name,width,height] of [['desktop',1280,720],['portrait',390,844]]){
   const page=await browser.newPage({viewport:{width,height}})
   const errors=[]
   page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
   page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,300));errors.push(m.text())}})
   await page.goto(BASE+'/?port')
   await page.waitForSelector('#pan:visible')
   const sample=()=>page.evaluate(async()=>{
    const ready=performance.now(),times=[]
    for(let i=0;i<46;i++)times.push(await new Promise(requestAnimationFrame))
    const frames=times.slice(11).map((v,i)=>v-times[i+10]).sort((a,b)=>a-b)
    return {ready, fps:35000/(times[45]-times[10]),p95:frames[33]}
   })
   const stats=await sample()
   console.log(name,stats)
   fs.writeFileSync(dir+'/'+name+'.json',JSON.stringify(stats))
   for(let i=0;i<=7;i++){
    if(i)await page.click('#pan')
    if(i===5){
     const ferry=await sample()
     console.log(name,'ferry',ferry)
     fs.writeFileSync(dir+'/'+name+'-ferry.json',JSON.stringify(ferry))
    }
    if(i>=5||!i||name==='desktop')await page.screenshot({path:dir+'/'+name+i+'.jpg'})
   }
   await page.close()
   if(errors.length)throw Error(errors.join('\n'))
  }
 }finally{await browser.close()}
})()
