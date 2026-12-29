// Runs browser scenarios in parallel. Each worker has its own server, so visitors never mix.
// Usage: node tests/run.mjs [--all] [name ...]
import {spawn} from 'node:child_process'
import {readdirSync} from 'node:fs'
import {createServer} from 'node:net'
import {availableParallelism} from 'node:os'

const core=['steering','walk','coast','memorial','history','mobile','arex','multiplayer','together','car-contact','check']
const files=readdirSync('tests/browser').filter(f=>f.endsWith('.cjs'))
const args=process.argv.slice(2),names=args.filter(a=>!a.startsWith('--'))
const pick=name=>{
 const file=files.find(f=>f===name+'-test.cjs'||f===name+'.cjs'||f===name)
 if(!file)throw Error('Unknown browser test '+name)
 return file
}
const queue=args.includes('--all')?[...files]:(names.length?names:core).map(pick)
const workers=Math.min(queue.length,Number(process.env.TEST_WORKERS)||Math.max(1,Math.min(4,availableParallelism()>>1)))
const failed=[]
const freePort=()=>new Promise((resolve,reject)=>{
 const s=createServer().on('error',reject).listen(0,'127.0.0.1',()=>{const {port}=s.address();s.close(()=>resolve(port))})
})
function run(file,url){
 return new Promise(resolve=>{
  const child=spawn(process.execPath,['tests/browser/'+file],{env:{...process.env,BASE_URL:url}}),start=Date.now()
  let log=''
  for(const stream of [child.stdout,child.stderr])stream.on('data',d=>{log+=d})
  const timer=setTimeout(()=>{log+='\nTimed out after 150 s';child.kill()},150000)
  child.on('close',code=>{
   clearTimeout(timer)
   console.log((code===0?'ok   ':'FAIL ')+file+'  '+((Date.now()-start)/1000).toFixed(1)+' s')
   if(code!==0){failed.push(file);console.log(log.split('\n').slice(-25).join('\n'))}
   resolve()
  })
 })
}
async function worker(){
 const port=await freePort(),url='http://127.0.0.1:'+port
 const server=spawn(process.execPath,['server/server.mjs'],{env:{...process.env,PORT:String(port),HOST:'127.0.0.1'},stdio:'ignore'})
 try{
  for(let i=0;;i++){
   try{if((await fetch(url)).ok)break}catch{}
   if(i>50||server.exitCode!==null)throw Error('Test server did not start')
   await new Promise(r=>setTimeout(r,100))
  }
  while(queue.length)await run(queue.shift(),url)
 }finally{server.kill()}
}
await Promise.all(Array.from({length:workers},worker))
console.log(failed.length?'Failed: '+failed.join(', '):'All browser tests passed')
process.exitCode=failed.length?1:0
