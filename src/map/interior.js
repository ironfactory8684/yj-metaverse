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
 function mark(x,y){
  c.fillStyle='#00654e';c.fillRect(x-16,y-9,32,18)
  c.fillStyle='white';c.font='bold 12px sans-serif';c.textAlign='center';c.fillText('출구',x,y+4)
 }
 c.save()
 if(rail||terminal){
  c.fillStyle='#172f40';c.fillRect(0,0,300,300)
  const edge=rail?h.hall.hallEdge(h.n):0
  const scale=h.aboard?7:rail?270/(52-edge):139/h.hall.half
  const origin=h.aboard?150:rail?285-38*scale:150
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
   c.fillRect(-half,-depth,2*half,2*depth)
   c.fillStyle='#57758a'
   for(const [x,z,w,d] of barriers)c.fillRect(x-w,z-d,w*2,d*2)
   c.fillStyle='#007757'
   for(const x of terminal)c.fillRect(x-3,depth-2,6,6)
  }
  c.restore();c.save()
  if(h.aboard){
   c.fillStyle="white";c.textAlign="center";c.font="bold 14px sans-serif"
   c.fillText(h.cabinSeat?"착석 중 · X 일어나기":"좌석 터치 · X 앉기",150,188)
  }else if(rail)mark(origin+(edge-10)*scale,205)
  else{
   if(terminal.length)mark(150,150+h.hall.depth*scale+16)
   c.fillStyle='#006557';c.fillRect(140,150+12*scale,20,12*scale)
   c.fillStyle='white';c.textAlign='center';c.font='bold 13px sans-serif'
   c.fillText('↕',150,150+18*scale+4)
  }
  if(terminal&&h.floor===0){
   c.fillStyle='#12558a';c.fillRect(126,114,48,18)
   c.fillStyle='white';c.fillText('AREX',150,127)
  }
  c.translate(origin+h.x*scale,150+h.z*scale);c.rotate(h.cabinSeat?.yaw??yaw)
  c.fillStyle='#fc482b';c.strokeStyle='white';c.lineWidth=1.4
  c.beginPath();c.moveTo(9,0);c.lineTo(-6,-6);c.lineTo(-6,6);c.closePath();c.fill();c.stroke()
 }else{
  h.hall.mini(canvas,h,yaw)
  if(h.floor===1||kind==='yard')mark(150,kind==='library'?222:kind==='museum'?282:261)
 }
 c.restore()
 const title=rail?(h.aboard?'열차 · 승강장':h.flight?'승강장 연결 통로':h.concourse?'대합실':h.hall.platformLevel[h.n]+' 승강장'):h.floor===0?(terminal?'B1 교통센터':'B1'):h.floor+'층'
 const hint=rail?(h.aboard?'E 하차 · 하차 예약':h.flight||h.concourse?'녹색 에스컬레이터 · 노란색 계단':'G 대합실로 이동'):terminal?'↕ 중앙 에스컬레이터 · 녹색선 자동 탑승':h.floor===1||kind==='yard'?'출구 앞에서 E':h.floor===0?'F로 1층 올라가기':'G로 1층까지 내려가세요'
 c.save();c.textAlign='center';c.fillStyle='white';c.font='bold 18px sans-serif'
 if(kind!=='museum'||h.floor!==1)c.fillText(title,150,23)
 const line=kind==='museum'&&h.floor===1?2:274
 c.fillStyle='#142e40';c.fillRect(22,line,256,22)
 c.fillStyle='#adf7de';c.font='bold 14px sans-serif';c.fillText(line===2?title+' · '+hint:hint,150,line+16)
 c.restore()
}
