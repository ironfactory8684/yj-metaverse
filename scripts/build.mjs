import {build} from 'esbuild'
import {mkdirSync,rmSync,readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs'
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
rmSync('dist',{recursive:true,force:true})
function copy(file,data=readFileSync(file),dest='dist/'+file){
 mkdirSync(dirname(dest),{recursive:true})
 writeFileSync(dest,data)
}
for(const folder of ['assets/data','assets/textures','assets/models'])for(const file of readdirSync(folder,{recursive:true})){
 if(/\.(json|jpg|webp|glb)$/.test(file))copy(folder+'/'+file)
}
copy('pedestrian/fallback.js')
if(existsSync('pedestrian/actor.glb'))copy('pedestrian/actor.glb')
copy('node_modules/three/LICENSE',undefined,'dist/vendor/three/LICENSE')

// Content hashes let browsers keep unchanged files forever.
const entries=['src/game.js','src/journal.js','src/loop.js','src/bus-reel.js']
const {metafile}=await build({entryPoints:entries,bundle:true,splitting:true,minify:true,format:'esm',target:'es2022',outdir:'dist/app',
 entryNames:'[name]-[hash]',chunkNames:'part-[hash]',metafile:true,legalComments:'none',logLevel:'warning'})
const outputs=Object.entries(metafile.outputs),built=new Map(outputs.filter(([,o])=>o.entryPoint).map(([file,o])=>[o.entryPoint,file]))
// Everything the first scene imports, so the browser can request it in one step.
function needed(file,seen=new Set()){
 if(seen.has(file))return seen
 seen.add(file)
 for(const i of metafile.outputs[file].imports)if(i.kind==='import-statement')needed(i.path,seen)
 return seen
}
const url=file=>'./'+file.slice('dist/'.length)
for(const page of ['index.html','loop.html','bus.html']){
 let html=readFileSync(page,'utf8').replace(/<script type="importmap">[^]*?<\/script>\n?/,'')
 for(const entry of entries)html=html.replaceAll('./'+entry,url(built.get(entry))).replaceAll('"'+entry+'"','"'+url(built.get(entry))+'"')
 if(/src\/[a-z-]+\.js/.test(html))throw Error('Unbundled script in '+page)
 // Web Analytics. Only Vercel serves this path, so other builds leave it out.
 if(process.env.VERCEL)html=html.replace('</title>','</title><script defer src="/_vercel/insights/script.js"></script>')
 if(page==='index.html'){
  const hints=[...needed(built.get('src/game.js'))].map(file=>`<link rel="modulepreload" href="${url(file)}">`)
  hints.push(...['assets/data/island.json','assets/data/south.json','assets/data/unseo.json','pedestrian/actor.glb','assets/models/people.glb'].filter(f=>existsSync(f)).map(f=>`<link rel="preload" as="fetch" crossorigin href="${f}">`))
  html=html.replace('<style>',hints.join('')+'\n<style>')
 }
 copy(page,html)
}
