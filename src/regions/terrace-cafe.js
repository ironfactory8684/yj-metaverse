import * as T from 'three'

// Sea side of the 바다앞테라스 building, March 2026 street view from the pier.
// Plank-clad decks stop at different depths, so each floor looks past the next.
// The enclosed floors end at wall; decks reach out to the values in edges.
export const wall=-30
const edges=[-37,-34,-34.9,-32.3,-33.6],storey=3.55,first=4.6

export function terraceCafe(group,box,sign,windowRow,[a,b,l]){
 const plank=0x82776f,groove=0x695f59,band=0xc9c1b7,steel=0x5c666b,dark=0x2b2d31
 const x=(a+b)/2,w=b-a,panes=[]
 const pane=(u,y,z,width,height,turn=0)=>panes.push([u,y,z,width,height,turn])

 // Ground floor fills the plot up to the harbour road.
 box(x,first/2-.1,(wall+l)/2,w,first,wall-l,0x55504c)
 windowRow(x,1.75,l-.05,w-.6,2.9,Math.PI,1,3)
 for(let u=a+.4;u<b;u+=1.1)box(u,1.75,l-.1,.08,2.95,.12,dark)

 for(const [k,edge] of edges.entries()){
  const y=first+k*storey,depth=wall-edge,roof=k===edges.length-1
  // Deck, deep fascia on three sides and the lit soffit under it.
  box(x,y-.12,(wall+edge)/2,w,.24,depth,0xa59b90)
  box(x,y-.3,edge,w+.3,1.1,.24,plank)
  for(const s of [-1,1])box(x+s*(w/2+.03),y-.3,(wall+edge)/2,.24,1.1,depth,plank)
  for(let j=-1;j<=1;j++){
   box(x,y-.3+j*.28,edge-.125,w+.3,.025,.02,groove)
   for(const s of [-1,1])box(x+s*(w/2+.155),y-.3+j*.28,(wall+edge)/2,.02,.025,depth,groove)
  }
  if(k)for(let u=a+2;u<b;u+=4)box(u,y-.86,edge+.7,.3,.03,.3,0xffe6b4)
  // Frameless glass rail with slim posts.
  pane(x,y+.78,edge+.03,w,1.05)
  for(const s of [-1,1])pane(x+s*(w/2),y+.78,(wall+edge)/2,depth,1.05,Math.PI/2)
  for(let u=a;u<=b+.01;u+=w/18)box(u,y+.78,edge,.05,1.08,.05,steel)
  // Pale side bands and fins continue around the enclosed floors.
  for(const s of [-1,1]){
   const side=x+s*(w/2+.12)
   box(side,y-.3,(wall-12)/2,.26,1.1,-12-wall,band)
   if(!roof)for(let z=wall+.5;z<-12.3;z+=1.2)box(side,y+storey/2,z,.24,storey-1.1,.1,band)
  }
  if(roof)continue
  // Tables stay near the rail and planters break up the two widest decks.
  for(let u=a+2.2+k%2;u<b-1;u+=4.6){
   const z=edge+1.25
   box(u,y+.72,z,.8,.05,.8,0xe9e4da);box(u,y+.36,z,.08,.7,.08,dark)
   for(const s of [-1,1]){
    box(u+s*.8,y+.43,z,.46,.06,.46,0xb9824a);box(u+s*1.01,y+.72,z,.05,.55,.46,0xb9824a)
    for(const d of [-.18,.18])box(u+s*.8,y+.2,z+d,.4,.4,.04,dark)
   }
  }
  if(k===0||k===2)for(let u=a+4.5;u<b-1;u+=4.6){
   box(u,y+.28,edge+.5,1.1,.55,.5,0x4a4540)
   for(let j=0;j<7;j++)box(u-.42+j*.14,y+.85+.12*(j%3),edge+.5+.1*Math.sin(j*4),.24,.8,.06,j%2?0x4d6f42:0x3f5c38,j*1.3,.35*Math.sin(j*3))
  }
 }
 sign('바다앞테라스',x+5,first+storey-.3,edges[1]-.16,7,.86,'#d8d4cb','#4b5052',Math.PI)

 // Roof deck: rail around the front, parasols and tables over the sea edge.
 const top=first+storey*4,sea=edges[4]
 const cone=new T.ConeGeometry(1.7,.5,8),linen=new T.MeshStandardMaterial({color:0xd9cfbd,roughness:.9})
 const parasols=new T.InstancedMesh(cone,linen,5),m=new T.Matrix4()
 for(let i=0;i<5;i++){
  const u=a+3+i*5.2,z=sea+1.9
  parasols.setMatrixAt(i,m.makeTranslation(u,top+2.55,z))
  box(u,top+1.25,z,.07,2.5,.07,dark);box(u,top+.72,z,1,.05,1,0xe9e4da)
  for(const s of [-1,1])box(u+s*.95,top+.43,z,.46,.06,.46,0xb9824a)
 }
 parasols.castShadow=true;group.add(parasols)

 const clear=new T.MeshStandardMaterial({color:0xa9cdd0,transparent:true,opacity:.34,roughness:.12,depthWrite:false,side:T.DoubleSide})
 const rails=new T.InstancedMesh(new T.PlaneGeometry(),clear,panes.length),o=new T.Object3D()
 for(const [i,[u,y,z,width,height,turn]] of panes.entries()){
  o.position.set(u,y,z);o.rotation.set(0,turn,0);o.scale.set(width,height,1);o.updateMatrix()
  rails.setMatrixAt(i,o.matrix)
 }
 group.add(rails)
}
