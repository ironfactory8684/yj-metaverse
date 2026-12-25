import * as T from 'three'
import {board,fittings} from './quay-kit.js'
import {avatar} from '../player/avatar.js'
import {weekend,stalls} from './port-layout.js'

export function marketStreet(port){
 const bakery=fittings(port),wood=0x784828,linen=0xf6e4bc
 const x=76.875
 for(const a of [-2.71,2.71])bakery.add(x+a,1.57,-11.48,.21,3.16,.67,wood)
 bakery.add(x,.49,-11.26,5.32,.97,.84,wood)
 for(let i=0;i<30;i++)bakery.add(x-2.5+i*.17,.49,-10.81,.15,.9,.05,0x9b633c)
 bakery.add(x,1,-11.24,5.52,.11,.96,linen)
 bakery.add(x,2.85,-11.23,5.66,.17,1.45,wood)
 for(let i=-6;i<=6;i++)bakery.add(x+i*.43,2.56,-10.56,.415,.49,.046,linen)
 board(port,'자 연 도   소 금 빵',x,2.57,-10.51,3.23,.44,0,'#f4e6c3','#52321c')
 for(let i=-2;i<=2;i++){
  bakery.add(x+i,1.09,-11.23,.94,.07,.67,0xc38c51)
  for(let j=0;j<6;j++){
   const a=x+i+(j%3-1)*.29,b=-11.36+Math.floor(j/3)*.285
   for(let k=-2;k<=2;k++)bakery.add(a+.047*k,1.157,b+k*k*.013,.083,.11-.015*Math.abs(k),.156-.023*Math.abs(k),k%2?0xd28938:0xb56824,0,0,bakery.round)
   for(let n=-1;n<=1;n++)bakery.add(a+n*.03,1.212,b,.011,.009,.012,0xfff4db)
  }
 }
 bakery.finish()
 const fair=new T.Group()
 port.add(fair)
 const {add,finish,round}=fittings(fair),people=[]
 const names=['바다 유리','수제 비누','손뜨개','조개 공방','영종 엽서','꽃 가게']
 const accents=[0x367c84,0xd37863,0xe2b14c,0x729b82,0x546e96,0xbd787e]
 for(const [i,u] of stalls.entries())for(const side of [-1,1]){
  const z=-19+side*3.5,idx=(i+(side>0?3:0))%6,c=accents[idx],turn=side>0?Math.PI:0
  for(const dx of [-1.54,1.54])for(const dz of [-1.29,1.29])add(u+dx,1.15,z+dz,.055,2.3,.055,0xbfc0bd)
  for(const d of [-1,1])add(u+d*.87,2.58,z,1.87,.085,3.03,linen,0,-d*.37)
  add(u,2.21,z,3.5,.33,3.01,c)
  if(side>0)board(fair,names[idx],u,2.22,z+1.53,2.18,.37,0,'#f8efd8','#413622')
  board(fair,names[idx],u,2.22,z-side*1.53,2.22,.38,turn,'#f8efd8','#413622')
  const front=z-side*.88
  add(u,.43,front,2.85,.84,.85,c)
  add(u,.88,front,2.94,.065,.95,linen)
  for(let j=0;j<24;j++){
   const a=u+(j%8-3.5)*.33,b=front+(Math.floor(j/8)-1)*.26
   const tone=accents[(j+idx)%6]
   if(idx===4)add(a,1.05,b,.24,.29,.035,tone)
   else if(idx===5){
    add(a,1.1,b,.04,.42,.04,0x48713e)
    add(a,1.32,b,.19,.17,.19,tone,0,0,round)
   }else add(a,.976,b,.21,.1+idx*.034,.2,tone,j,0,idx===1?undefined:round)
  }
  if(i%2===0)people.push([avatar(fair,idx),new T.Vector3(u,.05,z+.25*side),-side*Math.PI/2])
 }
 board(fair,'구읍뱃터 주말 플리마켓',102,2.86,-14,5.9,.77,0,'#1f615f')
 for(const u of [99.18,104.82])add(u,1.38,-14,.095,2.76,.095,wood)
 finish()
 return (t,dt,range)=>{
  fair.visible=range<290&&weekend()
  if(fair.visible)for(const [actor,p,a] of people)actor(p,a,0,'walk',dt,true)
 }
}
