import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {load,inspectFiles,hash,all,read,validate,publicMedia,mediaLang,readiness,refs,safeURL,unsafe,languages} from '../tools/model.mjs'
import {graph,diff,find,walk,indexes,checkDocs} from '../tools/graph.mjs'
import {build,verify} from '../site/render.mjs'
const data=load(), graph0=graph(data)
fs.mkdirSync('.generated',{recursive:true})
const root=fs.mkdtempSync('.generated/cases-')
const clone=()=>structuredClone(data)
const article=(root,l='ru')=>read(root+'/'+l+'/biography/index.html')
test('local supplement is opt-in, escaped and confined to one preview page',()=>{
 const dir=root+'/local-bio',cfg={origin:'https://preview.invalid',base:'/',localBio:'# Пример\n\nКонтрольная строка <example> & проверка'}
 assert.throws(()=>build(data,dir,{...cfg,origin:'https://example.org'}))
 assert.throws(()=>build(data,dir,{...cfg,base:'/public/'}))
 build(data,dir,cfg)
 const txt=article(dir)
 assert(txt.includes('<div data-nosnippet><p>Контрольная строка &lt;example&gt; &amp; проверка</p>'))
 assert.equal(txt.split('Контрольная строка').length,2)
 assert(!txt.split('<main')[0].includes('Контрольная строка'))
 for(const l of languages.filter(l=>l!=='ru'))assert(!article(dir,l).includes('Контрольная строка'))
 build(data,dir)
 assert(!article(dir).includes('id="family"'))
})
const result=dir=>hash(fs.readdirSync(dir,{recursive:true}).sort().filter(f=>fs.statSync(path.join(dir,f)).isFile()).map(f=>[f,read(path.join(dir,f))]))
test('composition, local links, files, data boundaries',()=>{
 inspectFiles();validate(data);indexes(data);checkDocs()
 for(const l of languages){
  const ids=all(data,'b').filter(b=>b.lang===l).flatMap(refs)
  assert.deepEqual([...new Set(ids)].sort(),all(data,'f').map(f=>f.id))
 }
 assert.throws(()=>safeURL('file:'+'///missing'))
 assert.throws(()=>safeURL('https://preview.invalid/?token=abc'))
 assert.throws(()=>safeURL('https://drive.google.com/'))
 assert(unsafe.test('/Users'+'/test'))
 assert(unsafe.test('github_'+'pat_'+'mock'))
 assert(unsafe.test('private'+'/mock'))
 assert.throws(()=>safeURL('http://localhost/'))
 const bad=clone();bad['s-0001'].url='javascript:void(0)';assert.throws(()=>validate(bad))
})
test('date change reaches translations and timeline, leaving application intact',()=>{
 const d=clone()
 d['f-0005'].value='1978-02-16'
 const delta=diff(graph0,graph(d))
 assert(delta.affected.includes('ev-0002')&&!delta.affected.includes('f-0004'))
 for(const l of languages){
  assert.deepEqual(readiness(d)[l].stale,['b-0101'])
  assert(delta.affected.includes('/'+l+'/biography/'))
  assert(delta.affected.includes('/'+l+'/works/su593140/'))
 }
 assert.throws(()=>build(d,root+'/stale'))
})
test('moving a scan preserves translation validity but changes HTML',()=>{
 const d=clone(),url='https://example.org/updated-scan'
 d['s-0002'].evidence[1].url=url
 assert(diff(graph0,graph(d)).changes.every(([,mode])=>mode==='ссылка или сверка'))
 assert.deepEqual(readiness(d),readiness(data))
 build(d,root+'/url')
 assert(article(root+'/url').includes(url))
 assert(read(root+'/url/ja/works/su593140/index.html').includes(url))
})
test('2007 edition cannot document the list of developers',()=>{
 const d=clone()
 d['f-0023'].support=['s-0008#e-01']
 assert.throws(()=>validate(d),/1999/)
})
test('media policy covers derived copies and rejects cycles',()=>{
 const parent={key:'a-0001',type:'a',rights:'approved',source:'s-0001#e-01',parent:''}
 const child={...parent,key:'a-0002',parent:parent.key}
 const pair={[parent.key]:parent,[child.key]:child}
 assert.deepEqual(publicMedia(pair),[parent,child])
 child.rights='preview'
 assert.deepEqual(publicMedia(pair),[parent])
 child.rights='approved'
 parent.rights='preview'
 assert.deepEqual(publicMedia(pair),[])
 assert.deepEqual(publicMedia(pair,true),[parent,child])
 for(const rights of ['denied','withdrawn']){
  parent.rights=rights
  assert.deepEqual(publicMedia(pair),[])
  assert.deepEqual(publicMedia(pair,true),[])
 }
 parent.rights='approved'
 parent.parent=child.key
 assert.deepEqual(publicMedia(pair,true),[])
 assert.throws(()=>validate({...data,...pair}),/цикл/)
})
test('deleted, disputed or unlocated assertions cannot be published',()=>{
 const d=clone()
 d['f-0005'].status='open'
 assert.throws(()=>validate(d))
 delete d['f-0005']
 assert.throws(()=>validate(d))
 assert(diff(graph0,graph(d)).affected.includes('en:b-0101'))
 const cut=clone()
 cut['s-0002'].evidence.splice(1,1)
 assert.throws(()=>validate(cut))
 delete cut['s-0002']
 assert.throws(()=>validate(cut))
 assert(diff(graph0,graph(cut)).affected.includes('ru:b-0101'))
})
test('lookup by person, initial, page, URL, document number and renamed file',()=>{
 for(const q of ['s-0001#e-01','593140','Крикунов Н. И.','Бовкун','SU593140A1',data['s-0001'].url,'кадр 55'])assert(find(data,q).length,q)
 const d=clone()
 d['f-0001'].file='facts/renamed/f-0001.md'
 assert(diff(graph0,graph(d)).affected.includes('ru:b-0001'))
 assert(walk(graph0,['ru:b-0001'],false).includes('s-0001#e-01'))
 assert(walk(graph0,['s-0001#e-01']).includes('/ru/about/'))
})
test('withheld or changed translation leaves no HTML, menu or language link',()=>{
 for(const state of ['withdrawn','edited']){
  const d=clone()
  if(state==='withdrawn')d['ja:b-0002'].status='withdrawn'
  else d['ja:b-0002'].body+='改訂'
  const dir=root+'/'+state
  build(d,dir)
  assert(!fs.existsSync(dir+'/ja'))
  assert(!article(dir).includes('hreflang="ja"'))
  assert(!read(dir+'/index.html').includes('ja/biography'))
  assert(!read(dir+'/sitemap.xml').includes('ja/'))
 }
})
test('same input same HTML, root and nested paths, no JavaScript needed for navigation',()=>{
 const dir=root+'/a',config={origin:'https://example.org',base:'/nikolai-krikunov/'}
 const n=build(data,dir,config)
 assert.equal(n,verify(dir).pages)
 const first=result(dir)
 build(data,dir,config)
 assert.equal(first,result(dir))
 const titles=new Set()
 for(const f of fs.readdirSync(dir,{recursive:true}).filter(f=>f.endsWith('.html'))){
  const page=read(path.join(dir,f))
  const title=page.match(/<title>(.*?)<\/title>/)[1]
  assert(!titles.has(title),title);titles.add(title)
  assert(page.includes('content="noindex,nofollow"'))
  assert.equal((page.match(/<main\b/g)||[]).length,1)
  if(f==='email.html'){
   assert(page.includes('data-nosnippet')&&!page.includes('mailto:'))
   for(const l of languages)assert(page.includes('id="'+l+'" lang="'+l+'"'))
   continue
  }
  assert(page.includes('https://example.org/nikolai-krikunov/'))
  assert(JSON.parse(page.match(/application\/ld\+json">(.+?)<\/script>/)[1]).about.name)
  if(f!=='404.html')for(const l of languages)assert(page.includes('hreflang="'+l+'"'))
 }
 const staticText=article(dir).replace(/<script[^>]*>.*?<\/script>/gs,'')
 for(const text of ['#note-1','Северодонецк','ГОСТ','15 февраля 1978 года','20 февраля 1978 года','18 мая 1976 года','href="#ref-'])assert(staticText.includes(text),text)
 assert(!staticText.includes('фото Николая'))
 assert(!staticText.includes('Wikimedia'))
})
test('lead, search and public links to individual patent sheets',()=>{
 const dir=root+'/links'
 build(data,dir)
 for(const l of languages){
  const page=article(dir,l)
  const lead=data[l+':b-0001'].body.split('\n')[0].replace(/\[@f-\d+\]/g,'')
  assert(page.includes('name="description" content="'+lead))
  const records=JSON.parse(page.match(/id="records">(.+?)<\/script>/)[1]).search
  assert(records[0].words.includes(lead))
  assert(graph0['search:'+l].deps.includes(l+':b-0001'))
  const vsn=read(dir+'/'+l+'/sources/s-0009/index.html').split('<article>').at(-1).split('<section')[0]
  assert(vsn.includes(data['s-0009'].url)&&vsn.includes(data['s-0009'].direct)&&vsn.includes('>PDF '))
  for(const id of ['s-0002','s-0004']){
   const links=read(dir+'/'+l+'/sources/'+id+'/index.html').split('<article>').at(-1).split('<section')[0]
   assert(links.includes(data[id].url.replaceAll('&','&amp;')))
   const sheets=new Set(data[id].evidence.map(e=>e.url).filter(u=>u?.endsWith('.tif')))
   for(const url of sheets)assert.equal(links.split('href="'+url+'"').length,2)
   assert(!links.includes('drive.google.com'))
  }
 }
})
test('the 40 base files and 88 translations match their cards and language routes',()=>{
 const dir=root+'/facsimile'
 build(data,dir)
 const allowed=publicMedia(data,true)
 assert.equal(allowed.length,128)
 assert.equal(allowed.filter(a=>!mediaLang(a)).length,40)
 assert.equal(allowed.filter(a=>['leaf','extract','method','entry'].includes(a.kind)).length,8)
 const released=new Set(publicMedia(data).map(a=>a.key))
 for(const a of all(data,'a')){
  assert.equal(released.has(a.key),a.rights==='approved'&&(!a.parent||released.has(a.parent)),a.key)
 }
 assert.deepEqual(fs.readdirSync(dir+'/documents').sort(),allowed.map(a=>a.asset).sort())
 for(const a of allowed){
  const id=a.source.split('#')[0]
  assert(fs.readFileSync(dir+'/documents/'+a.asset).equals(fs.readFileSync('assets/documents/'+a.asset)))
  for(const l of languages){
   const page=read(dir+'/'+l+'/sources/'+id+'/index.html')
   if(mediaLang(a)&&mediaLang(a)!==l){
    assert(!page.includes('documents/'+a.asset))
    assert(!walk(graph0,[a.id]).includes('/'+l+'/sources/'+id+'/'))
    continue
   }
   for(const v of ['id="copies"','documents/'+a.asset,a.origin,a.basis])assert(page.includes(v.replaceAll('&','&amp;')),v)
   assert(read(dir+'/'+l+'/sources/index.html').includes(id+'/index.html#copies'))
   if(['leaf','extract','method','entry'].includes(a.kind))assert(article(dir,l).includes('sources/'+id+'/index.html#copies'))
   if(id.startsWith('r-'))assert(!article(dir,l).includes('sources/'+id+'/index.html#copies'))
   assert(walk(graph0,[a.id]).includes('/'+l+'/sources/'+id+'/'))
  }
 }
 fs.appendFileSync(dir+'/documents/'+allowed[0].asset,'changed')
 assert.throws(()=>verify(dir),/непроверенная копия/)
 const bad=clone()
 bad['a-0005'].sha256='0'.repeat(64)
 assert.throws(()=>build(bad,dir),/SHA-256/)
})
test('removing all local sheets keeps external records and removes local shortcuts',()=>{
 const d=clone(),dir=root+'/no-local-sheets'
 for(const a of all(d,'a'))if(a.source.split('#')[0]==='s-0002')a.rights='withdrawn'
 build(d,dir)
 verify(dir,d)
 assert.equal(fs.readdirSync(dir+'/documents').length,121)
 assert(!article(dir).includes('s-0002/index.html#copies'))
 const rec=read(dir+'/ru/sources/s-0002/index.html')
 assert(!rec.includes('id="copies"')&&rec.includes(data['s-0002'].direct))
})
test.after(()=>fs.rmSync(root,{recursive:true}))
