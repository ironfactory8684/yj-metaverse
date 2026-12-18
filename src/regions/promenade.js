import * as T from '../../node_modules/three/build/three.module.js'
import {leg} from '../transport/rail.js'
import {coastPoint,restStops,trailLength} from './coast-trail.js'
import {herd,habitats} from './water-deer.js'
const {sin,cos,PI}=Math
const materials=new Map()
function finish(kind){
 if(materials.has(kind))return materials.get(kind)
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=1024
 const c=canvas.getContext('2d')
 let state=36
 const noise=()=> (state=state*16807%2147483647)/2147483647
 if(kind==='cycle'){
  c.fillStyle='#a65149';c.fillRect(0,0,512,1024)
  c.fillStyle='#f3ddc5'
  for(const x of [12,490])c.fillRect(x,0,9,1024)
  c.fillStyle='#edc664';c.fillRect(251,0,10,398)
  c.strokeStyle='#ffebe0';c.lineWidth=6
  for(let j=0;j<2;j++){
   c.save();c.translate(124+256*j,520);c.rotate(PI/2+PI*j)
   for(const x of [-53,53]){c.beginPath();c.arc(x,0,29,0,2*PI);c.stroke()}
   c.beginPath()
   for(const [x,y] of [[-53,0],[-23,-39],[30,-39],[0,0],[-53,0],[-23,-39],[-34,-53],[-11,-53]])c.lineTo(x,y)
   c.moveTo(0,0);c.lineTo(-23,-39);c.moveTo(53,0);c.lineTo(25,-55);c.lineTo(44,-55)
   c.moveTo(110,0);c.lineTo(164,0);c.lineTo(144,-18);c.moveTo(164,0);c.lineTo(144,18)
   c.stroke();c.restore()
  }
 }else if(kind==='wood'){
  c.fillStyle='#574538';c.fillRect(0,0,512,1024)
  for(let y=0;y<1024;y+=32){
   c.fillStyle=['#b68a63','#ae805b','#ac805e','#ba9067'][Math.floor(noise()*4)]
   c.fillRect(0,y,512,30)
   for(const x of [12,30,482,500]){c.fillStyle='#614d3d';c.fillRect(x,y+13,3,3)}
   for(let j=0;j<14;j++){c.fillStyle='#65381824';c.fillRect(noise()*480,y+noise()*29,noise()*210,1)}
  }
 }else{
  c.fillStyle='#847d72';c.fillRect(0,0,512,1024)
  for(let row=0;row<32;row++)for(let col=-1;col<8;col++){
   c.fillStyle=['#c6bfb4','#c2b8ab','#b8b3a9','#cdc7bb','#b5aca0'][Math.floor(noise()*5)]
   c.fillRect(col*64+row%2*32,row*32,62.6,30.6)
  }
  for(const x of [0,476])for(let y=0;y<1024;y+=64){
   c.fillStyle='#787875';c.fillRect(x,y,36,62)
   c.fillStyle='#e5dfc8';c.fillRect(x+(x?0:31),y,5,62)
  }
 }
 const pixels=c.getImageData(0,0,512,1024)
 for(let i=0;i<pixels.data.length;i+=4){
  const amount=(noise()-.5)*(kind==='cycle'?33:17)
  for(let k=0;k<3;k++)pixels.data[i+k]+=amount
 }
 c.putImageData(pixels,0,0)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
 const mat=new T.MeshStandardMaterial({map,roughness:.94,side:T.DoubleSide})
 materials.set(kind,mat);return mat
}
// Bring the cycle lane closer to the coast beyond the rail turnaround.
function cycleOffset(d){
 const t=T.MathUtils.smoothstep(d,leg,leg+60)
 return -14+7.7*t
}
function ribbon(group,o,start,end,b,width,kind,y){
 const xyz=[],uv=[],indices=[]
 const steps=Math.ceil((end-start)/2)
 for(let i=0;i<=steps;i++){
  const d=start+(end-start)*i/steps
  for(const s of [-1,1]){
   const p=coastPoint(d,(kind==='cycle'?cycleOffset(d):b)+s*width/2)
   xyz.push(p.x-o.x,y,p.z-o.z);uv.push((s+1)/2,d/(kind==='cycle'?11:kind==='wood'?5.5:7.2))
  }
  const n=2*i
  if(i)indices.push(n-2,n-1,n,n,n-1,n+1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals()
 const m=new T.Mesh(geo,finish(kind));m.receiveShadow=true;group.add(m)
}
const markers=[
 [32,'영종진  ·  레일바이크'],[386,'수목터널'],[838,'하늘구름광장'],[1046,'물놀이장  ·  카페'],
 [1190,'경관폭포'],[1690,'해안 산책로'],[2480,'송산공원'],[2805,'수변데크'],
 [3460,'염전 산책길'],[4260,'스카이데크'],[5131,'텐트캠핑장'],[6041,'인천대교 기념관']
]
export function promenade(site,segments){
 const root=site(0,0,0,()=>{})
 const update=herd(root)
 const blade=new T.ConeGeometry(.5,1,4)
 const rock=new T.DodecahedronGeometry(.5,0),bush=new T.IcosahedronGeometry(.5,0)
 for(const [from,to] of [[0,leg],[leg,trailLength]]){
  const west=from===leg
  for(let start=from;start<to;start+=144){
   const end=Math.min(to,start+144),o=coastPoint((start+end)/2)
   const section=site(o.x,o.z,0,({group,box,pole,tree,sign})=>{
    let seed=Math.floor(start)+131
    const rand=()=> (seed=seed*16807%2147483647)/2147483647
    function at(d,b){
     const p=coastPoint(d,b)
     return [p.x-o.x,p.z-o.z,PI-p.yaw]
    }
    function band(d,b,y,w,h,length,color,geo,lean=0){
     const [x,z,r]=at(d,b)
     box(x,y,z,length,h,w,color,r,lean,geo)
    }
    const deck=west&&(start<3160||start>3540&&start<4010||start>4540&&start<4980)
    ribbon(group,o,start,end,west?0:-.34,west?4.2:4.35,deck?'wood':'stone',.023)
    ribbon(group,o,start,end,cycleOffset(start),3.38,'cycle',.034)
    for(let d=start;d<end;d+=3){
     if(west){
      band(d,-18,-.18,45,.16,3.15,0x899959)
      band(d,0,-.13,4.7,.27,3.12,0x897766)
      band(d,cycleOffset(d),-.06,3.8,.16,3.12,0xaa9b8a)
      if(Math.abs(d-4296)>55){
       band(d,2.14,.54,.075,1.08,.075,0x43535c,pole)
       for(const h of [.32,.64,1.06])band(d,2.14,h,.066,.065,3.08,h>1?0x805a3c:0x82949b)
       for(let j=0;j<3;j++){
        const height=.65+rand()*.93
        band(d+rand()*2,3.5+rand()*2,-.45,2.65,height,1.8+rand(),[0x77716a,0x918679,0x6d6b64][j],rock,rand())
       }
      }
      if(d>leg+60&&d%12<3&&Math.abs(d-4296)>85&&Math.abs(d-5131)>10){
       const [x,z]=at(d,-9.5)
       tree(x,-.19,z,5+rand()*3)
      }
      if(d%36<3) {
       band(d,-4.23,2.36,.116,4.72,.116,0x384654,pole)
       band(d,-4,4.65,.86,.14,.38,0x39444a)
       band(d,-3.89,4.57,.54,.034,.27,0xffebbd)
      }
     }else if(d>22&&!(d>=1194&&d<1245)){
      // Colour bands and stylised flowers on the retaining wall.
      band(d,3.36,.5,.023,.12,3.03,0x6998a5)
      if(d%12===0){
       for(let j=0;j<6;j++){
        const a=j*PI/3
        band(d+.142*cos(a),3.32,.52+.142*sin(a),.042,.135,.18,d%24?0xf2e2a4:0xf0b0a2,bush,a)
       }
       band(d,3.29,.52,.055,.13,.13,0xe9a23e,pole)
      }
      if(d%12===0&&(d<822||d>1350&&d<2450)){
       for(const s of [-1,1])band(d+.32*s,-16.6,.73,.076,1.77,.076,0x836340,pole,-s*.36)
       band(d,-16.6,1.41,.31,.12,.31,0x534736,pole)
      }
     }
     if(!west&&(d<30||d>820&&d<1350)||west&&[4296,5131,6041].some(v=>Math.abs(d-v)<12))continue
     for(let j=0;j<5;j++){
      const b=(west?-4.05:-16.82)+rand()*.46
      band(d+rand()*3,b,.1,.67+rand()*.47,.42+rand()*.49,.83+rand()*.63,
       [0x607b3e,0x849948,0x6c873d,0x91a151][Math.floor(rand()*4)],bush,rand())
     }
    }
    // Broken clumps of grass frame the open grazing areas.
    for(const [home,edge] of habitats)if(home>=start&&home<end){
     for(let i=0;i<42;i++){
      const d=home+rand()*32-16,b=edge-rand()*8+1
      const ground=west?-.10:-.17
      for(let j=0;j<9;j++){
       const h=.19+rand()*.32
       band(d+rand()*.55,b+rand()*.48,ground+h*.42,.04,h,.058,
        [0x8d973e,0xc1b55f,0x738542][j%3],blade,rand()-.5)
      }
     }
    }
    for(const {d,b} of restStops)if(d>=start&&d<end){
     const back=west?-1:1
     for(let i=-2;i<=2;i++)band(d,b+i*.103,.51,.088,.064,2.04,0xa77850)
     for(const h of [.76,.91,1.06])band(d,b+back*.247,h,.058,.126,2.04,0x93653e)
     for(const s of [-1,1]){
      band(d+s*.78,b,.25,.42,.49,.079,0x3e4e54)
      band(d+s*.78,b+back*.25,.79,.07,.73,.07,0x3e4e54)
     }
    }
    for(const [d,name] of markers)if(d>=start&&d<end){
     const b=west?-3.85:2.62
     band(d,b,1.32,.105,2.64,.105,0x394a4f,pole)
     const [x,z,r]=at(d,b)
     for(const s of [1,-1])sign(name,x+s*.066*cos(r),2.21,z-s*.066*sin(r),2.17,.46,r+s*PI/2)
     if(west&&(d===5131||d===6041)){
      const len=d===5131?83:68
      band(d,-len/2,.003,len,.029,3.3,0xc6b79c)
     }
    }
   })
   segments.push([o,section])
  }
 }
 return update
}
