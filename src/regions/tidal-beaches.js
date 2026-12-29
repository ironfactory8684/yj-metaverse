import {floatingParts} from '../ocean/floating.js'
import {terrainHeight} from '../terrain/elevation.js'
import {towerX,towerZ,cableY,launch,span} from './zipline.js'
import * as T from '../../node_modules/three/build/three.module.js'
import {foreshore} from './beaches.js'
import {seaWalk,huts,relief,hanaShore} from './south.js'

const ivory=0xf4f1df,blue=0x22578f,red=0xd54236,steel=0x696f71
export function eulwangDetails(group,put,rnd,sign,ball){
 const canopy=new T.ConeGeometry(1,.49,16,1,true)
 const ring=new T.TorusGeometry(.41,.133,8,26)
 const stripe=new T.ConeGeometry(1.002,.49,2,1,true,0,Math.PI/4)
 // Folding beach chairs face west. Keep a gap down the centre of each mat.
 function chair(x,z,c){
  for(const side of [-1,1]){
   for(const tilt of [-.71,.71])put(x,.24,z+side*.31,.74,.038,.042,ivory,0,undefined,tilt)
   put(x+.36,.69,z+side*.31,.86,.044,.045,ivory,0,undefined,1.23)
  }
  for(let k=-2;k<=2;k++){
   const cloth=k%2?ivory:c
   put(x,.435,z+k*.116,.61,.035,.116,cloth)
   put(x+.37,.76,z+k*.116,.77,.038,.116,cloth,0,undefined,1.23)
  }
 }
 for(let j=0;j<53;j++){
  if(j%12===0||j===27)continue
  const z=4702+j*5.45,x=-11286-Math.max(0,4787-z)**2*.0046-Math.max(0,z-4890)*.21+rnd()*.9
  const c=j%7<4?blue:red
  put(x,1,z,.053,2.45,.053,steel)
  put(x,2.12,z,1.83,1.4,1.83,c,0,canopy)
  if(j%3===1)for(let k=0;k<4;k++)put(x,2.12,z,1.83,1.4,1.83,ivory,k*Math.PI/2,stripe)
  for(let k=0;k<16;k++){
   const a=k*Math.PI/8
   put(x+1.79*Math.sin(a),1.75,z+1.79*Math.cos(a),.71,.14,.041,k%4?c:ivory,-a)
  }
  put(x+.4,-.027,z+.56,1.87,.018,1.85,0x997e61,0,ball)
  put(x,2.47,z,.12,.13,.12,ivory,0,ball)
  put(x,.009,z,2.6,.024,2.3,j%2?0xab8963:0xb69877)
  if(j%4!==0){
   chair(x-.39,z-.72,c)
   if(j%3)chair(x-.39,z+.72,c)
   put(x+.65,.22,z-.61,.61,.4,.44,0x397498)
   put(x+.65,.45,z-.61,.64,.083,.47,ivory)
  }
  if(j%6===1)for(let k=0;k<4;k++)put(x+2.66,.53,z+k*.32,1,1,1,k%3?0xffc22d:0x183952,0,ring)
 }
 for(const z of [4772,4870]){
  const x=-11268
  for(const u of [-2,2])for(const v of [-2,2])put(x+u,1.27,z+v,.075,2.94,.075,ivory)
  put(x,3.09,z,3.19,2.8,3.19,ivory,Math.PI/4,new T.ConeGeometry(1,.49,4))
  put(x,2.39,z,4.52,.23,4.52,ivory)
  put(x,2.13,z,1.98,.43,4.12,blue)
  sign(x-1,2.13,z,3.8,.42,-Math.PI/2,'수상 안전 관리','#194579')
 }
 trees(group,rnd,[
  [-11350,4591,80,22,90],[-11200,4690,15,62,68],[-11320,5087,44,26,85]
 ])
 // Hotel at the northern end of the arc.
 const x=-11368,z=4627
 put(x,14,z,58,28.5,16,0xcfc8bb)
 for(let i=0;i<8;i++){
  put(x,2.1+3.26*i,z+8.1,56,2.52,.28,0x446071)
  put(x,3.48+3.26*i,z+8.34,57,.19,.84,ivory)
 }
 for(let i=-9;i<=9;i++)put(x+i*3,13.35,z+8.32,.19,26.94,.39,ivory)
}

