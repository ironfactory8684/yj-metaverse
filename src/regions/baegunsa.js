import * as T from '../../node_modules/three/build/three.module.js'

// Courtyard details based on the May 2025 photo walk at blog.naver.com/pregov/223883091712.
export function buildBaegunsa({group,box,ball,column,rod,texture,rand}){
 const red=0x923d31,ash=0x898684,bronze=0x51463a,ivory=0xe7e3d6
 const gravel=texture(512,512,c=>{
  c.fillStyle='#bead97';c.fillRect(0,0,512,512)
  for(let i=0;i<47000;i++){
   c.fillStyle=i%2?'#5f452934':'#ffefd844'
   c.fillRect(rand()*512,rand()*512,rand()*4,rand()*3)
  }
 })
 gravel.wrapS=gravel.wrapT=T.RepeatWrapping;gravel.repeat.set(17,15)
 const ground=new T.Mesh(new T.PlaneGeometry(47,39),new T.MeshLambertMaterial({map:gravel}))
 ground.rotation.x=-Math.PI/2;ground.position.set(1628,.037,341);ground.receiveShadow=true;group.add(ground)
 for(let i=0;i<15;i++)box(ash,1607+3*i,.62,321,2.98,1.26,.32)
 box(ash,1629,.087,331.68,12,.17,.37)
 // Open-front shrine with tiers of small gilt votive figures.
 box(0x632a21,1616,1.64,328,7,2.7,4.54)
 for(let r=0;r<5;r++){
  const y=.5+r*.415
  box(0x451e18,1616,y,330.37,6.9,.05,.34)
  for(let j=0;j<19;j++){
   const x=1612.94+.34*j
   ball(0xf6be4f,x,y+.26,330.39,.118,.156,.114)
   ball(0xc48b2d,x,y+.148,330.39,.17,.173,.146)
   ball(0xeeb953,x,y+.07,330.39,.257,.086,.164)
  }
 }
 // Braced red frame and bronze bell.
 for(const s of [-1,1]){
  for(const k of [-1,1])box(red,1643+s*1.03,1.56,331+k*2,.116,2.9,.119)
  rod(red,[1643+s*2,.33,329],[1643+s*2,2.96,333],.144)
  box(red,1643+s*2,.39,331,.13,.11,4)
 }
 const profile=[[0,2.74],[.4,2.65],[.56,2.41],[.7,.79],[.79,.67],[.79,.55],[.7,.55],[.5,2.21],[0,2.28]]
 const bell=new T.Mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),36),new T.MeshStandardMaterial({color:bronze,roughness:.58}))
 bell.position.set(1643,0,331);group.add(bell)
 for(const h of [.68,.84,2.33,2.46])column(0x756044,1643,h,331,h<1?1.48:1.17,.062)
 column(bronze,1643,2.94,331,.12,.5)
 // Lotus pedestal, standing Guanyin and paired candle cabinets.
 const x=1643,z=338
 box(ash,x,.46,z,2.16,.94,1.64)
 box(ivory,x,1,z,2.38,.18,1.8)
 column(ivory,x,1.3,z,1.19,.5)
 for(let j=0;j<14;j++)ball(ivory,x+.55*Math.cos(j*.449),1.55,z+.55*Math.sin(j*.449),.36,.36,.36)
 const robe=new T.Mesh(new T.LatheGeometry([[0,0],[.44,0],[.32,1],[.42,1.6],[.21,1.84],[0,1.88]].map(p=>new T.Vector2(...p)),32),new T.MeshStandardMaterial({color:ivory}))
 robe.position.set(x,1.69,z);group.add(robe)
 ball(ivory,x,3.75,z,.49,.62,.51)
 ball(ivory,x,4.06,z,.34,.32,.33)
 for(let j=-3;j<=3;j++)rod(0xd5d1c4,[x+j*.074,1.73,z+.42-j*j*.007],[x+j*.068,2.89,z+.32-j*j*.005],.045)
 for(const s of [-1,1]){
  ball(0x918d83,x+s*.094,3.76,z+.242,.065,.018,.014)
  rod(ivory,[x+s*.32,3.34,z],[x+s*.39,2.76,z+.21],.24)
  rod(ivory,[x+s*.39,2.76,z+.21],[x+s*.09,3.05+s*.14,z+.44],.17)
  ball(ivory,x+s*.09,3.09+s*.14,z+.44,.14,.25,.13)
  const u=x+s*1.93
  for(const a of [-1,1])for(const b of [-1,1])box(ash,u+a*.51,.88,z+.4+b*.36,.043,1.76,.043)
  box(ash,u,.77,z+.4,1.14,.08,.86)
  for(const b of [-1,1])box(ash,u,1.86,z+.4+b*.23,1.26,.05,.56,0,0,b*.53)
  for(let j=-2;j<=2;j++){
   column(0xf1ead5,u+j*.18,1.05,z+.47,.136,.49)
   ball(0xfac454,u+j*.18,1.33,z+.47,.047,.1,.048)
  }
  column(bronze,x+s*.69,.64,z+1.02,.32,.47)
  for(let j=0;j<24;j++)ball(j%2?0xce4082:0xeaa1ae,x+s*.69+rand()*.42-.21,.88+rand()*.2,z+1+rand()*.22,.124,.122,.12)
 }
 column(ash,x,.37,z+1.25,.32,.7)
 ball(ivory,x,.7,z+1.25,.74,.45,.74)
}
