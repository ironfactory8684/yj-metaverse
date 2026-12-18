// Heights above the promenade, with b measured seaward from the rail centre.
export const wallHeight=1.38
export const grade=.17
export function bankHeight(b){
 if(b<=11.16)return 0
 if(b<12.04)return .78*(b-11.16)/.88
 return .78-grade*(b-12.04)-.29*Math.max(0,b-16.25)
}
