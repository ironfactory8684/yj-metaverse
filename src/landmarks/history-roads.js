// Metres relative to Taepyeongnu, traced from the driveway fork and turnaround.
export const fork=[-316,-16],turn=[-283,32]
export const museumLoop=[fork,[-307,-20],[-304,-20],[-302,-18],[-273,24],[-272.5,27],[-274,29],[-280,33],turn,[-286,29],fork]
export const westLane=[[-329.6,-12.8],[-324,7],[-320,25],[-318,42],[-318,58],[-320,79],[-323,99],[-325,110]]
export const parkingAngle=Math.atan2(29,42)
export function historyRoads(data){
 const local=line=>line.map(([x,z])=>[7102+x,23+z])
 const lane=data.roads.find(([name,type,,,,p])=>!name&&type==='service'&&p[0][0]===6772.4&&p[0][1]===10.2)
 if(!lane)return
 lane[5]=local(westLane)
 lane[5][0]=[6772.4,10.2]
 lane[2]=6.2
 data.roads.push(['','service',6,0,0,[lane[5][0],...local(museumLoop)]],
  ['','service',5.5,0,0,[lane[5][0],...local([[-334,-31],[-338,-50]])]])
}
