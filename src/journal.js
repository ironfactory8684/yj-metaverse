const dialog=document.getElementById('journal')
const field=dialog.querySelector('textarea')
const save=document.getElementById('journalSave')
const status=document.getElementById('journalStatus')
const entries=document.getElementById('entries')
const writer=document.getElementById('writer')
const refresh=document.getElementById('refreshNotes')
let busy=false
function message(note,parentId){
 const block=document.createElement('div')
 if(parentId)block.className='comment'
 const name=document.createElement('b')
 name.textContent=note.name
 const time=document.createElement('time')
 time.textContent=new Date(note.created).toLocaleString('ko-KR')
 const body=document.createElement('p')
 body.textContent=note.text
 if(note.mine){
  const remove=document.createElement('button')
  remove.className='remove'
  remove.textContent='삭제'
  remove.onclick=()=>{
   const prompt=parentId?'댓글을 삭제할까요?':'이 글과 달린 댓글을 모두 삭제할까요?'
   if(!busy&&confirm(prompt))update('DELETE',{id:note.id,parentId},block.closest('article').querySelector('output'))
  }
  block.append(remove)
 }
 const like=document.createElement('button')
 like.type='button'
 like.className='like'
 like.dataset.likeId=note.id
 like.setAttribute('aria-pressed',String(!!note.liked))
 like.setAttribute('aria-label',(parentId?'댓글':'글')+' 좋아요 '+(note.likes??0)+'개')
 like.textContent=(note.liked?'♥':'♡')+' 좋아요 '+(note.likes??0)
 like.onclick=()=>update('POST',{action:'like',id:note.id,parentId,liked:!note.liked},block.closest('article').querySelector('output'))
 block.append(name,time,body,like)
 return block
}

function setComposer(button,open){
 const form=document.getElementById(button.getAttribute('aria-controls'))
 form.hidden=!open
 button.setAttribute('aria-expanded',String(open))
 const reply=button.id!=='newNote'
 button.textContent=open?(reply?'취소':'−'):(reply?'+ 댓글':'+')
 button.setAttribute('aria-label',(reply?'댓글':'새 글')+(open?' 작성 취소':' 쓰기'))
 if(open){
  if(!reply)dialog.scrollTop=0
  form.querySelector('textarea').focus()
 }
}
function bindComposer(button){
 button.onclick=()=>setComposer(button,button.getAttribute('aria-expanded')!=='true')
}
bindComposer(document.getElementById('newNote'))

function thread(id){
 const article=document.createElement('article')
 article.dataset.id=id
 article.innerHTML=`<div></div><div class="replies">
 <div class="replyBar"><span></span><button class="compose" aria-label="댓글 쓰기" aria-expanded="false">+ 댓글</button></div>
 <form hidden>
 <input maxlength="16" aria-label="댓글 별명" placeholder="별명 (비우면 익명)">
 <textarea rows="2" maxlength="300" required aria-label="댓글" placeholder="공개 댓글을 남겨 주세요 (300자 이내)"></textarea>
 <button disabled>댓글 남기기</button>
 </form><div class="comments"></div></div><output role="status"></output>`
 const form=article.querySelector('form')
 form.id='reply-'+id
 const add=article.querySelector('.compose')
 add.setAttribute('aria-controls',form.id)
 bindComposer(add)
 const input=form.querySelector('textarea')
 const nickname=form.querySelector('input')
 nickname.value=writer.value
 input.oninput=()=>{form.querySelector('button').disabled=!input.value.trim()}
 form.onsubmit=e=>{
  e.preventDefault()
  if(input.value.trim())update('POST',{parentId:id,text:input.value.trim(),name:nickname.value.trim()},article.querySelector('output'),input)
 }
 return article
}

const sortButtons=document.querySelectorAll('#journalSort button')
let sortOrder='latest'
let notes=[],count=100
const older=document.getElementById('olderNotes')
for(const button of sortButtons){
 button.onclick=()=>{
  if(sortOrder===button.value)return
  sortOrder=button.value
  for(const option of sortButtons)option.setAttribute('aria-pressed',String(option===button))
  render()
 }
}

