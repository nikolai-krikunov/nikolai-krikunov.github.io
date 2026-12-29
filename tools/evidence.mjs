import assert from 'node:assert/strict'
import {all,locator,languages,unique,safeURL,hash,unsafe} from './model.mjs'

// Only the biographical source list is translatable and approved for the current site.
export const siteSources = db => all(db,'s').filter(s=>!s.scope)
export const researchTypes = ['org','fac','inc','tech','app','obs','lit','note']
const fields={
 org:'name names places support limit',
 fac:'name names places operator support limit',
 inc:'name facility occurred support limit',
 tech:'name basis organization limit',
 app:'name facility incident technology relation citedWork limit',
 obs:'subject action value support against grade limit reviewer checked quantity',
 lit:'title year group role grade works context value support limit checked',
 note:'lang title status original fingerprint'
}
export const peopleActions=['shift','present','zone','task','responders','assisted_exit','injury','hospital','affected','evacuation','self_exit','transfer','care','death','rescue','preventable']
const incidentActions=['activation','intervention','shelter','assessment',...peopleActions]
const actions=['mention','design','review','purchase','acceptance','operation','finding',...incidentActions]
const relations=['name','work','standard','rule','analogy','substance','unknown']
const strengths=['documented','reported','disputed','unknown']
const norm=v=>v.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
const words=(v,ctx)=>assert(typeof v==='string'&&v.trim()&&v.trim()===v&&!unsafe.test(v)&&!/[<>\r\n]|@|(?:https?:|mailto:|t\.me\/)/i.test(v),ctx+' · нужен нейтральный текст без контактов')
function keys(o,names,ctx){
 assert(o&&typeof o==='object'&&!Array.isArray(o),ctx+' · нужен объект')
 assert.deepEqual(Object.keys(o).sort(),names.split(' ').sort(),ctx+' · поля')
}
function list(arr,ctx,required=true){
 assert(Array.isArray(arr)&&(!required||arr.length)&&unique(arr).length===arr.length,ctx+' · пустой список или повтор')
}
function time(v,ctx){
 if(v===null)return
 assert(typeof v==='string'&&/^[1-9]\d{3}(-\d{2}(-\d{2})?)?$/.test(v),ctx+' · дата')
 const d=new Date(v)
 assert(!isNaN(d)&&d.toISOString().startsWith(v),ctx+' · невозможная дата')
}
export function parseResearch(obj,file){
 const type=obj.id.split('-')[0]
 const more=type==='fac'&&Object.hasOwn(obj,'parties')?' parties':
  type==='obs'&&obj.action==='preventable'?' counterfactual':''
 keys(obj,'id '+fields[type]+more,file)
}
export const noteRefs=r=>[...r.body.matchAll(/\[@((?:obs|lit|f)-\d{4})\]/g)].map(m=>m[1])
export function researchDeps(r){
 switch(r.type){
  case 'fac':return [r.operator,...r.support,...(r.parties??[]).map(p=>p.organization)]
  case 'org':return r.support
  case 'inc':return [r.facility,...r.support]
  case 'app':return [r.facility,r.incident,r.technology,r.citedWork]
  case 'tech':return [r.organization,...r.basis]
  case 'obs':return [r.subject,...r.support,...r.against,...(r.counterfactual?[r.counterfactual.loss]:[])]
  case 'lit':return [...r.works,...r.context,...r.support]
  case 'note':return [r.original,...noteRefs(r)]
  default:return []
 }
}
function source(db,ref,ctx){
 assert(typeof ref==='string'&&/^s-\d{4}#e-\d{2}$/.test(ref)&&locator(db,ref),ctx+' · нет точного места '+ref)
 return db[ref.split('#')[0]]
}
// Preserve approved source cards. Only the exact evidence point has this role.
const earlierRoles={
 's-0010#e-04': ['method','w-0006'],
 's-0002#e-05': ['search','w-0002']
}
function supports(db,ref,role,work){
 const e=locator(db,ref), pair=earlierRoles[ref]
 return pair ? pair[0]===role&&pair[1]===work : e.works?.includes(work)&&e.actions?.includes(role)
}
function period(item,field,ctx){
 keys(item,field+' from until',ctx)
 words(item[field],ctx)
 time(item.from,ctx);time(item.until,ctx)
 const len=Math.min(item.from?.length||0,item.until?.length||0)
 assert(!len||item.from.slice(0,len)<=item.until.slice(0,len),ctx+' · порядок дат')
}
export function checkResearchSource(s){
 const k=s.id
 assert(s.scope==='research'&&s.rights==='link'&&['full','excerpt','catalogue'].includes(s.coverage),k+' · доступ')
 for(const f of ['title','identifier','edition','author','publisher','origin_group','access','kind','language','independence'])words(s[f],k)
 assert(/^[a-f0-9]{64}$/.test(s.sha256),k+' · контрольная сумма прочитанной копии')
 time(s.published,k);time(s.checked,k)
 assert(s.checked?.length===10&&s.year===(s.published?.slice(0,4)??''),k+' · дата издания')
 for(const e of s.evidence){
  for(const f of ['locator','note','method','limit'])words(e[f],k)
  safeURL(e.url)
  list(e.actions,k,false);list(e.works,k,false);list(e.people,k,false)
  assert(e.actions.every(a=>actions.includes(a)||['search','method'].includes(a)),k+' · действия источника')
 }
}
function checkQuantity(r){
 const q=r.quantity
 if(q===null)return
 const range=q.precision==='range'
 keys(q,range?'min max precision unit':'value precision unit',r.id)
 assert(peopleActions.includes(r.action)&&q.unit==='people',r.id+' · смысл числа')
 const valid=n=>Number.isSafeInteger(n)&&n>=0
 assert(range ? valid(q.min)&&valid(q.max)&&q.min<q.max :
  ['exact','about','at-least'].includes(q.precision)&&valid(q.value),r.id+' · значение числа')
 assert(r.grade==='documented'&&r.against.length===0,r.id+' · неподтверждённое число')
}
function checkObservation(db,r){
 const k=r.id,app=db[r.subject]
 assert(app?.type==='app'&&actions.includes(r.action)&&strengths.includes(r.grade),k+' · основание и действие')
 words(r.value,k);words(r.reviewer,k);time(r.checked,k)
 assert(r.checked?.length===10,k+' · дата проверки')
 list(r.support,k);list(r.against,k,false)
 const sources=r.support.map(id=>source(db,id,k))
 for(const ref of r.against){
  source(db,ref,k)
  assert(!r.support.includes(ref),k+' · совпали довод и возражение')
 }
 assert((r.against.length>0)===(r.grade==='disputed'),k+' · не разрешено расхождение')
 if(app.relation==='name')assert(r.support.some(ref=>locator(db,ref).people?.includes('p-0001')),k+' · нет ссылки на имя')
 if(app.citedWork)assert(r.support.some(ref=>locator(db,ref).works?.includes(app.citedWork)),k+' · нет ссылки на работу')
 if(r.grade==='documented'){
  assert(sources.every(s=>s.coverage==='full'),k+' · нужен полный текст')
  assert(r.support.some(ref=>locator(db,ref).actions?.includes(r.action)),k+' · действие вне доказательства')
  if(app.incident){
   const origins=new Set(db[app.incident].support.map(ref=>source(db,ref,k).origin_group))
   assert(sources.some(s=>origins.has(s.origin_group)),k+' · отсутствует привязка источника к событию')
  }
 }
 if(incidentActions.includes(r.action))
  assert(app.incident,k+' · нужно происшествие')
 checkQuantity(r)
 if(r.action==='preventable'){
  const cf=r.counterfactual
  keys(cf,'loss assessor conditions',k)
  words(cf.assessor,k);words(cf.conditions,k)
  const loss=db[cf.loss]
  assert(loss?.type==='obs'&&loss.action==='death'&&loss.grade==='documented'&&
   db[loss.subject]?.incident===app.incident,k+' · нужны подтверждённые потери в том же происшествии')
  assert(r.support.some(ref=>!loss.support.includes(ref)&&locator(db,ref).actions?.includes('preventable')),
   k+' · нужен отдельный вывод источника о возможном предотвращении')
  if(r.quantity!==null){
   assert(loss.quantity?.precision==='exact'&&['exact','range'].includes(r.quantity.precision)&&(r.quantity.max??r.quantity.value)<=loss.quantity.value,
    k+' · оценка требует точной численности погибших и не может её превышать')
  }
 }
}
export function validateResearch(db){
 const seen=new Set()
 function once(key,ctx){
  assert(!seen.has(key),ctx+' · дубликат '+key)
  seen.add(key)
 }
 for(const s of all(db,'s')){
  if(!s.scope)continue
  checkResearchSource(s)
  once('source:'+s.sha256,s.id)
  once('edition:'+norm(s.origin_group)+'/'+norm(s.edition),s.id)
  for(const e of s.evidence){
   for(const w of e.works)assert(db[w]?.type==='w',s.id+' · работа')
   for(const p of e.people)assert(db[p]?.type==='p',s.id+' · персона')
  }
 }
 for(const type of researchTypes)for(const r of all(db,type)){
  const {type:t,file,key:k,body,...obj}=r
  parseResearch(obj,k)
  if(type!=='note')words(r.limit,k)
  assert(typeof body==='string'&&!unsafe.test(body),k+' · закрытые данные')
  if(!['note','obs','lit'].includes(type))words(r.name,k)
  if(['org','fac','inc','obs'].includes(type)){
   list(r.support,k)
   for(const ref of r.support)source(db,ref,k)
  }
  if(type==='fac'||type==='org'){
   if(type==='fac')assert(r.operator===null||db[r.operator]?.type==='org',k+' · оператор')
   if(type==='fac'&&Object.hasOwn(r,'parties')){
    list(r.parties,k)
    const ids=new Set()
    for(const party of r.parties){
     keys(party,'organization role support',k)
     const org=db[party.organization]
     assert(org?.type==='org'&&!ids.has(org.id),k+' · организация отсутствует или повторяется')
     ids.add(org.id)
     words(party.role,k);list(party.support,k)
     for(const ref of party.support)assert(org.support.includes(ref)&&r.support.includes(ref),k+' · источник роли нужен у обеих сторон')
    }
   }
   list(r.names,k,false);list(r.places,k)
   for(const items of [r.names,r.places])list(items.map(v=>JSON.stringify(v)),k,false)
   for(const name of r.names)period(name,'name',k)
   for(const place of r.places)period(place,'place',k)
   once(type+':'+norm(r.name)+'/'+norm(r.places[0].place),k)
  }
  if(type==='inc'){
   assert(db[r.facility]?.type==='fac',k+' · объект')
   time(r.occurred,k)
   once('incident:'+r.facility+'/'+r.occurred+'/'+norm(r.name),k)
  }
  if(type==='tech'){
   list(r.basis,k)
   assert(r.basis.every(f=>db[f]?.type==='f'&&db[f].status==='confirmed'),k+' · факт о работе')
   if(r.organization!==null){
    const org=db[r.organization]
    assert(org?.type==='org'&&r.basis.some(f=>db[f].support.some(ref=>org.support.includes(ref))),k+' · нужна общая ссылка на роль организации')
   }
   once('technology:'+norm(r.name),k)
  }
  if(type==='app'){
   assert(db[r.facility]?.type==='fac'&&db[r.technology]?.type==='tech',k+' · объект и технология')
   assert(r.incident===null||db[r.incident]?.type==='inc'&&db[r.incident].facility===r.facility,k+' · другой объект')
   assert(relations.includes(r.relation),k+' · вид связи')
   if(['standard','rule','work'].includes(r.relation)){
    const w=db[r.citedWork]
    assert(w?.type==='w'&&db[r.technology].basis.some(f=>db[f].work===w.id),k+' · не подтверждена связь с работой')
    assert.equal(r.relation,({gost:'standard',vsn:'rule'})[w.slug]??'work',k+' · тип документа')
   }else assert.equal(r.citedWork,null,k+' · косвенная связь')
   once('application:'+JSON.stringify([r.facility,r.incident,r.technology,r.citedWork]),k)
   assert(all(db,'obs').some(o=>o.subject===k),k+' · нет утверждения')
  }
  if(type==='obs'){
   checkObservation(db,r)
   once('observation:'+JSON.stringify([r.subject,r.action,norm(r.value)]),k)
  }
  if(type==='lit'){
   for(const field of ['title','value','group'])words(r[field],k)
   time(r.year,k);time(r.checked,k)
   assert(r.year?.length===4&&r.checked?.length===10&&/^[a-z0-9-]+$/.test(r.group),k+' · год или группа')
   assert(['publication','citation','method','search','parallel','context'].includes(r.role),k+' · вид связи')
   assert(['documented','limited'].includes(r.grade),k+' · степень проверки')
   list(r.works,k,false);list(r.context,k,false);list(r.support,k)
   for(const w of r.works)assert(db[w]?.type==='w',k+' · работа')
   for(const id of r.context)assert(db[id]?.type==='r',k+' · дополнительная запись')
   const evidence=r.support.map(ref=>source(db,ref,k))
   if(r.grade==='documented')assert(evidence.every(s=>!s.scope||s.coverage==='full'),k+' · неполный источник')
   if(['search','method','parallel'].includes(r.role))assert(r.works.length,k+' · укажите предмет сопоставления')
   if(r.role==='method'||r.role==='search'){
    assert(r.grade==='documented',k+' · требуется полный источник')
    for(const id of r.works)assert(r.support.some(ref=>supports(db,ref,r.role,id)),k+' · нет прямой ссылки на работу и её роль')
   }
   if(r.role==='parallel')assert(!r.support.some(ref=>earlierRoles[ref]||locator(db,ref).works?.length),
    k+' · параллель не означает прямую ссылку')
   once('lit:'+r.group+'/'+r.role+'/'+[...r.works].sort().join(','),k)
  }
  if(type==='note'){
   words(r.title,k)
   assert(languages.includes(r.lang)&&['draft','review'].includes(r.status),k+' · выпуск исследовательских заметок закрыт')
   const ids=noteRefs(r)
   assert(ids.some(id=>['obs','lit'].includes(db[id]?.type))&&ids.every(id=>db[id]),k+' · нет доказательств')
   assert(!/\[@|\{\{|https?:|@|[<>]/i.test(body.replace(/\[@(?:obs|lit|f)-\d{4}\]/g,'')),k+' · синтаксис заметки')
   if(r.lang==='ru')assert.equal(r.original,'',k)
   else {
    assert(r.original==='ru:'+r.id&&db[r.original]?.type==='note',k+' · оригинал')
    assert.deepEqual(ids,noteRefs(db[r.original]),k+' · перевод и основания')
   }
   assert.equal(r.fingerprint,r.status==='review'?noteFingerprint(db,r):'',k+' · пересмотреть текст и основания')
  }
 }
}
// A reviewed draft stays outside the public renderer until editorial approval.
export function noteFingerprint(db,note){
 const deps=new Set([note.key])
 const seen=[]
 for(const key of deps){
  const r=db[key]
  if(!r)continue
  if(r.type==='note'){
   seen.push([key,r.title,r.body])
  }else seen.push(r)
  for(const dep of [...researchDeps(r),...(r.support||[]),...(r.against||[])]){
   if(dep)deps.add(dep.split('#')[0])
  }
 }
 return hash(seen)
}
