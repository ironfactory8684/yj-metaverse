import * as T from 'three'

// Static scenery grouped by geometry, with one draw per material and shape.
export function fittings(parent){
 const cube=new T.BoxGeometry(),round=new T.SphereGeometry(.5,12,8)
 const shapes=new Map(),tmp=new T.Object3D()
 function add(x,y,z,w,h,d,c,ry=0,rz=0,g=cube){
  tmp.position.set(x,y,z);tmp.rotation.set(0,ry,rz);tmp.scale.set(w,h,d);tmp.updateMatrix()
  if(!shapes.has(g))shapes.set(g,[])
  shapes.get(g).push([tmp.matrix.clone(),new T.Color(c)])
 }
 function finish(){
  const material=new T.MeshStandardMaterial({roughness:.66})
  for(const [g,items] of shapes){
   const mesh=new T.InstancedMesh(g,material,items.length)
   items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
   mesh.castShadow=mesh.receiveShadow=true
   parent.add(mesh)
  }
  shapes.clear()
 }
 return {add,round,finish}
}

export function board(parent,text,x,y,z,w,h,turn=0,bg='#084054',ink='#fff5de'){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=160
 const ctx=canvas.getContext('2d')
 ctx.fillStyle=bg;ctx.fillRect(0,0,768,160)
 ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.strokeRect(9,9,750,142)
 ctx.fillStyle=ink;ctx.textAlign='center';ctx.font='900 98px sans-serif'
 ctx.fillText(text,384,114,720)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 panel.position.set(x,y,z);panel.rotation.y=turn;parent.add(panel)
 return panel
}
