import assert from 'node:assert/strict'
import {caseLabels} from '../i18n/impact-cases.mjs'

const distinct=values=>[...new Set(values.filter(Boolean))]
const dates=Object.fromEntries(Object.entries(caseLabels).map(([lang,{locale}])=>[lang,{
 day:new Intl.DateTimeFormat(locale,{timeZone:'UTC'}),
 month:new Intl.DateTimeFormat(locale,{month:'long',year:'numeric',timeZone:'UTC'})
}]))

function when(date,esc,{day,month}){
 if(!date)return ''
 const label=/^\d{4}-\d\d-\d\d$/.test(date)?day.format(new Date(date)):
  /^\d{4}-\d\d$/.test(date)?month.format(new Date(date+'-01')):date
 return /^\d{4}(-\d\d){0,2}$/.test(date)?'<time datetime="'+esc(date)+'">'+esc(label)+'</time>':esc(label)
}

function introduction({db,link,proof},incidents,ui){
 const method=incidents?
  '<p>'+ui.sample+'</p>'+
  proof(['s-0004#e-01','s-0004#e-03'])+
  '<p>'+ui.alarm.replace('{place}',()=>link('incidents','inc-0001',ui.narbonne))+'</p>'+
  proof(['s-0013#e-02']):
  '<p>'+ui.standards+'</p>'+
  proof([...db['f-0023'].support,...db['f-0030'].support,'s-0009#e-05'])+
  '<p>'+ui.evidence+'</p>'
 return '<p class="case-intro">'+(incidents?ui.incidents:ui.practice)+'</p>'+
  '<details class="case-evidence"><summary>'+(incidents?ui.sampleHeading:ui.standardsHeading)+'</summary>'+method+'</details>'
}

