import * as T from '../../node_modules/three/build/three.module.js'

import {mediaTower,atrium} from './media-tower.js'
import * as t2 from './t2-departures.js'
import * as t1 from './t1-departures.js'
import {departures} from './t1-departures.js'
import {facilities} from './public-facilities.js'
import {firstArt} from './t1-art.js'
import {t2Art} from './t2-art.js'
import {culture} from './culture.js'
import {t1Banks,t1Flights,t2Flights,t2Banks,rise,escalators,floorName} from './escalators.js'

// Public hall, in local metres. Positive Z points towards the curb.
export function terminalHall(number){
 const scene=new T.Scene(),two=number===2

 scene.background=new T.Color(0xd9edf7)
 scene.fog=new T.FogExp2(0xe6eef3,.0068)
 scene.add(new T.HemisphereLight(0xf5fbff,0xb9ada2,2.08))
 const sun=new T.DirectionalLight(0xfff2da,1.85)
 sun.position.set(15,30,25);scene.add(sun)
 const steps=escalators(scene,two?t2Flights:t1Flights),tower=two?t2Art(scene):mediaTower(scene)
 let exhibit
 function animate(t,dt,visible){steps(t);tower(t,visible);exhibit?.(t)}
 return [0,1,2,3].map(floor=>{
  const group=new T.Group()
  group.position.y=(floor-1)*rise
  scene.add(group)
  const hall=level(group,two,floor)
  if(hall.exhibit)exhibit=hall.exhibit
  return {...hall,scene,animate,group}
 })
}

