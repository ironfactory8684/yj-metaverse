const {chromium}=require('playwright'),fs=require('node:fs')
async function run(){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage()
  p.on('pageerror',console.error)
  await p.goto('http://127.0.0.1:8732/bus.html?capture')
  await p.waitForFunction(()=>window.take!==undefined)
  const save=async(file,t,cover=false)=>fs.writeFileSync(file,Buffer.from(await p.evaluate(args=>take(...args),[t,cover]),'base64'))
  await save(__dirname+'/cover.jpg',8.9,true)
  if(process.argv.includes('--test')){
   for(const i of [1,4,6,8,10,13])await save('/tmp/bus'+i+'.jpg',i)
  }else{
   fs.mkdirSync('/tmp/yjbus',{recursive:true})
   for(let i=0;i<360;i++)await save('/tmp/yjbus/'+i+'.jpg',i/24)
  }
 }finally{await browser.close()}
}
run()
