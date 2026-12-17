import * as T from '../../node_modules/three/build/three.module.js'
import {pitches,ballAt,pitchPoint,fieldAt,local,point} from './football.js'
import {camp} from './coast-sites.js'
const {PI,sin,cos,abs,hypot}=Math
export function balls(scene){
 const skin=new T.MeshStandardMaterial({color:0xfffdf3,roughness:.63})
 const patch=new T.MeshStandardMaterial({color:0x172334})
 const marks=new T.IcosahedronGeometry(1).attributes.position
 const pentagon=new T.CircleGeometry(.055,5),sphere=new T.SphereGeometry(.126,24,16)
 const objects=pitches.map(()=>{
  const root=new T.Group(),ball=new T.Mesh(sphere,skin)
  const normals=[]
  for(let n=0;n<marks.count;n++){
   const a=new T.Vector3().fromBufferAttribute(marks,n)
   if(normals.some(b=>b.distanceTo(a)<.01))continue
   normals.push(a)
   const m=new T.Mesh(pentagon,patch)
   m.lookAt(a);m.position.copy(a).multiplyScalar(.127);ball.add(m)
  }
  function ground(g,color,opacity,y){
   const obj=new T.Mesh(g,new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false}))
   obj.rotation.x=-PI/2;obj.position.y=y;root.add(obj);return obj
  }
  const shadow=ground(new T.CircleGeometry(.16,24),0x132417,.56,.039)
  const ring=ground(new T.RingGeometry(.35,.4,40),0xfff284,.93,.048)
  const aim=new T.Group()
  for(let j=0;j<5;j++){
   const dash=ground(new T.CircleGeometry(.062,10),0xfffbce,1,.051)
   aim.add(dash);dash.position.x=.67+j*.36
  }
  root.add(aim,ball);scene.add(root)
  return {root,ball,ring,aim,shadow}
 })
 return (player,yaw,events,now,active)=>{
  const current=active?fieldAt(player):-1
  let hud
  objects.forEach(({root,ball,ring,aim,shadow},i)=>{
   const centre=pitchPoint(i,0,0)
   if(hypot(centre.x-player.x,centre.z-player.z)>240){root.visible=false;return}
   const b=ballAt(i,events[i],now),p=pitchPoint(i,b.u,b.v)
   const dx=p.x-player.x,dz=p.z-player.z,dist=hypot(dx,dz)
   root.visible=dist<200
   if(!root.visible)return
   ball.rotation.x+=(p.z-root.position.z)/.126
   ball.rotation.z-=(p.x-root.position.x)/.126
   root.position.set(p.x,0,p.z)
   ball.position.y=b.h+.155
   shadow.material.opacity=.54/(1+b.h)
   ring.scale.setScalar(Math.max(1,dist/9))
   aim.visible=current===i&&dist<=2.15&&b.h<1.2&&!b.goal
   aim.rotation.y=-yaw
   if(current===i){
    const a=Math.atan2(dz,dx)-yaw
    const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(a*4/PI)+16)%8]
    hud={i,near:aim.visible,dribble:aim.visible&&dist<.8&&cos(a)>.45&&b.h<.18,label:pitches[i].name,score:b.score.join('  :  '),
     hint:b.goal?(b.goal>0?'빨강':'파랑')+' 득점!':aim.visible?'바라보는 쪽으로 차기':arrow+' 공까지 '+Math.ceil(dist)+' m'}
   }
  })
  return hud
 }
}

// Shared by the tent mesh layout, walking limits and chair interactions.
export function tentAt(p){
 const {x,z}=local(camp,p)
 const i=Math.round((x+39)/11),row=Math.max(0,Math.round((abs(z)-9)/12))
 if(i<0||i>8||row>2||abs(z)<2.1)return
 const side=Math.sign(z),cx=-39+11*i,cz=side*(9+12*row)
 const dx=x-cx,dz=(z-cz)*side
 if(abs(dx)>3.1||dz>2.2)return
 const at=(u,v)=>point(camp,cx+u,cz+side*v)
 const chairs=[-1,1].map(s=>({p:at(s*.93,-3.27),d:hypot(dx-s*.93,dz+3.27)}))
 chairs.sort((a,b)=>a.d-b.d)
 return {dx,dz,at,side,chairs,chair:chairs[0],inside:abs(dx)<1.95&&abs(dz)<1.94,
  entry:abs(dx)<1.65&&dz>=-6&&dz<=-1.94,yaw:side*PI/2-camp.r}
}
export function campWalk(x,z){
 const t=tentAt({x,z})
 if(!t)return true
 const u=abs(t.dx),v=t.dz
 if(u<2.07&&v>=-2.04&&v<2.1)return u<.66&&v<1.4
 if(v< -2.83&&v> -3.63&&abs(u-.93)<.34)return false
 return true
}

export function campLane(p){
 const {x,z}=local(camp,p)
 return abs(x)<59&&abs(z)<39
}
