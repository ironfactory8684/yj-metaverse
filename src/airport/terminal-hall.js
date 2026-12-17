import * as T from '../../node_modules/three/build/three.module.js'

// Public hall, in local metres. Positive Z points towards the curb.
export function terminalHall(number,floor){
 const scene=new T.Scene(),depart=floor===3,two=number===2
 const half=two?132:119,depth=two?39:34,high=depart?(two?19:16):6.5
 scene.background=new T.Color(0xd9edf7)
 scene.fog=new T.FogExp2(0xe6eef3,.0068)
 scene.add(new T.HemisphereLight(0xf5fbff,0xb9ada2,2.08))
 const sun=new T.DirectionalLight(0xfff2da,1.85)
 sun.position.set(15,30,25);scene.add(sun)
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
 const ground=new T.Mesh(new T.PlaneGeometry(half*2,depth*2),new T.MeshPhongMaterial({map,shininess:35,specular:0x686767}))
 ground.rotation.x=-Math.PI/2;scene.add(ground)
 for(const side of [-1,1]){
  box(side*half,high/2,0,.35,high,depth*2,0xb7c9cf)
  box(side*4,.01,0,.21,.018,depth*2,0xe3b73e)
  box(0,.01,side*(depth-7),half*2,.018,.19,0xc69f47)
 }
 box(0,high/2,-depth,half*2,high,.4,0xc7d0d4)
 box(0,high/2,depth,half*2,high,.3,0x9dc3d6)
 for(let x=-half;x<half;x+=3)box(x,high/2,depth-.2,.12,high,.16,metal)
 for(let y=1;y<high;y+=2.7)box(0,y,depth-.2,half*2,.12,.14,metal)
 for(let x=-half+1;x<half+1;x+=2){
  const y=high-(depart?3.7*(.5+.5*Math.cos(x*Math.PI/28)):0)
  box(x,y,0,2.04,.34,depth*2,Math.abs(x)%14<3?0xe4faff:two?0xcfc6b8:0xb2c2cb)
  if((x+half-1)%4===0)box(x,y-.21,0,.13,.28,depth*2,ice)
 }
 for(let z=-depth+3;z<depth;z+=8){
  box(0,high-(depart?4.2:.4),z,half*2,.24,.28,ice)
  if(depart)for(let x=-half;x<half;x+=4)
   box(x,high-3.28,z,4.5,.13,.18,ice,Math.floor(x/4)%2?.43:-.43)
  for(let x=-half+4;x<half;x+=8)box(x,high-(depart?4.38:.56),z,5,.09,.37,0xfffcef,0,lamp)
 }
 for(let x=-98;x<=98;x+=28)for(const z of [-depth+9,depth-9]){
  const h=high-(depart?4.2:.4)
  box(x,h/2,z,.46,h,.46,ice,0,cylinder);block(x,z,1,1)
  box(x,.48,z,.53,.96,.53,metal,0,cylinder)
  if(depart)for(const s of [-1,1])box(x+s*1.4,h-2.1,z,.32,5,.32,ice,-s*.59)
 }
 function bench(x,z){
  block(x,z,5,1.45)
  for(let i=-2;i<=2;i++){
   box(x+i,.46,z,.96,.16,1.32,metal)
   box(x+i,.8,z,.94,.8,.13,ink)
   box(x+i,.24,z,.12,.5,1,ink)
   box(x+i+.47,.6,z,.06,.2,1.2,ice)
  }
 }
 function planter(x,z){
  block(x,z,2.4,2.4)
  box(x,.38,z,1.25,.76,1.25,oak,0,cylinder)
  box(x,1.9,z,.12,3,.12,oak,0,cylinder)
  for(let i=0;i<9;i++)box(x+.65*Math.sin(i*2.4),2.9+i*.13,z+.65*Math.cos(i*2.4),.83,.86,.82,i%2?0x548345:0x39643b,0,sphere)
 }
 for(let j=0;j<14;j++){
  const x=(j-6.5)*(two?17:15)+(j<7?-5:5)
  const id=String.fromCharCode(78-j)
  if(depart){
   block(x,0,4.5,23)
   box(x,.38,0,4,.74,22,ink)
   box(x,3.22,0,4.5,.4,23,two?oak:navy)
   box(x,1.7,0,.4,3.4,22,metal)
   for(let k=-4;k<=4;k++)for(const s of [-1,1]){
    box(x+s*1.45,.58,k*2.36,1.42,1.16,1.85,two?oak:ice)
    box(x+s*1.45,1.19,k*2.36,1.65,.12,2,ink)
    box(x+s*1.8,2.52,k*2.36,.18,.82,1.63,k%3?navy:0x277e98)
   }
   for(const s of [-1,1]){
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
   for(const z of [-9,0,9])bench(x,z)
   if(j%2===0)planter(x,15)
  }
  const exit=j+1
  box(x,1.68,depth-.45,4.7,3.4,.25,0x577b91)
  box(x,1.65,depth-.65,.09,3.3,.1,ice)
  panel(x,3.95,depth-.7,4.8,.96,['출구   '+exit+'   Exit'],'#135578',Math.PI)
  if(j%2)bench(x,depth-4)
 }
 for(let i=-2;i<=2;i++){
  const x=i*43
  box(x,2,-depth+.4,14,4,.6,0x31556a)
  for(const dx of [-5,0,5])box(x+dx,2,-depth+.83,.18,4,.3,ice)
  panel(x,4.6,-depth+1,14,1.14,[depart?'↑   출국장   Departures':'입국장   Arrivals     '+String.fromCharCode(67-i)])
  if(i!==0){
   panel(x,4.15,depth-12,12,1.22,[depart?'↑  체크인   Check-in':'↑   만남의 장소   Meeting Point'])
   for(const s of [-1,1])box(x+5*s,(high+4)/2-(depart?2:0),depth-12,.05,high-(depart?8:4),.05,metal)
  }
 }
 // Central flight information, staffed desk and public lifts.
 box(0,1,-4,7,2,2.6,two?oak:navy);block(0,-4,7,2.6)
 box(0,2.03,-4,7.45,.13,2.85,ice)
 panel(0,1.22,-2.67,5,.91,['ⓘ   안내   Information'])
 const title=depart?'출발   DEPARTURES':'도착   ARRIVALS'
 const board=[title,'10:15     TOKYO          124      ON TIME','10:30     SINGAPORE    267      ON TIME','10:45     PARIS            332      ON TIME','11:10     BUSAN           218      ON TIME','11:25     TAIPEI           572      ON TIME']
 box(0,4.2,-4,9.4,3.44,.4,ink)
 panel(0,4.2,-3.78,9.2,3.25,board,'#0b2036')
 panel(0,4.2,-4.22,9.2,3.25,board,'#0b2036',Math.PI)
 for(const s of [-1,1]){
  planter(s*6,-4)
  box(s*8,2,6,3.8,4,3,metal);block(s*8,6,3.8,3)
  box(s*8,1.55,7.55,2.56,3.1,.1,ice)
  box(s*8,1.55,7.62,.05,3.1,.07,ink)
  panel(s*8,3.54,7.58,3.72,.78,['↕  '+(depart?'1F 도착':'3F 출발')+'   Lift'])
  for(let j=0;j<4;j++){
   const x=s*(22+j*26)
   box(x,1.96,-depth+1.6,10,4,3,oak);block(x,-depth+1.6,10,3)
   box(x,1.7,-depth+3.15,9.4,2.7,.2,0x365060)
   panel(x,3.56,-depth+3.28,10,.84,[['COFFEE','BOOKS','TRAVEL','MARKET'][j]],'#263d4c')
  }
 }
 // Small passenger groups, bags and belt lines outside the main aisle.
 function traveller(x,z,i){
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
 for(let i=0;i<12;i++){
  const x=(i-5.5)*(two?17:15)+(i<6?-5:5)
  traveller(x+2.9,depart?15.8:10.7,i)
  traveller(x-3.3,depart?-12.5:-10.8,i+2)
  if(!depart)continue
  for(const s of [-1,1]){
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
 function mini(canvas,x,z,a){
  const c=canvas.getContext('2d')
  c.save();c.fillStyle='#18334a';c.fillRect(0,0,300,300);c.translate(150,150);c.scale(3,3);c.translate(-x,-z)
  c.fillStyle='#c9dbe0';c.fillRect(-half,-depth,2*half,2*depth)
  c.fillStyle='#55748c'
  for(const [u,v,w,d] of barriers)c.fillRect(u-w,v-d,2*w,2*d)
  c.fillStyle='#eaa63a'
  for(const s of [-1,1])c.fillRect(8*s-2,4,4,4)
  c.translate(x,z);c.rotate(a);c.fillStyle='#eb5033';c.beginPath();c.moveTo(4,0);c.lineTo(-3,-2.6);c.lineTo(-3,2.6);c.fill();c.restore()
 }
 return {scene,free,mini,depth}
}
