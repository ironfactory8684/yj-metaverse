import * as T from '../../node_modules/three/build/three.module.js'

// Published figures: kerb dimensions in mm, output, 0-100 km/h, top speed (BMW press data).
// `shape` gives the profile as fractions or metres: bonnet, roof and tail stations.
export const models=[
 {key:'m4',name:'M4 Competition',type:'쿠페 · 직렬 6기통 트윈터보',size:[4801,1887,1398,2857],hp:530,zero:3.5,top:250,paint:0xffbe00,kidney:'tall',m:true,doors:2,
  shape:{front:.83,sh:.97,cowl:-.80,roof:[-.02,.72],tail:1.86,kink:1.28,deck:1.03}},
 {key:'m5',name:'M5',type:'세단 · V8 플러그인 하이브리드',size:[5096,1970,1510,3006],hp:727,zero:3.5,top:250,paint:0x0a3024,kidney:'wide',m:true,doors:4,
  shape:{front:.90,sh:1.03,cowl:-.93,roof:[-.10,.93],tail:2.02,kink:1.55,deck:1.10}},
 {key:'m2',name:'M2',type:'컴팩트 쿠페 · 직렬 6기통 트윈터보',size:[4580,1887,1403,2747],hp:480,zero:4,top:250,paint:0x0a5fb4,kidney:'box',m:true,doors:2,
  shape:{front:.80,sh:.96,cowl:-.77,roof:[-.02,.72],tail:1.73,kink:1.22,deck:1.04}},
 {key:'x5m',name:'X5 M Competition',type:'SUV · V8 트윈터보',size:[4948,2015,1762,2972],hp:625,zero:3.9,top:250,paint:0x86000a,kidney:'wide',m:true,doors:4,suv:true,
  shape:{front:.90,sh:1.13,cowl:-.98,roof:[-.22,1.78],tail:2.24,kink:1.86,deck:1.17}},
 {key:'i5',name:'i5 M60 xDrive',type:'세단 · 순수 전기',size:[5060,1900,1505,2995],hp:601,zero:3.8,top:230,paint:0xe9ecee,kidney:'wide',electric:true,doors:4,
  shape:{front:.90,sh:1.02,cowl:-.93,roof:[-.10,.93],tail:2.02,kink:1.55,deck:1.09}},
 {key:'x2',name:'X2 M35i xDrive',type:'쿠페형 SAC · 4기통 터보',size:[4567,1845,1575,2692],hp:300,zero:5.4,top:250,paint:0x67747c,kidney:'wide',doors:4,suv:true,
  shape:{front:.87,sh:1.07,cowl:-.86,roof:[-.14,.92],tail:2.06,kink:1.52,deck:1.15}}
]

const {PI,sin,cos,abs,sign,min,max,sqrt,hypot}=Math
const mix=(a,b,t)=>a+(b-a)*t,step=(x,a,b)=>T.MathUtils.smoothstep(x,a,b),bump=(x,a,w)=>Math.exp(-(((x-a)/w)**2))
const materials={
 glass:new T.MeshPhysicalMaterial({color:0x0b1116,roughness:.05,metalness:.35,clearcoat:1,side:T.DoubleSide}),
 black:new T.MeshStandardMaterial({color:0x0c0d0f,roughness:.35,metalness:.2,side:T.DoubleSide}),
 matt:new T.MeshStandardMaterial({color:0x141517,roughness:.85,side:T.DoubleSide}),
 gap:new T.MeshBasicMaterial({color:0x08090a,side:T.DoubleSide}),
 chrome:new T.MeshStandardMaterial({color:0xc9ced2,roughness:.18,metalness:.9,side:T.DoubleSide}),
 tyre:new T.MeshStandardMaterial({color:0x131315,roughness:.9}),
 rim:new T.MeshStandardMaterial({color:0x3a3d41,roughness:.28,metalness:.8,side:T.DoubleSide}),
 disc:new T.MeshStandardMaterial({color:0x8b8e91,roughness:.4,metalness:.8}),
 caliper:new T.MeshStandardMaterial({color:0x1b57b8,roughness:.4}),
 lamp:new T.MeshBasicMaterial({color:0xf4fbff,side:T.DoubleSide,toneMapped:false}),
 lens:new T.MeshPhysicalMaterial({color:0x2a3238,roughness:.06,metalness:.5,clearcoat:1,side:T.DoubleSide}),
 tail:new T.MeshBasicMaterial({color:0xff1a12,side:T.DoubleSide,toneMapped:false}),
 tailGlass:new T.MeshPhysicalMaterial({color:0x5a0508,roughness:.08,clearcoat:1,side:T.DoubleSide})
}
for(const [i,c] of [0x59b7e8,0x1c3f8f,0xe02b34].entries())materials['m'+i]=new T.MeshBasicMaterial({color:c,side:T.DoubleSide})
let badge,blob
function picture(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;draw(canvas.getContext('2d'),w,h)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return map
}
export function roundel(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r/250,r/250)
 c.fillStyle='#d9dde0';c.beginPath();c.arc(0,0,250,0,PI*2);c.fill()
 c.fillStyle='#0d1115';c.beginPath();c.arc(0,0,240,0,PI*2);c.fill()
 for(let i=0;i<4;i++){c.fillStyle=i%2?'#fff':'#0a7fd0';c.beginPath();c.moveTo(0,0);c.arc(0,0,150,0,PI/2);c.fill();c.rotate(PI/2)}
 c.strokeStyle='#d9dde0';c.lineWidth=9;c.beginPath();c.arc(0,0,150,0,PI*2);c.stroke()
 c.font='bold 74px Arial';c.fillStyle='white';c.textAlign='center'
 for(let i=-1;i<=1;i++){c.save();c.rotate(i*.72);c.fillText('BMW'[i+1],0,-168);c.restore()}
 c.restore()
}

