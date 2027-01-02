import {Color} from 'three'

// Summer clothes: top, its colour, trousers, hair, hair colour, hat.
const looks=[
 ['tee',0x284363,0x393f49,'crop',0x221d19,'cap'],
 ['knit',0xb95137,0x364055,'bun',0x503425],
 ['tee',0xe6d7b6,0x7d95ad,'long',0x33261e,'sunhat'],
 ['knit',0x445b4a,0x323331,'thin',0x8d877d],
 ['tee',0x645175,0x3d5572,'bob',0x271a14],
 ['tee',0x327b83,0x2d3953,'crop',0x3b271e,'cap'],
 ['tee',0xe2b967,0x3d5572,'pony',0x5a3322],
 ['knit',0x87364a,0x494443,'part',0x30221a],
 ['tee',0xb0c5d0,0x202839,'part',0x201914],
 ['knit',0xf2dfcf,0x354658,'long',0x553729],
 ['tee',0x43516a,0x655347,'crop',0x2a2019],
 ['tee',0xa5654b,0x213340,'perm',0x8f877b,'sunhat']
]
/** One of the passers-by: children, parents, couples and grandparents. Staff wear an apron. */
export function beachPerson(avatar,group,index,apron){
 const staff=!!apron
 const child=!staff&&[6,10,15].includes(index),senior=staff?[2,8,10].includes(index):[3,11,14].includes(index)
 const male=!staff&&[0,3,5,8,10,12,14].includes(index)
 const id=staff?[7,1,10,4,9,6,2,7,4,1,10][index%11]:index%looks.length
 const [top,topColor,pants,cut,tint,hat]=looks[id]
 const suits=male?['crop','part','thin']:['bun','long','bob','pony','perm']
 const hair=senior?male?'thin':'perm':suits.includes(cut)&&cut!=='thin'&&cut!=='perm'?cut:suits[id%2]
 const actor=avatar(group,{id:index+(staff?21:0),male:male?1:0,child:child?1:0,senior:senior?1:0,top:staff?'knit':top,topColor,bottom:id%2?'wide':'slim',pants,
  hair,hairColor:senior?index%2?0x998f81:0xb3aba2:tint,...(hat&&!staff&&{hat,hatColor:hat==='sunhat'?0xe0c594:topColor,brim:hat==='sunhat'?0x6b4a36:topColor}),
  ...([2,4].includes(id)&&!child&&{glasses:1}),...(!staff&&[0,5,9].includes(id)&&{pack:pants}),...(staff&&{apron:new Color(apron).getHex()})})
 const {root}=actor
 if(!root)return actor
 const stature=root.scale.y
 actor.gait={stride:child?.92:senior?1.09:1.54*stature,
  reach:child?.84:senior?.73:.97,
  swing:child?1.22:senior?.53:male?.9:1,
  lean:senior?.092:child?.028:.01,
  speed:child?1.05:senior?.75:male?1.32:1.12}
 root.userData.gait=actor.gait
 if(staff)root.name='을왕리 안내 직원'
 return actor
}