// Asymmetrical, cleft summit and tilted layers of Seonnyeobawi.
function seaStack(scene,rnd){
 const vertices=[],colors=[],faces=[]
 function pillar(cx,cz,rings){
  const n=11
  for(let j=0;j<rings.length;j++){
   const [y,r,lean]=rings[j]
   for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,v=vertices.length/3,radius=r*(.87+.21*rnd())
    vertices.push(cx+radius*Math.cos(a),y+.17*Math.sin(a*3)+.16*radius*Math.sin(a),cz+lean+radius*Math.sin(a))
    colors.push(...new T.Color(j%3?0x886b55:0x695244).multiplyScalar(.68+.55*rnd()).toArray())
    if(j){
     const u=i===0?v+n-1:v-1
     faces.push(u-n,u,v,v,v-n,u-n)
    }
   }
  }
 }
 pillar(0,0,[[-1,3.65,0],[1,2.96,-.25],[1.2,2.83,-.26],[3.3,2.19,-.49],[3.5,2.02,-.46],[5,1.5,-.63],[6.2,.96,-.56],[6.5,.85,-.62],[6.7,0,-.61]])
 pillar(-.17,-.79,[[5.2,.72,0],[6.4,.73,.08],[7.58,.91,.47],[8.05,.63,.36],[8.27,0,.23]])
 pillar(.25,-1.25,[[5.54,.54,0],[6.6,.56,-.31],[7.53,.55,-.44],[7.81,0,-.37]])
 pillar(-1.3,2,[[-.73,2.55,0],[1.4,1.87,.22],[2.33,1.48,-.56],[4.4,.54,-1.11],[4.7,0,-1.17]])
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(faces)
 const rock=new T.MeshStandardMaterial({flatShading:true,vertexColors:true,side:T.DoubleSide,roughness:.96})
 rock.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 localStone;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localStone=position;')
  s.fragmentShader='varying vec3 localStone;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 p=localStone;
   float seam=p.y*3.4-p.z*1.44+.09*sin(p.x*14.)+.12*sin(p.z*23.);
   float grit=fract(sin(dot(floor(p*65.),vec3(12.9898,78.233,43.82)))*43758.);
   diffuseColor.rgb*=(.75+.49*grit)*(.5+.5*smoothstep(0.,.11,abs(sin(seam))));
  `)
 }
 const mesh=new T.Mesh(g,rock)
 mesh.position.set(-10877,0,5473);mesh.castShadow=true;scene.add(mesh)
}
export function southBeaches(scene,put,rnd,stone,ball,block){
 foreshore(scene,false,rnd,[
  [-10900,5434,-10862,5410],[-10880,5466,-10830,5399],[-10870,5477,-10805,5429],
  [-10815,5502,-10765,5461],[-10787,5535,-10745,5517],[-10764,5577,-10739,5569]
 ],17)
 trees(scene,rnd,[
  [-8020,12028,56,115,230],[-8052,12149,38,44,92],[-7971,11439,22,59,94],[-7922,11577,27,71,110],[-7893,11695,15,90,87],
  [-10883,5421,15,13,45],[-10774,5422,18,14,36],[-10704,5561,23,27,52]
 ])
 for(let i=0;i<160;i++){
  const z=11925+240*rnd(),x=-8050-(z-11925)*.26+12*rnd()
  const h=1+rnd()*6
  put(x,-.8,z,h*1.1,h,h*.88,i%2?0x82614f:0x695144,rnd()*3,stone,rnd()*.5)
 }
 seaStack(scene,rnd)
 for(let i=0;i<580;i++){
  const a=rnd()*6.28,r=rnd()*26,b=.12+rnd()**3*1.4
  put(-10877+Math.cos(a)*r,-.27-r*.017,5473+Math.sin(a)*r,b*1.2,b*.83,b,[0x56483e,0x6b5845,0x393632,0x84796c][i%4],a,stone,rnd()*.45)
 }
 const boats=floatingParts(scene,block)
 for(let i=0;i<3;i++){
  const x=-10916-i*11,z=5464-i*8
  boats.put(x,-1.42,z,4.9,.99,1.64,0x254750,.3,ball)
  boats.put(x,-.85,z,8,.45,2.93,ivory,.3)
  boats.put(x,.03,z,2,1.48,2,0x637984,.3)
  boats.put(x,.81,z,2.5,.15,2.48,i%2?red:blue,.3)
  boats.put(x,1.49,z,.064,2.35,.064,steel)
 }
 boats.finish()
 foreshore(scene,true,rnd,hanaShore,205)
 for(const [i,[x,z]] of huts.entries()){
  const trim=[0x4b93ab,0x8e9c78,0xb49c75][i%3]
  for(const dx of [-2,2])for(const dz of [-2,2])put(x+dx,.3,z+dz,.19,1,.19,steel)
  put(x,1.92,z,5.6,2.45,5.7,ivory)
  for(let j=-10;j<=10;j++)put(x-2.82,1.93,z+j*.264,.055,2.38,.25,trim)
  for(const s of [-1,1]){
   put(x-2.9,1.85,z+s*.62,.13,2.17,1.23,ivory)
   put(x-2.98,2.09,z+s*.62,.06,1.52,1.08,0x939d9b)
   put(x,3.34,z+s*1.53,3.16,.14,6.55,trim,Math.PI/2,block,-s*.15)
   put(x-3.04,.41,z+s*1.35,.084,.9,.08,steel)
  }
  for(let j=0;j<4;j++)put(x-3.03-j*.28,.68-j*.17,z,.38,.14,1.44,0x86664d)
 }
 hanaWalk(put,block)
}

function hanaWalk(put,block){
 const blueFrame=0x2675a5,x=towerX,z=towerZ
 for(const s of [-1,1])for(const t of [-1,1]){
  put(x+3*s,11,z+3*t,.29,22.3,.29,blueFrame)
  for(let i=0;i<6;i++){
   const angle=i%2?.5:-.5
   put(x,1.65+3.3*i,z+3*t,6.85,.16,.18,blueFrame,0,block,angle)
   put(x+3*s,1.65+3.3*i,z,6.85,.16,.18,blueFrame,Math.PI/2,block,angle)
  }
 }
 for(let i=0;i<=6;i++)put(x,i*3.3,z,6.24,.19,i===6?6.24:.24,blueFrame)
 for(let i=0;i<6;i++){
  const dir=i%2?1:-1
  for(let j=0;j<16;j++)put(x+dir*(j-7.5)*.32,3.3*i+(j+.5)*3.3/16,z+dir*.97,.34,.14,1.79,0x517889)
  put(x+dir*2.72,3.3*(i+1),z,.8,.12,4.1,blueFrame)
 }
 put(x,22.18,z,7.45,.34,7.45,blueFrame)
 put(x,19.77,z+4.03,6.2,.18,2.1,blueFrame)
 put(x,21.87,z+3,.18,.22,6.3,steel,Math.PI/2)
 for(const s of [-1,1]){
  const u=x+1.5*s
  put(u,21.75,z+4,.052,.052,2.1,steel)
  for(let i=0;i<42;i++){
   const a=i*span/42,b=(i+1)*span/42,h=cableY(a),k=cableY(b)
   put(u,(h+k)/2,launch+(a+b)/2,Math.hypot(b-a,k-h)+.012,.046,.046,0x393937,Math.PI/2,block,Math.atan2(k-h,b-a))
  }
  put(u,2.19,launch+span+2,.05,.05,4,steel)
  put(x+3*s,1.15,launch+span+4,.21,2.5,.21,blueFrame)
  put(x+3*s,.64,launch+span+4,.33,1.33,.33,0xe6782d)
 }
 put(x,2.25,launch+span+4,6.26,.18,.18,blueFrame)
 put(x,.036,launch+span,5.8,.13,3.6,0x347d96)
 for(let i=1;i<seaWalk.length;i++){
  const [a,b]=seaWalk[i-1],[c,d]=seaWalk[i],angle=Math.atan2(d-b,c-a),length=Math.hypot(c-a,d-b)
  function piece(u,h,v,w,l,depth,color,roll){
   put(a+u*Math.cos(angle)-v*Math.sin(angle),h,b+u*Math.sin(angle)+v*Math.cos(angle),w,l,depth,color,angle,block,roll)
  }
  const n=Math.ceil(length/.24)
  for(let j=0;j<n;j++)piece((j+.5)*length/n,-.076,0,length/n-.006,.15,3.25,j%4?0x946b4d:0x846047)
  piece(length/2,-.27,0,length+1,.28,3.28,steel)
  for(const side of [-1,1]){
   for(const h of [.25,.52,.79,1.09])piece(length/2,h,side*1.55,length+.55,h>1?.105:.044,.087,h>1?0x865e41:0xd0d4d2)
   const count=Math.ceil(length/2)
   for(let j=0;j<count;j++){
    piece(j*length/count,.5,side*1.55,.09,1.22,.09,steel)
    if(j%3===0)piece(j*length/count,-1.37,side*1.24,.29,2.6,.29,steel)
   }
  }
 }
}


function trees(parent,rnd,groves){
 const texture=new T.TextureLoader().load('assets/textures/tree.webp')
 texture.colorSpace=T.SRGBColorSpace
 for(const [x,z,w,d,count] of groves){
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshLambertMaterial({map:texture,alphaTest:.48,side:T.DoubleSide}),count*2)
  const o=new T.Object3D()
  for(let i=0;i<count;i++){
   const a=rnd()*Math.PI*2,r=Math.sqrt(rnd()),h=6+9*rnd()
   const u=x+Math.cos(a)*w*r,v=z+Math.sin(a)*d*r
   o.position.set(u,Math.max(relief(u,v),terrainHeight(u,v))+h*.47,v);o.scale.set(h,h,1)
   for(let j=0;j<2;j++){
    o.rotation.y=a+j*Math.PI/2;o.updateMatrix()
    mesh.setMatrixAt(i*2+j,o.matrix)
    mesh.setColorAt(i*2+j,new T.Color(i%2?0xa4bf90:0xd8d79c))
   }
  }
  parent.add(mesh)
 }
}
