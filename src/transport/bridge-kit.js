import * as T from '../../node_modules/three/build/three.module.js'
// Collects coloured faces and instanced bars, then emits one mesh per kind.
export function bridgeKit(){
 const anchor=new T.Object3D(),up=new T.Vector3(0,1,0)
 const verts=[],col=[],beams=[],boxes=[],rounds=[]
 function bar(a,b,r,color,list=beams){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A)
  anchor.position.copy(A).lerp(B,.5);anchor.scale.set(r,v.length(),r)
  anchor.quaternion.setFromUnitVectors(up,v.normalize());anchor.updateMatrix()
  list.push([anchor.matrix.clone(),new T.Color(color)])
 }
 // An upright block. Its first dimension follows the road heading.
 function block(p,[l,h,w],angle,color,list=boxes){
  anchor.position.set(...p);anchor.scale.set(l,h,w)
  anchor.rotation.set(0,-angle,0);anchor.updateMatrix()
  list.push([anchor.matrix.clone(),new T.Color(color)])
 }
 function quad(a,b,d,f,t){
  const rgb=new T.Color(t)
  for(const p of [a,b,d,a,d,f]){verts.push(...p);col.push(rgb.r,rgb.g,rgb.b)}
 }
 function finish(group,shadow=false){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals()
  const deck=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));deck.receiveShadow=true;deck.castShadow=shadow;group.add(deck)
  for(const [items,shape] of [[beams,()=>new T.CylinderGeometry(1,1,1,8)],[boxes,()=>new T.BoxGeometry()],[rounds,()=>new T.CylinderGeometry(1,1,1,20)]]){
   if(!items.length)continue
   const mesh=new T.InstancedMesh(shape(),new T.MeshStandardMaterial(),items.length)
   items.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,t)})
   mesh.castShadow=shadow;group.add(mesh)
  }
 }
 return {bar,block,quad,finish,beams,boxes,rounds}
}
// All signs of one structure share a texture. Node tests have no canvas, so they skip signs.
export function signSheet(width=2048,height=1024){
 if(typeof document==='undefined')return {ribbon(){},board(){},flat(){},finish(){}}
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height
 const c=canvas.getContext('2d'),cells=new Map(),xyz=[],uv=[]
 let x=0,y=0,row=0
 function cell(key,w,h,draw){
  if(!cells.has(key)){
   if(x+w>width){x=0;y+=row+4;row=0}
   if(y+h>height)throw Error('Sign sheet is full')
   c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
   c.textAlign='center';c.textBaseline='middle';draw(c,w,h);c.restore()
   cells.set(key,[x/width,1-y/height,(x+w)/width,1-(y+h)/height])
   x+=w+4;row=Math.max(row,h)
  }
  return cells.get(key)
 }
 function face(a,b,d,f,[u,v,s,t]){
  xyz.push(...a,...b,...d,...a,...d,...f);uv.push(u,t,s,t,s,v,u,t,s,v,u,v)
 }
 return {
  // Map one continuous sign across a sequence of bottom/top edge pairs.
  ribbon(edges,key,size,draw){
   const [u,v,s,t]=cell(key,...size,draw)
   const step=(s-u)/(edges.length-1)
   for(let i=1;i<edges.length;i++){
    const [a,f]=edges[i-1],[b,d]=edges[i]
    face(a,b,d,f,[u+(i-1)*step,v,u+i*step,t])
   }
  },
  // A board read by someone travelling along `angle`. p is its centre.
  board([px,py,pz],angle,w,h,key,size,draw){
   const X=-Math.sin(angle)*w/2,Z=Math.cos(angle)*w/2
   face([px-X,py-h/2,pz-Z],[px+X,py-h/2,pz+Z],[px+X,py+h/2,pz+Z],[px-X,py+h/2,pz-Z],cell(key,...size,draw))
  },
  // Road lettering, bottom edge nearest to the approaching driver.
  flat([px,py,pz],angle,w,l,key,size,draw,grade=0){
   const X=-Math.sin(angle)*w/2,Z=Math.cos(angle)*w/2,U=Math.cos(angle)*l/2,V=Math.sin(angle)*l/2
   const rise=grade*l/2
   face([px-X-U,py-rise,pz-Z-V],[px+X-U,py-rise,pz+Z-V],[px+X+U,py+rise,pz+Z+V],[px-X+U,py+rise,pz-Z+V],cell(key,...size,draw))
  },
  finish(group){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
   group.add(new T.Mesh(geo,new T.MeshBasicMaterial({map,alphaTest:.45})))
  }
 }
}
export const limitSign=n=>(c,w)=>{
 const r=w/2
 c.fillStyle='#c5202b';c.beginPath();c.arc(r,r,r-1,0,7);c.fill()
 c.fillStyle='#fff';c.beginPath();c.arc(r,r,r*.77,0,7);c.fill()
 c.fillStyle='#15181c';c.font='bold '+r*(n>99?.75:.95)+'px sans-serif';c.fillText(n,r,r*1.05)
}
export function laneSignal(open){
 return (c,w,h)=>{
  c.fillStyle='#0b0e10';c.fillRect(0,0,w,h)
  c.strokeStyle=open?'#2cf07c':'#ff3b34';c.lineWidth=w*.13;c.beginPath()
  if(open){c.moveTo(w/2,h*.16);c.lineTo(w/2,h*.8);c.moveTo(w*.24,h*.54);c.lineTo(w/2,h*.82);c.lineTo(w*.76,h*.54)}
  else{c.moveTo(w*.22,h*.22);c.lineTo(w*.78,h*.78);c.moveTo(w*.78,h*.22);c.lineTo(w*.22,h*.78)}
  c.stroke()
 }
}
export const led=(lines,size)=>(c,w,h)=>{
 c.fillStyle='#0d1012';c.fillRect(0,0,w,h)
 c.font='bold '+size+'px sans-serif'
 lines.forEach(([text,color],i)=>{c.fillStyle=color;c.fillText(text,w/2,h*(i+.5)/lines.length+(lines.length>1?(i?-h*.04:h*.04):0),w*.94)})
}
