import {mkdirSync,readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {dirname} from 'node:path'
// Rebuild the optional animated character from pinned upstream examples.
if(!existsSync('pedestrian/actor.glb')){
 const {sources}=JSON.parse(readFileSync('pedestrian/manifest.json')).provenance
 try{
  for(const [name,hash] of Object.entries(sources)){
   const url='https://raw.githubusercontent.com/mrdoob/three.js/r170/examples/models/gltf/'+name+'.glb'
   const bytes=Buffer.from(await (await fetch(url,{signal:AbortSignal.timeout(15000)})).arrayBuffer())
   if(createHash('sha256').update(bytes).digest('hex')!==hash)throw Error('Unexpected asset '+name)
   writeFileSync('/tmp/'+name+'.glb',bytes)
  }
  await import('../pedestrian/retarget.mjs')
 }catch(e){console.warn('Using built-in pedestrian',e.message)}
}
const files=['index.html','loop.html','bus.html','pedestrian/fallback.js']
for(const [folder,ext] of [['src','.js'],['assets/data','.json'],['assets/textures','.png'],['assets/textures','.jpg']]){
 for(const file of readdirSync(folder,{recursive:true})){
  if(file.endsWith(ext))files.push(folder+'/'+file)
 }
}
if(existsSync('pedestrian/actor.glb'))files.push('pedestrian/actor.glb')
for(const path of ['build/three.module.js','examples/jsm/loaders/GLTFLoader.js','examples/jsm/utils/SkeletonUtils.js','examples/jsm/utils/BufferGeometryUtils.js','LICENSE'])files.push('node_modules/three/'+path)
for(const file of files){
 const dest='dist/'+file.replace('node_modules/','vendor/')
 mkdirSync(dirname(dest),{recursive:true})
 let data=readFileSync(file)
 if(/\.(js|html)$/.test(file))data=data.toString().replaceAll('node_modules/three/','vendor/three/')
 writeFileSync(dest,data)
}
