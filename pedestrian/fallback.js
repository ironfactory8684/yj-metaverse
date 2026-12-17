import * as T from '../node_modules/three/build/three.module.js'

// Local forward is +Z. Keep hip, knee, shoulder and elbow pivots independent.
export function avatar(scene){
 const root=new T.Group(),hips=new T.Group(),body=new T.Group(),limbs=[]
 scene.add(root);root.add(hips);hips.add(body)
 const cloth=0x205277,skin=0xc48969,pants=0x253043,hair=0x211d21,shoe=0xf3eee2
 function joint(parent,x,y,z){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
 }
 function form(parent,c,x,y,z,w,h,d,geo=new T.SphereGeometry(1,16,12)){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c}))
  m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;parent.add(m);return m
 }
 function segment(p,c,h,r){form(p,c,0,-h/2,0,1,1,1,new T.CapsuleGeometry(r,h-r,5,12))}
 form(hips,pants,0,0,0,.184,.135,.127)
 form(body,cloth,0,.29,0,.228,.352,.151)
 form(body,cloth,0,.48,0,.26,.128,.146)
 form(body,0x193c53,0,.055,0,.196,.09,.14)
 form(body,skin,0,.61,0,.079,.115,.077)
 form(body,skin,0,.755,.021,.118,.16,.128)
 form(body,hair,0,.82,-.012,.127,.129,.14)
 form(body,hair,0,.75,-.052,.116,.11,.093)
 form(body,0x142c40,0,.86,0,.14,.098,.154)
 form(body,0x13273a,0,.858,.13,.14,.017,.114)
 form(body,0xe9ad51,0,.861,-.15,.044,.017,.009)
 form(body,0xbb6433,0,.3,-.143,.165,.214,.082)
 form(body,0x8d4529,0,.225,-.202,.132,.1,.043)
 form(body,0xfad096,0,.338,-.226,.049,.022,.008)
 for(const side of [-1,1]){
  const thigh=joint(hips,side*.098,-.018,0),knee=joint(thigh,0,-.403,0)
  segment(thigh,pants,.403,.091);segment(knee,0x303e56,.39,.071)
  form(knee,shoe,0,-.405,.056,.085,.067,.148)
  form(knee,0x18212c,0,-.444,.058,.087,.032,.15)
  const arm=joint(body,side*.224,.486,0),elbow=joint(arm,0,-.299,0)
  segment(arm,cloth,.299,.076);segment(elbow,cloth,.236,.061)
  form(elbow,skin,0,-.275,0,.054,.079,.059)
  arm.rotation.z=side*.11
  limbs.push({side,thigh,knee,arm,elbow})
 }
 let phase=0,weight=0
 return (p,yaw,speed,mode,dt,visible,pose={})=>{
  root.visible=visible
  if(!visible)return
  const ride=mode==='ride'
  root.position.copy(p);root.position.y+=pose.air||0;root.rotation.y=Math.PI/2-yaw
  if(ride)root.translateZ(.66).translateX(.38)
  weight+=(Math.min(1,speed/2.4)-weight)*(1-Math.exp(-14*dt))
  phase+=dt*speed*(ride?1.4:speed>4?2.2:3.75)
  hips.position.y=ride?1.15:.897+.031*weight*Math.cos(phase*2)
  body.rotation.x=ride?.23:.032+speed*.022
  body.rotation.y=.115*weight*Math.sin(phase)
  for(const {side,thigh,knee,arm,elbow} of limbs){
   const a=phase+(side<0?Math.PI:0),s=Math.sin(a)*weight
   thigh.rotation.x=ride?-1.25+.35*s:-s*(.49+speed*.045)-.08*weight
   knee.rotation.x=ride?1.2+.37*weight*Math.cos(a):.06+Math.max(0,Math.cos(a))*weight*(.78+.085*speed)
   arm.rotation.x=ride?-.87:s*.56
   elbow.rotation.x=ride?-.48:-.21-weight*.38
   if(pose.gesture==="sit"){hips.position.y=.14;thigh.rotation.x=-2.05;knee.rotation.x=1.05}
   else if(pose.resting){hips.position.y=.48;thigh.rotation.x=-1.55;knee.rotation.x=1.55}
   arm.rotation.z=pose.air?side*1.1:0
   if(pose.gesture==='dance'||pose.gesture==='wave'&&side<0)
    arm.rotation.z=side*2.4+.55*Math.sin(pose.phase*10)
  }
 }
}
