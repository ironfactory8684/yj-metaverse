import * as T from 'three'

// Sea side of 더 테라스 프라자. Every deck is skewed the opposite way to the one
// below, so its edge is [west end, east end] of the deck. Photo and street view.
export const wall=-30
const edges=[[-37,-37],[-36.6,-32.6],[-32.4,-36.8],[-36.2,-32.2],[-32.4,-35.6]],storey=3.55,first=4.6

export function terraceCafe(group,box,sign,windowRow,[a,b,l]){
 const granite=0x8f8984,joint=0x716c68,band=0xc9c1b7,steel=0x9fb0b2,dark=0x2b2d31,brown=0x6d3a24
 const x=(a+b)/2,w=b-a,panes=[]
 const slabs=new T.MeshStandardMaterial({color:0x4d4f54,roughness:.8})

 // Ground floor fills the plot up to the harbour road.
 box(x,first/2-.1,(wall+l)/2,w,first,wall-l,0x55504c)
 windowRow(x,1.75,l-.05,w-.6,2.9,Math.PI,1,3)
 // Granite entrance bay with glass doors standing open.
 for(const s of [-1,1]){
  box(x+3+s*2,1.75,l-.14,1.3,3.4,.3,0x8b949b)
  box(x+3+s*1.18,1.3,l-.42,.07,2.5,.75,dark)
  box(x+3+s*2,2.2,l-.34,.16,.5,.12,dark)
 }
 box(x+3,1.4,l-.12,2.6,2.75,.1,0x17191c)

 for(const [k,[za,zb]] of edges.entries()){
  const y=first+k*storey,roof=k===edges.length-1
  const mid=(za+zb)/2,len=Math.hypot(w,zb-za),turn=-Math.atan2(zb-za,w)
  // Offsets along the skewed edge and outwards from it.
  const at=(s,out=0)=>[x+s*Math.cos(turn)-out*Math.sin(turn),mid-s*Math.sin(turn)-out*Math.cos(turn)]
  const edge=(s,out,yy,ww,h,d,c)=>{const [u,z]=at(s,out);box(u,yy,z,ww,h,d,c,turn)}
  const shape=new T.Shape([[a,-wall],[b,-wall],[b,-zb],[a,-za]].map(p=>new T.Vector2(...p)))
  const slab=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.3,bevelEnabled:false}),slabs)
  slab.rotation.x=-Math.PI/2;slab.position.y=y-.42;slab.castShadow=slab.receiveShadow=true;group.add(slab)
  edge(0,0,y-.3,len+.2,1.25,.26,granite)
  edge(0,.14,y-.3,len+.2,.025,.02,joint)
  for(let s=-len/2+1.3;s<len/2;s+=1.3)edge(s,.14,y-.3,.025,1.25,.02,joint)
  for(let s=-len/2+2;s<len/2;s+=2.6)edge(s,-.8,y-.44,.22,.05,.22,0xffe6b4)
  // Glass rail held by a slim top bar and posts.
  panes.push([...at(0,.02),y+.86,len,1.05,turn])
  edge(0,.02,y+1.3,len,.045,.045,steel)
  for(let s=-len/2;s<=len/2+.01;s+=len/16)edge(s,.02,y+.84,.05,1.1,.05,steel)
  for(const [u,z] of [[a,za],[b,zb]]){
   const d=wall-z,c=(wall+z)/2
   box(u,y-.3,c,.26,1.25,d,granite);box(u,y+1.3,c,.045,.045,d,steel)
   panes.push([u,c,y+.86,d,1.05,Math.PI/2])
  }
  // Pale side bands and fins continue around the enclosed floors.
  for(const s of [-1,1]){
   const side=x+s*(w/2+.12)
   box(side,y-.3,(wall-12)/2,.26,1.1,-12-wall,band)
   if(!roof)for(let z=wall+.5;z<-12.3;z+=1.2)box(side,y+storey/2,z,.24,storey-1.1,.1,band)
  }
  if(roof)continue
  for(let s=-w/2+2.2+k%2;s<w/2-1;s+=4.6){
   edge(s,-1.4,y+.72,.8,.05,.8,0xe9e4da);edge(s,-1.4,y+.36,.08,.7,.08,dark)
   for(const n of [-1,1]){edge(s+n*.8,-1.4,y+.43,.46,.06,.46,0xb9824a);edge(s+n*1.01,-1.4,y+.72,.05,.55,.46,0xb9824a)}
  }
  if(k)for(let s=-w/2+4.5;s<w/2-1;s+=6.9){
   edge(s,-.5,y+.26,.7,.5,.5,0x4a4540)
   for(let j=0;j<6;j++){const [u,z]=at(s-.26+j*.1,-.5+.1*Math.sin(j*4));box(u,y+.8+.12*(j%3),z,.22,.8,.06,j%2?0x4d6f42:0x3f5c38,j*1.3,.35*Math.sin(j*3))}
  }
 }
 // Tenants, from the directory by the door and the plates on each deck.
 const plate=(k,s,text,ww,h,bg,fg,sub)=>{
  const [za,zb]=edges[k],turn=-Math.atan2(zb-za,w)
  const u=x+s*Math.cos(turn)-.24*Math.sin(turn),z=(za+zb)/2-s*Math.sin(turn)-.24*Math.cos(turn)
  sign(text,u,first+k*storey-.3,z,ww,h,bg,fg,Math.PI+turn,sub)
 }
 plate(0,3.4,'더 테라스 프라자',5.2,.8,'#8f8984','#1e1f21')
 plate(0,-5,'바다앞 꼬막집',3.6,.62,'#6d3a24','#f3e4d2')
 plate(0,10.6,'바다앞 라면집',3.6,.62,'#6d3a24','#f3e4d2')
 plate(1,1,'바다앞농장',9,1.6,'#dcd5c8','#5f686c','ocean view desserts cafe')
 plate(2,-.5,'cafe onhwa',7,1.3,'#c98f86','#f7efe4')
 plate(3,.5,'바다앞테이블',6.6,1.25,'#cfc4b6','#5f666a','OCEAN VIEW RESTAURANT')
 plate(4,-.5,'바다앞테라스',7,1.2,'#7d848a','#eef2f4','ocean view bakery & cafe')
 // Net bags of cockles piled by the 꼬막집 door.
 for(let r=0;r<4;r++)for(let j=0;j<5-r;j++)box(x-6+(j-(4-r)/2)*.82,.2+r*.33,l-1,.78,.33,.6,(j+r)%2?0x77756f:0x8b8983,.12*Math.sin(j*3+r),.05*Math.sin(j*5+r))

 // Roof deck parasols behind the top rail.
 const top=first+storey*4
 const cone=new T.ConeGeometry(1.7,.5,8),linen=new T.MeshStandardMaterial({color:0xd9cfbd,roughness:.9})
 const parasols=new T.InstancedMesh(cone,linen,5),m=new T.Matrix4()
 for(let i=0;i<5;i++){
  const u=a+3+i*5.2
  parasols.setMatrixAt(i,m.makeTranslation(u,top+2.55,-31.2))
  box(u,top+1.25,-31.2,.07,2.5,.07,dark);box(u,top+.72,-31.2,1,.05,1,0xe9e4da)
 }
 parasols.castShadow=true;group.add(parasols)

 const clear=new T.MeshStandardMaterial({color:0xa9cdd0,transparent:true,opacity:.34,roughness:.12,depthWrite:false,side:T.DoubleSide})
 const rails=new T.InstancedMesh(new T.PlaneGeometry(),clear,panes.length),o=new T.Object3D()
 for(const [i,[u,z,y,width,height,turn]] of panes.entries()){
  o.position.set(u,y,z);o.rotation.set(0,turn,0);o.scale.set(width,height,1);o.updateMatrix()
  rails.setMatrixAt(i,o.matrix)
 }
 group.add(rails)
}
