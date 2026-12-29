import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {locator, mediaFor, read, safeMirror, safeURL, unique} from '../tools/model.mjs'
import {calculate} from '../tools/statistics.mjs'
import {labels as messages} from '../i18n/statistics.mjs'
import {passages} from './impact-strings.mjs'
import {translator} from '../i18n/impact-ui.mjs'
import {place} from './geography.mjs'

// Derived from the individually verified, signed-out downloads. Pin the entire mapping,
// including the language, topic and source anchors, separately from the legacy mirrors.
const raw=read('site/impact-notes.json')
assert.equal(createHash('sha256').update(raw).digest('hex'),'e637f976d7132452ab55be64591df524def41d1a4bed833da5242782a2a56e34','Перепроверьте соответствие справок публикациям')
const {notes,exceptions}=JSON.parse(raw)
export const briefURL=n=>safeMirror('https://drive.google.com/file/d/'+n.drive+'/view')
export const briefLinks=new Set(notes.map(briefURL))
assert.equal(briefLinks.size,notes.length)
const localized=read('site/impact-briefs.json')
assert.equal(createHash('sha256').update(localized).digest('hex'),'b93b32bd99e918aceff891c9ede6f5e1435763fdf445272c21796f1f139c0044')
const versions=JSON.parse(localized)
const notesByLanguage=Object.fromEntries(Object.keys(messages).map(l=>[l,notes.map(n=>l==='ru'?n:{...n,...versions[n.slug][l]})]))
export const pdfs=Object.fromEntries(Object.entries(notesByLanguage).map(([l,list])=>[l,new Set(list.map(briefURL))]))
assert.equal(new Set(Object.values(pdfs).flatMap(set=>[...set])).size,80)
const stage={design:'Проект',review:'Экспертиза',annex:'Приложенный регламент',operation:'Эксплуатация',activation:'Срабатывание',mention:'Упоминание в деле',finding:'Обстоятельства',assessment:'Оценка',intervention:'Действия персонала',shelter:'Укрытие'}
function translatedLabels(lang,t){
 const action=messages[lang]
 const relation=Object.fromEntries(['rule','standard','work','name','analogy','substance','unknown'].map(k=>[k,action[k]]))
 return {stage:Object.fromEntries(Object.entries(stage).map(([k,v])=>[k,t(v)])),relation,action}
}
export function researchRows(db,d){
 const observations=Object.groupBy(d.rows,x=>x.event||x.facility)
 return Object.entries(observations).map(([id,obs])=>{
  const {facility,event}=obs[0],item=db[id]
  const dates=unique(obs.flatMap(o=>o.support.map(k=>d.sources[k].published?.slice(0,4))).filter(Boolean)).sort()
  const date=event?item.occurred||'':dates[0]||''
  // The date of a court decision is not the date of the underlying accident.
  if(!event)assert(dates.length<=1,'Уточнить год документов '+id)
  const stages=unique(obs.map(x=>x.stage).filter(k=>!d.peopleActions.includes(k)))
  assert(stages.length&&stages.every(s=>stage[s]),id+' · этап проверки')
  return {id,facility,event,year:date.slice(0,4),date,...place(db,facility),
   title:item.name,observations:obs,relation:unique(obs.map(o=>o.relation)),stage:stages}
 })
}
function facets(r){
 // Keep relation and stage paired on the SAME observation.
 return {year:r.year||'unknown',industry:r.industry,country:r.country,
  pairs:unique(r.observations.map(x=>x.relation+'|'+(stage[x.stage]?x.stage:'')))}
}
function selectors(esc,lang,t,labels){
 const attrs=row=>'data-case="'+esc(JSON.stringify(facets(row)))+'"'
 function filters(rows){
  const fields=[['year','Год'],['country','Страна'],['industry','Отрасль'],['relation','Связь с работами'],['stage','Этап или действие']]
  const controls=fields.map(([k,label])=>{
   const values=unique(rows.flatMap(r=>r[k]||'unknown'))
   const text=v=>k==='year'&&!/^\d{4}$/.test(v)?t('Год неизвестен'):labels[k]?.[v]||v
   values.sort((a,b)=>text(a).localeCompare(text(b),lang))
   return '<label>'+t(label)+'<select name="'+k+'"><option value="">'+t('Все')+'</option>'+values.map(v=>'<option value="'+esc(v)+'">'+esc(text(v))+'</option>').join('')+'</select></label>'
  })
  return '<form class="impact-filter" aria-label="'+t('Фильтры подборки')+'" data-found="'+t('Показано {n} из {m}')+'" data-empty="'+t('Совпадений нет. Сбросьте фильтры.')+'" hidden>'+controls.join('')+
   '<div><button type="reset">'+t('Сбросить')+'</button> <output aria-live="polite"></output></div></form>'+
   '<p class="filter-hint">'+t('Год относится к происшествию или, для объекта без происшествия, к документу. Связь и этап проверяются вместе по одной записи.')+'</p>'
 }
 return {attrs,filters}
}
function evidence(db,esc,link,notes,lang,t){
 const copies=new Set(mediaFor(db,lang).map(m=>m.source.split('#')[0]))
 const index=new Map()
 for(const n of notes)for(const ref of n.refs){
  const [sid,part]=ref.split('#')
  assert(db[sid]&&(part==='2.14'||locator(db,ref)),ref)
  for(const k of [sid,ref])if(!index.has(k))index.set(k,n)
 }
 const brief=n=>'<a class="brief" rel="noreferrer" href="'+briefURL(n)+'">'+esc(n.title)+' · PDF ↗</a>'
 function proof(refs,showBrief=true){
  const selected=new Set()
  const anchors=unique(refs).map(ref=>{
   const [sid]=ref.split('#'),s=db[sid],e=locator(db,ref)
   assert(s&&e,'Нет источника '+ref)
   const u=safeURL(e.url||s.direct||s.url)
   const n=index.get(ref)||index.get(sid)
   if(n&&showBrief)selected.add(n)
   const detail=s.coverage==='excerpt'?' · '+t('изучен фрагмент'):s.coverage==='catalogue'?' · '+t('запись каталога'):''
   const access=exceptions[ref]?' · '+t('доступ к оригиналу требует проверки'):''
   const copy=copies.has(sid)?(' · '+link('sources/'+sid,'copies',t('Копии и справки'))):''
   return '<li><a rel="noreferrer" href="'+esc(u)+'">'+esc(s.title)+' ↗</a><small>'+esc(e.locator+detail+access)+copy+'</small></li>'
  })
  if(!anchors.length)return ''
  return '<div class="proof"><ul>'+anchors.join('')+'</ul>'+(selected.size?
   '<div class="proof-notes">'+t('По теме')+' · '+[...selected].map(brief).join(' · ')+'</div>':'')+'</div>'
 }
 return {proof,brief}
}
export function context(source,esc,history,lang='ru'){
 const t=translator(lang),labels=translatedLabels(lang,t),notes=notesByLanguage[lang]
 const d=calculate(source),rows=researchRows(source,d)
 const db={...source}
 // Classify on original data. Never translate a URL, ID, date, measurement or source record.
 if(lang!=='ru'){
  const items=passages(source,d),data=JSON.parse(read('i18n/impact/'+lang+'.json'))
  assert.deepEqual(Object.keys(data).sort(),items.map(x=>x[0]).sort(),lang+' · набор текстов')
  const words=new Map(items.map(([key,ru])=>{
   const v=data[key]
   assert(typeof v==='string'&&v.trim()&&v===v.trim()&&!/[<>]|https?:/i.test(v),lang+' '+key)
   return [ru,v]
  }))
  const tr=s=>{if(!s)return s;assert(words.has(s),'Нет перевода '+s);return words.get(s)}
  for(const r of Object.values(source)){
   if(r.type==='fac')db[r.key]={...r,name:tr(r.name),limit:tr(r.limit),places:r.places.map(p=>({...p,place:tr(p.place)}))}
   if(r.type==='inc')db[r.key]={...r,name:tr(r.name),limit:tr(r.limit)}
   if(r.type==='lit')db[r.key]={...r,title:tr(r.title),value:tr(r.value),limit:tr(r.limit)}
  }
  for(const r of d.rows){
   for(const k of ['statement','scope','limit'])r[k]=tr(r[k])
   if(r.counterfactual)r.counterfactual={...r.counterfactual,assessor:tr(r.counterfactual.assessor),conditions:tr(r.counterfactual.conditions)}
  }
  for(const r of d.organizations){r.name=tr(r.name);r.role=tr(r.role)}
  for(const r of d.events){r.name=tr(r.name);r.limit=tr(r.limit)}
  for(const r of rows){r.title=tr(r.title);r.country=t(r.country);r.industry=t(r.industry)}
 }
 const ctx={lang,t,db,esc,history,d,rows,labels,notes,...selectors(esc,lang,t,labels)}
 return href=>{
  const link=(page,id,label)=>'<a href="'+esc(href(page)+(id?'#'+id:''))+'">'+esc(label)+'</a>'
  return {...ctx,link,...evidence(db,esc,link,notes,lang,t)}
 }
}
