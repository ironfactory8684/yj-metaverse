import * as T from 'three'
import {fittings} from './quay-kit.js'
import {shopPlan} from './shop-layout.js'

function texture(w,h,draw){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
function woodGrain(){
 return texture(512,512,(g,w,h)=>{
  g.fillStyle='#e0b281';g.fillRect(0,0,w,h)
  for(let i=0;i<1400;i++){
   g.strokeStyle=i%3?'#63391618':'#fff0bd39'
   g.lineWidth=.35+i%6*.15;g.beginPath()
   const y=(i*137.4)%h
   for(let x=0;x<=w;x+=4)g.lineTo(x,y+Math.sin(x*.02454+y*.08)*(2+Math.sin(y)*2))
   g.stroke()
  }
 })
}

export function shopInterior(key){
 const {depth,fixtures,clear}=shopPlan(key)
 const scene=new T.Scene(),{add,round,finish}=fittings(scene)
 const cu=key==='cu',bear=key==='dalim',half=Math.PI/2
 const trim=cu?0x363945:0x60351e,wall=cu?0xe8ecee:bear?0xf4dfbc:0xe4cfaf
 const cream=0xfff0cd,oak=0xa46537
 const grain=woodGrain()
 const timber=new T.MeshStandardMaterial({map:grain,color:bear?0xd19964:0xbf8552,roughness:.61})
 const lamp=new T.MeshBasicMaterial({color:cu?0xf8ffff:0xffe3ae})
 const cube=new T.BoxGeometry()
 function block(x,y,z,w,h,d,mat){
  const o=new T.Mesh(cube,mat);o.scale.set(w,h,d);o.position.set(x,y,z);scene.add(o)
 }
 function panel(x,y,z,w,h,yaw,map){
  const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  o.position.set(x,y,z);o.rotation.y=yaw;scene.add(o)
 }
 function label(x,y,z,w,h,name,bg,fg,sub='',yaw=0){
  const map=texture(768,Math.max(70,Math.round(768*h/w)),(g,a,b)=>{
   g.fillStyle=bg;g.fillRect(0,0,a,b)
   g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle'
   g.font='bold '+Math.round(b*(sub ? .44 : .6))+'px '+(cu?'sans-serif':'serif')
   g.fillText(name,a/2,b*(sub ? .39 : .54),a*.91)
   if(sub){g.font='bold '+Math.round(b*.16)+'px sans-serif';g.fillText(sub,a/2,b*.79,a*.9)}
  })
  panel(x,y,z,w,h,yaw,map)
 }
 function point(x,y,z,color,power){
  const light=new T.PointLight(color,power,6,2)
  light.position.set(x,y,z);scene.add(light)
 }
 scene.add(new T.HemisphereLight(cu?0xf7ffff:0xfff4dc,0x978475,cu?1.72:1.19))
 const sun=new T.DirectionalLight(0xfff6e7,cu ? .76 : 1.02)
 sun.position.set(-2,5,4);scene.add(sun)
 point(0,2.86,1.35,cu?0xeeffff:0xffe6bc,14)
 point(-1,2.52,-depth+1.36,cu?0xedffff:0xffd398,13)
 point(1.95,2.32,-1.25,cu?0xedffff:0xffdfad,9)
 const stone=new T.TextureLoader().load('assets/textures/coast/concrete_floor_02.webp')
 stone.wrapS=stone.wrapT=T.RepeatWrapping;stone.repeat.set(3,depth);stone.colorSpace=T.SRGBColorSpace
 block(0,-.05,0,6.5,.1,depth*2,new T.MeshStandardMaterial({map:stone,color:cu?0xe4e6e6:0xb59375,roughness:.44}))
 for(let i=-5;i<=5;i++)add(i*.6,.002,0,.012,.004,depth*2,0x8d8173)
 for(let i=-depth*2;i<=depth*2;i++)add(0,.002,i*.5,6.4,.004,.011,0x8d8173)
 for(const side of [-1,1]){
  add(side*3.24,1.65,0,.1,3.4,depth*2,wall)
  add(0,1.65,side*(depth+.04),6.5,3.36,.1,wall)
  add(side*3.15,.1,0,.11,.2,depth*2,trim)
  add(side*1.52,1.36,depth-.055,2.96,2.72,.08,0x98acae)
  for(let i=0;i<4;i++)add(side*(.04+i*.99),1.37,depth-.13,.06,2.74,.08,trim)
  add(side*.19,1.16,depth-.22,.04,.55,.09,trim)
 }
 add(0,3.35,0,6.52,.12,depth*2,cu?wall:0x71513d)
 label(0,2.92,depth-.05,1.38,.32,'출구   EXIT','#185447','#ffffff','',Math.PI)
 for(let z=1-depth;z<depth;z+=2){
  add(0,3.21,z,6.4,.16,.17,cu?0xd3d9dc:trim)
  for(const x of [-1.68,1.68]){
   if(cu)block(x,3.08,z,1.82,.055,.38,lamp)
   else{
    add(x,3,z,.023,.49,.023,trim)
    add(x,2.77,z,.48,.24,.48,0x604636,0,0,round)
    block(x,2.675,z,.28,.04,.28,lamp)
   }
  }
 }
 function till(x,y,z){
  add(x,y+.06,z,.42,.12,.33,0x292a29)
  add(x,y+.24,z,.07,.36,.09,trim)
  add(x,y+.39,z,.48,.3,.065,0x272628)
  label(x,y+.395,z+.034,.43,.25,cu?'CU':'주문 · 포장',cu?'#592c91':'#39261e','#fff8de')
  add(x+.31,y+.075,z+.12,.142,.15,.2,0x43494c)
 }
 if(cu){
  const violet=0x553584,lime=0x91bf39
  const packs=['감자칩','고소한 김','버터칩','새우칩','초코','아몬드','라면','쌀과자']
  const colors=['#be2c29','#174c40','#f6ae21','#d73c25','#562434','#17539e','#bf2728','#e07b36']
  // One printed strip per shelf. The cartons underneath give it depth.
  const rows=packs.map((_,i)=>texture(1536,160,(g,w,h)=>{
   for(let j=0;j<12;j++){
    const k=(i+Math.floor(j/3))%8,u=j*128
    g.fillStyle='#252531';g.fillRect(u,0,128,h)
    g.fillStyle=colors[k];g.fillRect(u+3,1,122,h-4)
    g.fillStyle='#fff7d8';g.textAlign='center';g.font='900 30px sans-serif'
    g.fillText(packs[k],u+64,55,112)
    for(let a=0;a<6;a++){
     g.fillStyle=a%2?'#edbc6a':'#fce3a3'
     g.beginPath();g.ellipse(u+40+a*10,100+Math.sin(a*6.7)*20,19,12,a,0,7);g.fill()
    }
    const gloss=g.createLinearGradient(u,0,u+124,0)
    gloss.addColorStop(0,'#0006');gloss.addColorStop(.3,'#fff3');gloss.addColorStop(.8,'#fff0');gloss.addColorStop(1,'#0007')
    g.fillStyle=gloss;g.fillRect(u+3,1,122,155)
   }
  }))
  const cup=new T.CylinderGeometry(.079,.057,.148,14)
  const lid=new T.CylinderGeometry(.084,.084,.009,14)
  const cupColors=[0x992515,0xc63a22,0xe1bf59,0x22624a,0x213b70]
  for(const [x,z,w,d] of fixtures.slice(0,2)){
   add(x,.8,z,.1,1.62,d,trim)
   for(let i=0;i<5;i++){
    const y=.17+i*.305
    add(x,y,z,w,.066,d,0xf4f1ed)
    if(x<0&&i<4){
     for(let m=-14;m<=14;m++)for(const s of [-1,1]){
      const u=x+s*.295,v=z+m*.182,c=cupColors[(Math.floor((m+14)/6)+i)%5]
      add(u,y+.124,v,1,1,1,c,0,0,cup)
      add(u,y+.201,v,1,1,1,cream,0,0,lid)
      add(u,y+.13,v,1.025,.29,1.025,cream,0,0,cup)
      add(u+s*.076,y+.13,v,.014,.04,.078,c)
     }
    }
    for(const s of [-1,1]){
     if(x>0||i===4)for(let j=-1;j<=1;j++){
      add(x+s*.2,y+.153,z+j*1.8,.31,.235,1.79,0x504d56)
      panel(x+s*.361,y+.155,z+j*1.8,1.79,.237,s*half,rows[(i+j+4+(x>0?2:0))%8])
     }
     for(let j=-8;j<=8;j++)add(x+s*.417,y,z+j*.31,.023,.045,.17,j%4?0xffe9b0:0xfebb28)
    }
    if(x<0){
     for(let k=-1;k<=1;k++){
      add(x+k*.183,y+.13,z+d/2-.067,1,1,1,cupColors[i],0,0,cup)
      add(x+k*.183,y+.206,z+d/2-.067,1,1,1,cream,0,0,lid)
     }
     label(x,y+.112,z+d/2+.029,.53,.063,['매운맛','순한맛','해물맛','김치맛','짜장맛'][i],'#e7e1ce','#3d3532')
    }else{
     for(let j=-2;j<=2;j++)add(x+j*.15,y+.15,z+d/2-.06,.136,.22,.17,[0xc13623,0xefad2d,0x227b78,0xece2bf][(i+j+4)%4])
     panel(x,y+.15,z+d/2+.032,.76,.22,0,rows[i])
    }
   }
   label(x,1.69,z+d/2+.05,.93,.244,x>0?'과자 · 견과':'컵라면 · 간편식','#58358e','#fff')
   add(x,1.55,z,.22,.29,d,violet)
   add(x,.074,z,.76,.14,d,trim)
   for(const sign of [-1,1]){
    for(let j=0;j<3;j++)label(x+sign*.422,1.42,z+(j-1)*1.77,1.07,.19,j===1?'1+1   증정':'2+1   행사','#582c87','#def872','',sign*half)
   }
  }
  // Chilled wall, illuminated headers and individual bottle caps.
  for(let i=-3;i<=3;i++){
   const x=i*.86
   add(x,1.17,-5.67,.85,2.34,.53,0x23313d)
   for(let j=0;j<6;j++){
    const y=.24+j*.326
    add(x,y,-5.35,.86,.04,.38,0xd2d5ce)
    for(let k=-2;k<=2;k++){
     const u=x+k*.142,c=[0xa5def5,0x399962,0xe28622,0xaf2830,0x42342e,0xb9e17f][(j+i+6)%6]
     add(u,y+.14,-5.26,.119,.226,.118,c)
     add(u,y+.267,-5.26,.062,.04,.061,0xeeeeed)
     add(u,y+.13,-5.196,.108,.078,.018,k%2?cream:0x208aba)
    }
   }
   add(x+.408,1.2,-5.1,.043,2.36,.06,trim)
   block(x-.39,1.22,-5.14,.018,2.12,.021,lamp)
  }
  for(let i=-3;i<=3;i++){
   add(i*.86+.28,1.25,-5.032,.032,.59,.056,0x171e26)
   add(i*.86,2.335,-5.08,.86,.06,.08,trim)
  }
  label(0,2.6,-5.12,6.18,.46,'시원한 음료     •     DRINKS','#482d78','#fff')
  for(const side of [-1,1]){
   add(side*2.99,1.14,-1.45,.42,2.28,7.98,trim)
   for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    add(side*2.9,.22+i*.334,-4.45+j*2,.44,.043,1.99,wall)
    panel(side*2.72,.38+i*.334,-4.45+j*2,1.97,.26,-side*half,rows[(i+j)%8])
   }
   label(side*2.75,2.51,-1.45,6,.42,side>0?'스낵    •    SNACKS':'간편식    •    FOOD','#553584','#ffffff','',-side*half)
  }
  add(-2.47,.49,3.56,1.28,.98,2.1,violet)
  add(-2.47,.96,3.56,1.32,.085,2.16,lime)
  till(-2.28,1,3.74)
  label(-2.45,2.54,3.6,1.23,.5,'CU','#502878','#cafa80')
 }else{
  bakery({bear,add,block,round,trim,oak,cream,timber,lamp,label,till,fixtures})
 }
 finish()
 return {scene,depth,update(){},move(p,dx,dz){
  if(clear(p.x+dx,p.z))p.x+=dx
  if(clear(p.x,p.z+dz))p.z+=dz
 }}
}

