import {cabinSeats} from '../transport/arex-cabin.js'
// Use the same door coordinates for navigation and collision checks.
export function atDoor(h,yard){
 if(h.stair||h.reading||h.zoom||h.aboard)return false
 if(h.hall.updateRail)return h.concourse&&!h.flight&&h.x<h.hall.hallEdge(h.n)-12&&h.z>3.5&&h.z<8
 if(h.hall.doors)return h.z>h.hall.depth-3.4&&h.hall.doors.some(x=>Math.abs(h.x-x)<2.25)
 return (h.floor===1||yard)&&Math.abs(h.x)<1.69&&h.z>7.2
}

export function floorPlan(h,yaw,kind){
 const canvas=document.getElementById('map'),c=canvas.getContext('2d')
 const rail=h.hall.updateRail,terminal=h.hall.doors
 const detail=(h.hall.locations||h.hall.banks||h.hall.lowerBanks)&&document.body.classList.contains('map-large')
 const size=detail?600:300
 if(canvas.width!==size)canvas.width=canvas.height=size
 function mark(x,y){
  c.fillStyle='#00654e';c.fillRect(x-16,y-9,32,18)
  c.fillStyle='white';c.font='bold 12px sans-serif';c.textAlign='center';c.fillText('출구',x,y+4)
 }
 c.save()
 if(detail)c.scale(2,2)
 if(rail||terminal){
  c.fillStyle='#172f40';c.fillRect(0,0,300,300)
  const edge=rail?h.hall.hallEdge(h.n):0
  const scale=detail?110/h.hall.depth:h.hall.show?4.25:h.aboard?7:rail?270/(52-edge):139/h.hall.half
  const pan=detail?Math.sign(h.x)*Math.min(h.hall.half-145/scale,Math.max(0,Math.abs(h.x)-18)):0
  const origin=detail?150-pan*scale:h.aboard?150:rail?285-38*scale:150
  c.translate(origin,150);c.scale(scale,scale)
  c.fillStyle='#dae5e7'
  if(h.aboard){
   c.fillRect(-19,-3.46,38,3.22)
   for(const seat of cabinSeats){
    c.fillStyle=seat.priority?'#98436f':'#156496'
    c.fillRect(seat.x-.22,seat.z-.3,.44,.6)
   }
   c.fillStyle=h.travel?'#ecab36':'#17cb94'
   for(let x=-15;x<=15;x+=5)c.fillRect(x-.75,-.3,1.5,.5)
  }else if(rail){
   c.fillRect(-38,0,76,8)
   c.fillStyle='#81a7bc';c.fillRect(-17,-3,34,3)
   c.fillStyle='#ccd9da';c.fillRect(edge-14,0,14,12)
   c.fillStyle='#008963';c.fillRect(edge,3.5,-12-edge,4.5)
   c.fillStyle='#ffc64a';c.fillRect(edge,5,-12-edge,1.5)
  }else{
   const {half,depth,barriers}=h.hall
   if(h.hall.show)c.fillRect(-half,-28,20,41)
   else c.fillRect(-half,-depth,2*half,2*depth)
   c.fillStyle='#57758a'
   for(const [x,z,w,d] of barriers)c.fillRect(x-w,z-d,w*2,d*2)
   c.fillStyle='#007757'
   for(const x of terminal)c.fillRect(x-3,depth-2,6,6)
  }
  c.restore();c.save()
  if(detail)c.scale(2,2)
  if(h.aboard){
   c.fillStyle="white";c.textAlign="center";c.font="bold 14px sans-serif"
   c.fillText(h.cabinSeat?"착석 중 · X 일어나기":"좌석 터치 · X 앉기",150,188)
  }else if(rail)mark(origin+(edge-10)*scale,205)
  else{
   if(detail&&h.hall.locations)departureLabels(c,h.hall,origin,scale)
   else if(terminal.length&&detail){
    c.textAlign='center';c.font='bold 7px sans-serif';c.fillStyle='#006557'
    for(const [i,x] of terminal.entries())c.fillText((terminal.length-i)+'번',origin+x*scale,150+(h.hall.depth-3)*scale)
   }else if(terminal.length)mark(origin,150+h.hall.depth*scale+16)
   if(detail&&h.hall.amenities){
    c.textAlign='center';c.font='bold 7px sans-serif'
    for(const {x,z,name,color,width} of h.hall.amenities){
     const px=origin+x*scale,py=150+z*scale,w=Math.max(13,Math.min(width*scale+2,name.length*7+5))
     c.fillStyle=color;c.fillRect(px-w/2,py-5,w,10)
     c.fillStyle='white';c.fillText(name,px,py+2.5,w-2)
    }
   }
   if(h.hall.banks){
    c.textAlign='center'
    for(const {x,z,dx,length} of h.hall.banks){
     const px=origin+x*scale,py=150+z*scale,w=dx?length*scale:10,d=dx?10:length*scale
     c.fillStyle='#006557';c.fillRect(px-w/2,py-d/2,w,d)
     c.fillStyle='white';c.font='bold 9px sans-serif';c.fillText(dx?'⇄ 1F–3F':'↕',px,py+3,w)
    }
    if(detail)for(const [x,z] of h.hall.lifts){
     const px=origin+x*scale,py=150+z*scale
     c.fillStyle='#164272';c.fillRect(px-3.6,py-4,7.2,8)
     c.fillStyle='white';c.font='bold 6px sans-serif';c.fillText('EV',px,py+2,7)
    }
    if(h.floor<=1){
     c.fillStyle='#006557';c.fillRect(origin,150+12*scale,4*scale,12*scale)
    }
   }else if(!detail&&h.hall.lifts&&h.floor===3){
    c.fillStyle='#006557'
    for(const x of [-7,7])for(const z of [-23.8,-5.2])
     c.fillRect(origin+x*scale-5,150+z*scale-3,10,6)
    c.fillStyle='white';c.textAlign='center';c.font='bold 8px sans-serif'
    for(const x of [-7,7])for(const z of [-23.8,-5.2])
     c.fillText('⇄',origin+x*scale,150+z*scale+2)
   }
   if(h.hall.lowerBanks&&h.floor<3){
    c.textAlign='center'
    const rows=[...h.hall.lowerBanks]
    if(h.floor===2)for(const x of [-6.5,6.5])for(const z of [-5.2,-23.8])rows.push({x,z,lower:2})
    for(const {x,z,lower} of rows){
     const px=origin+x*scale,py=150+z*scale,w=9*scale
     c.fillStyle='#006557';c.fillRect(px-w/2,py-1.6*scale,w,3.2*scale)
     if(detail){
      c.fillStyle='white';c.font='bold 7px sans-serif'
      c.fillText(['B1↔1F','1↔2F','2↔3F'][lower],px,py+2.5,w-1)
     }
    }
    if(detail)for(const [x,z] of h.hall.lifts){
     const px=origin+x*scale,py=150+z*scale
     c.fillStyle='#164272';c.fillRect(px-4.5,py-4,9,8)
     c.fillStyle='white';c.font='bold 6px sans-serif';c.fillText('EV',px,py+2)
    }
    if(h.floor<=1){
     c.fillStyle='#ab6700';c.fillRect(origin+3.8*scale,150+12*scale,3*scale,12*scale)
    }
   }
   if(!h.hall.banks&&!h.hall.lowerBanks&&!detail&&!h.hall.show){c.fillStyle='#006557';c.fillRect(140,150+12*scale,20,12*scale)
   c.fillStyle='white';c.textAlign='center';c.font='bold 13px sans-serif'
   c.fillText('↕',150,150+18*scale+4)}
  }
  if(terminal&&h.floor===0){
   const gateY=detail?150-14*scale:123
   c.fillStyle='#12558a';c.fillRect(origin-24,gateY-9,48,18)
   c.fillStyle='white';c.textAlign='center';c.font='bold 11px sans-serif';c.fillText('AREX',origin,gateY+4)
  }
  c.translate(origin+h.x*scale,150+h.z*scale);c.rotate(h.cabinSeat?.yaw??yaw)
  c.fillStyle='#fc482b';c.strokeStyle='white';c.lineWidth=1.4
  c.beginPath();c.moveTo(9,0);c.lineTo(-6,-6);c.lineTo(-6,6);c.closePath();c.fill();c.stroke()
 }else{
  h.hall.mini(canvas,h,yaw)
  if(h.floor===1||kind==='yard')mark(h.hall.exitX??150,h.hall.exitY??(kind==='library'?222:kind==='museum'?282:261))
 }
 c.restore()
 const title=rail?(h.aboard?'열차 · 승강장':h.flight?'승강장 연결 통로':h.concourse?'대합실':h.hall.platformLevel[h.n]+' 승강장'):h.floor===0?(terminal?'B1 교통센터':'B1'):h.floor+'층'
 const hint=h.hall.show?'F 시점 전환 · E 나가기':rail?(h.aboard?'E 하차 · 하차 예약':h.flight||h.concourse?'녹색 에스컬레이터 · 노란색 계단':'G 대합실로 이동'):h.hall.banks?'↕ 중앙 양측 · EV 승강기':h.hall.lowerBanks&&h.floor<3?'⇄ 중앙 양쪽 에스컬레이터 · EV 승강기':h.hall.plan?.lifts?'⇄ 중앙 홀 네 모서리 · EV 승강기':terminal?'↕ 중앙 에스컬레이터 · 녹색선 자동 탑승':h.floor===1||kind==='yard'?'출구 앞에서 E':h.floor===0?'F로 1층 올라가기':'G로 1층까지 내려가세요'
 c.save();if(detail)c.scale(2,2)
 c.textAlign='center';c.fillStyle='white';c.font='bold 18px sans-serif'
 if(kind!=='museum'||h.floor!==1)c.fillText(title,150,23)
 const line=kind==='museum'&&h.floor===1?2:274
 c.fillStyle='#142e40';c.fillRect(22,line,256,22)
 c.fillStyle='#adf7de';c.font='bold 14px sans-serif';c.fillText(line===2?title+' · '+hint:hint,150,line+16)
 c.restore()
}

