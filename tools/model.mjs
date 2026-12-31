import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {researchTypes,parseResearch,siteSources,validateResearch} from './evidence.mjs'
import {validateReleases} from './releases.mjs'
import {portrait} from '../i18n/portrait.mjs'
export const languages = ['ru','en','ja','de','es']
export const hash = value => createHash('sha256').update(JSON.stringify(value,(_,v)=>typeof v==='string'?v.replace(/\s+/g,' ').trim():v)).digest('hex')
export const read = name => fs.readFileSync(name,'utf8')
export function write(name,data){
  fs.mkdirSync(path.dirname(name),{recursive:true})
  fs.writeFileSync(name,typeof data==='string'?data:JSON.stringify(data,null,2)+'\n')
}
export const columns={
 r:'title author edition identifier year url locator note limit checked',
 s:'title author publisher year language edition identifier url direct checked kind origin_group access independence rights evidence',
 f:'subject work predicate value people precision support against limit status reviewer checked',
 w:'slug title number kind category authors facts date related',
 ev:'kind work date facts',
 p:'name aliases identity facts',
 b:'lang title work status original fingerprint',
 a:'parent source rights asset sha256 bytes kind pages origin basis checked credit scope caption mirror'
}
export const expected={literature:'lit',organizations:'org',facilities:'fac',incidents:'inc',technologies:'tech',applications:'app',releases:'rel',persons:'p',works:'w',events:'ev',sources:'s',references:'r',media:'a',facts:'f',content:'b'}
const sub={evidence:'id locator note method limit url',aliases:'text lang source'}
const lists='evidence aliases facts support against related people authors actions works'.split(' ')
function schema(obj,names,ctx) {
  const keys=names.split(' ')
  assert.deepEqual(Object.keys(obj).sort(),keys.sort(),ctx+' · поля')
  for(const k of keys){
    if(k==='published'&&obj[k]===null)continue
    if(lists.includes(k)){
      assert(Array.isArray(obj[k]),ctx+' · '+k)
      for(const item of obj[k])if(sub[k])schema(item,sub[k]+(k==='evidence'&&obj.scope==='research'?' actions works people':''),ctx+' '+k)
      else assert.equal(typeof item,'string',ctx+' · '+k)
    }else assert.equal(typeof obj[k],'string',ctx+' · '+k)
  }
}
const approvedMirrors=JSON.parse(read('tools/mirrors.json'))
const editions=JSON.parse(read('tools/editions.json'))
export function mediaLang(a){
 return a.parent?.startsWith('a-6')?(a.asset?.match(/-(en|de|es|ja)\.pdf$/)?.[1]||''):''
}
export function reading(a){
 const blocks=a.body.split('\n\n')
 const [what,note,scope,limit]=blocks.slice(-4)
 assert(what?.startsWith('## ')&&scope?.startsWith('## ')&&note&&limit,a.id+' · текст справки')
 return {what:what.slice(3),note,scope:scope.slice(3),limit}
}
function editionPin(r,db){
 const fields=[r.source,r.asset,r.sha256,r.kind,r.pages,r.origin,r.basis,r.credit,r.scope,r.caption]
 if(mediaLang(r)){
  const original=db[r.parent],source=db[r.source]
  reading(r)
  assert(original&&!original.parent&&['research','guide','inventory'].includes(original.kind),r.id+' · исходная справка')
  assert.equal(r.asset,original.asset.replace(/\.pdf$/,'-'+mediaLang(r)+'.pdf'),r.id+' · связь изданий')
  for(const k of ['kind','source','basis','scope','origin'])assert.equal(r[k],original[k],r.id+' · '+k)
  fields.push(r.parent,original.sha256,source.title,source.note||'',source.limit||'',r.body.replace(r.mirror,''))
 }
 return hash(fields)
}
// A byte-identical external PDF for this edition, separate from the editorial notes on Drive.
// SHA-256 c7b5b970451c109f2fff821f010eedbdd55303779239eea85b750560cd3b9ed7
export function accessCopy(record){
 if(record.id!=='s-0008'||record.identifier!=='ГОСТ 12.1.007-76'||record.year!=='2007')return ''
 return safeURL('https://fpieco.ru/media/uploads/images/gost_12.1.007-76.pdf#page=6')
}
export function safeMirror(str){
 assert(typeof str==='string'&&/^https:\/\/drive\.google\.com\/file\/d\/[A-Za-z0-9_-]{20,100}\/view(?:\?resourcekey=[A-Za-z0-9_-]+)?$/.test(str),'Нужна прямая ссылка на отдельный файл Google Drive')
 return str
}
export function safeURL(str){
 const u=new URL(str)
 assert(['https:','http:'].includes(u.protocol) && !u.username && !u.password && !/(?:drive|docs)\.google\.com|localhost|^127\.|^10\.|^192\.168\.|^169\.254\.|^\[|\.local$/.test(u.hostname) && !/[?&](?:key|token|sig|signature|access_token|session|auth|x-amz-[a-z-]+)=/i.test(str), 'Проверить внешний адрес '+str)
 return str
}
export const unsafe=/\/Users\/|[A-Za-z]:\\Users\\|(?:^|[\\/"'\s(])(?:archive|private|backups|\.env)\/|file:\/\/|-----BEGIN [A-Z ]*PRIVATE KEY|gh[pousr]_[A-Za-z0-9]{24}|github[_]pat_|AIza[\w-]{35}|(?:cookie|authorization|password)\s*[:=]\s*\S+|(?:\d{3}-){2}\d{3}[- ]\d{2}|(?:паспорт|снилс)\s*(?:РФ)?\s*[\d№]/im
export function portraitBytes(){
 const file='assets/'+portrait.file
 const info=fs.lstatSync(file)
 assert(info.isFile()&&info.nlink===1&&!fs.lstatSync('assets').isSymbolicLink(),file)
 const bytes=fs.readFileSync(file)
 assert.equal(createHash('sha256').update(bytes).digest('hex'),portrait.sha256,file+' · SHA-256')
 assert.equal(bytes.readUInt32BE(16),portrait.width)
 assert.equal(bytes.readUInt32BE(20),portrait.height)
 return bytes
}
export function inspectFiles(db=load()){
 const allowed=mediaFiles(db)
 allowed.set('assets/'+portrait.file,portraitBytes())
 const mirrors=new Set(publicMedia(db,true).map(a=>a.mirror).filter(Boolean))
 const permitted=/^(?:(?:README|CONTACT|RESEARCH|CONTRIBUTING|CHANGELOG)\.md|AGENTS\.md|CODEX\.md|GEMINI\.md|CLAUDE\.md|CITATION\.cff|LICENSES\/[\w-]+\.md|\.github\/(?:(?:copilot-instructions|pull_request_template)\.md|ISSUE_TEMPLATE\/public-correction\.yml)|\.gitignore|package(?:-lock)?\.json|(?:docs|i18n|catalog|facts|content|releases)\/[\w./-]+\.md|(?:site|tools|tests|i18n)\/[\w./-]+\.(?:mjs|css|js|json)|assets\/mark\.svg)$/
 function scan(dir=''){
  for(const entry of fs.readdirSync(dir||'.',{withFileTypes:true})){
   const file=path.posix.join(dir,entry.name)
   assert(!entry.isSymbolicLink(),file+' · ссылка на внешний файл')
   if(!dir&&['.git','node_modules','dist','.generated'].includes(entry.name))continue
   if(entry.isDirectory()){ scan(file);continue }
   if(entry.name==='.DS_Store')continue
   if(allowed.has(file)){allowed.delete(file);continue}
   assert(entry.isFile()&&(file==='.github/workflows/pages.yml'||permitted.test(file)),file+' · вне списка допустимых файлов')
   assert(fs.statSync(file).size<500000 && !read(file).includes('\0'),file+' · размер или формат')
   assert(!unsafe.test(read(file)),file+' · закрытые данные')
   if(file.endsWith('.md')&&file!=='docs/index/media.md'){
    const links=read(file).match(/(?:https?:\/\/|\/\/)?(?:drive|docs|drive\.usercontent)\.google\.com\/[^\s<>"'\x60\])]+/gi)||[]
    for(const url of links)assert(mirrors.has(url),file+' · посторонняя ссылка Google Drive')
   }
  }
 }
 scan()
 assert.equal(allowed.size,0,'Отсутствует разрешённый экземпляр')
}
export function parseCard(file){
 const parts=read(file).trim().match(/^---\r?\n([\s\S]+?)\r?\n---\s*([\s\S]*)$/)
 assert(parts,file+' · нет заголовка')
 const obj=JSON.parse(parts[1]), type=obj.id.split('-')[0]
 const key=['b','note'].includes(type)?obj.lang+':'+obj.id:obj.id
 const seg=file.split('/')
 const researchSource=file.startsWith('catalog/sources/impact/')
 const kind=seg[0]==='catalog'?expected[seg[1]]:seg[0]==='facts'&&seg[1]==='impact'?'obs':
  seg[0]==='content'&&seg[2]==='impact'?'note':expected[seg[0]]
 assert(!obj.id.endsWith('-0000')&&kind===type&&path.basename(file)===obj.id+'.md'&&/^[a-z]+-\d{4}$/.test(obj.id),file+' · ID')
 if(researchTypes.includes(type)){
  assert(seg.length===(type==='note'?4:3)&& (type!=='note'||seg[1]===obj.lang),file+' · папка')
  parseResearch(obj,file)
 }else if(type==='rel'){
  assert(seg.length===2&&!['key','type','body','file'].some(k=>Object.hasOwn(obj,k)),file+' · служебные поля')
 }else{
  if(researchSource)assert(obj.scope==='research'&&seg.length===4,file+' · исследовательский источник')
  schema(obj,'id '+columns[type]+(researchSource?' scope coverage published sha256':''),file)
 }
 if(type==='b')assert(seg[1]===obj.lang&&languages.includes(obj.lang)&&seg[2]===(obj.work?'works':'bio'),file+' · локаль или раздел')
 return {...obj,type,key,file,body:parts[2].trim()}
}
export function load(){
 const records={}
 for(const dir of ['catalog','facts','content','releases']){
  for(const file of fs.readdirSync(dir,{recursive:true}).filter(f=>f.endsWith('.md')).sort()){
   const r=parseCard(dir+'/'+file)
   assert(!records[r.key],'Повтор '+r.key)
   records[r.key]=r
  }
 }
 return records
}
export const all=(db,t)=>Object.values(db).filter(r=>r.type===t).sort((a,b)=>a.key.localeCompare(b.key,'en'))
export const refs=r=>[...r.body.matchAll(/\[@(f-\d{4})\]/g)].map(m=>m[1])
export const substitutions=r=>[...r.body.matchAll(/\{\{value:(f-\d{4})\}\}/g)].map(m=>m[1])
export const unique=xs=>[...new Set(xs)]
export function locator(db,id){
 const [s,e]=id.split('#')
 return db[s]?.evidence?.find(a=>a.id===e)
}
export function publicMedia(db,preview=false){
 const eligible=(r,seen=new Set())=>{
  if(!r||r.type!=='a'||seen.has(r.key))return false
  seen.add(r.key)
  return (r.rights==='approved'||(preview&&r.rights==='preview'))&&(!r.parent||eligible(db[r.parent],seen))
 }
 return all(db,'a').filter(r=>eligible(r))
}
export function mediaFor(db,l){
 return publicMedia(db,true).filter(a=>!mediaLang(a)||mediaLang(a)===l)
}
export function mediaFiles(db){
 const assets=new Map()
 for(const m of publicMedia(db,true)){
  const path='assets/documents/'+m.asset
  assert(/^[a-z0-9-]+\.(tif|pdf|png|jpg)$/.test(m.asset)&&!assets.has(path),m.key+' · имя файла')
  for(const name of ['assets','assets/documents',path])assert(!fs.lstatSync(name).isSymbolicLink(),name)
  const bytes=fs.readFileSync(path)
  assert.equal(String(bytes.length),m.bytes,path)
  assert.equal(createHash('sha256').update(bytes).digest('hex'),m.sha256,path+' · SHA-256')
  const sig=bytes.subarray(0,4).toString('hex')
  const ext=m.asset.split('.').pop()
  assert(ext==='jpg'?sig.startsWith('ffd8ff'):({tif:['49492a00','4d4d002a'],pdf:['25504446'],png:['89504e47']})[ext].includes(sig),path+' · формат')
  assets.set(path,bytes)
 }
 return assets
}
export function validate(db){
 const must=(key,t,ctx)=>assert(db[key]?.type===t,ctx+' · неизвестный ID '+key)
 const loc=(ref,ctx)=>assert(/^s-\d{4}#e-\d{2}$/.test(ref)&&!db[ref.split('#')[0]]?.scope&&locator(db,ref),ctx+' · утрачен локатор '+ref)
 const slugs=new Set(),mirrorIds=new Set()
 assert.deepEqual(Object.keys(summaries).sort(),siteSources(db).map(s=>s.id))
 for(const names of Object.values(summaries)){
  assert.deepEqual(Object.keys(names).sort(),[...languages].sort())
  for(const name of Object.values(names))assert(typeof name==='string'&&name.length>35)
 }
 must('p-0001','p','имя')
 for(const r of Object.values(db)){
  const ctx=r.key
  for(const f of r.facts||[])must(f,'f',ctx)
  if(r.work)must(r.work,'w',ctx)
  if(r.checked)assert(/^\d{4}-\d\d-\d\d$/.test(r.checked),ctx+' · дата сверки')
  if(r.type==='s'){
   assert(r.rights==='link'&&r.title&&r.evidence.length&&r.origin_group,ctx+' · доступ')
   safeURL(r.url); if(r.direct)safeURL(r.direct)
   assert.equal(unique(r.evidence.map(e=>e.id)).length,r.evidence.length,ctx+' · дубли якорей')
   for(const e of r.evidence){
    assert(/^e-\d{2}$/.test(e.id)&&e.locator&&e.note&&e.method,ctx+' · пустой локатор')
    if(e.url)safeURL(e.url)
   }
  }else if(r.type==='p'){
   for(const a of r.aliases)loc(a.source,ctx)
  }else if(r.type==='f'){
   must(r.subject,'p',ctx)
   assert(r.status==='confirmed'&&r.support.length&&!r.against.length&&unique(r.support).length===r.support.length&&r.value&&r.checked&&r.reviewer,ctx+' · проверить утверждение')
   for(const ref of [...r.support,...r.against])loc(ref,ctx)
   for(const p of r.people)must(p,'p',ctx)
   assert('name authors applicant filed bulletin description published approved effective reprint role content citation limit context'.split(' ').includes(r.predicate),ctx+' · тип')
   if(r.work)assert(db[r.work].facts.includes(ctx),ctx+' · пропущена обратная связь с работой')
  }else if(r.type==='w'){
   assert(/^[a-z0-9-]+$/.test(r.slug)&&!slugs.has(r.slug),ctx+' · маршрут')
   slugs.add(r.slug)
   for(const w of r.related)must(w,'w',ctx)
   assert(r.authors.length&&r.authors.every(f=>r.facts.includes(f)&&db[f].people.length),ctx+' · участники')
   for(const lang of languages)assert.equal(all(db,'b').filter(b=>b.lang===lang&&b.work===ctx).length,1,ctx+' · '+lang)
  }else if(r.type==='r'){
   safeURL(r.url)
   assert(r.author&&r.edition&&r.title&&r.locator&&r.note&&r.limit&&r.year&&r.identifier,ctx+' · контекст источника')
  }else if(r.type==='a'){
   const sid=r.source.split('#')[0]
   must(sid,sid.startsWith('r-')?'r':'s',ctx)
   assert(!db[sid].scope,ctx+' · источник не допущен к выпуску')
   if(r.source.includes('#'))loc(r.source,ctx)
   const parents=new Set([ctx])
   let p=r.parent
   while(p){must(p,'a',ctx);assert(!parents.has(p),ctx+' · цикл');parents.add(p);p=db[p].parent}
   assert(['denied','approved','preview','withdrawn'].includes(r.rights))
   if(r.mirror){
    const id=safeMirror(r.mirror).split('/')[5]
    assert(!mirrorIds.has(id),ctx+' · повторная ссылка Google Drive')
    mirrorIds.add(id)
    assert.equal(approvedMirrors[r.id],hash([r.id,r.asset,r.sha256,r.mirror]),ctx+' · проверьте SHA-256 и адрес Google Drive')
    assert(['approved','preview'].includes(r.rights)&&r.body.includes(']('+r.mirror+')'),ctx+' · проверьте ссылку в Markdown')
   }
   assert.equal((r.body.match(/(?:drive|docs)\.google\.com/gi)||[]).length,r.mirror?1:0,ctx+' · ссылка в карточке копии')
   if(['approved','preview'].includes(r.rights)){
    safeURL(r.origin);safeURL(r.basis)
    assert(r.caption&&r.credit&&r.checked&&/^[a-f0-9]{64}$/.test(r.sha256),ctx+' · подпись и основание')
    if(r.kind==='leaf'){
     assert(['s-0002','s-0004'].includes(sid)&&r.scope==='fips-unaltered-noncommercial'&&r.basis==='https://www1.fips.ru/about/obratnaya-svyaz/index.php#1',ctx)
     assert(locator(db,r.source)?.url===r.origin&&r.origin.endsWith('/'+r.pages.padStart(8,'0')+'.tif')&&r.asset===db[sid].origin_group+'-'+r.pages.padStart(2,'0')+'.tif',ctx)
    }else if(['booklet','previewSheet','codeFull','codePage','inventory','research','analysis','guide','report'].includes(r.kind)){
     if(r.id.startsWith('a-7'))assert(mediaLang(r),ctx+' · язык справки')
     assert.equal(editions[ctx],editionPin(r,db),ctx+' · проверить соответствие публикации и основания')
     if(['booklet','previewSheet'].includes(r.kind))assert(['s-0002','s-0004'].includes(sid)&&r.scope==='fips-unaltered-noncommercial',ctx)
     if(['codeFull','codePage'].includes(r.kind))assert(sid==='s-0009',ctx)
     if(r.kind==='inventory')assert(['r-1009','r-1010'].includes(sid),ctx)
    }else{
     assert(sid==='s-0011'&&r.scope==='usda-research-excerpt'&&r.basis==='https://www.usda.gov/about-usda/policies-and-links',ctx)
     const allowed={entry:['21','fpl-8-p19.png'],method:['4','fpl-8-p02.png'],extract:['1,21','fpl-8-title-p19.pdf']}
     assert.deepEqual([r.pages,r.asset],allowed[r.kind],ctx)
     assert.equal(r.origin,db[sid].direct.split('#')[0]+'#page='+r.pages.split(',').at(-1))
    }
   }
  }else if(r.type==='b'){
   const ids=refs(r)
   assert(ids.length&&r.body&&r.title&&['review','draft','approved','stale','withdrawn'].includes(r.status),ctx+' · блок')
   assert(!/\[@|\{\{/.test(r.body.replace(/\[@f-\d{4}\]|\{\{value:f-\d{4}\}\}/g,'')),ctx+' · синтаксис')
   for(const f of ids)must(f,'f',ctx)
   for(const f of substitutions(r))assert(ids.includes(f),ctx+' · нет сноски на '+f)
   if(r.lang!=='ru'){
    assert(r.original==='ru:'+r.id&&db[r.original]?.work===r.work,ctx+' · оригинал')
    assert.deepEqual(ids,refs(db[r.original]),ctx+' · расхождение сносок')
    assert.deepEqual(substitutions(r).sort(),substitutions(db[r.original]).sort(),ctx+' · значения')
   }else for(const l of languages)must(l+':'+r.id,'b',ctx)
  }
  if(r.date){
   must(r.date,'f',ctx)
   assert(/^\d{4}(-\d\d(-\d\d)?)?$/.test(db[r.date].value),ctx+' · дата')
  }
 }
 validateResearch(db)
 assert(db['f-0023']?.support.some(s=>s.startsWith('s-0007#'))&& !db['f-0023'].support.some(s=>s.startsWith('s-0008#')),'Состав разработчиков подтверждает издание 1999 года')
 validateReleases(db,{preview:true})
 assert(db['f-0001']?.support.some(s=>s.startsWith('s-0001#')),'Имя требует поля 72')
 assert(all(db,'w').length>=6&&db['ru:b-0001'],'Неполный корпус')
}
export function fingerprint(db,b){
 const base=db['ru:'+b.id]
 const source=ref=>{
  const s=db[ref.split('#')[0]], {url,...e}=locator(db,ref)
  return [s.title,s.edition,s.year,s.identifier,s.rights,s.origin_group,s.independence,s.access,e]
 }
 return hash([base.title,base.body,b.title,b.body,unique(refs(base)).map(f=>{
  const {checked,reviewer,...r}=db[f]
  return [r,r.people.map(p=>db[p].name),[...r.support,...r.against].map(source)]
 })])
}
export const summaries=JSON.parse(read('i18n/source-summaries.json'))
export function bibliographyHash(db,id,l){
 const {url,direct,reviewer,checked,body,evidence,...record}=db[id]
 const related=all(db,'f').filter(f=>f.support.some(ref=>ref.startsWith(id+'#')))
 return hash([record,evidence.map(({url,...e})=>e),related.map(f=>[f.value,f.support,f.limit]),summaries[id].ru,summaries[id][l]])
}
export function readiness(db){
 const stamps=JSON.parse(read('i18n/source-checks.json'))
 return Object.fromEntries(languages.map(l=>{
  const blocks=all(db,'b').filter(b=>b.lang===l)
  const stale=blocks.filter(b=>b.fingerprint!==fingerprint(db,b)||b.status==='stale').map(b=>b.id)
  const excluded=blocks.filter(b=>['withdrawn','draft'].includes(b.status)).map(b=>b.id)
  const sourceChanges=siteSources(db).filter(r=>stamps[r.id]?.[l]!==bibliographyHash(db,r.id,l)).map(r=>r.id)
  return [l,{stale,sourceChanges,excluded,preview:!stale.length&&!sourceChanges.length&&!excluded.length,approved:blocks.every(b=>b.status==='approved')&&!stale.length&&!sourceChanges.length}]
 }))
}
export function stamp(db,ids){
 for(const id of ids){
  const b=db[id]
  assert(b?.type==='b'&&b.status==='review',id+' · нужна сверка')
  const {body,key,type,file,...meta}=b
  meta.fingerprint=fingerprint(db,b)
  write(file,'---\n'+JSON.stringify(meta,null,2)+'\n---\n'+body+'\n')
 }
}