function card({db,d,labels,proof,link,esc,attrs,t=s=>s,lang='ru'},row,ui){
 const {id,event,facility,observations}=row
 const site=db[facility],entry=db[id]
 const orgs=d.organizations.filter(o=>o.facility===facility)
 // The review may cite a rule where the description of working equipment does not.
 const preferred=event?['activation','mention','death']:['review','operation','design','mention']
 const first=preferred.map(k=>observations.find(o=>o.stage===k)).find(Boolean)||observations[0]
 const rest=observations.filter(o=>o!==first)
 const places=distinct(site.places.map(p=>p.place))
 const location=link('geography',id,places.join(' / ')||row.country)
 const date=when(row.date||row.year,esc,dates[lang])||(event?ui.dateUnknown:ui.yearUnknown)
 const industry=row.industry===t('Не установлена')?ui.industryUnknown:row.industry
 const meta=[location,date,esc(industry)].filter(Boolean).join(' · ')
 // Tie each mention of a standard to its own observation, not to a death in the same case.
 const status=o=>{
  const showRelation=o===first||row.relation.length>1
  const label=labels.relation[o.relation]
  const relation=['standard','rule'].includes(o.relation)?ui.reference.replace('{document}',()=>label):label
  return distinct([showRelation&&relation,labels.stage[o.stage]||labels.action[o.action],ui.grades[o.grade],ui.qualifications[o.decision]]).map(esc).join(' · ')
 }
 const limit=value=>esc(value).replace(/\bobs-\d{4}\b/g,key=>{
  assert(observations.some(o=>o.id===key),'Ссылка ведёт к другому случаю '+key)
  return link(event?'incidents':'practice',key,t('другой записи об этом случае'))
 })
 const limits=distinct([event&&first.action!=='mention'?entry.limit:first.limit,...observations.map(o=>o.scope)])
 const evidence=o=>{
  const cf=o.counterfactual
  const conditional=cf?'<p><strong>'+esc(cf.assessor)+'</strong>'+(lang==='ja'?'。':'. ')+esc(cf.conditions)+' '+link('incidents',cf.loss,ui.loss)+'</p>':''
  const caveat=limits.includes(o.limit)?'':'<p class="case-limit">'+limit(o.limit)+'</p>'
  const counter=o.against.length?'<p><strong>'+ui.counter+'</strong></p>'+proof(o.against):''
  return conditional+caveat+proof(o.support)+counter
 }
 const facts=rest.map(o=>'<li id="'+esc(o.id)+'"><p class="case-type">'+status(o)+'</p><p>'+esc(o.statement)+'</p>'+evidence(o)+'</li>').join('')
 const roles=orgs.map(o=>'<li>'+esc(o.name)+' — '+esc(o.role)+'</li>').join('')
 const context=distinct([...entry.support,...site.support,...orgs.flatMap(o=>o.support)])
  .filter(ref=>!observations.some(o=>o.support.includes(ref)||o.against.includes(ref)))
 const siteNote=!limits.includes(site.limit)&&!observations.some(o=>o.statement===site.limit||o.limit===site.limit)?
  '<p class="case-limit">'+limit(site.limit)+'</p>':''
 const navigation=[event?link('statistics',id,ui.people):null,
  ...d.events.filter(e=>e.facility===facility&&e.id!==id).map(e=>link('incidents',e.id,ui.sameSite+' · '+e.name))].filter(Boolean)
 return '<article class="case-entry" id="'+esc(id)+'" aria-labelledby="title-'+esc(id)+'" '+attrs(row)+'>'+
  '<p class="case-meta">'+meta+'</p><h2 id="title-'+esc(id)+'">'+esc(row.title)+'</h2>'+
  '<p class="case-type">'+status(first)+'</p>'+
  '<p id="'+esc(first.id)+'">'+esc(first.statement)+'</p>'+
  '<p class="case-limit">'+limit(limits[0])+'</p>'+
  '<details class="case-evidence"><summary>'+ui.details+'</summary>'+
  limits.slice(1).map(v=>'<p class="case-limit">'+limit(v)+'</p>').join('')+
  evidence(first)+(facts?'<ol class="case-facts">'+facts+'</ol>':'')+
  (event?'<h3>'+esc([site.name,site.places.length===1?site.places[0].place:''].filter(Boolean).join(' · '))+'</h3>':roles?'<h3>'+ui.roles+'</h3>':'')+
  (roles?'<ul>'+roles+'</ul>':'')+siteNote+(context.length?proof(context):'')+
  '</details>'+(navigation.length?'<p class="case-links">'+navigation.join(' · ')+'</p>':'')+'</article>'
}

function normIndex({db,d,labels,link,esc},ui){
 const count=(metric,relation='all')=>d.metrics.find(m=>m.metric===metric&&m.relation===relation)
 const sites=count('normSites'), full=new Set(count('normFull').ids)
 const docs=['rule','standard'].map(relation=>{
  const title=esc(labels.relation[relation])
  const records=count('facilities',relation)
  const items=records.ids.map(id=>{
   const o=d.rows.find(r=>r.facility===id&&r.relation===relation&&sites.refs.includes(r.id))
   assert(o)
   return '<li>'+link(o.event?'incidents':'practice',o.event||id,db[id].name)+'</li>'
  })
  return '<h3>'+title+' · '+records.value+'</h3><ul>'+items.join('')+'</ul>'
 })
 return '<details id="norms" class="case-evidence"><summary>'+ui.index+' · '+sites.value+'</summary>'+
  '<p>'+ui.coverage.replace('{count}',full.size)+'</p>'+
  '<p>'+ui.overlap.replace('{lab}',()=>link('practice','fac-0009',ui.lab))+'</p>'+
  docs.join('')+'</details>'
}

export function caseList(ctx,mode){
 assert(['practice','incidents'].includes(mode))
 const ui=caseLabels[ctx.lang??'ru']
 assert(ui,'Missing case labels for '+ctx.lang)
 const incidents=mode==='incidents'
 const selected=ctx.rows.filter(r=>Boolean(r.event)===incidents)
 return introduction(ctx,incidents,ui)+(incidents?'':normIndex(ctx,ui))+ctx.filters(selected)+selected.map(r=>card(ctx,r,ui)).join('')
}
