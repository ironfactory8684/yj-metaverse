import {createTrees} from '../nature/trees.js'
import {terrainHeight} from '../terrain/elevation.js'

export function woodedSlope(group){
 let state=892
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 const trees=createTrees(),stand=[],edge=[]
 for(let i=0;i<450;i++){
  const x=-11154+rand()*130,z=4939+rand()*73
  const d=Math.hypot((x+11091)/68,(z-4971)/37)
  if(d>1||z<4941+.32*(x+11080)||z>4973&&x>-11075||z>4991&&x>-11089)continue
  stand.push({x,z,y:terrainHeight(x,z)-.45,h:6+rand()*6+4*(1-d),kind:rand()<.26?'pine':'tree',seed:rand(),scale:1.14})
 }
 for(const [x,z,h] of [[-11042,4947,8],[-11039,4949,6],[-11034,4951,8],[-11025,4957,7],[-11017,4959,6],[-11058,4941,7],[-11012,4900,8],[-11023,4899,7]]){
  edge.push({x,z,y:terrainHeight(x,z),h,seed:rand()})
  for(let i=0;i<6;i++)edge.push({x:x+rand()*5-2.5,z:z+rand()*3,y:0,h:1+rand(),scale:1.6,seed:rand()})
 }
 for(let i=0;i<88;i++){
  const x=-11066+rand()*48,z=4959+rand()*16
  stand.push({x,z,y:terrainHeight(x,z),h:6+rand()*5+4*Math.sin((x+11066)/48*Math.PI),seed:rand(),scale:1.25,kind:i%5?'tree':'pine'})
 }
 trees(group,stand,1)
 trees(group,edge,0)
}

// Shared glass strips keep the reflected horizon continuous across window frames.
export function glazing(sheet,pos,a,width,height,upper,style){
 const retail=!upper&&(style==='mart'||style==='arcade')
 sheet.board(pos,a,width,height,'glass'+upper+retail,[960,180],(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,upper?'#243547':'#101721')
  g.addColorStop(.53,upper?'#668199':'#394855')
  g.addColorStop(1,'#17242d')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<96;i++){
   c.fillStyle=i%3?'#17253288':'#26333a99'
   c.fillRect(i*10,114+17*Math.sin(i*.13)+9*Math.sin(i*.47),11,100)
  }
  for(let i=0;i<12;i++){
   c.fillStyle=i%3?'#03121e35':'#c6dae52b';c.fillRect(80*i,0,78,h)
   c.fillStyle='#dfedf426'
   for(let k=0;k<4;k++)c.fillRect(i*80+4+k*4,0,2,h)
   if(upper)continue
   c.fillStyle='#ffedba';c.fillRect(i*80+12,17,47,3)
   if(!retail){
    c.fillStyle='#17212b';c.fillRect(i*80+22,19,2,32)
    c.fillStyle='#ffcb83';c.fillRect(i*80+13,50,20,6)
    c.fillStyle='#ac8865';c.fillRect(i*80+5,131,68,6)
    c.fillStyle='#151c23';c.fillRect(i*80+16,137,6,43)
    continue
   }
   for(let j=0;j<4;j++){
    c.fillStyle='#121e26';c.fillRect(i*80,66+j*28,79,6)
    for(let k=0;k<9;k++){
     c.fillStyle=['#c4c2ae','#b38238','#903933','#456871','#d3ac56'][(k*k+j+i)%5]
     c.fillRect(i*80+k*8+5,49+j*28,6,16)
    }
   }
  }
 })
}

export function marketSign(sheet,p,a,w,label,index){
 sheet.board(p,a,w,1.36,'market'+label,[480,156],(c,W,H)=>{
  const snack=label.includes('먹거리'),mart=label.includes('짱마트')
  const g=c.createLinearGradient(0,0,0,H)
  g.addColorStop(0,snack?'#ffc439':'#d1ccc1')
  g.addColorStop(.45,snack?'#fff383':'#faf5e3')
  g.addColorStop(1,snack?'#ffc748':'#bcb8af')
  c.fillStyle=g;c.fillRect(0,0,W,H)
  c.fillStyle='#5e534127'
  for(let i=0;i<220;i++)c.fillRect((i*89)%W,0,1,(i*i%29)+3)
  c.strokeStyle='#665d50';c.lineWidth=4;c.strokeRect(2,2,W-4,H-4)
  c.font='1000 89px sans-serif';c.lineWidth=6
  c.strokeStyle=mart?'#55342a':'#fff9e5'
  c.fillStyle=snack?'#126934':mart?'#f45337':index?'#322942':'#373c45'
  c.strokeText(label,240,77,445);c.fillText(label,240,77,445)
  c.fillStyle=snack?'#b73422':'#303a45';c.fillRect(5,124,470,28)
  c.fillStyle='white';c.font='bold 21px sans-serif'
  c.fillText(snack?'떡볶이   •   어묵   •   핫도그':label.includes('대리')?'을왕리  ·  왕산  ·  영종도':'낚시용품   |   물놀이용품   |   장난감',240,138)
 })
}

// Exposed side walls use staggered brick courses or jointed stone panels.
export function cladding(sheet,pos,a,w,h,brick){
 sheet.board(pos,a,w,h,'wall'+brick,[512,512],(c,W,H)=>{
  const dx=brick?32:128,dy=brick?12:64
  c.fillStyle=brick?'#b69982':'#777673';c.fillRect(0,0,W,H)
  for(let j=0;j*dy<H;j++)for(let i=-1;i*dx<W;i++){
   const v=4*Math.sin(i*736+j*75)+4*Math.cos(i+j*88)
   c.fillStyle=brick?'hsl(15,35%,'+(37+v)+'%)':'hsl(39,7%,'+(70+v*.4)+'%)'
   c.fillRect(i*dx+(brick&&j%2?16:0),j*dy,dx-1.5,dy-1.5)
  }
  c.fillStyle='#29190915'
  for(let i=0;i<11000;i++)c.fillRect(i*317%512,(i*i*53+Math.floor(i/512)*27)%512,2,1)
 })
}
