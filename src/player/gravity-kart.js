import * as T from '../../node_modules/three/build/three.module.js'
// Gravity Racers after the official photographs: red GR-E, blue two-seat GR-D, black-nosed GR-X.
const cube=new T.BoxGeometry(),tyre=new T.CylinderGeometry(.25,.25,.2,22).rotateZ(Math.PI/2),hub=new T.CylinderGeometry(.14,.14,.21,14).rotateZ(Math.PI/2)
export function gravityKart(kind,number='912'){
 const g=new T.Group(),duo=kind==='GR-D',materials=new Map()
 const mat=color=>{if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.42}));return materials.get(color)}
 const red=0xe8301f,ink=0x17191d,frame=duo?0xf0592a:red,nose=duo?0x1767cf:kind==='GR-X'?0x25282e:red
 function part(x,y,z,w,h,d,color,geometry=cube,tilt=0){
  const m=new T.Mesh(geometry,mat(color));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.x=tilt;m.castShadow=true;g.add(m);return m
 }
 function tube(points,color,r=.035,closed=false){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed,'catmullrom',.25)
  const m=new T.Mesh(new T.TubeGeometry(curve,points.length*6,r,8,closed),mat(color));m.castShadow=true;g.add(m)
 }
 const back=duo?-1.35:-.72
 part(0,.13,(1+back)/2-.05,.72,.06,1.55-back,ink)
 // Side rails sweep round the open nose; a second loop guards the seat.
 tube([[-.4,.42,back],[-.43,.36,.1],[-.42,.4,.75],[-.3,.3,1.35],[.3,.3,1.35],[.42,.4,.75],[.43,.36,.1],[.4,.42,back]],frame)
 if(duo)for(const s of [-1,1])tube([[s*.42,.38,-.35],[s*.4,.95,-1.1],[s*.36,.98,-1.65]],frame)
 else tube([[-.33,.4,-.62],[-.29,1.02,-.62],[-.16,1.3,-.64],[.16,1.3,-.64],[.29,1.02,-.62],[.33,.4,-.62]],frame,.055)
 // Twin wedge panels leave a dark slot down the middle.
 for(const s of [-1,1]){
  part(s*.12,.62,.9,.15,.06,.92,nose,cube,.62)
  part(s*.19,.52,.92,.025,.2,.8,nose,cube,.62)
  tube([[s*.1,.42,1.2],[s*.1,.25,1.42]],ink,.03)
 }
 part(0,.55,.88,.1,.05,.8,ink,cube,.62)
 part(0,.55,.52,.24,.42,.1,ink,cube,-.3)
 function seat(z,y=0){
  part(0,.27+y,z,.48,.07,.46,ink);part(0,.62+y,z-.3,.46,.7,.07,ink,cube,-.2)
  for(const s of [-1,1])part(s*.25,.42+y,z-.12,.05,.3,.4,ink)
 }
 seat(-.15);if(duo)seat(-1.02,.2)
 // Engine and electronics box, used only for the self-driving return.
 const engine=duo?-1.68:-.98
 part(0,.52,engine,.62,.5,.4,ink);part(0,.79,engine,.5,.05,.32,0x3b4048)
 part(.32,.56,engine,.012,.3,.04,0x35e0c8);part(-.32,.56,engine,.012,.3,.04,0x35e0c8)
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=96
 const c=canvas.getContext('2d');c.fillStyle='#17191d';c.fillRect(0,0,256,96);c.fillStyle='#fff';c.font='900 68px Arial';c.textAlign='center';c.fillText(number,128,72)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const plate=new T.Mesh(new T.PlaneGeometry(.42,.16),new T.MeshStandardMaterial({map}));plate.position.set(0,.6,engine-.206);plate.rotation.y=Math.PI;g.add(plate)
 const rear=duo?-1.42:-.8
 for(const s of [-1,1]){
  for(const z of [rear,.78]){part(s*.6,.25,z,1,1,1,0x101114,tyre);part(s*.605,.25,z,1,1,1,0xaeb4b8,hub)}
  part(s*.55,.36,(rear+.2)/2-.05,.06,.34,.4,0x8f9699,cube,.2)
 }
 part(0,.13,1.52,1.2,.11,.14,ink);for(const s of [-1,1])part(s*.52,.15,1.38,.2,.14,.4,ink)
 part(0,.13,engine-.3,1.1,.12,.1,ink)
 const wheel=new T.Mesh(new T.TorusGeometry(.16,.022,8,24),mat(ink));wheel.position.set(0,.74,.36);wheel.rotation.x=-.45;g.add(wheel)
 g.userData.wheel=wheel
 return g
}
