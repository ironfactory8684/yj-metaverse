const {chromium}=require('playwright')
const BASE=process.env.BASE_URL||'http://127.0.0.1:8092'
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1024,height:640}})
  const errors=[]
  p.on('pageerror',e=>{console.error(e);errors.push(e)})
  for(const [key,name] of [['cloud','하늘구름광장'],['skydeck','씨사이드파크 스카이데크'],['memorial','인천대교 기념관']]){
   await p.goto(BASE+'/?'+key)
   await p.waitForFunction(n=>document.getElementById('place').textContent===n,name,{timeout:12000})
   for(let i=0;i<4;i++){
    if(i)await p.keyboard.press('v')
    await p.waitForFunction(()=>document.querySelector('#pan').hidden===false)
    await p.screenshot({path:'/tmp/walk-'+key+i+'.png'})
   }
   await p.keyboard.press('Escape')
   await p.waitForSelector('body:not(.viewing)')
  }
  await p.keyboard.press('m')
  await p.getByRole('button',{name:'하늘구름광장',exact:true}).click()
  await p.click('#jump')
  await p.waitForFunction(()=>document.querySelector('#place').textContent==='하늘구름광장')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