// Local -Z is the bonnet, +X the right-hand side, the same frame as the other cars.
export function bmwCar(model,paintColor=model.paint){
 const car=new T.Group(),{shape}=model
 const [L,W,H,B]=model.size.map(v=>v/1000),half=W/2
 const nose=-L/2,rump=L/2,zf=nose+shape.front,zr=zf+B
 const R=model.suv?.39:.35,arch=R+.045,sill=model.suv?.27:.19,sh=shape.sh
 const paint=new T.MeshPhysicalMaterial({color:paintColor,roughness:.3,metalness:.35,clearcoat:1,clearcoatRoughness:.04,side:T.DoubleSide})
 const batches=new Map()
 function grid(mat,nu,nv,at){
  if(!batches.has(mat))batches.set(mat,[])
  const p=[],index=[]
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)p.push(...at(i/nu,j/nv,i,j))
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;index.push(a,b,a+1,b,b+1,a+1)}
  batches.get(mat).push([p,index])
 }

 // ---- body: a loft of cross-sections running from the nose to the tail ----
 const Lf=.62,Lr=.46,power=2.6
 const belt=z=>sh-.16*step(-z,-shape.cowl+.25,-nose)**1.5+(shape.deck-sh)*step(z,shape.cowl,shape.tail)
 function lean(z,y){ // fascia rake: forward at bumper height, back at the top
  const f=1-step(z,nose,nose+.75),r=step(z,rump-.6,rump)
  return f*(.055*step(y,.62,sh)+.05*step(-y,-.42,-.2))-r*(.10*step(-y,-.62,-.2)+.05*step(-y,-shape.deck+.02,-shape.deck+.2)*(1-step(-y,-.8,-.55)))
 }
 const taper=z=>{ // plan-view half width
  const a=min(1,max(0,(z-nose)/Lf)),b=min(1,max(0,(rump-z)/Lr))
  return min((1-(1-a)**power)**(1/power),(1-(1-b)**power)**(1/power))
 }
 function side(z,y){
  const w=half-.052
  let x=w*(1-.03*step(-z,-zf+.1,-nose))*taper(z)
  x+=taper(z)*(.05*bump(z,zf,.5)+.058*bump(z,zr,.56))*step(y,sill,.5)*(1-.62*step(y,.72,sh+.03))   // wide M arches
  x+=.012*bump(y,sh-.13,.055)*taper(z)                             // shoulder line
  x-=.022*bump(y,.5,.13)*step(z,zf+.45,zf+.85)*(1-step(z,zr-.85,zr-.45)) // door scoop
  x-=.09*step(-y,-.4,-sill)*taper(z)*(1-.6*(bump(z,zf,.6)+bump(z,zr,.6)))
  x-=.075*step(y,sh-.12,sh+.04)**2*taper(z)
  return max(0,x)
 }
 const under=z=>{
  let y=sill+.05*step(-z,-nose-.35,-nose)+.1*step(z,rump-.55,rump)
  for(const c of [zf,zr])if(abs(z-c)<arch)y=max(y,R+sqrt(arch*arch-(z-c)**2))
  return y
 }
 const crown=(z,r)=>{
  const front=1-step(z,shape.cowl-.1,shape.cowl+.25)
  let y=belt(z)+(front*.075*step(z,nose,nose+.55)+(1-front)*.025*(1-step(z,rump-.25,rump)))*(1-abs(r)**2.4)
  if(front)y+=front*.022*step(z,nose+.25,nose+.7)*(1-step(abs(r),.40,.52)) // power dome
  return y
 }
 const stations=[]
 for(const c of [zf,zr])for(let i=0;i<=18;i++)stations.push(c-arch*cos(i/18*PI))
 // Keep the arch cuts exact and drop slivers beside them, which would streak the paint.
 const station=z=>stations.every(q=>abs(q-z)>.018)&&stations.push(z)
 for(let i=0;i<=22;i++){if(i<=22)stations.push(nose+Lf*(1-cos(i/22*PI/2)));if(i<=18)stations.push(rump-Lr*(1-cos(i/18*PI/2)))}
 for(let i=0;i<=70;i++)station(mix(nose+Lf+.02,rump-Lr-.02,i/70))
 const zs=[...stations].filter(z=>z>=nose&&z<=rump).sort((a,b)=>a-b).filter((z,i,a)=>!i||z-a[i-1]>.0008)
 const rows=26,across=26,cols=2*rows+across
 grid(paint,zs.length-1,cols,(_,__,i,j)=>{
  const z=zs[i]
  if(j<rows||j>rows+across){
   const right=j<rows,h=(right?j:cols-j)/rows
   const y=max(mix(sill,belt(z),h),under(z))
   return [(right?1:-1)*side(z,min(y,belt(z))),y,z+lean(z,y)]
  }
  const r=1-2*(j-rows)/across,y=crown(z,r)
  return [side(z,belt(z))*r,y,z+lean(z,belt(z))]
 })
 // Bluff faces close the loft: x across, y up. The same projection carries all the trim.
 function faceZ(x,y,front){
  const edge=front?nose:rump
  let a=0,b=front?Lf:Lr
  for(let k=0;k<18;k++){const m=(a+b)/2;side(edge+(front?m:-m),y)<abs(x)?a=m:b=m}
  const z=edge+(front?b:-b)
  return z+lean(z,y)
 }
 const F=(x,y,out=.006)=>[x,y,faceZ(x,y,true)-out],Rr=(x,y,out=.006)=>[x,y,faceZ(x,y,false)+out]
 const S=(s,z,y,out=.004)=>[s*(side(z,y)+out),y,z+lean(z,y)]
 // Trim on a projected face. `at` returns the plan position for (u,v).
 const trim=(mat,project,at,nu=8,nv=8,out)=>grid(mat,nu,nv,(u,v)=>project(...at(u,v),out))
 const quad=(x0,y0,x1,y1)=>(u,v)=>[mix(x0,x1,u),mix(y0,y1,v)]
 // Ribbon along a polyline in projected coordinates.
 function line(mat,project,points,width,out=.009){
  const n=points.length-1
  const normal=i=>{const a=points[max(0,i-1)],b=points[min(n,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;return [-(b[1]-a[1])/l,(b[0]-a[0])/l]}
  grid(mat,n,1,(_,v,i)=>{const [x,y]=points[i],[a,b]=normal(i),o=(v-.5)*width;return project(x+a*o,y+b*o,out)})
 }
 const path=(...p)=>{const c=new T.CatmullRomCurve3(p.map(([x,y])=>new T.Vector3(x,y,0)),false,'catmullrom',.15);return c.getPoints(p.length*7).map(v=>[v.x,v.y])}

 // ---- front ----
 const top=belt(nose+.02)-.035
 const kid={tall:[.235,.30,.030],box:[.31,.55,.024],wide:[.37,model.suv?.60:.565,.026]}[model.kidney]
 const kx=kid[0],ky=kid[1],kt=top-.005
 for(const s of [-1,1]){
  // Kidney outline, u across and v upwards, with the outer corners rounded off.
  const outline=(u,v,g=0)=>{
   const y=mix(ky+g,kt-g,v),e=(2*v-1),round=(1-abs(e)**5)
   const outer=kx*(model.kidney==='tall'?mix(.74,1,step(v,0,.65)):mix(.86,1,v))-g
   return [s*mix(kid[2]+g+.01*(1-round),outer-.035*(1-round),u),y]
  }
  trim(materials.chrome,F,(u,v)=>outline(u,v,-.013),10,14,.010)
  trim(materials.gap,F,(u,v)=>outline(u,v),10,14,.014)
  if(model.electric)trim(materials.black,F,(u,v)=>outline(u,v,.012),10,14,.018)
  else if(model.m)for(let i=0;i<(model.kidney==='tall'?9:7);i++){ // M double bars run horizontally
   const v=(i+.7)/(model.kidney==='tall'?9.4:7.4)
   trim(materials.black,F,(u,q)=>outline(u,v+(q-.5)*.045,.008),8,1,.026)
  }else for(let i=1;i<9;i++)trim(materials.chrome,F,(u,v)=>outline(i/9+(u-.5)*.03,v,.01),1,8,.022)
  // Slim twin headlamps, two bracket-shaped daytime lights each.
  const lampTop=top-.02,lampLow=lampTop-(model.suv?.10:.085),x0=kx+.055,x1=half*.9
  const lampAt=(u,v)=>{const x=mix(x0,x1,u);return [s*x,mix(lampLow+.035*u**2,lampTop+.022*u,v)]}
  trim(materials.lens,F,lampAt,14,6,.010)
  for(const [a,b] of [[.08,.42],[.52,.9]]){
   line(materials.lamp,F,path(lampAt(a,.8),lampAt(a+.02,.22),lampAt(b,.2)),.016,.018)
   trim(materials.chrome,F,(u,v)=>lampAt(mix(a+.09,b-.04,u),mix(.38,.78,v)),4,3,.015)
  }
  // Air curtains and lower intakes.
  trim(materials.gap,F,(u,v)=>[s*mix(half*.60,half*.88,u),mix(.30+.03*u,.30+.19*(.45+.55*u),v)],10,6,.010)
  line(materials.black,F,path([s*half*.57,.27],[s*half*.66,.36],[s*half*.86,.51]),.022,.02)
 }
 trim(materials.gap,F,(u,v)=>{const x=mix(-1,1,u);return [x*mix(.44,.5,1-v)*half*1.08,mix(.25,min(.42,ky-.03),v)]},16,5,.010)
 for(const y of [.29,.335,.38])if(y<ky-.05)trim(materials.black,F,quad(-half*.5,y,half*.5,y+.012),14,1,.02)
 trim(materials.black,F,quad(-half*.72,sill+.045,half*.72,sill+.075),24,1,.03)

 // ---- rear ----
 const deck=belt(rump-.02)
 for(const s of [-1,1]){
  const at=(u,v)=>[s*mix(model.suv?.36:.40,half*.93,u),mix(deck-.235+.05*(1-u),deck-.085+.012*u,v)]
  trim(materials.tailGlass,Rr,at,16,6,.010)
  line(materials.tail,Rr,path(at(.04,.72),at(.5,.76),at(.95,.80)),.026,.018)
  line(materials.tail,Rr,path(at(.95,.8),at(.88,.42),at(.6,.24),at(.32,.22)),.030,.018)
  trim(materials.gap,Rr,(u,v)=>[s*mix(half*.70,half*.88,u),mix(.42,.62-.05*u,v)],5,5,.010)
  if(!model.electric)for(const x of model.m||model.key==='x2'?[.47,.60]:[.55]){
   const pipe=new T.CylinderGeometry(.054,.054,.13,24,1,true);pipe.rotateX(PI/2);pipe.translate(s*x,.31,rump-.085);add(materials.chrome,pipe)
   const bore=new T.CircleGeometry(.05,24);bore.translate(s*x,.31,rump-.055);add(materials.gap,bore)
  }
 }
 trim(materials.gap,Rr,(u,v)=>[mix(-half*.78,half*.78,u),mix(sill+.105,.415-.03*abs(2*u-1),v)],18,5,.008)
 for(let i=-3;i<=3;i++)trim(materials.black,Rr,quad(i*.1-.006,sill+.105,i*.1+.006,.36),1,4,.03)
 trim(materials.gap,Rr,quad(-.31,deck-.36,.31,deck-.225),8,4,.007)
 grid(model.m?materials.black:paint,24,3,(u,v)=>{ // boot lip
  const x=mix(-1,1,u)*side(rump-.13,deck)*.93
  return [x,deck+.008+.03*v,rump-.17-.35*(x/half)**4*.3+.075*v]
 })

 // ---- glasshouse ----
 const {cowl,roof:[r0,r1],tail,kink}=shape
 const height=z=>{ // roof silhouette above the belt
  const a=min(1,max(0,(z-cowl)/(r0-cowl))),b=min(1,max(0,(tail-z)/(tail-r1)))
  const front=sin(a*PI/2)**.92,rear=sin(b*PI/2)**(model.suv?.8:.94)
  return (H-belt(z)-.012)*min(front,rear)+.004
 }
 const base=z=>(side(min(max(z,cowl+.2),tail),belt(z))-.045)*(1-.12*step(z,kink-.3,tail))
 function house(z,q,s=1,out=0){ // q 0..1 up the side, 1..2 from the cant rail to the centreline
  const h=height(z),b=base(z),lean=model.suv?.24:.31
  const bow=.17*(1-step(z,cowl,r0+.4))-.12*step(z,r1,tail)
  let x,y
  if(q<=1){x=b-lean*h*(.35*q+.65*q*q)*1.02;y=belt(z)-.012+h*.93*sin(q*PI/2)**1.06}
  else{const r=2-q,e=b-lean*h*1.02;x=e*(1-(1-r)**1.0)*1;y=belt(z)-.012+h*(.93+.07*(1-r**2.2))}
  return [s*(x+out),y+out*.3,z+bow*(x/half)**2]
 }
 const roofMat=model.m&&!model.suv?materials.black:paint
 const top0=1.10 // cant rail occupies q .90 .. 1.10
 const span=(mat,z0,z1,q0,q1,nu=20,nv=8,s=1,out=0)=>grid(mat,nu,nv,(u,v)=>{const q=mix(q0,q1,v);return house(mix(typeof z0==='function'?z0(q):z0,typeof z1==='function'?z1(q):z1,u),q,s,out)})
 for(const s of [-1,1]){
  span(materials.glass,cowl,r0-.02,top0,2,18,10,s)
  span(roofMat,r0-.02,r1+.04,top0,2,16,10,s)
  span(materials.glass,r1+.04,tail-.03,top0,2,18,10,s)
  span(paint,cowl,tail,.90,top0,60,5,s)
  const end=q=>kink+.16*(q<.22?-.55+q/.22*.55:0)+(kink-r1)*-.55*Math.max(0,q-.22)   // Hofmeister kink
  span(materials.glass,cowl+.02,end,0,.90,44,12,s)
  span(paint,end,tail,0,.90,18,12,s)
  span(materials.gap,q=>mix(.30,.27,q)+(model.doors===2?.22:-.06),q=>mix(.38,.35,q)+(model.doors===2?.22:-.06),0,.9,2,12,s,.006)
  const glint=model.m?materials.black:materials.chrome
  grid(glint,44,1,(u,v)=>{const z=mix(cowl+.03,end(0),u);const p=house(z,.0+.035*v,s);p[0]+=s*.007;return p})
  // Door mirrors.
  const mz=cowl+.40,mx=side(mz,sh)+.09,my=belt(mz)+.085
  const shell=new T.SphereGeometry(1,20,14);shell.scale(.115,.07,.085);shell.translate(s*mx,my,mz);add(model.m?materials.black:paint,shell)
  const stalk=new T.BoxGeometry(.16,.02,.05);stalk.rotateZ(s*.35);stalk.translate(s*(mx-.1),my-.055,mz+.01);add(materials.black,stalk)

  // ---- flanks ----
  const project=(z,y,out)=>S(s,z,y,out),d0=zf+.50,d1=model.doors===2?zr-.52:.30-.02,low=sill+.13
  const gap=(...p)=>line(materials.gap,project,path(...p),.009,.004)
  gap([d0+.05,belt(d0)-.02],[d0,.72],[d0+.03,low]);gap([d0+.03,low],[mix(d0,d1,.5),low-.01],[d1,low])
  gap([d1,belt(d1)-.02],[d1,.7],[d1,low])
  if(model.doors===4){gap([d1,low],[zr-.52,low]);gap([zr-.30,belt(zr)-.02],[zr-.34,.86],[zr-.52,.62],[zr-.52,low])}
  for(const z of model.doors===4?[d1-.17,zr-.47]:[d1-.19]){
   grid(paint,10,4,(u,v)=>{const y=mix(sh-.185,sh-.155,v);return S(s,mix(z-.1,z+.1,u),y,.006+.024*sin(PI*u)**.5*sin(PI*v)**.5)})
  }
  trim(materials.black,project,(u,v)=>[mix(zf+arch+.02,zr-arch-.02,u),mix(sill,sill+.07,v)],30,2,.012)
  if(model.m){trim(materials.gap,project,(u,v)=>[mix(zf+arch+.02,zf+arch+.075,u)+.02*(1-v),mix(.54,.76,v)],3,5,.006)}
  if(model.suv)for(const c of [zf,zr])grid(materials.matt,30,2,(u,v)=>{const a=mix(-.05,PI+.05,u),r=arch+.055*v-.004;const z=c-r*cos(a),y=R+r*sin(a);return S(s,z,max(sill,y),.010)})

  // ---- wheel housings ----
  for(const c of [zf,zr]){
   const liner=new T.CylinderGeometry(arch+.004,arch+.004,.42,40,1,true);liner.rotateZ(PI/2);liner.translate(s*(side(c,.7)-.23),R,c);
   const wall=new T.CircleGeometry(arch,32);wall.rotateY(s*PI/2);wall.translate(s*(side(c,.7)-.40),R,c);for(const g of [liner,wall])for(let i=0,p=g.attributes.position;i<p.count;i++)p.setY(i,max(p.getY(i),sill+.02));add(materials.gap,liner);add(materials.gap,wall)
  }
 }
 const floor=new T.BoxGeometry(W*.80,.06,L*.93);floor.translate(0,sill+.03,0);add(materials.gap,floor)

 function add(mat,geometry){
  const g=geometry.index?geometry:geometry.toNonIndexed()
  if(!batches.has(mat))batches.set(mat,[])
  batches.get(mat).push([Array.from(g.attributes.position.array),g.index?Array.from(g.index.array):Array.from({length:g.attributes.position.count},(_,i)=>i)])
 }
 function flush(target){
  for(const [mat,parts] of batches){
   const p=[],index=[]
   for(const [q,k] of parts){const n=p.length/3;for(const v of q)p.push(v);for(const v of k)index.push(v+n)}
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);g.computeVertexNormals()
   const m=new T.Mesh(g,mat);m.castShadow=mat===paint||mat===materials.glass;m.receiveShadow=mat===paint;target.add(m)
  }
  batches.clear()
 }
 flush(car)

 // ---- wheels, built once per car and shared by its four corners ----
 {
  const profile=[[.70,-.13],[.94,-.125],[.985,-.10],[1,-.06],[1,.06],[.985,.10],[.94,.125],[.77,.13]].map(([r,x])=>new T.Vector2(r*R,x))
  const tyre=new T.LatheGeometry(profile,48);tyre.rotateZ(PI/2);add(materials.tyre,tyre)
  const barrel=new T.CylinderGeometry(R*.775,R*.74,.24,48,1,true);barrel.rotateZ(PI/2);add(materials.rim,barrel)
  const lip=new T.TorusGeometry(R*.775,.010,8,56);lip.rotateY(PI/2);lip.translate(.128,0,0);add(materials.chrome,lip)
  const disc=new T.CylinderGeometry(R*.60,R*.60,.03,40);disc.rotateZ(PI/2);disc.translate(.02,0,0);add(materials.disc,disc)
  const hub=new T.CylinderGeometry(.062,.075,.05,24);hub.rotateZ(PI/2);hub.translate(.095,0,0);add(materials.rim,hub)
  // Five pairs of forked spokes, dished towards the hub.
  for(let i=0;i<5;i++)for(const s of [-1,1]){
   const a=i*PI*.4,b=a+s*.235
   const p=(r,ang,x,o)=>[x,r*cos(ang)-o*sin(ang),r*sin(ang)+o*cos(ang)]
   for(const face of [0,1])grid(materials.rim,8,1,(u,v)=>{
    const r=mix(.05,R*.775,u),ang=mix(a+s*.12,b,u**.7),o=(v-.5)*mix(.030,.024,u)
    return p(r,ang,mix(.092,.122,u**.8)-face*.035,o)
   })
   for(const v of [-1,1])grid(materials.rim,8,1,(u,q)=>{
    const r=mix(.05,R*.775,u),ang=mix(a+s*.12,b,u**.7)
    return p(r,ang,mix(.092,.122,u**.8)-q*.035,v*.5*mix(.030,.024,u))
   })
  }
  const wheel=new T.Group();flush(wheel)
  const cap=new T.Mesh(new T.CircleGeometry(.036,24),new T.MeshBasicMaterial({map:badge??=picture(256,256,(c,w)=>{c.clearRect(0,0,w,w);roundel(c,w/2,w/2,w*.49)}),transparent:true}))
  cap.rotation.y=PI/2;cap.position.x=.122;wheel.add(cap)
  const caliper=new T.BoxGeometry(.07,.20,.075)
  const front=[],spin=[]
  for(const z of [zf,zr])for(const s of [-1,1]){
   const corner=new T.Group(),w=wheel.clone()
   corner.position.set(s*(side(z,.7)-.135),R,z);if(s<0)w.rotation.y=PI
   const spinner=new T.Group();spinner.add(w);corner.add(spinner)
   const c=new T.Mesh(caliper,materials.caliper);c.position.set(s*.02,.02,z===zf?R*.52:-R*.52);corner.add(c)
   car.add(corner);spin.push(spinner);if(z===zf)front.push(corner)
  }
  car.userData.front=front;car.userData.spin=spin;car.userData.radius=R
 }

 // ---- badges, plates and lettering ----
 function decal(map,w,h,[x,y,z],rx,ry){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,polygonOffset:true,polygonOffsetFactor:-4}))
  m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');car.add(m)
 }
 {
  const z=nose+.17
  const slope=Math.atan((crown(z+.05,0)-crown(z-.05,0))/.1)
  const m=new T.Mesh(new T.CircleGeometry(.041,32),new T.MeshBasicMaterial({map:badge,transparent:true,polygonOffset:true,polygonOffsetFactor:-4}))
  m.position.set(0,crown(z,0)+.004,z+lean(z,sh));m.rotation.set(-PI/2+slope,PI,0,'YXZ');car.add(m)
 }
 decal(badge,.085,.085,Rr(0,deck-.13,.014),0,0)
 decal(picture(512,110,(c,w,h)=>{
  c.fillStyle=model.key==='i5'?'#1b1f23':'#e6e9eb';c.font='italic 900 92px Arial';c.textBaseline='middle';c.textAlign='right'
  const title=model.name.replace(' Competition','').replace(' xDrive','')
  c.fillText(title,w-10,h/2)
  if(model.m||model.name.includes('M')){const x=w-24-c.measureText(title).width;for(const [i,s] of ['#e02b34','#1c3f8f','#59b7e8'].entries()){c.fillStyle=s;c.beginPath();c.moveTo(x-i*24,20);c.lineTo(x-20-i*24,h-20);c.lineTo(x-40-i*24,h-20);c.lineTo(x-20-i*24,20);c.fill()}}
 }),.30,.065,Rr(.47,deck-.285,.018),0,.10)
 const plate=picture(512,112,(c,w,h)=>{c.fillStyle='#f5f6f4';c.fillRect(0,0,w,h);c.fillStyle='#15181b';c.font='bold 74px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(model.name.replace(' Competition','').replace(' xDrive',''),w/2,h/2+4)})
 decal(plate,.5,.11,Rr(0,deck-.29,.016),0,0)
 decal(plate,.44,.095,F(0,ky-.055,.03),0,PI)

 blob??=picture(256,512,(c,w,h)=>{c.filter='blur(22px)';c.fillStyle='#000';c.beginPath();c.roundRect(42,42,w-84,h-84,50);c.fill()})
 const shadow=new T.Mesh(new T.PlaneGeometry(W*1.45,L*1.17),new T.MeshBasicMaterial({map:blob,transparent:true,opacity:.8,depthWrite:false}))
 shadow.rotation.x=-PI/2;shadow.position.y=.016;shadow.renderOrder=1;car.add(shadow)
 car.userData.paint=paint;car.userData.model=model
 return car
}
