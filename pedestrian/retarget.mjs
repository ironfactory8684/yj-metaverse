// Build from unmodified Three.js r170 example GLBs in /tmp.
import * as T from 'three'
import fs from 'node:fs'
function load(name){
 const b=fs.readFileSync('/tmp/'+name+'.glb'),end=20+b.readUInt32LE(12)
 const j=JSON.parse(b.subarray(20,end)),bin=b.subarray(end+8)
 const read=i=>{
  const a=j.accessors[i],v=j.bufferViews[a.bufferView]
  return new Float32Array(bin.buffer,bin.byteOffset+v.byteOffset+(a.byteOffset||0),a.count*({VEC3:3,VEC4:4,SCALAR:1}[a.type]))
 }
 const bones=j.nodes.map(n=>{
  const o=new T.Object3D();o.name=n.name
  if(n.rotation)o.quaternion.fromArray(n.rotation)
  if(n.translation)o.position.fromArray(n.translation)
  if(n.scale)o.scale.fromArray(n.scale)
  return o
 })
 j.nodes.forEach((n,i)=>n.children?.forEach(k=>bones[i].add(bones[k])))
 const root=bones.at(-1)
 root.updateMatrixWorld()
 for(const b of bones){
  b.bind=b.getWorldQuaternion(new T.Quaternion())
  b.origin=b.getWorldPosition(new T.Vector3())
 }
 return {j,bin,read,bones,root}
}
const source=load('Xbot'),target=load('Michelle'),{j}=target
j.accessors.length=7
j.bufferViews.length=j.accessors[6].bufferView+1
let bin=target.bin.subarray(0,j.bufferViews.at(-1).byteOffset+j.bufferViews.at(-1).byteLength)
function append(data,type){
 const bytes=Buffer.from(new Float32Array(data).buffer)
 const a={bufferView:j.bufferViews.length,componentType:5126,type,count:data.length/({SCALAR:1,VEC3:3,VEC4:4}[type])}
 if(type==='SCALAR'){a.min=[0];a.max=[data.at(-1)]}
 j.bufferViews.push({buffer:0,byteOffset:bin.length,byteLength:bytes.length})
 bin=Buffer.concat([bin,bytes])
 return j.accessors.push(a)-1
}
const hip=source.bones.find(b=>b.name.endsWith('Hips')),dest=target.bones.find(b=>b.name.endsWith('Hips'))
j.animations=[]
for(const clip of source.j.animations.filter(c=>['idle','run','walk'].includes(c.name))){
 const channels=clip.channels.map(({sampler,target})=>{
  const {input,output}=clip.samplers[sampler],t=source.read(input),v=source.read(output)
  const track=target.path==='rotation'?new T.QuaternionKeyframeTrack('q',t,v):new T.VectorKeyframeTrack('v',t,v)
  return {node:source.bones[target.node],path:target.path,sample:track.createInterpolant()}
 })
 const times=source.read(clip.samplers[0].input)
 const tracks=new Map(),positions=[]
 for(const time of times){
  for(const {node,path,sample} of channels)node[path==='rotation'?'quaternion':path==='translation'?'position':'scale'].fromArray(sample.evaluate(time))
  source.root.updateMatrixWorld()
  target.root.traverse(b=>{
   const a=source.bones.find(n=>n.name===b.name)
   if(!a||!b.parent)return
   const delta=a.getWorldQuaternion(new T.Quaternion()).multiply(a.bind.clone().invert())
   b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert()).multiply(delta).multiply(b.bind).normalize()
   if(!tracks.has(b))tracks.set(b,[])
   const values=tracks.get(b)
   if(values.length&&b.quaternion.dot(new T.Quaternion().fromArray(values,values.length-4))<0)values.push(...b.quaternion.toArray().map(v=>-v))
   else values.push(...b.quaternion.toArray())
  })
  const p=hip.getWorldPosition(new T.Vector3()).sub(hip.origin)
  p.z=0
  positions.push(...dest.parent.worldToLocal(p.add(dest.origin)).toArray())
 }
 const anim={name:clip.name,samplers:[],channels:[]},input=append(times,'SCALAR')
 function add(b,path,values){
  anim.channels.push({sampler:anim.samplers.length,target:{node:target.bones.indexOf(b),path}})
  anim.samplers.push({input,output:append(values,path==='rotation'?'VEC4':'VEC3')})
 }
 add(dest,'translation',positions)
 for(const [b,values] of tracks)add(b,'rotation',values)
 j.animations.push(anim)
 console.log(clip.name,times.length,positions.slice(0,3))
}
j.buffers[0].byteLength=bin.length
let json=Buffer.from(JSON.stringify(j))
json=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)])
const head=Buffer.alloc(20),tail=Buffer.alloc(8)
head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(28+json.length+bin.length,8);head.writeUInt32LE(json.length,12);head.write('JSON',16)
tail.writeUInt32LE(bin.length);tail.write('BIN',4)
fs.writeFileSync('pedestrian/actor.glb',Buffer.concat([head,json,tail,bin]))