function level(scene,two,floor){
 const depart=floor===3,middle=floor===2
 const inVoid=x=>two?Math.abs(x)>=17&&Math.abs(x)<=39:Math.abs(x)<=11
 const mapped=depart,plan=two?t2:t1,{entrances,counters}=plan
 let locations
 const half=two?132:119,depth=two?39:34,high=depart?(two?19:16):6.5
 const batches=new Map(),barriers=[],o=new T.Object3D(),cube=new T.BoxGeometry()
 const lamp=cube.clone()
 const cylinder=new T.CylinderGeometry(1,1,1,16),sphere=new T.SphereGeometry(1,10,8)
 const ice=0xd7e3e7,metal=0x84939e,ink=0x233449,oak=0xb88c62,navy=0x164b83
 function box(x,y,z,w,h,d,c,a=0,g=cube){
  o.position.set(x,y,z);o.rotation.set(0,0,a);o.scale.set(w,h,d);o.updateMatrix()
  if(!batches.has(g))batches.set(g,[])
  batches.get(g).push([o.matrix.clone(),new T.Color(c)])
 }
 const block=(x,z,w,d)=>barriers.push([x,z,w/2+.33,d/2+.33])
 const textures=new Map()
 function panel(x,y,z,w,h,lines,bg='#06396b',angle=0){
  const key=[lines,bg,w,h].join('|')
  if(!textures.has(key)){
   const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w)
   const ctx=c.getContext('2d'),row=c.height/lines.length
   ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height)
   lines.forEach((line,i)=>{
    ctx.fillStyle=i===0?'#ffe468':'#f7fcff'
    ctx.font='700 '+Math.floor(row*.7)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillText(line,512,row*(i+.52),960)
   })
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   textures.set(key,new T.MeshBasicMaterial({map}))
  }
  const m=new T.Mesh(new T.PlaneGeometry(w,h),textures.get(key))
  m.position.set(x,y,z);m.rotation.y=angle;scene.add(m)
 }
 // Polished terrazzo, curb glazing and alternating skylight ribs.
 const tile=document.createElement('canvas');tile.width=tile.height=256
 const ctx=tile.getContext('2d')
 ctx.fillStyle=two?'#d9d6d0':'#cdd3d3';ctx.fillRect(0,0,256,256)
 ctx.strokeStyle='#a8a8a4';ctx.strokeRect(0,0,256,256)
 const map=new T.CanvasTexture(tile);map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(half*1.6,depth*1.6);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const outline=new T.Shape()
 outline.moveTo(-half,-depth);outline.lineTo(half,-depth);outline.lineTo(half,depth);outline.lineTo(-half,depth)
 if(floor===1){
  const x=two?2:5.6,right=6.8,hole=new T.Path()
  hole.moveTo(x-1.8,-24);hole.lineTo(x-1.8,-12);hole.lineTo(right,-12);hole.lineTo(right,-24)
  outline.holes.push(hole)
 }
 for(const b of two?t2Banks:t1Banks){
  if(floor<=b.lower||floor>b.lower+b.levels)continue
  const hole=new T.Path(),w=b.dx?b.length/2:1.8,d=b.dx?1.8:b.length/2
  hole.moveTo(b.x-w,-b.z-d);hole.lineTo(b.x+w,-b.z-d)
  hole.lineTo(b.x+w,-b.z+d);hole.lineTo(b.x-w,-b.z+d)
  outline.holes.push(hole)
 }
 if(floor>=2){
  if(two){
   for(const side of [-1,1]){
    const project=x=>side*(2-x)
    atrium(outline,(x,...args)=>box(project(x),...args),(x,...args)=>block(project(x),...args),project)
   }
  }else{
   // Open landings at the four corners, with a shared centre landing on 2F.
   if(depart)block(0,-14.5,4,23)
   const opening=new T.Path()
   opening.moveTo(-11,3);opening.lineTo(-11,26);opening.lineTo(11,26);opening.lineTo(11,3)
   outline.holes.push(opening)
   block(0,-14.5,22,14.4)
   for(const side of [-1,1]){
    const z=-14.5+side*11.5
    box(side*11,.56,-14.5,.1,1.12,14.4,metal)
    if(depart)box(0,.55,z-side*4.3,22,1.1,.1,metal)
    if(middle){
     box(0,-.15,z-side*2.15,4,.3,4.32,ice)
     box(0,.55,z-side*4.3,4,1.1,.1,metal)
    }
    for(const s of [-1,1]){
     box(s*(middle?6.5:5.5),.55,z,middle?9:11,1.1,.1,metal)
     if(middle)box(s*11,.55,z-side*2.15,.12,1.1,4.3,metal)
    }
   }
  }
 }
 if(!two&&floor===1)block(0,-20.45,10,3.5)
 const slab=new T.ShapeGeometry(outline),{position,uv}=slab.attributes
 for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)/(2*half),.5+position.getY(i)/(2*depth))
 const ground=new T.Mesh(slab,new T.MeshPhongMaterial({map,shininess:35,specular:0x686767}))
 ground.rotation.x=-Math.PI/2;scene.add(ground)
 if(floor>0){
  // Share the floor cutouts with the ceiling below.
  const ceiling=new T.Mesh(slab,new T.MeshLambertMaterial({color:ice,side:T.BackSide}))
  ceiling.rotation.x=-Math.PI/2;ceiling.position.y=-.5;scene.add(ceiling)
 }
 for(const side of [-1,1]){
  box(side*half,high/2,0,.35,high,depth*2,0xb7c9cf)
  box(side*4,.01,0,.21,.018,depth*2,0xe3b73e)
  box(0,.01,side*(depth-7),half*2,.018,.19,0xc69f47)
 }
 box(0,high/2,-depth,half*2,high,.4,0xc7d0d4)
 box(0,high/2,depth,half*2,high,.3,0x9dc3d6)
 for(let x=-half;x<half;x+=3)box(x,high/2,depth-.2,.12,high,.16,metal)
 for(let y=1;y<high;y+=2.7)box(0,y,depth-.2,half*2,.12,.14,metal)
 // Roof panels and truss chords share endpoints along the vault.
 const roof=x=>high-3.7+(two?3.7*Math.cos(x*Math.PI/44)**2:1.85*(1+Math.cos(x*Math.PI/28)))
 function span(x,y,X,Y,z,h,d,c,g=cube){
  box((x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y)+.03,h,d,c,Math.atan2(Y-y,X-x),g)
 }
 if(depart){
  for(let x=-half;x<half;x+=2){
   const y=roof(x),Y=roof(x+2)
   const skylight=two?roof(x+1)>high-.72:roof(x+1)>high-.16
   span(x,y,x+2,Y,0,.22,depth*2,skylight?0xd6f4ff:two?0xf3eee3:0xc6d3db,skylight?lamp:cube)
   box(x,y-.16,0,.12,.26,depth*2,ice)
   if(two&&!skylight)for(const dx of [.5,1,1.5])
    box(x+dx,roof(x+dx)-.23,0,.11,.25,depth*2,oak)
  }
  for(let z=-depth+3;z<depth;z+=8){
   for(let x=-half;x<half;x+=2){
    const y=roof(x),Y=roof(x+2)
    span(x,y-.32,x+2,Y-.32,z,.23,.36,ice)
    if(!two){
     span(x,y-1.65,x+2,Y-1.65,z,.18,.26,ice)
     const odd=(x+half)%4
     span(x,y-(odd?.32:1.65),x+2,Y-(odd?1.65:.32),z,.12,.15,ice)
    }
   }
   box(0,high-4.2,z,half*2,.2,.22,metal)
   for(let x=-half+4;x<half;x+=8){
    box(x,high-4.38,z,5,.09,.37,0xfffcef,0,lamp)
    const top=roof(x)-.32
    box(x,(top+high-4.2)/2,z,.055,top-high+4.2,.055,metal)
   }
  }
 }else{
  const open=floor>0
  for(let z=-depth+2;z<depth;z+=4){
   if(z>11&&z<25||!two&&z>=-4&&z<=6||two&&(z>=-6&&z<=10||z>=27&&z<=33))continue
   const bands=open&&z>=-26&&z<=-3?(two?[[-half,-39],[-17,17],[39,half]]:[[-half,-11],[11,half]]):[[-half,half]]
   for(const [a,b] of bands){
    box((a+b)/2,high-.33,z,b-a,.34,1.25,two?oak:metal)
    for(const side of [-1,1])box((a+b)/2,high-.51,z+side*.48,b-a,.05,.14,0xfff5dd,0,lamp)
   }
   for(let x=-half+2;x<half;x+=4)if(!open||!inVoid(x)||z< -28||z> -1)box(x,high-.19,z,.055,.07,4,metal)
  }
 }
 for(let x=-98;x<=98;x+=28)for(const z of [-depth+9,depth-9]){
  if(two&&Math.abs(x)===14&&z>0)continue
  const h=high-(depart?4.2:.4)
  box(x,h/2,z,.46,h,.46,ice,0,cylinder);block(x,z,1,1)
  box(x,.48,z,.53,.96,.53,metal,0,cylinder)
  if(depart)for(const s of [-1,1])box(x+s*1.4,h-2.1,z,.32,5,.32,ice,-s*.59)
 }
 const amenities=depart?null:facilities(two,floor,{box,panel,block,metal,ice,ink,oak})
 const nearFacility=(x,z,r)=>amenities?.some(p=>Math.abs(x-p.x)<p.width/2+r&&Math.abs(z-p.z)<4.3)
 const seats=[],doors=[]
 function bench(x,z){
   if(nearFacility(x,z,3.5))return
  block(x,z,5,1.45)
  for(let i=-2;i<=2;i++){
   for(const side of [-1,1])seats.push({x:x+i,z:z+side*.35,yaw:side*Math.PI/2})
   box(x+i,.46,z,.96,.16,1.32,metal)
   box(x+i,.8,z,.94,.8,.13,ink)
   box(x+i,.24,z,.12,.5,1,ink)
   box(x+i+.47,.6,z,.06,.2,1.2,ice)
  }
 }
 function planter(x,z){
   if(nearFacility(x,z,2))return
  block(x,z,2.4,2.4)
  box(x,.38,z,1.25,.76,1.25,oak,0,cylinder)
  if(two){
   for(let i=0;i<12;i++){
    const a=i*2.4
    box(x+.83*Math.cos(a),.95,z+.83*Math.sin(a),.43,.38,.43,i%3?0x497840:0x87aa51,0,sphere)
   }
   if(depart){
    box(x,3.7,z,.17,6,.17,0x78573d,0,cylinder)
    for(let i=0;i<15;i++){
     const a=i*2.4
     box(x+1.25*Math.cos(a),6+i*.15,z+1.25*Math.sin(a),1.38,1.15,1.38,[0x386847,0x66954a,0x82a95d][i%3],0,sphere)
    }
    return
   }
  }
  box(x,1.9,z,.12,3,.12,oak,0,cylinder)
  for(let i=0;i<9;i++)box(x+.65*Math.sin(i*2.4),2.9+i*.13,z+.65*Math.cos(i*2.4),.83,.86,.82,i%2?0x548345:0x39643b,0,sphere)
 }
 if(floor===0){
  // Keep the centre of the fare gates clear for the link to arrivals.
  const accent=two?0x23695e:0x175b94
  for(let i=-4;i<=4;i++){
   const x=i*2.24
   box(x,.51,-14,.46,1.02,2.1,metal)
   box(x,1.07,-14,.49,.12,2.12,ink)
   box(x,1.14,-13.42,.3,.04,.44,0x24d699,0,lamp)
   block(x,-14,.46,2.1)
  }
  for(const side of [-1,1]){
   const x=side*12
   box(x,1.1,-14,5.6,2.2,.24,accent);block(x,-14,5.6,.24)
   panel(x,1.45,-13.84,5,.83,['승차권   Tickets'],'#144d7d')
   for(let j=0;j<4;j++){
    const u=side*(11+j)
    box(u,.62,-13.28,.83,1.24,.78,ice)
    box(u,1.14,-12.87,.65,.49,.06,0x295575)
    block(u,-13.28,.83,.78)
   }
   for(let j=0;j<6;j++){
    const u=side*(21+j*16)
    bench(u,4);bench(u,13);planter(u+5,4)
   }
   for(let j=0;j<8;j++)box(side*4.6,3.9,-19+j*4,.12,.1,3.9,0xd5f5ff,0,lamp)
   box(side*4.6,.025,-4,.3,.018,31,accent)
   box(side*5.5,2.25,-11,.17,4.5,.17,metal)
  }
  box(0,4,-11,11,.99,.24,ink)
  panel(0,4,-10.86,10.9,.95,['↑  일반열차   AREX   ·   '+(two?'B3':'B4')+' 타는 곳'],'#075c93')
  panel(0,4,-11.14,10.9,.95,['↑  제'+(two?2:1)+'여객터미널   ·   1F 도착'],'#005947',Math.PI)
  panel(5.6,2.94,-11,3.5,.54,['↑ 계단   Stairs'],'#175879')
  panel(2,2.94,-11,3.5,.54,[two?'↑ 에스컬레이터':'↔ 에스컬레이터'],'#005947')
  if(!two){
   box(1.12,.025,-4,.19,.022,15.6,0x12bc88)
   box(0,.025,3.83,3.5,.022,.19,0x12bc88)
   box(0,.025,9,.15,.022,9.8,0xffc240)
   box(2.75,.025,11,5.5,.022,.19,0xffc240)
  }else for(const x of [2.88,5.6])box(x,.024,-1,.19,.022,25,x===5.6?0xffc240:0x12bc88)
  panel(0,3,-depth+.23,15,2,['AREX   공항철도','인천공항'+(two?2:1)+'터미널역'])
 }else{
  for(let j=0;j<(mapped?counters.length:14);j++){
   const x=mapped?counters[j].x:(j-6.5)*(two?17:15)+(j<7?-5:5)
   const id=mapped?counters[j].id:String.fromCharCode(78-j)
   if(!two&&!depart&&Math.abs(x)<15)continue
   if(depart){
    const short=inVoid(x)
    const length=short?13:23,center=short?5:0
    block(x,center,4.5,length)
    box(x,.38,center,4,.74,length-1,ink)
    box(x,3.22,center,4.5,.4,length,two?oak:navy)
    box(x,1.7,center,.4,3.4,length-1,metal)
    for(let k=short?0:-4;k<=4;k++)for(const s of [-1,1]){
     box(x+s*1.45,.58,k*2.36,1.42,1.16,1.85,two?oak:ice)
     box(x+s*1.45,1.19,k*2.36,1.65,.12,2,ink)
     box(x+s*1.8,2.52,k*2.36,.18,.82,1.63,k%3?navy:0x277e98)
    }
    for(const s of [-1,1]){
     if(s<0&&short)continue
     box(x,4.3,s*10.92,1.9,2,.6,ink)
     panel(x,3.16,s*11.52,4.35,.47,[id+'01 – '+id+'18    CHECK-IN'],'#194b80',s===1?0:Math.PI)
     panel(x,4.3,s*11.24,1.8,1.86,[id],'#122f50',s===1?0:Math.PI)
     for(let k=0;k<3;k++){
      const u=x+(k-1)*1.6
      box(u,.57,s*14,.73,1.14,.66,ice)
      box(u,1.4,s*14,.7,.59,.18,ink)
      box(u,1.4,s*14.1,.6,.48,.03,0x298dc2)
     }
     block(x,s*14,4.1,.7)
    }
   }else{
    if(middle){
     if(!inVoid(x))bench(x,-9)
     for(const z of [0,9])for(const offset of [-2.3,2.3]){
      const u=x+offset
      box(u,.4,z,.13,.8,.13,metal,0,cylinder)
      box(u,.8,z,.84,.09,.84,oak,0,cylinder)
      block(u,z,1.8,2.85)
      for(const side of [-1,1]){
       box(u,.23,z+side*1.1,.54,.46,.54,metal)
       box(u,.47,z+side*1.1,.72,.12,.68,0x386562)
       box(u,.77,z+side*1.4,.72,.62,.1,0x386562)
       seats.push({x:u,z:z+side*1.1,yaw:-side*Math.PI/2})
      }
     }
    }else for(const z of [-9,0,9])bench(x,z)
    if(j%2===0)planter(x,15)
   }
  }
  // T2 arrival entrances 6 and 5 flank the central passage.
  const entryRow=two&&!depart?[-116,-91,-65,-46,-4,4,46,65,91,116].map((x,i)=>({x,number:10-i})):entrances
  if(!middle)for(const [j,{x,number:exit}] of entryRow.entries()){
   doors.push(x)
   box(x,1.68,depth-.45,4.7,3.4,.25,0x577b91)
   box(x,1.65,depth-.65,.09,3.3,.1,ice)
   panel(x,3.95,depth-.7,4.8,.96,['출구   '+exit+'   Exit'],'#135578',Math.PI)
   if(j%2&&!(two&&!depart&&Math.abs(x)<10))bench(x+5.5,depth-4)
  }
  if(mapped){
   locations=departures({box,panel,block,cylinder,ice,metal,ink,navy},plan.furnish)
  }else{
  // Central flight information, staffed desk and public lifts.
  const desk=two?-4:middle?16:-6
  box(0,1,desk,7,2,2.6,two?oak:navy);block(0,desk,7,2.6)
  box(0,2.03,desk,7.45,.13,2.85,ice)
  panel(0,1.22,desk+1.33,5,.91,['ⓘ   안내   Information'])
  const title=middle?'2F   편의시설   SERVICES':depart?'출발   DEPARTURES':'도착   ARRIVALS'
  const board=middle?[title,two?'←   여권민원실':'하나은행   →',two?'국제운전면허   →':'우편취급국   →','↑   안내     Information','1F   도착     Arrivals','3F   출발     Departures']:[title,'10:15     TOKYO          124      ON TIME','10:30     SINGAPORE    267      ON TIME','10:45     PARIS            332      ON TIME','11:10     BUSAN           218      ON TIME','11:25     TAIPEI           572      ON TIME']
  for(const side of [-1,1]){
   box(side*3,2.35,desk,.14,.66,.16,metal)
   for(let j=0;j<8;j++)box(side*(4.86+j*.17),2.35,-depth+.99,.09,3.25,.12,two?oak:ice)
  }
  box(0,4.2,desk,9.4,3.44,.4,ink)
  panel(0,4.2,desk+.22,9.2,3.25,board,'#0b2036')
  panel(0,4.2,desk-.22,9.2,3.25,board,'#0b2036',Math.PI)
  if(!two&&middle)for(const s of [-1,1])planter(s*6,desk)
  }
  // Small passenger groups, bags and belt lines outside the main aisle.
  function traveller(x,z,i){
   if(nearFacility(x,z,1.2))return
   const coat=[0x384766,0x97664c,0x557874,0x9d4545,0x546584][i%5]
   const skin=[0xc79372,0xe0b292,0x965e46][i%3]
   for(const s of [-1,1]){
    box(x+s*.105,.47,z,.086,.9,.092,ink,0,cylinder)
    box(x+s*.105,.07,z,.17,.12,.31,darkShoe)
    box(x+s*.246,1.16,z,.067,.56,.07,coat,s*.09,cylinder)
    box(x+s*.27,.87,z,.065,.104,.074,skin,0,sphere)
   }
   box(x,1.16,z,.24,.4,.17,coat,0,sphere)
   box(x,1.64,z,.139,.175,.147,skin,0,sphere)
   box(x,1.72,z-.028,.145,.116,.15,0x302922,0,sphere)
   box(x+.46,.34,z,.37,.58,.25,i%2?0x496992:0xb67446)
   box(x+.46,.75,z,.035,.33,.035,metal)
   box(x+.46,.91,z,.2,.034,.035,ink)
   block(x+.15,z,.94,.45)
  }
  const darkShoe=0x2e3036
  for(let i=0;i<(mapped?counters.length:12);i++){
   const x=mapped?counters[i].x:(i-5.5)*(two?17:15)+(i<6?-5:5)
   traveller(x+2.9,depart?15.8:10.7,i)
   if((floor===1||!inVoid(x-3.3)&&!inVoid(x-3.8))&&(!mapped||i!==6))traveller(x-3.3,depart?-12.5:-10.8,i+2)
   if(!depart)continue
   for(const s of [-1,1]){
    if(two&&Math.abs(x)<15&&x*s<0)continue
    const u=x+s*4.3
    for(let j=0;j<6;j++){
     const z=1+j*2
     box(u,.48,z,.045,.96,.045,metal,0,cylinder)
     box(u,.05,z,.22,.09,.22,ink,0,cylinder)
     if(j<5)box(u,.87,z+1,.038,.12,2,navy)
    }
    block(u,6,.12,10)
   }
  }
 }
 if(floor<=1){
  block(5.3,18,3,12)
  if(!floor)for(let j=0;j<42;j++){
   const z=12+(j+.5)*12/42,y=(j+1)*rise/42
   box(5.3,y-.105,z,2.95,.21,.29,metal)
   box(5.3,y+.005,z-.12,2.91,.012,.04,0xffce51)
   for(const x of [3.89,6.68]){
    box(x,y+.51,z,.06,1.02,.28,ice)
    box(x,y+1.04,z,.1,.08,.31,ink)
   }
  }
  if(floor===1)box(5.3,1,12,3,.1,.09,metal)
  panel(5.4,3.5,floor?24.9:11,2.9,.61,[floor?'↘ B1  계단 · 공항철도':'↗ 1F  계단 · 도착장'],'#075c93',floor?0:Math.PI)
 }
 for(const f of two?t2Flights:t1Flights){
  if(f.from!==floor&&f.to!==floor)continue
  if(two&&f.length)continue
  if(f.dx){
   block(Math.sign(f.x)*6.5,f.z,9,1.77)
   if(f.from===floor){
    const x=f.x-f.dx*.5
    panel(x,2.7,f.z,1.78,.55,[floorName(f.to)+'  탑승'],'#006557',-f.dx*Math.PI/2)
   }
   continue
  }
  block(f.x,18,1.7,12)
  if(f.to===floor)continue
  // Guard the sides of the well and the closed end opposite boarding.
  if(f.dir<0)for(const side of [-1,1]){
   box(f.x-.88+side*1.72,1.02,18,.065,.08,12,metal)
   for(let z=12;z<=24;z+=2)box(f.x-.88+side*1.72,.51,z,.055,1.02,.055,metal)
  }
  if(f.dir<0){
   for(const dx of [0,-1.76])box(f.x+dx,1.02,36-f.z,1.76,.08,.08,metal)
  }
  const signZ=f.z-f.dz*1.1
  box(f.x+.82,1.78,signZ,.055,3.56,.055,metal)
  box(f.x,3.56,signZ,1.65,.5,.08,ink)
  panel(f.x,3.56,signZ-f.dz*.05,1.55,.42,[(f.dir>0?'↗ ':'↘ ')+floorName(f.to)+'  탑승'],'#006557',f.dz<0?0:Math.PI)
 }
 if(!two)for(const b of t1Banks){
  if(floor!==b.lower&&floor!==b.lower+1)continue
  for(const s of [-1,1]){
   const z=b.z+s*1.8
   box(b.x,1,z,b.length,.09,.08,metal)
   for(let i=-4;i<=4;i+=2)box(b.x+i,.5,z,.07,1,.07,metal)
  }
 }
 const transport=two?t2.transportLobby({box,panel,block,metal,ice,ink},floor,t2Banks,t2Flights):{
  lifts:t1.liftBanks({box,block,panel,metal,ice,ink},floor),
  lowerBanks:t1Banks.filter(b=>floor===b.lower||floor===b.lower+1)
 }
 const exhibit=middle&&!two?firstArt(scene,box,block,seats):null
 if(exhibit){
  const plaques=[[-81,-26,'15 Benches   ·   자개 벤치'],[37,-27.19,'빛의 가락   ·   Rhythm of Light'],[84,-23.46,'투명 LED   ·   Window of Light']]
  for(const [x,z,text] of plaques){
   box(x,5.74,z,6.6,.54,.08,ink)
   panel(x,5.74,z+.05,6.56,.52,[text],'#162034')
   if(x===-81)for(const dx of [-3,3])box(x+dx,6.15,z,.04,.68,.04,ink)
  }
  panel(0,5.53,30.59,8.4,.5,['전통문화 미디어월   ·   Korean Heritage'],'#162034',Math.PI)
 }
 const event=culture(scene,two,floor,block,panel)
 // Ambient contact shading, baked once per hall.
 const shade=document.createElement('canvas');shade.width=2048;shade.height=640
 const brush=shade.getContext('2d')
 brush.fillStyle='#ffffff';brush.fillRect(0,0,2048,640)
 brush.scale(1024/half,320/depth);brush.translate(half,depth)
 brush.shadowColor='#303841';brush.shadowBlur=10;brush.fillStyle='#697580'
 for(const [x,z,w,d] of barriers)brush.fillRect(x-w+.31,z-d+.31,2*w-.62,2*d-.62)
 const ao=new T.CanvasTexture(shade)
 ground.material.aoMap=ao;ground.material.aoMapIntensity=.72
 for(const [g,list] of batches){
  const m=new T.InstancedMesh(g,g===lamp?new T.MeshBasicMaterial():new T.MeshLambertMaterial(),list.length)
  list.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c)});scene.add(m)
 }
 function free(x,z){
  return Math.abs(x)<half-.65&&Math.abs(z)<depth-1.2&&!barriers.some(([u,v,w,d])=>Math.abs(u-x)<w&&Math.abs(v-z)<d)
 }
 return {scene,free,depth,half,barriers,doors,seats,event,exhibit,locations,amenities,...transport,plan:depart?plan:null}
}
