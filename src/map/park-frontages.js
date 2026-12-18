import * as T from '../../node_modules/three/build/three.module.js'
import {local,park} from '../regions/football.js'

// Keep the map's survey polygons, including the angled apartment wings.
const shops=new Map([
 ['5044.3,298.3',['스타타워',0xb2a18d]],
 ['5085,252.3',['제이스카이씨티',0xd9d7d1]],
 ['5105.1,226.3',['영종S타워',0x203459]],
 ['5128.1,190.5',['영종M타워',0x304464]],
 ['5214.4,175.2',['',0x696768]]
])
function material(canvas){
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 map.wrapS=map.wrapT=T.RepeatWrapping
 return new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide})
}
function windows(home){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=768
 const c=canvas.getContext('2d')
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 for(let j=0;j<6;j++)for(let i=0;i<4;i++){
  c.save();c.translate(i*192,j*128)
  const wide=i%2===0,edge=home?(wide?13:34):5
  rect(0,0,192,128,home?'#edece6':'#afbac1')
  rect(0,0,192,3,home?'#bfbdba':'#364550')
  rect(edge-3,10,198-edge*2,95,'#78868e')
  const panes=wide?4:3,w=(192-edge*2)/panes
  for(let k=0;k<panes;k++){
   const x=edge+k*w,n=(i*13+j*7+k*3)%11
   const grad=c.createLinearGradient(0,12,0,101)
   grad.addColorStop(0,home?'#516572':'#233f51')
   grad.addColorStop(1,n<3?'#8595a1':'#adc5cf')
   rect(x,13,w,89,grad)
   if(n<4)rect(x,13,w,13+n*16,'#c1c3bf')
   rect(x,13,2.6,89,home?'#f2f3ef':'#33434a')
   rect(x,72,w,3,home?'#e0e2e1':'#34454b')
  }
  if(home&&wide){
   for(let k=0;k<18;k++)rect(edge+k*9.6,73,1.6,32,'#424f55')
   rect(edge,73,166,3,'#394853')
  }
  rect(edge-4,105,200-edge*2,4,'#989d9e')
  c.restore()
 }
 return material(canvas)
}
const skins=[windows(true),windows(false)]
const labels=new Map()
function sign(group,text,color,ink,p,w,h,angle){
 if(!labels.has(text)){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=160
  const c=canvas.getContext('2d')
  c.fillStyle=color;c.fillRect(0,0,1024,160)
  c.fillStyle=ink;c.font='900 107px sans-serif';c.textAlign='center';c.textBaseline='middle'
  c.fillText(text,512,84,940)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  labels.set(text,new T.MeshBasicMaterial({map}))
 }
 const m=new T.Mesh(new T.PlaneGeometry(w,h),labels.get(text))
 m.position.set(...p);m.rotation.y=angle;group.add(m)
}

// The two towers turn into Haneuljungang-ro 225beon-gil with glazed corners.
// Round just the visible shell, leaving the source map and road nodes intact.
function roundCorner(path,index){
 const p=path[index],toward=q=>{
  const d=6/Math.hypot(q[0]-p[0],q[1]-p[1])
  return p.map((v,i)=>v+(q[i]-v)*d)
 }
 const a=toward(path[(index+3)%4]),b=toward(path[(index+1)%4])
 return path.flatMap((v,i)=>i!==index?[v]:Array.from({length:11},(_,j)=>{
  const t=j/10
  return p.map((k,n)=>(1-t)**2*a[n]+2*t*(1-t)*k+t*t*b[n])
 }))
}

// Street-facing finishes observed in the March 2026 panoramas.
// Keys are the first vertices of the original building rings, not unit numbers.
const accents=new Map([
 ['4892.8,-14.1',0x66717c],['4928.4,-59.8',0xb68a51],
 ['4917.4,-106.6',0x9c754e],['4869,-145.3',0x53606c],
 ['5185.4,-28.9',0xb6745e],['5133.8,-74.1',0xbb8558],
 ['5068.7,-124.9',0x897460],['5100.9,-168.8',0xbb8060],
 ['4945.4,328.5',0x27475a],['4921,361.6',0x47586a],
 ['5021.9,406.6',0xcc9078],['5063.5,398.5',0xbd8270]
])

