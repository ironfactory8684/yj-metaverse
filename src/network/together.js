import {cleanName,phrases,title} from './social.js'
const $=id=>document.getElementById(id)

// Nickname, preset phrases and the list of visitors in one dialog.
export function together({live,placeName,visit}){
 const dialog=$('together'),field=$('visitorName'),list=$('visitors')
 let timer
 try{live.setName(field.value=cleanName(localStorage.getItem('yj-name')||''))}catch{}
 for(const [i,text] of phrases.entries()){
  const b=document.createElement('button')
  b.type='button';b.textContent=text
  b.onclick=()=>{
   if(live.say(i))dialog.close()
   else $('togetherStatus').textContent='잠시 후 다시 보내 주세요.'
  }
  $('phrases').append(b)
 }
 function render(){
  const people=live.roster()
  $('visitorCount').textContent=people.length?people.length+'명이 함께 있어요':'지금은 다른 방문객이 없어요.'
  const focused=document.activeElement?.dataset.visitor
  list.replaceChildren(...people.map(p=>{
   const row=document.createElement('li'),name=document.createElement('span'),go=document.createElement('button')
   const reachable=p.room==='world'&&p.mode==='walk'
   name.textContent=title(p)+' · '+(p.room==='world'?placeName(p)+' 근처':'실내·이동 중')
   go.type='button';go.dataset.visitor=p.id;go.disabled=!reachable
   go.textContent=reachable?'옆으로 가기':'이동 중'
   go.onclick=()=>{
    const reason=visit(p)
    if(reason)$('togetherStatus').textContent=reason
    else dialog.close()
   }
   row.append(name,go)
   return row
  }))
  if(focused)list.querySelector('[data-visitor="'+focused+'"]')?.focus()
 }
 $('nameForm').onsubmit=e=>{
  e.preventDefault()
  const name=field.value=cleanName(field.value)
  try{localStorage.setItem('yj-name',name)}catch{}
  live.setName(name)
  $('togetherStatus').textContent=name?name+' 님으로 보여요.':'방문객 번호로 보여요.'
 }
 $('togetherOpen').onclick=()=>{
  $('togetherStatus').textContent=''
  render();dialog.showModal();timer=setInterval(render,2000)
 }
 $('togetherClose').onclick=()=>dialog.close()
 dialog.onclose=()=>clearInterval(timer)
 for(const event of ['keydown','keyup'])dialog.addEventListener(event,e=>e.stopPropagation())
}
