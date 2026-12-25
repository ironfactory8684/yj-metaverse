// Three housing blocks north of Jayeon-daero. Use the rotated street grid
// to keep colour and rooftop profiles consistent across a whole complex.
const housing=[
 {wall:0xe9e6dd,trim:0xe3d4bd,accent:0x864f41,crown:2.6,bands:1},
 {wall:0xd8e0e5,trim:0xcdd5da,accent:0x355274,crown:4,bands:2},
 {wall:0xe7e8df,trim:0xd7d4c8,accent:0x436665,crown:3.2,bands:3}
]
export function housingBlock([x,z],h){
 if(h<68)return
 const u=.78*(x-5000)+.626*z,v=-.626*(x-5000)+.78*z
 if(v>=-340&&v<=-105){
  if(u>=-360&&u<=-75)return housing[0]
  if(u>=-55&&u<=155)return housing[1]
 }
 if(v>=-50&&v<=185&&u>=-360&&u<=-75)return housing[2]
}

// All vertices stay local to the building's existing level foundation.
// Trace clockwise in X/Z so an increasing offset always points outdoors.
export function architecture(solid,p,h,name,seed){
 if(p.length<3||h<3)return
 let area=0
 const edges=[]
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length]
  area+=x*v-z*u
  const l=Math.hypot(u-x,v-z)
  if(l>.05)edges.push({x,z,l,dx:(u-x)/l,dz:(v-z)/l})
 }
 if(Math.abs(area)<12||!edges.length)return
 if(area>0)for(const e of edges){
  e.x+=e.dx*e.l;e.z+=e.dz*e.l;e.dx*=-1;e.dz*=-1
 }
 edges.sort((a,b)=>b.l-a.l)
 const hotel=/호텔|리조트|레지던스|hotel/i.test(name??'')
 const flats=!hotel&&(h>52||/아파트|오피스텔/.test(name??''))
 const complex=flats&&housingBlock(p[0],h)
 const trim=complex?.trim??[0xdfdfd8,0xd5caba,0xc3cbd0,0xe8dfcf][seed%4]
 const accent=hotel?0xb99a6c:complex?.accent??[0x627484,0x677577,0x8d7160,0x434e59][seed%4]
 const dark=0x41494e
 const point=(e,d,y,r)=>[e.x+e.dx*d-e.dz*r,y,e.z+e.dz*d+e.dx*r]
 const quad=solid.quad.bind(solid)

 // Lip, dark reveal and metal cap. Keep every short return on complex roofs.
 for(const e of edges){
  const top=h+(h>20?.63:.36),a=point(e,0,top,0),b=point(e,e.l,top,0)
  const c=point(e,e.l,top,-.17),d=point(e,0,top,-.17)
  quad(point(e,0,h-.16,.045),point(e,e.l,h-.16,.045),b,a,trim)
  quad(a,b,c,d,accent)
  quad(d,c,point(e,e.l,h,-.17),point(e,0,h,-.17),dark)
 }

 // Projecting strips have closed ends and a shaded underside. Their back
 // faces are buried in the existing wall or rooftop plant enclosure.
 function strip(e,start,end,y,top,depth,color,back=0){
  const a=point(e,start,y,depth),b=point(e,end,y,depth)
  const c=point(e,end,top,depth),d=point(e,start,top,depth)
  const A=point(e,start,y,back),B=point(e,end,y,back)
  const C=point(e,end,top,back),D=point(e,start,top,back)
  quad(a,b,c,d,color)
  quad(A,a,d,D,color);quad(b,B,C,c,color)
  quad(d,c,C,D,trim)
  if(back===0)quad(A,B,b,a,dark)
 }

 // Locate a clear circle behind a long roof edge. Checking distance to
 // every segment also protects concave courtyards from overhanging plant.
 if(h>=6&&Math.abs(area)>120){
  const radius=Math.min(3.9,Math.sqrt(Math.abs(area))*.135)
  for(const e of edges.slice(0,4)){
   if(e.l<radius*2.4)break
   const r=radius+.65,m=e.l*.5,[cx,,cz]=point(e,m,h,-r)
   let inside=false,clear=true
   for(const t of edges){
    const x=cx-t.x,z=cz-t.z,d=Math.max(0,Math.min(t.l,x*t.dx+z*t.dz))
    if((x-d*t.dx)**2+(z-d*t.dz)**2<radius**2){clear=false;break}
    if((z<0)!==(z<t.dz*t.l)&&x<t.dx*z/t.dz)inside=!inside
   }
   if(!inside||!clear)continue
   const a=m-radius*.75,b=m+radius*.75,front=-r+radius*.56,back=-r-radius*.56
   const y=h+(complex?.crown??(h>18?3.1:1.56))
   if(complex)strip(e,a-.1,b+.1,y-.31,y,front+.14,accent,back-.1)
   strip(e,a,b,h,y,front,trim,back)
   quad(point(e,b,h,back),point(e,a,h,back),point(e,a,y,back),point(e,b,y,back),accent)
   // A larger flat roof can accommodate adjacent condenser banks. Only
   // place them where a circle containing the whole bank clears every edge.
   if(h>14&&e.l>42){
    for(const fraction of [.24,.51,.77]){
     const mid=e.l*fraction,offset=-Math.min(22,e.l*.25)
     const [px,,pz]=point(e,mid,h,offset)
     // A clear route from the eave excludes courtyards on concave roofs.
     if(edges.some(t=>{
      if(t===e)return false
      const x=px-t.x,z=pz-t.z,d=Math.max(0,Math.min(t.l,x*t.dx+z*t.dz))
      return (x-d*t.dx)**2+(z-d*t.dz)**2<Math.max(7,-offset)**2
     }))continue
     strip(e,mid-5,mid+5,h,h+.13,offset+3,dark,offset-3)
     strip(e,mid-.54,mid+.54,h,h+.09,-1,accent,offset+3)
     for(let j=-1;j<=1;j++){
      const a=mid+j*3.1-1.23,b=a+2.46
      strip(e,a,b,h+.13,h+1.71,offset+1.7,trim,offset-1.7)
      quad(point(e,b,h+.13,offset-1.7),point(e,a,h+.13,offset-1.7),
       point(e,a,h+1.71,offset-1.7),point(e,b,h+1.71,offset-1.7),accent)
      for(let k=-1;k<=1;k++){
       const r=offset+k*.87
       quad(point(e,a+.18,h+1.73,r-.32),point(e,b-.18,h+1.73,r-.32),
        point(e,b-.18,h+1.73,r+.32),point(e,a+.18,h+1.73,r+.32),dark)
      }
     }
    }
   }
   // Recessed ventilation grille.
   for(let j=0;j<3;j++){
    const row=y-.4-j*.23
    quad(point(e,a+.31,row,front+.02),point(e,b-.31,row,front+.02),
     point(e,b-.31,row+.14,front+.02),point(e,a+.31,row+.14,front+.02),dark)
   }
   break
  }
 }

 // A continuous glazed podium turns the faceted corner by Unseo station.
 if(name==='메가스타 영종'||name==='롯데마트 영종도점'){
  const frame=name==='메가스타 영종'?0x374752:0x5f5450
  for(const e of edges){
   if(e.l<2)continue
   const n=Math.ceil(e.l/3.1)
   for(let j=0;j<n;j++){
    const a=j*e.l/n,b=(j+1)*e.l/n
    quad(point(e,a,4.33,.11),point(e,b,4.33,.11),point(e,b,8.32,.11),point(e,a,8.32,.11),
     [0x405661,0x536776,0x455b67,0x354b5e][(j+seed)%4])
    strip(e,a,a+.13,4.32,8.33,.34,frame)
    if(j%3===0)strip(e,a,a+.27,.04,4.3,.42,trim)
   }
   strip(e,0,e.l,4.28,4.53,.92,frame)
   strip(e,0,e.l,7.4,7.5,.22,trim)
   strip(e,0,e.l,8.25,8.43,.44,frame)
   if(e.l>9){
    for(const d of [.48,e.l-.86])strip(e,d,d+.38,8.44,h-.25,.47,trim)
   }
  }
 }
 if(h<5)return
 const floors=Math.round(h/3.2),level=i=>(h+.4)*i/floors-.4
 for(const [i,e] of edges.slice(0,4).entries()){
  if(e.l<5)break
  // A lintel above the shop signs and a continuous cornice below the roof.
  strip(e,.04,e.l-.04,4.11,4.26,.28,accent)
  if(h<9||e.l<8)continue
  const bays=Math.max(2,Math.round(e.l/3.5)),unit=e.l/bays
  const style=flats?trim:accent
  strip(e,.06,e.l-.06,h-.64,h-.4,h<11?.1:.32,style)
  if(i>1)continue
  for(const d of [unit,e.l-unit]){
   strip(e,d-.16,d+.16,4.26,h-.64,.105,style)
   if(bays===2)break
  }
  if(bays<3)continue
  if(flats){
   if(complex){
    for(let k=0;k<complex.bands;k++){
     const y=h-2.05-k*3.2
     strip(e,.05,e.l-.05,y,y+.38,.32,accent)
    }
    for(const side of [.35,e.l-.35])strip(e,side-.29,side+.29,h*.67,h-.72,.33,accent)
   }
   const band=unit*(1+seed%2)
   strip(e,band-.32,band+.32,4.28,h-.64,.27,accent)
   strip(e,.05,e.l-.05,h-1.25,h-.93,.25,accent)
   for(let j=5;j<floors-1;j+=4){
    const y=level(j)
    strip(e,band-.46,band+.46,y,y+.65,.45,trim)
    strip(e,band-.36,band+.36,y+.11,y+.54,.47,dark)
   }
  }
  if(flats||hotel){
   // Stacked balcony slabs share the underlying facade atlas floor pitch.
   const width=unit*Math.min(3,Math.max(1,Math.floor(bays/3)))
   const left=(i+seed)%2===0?unit:e.l-unit-width
   const first=Math.ceil((name?11:7)*floors/(h+.4))
   const step=Math.max(1,Math.ceil((floors-first)/5))
   for(let j=first;j<floors;j+=step){
    const y=level(j)
    strip(e,left,left+width,y-.1,y+.14,.62,trim)
    const rail=(a,b)=>point(e,left+a,y+b,.59)
    quad(rail(0,.14),rail(width,.14),rail(width,.86),rail(0,.86),hotel?0x526877:0x82979e)
   }
  }else if(h>=12){
   // Shadow bands divide the commercial upper floors.
   for(let j=3;j<floors;j+=Math.max(1,Math.ceil((floors-3)/4))){
    const y=level(j)
    strip(e,unit,e.l-unit,y-.13,y+.12,.09,trim)
   }
  }
 }
}
