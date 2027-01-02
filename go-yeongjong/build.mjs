// Writes dist/: one page per language with its own head, so search engines and link previews see it without running JS.
import {cpSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const SITE='https://go-yeongjong.vercel.app/'
const src=readFileSync('index.html','utf8')
const meta=JSON.parse(src.match(/id="meta">(.*?)<\/script>/)[1])
const swap=(html,from,to)=>{
  assert.equal(html.split(from).length,2,`expected exactly one: ${from}`)
  return html.replace(from,()=>to)
}

rmSync('dist',{recursive:true,force:true})
mkdirSync('dist')
cpSync('assets','dist/assets',{recursive:true})
cpSync('public','dist',{recursive:true})
writeFileSync('dist/index.html',src)
for(const [lang,m] of Object.entries(meta)){
  let html=swap(src,'<html lang="en">',`<html lang="${lang==='zh'?'zh-CN':lang}">`)
  html=swap(html,`<title>${meta.en.title}</title>`,`<title>${m.title}</title>`)
  html=swap(html,`property="og:title" content="${meta.en.title}"`,`property="og:title" content="${m.title}"`)
  for(const key of ['name="description"','property="og:description"'])
    html=swap(html,`${key} content="${meta.en.description}"`,`${key} content="${m.description}"`)
  html=swap(html,`rel="canonical" href="${SITE}"`,`rel="canonical" href="${SITE}${lang}"`)
  html=swap(html,`property="og:url" content="${SITE}"`,`property="og:url" content="${SITE}${lang}"`)
  writeFileSync(`dist/${lang}.html`,html)
}
