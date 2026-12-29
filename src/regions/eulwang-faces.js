import * as T from 'three'

// Profiles are in metres relative to eye level. Width, front and back
// radii vary independently so the chin and forehead work in profile too.
const skull=[
 [-.112,.006,.054,.002],[-.105,.031,.076,.015],[-.084,.055,.084,.062],
 [-.054,.073,.088,.088],[-.025,.082,.087,.101],[0,.083,.086,.107],
 [.036,.085,.092,.108],[.075,.081,.087,.098],[.105,.064,.07,.078],
 [.124,.035,.041,.048],[.131,.002,.002,.003]
]
const {sin,cos,PI,exp}=Math
const gauss=(x,y)=>exp(-x*x-y*y)
const cache=new Map()
const colors=[0xe4ac87,0xf1c09d,0xcf906b,0xe9b58d,0xf4c7a6,0xd39c78]
export function identity(index,staff){
 const child=!staff&&[6,10,15].includes(index)
 const senior=staff?[2,8,10].includes(index):[3,11,14].includes(index)
 const male=!staff&&[0,3,5,8,10,12,14].includes(index)
 const n=index+(staff?21:0)
 const skin=colors[n%6]
 return {n,child,senior,male,skin,chin:child?.77:male?1.11:.89+.13*sin(n),eyes:.347+.035*cos(n*4),nose:child?.009:.015+.005*sin(n*3.4),smile:staff||n%3===1}
}
function portrait(f,hair){
 const {child,male,senior,n,eyes,smile}=f
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=384
 const c=canvas.getContext('2d')
 c.fillStyle='#'+f.skin.toString(16);c.fillRect(0,0,768,384)
 c.translate(384,207)
 function oval(x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fill()
 }
 function arc(x,y,w,h,width,color){
  c.strokeStyle=color;c.lineWidth=width;c.lineCap='round'
  c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x,y+h,x+w,y);c.stroke()
 }
 const brown='#512d23',eye=eyes*768/(2*PI),size=child?1.19:senior?.84:.96+.09*cos(n)
 for(const s of [-1,1]){
  c.save();c.scale(s,1)
  const g=c.createRadialGradient(64,46,2,64,46,42)
  g.addColorStop(0,child?'#dc4d4659':'#af372d36');g.addColorStop(1,'#ac443400')
  c.fillStyle=g;c.fillRect(18,3,92,90)
  oval(eye,2,27,15,'#74382b1c')
  c.save();c.translate(eye,0);c.rotate(.095*sin(n*5)-.046)
  c.scale(.94+.1*cos(n),size)
  c.beginPath();c.moveTo(-20,1);c.quadraticCurveTo(0,-18,21,-2);c.quadraticCurveTo(0,15,-20,1)
  c.fillStyle='#ffede0';c.fill()
  c.save();c.clip()
  oval(-1,-1,9.1,10,'#271918');oval(-1,0,7,8,'#684232');oval(-1,-1,5,7,'#18151a')
  oval(-3*s,-4,2.25,2.25,'#fff');c.restore()
  arc(.5,-1,20,-16,male?2.1:3.4,'#37221e')
  arc(1,-7,17,-14,1.45,'#693a2c83')
  c.restore()
  arc(eye+2,-21+sin(n)*3,24,male?-7:-14,male?7:4.5,senior?'#685651':'#422820')
  if(senior){
   arc(eye,11,18,8,1.7,'#6a392b80')
   for(let j=0;j<3;j++)arc(eye+27,1+j*4,6,2,1,'#69362a73')
   arc(44,79,5,-24,1.5,'#733c2b65')
  }
  oval(10,53,4,2,'#683a2bb0')
  c.restore()
 }
 if(senior)for(let y=-57;y< -30;y+=9)arc(0,y,46,-6,1.5,'#89483154')
 if(male&&!child&&n%4!==1){
  const beard=c.createLinearGradient(0,85,0,165)
  beard.addColorStop(0,'#33262200');beard.addColorStop(1,senior?'#55494480':'#32201b86')
  c.fillStyle=beard;c.fillRect(-133,83,266,108)
  for(let i=0;i<980;i++){
   const x=sin(i*827)*106,y=118+sin(i*13)*49
   if(y>103-x*x*.004)oval(x,y,.78,1.15,senior?'#fffaf042':'#412e2970')
  }
  arc(0,74,29,-12,senior?4:6,senior?'#85776d':'#694534')
 }
 for(const side of [-1,1]){
  oval(side*12,44,6,9,'#9b503324')
  arc(side*13,49,6,5,1.6,'#833b2966')
 }
 const lip=male||child?'#9c554a':'#b14d49',w=child?20:27+5*cos(n)
 arc(0,smile?80:86,w,smile?13:4,male?6:9,lip)
 arc(0,smile?78:84,w,smile?13:4,2.1,brown)
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace
 const geo=new T.BufferGeometry(),xyz=[],uv=[],idx=[],locks=[]
 const rows=56,cols=72
 for(let j=0;j<=rows;j++){
  const v=j/rows,y=-.112+v*.243
  let k=1
  while(k<skull.length-1&&skull[k][0]<y)k++
  const a=skull[k-1],b=skull[k],t=(y-a[0])/(b[0]-a[0])
  const r=i=>a[i]+t*(b[i]-a[i])
  for(let i=0;i<=cols;i++){
   const u=i/cols,q=(u-.5)*2*PI,front=Math.max(0,cos(q))
   const x=r(1)*sin(q)*(1+(f.chin-1)*gauss(0,(y+.086)/.041))
   const cheek=gauss((Math.abs(q)-.55)/.34,(y+.032)/.029)
   const z=cos(q)*(cos(q)>0?r(2):r(3))+
    f.nose*(gauss(q/.15,(y+.029)/.014)+.63*gauss(q/.115,(y+.008)/.032))+
    (child?.009:.004)*cheek-.004*gauss((Math.abs(q)-eyes)/.23,y/.012)
   xyz.push(x,y,z);uv.push(u,v)
   if(!i||!j)continue
   const end=j*(cols+1)+i,start=end-cols-1
   const list=[start-1,start,end,start-1,end,end-1]
   idx.push(...list)
   if(j>15)locks.push(...list)
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals()
 const head=new T.Mesh(geo,new T.MeshStandardMaterial({map:texture,roughness:.76}))
 const crop=geo.clone();crop.setIndex(locks)
 // Resample each meridian between the individual hairline and crown.
 const points=crop.attributes.position
 for(let i=0;i<=cols;i++){
  const q=(i/cols-.5)*PI*2,F=Math.max(0,cos(q))
  const edge=male?-.043+.119*F**.55+.009*sin(q*5+n):-.076+.143*F**1.8+.017*sin(q*3+n)
  const start=Math.max(1,rows*(edge+.112)/.243)
  for(let j=15;j<=rows;j++){
   const f=start+(rows-start)*(j-15)/(rows-15)
   const k=Math.min(Math.floor(f),rows-1),p=k*(cols+1)+i
   const sample=d=>T.MathUtils.lerp(xyz[p*3+d],xyz[(p+cols+1)*3+d],f-k)
   const puff=1+.022*sin(24*q+f*.11)+.016*cos(13*q-f*.2)
   points.setXYZ(j*(cols+1)+i,sample(0)*puff,sample(1),sample(2)*puff)
  }
 }
 crop.computeVertexNormals()
 const cap=new T.Mesh(crop,new T.MeshStandardMaterial({color:hair,roughness:.8}))
 cap.scale.set(1.085,1.09,1.085);head.add(cap)
 return head
}
export function customFace(parent,f,hair){
 if(!cache.has(f.n))cache.set(f.n,portrait(f,hair))
 const head=cache.get(f.n).clone()
 head.scale.set(f.child?1.21:1+.063*sin(f.n*3),f.child?1.07:1+.06*cos(f.n),1)
 parent.add(head)
}
