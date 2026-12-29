import {identity,customFace} from './eulwang-faces.js'
import * as T from 'three'

// Outfit, trousers, hair, height, build, accessory.
const looks=[
 [0x284363,0x393f49,0x221d19,1.08,1.05,'cap'],
 [0xb95137,0x364055,0x603721,.97,.97,'bun'],
 [0xe6d7b6,0x344b58,0x33261e,1.01,.92,'sun'],
 [0x445b4a,0x323331,0x6d6760,1.04,1.13,'short'],
 [0x645175,0x3d4960,0x271a14,.94,1.03,'bob'],
 [0x327b83,0x2d3953,0x3b271e,1.06,1.02,'cap'],
 [0xe2b967,0x653e36,0x713a23,.95,.91,'tail'],
 [0x87364a,0x494443,0x503b30,.99,1.14,'visor'],
 [0xb0c5d0,0x202839,0x201914,1.1,1.12,'short'],
 [0xf2dfcf,0x354658,0x664133,1,.96,'bob'],
 [0x43516a,0x655347,0x716960,.96,1.09,'bun'],
 [0xa5654b,0x213340,0x261c17,1.04,.98,'sun']
]
const sphere=new T.SphereGeometry(1,18,12),box=new T.BoxGeometry()
const materials=new Map()
function fabric(color){
 if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.84}))
 return materials.get(color)
}
function piece(parent,color,x,y,z,w,h,d,geometry=sphere){
 const m=new T.Mesh(geometry,fabric(color))
 m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m)
 return m
}
function headwear(root,bones,hair,style,accent,glasses,f){
 const g=new T.Group()
 root.add(g)
 // Fit in the standing bind pose, then keep the accessories on the head bone.
 g.position.set(0,1.493,0)
 customFace(g,f,hair)
 for(const s of [-1,1])piece(g,f.skin,.082*s,-.012,-.001,.014,.024,.015)
 piece(g,f.skin,0,-.108,-.012,.044,.065,.044)
 if(f.senior){
  for(const s of [-1,1]){
   piece(g,0x493731,s*.031,0,.089,.028,.022,.011,new T.TorusGeometry(1,.074,6,24))
   piece(g,0x493731,s*.061,.003,.047,.003,.003,.089,box)
  }
  piece(g,0x493731,0,.002,.089,.015,.003,.003,box)
 }
 if(style==='bun')piece(g,hair,0,.085,-.097,.068,.062,.066)
 if(style==='tail')piece(g,hair,0,-.051,-.136,.055,.134,.052).rotation.x=.39
 if(style==='bob'||style==='short'){
  piece(g,hair,0,.056,-.027,.098,.083,.103)
  if(style==='bob')for(const s of [-1,1])piece(g,hair,s*.078,-.025,-.038,.033,.122,.074)
 }
 if(['cap','sun','visor'].includes(style)){
  const cloth=style==='sun'?0xe8ca94:accent
  if(style!=='visor')piece(g,cloth,0,.096,-.015,.121,.095,.139)
  piece(g,cloth,0,.077,-.012,.122,.035,.13)
  if(style==='sun')piece(g,cloth,0,.064,-.014,.204,.013,.208)
  else piece(g,cloth,0,.06,.106,.105,.011,.088).rotation.x=.13
 }
 if(glasses&&!f.senior){
  for(const s of [-1,1]){
   piece(g,0x312928,s*.036,.001,.085,.034,.023,.006)
   piece(g,0x313030,s*.069,.005,.043,.004,.005,.084,box)
  }
  piece(g,0x302827,0,.003,.085,.025,.005,.005,box)
 }
 bones.Head.attach(g)
}

