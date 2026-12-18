// T2 public 3F, looking in from the curb. M and N share the end bay.
export const counters=[...'NMLKJHGFEDCBA'].map((id,i)=>({id,x:[-120,-108,-89,-69,-50,-30,-12,12,30,50,70,90,111][i]}))
export const entrances=Array.from({length:12},(_,i)=>({number:12-i,x:(i-5.5)*19}))
export const halls=[[-69,'2D'],[-54,'2C'],[-46,'2B'],[-32,'2A'],[32,'1D'],[46,'1C'],[54,'1B'],[69,'1A']]
export function furnish({shop,box,panel,block,locations,metal,navy,ice,cylinder}){
 for(const [x,name] of [[-115,'하나 환전'],[-105,'사과떡볶이'],[-82,'수유실'],[-25,'화장실'],[-18,'쉐이크쉑'],[-11,'GS25'],[-5,'스카이팜 약국'],[2,'SK 로밍'],[10,'트래블메이트'],[18,'롯데리아'],[25,'화장실'],[82,'수유실'],[97,'우리 환전'],[117,'한진택배']])
  shop(x,-37,6,3,name,'Terminal 2',name.includes('약국')?'#b52a37':'#1a5363')
 for(const [x,n] of halls){
  box(x,2,-38,7,4,1,navy)
  for(const dx of [-2,0,2])box(x+dx,1.7,-37.4,1.85,3.4,.15,metal)
  panel(x,4.5,-37.3,7,1.1,[n+'  출국장  Departures'])
 }
 for(const [x,z,name] of [[-6,-20,'PASCUCCI'],[6,-20,'파리바게뜨'],[-101,28,'커피빈'],[-80,28,'빚은'],[-46,28,'우리 환전'],[59,28,'엔제리너스'],[81,28,'크리스피크림'],[102,28,'공차']]){
  shop(x,z,8,4,name,'T2',x<0?'#734031':'#194478')
  panel(x,3.55,z-2.1,8,.9,[name],'#214358',Math.PI)
 }
 for(const [x,z,name] of [[-49,22,'ATM'],[42,28,'KB ATM'],[-59,-30,'KB ATM'],[59,-30,'우리 ATM'],[-15,-29,'삼성화재'],[15,-29,'세금환급'],[-79,17,'동편 안내'],[60,17,'서편 안내'],[-69,21,'동편 로봇'],[0,29,'중앙 로봇'],[69,21,'서편 로봇']]){
  const robot=name.includes('로봇'),desk=name.includes('안내')
  block(x,z,robot?1:4,1.5)
  box(x,.65,z,robot?.48:4,1.3,robot?.48:1.5,desk?navy:ice,0,robot?cylinder:undefined)
  if(robot)box(x,1.32,z,.55,.43,.55,navy,0,cylinder)
  else box(x,1.35,z,4.2,.12,1.62,metal)
  panel(x,1.93,z+.8,3,.72,[name],desk?'#956203':'#006878')
  locations.push({x,z,name})
 }
}

// [shaft x, shaft z, landing z]. Main hall and curbside lobbies face opposite ways.
export const liftPositions=[-1,1].flatMap(s=>[[s*4.25,7,9.6],[s*1.35,-12,-14.6],[s*23,26,23.4]])
export function transportLobby({box,panel,block,metal,ice,ink},floor,banks,routes){
 const lifts=liftPositions.filter(([,z])=>floor!==0||z!==-12)
 for(const [x,z,landing] of lifts){
  const side=Math.sign(landing-z),face=z+side*1.06
  block(x,z,1.7,2)
  box(x,2.15,z,1.7,4.3,2,metal)
  for(const u of [-.35,.35])box(x+u,1.5,face,.67,3,.08,ice)
  box(x+.79,1.25,face,.12,.45,.12,ink)
  panel(x,3.55,face+side*.06,1.7,.7,['↕ EV  '+(floor?floor+'F':'B1')],'#075579',side>0?0:Math.PI)
 }
 const visible=banks.filter(b=>floor>=b.lower&&floor<=b.lower+b.levels&&
  (floor===b.lower||b.levels>1||floor===3))
 for(const {x,z,length,dx,levels} of visible){
  const w=dx?length:3.6,d=dx?3.6:length
  block(x,z,w,d)
  for(const s of [-1,1]){
   box(x+(dx?0:s*1.78),1,z+(dx?s*1.78:0),dx?w:.08,.1,dx?.08:d,metal)
   for(let i=-length/2;i<=length/2;i+=2)
    box(x+(dx?i:s*1.78),.5,z+(dx?s*1.78:i),.08,1,.08,metal)
   if(levels===2&&floor===2)box(x+s*w/2,.58,z,.1,1.16,d,metal)
  }
 }
 for(const f of routes){
  if(f.from!==floor||!f.length)continue
  const x=f.x-f.dx*.65,z=f.z-f.dz*.65
  panel(x,2.85,z,1.7,.54,[(f.dir>0?'↗ ':'↘ ')+(f.to?f.to+'F':'B1')+' 탑승'],'#006557',Math.atan2(-f.dx,-f.dz))
 }
 return {lifts,banks:visible.filter(b=>floor!==2||!b.dx)}
}