function bakery({bear,add,block,round,trim,oak,cream,timber,lamp,label,till,fixtures}){
 const paper=0xd8ac74
 const oval=(x,y,z,w,h,d,c,angle=0)=>add(x,y,z,w,h,d,c,0,angle,round)
 function bun(x,y,z,scale=1){
  const ball=(a,b,c,w,h,d,t)=>oval(x+a*scale,y+b*scale,z+c*scale,w*scale,h*scale,d*scale,t)
  ball(0,.008,0,.224,.015,.159,0x78502e)
  if(bear){
   for(const s of [-1,1]){
    ball(.081*s,.137,0,.079,.077,.081,0xbc692f)
    ball(.081*s,.14,.026,.048,.045,.036,0xe6a355)
   }
   ball(0,.082,0,.216,.166,.167,0xda873d)
   ball(0,.064,.074,.092,.066,.029,0xffd58a)
   for(const s of [-1,1])ball(.041*s,.099,.077,.015,.017,.012,0x422014)
   ball(0,.075,.09,.021,.015,.014,0x532818)
  }else{
   for(let k=-3;k<=3;k++){
    const r=Math.abs(k)
    ball(k*.035,.053-r*.006,k*k*.006,.079,.115-r*.019,.163-r*.026,[0xd28739,0xc7732c,0xdc8833,0xa6551f][r])
   }
   for(let j=-3;j<=3;j++)ball(j*.017,.111-Math.abs(j)*.004,Math.sin(j*4)*.024,.008,.006,.009,0xfff6d0)
  }
 }
 function packet(x,y,z){
  add(x,y+.158,z,.26,.314,.143,paper)
  add(x,y+.304,z,.274,.025,.16,0xad7641)
  add(x,y+.161,z+.075,.057,.312,.012,cream)
  oval(x,y+.16,z+.084,.079,.078,.013,trim)
 }
 for(let j=-15;j<=15;j++)add(j*.21,1.6,-3.94,.204,3.2,.076,j%3?0x8c5331:0x955834)
 block(0,.51,-1.87,6.21,1.02,1.06,timber)
 block(0,1.026,-1.87,6.33,.095,1.17,timber)
 for(let j=-26;j<=26;j++)add(j*.115,.49,-1.317,.084,.93,.097,oak)
 add(0,.062,-1.301,6.24,.117,.14,trim)
 label(0,.66,-1.234,2,.54,bear?'달 임 빵':'자연도소금빵','#59331c','#ffedc4',bear?'DALIM    BAKERY':'JAYEONDO   SALT BREAD')
 till(2.53,1.08,-1.7)
 for(let j=-2;j<=2;j++){
  if(!bear&&j!==1)continue
  const x=j*1.01+(bear?0:.46)
  block(x,1.098,-1.72,.931,.048,.66,timber)
  for(let k=0;k<4;k++)bun(x+(k%2-.5)*.36,1.127,-1.87+Math.floor(k/2)*.29,1.19)
 }
 for(let side of [-1,1]){
  const x=side*2.03
  for(let j=0;j<5;j++){
   const y=.57+j*.435
   block(x,y,-3.55,1.94,.065,.72,timber)
   block(x,y+.39,-3.29,1.81,.019,.036,lamp)
   for(let k=-2;k<=2;k++){
    if(j%2)packet(x+k*.356,y+.04,-3.42)
    else bun(x+k*.356,y+.04,-3.43,1.14)
   }
  }
  for(const s of [-1,1])add(x+s*.98,1.45,-3.55,.078,2.79,.73,trim)
 }
 if(bear){
  oval(0,2.17,-3.66,1.55,1.55,.12,0xffdfa0)
  bun(0,1.95,-3.53,3.55)
  label(0,1.68,-3.51,.87,.27,'달 임 빵','#ffdf9b','#623a1f')
  for(const [i,[x,z,w,h]] of fixtures.entries()){
   block(x,.408,z,w,.816,h,timber)
   add(x,.845,z,w+.03,.069,h+.025,cream)
   if(!i){
    for(let q=0;q<4;q++){
     const a=x+(q%2-.5)*.663,b=z+(Math.floor(q/2)-.5)*.66
     add(a,.902,b,.606,.056,.566,0xfef5e9)
     add(a,.987,b-.275,.61,.19,.035,cream)
     for(const s of [-1,1]){
      add(a+.286*s,.97,b,.03,.15,.55,cream)
      bun(a+s*.135,.934,b-.076,1.06)
      oval(a+s*.133,.977,b+.145,.217,.123,.217,0xe5ddcc)
      oval(a+s*.133,1.012,b+.145,.188,.08,.188,s>0?0xd6902b:0xffe7bd)
     }
    }
    label(0,.702,z+.79,1.11,.26,'카이막 · 꿀   달임막','#f6e1ba','#603325')
   }else{
    for(const dz of [-1.82,0,1.82])for(const dx of [-.408,.408])
     add(x+dx,1.139,z+dz,.044,.61,.054,trim)
    for(let level=0;level<2;level++){
     const y=.9+level*.56
     if(level)block(x,y-.03,z,w,.058,h,timber)
     for(let j=-5;j<=5;j++)for(const s of [-1,1]){
      const a=x+s*.215,b=z+j*.32
      if(level&&j%2)packet(a,y,b)
      else bun(a,y,b,1.32)
     }
    }
    label(x,1.94,z-1.48,1.07,.41,i===1?'곰돌이 팥빵':'선물 포장','#703f25','#f7e7c0')
    for(const s of [-1,1])add(x+s*.4,1.17,z-1.45,.042,1.29,.048,trim)
   }
  }
 }else{
  // Stacked deck oven with amber inspection windows.
  add(0,1.15,-3.52,1.87,2.28,.79,0x393934)
  for(let j=0;j<3;j++){
   const y=.58+j*.648
   add(0,y,-3.09,1.78,.59,.1,0x707371)
   add(-.13,y,-3.022,1.36,.38,.056,0x342017)
   add(-.13,y+.17,-2.96,1.36,.046,.044,0xc9b7a0)
   for(let k=-2;k<=2;k++)bun(-.13+k*.246,y-.122,-2.995,.785)
   block(.71,y,-3.03,.14,.065,.05,lamp)
  }
  // Salt-bread display on stacked stone bases, with a flour bowl and scoop.
  for(const side of [-1,1])for(let j=0;j<2;j++)
   oval(.45*side,1.12+j*.078,-1.735,.56,.146,.52,j?0x767164:0x554d45)
  block(0,1.268,-1.735,1.73,.097,.62,timber)
  for(let j=-1.5;j<=1.5;j++)bun(.396*j,1.322,-1.69,1.36)
  oval(-2.29,1.216,-1.67,.75,.372,.65,0x32312d)
  oval(-2.29,1.362,-1.67,.633,.19,.52,0xffefd1)
  add(-2.458,1.526,-1.67,.376,.052,.078,oak,0,-.58)
  label(-1.38,1.49,-1.371,.54,.51,'소금빵','#f6ead2','#39281f','한 세트   4개입')
  add(-1.38,1.27,-1.4,.047,.41,.05,trim)
  label(0,2.708,-3.22,1.91,.56,'자 연 도 소 금 빵','#f3e3c4','#432b1d','JAYEONDO    •    SALT BREAD')
  const [x,z,w,h]=fixtures[0]
  add(x,.79,z,w,1.58,h,0x372a23)
  label(x,1.36,z+h/2+.014,.57,.84,'주문','#eadcbe','#4b301e','KIOSK')
  add(x,.817,z+.49,.33,.037,.08,0xb5b4ac)
  const [a,b,c,d]=fixtures[1]
  block(a,.47,b,c,.94,d,timber)
  for(let j=-3;j<=3;j++)for(const s of [-1,1])packet(a+s*.181,.95,b+j*.328)
  label(a,1.79,b-.76,.98,.32,'빵 받는 곳','#f2e4c1','#573521')
  add(a,1.34,b-.8,.05,.93,.05,trim)
  for(const s of [-1,1]){
   oval(s*2.82,.46,-.566,.64,.9,.64,0xa37955)
   oval(s*2.82,.846,-.566,.51,.14,.51,cream)
  }
 }
}