export function beachPerson(avatar,group,index,apron){
 const staff=!!apron
 const id=staff?[7,1,10,4,9,6,2,7,4,1,10][index%11]:index%looks.length
 const f=identity(index,staff)
 const [shirt,pants,baseHair,height,build,baseStyle]=looks[id]
 const hair=f.senior?(index%2?0x998f81:0xb3aba2):baseHair
 const style=f.senior?(f.male?'short':'bun'):f.child?(index===6?'tail':'cap'):f.male?(index%2?'cap':'short'):baseStyle
 const actor=avatar(group)
 const broad=f.male&&!f.child
 const {root,bones}=actor
 if(!root||!bones)return actor
 const stature=f.child?(index===6?.67:.75):f.senior?.935:height
 const width=f.child?.764:f.senior?1.04:build
 root.scale.set(width,stature,width)
 actor.gait={stride:f.child?.92:f.senior?1.09:1.54*stature,
  reach:f.child?.84:f.senior?.73:.97,
  swing:f.child?1.22:f.senior?.53:broad?.9:1,
  lean:f.senior?.092:f.child?.028:.01,
  speed:f.child?1.05:f.senior?.75:broad?1.32:1.12}
 root.userData.gait=actor.gait
 root.traverse(m=>{
  if(!m.isSkinnedMesh)return
  const base=m.material,mat=base.clone()
  m.material=mat
  mat.customProgramCacheKey=()=> 'beach-wardrobe-v1'
  mat.onBeforeCompile=shader=>{
   base.onBeforeCompile(shader)
   Object.assign(shader.uniforms,{
    broad:{value:broad?1:0},junior:{value:f.child?1:0},elder:{value:f.senior?1:0},complexion:{value:new T.Color(f.skin)},
    apronColor:{value:new T.Color(apron||0)},isStaff:{value:staff?1:0},striped:{value:id%3===0?1:0},
    tintHair:{value:new T.Color(hair)},tintTop:{value:new T.Color(shirt)},
    tintPants:{value:new T.Color(pants)},
   })
   shader.vertexShader='uniform float broad,junior,elder;\n'+shader.vertexShader.replace('rest=position;',`rest=position;
    float shoulders=smoothstep(.88,1.17,rest.y)*(1.-smoothstep(1.22,1.33,rest.y));
    transformed.x*=1.+broad*(1.-smoothstep(.13,.32,abs(rest.x)))*(.16*shoulders+.18*exp(-pow(abs(rest.y-1.02)*14.,2.)));
    transformed.z*=1.-broad*(1.-smoothstep(.13,.22,abs(rest.x)))*.21*shoulders*step(.03,rest.z);
    float core=(1.-smoothstep(.125,.2,abs(rest.x)))*smoothstep(.84,.96,rest.y)*(1.-smoothstep(1.2,1.32,rest.y));
    transformed.x*=1.+core*(.2*junior+.14*elder);
    transformed.z*=1.+core*(.12*elder-.23*junior);
    float hip=exp(-pow(abs(rest.y-.83)*9.,2.));
    transformed.x*=1.-hip*(.16*junior+.08*broad);
    transformed.z*=1.-hip*(.18*junior+.08*broad);
    float trunk=1.-smoothstep(.123,.172,abs(rest.x));
    float upper=exp(-pow(abs(rest.y-1.185)*13.,2.))*trunk;
    transformed.z-=max(0.,rest.z-.05)*(.42+.56*max(broad,junior))*upper;
    transformed.z-=.025*core*max(junior,broad);
    transformed.z-=.024*exp(-pow(abs(rest.y-1.08)*11.,2.))*trunk*(1.-smoothstep(-.04,.02,rest.z));
    transformed.z+=.022*hip*max(junior,broad);`)
   shader.fragmentShader='uniform vec3 tintHair,tintTop,tintPants,apronColor;uniform vec3 complexion;uniform float broad,junior,elder,isStaff,striped;\n'+shader.fragmentShader
    .replace('vec3(.029,.018,.013)','tintHair')
    .replace('vec3(.048,.092,.156)','tintPants')
    .replace('vec3(.75,.69,.59)','tintTop')
    .replace('diffuseColor.rgb=c*(1.+relief);',`
      if(rest.y>1.345||region>.5)discard;
      c=mix(c,complexion*(.85+.25*c.r),smoothstep(.81,.91,rest.y));
      float leg=(1.-smoothstep(.16,.19,abs(rest.x)))*step(.158,rest.y)*(1.-step(.935,rest.y));
      c=mix(c,tintPants*(.85+folds),leg*.985);
      c=mix(c,mix(vec3(.03),vec3(.68,.65,.59),striped)*(.44+c.r),1.-smoothstep(.09,.145,rest.y));
      float collar=1.332-.027*(1.-smoothstep(.032,.078,abs(rest.x)));
      float torso=(1.-smoothstep(.17,.185,abs(rest.x)))*smoothstep(.876,.881,rest.y)*(1.-smoothstep(collar,collar+.003,rest.y));
      float trim=1.-smoothstep(.004,.01,abs(rest.y-collar+.007));
      float band=striped*smoothstep(.43,.54,cos(rest.y*160.));
      vec3 cloth=mix(tintTop,vec3(.78,.73,.65),band*.61);
      cloth*=1.-.33*trim;
      float bib=step(abs(rest.x),.095)*step(rest.y,1.162);
      float straps=step(abs(abs(rest.x)-.078),.014);
      float waist=step(rest.y,.966);
      float uniformMask=max(waist,max(bib,straps))*step(.02,rest.z)*isStaff;
      cloth=mix(cloth,apronColor,uniformMask);
      float vest=elder*(1.-isStaff)*smoothstep(.017,.022,abs(rest.x));
      cloth=mix(cloth,tintPants*.83,vest);
      float bibKid=junior*striped*max(waist,max(bib,straps*step(1.05,rest.y)));
      cloth=mix(cloth,vec3(.056,.137,.215),bibKid);
      c=mix(c,cloth*(.76+folds+.055*rib),torso);
      float sleeve=smoothstep(.128,.16,abs(rest.x))*(1.-smoothstep(.24+.22*elder,.26+.22*elder,abs(rest.x)))*smoothstep(1.07,1.15,rest.y);
      c=mix(c,tintTop*(.83+folds),sleeve);
      c=mix(c,tintPants,step(.83,rest.y)*(1.-step(.881,rest.y))*step(abs(rest.x),.245));
      float placket=(1.-smoothstep(.004,.008,abs(rest.x)))*step(1.,rest.y)*step(.05,rest.z);
      c=mix(c,tintTop*.32,placket*max(broad,elder));
      diffuseColor.rgb=c*(1.+relief);`)
  }
 })
 headwear(root,bones,hair,style,staff?apron:shirt,[2,4].includes(id),f)
 if(!staff&&[0,5,9].includes(id)){
  const pack=new T.Group()
  root.add(pack)
  piece(pack,pants,0,1.102,-.167,.178,.248,.117)
  piece(pack,shirt,0,1.057,-.247,.143,.134,.07)
  for(const s of [-1,1])piece(pack,pants,s*.129,1.153,0,.158,.194,.15,new T.TorusGeometry(.93,.085,6,24)).rotation.y=Math.PI/2
  bones.Spine2.attach(pack)
 }
 if(staff){
  root.name='을왕리 안내 직원'
  // The bib follows the skinned torso. The flared hem moves with the pelvis.
  const skirt=new T.CylinderGeometry(.147,.172,.38,20,1,true,-1.32,2.64)
  const cloth=new T.Group()
  root.add(cloth)
  piece(cloth,apron,0,.733,.005,1,.99,.84,skirt)
  piece(cloth,0xe6d9bf,0,.914,.132,.219,.014,.008,box)
  piece(cloth,apron,0,.738,.152,.154,.127,.008,box)
  piece(cloth,0xf1dbbc,0,.801,.157,.154,.008,.007,box)
  bones.Hips.attach(cloth)
 }
 return actor
}
