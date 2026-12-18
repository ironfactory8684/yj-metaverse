import * as T from '../../node_modules/three/build/three.module.js'
import {approach,elevation} from './baegun-layout.js'

export function roadside(group,box,plant,random){
 const poles=[],wood=0x66442b
 for(let i=1;i<approach.length;i++){
  const [x,z]=approach[i-1],[a,b]=approach[i]
  if(a<2268)break
  const len=Math.hypot(a-x,b-z),dx=(a-x)/len,dz=(b-z)/len
  for(let s=0;s<len&&a>=2290;s+=2.8+random()*2){
   for(const side of [-1,1]){
    const offset=side*(4.9+random()*2.2)
    const u=x+s*dx-offset*dz,v=z+s*dz+offset*dx
    if(Math.hypot(u-2319,v+734)<5)continue
    plant(u,v,8+random()*5,.67)
    for(let j=0;j<12;j++){
     const l=s+random()*3,r=side*(1.76+random()*1.6)
     const p=x+l*dx-r*dz,q=z+l*dz+r*dx
     box(j%2?0x966337:0xb38b56,p,elevation(p,q)+.084,q,.065,.028,.13,random()*6)
    }
   }
  }
  if(i%2===1){
   const u=a+3*dz,v=b-3*dx,y=elevation(u,v)
   poles.push(new T.Vector3(u,y+6.8,v))
   box(0xb1afa8,u,y+3.45,v,.19,7.1,.19)
   for(let j=0;j<8;j++)box(j%2?0xf2bd4f:0x282622,u,y+.62+j*.13,v,.204,.132,.204)
  }
 }
 const wire=new T.LineBasicMaterial({color:0x302c29})
 for(let i=1;i<poles.length;i++){
  const a=poles[i-1],b=poles[i],middle=a.clone().lerp(b,.5)
  middle.y-=1.25
  const curve=new T.QuadraticBezierCurve3(a,middle,b)
  group.add(new T.Line(new T.BufferGeometry().setFromPoints(curve.getPoints(20)),wire))
 }
 // Timber shelter on the north shoulder of the upper bend.
 const x=2319,z=-734,y=elevation(x,z)+.35
 box(wood,x,y-.48,z,3.45,.98,2.28)
 for(const side of [-1,1]){
  for(const end of [-1,1])box(wood,x+side*1.47,y+1.17,z+end*.91,.14,2.4,.14)
  box(wood,x+side*1.47,y+.8,z,.11,.1,1.92)
 }
 for(let i=0;i<5;i++)box(0x895e39,x,y+.47+i*.135,z-.88,3,.108,.09)
 box(wood,x,y+.44,z-.51,3,.14,.76)
 box(0x403931,x,y+2.39,z,3.86,.22,2.7)
 for(let i=0;i<3;i++)box(wood,x,y-.12-i*.16,z+1.23+i*.32,2.45,.2,.34)
 for(let i=0;i<18;i++)for(let j=0;j<3;j++){
  box([0xb4a688,0x948569,0xa69a81][(i+j)%3],2260+i*.94+(j%2)*.32,44.1+j*.24,-717.9,.92,.232,.58)
 }
}
