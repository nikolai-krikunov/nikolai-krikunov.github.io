import assert from 'node:assert/strict'
import {all, languages, locator, publicMedia, read, refs, safeURL, unsafe} from './model.mjs'

const validDay = v => typeof v==='string' && /^\d{4}-\d\d-\d\d$/.test(v) &&
 Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10)===v
const positive = n => Number.isSafeInteger(n)&&n>0
const fields=(r,s,ctx)=>{
 assert(r&&typeof r==='object'&&!Array.isArray(r),ctx+' · нужна запись')
 assert.deepEqual(Object.keys(r).sort(),s.split(' ').sort(),ctx+' · поля')
}
function distinct(list,ctx){
 assert(Array.isArray(list)&&list.length>0&&new Set(list).size===list.length,ctx+' · пустой список или повтор')
}
const keys=id=>id.startsWith('b-')?languages.map(lang=>lang+':'+id):[id]
export function releaseDeps(r){
 return [...new Set(r.changes.flatMap(c=>[...c.targets.flatMap(keys), ...c.sources]))]
}

export function checkVersions(version, pkg, lock, citation){
 const versions=[...citation.matchAll(/^version:\s*["']?(\d+\.\d+\.\d+)["']?\s*$/gm)]
 assert(versions.length===1 && [pkg.version,lock.version,lock.packages?.['']?.version,versions[0][1]].every(v=>v===version),
  'Версия выпуска расходится с package.json, package-lock.json или CITATION.cff')
}

function publicText(v,ctx){
 assert(typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=1200,ctx+' · пустая строка или длина')
 const text=v.normalize('NFKC')
 assert(!unsafe.test(text)&&!/[\p{Cc}\p{Cf}<>@\[\]{}|`*\\]|:\/\/|www\.|\bt\.me\/|\bmailto:|\btel:|\d(?:[ ().+-]*\d){9}|(?:\(|\[)\s*(?:at|собака)\s*(?:\)|\])/iu.test(text),
  ctx+' · возможны контакты, служебные данные или разметка')
}

function checkCredit(person,ctx){
 fields(person,'role credit name consent',ctx)
 const {name,credit,consent}=person
 if(credit==='named'){
  publicText(name,ctx)
  assert(consent===true&&name.length<=80&&/^[\p{L}\p{M}][\p{L}\p{M} .’'-]*$/u.test(name),ctx+' · согласованное имя')
 }else if(credit==='tool'){
  assert(name==='Codex'&&consent===false&&person.role==='reviewer',ctx+' · инструмент сверки')
 }else{
  assert(['anonymous','unrecorded'].includes(credit)&&name===null&&consent===false,ctx+' · имя без согласия')
 }
}

function checkChange(c,r,db,media,preview){
 const ctx=r.id+' · '+c.id
 fields(c,'id date section targets sources proposal pr credits summary',ctx)
 assert(typeof c.id==='string'&&/^c-\d{4}$/.test(c.id)&&c.id!=='c-0000',ctx+' · ID изменения')
 assert(validDay(c.date)&&(!r.published||c.date<=r.published),ctx+' · дата правки')
 assert(['editorial','contribution','pull'].includes(c.proposal)&&(c.proposal==='pull'?positive(c.pr):c.pr===null),ctx+' · предложение или PR')
 assert(Array.isArray(c.credits),ctx+' · роли')
 assert.deepEqual(c.credits.map(p=>p.role).sort(),['editor','proposer','reviewer'],ctx+' · роли')
 c.credits.forEach(p=>checkCredit(p,ctx))
 assert(c.pr===null||c.credits.some(p=>p.role==='proposer'&&p.credit==='named'&&p.consent),ctx+' · для ссылки на PR нужно согласие автора')
 fields(c.summary,languages.join(' '),ctx)
 const numbers=t=>(t.normalize('NFKC').match(/\d+/g)||[]).sort()
 for(const lang of languages){
  const text=c.summary[lang]
  publicText(text,ctx+' · '+lang)
  const alphabet=lang==='ru'?/[А-Яа-яЁё]/:lang==='ja'?/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u:/[\p{Script=Latin}]/u
  assert(alphabet.test(text),ctx+' · язык '+lang)
 }
 distinct(Object.values(c.summary),ctx+' · переводы')
 for(const lang of languages)assert.deepEqual(numbers(c.summary[lang]),numbers(c.summary.ru),ctx+' · числа в '+lang)
 distinct(c.targets,ctx)
 distinct(c.sources,ctx)
 assert(/^b-\d{4}$/.test(c.section)&&c.targets.includes(c.section),ctx+' · раздел')
 const support=new Set()
 for(const id of c.targets){
  assert(typeof id==='string'&&/^(?:[bwfpas]|ev)-\d{4}$/.test(id),ctx+' · ID объекта')
  for(const k of keys(id)){
   const t=db[k]
   assert(t&&t.id===id&&t.scope!=='research',ctx+' · неизвестный или закрытый объект '+k)
   if(t.type==='b'){
    assert(preview||t.status==='approved',ctx+' · нет утверждения '+k)
    for(const f of refs(t)){
     assert(db[f]?.status==='confirmed'&&db[f].support.length&&!db[f].against.length,ctx+' · нет проверенного факта '+f)
     for(const loc of db[f].support)support.add(loc)
    }
   }
   if(t.type==='s')assert(t.rights==='link',ctx+' · права источника')
   if(t.type==='a')assert(media.has(id),ctx+' · нет права на публикацию файла')
   if(t.type==='f'){
    assert(t.status==='confirmed'&&t.support.length&&!t.against.length,ctx+' · непроверенный факт')
    for(const loc of t.support)support.add(loc)
   }
  }
 }
 for(const ref of c.sources){
  assert(typeof ref==='string'&&/^s-\d{4}#e-\d{2}$/.test(ref),ctx+' · нужен первоисточник с локатором')
  const source=db[ref.split('#')[0]],item=locator(db,ref)
  assert(source?.type==='s'&&source.scope!=='research'&&source.rights==='link'&&item?.locator?.trim()&&item.note?.trim(),ctx+' · нет доступного первоисточника '+ref)
  safeURL(item.url||source.direct||source.url)
 }
 assert(c.sources.every(ref=>support.has(ref)),ctx+' · нет связи источника с изменёнными блоками или фактами')
}

export function validateReleases(db,{preview=false}={}){
 const records=all(db,'rel'), versions=new Set(), changes=new Set(), anchors=new Set()
 const media=new Set(publicMedia(db).map(a=>a.id))
 assert(records.length,'Нужна базовая запись выпуска')
 let previous=null
 for(const r of records){
  const ctx=r.id
  fields(r,'id version published commit deployment tag changes type key file body',ctx)
  assert(/^rel-\d{4}$/.test(ctx)&&ctx!=='rel-0000'&&ctx===r.key&&r.file==='releases/'+ctx+'.md'&&!r.body,ctx+' · ID, путь или текст вне полей')
  assert(typeof r.version==='string'&&/^(?:0|[1-9]\d{0,5})(?:\.(?:0|[1-9]\d{0,5})){2}$/.test(r.version)&&!versions.has(r.version),ctx+' · версия')
  versions.add(r.version)
  if(previous){
   assert(previous.published&&previous.version.localeCompare(r.version,'en',{numeric:true})<0,ctx+' · порядок версий')
   assert(!r.published||previous.published<=r.published,ctx+' · порядок дат')
  }
  if(r.published===null){
   assert(previous&&r.commit===null&&r.deployment===null&&r.tag===null,ctx+' · неопубликованная редакция')
  }else{
   assert(validDay(r.published),ctx+' · дата публикации')
   assert(r.tag===null||r.tag==='v'+r.version,ctx+' · тег выпуска')
   if(r.commit===null&&r.deployment===null){
    // This release ships its own record. Its tag provides the source revision.
    assert(ctx==='rel-0002'&&previous?.id==='rel-0001'&&r.published==='2026-12-30'&&r.tag==='v0.5.0',
     ctx+' · для публикации без коммита и запуска Pages нужна редакция с тегом v0.5.0')
   }else{
    assert(typeof r.commit==='string'&&/^[0-9a-f]{40}$/.test(r.commit)&&!/^0+$/.test(r.commit)&&positive(r.deployment),ctx+' · коммит или запуск Pages')
    for(const value of [r.commit,r.deployment]){
     assert(!anchors.has(value),ctx+' · повтор публикации')
     anchors.add(value)
    }
   }
  }
  assert(Array.isArray(r.changes)&&r.changes.length,ctx+' · нет изменений')
  for(const c of r.changes){
   checkChange(c,r,db,media,preview)
   assert(!changes.has(c.id),ctx+' · повтор изменения '+c.id)
   changes.add(c.id)
  }
  previous=r
 }
 checkVersions(previous.version,JSON.parse(read('package.json')),JSON.parse(read('package-lock.json')),read('CITATION.cff'))
}

// Keep the example already shown on the corrections page and in search in sync.
// Visibility of this specific entry was agreed before the full history was added.
export function featuredCorrection(db,lang){
 const edition=db['rel-0001']
 const c=edition?.changes.find(x=>x.id==='c-0001')
 assert(edition?.published&&c?.section==='b-0103'&&c.sources.includes('s-0005#e-04'), 'Нет опубликованной поправки о трубках')
 return {date:c.date,summary:c.summary[lang],ref:'s-0005#e-04'}
}
