import {avatar} from '../player/avatar.js'
import {floorAt} from '../player/walking.js'
import {Vector3,Group,Mesh,BoxGeometry,CylinderGeometry,MeshStandardMaterial} from 'three'

// Local groups look out to sea, stroll in pairs or wait near an entrance.
const sites=[
 [-10817,5482,2.98,10],[-7293,6480,2.83,9],[-11530,3925,2.34,11],
 [-11542,3925,2.88,8],[-11247,4686,.07,10],[-7276,6526,-.24,10],
 [-6636,7525,1.135,14],[-6606,7588,.39,3.4],[-7278,6527,2.83,9],
 [1395,-380,1.17,3.6]
]
export function winterVisitors(scene){
 const actors=Array.from({length:5},(_,i)=>{
  const actor=avatar(scene,i+1)
  if(actor.root){actor.root.visible=false;actor.root.scale.setScalar([1.05,.96,1.09,.93,1][i])}
  return actor
 })
 let crowd
 return (pos,time,dt)=>{
  const nearby=Math.hypot(pos.x+6606,pos.z-7588)<105
  if(nearby)crowd??=photographers(scene)
  crowd?.(nearby,time,dt)
  let closest=26,site
  for(const s of sites){
   const d=Math.hypot(pos.x-s[0],pos.z-s[1])
   if(d<closest){site=s;closest=d}
  }
  const location=sites.indexOf(site)
  actors.forEach((actor,i)=>{
   if(!site){actor(pos,0,0,'walk',dt,false);return}
   const [x,z,a,d]=site,small=d<5
   if(i>=[4,3,5,3,4,2,5,0,0,2][location]){actor(pos,0,0,'walk',dt,false);return}
   const stroll=i>=2&&d>6
   const phase=time*.34+(i===4?1.85:0)
   const side=location%2===0?1:-1
   const across=side*(small?[-1.86,-1.08]:[-3.25,-2.45,2.35,3.2,4.5])[i]+(stroll?.42*Math.sin(phase):0)
   const along=d+(small?-.6:location===3?-2.8:i<2?-1.7:0)+(stroll?1.8*Math.sin(phase)+(i===4?1:0):.24*i)
   const X=x+along*Math.cos(a)-across*Math.sin(a),Z=z+along*Math.sin(a)+across*Math.cos(a)
   const heading=a+(stroll?.23+Math.PI*(.5-.5*Math.tanh(9*Math.cos(phase))):i===0?.47:-.22)
   actor(new Vector3(X,floorAt(X,Z),Z),heading,stroll?.64*Math.abs(Math.cos(phase)):0,'walk',dt,true,
    {gesture:i===0&&Math.cos(time*.8+location*2)>.87?'wave':'',phase:time})
  })
 }
}
// Space groups along the seaward railing, leaving the pier centre clear.
function photographers(scene){
 const group=new Group()
 scene.add(group)
 const metal=new MeshStandardMaterial({color:0x242732,roughness:.46})
 const up=new Vector3(0,1,0)
 function tripod(x,z,h){
  const mount=new Group()
  group.add(mount);mount.position.set(x,0,z);mount.rotation.y=Math.PI/2-.41
  const box=new Mesh(new BoxGeometry(.21,.13,.12),metal)
  box.position.y=h;mount.add(box)
  const lens=new Mesh(new CylinderGeometry(.066,.078,.23,16),metal)
  lens.rotation.x=Math.PI/2;lens.position.set(0,h,.145);mount.add(lens)
  for(let j=0;j<3;j++){
   const dir=new Vector3(.35*Math.cos(j*2.094),h-.04,.35*Math.sin(j*2.094))
   const leg=new Mesh(new CylinderGeometry(.018,.011,dir.length(),8),metal)
   leg.position.set(-dir.x/2,dir.y/2,-dir.z/2)
   leg.quaternion.setFromUnitVectors(up,dir.normalize());mount.add(leg)
  }
 }
 const people=[-14,-11.9,-11,-8.2,-6.1,-5.2,-3.4,-2.25,-1.37,1.52,2.58,4.4,5.34,7.8,9,11.5].map((d,i)=>{
  const camera=[0,3,6,8,10,13].includes(i)
  const side=camera?3.92:3.16+.98*Math.cos(i*2.6)
  const x=-6606+.426*d+.905*side,z=7588+.905*d-.426*side
  const height=[1.05,.94,1,.89,1.07][i%5]
  const actor=avatar(group,[2,3,1,4,5,0,3][i%7])
  actor.root.scale.setScalar(height)
  const p=new Vector3(x,floorAt(x,z),z)
  const handle=p.clone().add(new Vector3(.41,1.32*height,.18))
  if(camera)tripod(handle.x,handle.z,handle.y)
  return {actor,p,camera,handle}
 })
 return (visible,time,dt)=>{
  group.visible=visible
  if(!visible)return
  people.forEach(({actor,p,camera,handle},i)=>{
   const turn=Math.sin(time*.68+i*5)
   actor(p,.41+(camera?.034:.23)*turn,0,'walk',dt,true,camera?
    {arm:'Right',grip:.92,handle,bend:.09+.05*turn}:
    {gesture:i===9&&turn>.81?'wave':'',phase:time})
  })
 }
}
