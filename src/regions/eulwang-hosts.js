import {beachPerson} from './eulwang-people.js'
import {Vector3,Sprite,SpriteMaterial,CanvasTexture,SRGBColorSpace} from 'three'

const colors=['#a12728','#204943','#394769','#7c314f']
function greeting(group,name,line,color){
 const canvas=document.createElement('canvas')
 canvas.width=640;canvas.height=160
 const c=canvas.getContext('2d')
 c.fillStyle='#fff9ea';c.beginPath();c.roundRect(3,3,634,132,28);c.fill()
 c.strokeStyle=color;c.lineWidth=6;c.stroke()
 c.beginPath();c.moveTo(298,127);c.lineTo(320,159);c.lineTo(342,127);c.fill()
 c.textAlign='center';c.fillStyle=color;c.font='bold 37px sans-serif';c.fillText(name,320,49,586)
 c.fillStyle='#25272a';c.font='bold 53px sans-serif';c.fillText(line,320,111,592)
 const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace
 const bubble=new Sprite(new SpriteMaterial({map,depthWrite:false}))
 bubble.name='가게 인사';bubble.scale.set(3.5,.875,1);bubble.visible=false;group.add(bubble)
 return bubble
}

export function shopHosts(group,avatar){
 const hosts=[]
 function add(road,d,r,name){
  const [x,,z]=road.p(d,0,r)
  const line=/카페/.test(name)?'바다 보며 커피 한 잔 어때요?':/조개|가리비/.test(name)?'조개구이 드시고 가세요!':/칼국수/.test(name)?'뜨끈한 칼국수 있어요!':'싱싱한 회 드시러 오세요!'
  const front=road.a-Math.sign(r)*Math.PI/2
  hosts.push({pos:new Vector3(x,.055,z),front,yaw:front,name,line,until:-1,cool:-1})
 }
 function update(x,z,time,dt,traffic,driver){
  for(const [i,h] of hosts.entries()){
   const p=h.pos
   if(Math.hypot(p.x-x,p.z-z)>56){
    if(h.actor&&h.active){
     h.actor(p,h.front,0,'walk',dt,false)
     h.bubble.visible=h.active=false
    }
    continue
   }
   if(!h.actor){
    const color=colors[i%4]
    h.actor=beachPerson(avatar,group,i,color)
    if(h.actor.root)h.actor.root.name='을왕리 안내 직원 '+h.name
    h.bubble=greeting(group,h.name,h.line,color)
    h.bubble.position.set(p.x,2.38,p.z)
   }
   h.active=true
   if(h.target&&h.target.distanceTo(p)>20)h.target=null
   if(!h.target&&time>=h.cool){
    let closest=14
    function consider(v){
     const d=v.distanceTo(p)
     if(d<closest&&(v.x-p.x)*Math.cos(h.front)+(v.z-p.z)*Math.sin(h.front)>1){
      closest=d;h.target=v
     }
    }
    if(driver)consider(driver)
    if(!h.target)for(const t of traffic)if(t.e&&t.o.visible&&!t.parked&&t.velocity>.7)consider(t.o.position)
    if(h.target){h.until=time+2.7;h.cool=time+5}
   }
   const wave=!!h.target&&time<h.until
   const aim=wave?Math.atan2(h.target.z-p.z,h.target.x-p.x):h.front
   h.yaw+=Math.atan2(Math.sin(aim-h.yaw),Math.cos(aim-h.yaw))*(1-Math.exp(-9*dt))
   h.actor(p,h.yaw,0,'walk',dt,true,wave?{gesture:'wave',phase:time*(.7+i%4*.12)+i,beckon:i%2===1}:undefined)
   if(wave){
    const width=Math.min(6.3,3.4+.21*Math.hypot(x-p.x,z-p.z))
    h.bubble.scale.set(width,width/4,1)
    h.bubble.position.y=2.04+width/8
   }
   h.bubble.visible=wave
  }
 }
 return {add,update}
}
