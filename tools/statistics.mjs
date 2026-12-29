import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {all,read,write,unique,locator,languages} from './model.mjs'
import {peopleActions,validateResearch} from './evidence.mjs'
import {renderStats} from './statistics-view.mjs'
import {labels} from '../i18n/statistics.mjs'

const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
export const policy=JSON.parse(read('tools/statistics-policy.json'))
const relations=['name','work','standard','rule','analogy','substance','unknown']
const move=['evacuation','self_exit','transfer','assisted_exit']
const entries=['obs','app','inc','fac','org','tech']
export function calculate(db,p=policy){
 validateResearch(db)
 const obs=all(db,'obs'), apps=all(db,'app'), sites=all(db,'fac'), events=all(db,'inc')
 const people=obs.filter(o=>peopleActions.includes(o.action))
 assert.deepEqual(people.map(o=>o.id),Object.keys(p.people).sort(),'Проверьте охват людей и пересечения групп')
 assert.deepEqual(p.credit,[],'Личное участие требует новой проверки всей цепочки и отдельного правила')
 const incident=id=>db[db[id].subject].incident
 const relationsOf=id=>apps.filter(a=>a.incident===id).map(a=>a.relation)
 for(const id of p.proceduralDesign)assert.equal(db[id].action,'design')
 for(const o of people){
  const r=p.people[o.id],q=o.quantity
  if(o.action==='death'&&o.quantity)assert(['loss','repeat','alternate'].includes(r.decision))
  if(o.action==='rescue'&&o.quantity)assert(['observed','repeat','alternate'].includes(r.decision))
  if(o.action==='preventable'&&o.quantity)assert(['conditional','repeat','alternate'].includes(r.decision))
  assert(r.measure===o.action&&r.event===incident(o.id),o.id+' · пересмотрите группу')
  for(const id of r.related)assert(id!==o.id&&db[id]?.type==='obs'&&incident(id)===r.event,o.id+' · группа из другого события')
  assert(['loss','conditional','observed','unquantified','alternate','repeat','uncertain','context'].includes(r.decision))
  if(['alternate','repeat'].includes(r.decision))assert(r.related.length)
  if(['loss','conditional','observed','uncertain'].includes(r.decision)){
   assert(q&&o.grade==='documented'&&o.against.length===0,o.id+' · число не установлено')
   assert((r.decision==='loss')===(o.action==='death')&&(r.decision==='conditional')===(o.action==='preventable'))
   if(r.decision==='uncertain')assert.notEqual(q.precision,'exact')
  }
  if(r.decision==='unquantified')assert(q===null)
 }
 const links={}
 function record(ref){
  if(links[ref])return ref
  const s=db[ref.split('#')[0]],e=locator(db,ref)
  assert(e&&s.scope==='research')
  links[ref]={id:ref,source:s.id,group:s.origin_group,title:s.title,author:s.author,edition:s.edition,published:s.published,
   coverage:s.coverage,locator:e.locator,url:e.url,origin:s.direct,sha256:s.sha256,limit:e.limit,card:s.file}
  return ref
 }
 const rows=obs.map(o=>{
  const a=db[o.subject],i=db[a.incident],f=db[a.facility],rule=p.people[o.id]
  const stage=p.proceduralDesign.includes(o.id)?'annex':o.action
  return {id:o.id,card:o.file,app:a.id,facility:a.facility,place:f.places.map(x=>x.place).join(' / '),name:f.name,
   event:i?.id??null,date:i?.occurred??null,incident:i?.name??null,relation:a.relation,work:a.citedWork,
   scope:a.limit,action:o.action,stage,grade:o.grade,statement:o.value,limit:o.limit,
   q:o.quantity,decision:rule?.decision??(o.grade==='documented'?'evidence':o.grade),
   related:rule?.related??[],counterfactual:o.counterfactual??null,
   support:o.support.map(record),against:o.against.map(record)}
 })
 const groups=sites.flatMap(f=>{
  const parties=(f.parties||[]).map(x=>({facility:f.id,org:x.organization,name:db[x.organization].name,role:x.role,support:x.support.map(record)}))
  if(f.operator&&!parties.some(x=>x.org===f.operator))parties.push({facility:f.id,org:f.operator,name:db[f.operator].name,role:'оператор',support:f.support.map(record)})
  return parties
 })
 const metrics=[]
 function count(metric,unit,subset,key,relation='all'){
  const ids=unique(subset.flatMap(x=>[key(x)].flat()).filter(Boolean))
  metrics.push({metric,relation,unit,value:ids.length,ids,refs:subset.map(x=>x.id)})
 }
 const facility=x=>x.facility,event=x=>x.event,app=x=>x.app
 const relevant=x=>x.grade==='documented'
 const cases=rows.filter(x=>x.event), norm=rows.filter(x=>['rule','standard'].includes(x.relation))
 const counted=x=>['observed','uncertain','conditional','loss'].includes(x.decision)
 const countedMove=x=>move.includes(x.action)&&!['repeat','alternate'].includes(x.decision)
 const knownMove=x=>countedMove(x)&&counted(x)
 const gostMentions=unique(cases.filter(x=>x.relation==='standard').map(event))
 // Counts of records may be zero. A missing number of people is always null.
 function peopleTotal(metric,subset,relation='all'){
  const distinct=unique(subset.map(event))
  assert(distinct.length===subset.length,metric+' · повтор в одном событии')
  const exact=subset.length>0&&subset.every(x=>x.q?.precision==='exact'&&relevant(x))
  const value=exact?subset.reduce((a,x)=>a+x.q.value,0):null
  if(value!==null)assert(Number.isSafeInteger(value))
  metrics.push({metric,relation,unit:'people',value,ids:distinct,refs:subset.map(x=>x.id)})
 }
 count('observations','obs',rows,x=>x.id)
 count('sources','sources',rows,x=>x.support.map(k=>links[k].source))
 count('origins','groups',rows,x=>x.support.map(k=>links[k].group))
 count('participants','org',rows,x=>groups.filter(g=>g.facility===x.facility).map(g=>g.org))
 count('eventSites','site',cases,facility)
 count('normSites','site',norm,facility)
 count('normFull','site',norm.filter(relevant),facility)
 count('normPairs','pair',norm,x=>x.facility+'/'+x.work)
 count('normEvents','event',norm.filter(event),event)
 count('atExit','event',cases.filter(countedMove),event)
 count('exitKnown','event',cases.filter(knownMove),event)
 count('withLoss','event',cases.filter(x=>x.decision==='loss'),event)
 count('withCount','event',cases.filter(x=>x.action==='rescue'&&counted(x)),event)
 count('withEstimate','event',cases.filter(x=>x.decision==='conditional'),event)
 count('signals','event',cases.filter(x=>x.action==='activation'&&relevant(x)),event)
 count('signalRecords','obs',cases.filter(x=>x.action==='activation'&&relevant(x)),x=>x.id)
 count('directSignal','event',cases.filter(x=>x.action==='activation'&&relevant(x)&&['name','work','standard','rule'].includes(x.relation)),event)
 for(const k of ['design','annex','review','operation','mention','purchase','acceptance']){
  const s=norm.filter(x=>x.stage===k)
  count(k,'site',s,facility)
  count(k+'Full','site',s.filter(relevant),facility)
 }
 for(const relation of ['all',...relations]){
  const r=rows.filter(x=>relation==='all'||x.relation===relation), c=r.filter(event)
  count('facilities','site',r,facility,relation)
  count('applications','app',r,app,relation)
  count('events','event',c,event,relation)
  count('activation','event',c.filter(x=>x.action==='activation'&&relevant(x)),event,relation)
  for(const k of ['death','rescue','preventable']){
   peopleTotal(k,c.filter(x=>x.action===k&&counted(x)),relation)
  }
 }
 // A standard appearing in an unrelated paragraph of a court ruling
 // does not turn loss into an effect of that standard.
 peopleTotal('gostContext',cases.filter(x=>x.decision==='loss'&&gostMentions.includes(x.event)))
 for(const k of ['personalSaved','personalPreventable'])peopleTotal(k,[])
 assert.equal(new Set(rows.map(app)).size,apps.length)
 assert.equal(new Set(rows.map(facility)).size,sites.length)
 assert.equal(new Set(cases.map(event)).size,events.length)
 const works=events.map(i=>{
  const related=cases.filter(x=>x.event===i.id)
  return {id:i.id,facility:i.facility,card:i.file,name:i.name,date:i.occurred,limit:i.limit,
   relations:unique(relationsOf(i.id)),observations:related.map(x=>x.id),
   support:i.support.map(record),signals:related.filter(x=>x.action==='activation'&&relevant(x)).map(x=>x.id)}
 })
 const coverage=works.flatMap(i=>peopleActions.map(action=>{
  const candidates=cases.filter(o=>o.event===i.id&&o.action===action)
  const eligible=candidates.filter(counted)
  assert(eligible.length<=1,i.id+' · повторно учтён показатель '+action)
  const primary=eligible[0],q=primary?.q
  const status=primary?primary.decision:candidates.length?'see_notes':'missing'
  return {event:i.id,action,status,unit:'people',precision:q?.precision??null,value:q?.value??null,
   min:q?.min??null,max:q?.max??null,included:primary?.id??null,
   excluded:candidates.filter(x=>x!==primary).map(x=>x.id),observations:candidates.map(x=>x.id)}
 }))
 // A drill-down includes both sides of a possible link, even when the
 // relation is rejected. None of these records is an extra summand.
 for(const m of metrics){
  if(m.metric==='gostContext')m.context=cases.filter(x=>m.ids.includes(x.event)&&x.relation==='standard').map(x=>x.id)
  if(m.metric==='personalSaved'||m.metric==='personalPreventable'){
   const outcome=m.metric==='personalSaved'?'rescue':'preventable'
   m.context=cases.filter(x=>x.action===outcome||x.action==='activation'&&['work','name','rule','standard'].includes(x.relation)).map(x=>x.id)
  }
  m.context??=[]
 }
 const version=digest([p,entries.flatMap(k=>all(db,k)),unique(Object.values(links).map(x=>x.source)).sort().map(id=>db[id]),read('tools/statistics.mjs')])
 return {asOf:p.asOf,version,metrics,coverage,rows,events:works,organizations:groups,sources:links,relations,peopleActions}
}
const cell=v=>{
 const s=v==null?'':Array.isArray(v)?v.join(' '):String(v)
 assert(!/[\t\r\n]/.test(s))
 return s.startsWith('=')||/^[+@-]/.test(s)?"'"+s:s
}
export function tsv(rows){
 const headers=Object.keys(rows[0])
 return [headers.join('\t'),...rows.map(x=>headers.map(k=>cell(x[k])).join('\t'))].join('\n')+'\n'
}
export function outputs(data){
 const matrix=data.rows.map(({q,counterfactual,...x})=>({...x,unit:q?.unit,precision:q?.precision,value:q?.value,min:q?.min,max:q?.max,
  loss:counterfactual?.loss,assessor:counterfactual?.assessor,conditions:counterfactual?.conditions}))
 const raw={
  'statistics.json':JSON.stringify(data,null,2)+'\n','summary.tsv':tsv(data.metrics),'observations.tsv':tsv(matrix),
  'coverage.tsv':tsv(data.coverage),'events.tsv':tsv(data.events),'organizations.tsv':tsv(data.organizations),'sources.tsv':tsv(Object.values(data.sources))
 }
 for(const l of languages)raw[l+'.tsv']=tsv(data.metrics.map(x=>{
  const { [x.metric]:label,[x.relation]:connection }=labels[l]
  assert(label&&connection,l+' '+x.metric)
  return {label,connection,...x}
 }))
 return raw
}
export function exportStats(db){
 const stats=calculate(db)
 const folder='.generated/statistics/'
 for(const [file,s] of Object.entries(outputs(stats)))write(folder+file,s)
 write(folder+'index.html',renderStats(stats,{},'../../'))
 console.log(stats.version,stats.rows.length,stats.events.length)
}