function departureLabels(c,{locations,plan,depth},origin,scale){
 const {counters,entrances,halls}=plan
 function tag(x,z,name,color,width=32){
  const px=origin+x*scale,py=150+z*scale
  c.fillStyle=color
  c.fillRect(px-width/2,py-5,width,10)
  c.fillStyle='white'
  c.textAlign='center'
  c.font='bold 7.5px sans-serif'
  c.fillText(name,px,py+2.7,width-2)
 }
 for(const {id,x} of counters)tag(x,0,id,'#215197',14)
 for(const {number,x} of entrances)tag(x,depth+1,number+'번','#00654e',21)
 for(const [x,n] of halls)tag(x,plan.furnish?-31:-32,plan.furnish?n:n+' 출국장','#123963',plan.furnish?17:28)
 let index=0
 for(const {x,z,name} of locations){
  if(plan.furnish)tag(x,z,name,z>15?'#126876':'#345369',Math.min(31,name.length*6+4,z<-33?16:31))
  else if(z<-30){
   const row=index++%3
   tag(x,-33+row*3.5,name,'#345369',Math.min(36,name.length*6+4))
  }else tag(x,z,name,'#126876',26)
 }
 if(plan.furnish){
  tag(0,1,'한글 빛','#583f7f',21)
  tag(0,35,'모빌','#583f7f',17)
  return
 }
 tag(0,-19,'미디어타워','#583f7f',40)
 tag(-10,19,'안내','#976304',20)
 tag(0,27,'로봇 만남존','#00654e',41)
 for(const [x,z] of plan.lifts)tag(x,z<0?-26:z,'EV','#385873',9)
 for(const x of [-7.5,7.5])for(const z of [-22,-5])tag(x,z,'⇄','#006557',16)
}
