const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1200,height:690}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e);console.error(e)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,500))}})
 for(const site of ["t1","t2","paradise","inspire"]){
 await p.goto(BASE+'/?'+site)
 await p.waitForSelector('#pan:visible',{timeout:12000})
 for(let i=0;i<3;i++){
  if(i)await p.click('#pan')
  await p.waitForTimeout(320)
  await p.screenshot({path:'/tmp/'+site+'-'+i+'.png'})
 }
 await p.keyboard.press('Escape');await p.waitForSelector('body:not(.viewing)')
 }
 if(errors.length)throw errors[0]
 }finally{await b.close()}
})()
