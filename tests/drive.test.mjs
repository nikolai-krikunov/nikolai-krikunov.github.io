import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {load,read,publicMedia,mediaLang,mediaFor,languages,safeMirror,accessCopy,validate} from '../tools/model.mjs'
import {ui} from '../i18n/ui.mjs'
import {build,verify} from '../site/render.mjs'

const db=load()
const media=publicMedia(db,true).filter(a=>a.mirror)
const card=(a,lang='ru')=>lang+'/sources/'+a.source.split('#')[0]+'/index.html'
fs.mkdirSync('.generated',{recursive:true})
const root=fs.mkdtempSync('.generated/drive-')
test.after(()=>fs.rmSync(root,{recursive:true,force:true}))

test('the Markdown card, file fingerprint and Drive address agree',()=>{
 const a=media[0],b=media[1]
 assert.equal(safeMirror(a.mirror),a.mirror)
 for(const url of [a.mirror+'?usp=sharing',a.mirror.replace('/file/d/','/drive/folders/'),a.mirror.replace('https:','http:'),a.mirror.replace('.com/', '.com.example/')]){
  assert.throws(()=>safeMirror(url))
 }
 const d=structuredClone(db)
 d[a.id].body=d[a.id].body.replace(a.mirror,b.mirror)
 assert.throws(()=>validate(d),/Markdown/)
 for(const [first,other] of [[a,b],[b,a]]){
  d[first.id].mirror=other.mirror
  d[first.id].body=first.body.replace(first.mirror,other.mirror)
 }
 assert.throws(()=>validate(d),/SHA-256/)
})

test('each file has distinct local, public Drive and source links in all languages',()=>{
 const dir=root+'/published'
 assert.equal(media.length,128)
 assert.equal(new Set(media.map(a=>a.mirror)).size,128)
 build(db,dir)
 const other=accessCopy(db['s-0008'])
 assert(other.endsWith('.pdf#page=6')&&read('docs/index/sources.md').includes(other))
 for(const l of languages){
  const standard=read(dir+'/'+l+'/sources/s-0008/index.html')
  assert(standard.includes(other)&&standard.includes(db['s-0008'].direct))
  assert(!read(dir+'/'+l+'/sources/s-0007/index.html').includes(other))
 }
 for(const a of media)for(const l of languages){
  const html=read(dir+'/'+card(a,l))
  if(mediaLang(a)&&mediaLang(a)!==l){
   assert(!html.includes(a.mirror))
   continue
  }
  const row=html.split('<li id="'+a.id+'">')[1]?.split('</li>')[0]
  assert(row?.includes('documents/'+a.asset),a.id)
  assert(row.includes('href="'+a.origin.replaceAll('&','&amp;')+'"'))
  assert(row.includes('href="'+a.mirror+'"'))
  assert(row.includes(ui(l).mirror))
  assert.equal(html.split(a.mirror).length,2)
 }
})

test('localized copies come first, match the Markdown index and inherit withdrawal',()=>{
 const dir=root+'/languages'
 build(db,dir)
 for(const lang of languages){
  const rows=mediaFor(db,lang)
  assert.equal(rows.length,lang==='ru'?40:62)
  if(lang==='ru')continue
  const index=read('docs/index/media-'+lang+'.md')
  const localized=rows.filter(a=>mediaLang(a))
  assert.equal(new Set(localized.map(a=>a.parent)).size,22)
  for(const a of localized){
   const page=read(dir+'/'+card(a,lang))
   const p=db[a.parent]
   assert(page.indexOf(a.mirror)<page.indexOf(p.mirror))
   assert(index.split('\n').some(row=>row.includes(a.mirror)&&row.includes(a.asset)&&row.includes(p.id+'.md')))
   assert(a.body.includes(']('+p.id+'.md)'))
  }
 }
 const data=structuredClone(db)
 data['a-6005'].rights='withdrawn'
 for(const lang of languages)assert(!mediaFor(data,lang).some(a=>a.parent==='a-6005'))
 const changed=structuredClone(db)
 changed['a-7105'].body+=' A change.'
 assert.throws(()=>validate(changed),/соответствие публикации/)
})
test('unlisted addresses, copied hrefs and exchanged file links fail verification',()=>{
 const dir=root+'/mismatch'
 build(db,dir)
 const invalid=(path,change)=>{
  const file=dir+'/'+path
  const src=read(file)
  fs.writeFileSync(file,change(src))
  try{assert.throws(()=>verify(dir,db),/Google Drive/)}
  finally{fs.writeFileSync(file,src)}
 }
 const a=media[0],b=media.find(x=>x!==a&&card(x)===card(a))
 const unknown=new URL('/file/d/'+'X'.repeat(33)+'/view',a.mirror).href
 invalid(card(a),s=>s.replace(a.mirror,b.mirror))
 invalid(card(a),s=>s.replace(a.mirror,unknown))
 invalid(card(a),s=>s+'<a href="'+a.mirror+'">extra</a>')
 invalid('ru/biography/index.html',s=>s+'<a href="'+a.mirror+'">copy</a>')
 invalid('search.js',s=>s+'// '+unknown)
})

test('a missing mirror leaves the local file and its primary source intact',()=>{
 const d=structuredClone(db),dir=root+'/missing',a=media[0]
 d[a.id].mirror=''
 build(d,dir)
 const html=read(dir+'/'+card(a))
 assert(!html.includes(a.mirror))
 const row=html.split('<li id="'+a.id+'">')[1].split('</li>')[0]
 assert(!row.includes(ui('ru').mirror))
 assert(row.includes(a.asset)&&row.includes(a.origin.replaceAll('&','&amp;')))
})
