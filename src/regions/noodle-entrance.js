import * as T from 'three'

// The shop front is 7.2 m from the centre of the Masian restaurant.
export function noodleEntrance(scene){
 const front=new T.Group()
 front.position.set(-7291.86,0,6531.7)
 front.rotation.y=Math.PI/2+.3116
 scene.add(front)
 const cube=new T.BoxGeometry()
 function box(parent,x,y,z,w,h,d,color,lit=false){
  const material=lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color})
  const o=new T.Mesh(cube,material)
  o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o)
  return o
 }
 const doors=[]
 box(front,0,1.15,0,2.42,2.3,.07,0x502a1b)
 box(front,0,1.26,.05,2.2,2,.06,0xffbd6a,true)
 for(const side of [-1,1]){
  const door=new T.Group()
  door.position.z=1.17
  front.add(door);doors.push(door)
  box(door,0,1.13,.14,1.19,2.26,.08,0x273337)
  box(door,0,1.25,.19,1.06,1.89,.025,0x556d71)
  box(door,0,1.29,.21,1.05,.11,.02,0xf6d087)
  box(door,-side*.43,.98,.25,.038,.52,.068,0xd5ad66)
  box(front,side*1.34,1.15,.68,.18,2.3,1.46,0x632e1f)
  box(front,side*1.5,1.74,1.36,.2,.44,.21,0xffc16b,true)
 }
 box(front,0,.03,.89,3,.06,1.77,0x514d48)
 box(front,0,2.29,.68,3,.11,1.55,0x4e362e)
 for(const x of [-.94,.94])box(front,x,1.1,.09,.09,2.18,.09,0x452b20)
 for(const y of [.4,.82])box(front,0,y,.095,2.12,.06,.1,0x754332)
 const lot=new T.Group()
 lot.position.set(-7281,0,6537);lot.rotation.y=Math.atan2(-1,.5)
 scene.add(lot)
 box(lot,0,-.026,0,9,.08,6.2,0x626568)
 for(const x of [-4.5,-1.5,1.5,4.5])box(lot,x,.025,0,.1,.02,6,0xfff8df)
 for(const x of [-3,0,3]){
  box(lot,x,.09,2.43,1.78,.15,.16,0x252936)
  for(const side of [-1,1])box(lot,x+.55*side,.1,2.43,.31,.16,.17,0xf9bb41)
 }
 return pos=>{
  const d=Math.hypot(pos.x-front.position.x,pos.z-front.position.z)
  lot.visible=front.visible=d<280
  const slide=1-T.MathUtils.smoothstep(d,2.45,4.65)
  doors.forEach((door,i)=>door.position.x=(i?1:-1)*(.6+slide*1.16))
 }
}