export function parkFrontages(group,solid,Batch){
 const panes=skins.map(()=>new Batch())
 function draw(p,h){
  const shop=shops.get(p[0].join(','))
  if(!shop&&h<70)return false
  const center=local(park,{x:p[0][0],z:p[0][1]})
  const {x:cx,z:cz}=center
  if(!shop&&!(Math.abs(cx)<360&&cz> -340&&(cz<135||cx< -205&&cz<320)))return false
  const xi=cx>120&&cz> -112,west=cx< -180,peach=west&&cz>160
  const color=accents.get(p[0].join(','))??(peach?0xcc9276:west?0x31495d:xi?0xb18a72:0x787677)
  const [name,trim]=shop??['',color]
  const wall=panes[shop?1:0]
  const cinema=name==='영종S타워',clinic=name==='영종M타워',office=name==='제이스카이씨티'
  if(cinema||clinic)p=roundCorner(p,cinema?3:0)
  const clockwise=p.reduce((a,[x,z],i)=>a+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)<0
  solid.polygon(p,h,shop?0x85968e:0xb0b3ad)
  // Set service cores back from the longest wall, away from the parapet.
  const longest=Math.max(...p.map(([x,z],i)=>Math.hypot(p[(i+1)%p.length][0]-x,p[(i+1)%p.length][1]-z)))
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length],[[x,z],[u,v]]=clockwise?[a,b]:[b,a]
   const len=Math.hypot(u-x,v-z)
   if(len<.01)continue
   const dx=(u-x)/len,dz=(v-z)/len
   const at=(s,y,d)=>[x+s*dx-d*dz,y,z+s*dz+d*dx]
   function panel(l,r,y,t,d,color){
    solid.quad(at(l,y,d),at(r,y,d),at(r,t,d),at(l,t,d),color)
   }
   function ledge(y,depth,color){
    panel(0,len,y,y+.26,depth,color)
    for(const t of [y,y+.26])solid.quad(at(0,t,0),at(len,t,0),at(len,t,depth),at(0,t,depth),color)
   }
   if(len===longest){
    const core=(mid,width,depth,height)=>{
     const footprint=[[mid-width/2,-2],[mid+width/2,-2],[mid+width/2,-depth],[mid-width/2,-depth]]
     const corners=footprint.map(([s,d])=>at(s,h,d))
     for(let j=0;j<4;j++){
      const a=corners[j],b=corners[(j+1)%4]
      solid.quad(a,b,[b[0],h+height,b[2]],[a[0],h+height,a[2]],0xc6c6bd)
     }
     solid.polygon(corners.map(([x,,z])=>[x,z]),h+height,0x929b9c)
    }
    core(len*.48,Math.min(10,len*.4),shop?10:5,shop?3.5:2.7)
    if(shop)for(let j=0;j<4;j++)core(5+3*j,2,5,1.3)
   }
   const facingPark=dx*Math.cos(park.r)-dz*Math.sin(park.r)<-.9
   const angle=Math.atan2(-dz,dx)
   function board(s,y,width,height,text,bg,fg='#fff'){
    sign(group,text,bg,fg,at(s,y,.48),width,height,angle)
   }
   if(cinema||clinic){
    const arc=len<2,cols=Math.ceil(len/1.6),rows=cinema?21:24
    const glass=cinema?[0x1c3055,0x253d69,0x314878]:[0x253758,0x31466a,0x44567b]
    panel(0,len,-.3,h,0,0x101b30)
    for(let k=0;k<cols;k++)for(let j=0;j<rows;j++){
     const l=len*k/cols,r=len*(k+1)/cols
     panel(l+.014,r-.014,j*h/rows+.025,(j+1)*h/rows,.025,glass[(k+Math.floor(j/4))%3])
    }
    // Shop glazing, mullions and a recessed pair of entrance doors.
    const doors=Math.max(1,Math.round(len/5.5))
    for(let k=0;k<cols;k++){
     const l=k*len/cols,r=(k+1)*len/cols
     panel(l,r,0,3.24,.075,0x18242e)
     panel(l+.05,r-.05,.2,3.12,.09,[0x314452,0x3a5360,0x405466][k%3])
     panel(l,r,2.35,2.43,.11,0x121f2a)
     panel(l,r,.62,.66,.12,0x8a9397)
    }
    if(!arc)for(let j=0;j<doors;j++){
     const s=(j+.5)*len/doors
     panel(s-.93,s+.93,0,2.5,.13,0x172632)
     for(const t of [-1,1]){
      const m=s+t*.43
      panel(m-.39,m+.39,.11,2.38,.15,0x39525a)
      panel(s+t*.13-.025,s+t*.13+.025,.76,1.56,.17,0xdfded6)
     }
    }
    if(clinic)for(let y=5;y<h;y+=3.8)ledge(y,.25,0x899297)
    if(arc){
     panel(0,len,3.25,5,.06,cinema?0x132666:0x211d20)
     if(clinic){
      panel(0,len,9,13,.05,0xaa973e)
      panel(0,len,14,17,.05,0x313865)
     }
     if(cinema&&i===7)board(len/2,4.1,5.7,1.45,'DAVICH','#17295d')
     if(cinema&&i===8)board(len/2,24,5.4,2.5,'CGV','#e5e3da','#ac2126')
     continue
    }
    if(cinema){
     const l=facingPark?2:len*.28,r=facingPark?len-1:len-2
     panel(l,r,9,22,.13,0x875538)
     panel(l+1,r-1,10,21,.16,0x25304c)
     for(let k=1;k<5;k++){
      const x=l+k*(r-l)/5
      panel(x-.7,x+.7,10,21,.19,0xd4d4cc)
     }
     if(facingPark){
      panel(l,r,23,h-4,.13,0xe2ded6)
      for(let y=26;y<h-4;y+=4)panel(l,r,y,y+.13,.16,0xaaa59d)
      board(4.2,4.1,8.3,1.5,'다비치안경','#17295d')
      board(len-6.7,4.1,12,1.6,'영 종 신 협','#162d59','#ffeac0')
      panel(len-13,len,2.9,3.35,.3,0xe8b533)
     }else if(len>40){
      for(let k=0;k<3;k++)panel(l,r,24+k*6,28+k*6,.14,0xd3d3d2)
      if(dx*Math.sin(park.r)+dz*Math.cos(park.r)<0)board(len-15,4,9,1.2,'월돈  하늘본점','#3b251d','#f9daa4')
     }
    }else if(facingPark){
     board(len-6,4,11.9,1.55,'A TWOSOME PLACE','#211d20')
     board(5.2,4,8.5,1.4,'프랭크버거','#f5f2ec','#222')
     panel(0,len,7.5,8.5,.25,0x7e2836)
     board(len*.5,11,len-.5,3.8,'소아치과교정과 치과의원','#b6a274','#21252b')
     board(len*.72,16,11,2.6,'박광우','#363567')
     for(const [j,label] of ['암클리닉','자율신경클리닉','통증클리닉'].entries())
      board(len*.72,20+j*3.8,10,1.45,label,'#293955')
     board(len*.5,h-2,13,2,'M TOWER','#223455')
    }else if(len>40&&dx*Math.sin(park.r)+dz*Math.cos(park.r)>0){
     board(14,4,9,1.45,'DUNKIN’','#fff4dd','#ef6722')
    }
    continue
   }
   const base=shop?5:3.2,top=h-(shop?2.4:1.3)
   panel(0,len,-.4,base,0,shop?0x26404d:0x8b8882)
   panel(0,len,top,h+.55,0,shop?trim:0xd5d6d2)
   ledge(h+.35,.23,0xd8d7cd)
   if(!shop&&len===longest){
    const l=len*.32,r=len*.68
    for(const k of [l,r])panel(k-.44,k+.44,h,h+3.5,.08,trim)
    panel(l-.6,r+.6,h+3.45,h+3.94,.1,west?0x38495c:0xe4e3df)
    if(!xi&&!west)for(let k=l;k<r;k+=1.4)panel(k,k+.18,h+2.5,h+3.55,.08,trim)
   }
   const blank=!shop&&len<6
   if(blank){panel(0,len,base,top,0,len<3&&!xi?trim:0xe1dfd6);continue}
   const bays=Math.max(1,Math.round(len/(shop?4.3:4.65))),floors=Math.round((top-base)/(shop?3.75:2.95))
   const U=bays/4,V=floors/6
   wall.quad([...at(0,base,0),0,0],[...at(len,base,0),U,0],[...at(len,top,0),U,V],[...at(0,top,0),0,V],0xffffff)
   for(let j=0;j<=bays;j++){
    const s=j*len/bays
    panel(s-.15,s+.15,0,base,.09,0xc8c7be)
    if(shop)panel(s-.035,s+.035,.1,3.5,.14,0x171f24)
    if(shop||j===0||j===bays){
     const l=Math.max(0,s-.39),r=Math.min(len,s+.39)
     panel(l,r,base,h,.34,shop&&j%2?trim:0xe4e3dc)
     for(const k of [l,r])solid.quad(at(k,base,0),at(k,base,.34),at(k,h,.34),at(k,h,0),trim)
    }
   }
   ledge(base-.26,.6,trim)
   if(!shop){
    ledge(top,.45,west&&!peach?0x374656:0xe4e4dc)
    if(len>9){
     const left=len*(xi?.34:.12),right=left+Math.min(len*.21,4.6)
     if(xi||peach){
      for(const k of [left,right])panel(k,k+1.1,4,h-.55,.41,trim)
      for(let y=5;y<top;y+=2.95)panel(left,right,y,y+.42,.4,trim)
     }else{
      panel(left,right,3,h+.5,.42,trim)
      for(let y=6;y<h;y+=3)panel(left,right,y,y+.065,.43,0xb2b4b4)
      if(!west)for(let y=h-18;y<h-1;y+=4)panel(left,right,y,y+1.55,.44,0xba9256)
     }
    }

    continue
   }
   for(let j=1;j<floors;j++)ledge(base+j*(top-base)/floors,.22,j<3?trim:0xcccac4)
   panel(0,len,3.45,4.74,.18,0x383c40)
   if(office){
    panel(0,len,9,h+.2,.36,0xdcdad7)
    for(let j=0;j<7;j++)for(let k=0;k<Math.round(len/3.6);k++){
     const w=len/Math.round(len/3.6),l=k*w+.63,y=10.2+j*5
     panel(l,l+w-1.26,y,y+3,.39,0x385268)
     panel(l,l+w-1.26,y+.85,y+.96,.41,0x162530)
     panel(l+w/2-.68,l+w/2-.56,y,y+3,.41,0x162530)
    }
    if(facingPark){
     board(len*.5,9.5,20,1.7,'J 스카이시티 오피스텔','#bdbbb6','#254669')
     board(5,4,8,1.4,'PC','#eeeae4','#99182b')
     board(14,4,8,1.45,'미용실','#213779','#ffd667')
    }
   }else if(name==='스타타워'&&facingPark){
    for(let k=0;k<6;k++)panel(k*len/6,k*len/6+.98,0,h,.39,0xb1a18f)
    const rows=[
     [4,'NH 농협','#147c55'],[8,'이태리모던디자인가구','#233f72'],
     [12,'5대암  국가검진  초음파','#eeeae5','#1f303f'],[16,'장튼튼내과의원','#273953'],
     [20,'MEGA24 스터디카페','#203047','#f6d99d'],[24,'하늘 탁구장','#6a6059']
    ]
    for(const [y,t,bg,fg] of rows)board(len*.24,y,len*.42,y===12?2.3:1.62,t,bg,fg)
    board(len*.55,6,10,2,'바른안경','#313436')
    board(len*.55,12,10,1.8,'당일 통증 제거','#eee','#252525')
    board(len*.72,22,11,1.65,'노래연습장','#31566b')
    board(len*.72,29,10,1.7,'수학','#254264','#ffd869')
   }else if(name&&!facingPark)board(len*.5,4.08,11,1.25,name,'#333e48')
   for(let j=0;j<bays;j++){
    const s=(j+.5)*len/bays
    panel(s-1.76,s+1.76,.38,2.54,.04,j%3?0x46616a:0x746b56)
    panel(s-1.76,s+1.76,2.63,3.34,.04,0x6a7c80)
    panel(s-.04,s+.04,0,3.4,.1,0xb3bab8)
    panel(s-.87,s+.87,2.52,2.61,.1,0xb3bab8)
    for(const t of [-.13,.13])panel(s+t-.025,s+t+.025,.91,1.55,.18,0xefebdf)
   }
  }
  return true
 }
 return {draw,finish(){
  panes.forEach((b,i)=>{const m=b.build(group,skins[i]);if(m)m.castShadow=true})
 }}
}
