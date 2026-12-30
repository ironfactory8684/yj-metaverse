import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

test('facade kit holds every module and material the loader asks for',()=>{
 const file=readFileSync('assets/models/facade-kit.glb')
 const model=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)))
 const nodes=new Set(model.nodes.map(n=>n.name)),materials=new Set(model.materials.map(m=>m.name))
 const source=['facade-kit','harbor','sky-hotel'].map(f=>readFileSync(`src/regions/${f}.js`,'utf8')).join('\n')
 const used=[...source.matchAll(/place\('(\w+)'/g)].map(m=>m[1])
 assert.ok(used.length>4)
 for(const name of [...used,'curtain','slim','punched','shopfront'])assert.ok(nodes.has(name),name)
 for(const name of ['glass','wall','frame'])assert.ok(materials.has(name),name)
})
