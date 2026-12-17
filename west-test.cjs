const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:1080,height:640}})
  const errors=[]
  p.on('console',m=>{if(m.type()==='error')errors.push(Error(m.text()))})
  p.on('pageerror',e=>{console.error(e);errors.push(e)})
  for(const name of ['wangsan-beach','masian','wangsan','eulwang']){
   await p.goto('http://127.0.0.1:8092/?'+name)
   await p.waitForSelector('#pan:visible',{timeout:15000})
   for(let i=0;i<(name==='wangsan'?5:4);i++){
    if(i){
     await p.click('#pan')
     await p.waitForSelector('body.viewing')
    }
    await p.waitForTimeout(400)
    await p.screenshot({path:'/tmp/'+name+i+'.png'})
   }
   await p.keyboard.press('Escape')
   await p.waitForSelector('body:not(.viewing)')
   await p.keyboard.down('w');await p.waitForTimeout(700);await p.keyboard.up('w')
   if(errors.length)throw errors[0]
  }
 }finally{await browser.close()}
})()
