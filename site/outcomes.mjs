import {labels as statisticsLabels} from '../i18n/statistics.mjs'
import {outcomesLabels} from '../i18n/impact-outcomes.mjs'

const interpolate=(pattern,values)=>pattern.replace(/\{(\w+)\}/g,(_,key)=>values[key])

function formats(lang){
 const locale=lang==='en'?'en-GB':lang
 const integer = new Intl.NumberFormat(locale)
 const date = new Intl.DateTimeFormat(locale, {timeZone:'UTC'})
 const month = new Intl.DateTimeFormat(locale,{month:'long', year:'numeric', timeZone:'UTC'})
 const day = value => /^\d{4}-\d\d-\d\d$/.test(value) ? date.format(new Date(value)) : /^\d{4}-\d\d$/.test(value) ? month.format(new Date(value+'-01')) : value
 const number = value => value == null ? '—' : integer.format(value)
 function amount(cell){
  if(cell.precision==='range') return number(cell.min)+'–'+number(cell.max)
  if(cell.value==null) return '—'
  return ({about:'≈', 'at-least':'≥'}[cell.precision]||'')+number(cell.value)
 }
 return {day,number,amount}
}

// The statistics module resolves duplicate reports and overlapping groups.
// Filtering changes the rows on screen, never this version of the archive totals.
export function outcomes({d,esc,link,proof,filters,attrs,rows,labels,lang='ru',t=value=>value}){
 const stats=statisticsLabels[lang]
 const ui=outcomesLabels[lang]
 const {day,number,amount}=formats(lang)
 const asOf=esc(day(d.asOf))
 const incident=new Map(d.events.map(i=>[i.id,i]))
 const events=rows.filter(r=>r.event)
  .sort((a,b)=>(a.date||'x').localeCompare(b.date||'x')||a.id.localeCompare(b.id))
 const obs=new Map(d.rows.map(o=>[o.id,o]))
 const qualification=o=>esc(o.limit).replace(/\bobs-\d{4}\b/g,id=>{
  if(!obs.has(id)||obs.get(id).event!==o.event)throw new Error('Другая запись о событии не найдена')
  return link('incidents',id,t('другой записи об этом случае'))
 })
 const totals=new Map(d.metrics.filter(m=>m.relation==='all').map(m=>[m.metric,m]))
 const n=key=>number(totals.get(key).value)
 const citations=records=>proof([...new Set(records.flatMap(o=>[...o.support,...o.against]))])
 const description={
  events:stats.events,signals:ui.signals,atExit:ui.atExit,
  death:stats.death,rescue:stats.rescue,preventable:ui.preventable
 }
 const indicator=(key,note)=>{
  const metric=totals.get(key)
  const label=description[key]
  const value=metric.value==null?ui.unknown:n(key)
  const detail=metric.unit==='event'?ui.eventsUnit:stats.amount
  return `<div><dt>${label}</dt><dd>${value}<small>${detail} · ${note}</small></dd></div>`
 }
 const aggregate=`<dl class="outcome-totals" id="totals">
  ${indicator('events',ui.sites+' — '+n('eventSites'))}
  ${indicator('signals',ui.records+' — '+n('signalRecords'))}
  ${indicator('atExit',ui.known+' — '+n('exitKnown'))}
  ${indicator('death',ui.withData+' — '+n('withLoss'))}
  ${indicator('rescue',ui.withData+' — '+n('withCount'))}
  ${indicator('preventable',ui.withEstimate+' — '+n('withEstimate'))}
 </dl>`
 const countKeys=['events','signals','atExit','death','rescue','preventable']
 const audit=`<details class="outcome-evidence"><summary>${ui.audit}</summary>
  ${countKeys.map(k=>{
   const m=totals.get(k)
   const items=events.filter(e=>m.ids.includes(e.id)).map(e=>{
    const records=m.refs.map(id=>obs.get(id)).filter(o=>o.event===e.id)
    const count=m.unit==='people'?' · '+amount(records[0].q):''
    const anchor=k==='events'?e.id:records[0].id
    return '<li>'+link('incidents',anchor,[day(e.date),e.title].filter(Boolean).join(' · ')+count)+'</li>'
   })
   return '<details><summary>'+description[k]+' · '+n(k)+'</summary>'+(items.length?'<ul>'+items.join('')+'</ul>':'<p>'+esc(stats.noProof)+'</p>')+'</details>'
  }).join('')}</details>`

 // Each of these statements has a separate source locator. The estimate
 // refers back to a recorded death and is never added to the death toll.
 const example=incident.get('inc-0016')
 const assessment=obs.get('obs-0106')
 const loss=obs.get(assessment.counterfactual.loss)
 const rescue=obs.get('obs-0148')
 const warning=obs.get('obs-0105')
 const columbus=`<section class="outcome-example" id="columbus">
  <h2>${ui.columbus}</h2>
  <p>${interpolate(ui.warning,{date:esc(day(example.date)),link:link('incidents',example.id,ui.explosion)})}</p>
  <p>${esc(loss.statement)} ${esc(rescue.statement)} ${ui.included}</p>
  <p>${esc(assessment.statement)} ${ui.scenario}</p>
  <p><small>${esc(assessment.counterfactual.assessor)}</small></p>
  <p>${esc(example.limit)}</p>
  ${citations([warning,loss,rescue,assessment])}
 </section>`
 const gost=totals.get('gostContext')
 const cases=gost.context.map(id=>obs.get(id))
 const norms=`<details class="outcome-evidence" id="gost-context"><summary>${ui.gost}</summary>
  <p>${interpolate(ui.gostNote,{events:number(gost.ids.length),deaths:n('gostContext')})}</p>
  ${cases.map(o=>'<p>'+link('incidents',o.id,incident.get(o.event).name)+(lang==='ja'?'。':'. ')+esc(o.statement)+' '+qualification(o)+'</p>'+citations([o,...gost.refs.map(id=>obs.get(id)).filter(loss=>loss.event===o.event)])).join('')}
 </details>`
 const names={...labels.action,...stats,preventable:ui.estimate}
 const tableRow=r=>{
  const i=incident.get(r.event)
  const cells=d.coverage.filter(c=>c.event===r.event&&c.observations.length)
  const activation=i.signals.map(id=>obs.get(id))
  const measures=cells.map(c=>{
   const id=c.included||c.excluded[0]
   return link('incidents',id,names[c.action]+' · '+amount(c))
  })
  const records=[...activation,...cells.flatMap(c=>c.observations.map(id=>obs.get(id)))]
  const evidence=records.map(o=>{
   const status=o.action==='activation'?ui.activation:names[o.action]
   const note=o.decision==='evidence'?'':' · '+stats[o.decision]
   return `<div id="${esc(o.id)}"><p><strong>${esc(status+note)}</strong></p><p>${esc(o.statement)} ${qualification(o)}</p>${citations([o])}</div>`
  }).join('')
  const signal=activation.length?link('incidents',activation[0].id,ui.described):ui.unconfirmed
  return `<tr id="${esc(r.id)}" ${attrs(r)}>
   <th scope="row">${r.date?'<time datetime="'+esc(r.date)+'">'+esc(day(r.date))+'</time>':ui.noDate}<br>${link('incidents',r.event,r.title)}</th>
   <td data-label="${ui.activation}">${signal}</td>
   <td data-label="${ui.people}">${measures.join('<br>')||'—'}</td>
   <td data-label="${ui.basis}"><details class="outcome-evidence"><summary>${ui.recordsLink}</summary><div><p>${esc(i.limit)}</p>${evidence||proof(i.support)}</div></details></td>
  </tr>`
 }
 const direct=totals.get('directSignal').value===0
  ? ui.directNone
  : interpolate(ui.direct,{count:n('directSignal')})
 return `<p class="intro">${ui.intro}</p>
 <p>${interpolate(ui.scope,{date:asOf})}</p>
 ${aggregate}
 <p>${ui.multiple} ${direct}</p>
 <p>${ui.overlap}</p>
 ${audit}
 ${columbus}
 ${norms}
 <section id="by-event">
  <h2>${ui.byEvent}</h2>
  <p id="outcome-key">${ui.guide}</p>
  <p>${ui.filter}</p>
  ${filters(events)}
  <div class="outcome-table" role="region" tabindex="0" aria-labelledby="outcome-caption">
   <table aria-describedby="outcome-key">
    <caption id="outcome-caption">${ui.caption}</caption>
    <thead><tr><th scope="col">${ui.incident}</th><th scope="col">${ui.activation}</th><th scope="col">${ui.people}</th><th scope="col">${ui.basis}</th></tr></thead>
    <tbody>${events.map(tableRow).join('')}</tbody>
   </table>
  </div>
  <p><small>${interpolate(ui.footer,{date:asOf,version:'<code>'+esc(d.version.slice(0,12))+'</code>'})}</small></p>
 </section>`
}