function render(){
 const ordered=[...notes].sort((a,b)=>{
  const byLikes=sortOrder==='likes'?(b.likes??0)-(a.likes??0):0
  return byLikes||b.created-a.created
 })
 const previous=new Map([...entries.children].map(el=>[el.dataset.id,el]))
 ordered.forEach((note,index)=>{
  const article=previous.get(note.id)||thread(note.id)
  previous.delete(note.id)
  article.firstElementChild.replaceWith(message(note))
  const comments=note.comments||[]
  article.querySelector('.replyBar span').textContent='댓글 '+comments.length+'개'
  article.querySelector('.comments').replaceChildren(...comments.map(c=>message(c,note.id)))
  const add=article.querySelector('.compose')
  add.hidden=comments.length>=20
  if(add.hidden)setComposer(add,false)
  article.querySelector('output').textContent=comments.length>=20?'댓글은 글마다 20개까지 남길 수 있어요.':''
  if(entries.children[index]!==article)entries.insertBefore(article,entries.children[index]||null)
 })
 for(const article of previous.values())article.remove()
}
function enableSave(){save.disabled=busy||!field.value.trim()}
async function update(method='GET',data,feedback=status,input=field){
 if(busy)return
 busy=refresh.disabled=true
 enableSave()
 feedback.textContent=method==='GET'?'글을 불러오는 중…':'저장 중…'
 let reading=method==='GET'
 try{
  if(!reading){
   const response=await fetch('/api/guestbook',{method,headers:{'X-YJ-Write':'1','Content-Type':'application/json'},body:JSON.stringify(data)})
   if([404,409,429,507].includes(response.status)){
    feedback.textContent=response.status===404?'글이나 댓글이 삭제됐어요. 새로고침해 주세요.':response.status===409?'댓글이 20개 찼어요.':response.status===507?'방명록이 가득 찼어요.':'잠시 후 다시 남겨 주세요.'
    return
   }
   if(!response.ok)throw Error()
   if(method==='POST'&&!data.action&&input.value.trim()===data.text){
    input.value=''
    input.oninput()
    setComposer(input===field?document.getElementById('newNote'):input.closest('article').querySelector('.compose'),false)
   }
   reading=true
  }
  const url='/api/guestbook?count='+count
  let response=await fetch(url)
  if(response.status>=500)response=await fetch(url)
  if(!response.ok)throw Error()
  notes=await response.json()
  const focusedLike=data?.action==='like'&&document.activeElement?.classList.contains('like')
  render()
  older.hidden=notes.length<count||count>=1000
  if(focusedLike)entries.querySelector('[data-like-id="'+data.id+'"]')?.focus({preventScroll:true})
  status.textContent=notes.length?'글 '+notes.length+'개를 보고 있어요.':'아직 글이 없어요. 첫 이야기를 남겨 주세요.'
 }catch{
  feedback.textContent=reading?'글을 불러오지 못했어요. 새로고침해 주세요.':'변경을 확인하지 못했어요. 새로고침해 주세요.'
 }finally{
  busy=refresh.disabled=false
  enableSave()
 }
}
document.getElementById('journalOpen').onclick=()=>{
 for(const button of dialog.querySelectorAll('.compose[aria-expanded="true"]'))setComposer(button,false)
 dialog.showModal()
 dialog.scrollTop=0
 update()
}
refresh.onclick=()=>update()
older.onclick=()=>{count+=100;update()}
document.getElementById('journalClose').onclick=()=>dialog.close()
for(const event of ['keydown','keyup'])dialog.addEventListener(event,e=>e.stopPropagation())
field.oninput=enableSave
dialog.querySelector('form').onsubmit=e=>{
 e.preventDefault()
 const text=field.value.trim()
 if(text)update('POST',{text,name:writer.value.trim()})
}
