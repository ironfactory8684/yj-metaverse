import {park,point} from './football.js'

// Metres in the same frame as the running track. Fronts face the two streets.
const buildings={
 office:[-146,-82,21,24,21],
 police:[-142,-55,16,20,8.2],
 kt:[-141,-23,17,21,9],
 kiosk:[70,93,9,21,4],
 burger:[90,130,20,17,8.4]
}
export function parkBlockMap(data){
 const old=new Set(['4910.2,182.1','4895.5,139.3','4875.6,123.4'])
 data.buildings=data.buildings.filter(([,p])=>!old.has(p[0].join(',')))
 for(const [key,[x,z,w,d,h]] of Object.entries(buildings)){
  const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
   const p=point(park,x+i*w/2,z+j*d/2)
   return [p.x,p.z]
  })
  // The office rests on columns. Only its north lobby blocks the ground floor.
  if(key==='office'){
   for(const i of [2,3]){
    const q=point(park,x+(i===3?-1:1)*w/2,-88.5)
    ring[i]=[q.x,q.z]
   }
  }
  data.buildings.push([h,ring,'park-block'])
 }
 // Split at existing junctions so side streets and bus routes keep their nodes.
 for(const road of data.roads.slice()){
  const [name,type,,one,level,path]=road
  if(type==='service'&&path.length===7&&path[0].join(',')==='5045.8,217.3'){
   const loop=[[-71,119],[-65,114],[-5,114],[-5,124],[-65,124],[-71,119]].map(([x,z])=>{
    const p=point(park,x,z)
    return [p.x,p.z]
   })
   road[5]=[path[0],loop[0]]
   data.roads.push([...road.slice(0,5),loop])
  }
  const width=name==='하늘달빛로'?26:name==='하늘중앙로'?20:0
  if(!width||one||level)continue
  const i=path.findIndex(([x,z])=>x===5022.8&&z===301.4)
  const j=path.findIndex(([x])=>x===(width===26?4769.2:5115.7))
  if(i<0||j<0)continue
  const start=Math.min(i,j),end=Math.max(i,j)
  if(start)data.roads.push([...road.slice(0,5),path.slice(0,start+1)])
  if(end<path.length-1)data.roads.push([...road.slice(0,5),path.slice(end)])
  road[2]=width
  road[5]=path.slice(start,end+1)
 }
}

