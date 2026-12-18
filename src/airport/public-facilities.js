// General area, airport.kr/geomap/ap_en/view.do. Rows are ordered as seen on
// the public map. Positions are compressed around the playable hall's cores.
// [x, z, name, category, frontage width]. Positive z points toward the curb.
const t1=[
 [
  [-97,12,'크린업에어','service'],[-86,9,'유실물관리소','service',10],
  [-56,0,'화장실','wc',5],[-45,-6,'KB국민은행','bank'],[-34,-7,'만석장'],[-23,-7,'전동집'],
  [-19,2,'한식소담길'],[10,-6,'올리브영','shop',7],[19,-6,'남산왕돈까스'],
  [29,-6,'리틀싱카이'],[39,-6,'손수옥'],[19,2,'컬리너리스퀘어'],[30,2,'타코벨'],
  [50,-4,'우리은행','bank'],[63,0,'화장실','wc',5],[78,5,'국제성모병원 공항의료센터','health',14],
  [92,7,'SPA at Home','service',10],[-41,17,'화장실','wc',5],[-29,16,'할리스'],
  [-15,16,'화장실','wc',5],[15,16,'화장실','wc',5],[29,16,'스타벅스'],[41,17,'화장실','wc',5],[51,18,'신세계약국','health']
 ],
 [
  [-103,-18,'푸드가든'],[-93,-17,'수유실','care',6],[-80,-18,'E 입국장','gate',11],
  [-69,-19,'노말커피'],[-58,-19,'화장실','wc',5],[-47,-19,'CU','shop',7],
  [-35,-19,'D 입국장','gate',11],[-24,-17,'폴 바셋'],[-16,-14,'플로포트 꽃집','shop',6],
  [-21,-26,'화장실','wc',5],[-12,-21.7,'K-푸드 빌리지'],[12,-21.7,'롯데리아'],[21,-26,'화장실','wc',5],
  [15,-14,'K-Books','shop',6],[25,-17,'묵요쿠'],[35,-19,'C 입국장','gate',10],
  [47,-19,'CU','shop',7],[56,-19,'화장실','wc',5],[68,-18,'미미단단'],[79,-18,'B 입국장','gate',11],
  [91,-16,'수유실','care',6],[102,-15,'뚜레쥬르'],
  [-43,21,'안내데스크','info'],[-30,23,'KB 환전','bank'],[-15,21,'버스 매표소','service'],
  [0,16,'AED','health',3],[1,27,'의료관광 안내','info',6],[16,21,'버스 매표소','service'],
  [29,23,'우리은행 ATM','bank',7],[43,21,'안내데스크','info']
 ],
 [
  [-55,-6,'화장실','wc',5],[17,-6,'하나은행','bank'],[40,-6,'우편취급국','service',11],[54,-6,'화장실','wc',5]
 ]
]
const t2=[
 [
  [-48,-4,'하나은행','bank'],[-37,-4,'우리은행','bank'],[-27,-4,'화장실','wc',5],
  [-17,-4,'황생가칼국수'],[17,-4,'올리브영','shop'],[27,-4,'화장실','wc',5],[36,-4,'KB국민은행','bank'],
  [47,-4,'밸런스약국','health'],[60,-3,'인하대병원','health',12],[72,-2,'화장실','wc',5],
  [83,-1,'여행자 세관','service',10],[-45,23,'크린업에어','service'],[15,22,'전동집'],[32,22,'별미분식'],[46,22,'SK렌터카','service']
 ],
 [
  [-95,-20,'수유실','care',6],[-80,-22,'B 입국장','gate',12],[-65,-24,'KB 환전','bank'],
  [-55,-25,'화장실','wc',5],[-46,-26,'스타벅스'],[-34,-27,'K-mealkit'],[-24,-28,'화장실','wc',5],
  [-15,-27,'파리크라상'],[-6,-26,'수유실','care',6],[14,-26,'CU','shop',7],[24,-27,'롯데리아'],
  [34,-27,'화장실','wc',5],[44,-26,'삼청당'],[56,-25,'화장실','wc',5],[65,-24,'우리 환전','bank'],
  [80,-22,'A 입국장','gate',12],[-38,-3,'LG U+ 로밍','service'],[38,-3,'KT 로밍 24H','service'],
  [-89,17,'안내데스크','info'],[-44,21,'우리 환전','bank'],[13,20,'환승투어 안내','info'],[47,21,'하나은행 ATM','bank']
 ],
 [
  [-13,-8,'국가유산 감정관실','service',6],[9,-33,'농림축산검역본부','service',11],
  [-5,-28,'병무청','service'],[8,-26,'여행자 세관','service'],[-11,-19,'여권민원실','service'],
  [0,-19,'정부종합행정센터','service',10],[11,-19,'국제운전면허','service']
 ]
]

const colors={food:'#82452c',wc:'#00778c',bank:'#184d85',health:'#a62739',service:'#354c67',shop:'#286149',gate:'#164581',care:'#007b76',info:'#956205'}
export function facilities(two,floor,{box,panel,block,metal,ice,ink,oak}){
 return (two?t2:t1)[floor].map(([x,z,name,type='food',width=8])=>{
  const desk=type==='info'||name==='AED',gate=type==='gate'
  const color=colors[type],d=desk?1.4:3.2,h=desk?1.18:3.9
  block(x,z,width,d)
  box(x,h/2,z,width,h,d,desk?ice:ink)
  if(desk)box(x,h,z,width+.12,.12,d+.15,oak)
  for(const side of [-1,1]){
   const face=z+side*(d/2+.06),angle=side<0?Math.PI:0
   if(!desk){
    box(x,1.5,face,width-.18,2.95,.1,gate?0x7699a4:0x426276)
    for(const s of [-1,1]){
     box(x+s*width*.46,1.52,face+side*.08,.15,3,.16,type==='food'?oak:metal)
     box(x+s*1.03,1.5,face+side*.08,.06,3,.1,ice)
     if(type==='food'||type==='shop'){
      box(x+s*width*.3,.6,face+side*.12,width*.28,1.15,.2,oak)
      for(let k=0;k<3;k++)box(x+s*width*.3,1.2+k*.49,face+side*.16,width*.28,.05,.2,0xffdda0)
     }
    }
    box(x,3,face+side*.09,width,.065,.14,0xffefc6)
   }
   panel(x,desk?.67:3.49,face+side*.12,width-.16,desk?.86:.94,[name],color,angle)
  }
  if(desk){
   box(x,2,z,.12,2,.12,metal)
   for(const s of [-1,1])panel(x,2.7,z+s*.11,1.4,1.4,[name==='AED'?'+':'?'],color,s>0?0:Math.PI)
  }
  return {x,z,name,width,color}
 })
}
