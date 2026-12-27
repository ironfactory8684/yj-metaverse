// Shared by the browser and server. Peers exchange an index, never free text.
export const phrases=['안녕하세요!','같이 걸어요','여기로 오세요','사진 찍어요','레일바이크 타요','고마워요!','멋진 풍경이에요','또 만나요']
export const phraseTime=4500
export const nameLength=10
export function cleanName(value){
 if(typeof value!=='string')return ''
 return [...value.normalize('NFC').replace(/[^\p{Script=Hangul}\p{Script=Latin}\p{N} _-]/gu,'').replace(/\s+/g,' ').trim()].slice(0,nameLength).join('').trim()
}
export const title=p=>p.name||'방문객 '+p.id