export function parkBlock({box,tree,pole,rand,group,parkVehicle},T){
 const stone=0xd6cebd,white=0xf3efe4,glass=0x315365,steel=0x455464,blue=0x164885
 const pavement=0xbdbab1,asphalt=0x555963
 const slab=(x,z,w,d,color,y=.01)=>box(x,y-.06,z,w,.12,d,color)
 // Landscaped setbacks on the two residential sides of the park.
 // Keep paving below the road surface so junctions remain visible.
 for(const [x,z,w,d] of [[23,-219,155,215],[191,-95,96,448]]){
  slab(x,z,w,d,0x849761,-.105)
  for(const side of [-1,1]){
   const edge=x+side*(w/2-7)
   slab(edge,z,3,d-8,0xbeb6a2,-.08)
   for(let i=-d/2+10;i<d/2-5;i+=7)tree(edge+side*3,0,z+i,5+rand()*5)
  }
 }
 for(const z of [-118,-168,-236,-300]){
  slab(23,z,143,3,0xc4bba5,-.074)
  for(let i=-41;i<93;i+=7)tree(i,0,z-4,5+rand()*5)
 }
 slab(26,-215,5,193,0xb8b1a4,-.07)
 for(const z of [-102,-21,52,122]){
  slab(191,z,84,3.5,0xafa692,-.074)
  for(let i=155;i<230;i+=7)tree(i,0,z+4,6+rand()*4)
 }
 // Planted verge along Haneuldalbit-ro and the pedestrian median on the
 // commercial stretch of Haneuljungang-ro. Leave the crossings unobstructed.
 for(const z of [76,234]){
  slab(-277,z,158,137,0x7f905e,-.105)
  slab(-213,z,3,138,0xbdb3a1,-.08)
  for(let i=-60;i<=60;i+=5){
   tree(-206,0,z+i,6+2*Math.sin(i))
   tree(-218,0,z+i,7+2*Math.cos(i))
  }
 }
 for(const z of [130,181])for(let x=-354;x< -191;x+=6)tree(x,0,z,5+Math.cos(x))
 for(const [start,end] of [[-147,-109],[-83,-45],[-18,34],[60,105]]){
  for(let x=start;x<end-2;x+=2){
   const z=154.62-.014*x
   box(x,.43,z,.095,.86,.095,steel)
   box(x,.68,z,.104,.125,.104,0xf4be28)
   for(const y of [.14,.81])box(x+1,y,z,2.04,.075,.07,steel,.014)
   for(const k of [.5,1,1.5])box(x+k,.46,z,.034,.66,.04,steel)
  }
 }
 function board(text,x,y,z,w,h,angle,bg,ink='#fff'){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=192
  const c=canvas.getContext('2d')
  c.fillStyle=bg;c.fillRect(0,0,1024,192)
  c.fillStyle=ink;c.font='bold 128px sans-serif';c.textAlign='center';c.textBaseline='middle'
  c.fillText(text,512,100,956)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  face.position.set(x,y,z);face.rotation.y=angle;group.add(face)
 }
 function lot(x,z,count){
  slab(x,z,5.4,count*2.6,asphalt,.033)
  for(let i=0;i<=count;i++){
   const v=z+(i-count/2)*2.6
   slab(x,v,5.15,.1,white,.055)
   if(i===count||rand()<.45)continue
   const paint=[white,steel,0xa8b1b4,0x252934][i%4]
   parkVehicle(x,v+1.3,Math.PI/2,paint)
  }
 }
 // Civic forecourt, rear parking and a pedestrian link to the circular garden.
 slab(-146,-54,34,106,pavement)
 slab(-126,-57,9,98,asphalt,.025)
 lot(-119,-61,29)
 slab(-144,-5,37,6,asphalt,.03)
 slab(-141,-102,42,6,asphalt,.03)
 slab(-114,-78,6,3,stone,.031)
 for(let z=-99;z<-7;z+=7)tree(-113,0,z,5+rand()*3)
 const west=-Math.PI/2,gray=0x54565c,frame=0x26313c,ivory=0xe3dfd8
 // Window units on the two perpendicular street elevations.
 function windowGrid(x,y,z,w,h,n,m,side=false,tint=0x557787){
  function part(u,v,d,a,b,c,color){
   if(side)box(x+u,y+v,z+d,a,b,c,color)
   else box(x-d,y+v,z+u,c,b,a,color)
  }
  part(0,0,0,w,h,.14,tint)
  for(let j=0;j<=n;j++)part(w*(j/n-.5),0,.1,.066,h,.11,frame)
  for(let j=0;j<=m;j++)part(0,h*(j/m-.5),.11,w,.065,.12,frame)
 }
 // Administrative centre: open parking deck, dark service core, solar canopy.
 const [ox,oz,ow,od,oh]=buildings.office
 box(ox,(oh+3.4)/2,oz,ow,oh-3.4,od,ivory)
 // March 2026 street panorama VbSQVDb4BEcNaT5bqWXZkw.
 box(ox,1.7,-91.25,ow,3.4,5.5,gray)
 box(ox,3.52,oz,ow+.9,.88,od+.9,frame)
 for(const x of [-155,-148,-140,-136])for(const z of [-88,-76,-71]){
  box(x,1.55,z,.54,3.1,.54,gray)
  for(const y of [.35,.73])box(x,y,z,.57,.17,.57,0xe8bb42)
 }
 // Two banks around a clear drive aisle, two accessible bays and three at the rear.
 slab(-146,oz+2,23,17,asphalt,.04)
 for(const z of [-85.6,-73.1]){
  for(let j=0;j<=6;j++)slab(-152+j*2.7,z,.08,5,white,.06)
  for(const j of [0,2,3,5])parkVehicle(-150.65+j*2.7,z,0,j%2?steel:white)
 }
 for(const z of [-85.6,-73.1]){
  slab(-154,z,3.8,5,blue,.065)
  for(const i of [-1,1])slab(-154+i*1.86,z,.1,5,white,.08)
 }
 for(let j=0;j<=3;j++)slab(-133,-94+j*2.7,4.94,.1,white,.065)
 parkVehicle(-133,-92.65,Math.PI/2,steel)
 for(let i=0;i<2;i++)box(-158,.068,-80+i*.18,1.6,.03,.15,white,i?-.5:.5)
 // Glazed entrance, stainless handrails and projecting green glass canopy.
 windowGrid(-156.65,1.61,-91.25,5.42,3.08,5,2)
 for(const x of [-161,-157])for(const z of [-93.8,-88.78])box(x,1.57,z,.13,3.14,.13,steel)
 for(const z of [-93.8,-88.78]){
  box(-159,1,z,.1,.08,5,steel,west)
  for(let j=0;j<6;j++)box(-161+j*.8,.5,z,.05,1,.05,steel)
 }
 box(-159,3.08,-91.25,5.8,.15,5.52,0x658e91)
 for(let j=0;j<5;j++)box(-159,3.19,-93.91+1.32*j,5.82,.09,.11,steel)
 for(const i of [-1,1]){
  box(-156.89,1.2,-91.25+i*.68,.16,2.4,1.34,steel)
  box(-156.99,1.2,-91.25+i*.68,.08,2.24,1.21,0x536f79)
  box(-157.04,1.05,-91.25+i*.68,.05,.11,1.21,white)
  box(-157.11,1.22,-91.25+i*.14,.09,.62,.06,steel)
 }
 board('영종1동 행정복지센터',-156.91,2.69,-91.25,4.92,.48,west,'#263840')
 slab(-160,-91.25,6,.47,0xe5ba44,.075)
 // Charcoal stair tower with staggered slit windows, gold spandrels and open roof beams.
 box(-155.4,12.6,-92,3.7,18.1,4.36,0x41424a)
 for(const [z,y,h] of [[-92.8,7,6],[-91.2,12,4],[-92.8,17,6]]){
  windowGrid(-157.31,y,z,.55,h,1,4)
 }
 for(let i=0;i<3;i++)box(-156+1.43*i,20.85,-87.7,.48,.43,4.45,gray)
 for(let j=0;j<4;j++){
  const y=6.05+j*4.08
  windowGrid(-156.68,y,-87.86,4,3,3,3,false,0x607887)
  box(-156.79,y+2.03,-87.86,.32,1.05,4,0xc59761)
  windowGrid(-135.44,y,-82,21,2.65,12,3,false)
  windowGrid(-146,y,-94.09,17,2.66,10,3,true)
 }
 for(const y of [7.7,16.2]){
  windowGrid(-156.65,y,-78,15.9,6.3,10,6,false,0x536775)
  windowGrid(-149,y,-69.93,15.3,6.3,10,6,true,0x546976)
  for(let i=0;i<3;i++){
   box(-157,y+3-i*.52,-78,.64,.12,16,frame)
   box(-149,y+3-i*.52,-69.55,15.3,.12,.6,frame)
  }
 }
 // Continuous sloped panel in the local YZ plane.
 const face=new T.BufferGeometry()
 face.setAttribute('position',new T.Float32BufferAttribute([-157.38,12.92,-86,-157.38,12.92,-80,-157.38,19.5,-77,-157.38,19.5,-86],3))
 face.setIndex([0,1,2,0,2,3]);face.computeVertexNormals()
 group.add(new T.Mesh(face,new T.MeshStandardMaterial({color:ivory,side:T.DoubleSide})))
 box(-157.41,16.21,-78.5,.1,7.24,.105,frame,0,0,undefined,.428)
 for(let j=1;j<=3;j++)box(-157.41,16.21,-86+j*1.5,.04,6.58,.028,0x929291)
 for(let j=1;j<4;j++)box(-157.41,12.92+j*1.645,-83+j*.375,.04,.03,6+j*.75,0x929291)
 box(-139.8,12,-69.93,3.1,16,.2,0x65433b)
 for(let i=0;i<9;i++)for(let j=0;j<6;j++)box(-155+i*2.22,22,-92+j*3.9,2.15,.13,3.82,0x344e67,0,.25)
 board('영종1동 행정복지센터',-157.42,20.2,-79,13,1.13,west,'#dddcd5','#3a3436')
 board('영종1동 행정복지센터',-148,20.1,-69.85,14,1.15,0,'#dddcd5','#3a3436')
 // Police station, glazed stairwell and entrance portal on the right.
 const [px,pz,pw,pd,ph]=buildings.police
 box(px,ph/2,pz,pw,ph,pd,0xa4a5a5)
 box(-150,5.3,-62,2.8,10.6,5,gray)
 windowGrid(-151.5,5.3,-62,4.2,8.9,3,6,false,0x62838c)
 for(const y of [2.3,6.1]){
  windowGrid(-150.1,y,-54.7,9.2,1.55,6,1)
  box(-150.3,y+1.15,-54.7,.7,.27,10,ivory)
  windowGrid(px,y,-44.9,12,1.7,6,1,true)
 }
 box(-151,4.24,-47.8,3,1.35,6,gray)
 for(const s of [-1,1])box(-151,1.85,-47.8+s*2.7,3,3.7,.54,gray)
 windowGrid(-150.13,1.75,-47.8,4.8,3.45,4,1)
 board('경찰  영종지구대',-152.55,4.22,-47.8,5.8,1.18,west,'#192f66')
 for(let i=0;i<3;i++)box(-148,9.7,-57+i*3,.07,4.6,.07,steel)
 lot(-155,-60,4)
 box(-161,2.6,-42,.14,5.2,.14,steel)
 board('POLICE',-161,4.85,-42,2.1,.86,west,'#163878','#ffdf74')
 // KT: street face has exposed pink brick, small white-framed windows and a fenced yard.
 const [kx,kz,kw,kd,kh]=buildings.kt
 box(kx,kh/2,kz,kw,kh,kd,0xad7664)
 const brick=document.createElement('canvas')
 brick.width=1024;brick.height=512
 const pen=brick.getContext('2d')
 pen.fillStyle='#ccaea0';pen.fillRect(0,0,1024,512)
 for(let j=0;j<103;j++)for(let i=-1;i<86;i++){
  pen.fillStyle=['#996450','#b47c69','#a97663','#b67e68'][Math.floor(rand()*4)]
  pen.fillRect(i*12+j%2*6,j*5,11.4,4.45)
 }
 const masonry=new T.CanvasTexture(brick);masonry.colorSpace=T.SRGBColorSpace;masonry.anisotropy=8
 const brickMat=new T.MeshStandardMaterial({map:masonry})
 for(const a of [west,0,Math.PI/2,Math.PI]){
  const side=Math.abs(Math.sin(a))>.5
  const m=new T.Mesh(new T.PlaneGeometry(side?kd:kw,kh),brickMat)
  m.rotation.y=a;m.receiveShadow=true
  m.position.set(kx+Math.sin(a)*(kw/2+.02),kh/2,kz+Math.cos(a)*(kd/2+.02));group.add(m)
 }
 slab(kx,kz,kw+.5,kd+.5,gray,9.18)
 for(const y of [2.2,6.4])for(const z of [-29,-22,-16]){
  const w=z===-16?1:y<4&&z===-22?6:2.5
  box(-149.58,y,z,.16,2.1,w+.3,white)
  windowGrid(-149.7,y,z,w,1.8,w>3?4:2,2)
  box(-149.8,y+1.1,z,.54,.1,w+.56,white)
 }
 for(let z=-37;z<-8;z+=2)box(-159,.85,z,.08,1.7,.08,0x4e875c)
 for(let i=0;i<10;i++)box(-159,.2+i*.15,-23,.025,.028,28,0x649066)
 for(const z of [-99,-68,-40,-36,-11,-7])tree(-158,0,z,7)
 slab(-160,-22,1.6,36,0xa5524f,.105)
 for(let i=0;i<=14;i++)box(-163,.51,-40+i*2.5,.09,1.02,.09,0xf1bd32)
 for(const y of [.24,.6,1])box(-163,y,-22.5,.065,.07,35,0xf1bd32)

 // Oilbank: white fascia with fine blue and green stripes, blue self-service pumps.
 const royal=0x19449c
 slab(85,97,41,45,0xa8a6a0,.04)
 slab(85,132,41,26,asphalt,.04)
 slab(34,127,62,34,0x799054)
 slab(35,112,60,3,stone,.025)
 for(let x=6;x<64;x+=6)for(const z of [116,141])tree(x,0,z,5+rand()*3)
 const [sx,sz,sw,sd,sh]=buildings.kiosk
 box(sx,sh/2,sz,sw,sh,sd,ivory)
 box(sx,sh,sz,sw+1,.73,sd+1,royal)
 for(const z of [87,99])box(74.55,1.83,z,.19,3.54,6,frame)
 board('셀프세차',74.7,3.98,87,6,1,Math.PI/2,'#283e97')
 for(const x of [83,95])for(const z of [89,105]){
  slab(x,z,2.2,8,stone,.2)
  box(x,3.15,z,.68,6.3,.68,white,0,0,pole)
  for(const s of [-1,1]){
   const v=z+s*2.3
   box(x,1.42,v,1.16,2.5,1.3,royal)
   box(x,1.67,v,1.24,1.08,1.32,ivory)
   box(x,1.86,v,1.29,.43,.76,frame)
   box(x,2.76,v,1.23,.26,1.34,white)
   for(const j of [-1,1])box(x+j*.49,1.36,v+.74,.066,1.95,.09,frame)
  }
 }
 box(89,6.42,97,27,1.2,33,white)
 for(const [y,c] of [[5.94,royal],[6.92,0x559946]])box(89,y,97,27.1,.09,33.1,c)
 for(let z=82;z<113;z+=2)box(89,7.06,z,26,.08,.08,0xa9adb0)
 board('HD 현대오일뱅크',102.57,6.42,97,11,.9,Math.PI/2,'#f6f6f4','#163866')
 board('HD 현대오일뱅크',89,6.42,113.56,11,.9,0,'#f6f6f4','#163866')
 for(const x of [68,71,74]){
  slab(x,115,2.9,5,0x337f99,.08)
  box(x,1,112.6,.8,2,.57,white)
  box(x,1.42,112.92,.54,.6,.09,royal)
 }
 // Low dividers stop short of both driveway openings.
 for(const z of [81,97,113]){
  slab(104,z,1.1,5.4,0xbebbb2,.18)
  for(let i=-2;i<=2;i++){
   box(104,.62,z+i,.12,.91,.12,frame,0,0,pole)
   box(104,.91,z+i,.13,.12,.13,white,0,0,pole)
  }
 }
 for(const z of [85,93,101,109]){
  for(const x of [81,89,97])slab(x,z,6,.12,white,.065)
 }
 for(const x of [83,95])for(const z of [85.4,92.6,101.4,108.6]){
  for(const s of [-1,1])box(x+s*.64,.52,z,.08,.74,.08,0xe4b535)
  box(x,.87,z,1.36,.09,.09,0xe4b535)
 }
 box(102,1.65,79,.65,3.3,2.3,royal)
 board('Self',102.36,2.57,79,2.22,.82,Math.PI/2,'#19449c')
 board('입구',102.36,1.42,79,2.22,.82,Math.PI/2,'#efefeb','#19449c')
 box(84,1.12,77,25,2.2,.25,white)
 for(const y of [.22,2.13])box(84,y,77,25,.24,.28,royal)
 // Restaurant's curved return faces Haneuljungang-ro, glazing faces Jayeon-daero.
 const [bx,bz,,bd,bh]=buildings.burger
 const cream=0xeadfc7,red=0xb53622,navy=0x202941
 const outline=new T.Shape()
 outline.moveTo(-10,-3.5);outline.lineTo(-10,8.5);outline.lineTo(10,8.5)
 outline.lineTo(10,-3.5);outline.quadraticCurveTo(10,-8.5,5,-8.5)
 outline.lineTo(-5,-8.5);outline.quadraticCurveTo(-10,-8.5,-10,-3.5)
 function shell(y,height,color,scale=1){
  const geo=new T.ExtrudeGeometry(outline,{depth:height,bevelEnabled:false,curveSegments:12})
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color}))
  m.rotation.x=-Math.PI/2;m.position.set(bx,y,bz);m.scale.set(scale,scale,1)
  m.castShadow=m.receiveShadow=true;group.add(m)
 }
 shell(0,bh,cream)
 shell(0,.52,0x86564b,1.003)
 for(let j=1;j<=7;j++)shell(j,.026,0xae9f8f,1.002)
 for(let j=-4;j<=4;j++)box(bx+j,4,bz+bd/2+.022,.025,7.9,.03,0xafa597)
 shell(7.94,1,red,1.012)
 for(const y of [7.86,8.95])shell(y,.1,white,1.025)
 for(const y of [1.7,5.55]){
  box(100.07,y,129,.14,2.8,13,glass)
  for(let j=0;j<=9;j++)box(100.18,y,122.5+j*1.44,.13,2.87,.095,white)
  box(100.2,y+.82,129,.13,.09,13,white)
 }
 windowGrid(90,5.4,138.62,4.6,2.6,4,2,true)
 windowGrid(90,1.44,138.6,3.1,2.84,2,1,true)
 box(90,3,139.15,5.5,.22,1.6,navy)
 board('DRIVE THRU',90,3.23,140,4.5,.52,0,'#ab291e')
 board('BURGER KING',90,8.4,138.7,9.5,.91,0,'#a42c20','#fff2cf')
 board('BURGER KING',100.26,3.56,129,10,1.06,Math.PI/2,'#eee3d2','#9e2417')
 board('DRIVE THRU',100.27,4.85,123.8,3,.83,Math.PI/2,'#312329','#ffc440')
 for(let i=0;i<4;i++)slab(75,122+i*4,5,.16,white,.07)
 for(const z of [125,130,135]){
  box(79.93,1.5,z,.2,2.2,3,navy)
  box(79.81,1.5,z,.1,1.9,2.76,glass)
 }
 for(const z of [122,125,128,131,134])box(101,.52,z,.12,1,.12,frame,0,0,pole)
 box(99,5,138,2,10,2,navy)
 const disc=document.createElement('canvas');disc.width=disc.height=384
 const c=disc.getContext('2d')
 c.fillStyle='#fff0cc';c.beginPath();c.arc(192,192,185,0,Math.PI*2);c.fill()
 c.fillStyle='#e99732'
 for(const s of [-1,1]){
  c.beginPath();c.ellipse(192,192+s*83,118,66,0,s<0?Math.PI:0,s<0?2*Math.PI:Math.PI);c.fill()
 }
 c.fillStyle='#b6250c';c.textAlign='center';c.font='900 60px sans-serif'
 c.fillText('BURGER',192,186,274);c.fillText('KING',192,246,236)
 const logo=new T.CanvasTexture(disc);logo.colorSpace=T.SRGBColorSpace
 const a=Math.PI/4
 box(100,6.6,139,3.9,8.6,.45,navy,a)
 const badge=new T.Mesh(new T.PlaneGeometry(3.3,3.3),new T.MeshBasicMaterial({map:logo,alphaTest:.5}))
 badge.position.set(100.19,8.86,139.19);badge.rotation.y=a;group.add(badge)
}
