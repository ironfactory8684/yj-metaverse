// Use the same door coordinates for navigation and collision checks.
export function atDoor(h,yard){
 if(h.stair||h.reading||h.zoom||h.aboard)return false
 if(h.hall.updateRail)return Math.abs(h.x+11)<1.6&&Math.abs(h.z-5.55)<1.4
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
  const scale=rail?3.6:139/h.hall.half
  c.translate(150,150);c.scale(scale,scale)
  c.fillStyle='#dae5e7'
  if(rail){
   c.fillRect(-38,0,76,8)
   c.fillStyle='#81a7bc';c.fillRect(-17,-3,34,3)
   c.fillStyle='#116551';c.fillRect(-18,4,7,3)
  }else{
   const {half,depth,barriers}=h.hall
   c.fillRect(-half,-depth,2*half,2*depth)
   c.fillStyle='#57758a'
   for(const [x,z,w,d] of barriers)c.fillRect(x-w,z-d,w*2,d*2)
   c.fillStyle='#007757'
   for(const x of terminal)c.fillRect(x-3,depth-2,6,6)
  }
  c.restore();c.save()
  if(rail)mark(110,193)
  else mark(150,150+h.hall.depth*scale+16)
  c.translate(150+h.x*scale,150+h.z*scale);c.rotate(yaw)
  c.fillStyle='#fc482b';c.strokeStyle='white';c.lineWidth=1.4
  c.beginPath();c.moveTo(9,0);c.lineTo(-6,-6);c.lineTo(-6,6);c.closePath();c.fill();c.stroke()
 }else{
  h.hall.mini(canvas,h,yaw)
  if(h.floor===1||kind==='yard')mark(150,kind==='library'?222:kind==='museum'?282:261)
 }
 c.restore()
 const title=rail?(h.aboard?'열차 · 승강장':'승강장'):h.floor+'층'
 const hint=rail?'계단 앞에서 G':terminal?'초록색 문 앞에서 E':h.floor===1||kind==='yard'?'출구 앞에서 E':'G로 1층까지 내려가세요'
 c.save();c.textAlign='center';c.fillStyle='white';c.font='bold 18px sans-serif'
 if(kind!=='museum'||h.floor!==1)c.fillText(title,150,23)
 const line=kind==='museum'&&h.floor===1?2:274
 c.fillStyle='#142e40';c.fillRect(22,line,256,22)
 c.fillStyle='#adf7de';c.font='bold 14px sans-serif';c.fillText(line===2?title+' · '+hint:hint,150,line+16)
 c.restore()
}
