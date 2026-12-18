// Haneuljungang-ro elevation. +x faces the road, -z is facade right.
export function officeExterior(block,board,tree){
 const stone=0xddd9cf,base=0x49484a,frame=0x18212d,glass=0x223755
 const front=Math.PI/2
 block(142.5,21,87.5,42.9,42,30.6,stone)
 block(142.5,5,87.5,43.08,10,30.85,base)
 block(142.5,42.26,87.5,43.36,.56,31.04,stone)
 block(141,43.6,90,13,3,10,0x777b80)
 // Asymmetric openings, including the continuous blue corner panes.
 const bays=[
  [4,2,2,2,1,2,2],[4,2,1,2,2,2,2],[4,1,2,2,2,1,3],[2,2,2,2,1,2,2,2],
  [1,3,1,2,2,1,5],[2,1,2,2,1,2,5],[2,2,2,1,2,1,5],[4,1,2,2,1,5]
 ]
 bays.forEach((row,i)=>{
  let column=0
  const y=12+i*4
  for(const size of row){
   const z=102.5-2*column-size
   const tall=size>=4||column===9
   const w=size*2-.88,h=tall?4:2.95
   block(164,y,z,.15,h,w,frame)
   block(164.09,y,z,.05,h-.13,w-.14,i%3===0?0x263955:0x20324e)
   for(let j=1;j<size;j++)block(164.14,y,z+w/2-j*w/size,.08,h,.068,frame)
   if(tall)block(164.14,y+.8,z,.08,.064,w,frame)
   column+=size
  }
  for(let j=0;j<10;j++){
   const x=123.5+j*4.18
   for(const z of [72.14,102.86]){
    block(x,y,z,3.18,2.94,.18,glass)
    block(x,y,z, .085,2.94,.23,frame)
   }
  }
  for(let j=0;j<7;j++)block(121,y,75.2+j*4.1,.18,2.85,3.16,glass)
 })
 for(let i=0;i<20;i++){
  const z=73.25+1.5*i
  block(164.13,4.81,z,.16,9.5,1.48,i%4===1?0x375477:0x223753)
  block(164.23,4.81,z-.75,.08,9.5,.065,frame)
 }
 for(const y of [3.25,4.72,6.3,9.42])block(164.25,y,87.5,.12,.11,30,frame)
 for(const z of [72.5,79.6,95.4,102.5])block(164.32,4.92,z,.68,9.84,.66,base)
 block(164.31,9.85,87.5,.73,.53,31,base)
 block(164.32,2.18,87.5,.49,4.36,5.5,frame)
 for(const z of [85.7,86.9,88.1,89.3]){
  block(164.59,1.66,z,.09,3.22,1.13,0x48647a)
  block(164.66,1.17,z,.07,.13,1.13,stone)
 }
 block(165.65,3.59,87.5,3,.24,6,frame)
 board('영종구청',164.69,5.28,87.5,6.8,1.78,front,'#16314c','#ffffff','YEONGJONG-GU OFFICE')
 board('신한은행',164.44,5.46,82.76,4.65,1.12,front,'#1449a3','#ffffff')
 board('영종구청',164.35,41.57,87.5,9.4,1.84,front,'#e1dfd7','#123b65')
 for(const z of [77,81,94,98])tree(168,z,5.65)
 for(let j=0;j<7;j++)block(166+j*1.5,.17,87.5,1.34,.032,.42,0xd8ac41)
}
