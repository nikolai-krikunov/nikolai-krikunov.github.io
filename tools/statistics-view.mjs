import {labels} from '../i18n/statistics.mjs'

// Self-contained offline review page. The same numeric data drive every language.
function viewer(){
 const {data:d,translations,copies,root}=JSON.parse(document.getElementById('payload').textContent)
 const el=k=>document.getElementById(k)
 const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const index=Object.fromEntries(d.rows.map(x=>[x.id,x]))
 const fmt=q=>q==null?'—':q.precision==='range'?q.min+'–'+q.max:({about:'≈',exact:'','at-least':'≥'}[q.precision]+q.value)
 const metrics=['events','signals','death','rescue','preventable']
 let t,active=null
 function idLink(id){
  return '<a data-id="'+id+'" href="#'+id+'">'+id+'</a>'
 }
 function link(path,title){
  return '<a href="'+esc(path)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+'</a>'
 }
 function item(key,rel='all',withLabel=false){
  const i=d.metrics.findIndex(m=>m.metric===key&&m.relation===rel)
  const m=d.metrics[i],v=m.value??'—'
  return '<button type="button" data-i="'+i+'" aria-label="'+esc(t[key]+' · '+t[rel]+' · '+v)+'"><b>'+v+'</b>'+(withLabel?esc(t[key]):'')+'</button>'
 }
 function select(id,options){
  const old=el(id).value
  el(id).innerHTML=['all',...options].map(x=>'<option value="'+x+'">'+esc(t[x])+'</option>').join('')
  if(old)el(id).value=old
 }
 function showEvent(){
  const i=d.events.find(e=>e.id===el('case').value)
  const cells=d.coverage.filter(c=>c.event===i.id)
  el('by-case').innerHTML='<thead><tr><th>'+t.cases+'</th><th>'+t.amount+'</th><th>'+t.trace+'</th></tr></thead><tbody>'+
   cells.map(c=>{
    const refs=[c.included,...c.excluded].filter(Boolean)
    return '<tr><th scope="row">'+t[c.action]+'</th><td>'+(c.included?fmt(c):'—')+'</td><td>'+refs.map(idLink).join(' · ')+'</td></tr>'
   }).join('')+'</tbody>'
  el('event-source').innerHTML='<p lang="ru">'+link(root+i.card,i.id)+' · '+esc(i.limit)+'</p><ul>'+i.support.map(support).join('')+'</ul>'
 }
 function render(){
  const l=el('lang').value;t=translations[l]
  document.documentElement.lang=l
  document.title=t.topic
  for(const x of document.querySelectorAll('[data-t]'))x.textContent=t[x.dataset.t]
  el('date').textContent=d.asOf+' · '+d.version.slice(0,12)
  el('hero').innerHTML=metrics.map(m=>item(m,'all',true)).join('')
  el('matrix').innerHTML='<thead><tr><th>'+t.connection+'</th>'+['facilities','applications','events','activation','death','rescue','preventable'].map(k=>'<th>'+t[k]+'</th>').join('')+'</tr></thead><tbody>'+
   ['all',...d.relations].map(r=>'<tr><th scope="row">'+t[r]+'</th>'+['facilities','applications','events','activation','death','rescue','preventable'].map(k=>'<td>'+item(k,r)+'</td>').join('')+'</tr>').join('')+'</tbody>'
  el('more').innerHTML=d.metrics.filter(m=>m.relation==='all'&&!metrics.includes(m.metric)&&!['activation','facilities','applications'].includes(m.metric)).map(m=>item(m.metric,'all',true)).join('')
  el('files').innerHTML=[l+'.tsv','summary.tsv','observations.tsv','coverage.tsv','events.tsv','organizations.tsv','sources.tsv','statistics.json'].map(f=>link(f,f)).join(' ')
  select('relation',d.relations);select('measure',d.peopleActions)
  el('search').placeholder=t.search;el('search').setAttribute('aria-label',t.search)
  el('related').textContent=t.related
  if(!el('case').options.length){
   el('case').innerHTML=d.events.map(i=>'<option lang="ru" value="'+i.id+'">'+esc([i.date,i.name].filter(Boolean).join(' · '))+'</option>').join('')
   el('case').value='inc-0016'
  }
  showEvent()
  renderRows()
 }
 function support(k){
  const s=d.sources[k]
  return '<li>'+link(root+s.card,k)+' · '+link(s.url,s.title+' · '+s.locator)+(copies[k]?' · '+link(copies[k],t.local):'')+
   '<small>'+esc([s.published,s.coverage,s.group].filter(Boolean).join(' · '))+'</small></li>'
 }
 function renderRows(){
  const filter=el('measure').value,rel=el('relation').value
  const query=el('search').value.trim().toLowerCase(), m=active==null?null:d.metrics[active]
  const shown=d.rows.filter(x=>(!m||m.refs.includes(x.id)||m.context.includes(x.id))&&(filter==='all'||x.action===filter)&&(rel==='all'||x.relation===rel)&&
   (!query||[x.id,x.app,x.event,x.date,x.name,x.place,x.statement,x.incident,x.limit,x.facility,x.work,...x.support,...x.against].join(' ').toLowerCase().includes(query)))
  const events=new Set(shown.map(x=>x.event).filter(Boolean))
  el('selection').textContent=(m?t[m.metric]+' · '+t[m.relation]+' · '+(m.value??'—')+'    /    ':'')+t.observations+' '+shown.length+' · '+t.events+' '+events.size
  el('context').textContent=m?.context.length?t.contextOnly:m&&m.value==null?t.noProof:!shown.length?t.noRecord:''
  el('context').hidden=!el('context').textContent
  el('cards').innerHTML=shown.map(x=>{
   const s=x.decision,cf=x.counterfactual,orgs=m?.metric==='participants'?d.organizations.filter(o=>o.facility===x.facility):[]
   return '<details id="'+x.id+'"><summary><span class="number">'+fmt(x.q)+'</span><span><small>'+esc([x.date,x.event,x.place,x.id].filter(Boolean).join(' · '))+'</small><strong lang="ru">'+esc(x.incident||x.name)+'</strong><small>'+esc((m?.context.includes(x.id)?t.context+' · ':'')+t[x.stage]+' · '+t[x.relation]+' · '+t[s])+'</small></span></summary>'+
    '<div class="body" lang="ru"><p>'+esc(x.statement)+'</p><p class="limit">'+esc(x.limit)+'</p>'+
    (cf?'<p>'+esc(cf.assessor)+' · '+esc(cf.conditions)+' '+idLink(cf.loss)+'</p>':'')+
    (x.related.length?'<p>'+t.related+' · '+x.related.map(idLink).join(' · ')+'</p>':'')+
    '<p>'+link(root+x.card,x.id)+' · '+link(root+'catalog/applications/'+x.app+'.md',x.app)+' · '+link(root+'catalog/facilities/'+x.facility+'.md',x.facility)+
    (x.event?' · '+link(root+'catalog/incidents/'+x.event+'.md',x.event):'')+'</p><p>'+esc(x.scope)+'</p>'+
    orgs.map(o=>'<p>'+esc(o.name+' · '+o.role)+'</p><ul>'+o.support.map(support).join('')+'</ul>').join('')+
    '<ul>'+x.support.map(support).join('')+'</ul>'+(x.against.length?'<strong>'+t.opposed+'</strong><ul>'+x.against.map(support).join('')+'</ul>':'')+'</div></details>'
  }).join('')
 }
 function reset(){
  active=null
  el('search').value=''
  el('relation').value='all';el('measure').value='all'
 }
 function focusRecord(id){
  if(index[id]){
   reset();renderRows()
   if(index[id].event){el('case').value=index[id].event;showEvent()}
   const x=el(id);x.open=true;x.querySelector('summary').focus();x.scrollIntoView?.({block:'start'})
  }
 }
 document.addEventListener('click',e=>{
  const key=e.target.closest('[data-id]'),m=e.target.closest('[data-i]')
  if(key){e.preventDefault();location.hash=key.dataset.id;focusRecord(key.dataset.id)}
  if(m){
   reset();active=Number(m.dataset.i);renderRows()
   el('records').focus();el('records').scrollIntoView?.({block:'start'})
  }
 })
 el('reset').onclick=()=>{reset();renderRows()}
 el('case').onchange=showEvent
 el('lang').onchange=render
 for(const k of ['relation','measure','search'])el(k).oninput=()=>{active=null;renderRows()}

 window.addEventListener('hashchange',()=>focusRecord(location.hash.slice(1)))
 render();focusRecord(location.hash.slice(1))
}
export function renderStats(data,copies,root){
 const payload=JSON.stringify({data,copies,root,translations:labels}).replaceAll('<','\\u003c')
 return `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Николай Крикунов · Статистика</title>
<style>
:root{--ink:#193537;--paper:#faf9f4;--border:#bccdc5;--accent:#006659;--mute:#465e5e}
*{box-sizing:border-box}body{max-width:1120px;padding:0 clamp(16px,4vw,54px) 4rem;margin:auto;font:16px/1.55 system-ui,sans-serif;color:var(--ink);background:var(--paper);overflow-wrap:anywhere}
a{color:var(--accent);text-underline-offset:3px}header,.bar,#files{display:flex;align-items:center;gap:.8rem;flex-wrap:wrap}
header{border-top:5px solid;padding:1rem 0;border-bottom:1px solid var(--border);font-weight:600;font-size:.9rem;justify-content:space-between}
#date,small{display:block;font-size:.84rem;font-weight:450;color:var(--mute)}
h1,h2,b{font:normal clamp(2.1rem,5vw,3.8rem)/1.1 Georgia,serif;letter-spacing:-.025em}h1{margin:2.2rem 0 1rem}h2{font-size:1.95rem;margin:2.5rem 0 1rem}
.intro{font:1.25rem/1.55 Georgia,serif;max-width:70ch}button,select,input{font:inherit;border:1px solid var(--border);border-radius:.3rem;max-width:100%;padding:.55rem;background:transparent;color:inherit}
button,select,summary{cursor:pointer}button:hover,summary:hover,button:focus-visible{background:#e6f1e9;color:#064c44}a:focus-visible,button:focus-visible,summary:focus-visible,select:focus-visible,input:focus-visible{outline:3px solid #ae5a25;outline-offset:1px}
#hero,#more{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1px;background:var(--border);border-block:1px solid var(--border);margin:1.6rem 0}
#hero button,#more button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;border:none;border-radius:0;font-size:.9rem;font-weight:550;padding:.95rem;gap:.4rem;background:var(--paper)}
#hero button:last-child b{color:#884319}#hero button:hover,#more button:hover{background:#ecf3ec}b{font-size:2.7rem;color:var(--accent)}
#more{grid-template-columns:repeat(auto-fit,minmax(205px,1fr))}#more button{flex-direction:row;align-items:center}#more b{font-size:1.5rem;min-width:2.2rem}
.scroll{overflow:auto;padding:.2rem}table{border-collapse:collapse;font-variant-numeric:tabular-nums;width:100%;min-width:800px;font-size:.87rem}
th,td{text-align:center;border-bottom:1px solid var(--border);padding:.35rem}th:first-child{text-align:left;min-width:150px;position:sticky;left:0;background:var(--paper);max-width:175px}
#matrix tbody tr:first-child{background:#e3eeea}td button{border:none;min-width:44px}td b{font:600 1rem system-ui}
details{border-top:1px solid var(--border);scroll-margin:1rem}summary{font-weight:600;padding:.9rem .5rem}#cards summary{display:grid;grid-template-columns:6rem 1fr auto;align-items:center;gap:.5rem}
#cards summary:after{content:'+';font-size:1.4rem}#cards details[open] summary:after{content:'−'}#cards summary::-webkit-details-marker{display:none}
.number{font:1.4rem Georgia,serif;color:var(--accent)}.body{padding:0 2rem 1rem 7rem;max-width:89ch}.limit,#context{border-left:3px solid #b67d47;padding:.6rem 1rem;background:#f4ede1}
li{margin-bottom:.65rem}#records{scroll-margin:1rem}#selection{margin:1.4rem 0 .9rem;font-weight:550;color:var(--accent)}.bar>input{flex:auto;min-width:11rem}.bar>*{font-size:.9rem}
#case{width:100%;margin-top:.6rem;font-weight:550}#by-case{min-width:0}
#by-case td:last-child{font-size:.8rem}#by-case th:first-child{min-width:0;width:40%;max-width:none;background:transparent;position:static}
#by-case tr:has(a){background:#edf3ee}#by-case tbody td:nth-child(2){font-weight:bold}
#event-source{font-size:.9rem}#by-case td a{display:inline-block;padding-block:.2rem}
#files{border-top:2px solid;margin-top:2.4rem;padding:1rem 0;font-size:.9rem}
@media(max-width:650px){#hero,#more{grid-template-columns:repeat(2,minmax(0,1fr))}#hero button:last-child,#more button:last-child:nth-child(odd){grid-column:span 2}.bar>*{width:100%}.body{padding:0 .5rem .7rem}#cards summary{grid-template-columns:4.4rem 1fr auto}.number{font-size:1.1rem}th:first-child{min-width:124px;max-width:135px}#more button{padding:.6rem;flex-direction:column;align-items:flex-start}#date{font-size:.77rem}}
</style>
<header><div><span data-t="topic"></span><span id="date"></span></div><select aria-label="Язык / Language" id="lang"><option value="ru">Русский</option><option value="en">English</option><option value="de">Deutsch</option><option value="es">Español</option><option value="ja">日本語</option></select></header>
<main><noscript>Для фильтров нужен JavaScript. <a href="ru.tsv">Таблица TSV</a></noscript>
<h1 data-t="title"></h1><p data-t="lead" class="intro"></p><section id="hero"></section><p data-t="scope"></p>
<div class="scroll" tabindex="0"><table id="matrix"></table></div><p data-t="details"></p>
<details><summary data-t="points"></summary><div id="more"></div></details>
<details id="case-panel"><summary data-t="cases"></summary>
<label for="case" data-t="caseLabel"></label><select id="case"></select>
<p data-t="caseHelp"></p><table id="by-case"></table><div id="event-source"></div></details>
<h2 id="records" tabindex="-1" data-t="records"></h2>
<div class="bar"><select id="relation" aria-label="Связь / Relationship"></select><select id="measure" aria-label="Показатель / Measure"></select><input type="search" id="search"><button id="reset" data-t="back"></button></div>
<p id="selection" aria-live="polite"></p><p id="context"></p>
<div id="cards"></div><div id="files"></div><span id="related" hidden></span></main>
<script id="payload" type="application/json">${payload}</script><script>(${viewer.toString()})()</script></html>`
}
