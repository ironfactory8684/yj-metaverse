import * as T from 'three'
const sphere=new T.SphereGeometry(1,20,14),up=new T.Vector3(0,1,0)
const palette=[0xf3e2cb,0x24364a,0x985436,0x576253,0x632738,0x9aa5ac]
const fabric=palette.map(color=>new T.MeshStandardMaterial({color,roughness:.88}))
const knit=[0xa32e39,0xdbc49b,0x262830,0x4b6271,0xf3e5c7,0x335d4a].map(color=>new T.MeshStandardMaterial({color,roughness:1}))
// Quilted shells follow the animated skeleton in avatar-local metres.
export function winterWear(root,bones,id){
 const coat=fabric[id],wool=knit[id]
 const piece=(material,x,y,z)=>{
  const mesh=new T.Mesh(sphere,material)
  mesh.scale.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh)
  return mesh
 }
 const rings=Array.from({length:6},(_,i)=>piece(coat,.218-Math.sin(i*.64)*.018,.112,.17))
 const collar=piece(wool,.177,.087,.156),hood=piece(coat,.206,.157,.103)
 const cap=piece(wool,.12,.105,.128),rim=piece(wool,.127,.047,.134)
 const puff=piece(wool,.04,.042,.04)
 const arms=['Left','Right'].map(side=>({side,mitt:piece(knit[2],.047,.074,.049),
  sleeves:Array.from({length:6},()=>piece(coat,.079,.094,.08))}))
 const point=name=>root.worldToLocal(bones[name].getWorldPosition(new T.Vector3()))
 return (eating)=>{
  const hips=point('Hips'),neck=point('Neck'),head=point('Head')
  rings.forEach((ring,i)=>{ring.position.lerpVectors(hips,neck,i*.18);ring.position.y-=.044})
  collar.position.copy(neck);collar.position.y-=eating?.046:0
  hood.position.copy(neck).add(new T.Vector3(0,-.081,-.114))
  cap.position.copy(head).add(new T.Vector3(0,.159,-.018))
  rim.position.copy(cap.position);rim.position.y-=.03
  puff.position.copy(cap.position);puff.position.y+=.108;puff.visible=id%2===0
  for(const {side,mitt,sleeves} of arms){
   const a=point(side+'Arm'),e=point(side+'ForeArm'),w=point(side+'Hand')
   const dir=w.clone().sub(e).normalize()
   mitt.visible=!eating
   mitt.position.copy(w).addScaledVector(dir,.042)
   mitt.quaternion.setFromUnitVectors(up,dir)
   sleeves.forEach((mesh,j)=>{
    const start=j<3?a:e,end=j<3?e:w
    if(eating&&j>=3){
     const r=.076-.012*(j-3)
     mesh.scale.set(r,.071,r)
    }
    mesh.position.lerpVectors(start,end,(j%3+.4)/3)
    mesh.quaternion.setFromUnitVectors(up,end.clone().sub(start).normalize())
   })
  }
 }
}
