import assert from 'node:assert/strict'
import {all,unique,locator} from '../tools/model.mjs'
import {ui} from '../i18n/ui.mjs'
import {history,labels as archive} from '../tools/history.mjs'
import {referenceText} from '../i18n/impact-ui.mjs'
import {roles} from './literature.mjs'
import {context} from './impact-data.mjs'
import {caseList} from './case-list.mjs'
import {geography} from './geography.mjs'
import {outcomes} from './outcomes.mjs'

const sections={
 practice:['Применение','Проекты, экспертизы и работа оборудования'],
 incidents:['Происшествия','Как действовала защита при авариях'],
 geography:['География','География предприятий и происшествий'],
 statistics:['Статистика','Последствия для людей и методика подсчёта'],
 literature:['Литература','Научные упоминания и зарубежные аналоги'],
 briefs:['Справки','Справки и первоисточники'],
 history:['История','История изменений']
}
const timeline=db=>all(db,'lit').sort((a,b)=>a.year.localeCompare(b.year)||a.id.localeCompare(b.id))
const releasePath=r=>'history/'+r.id
const updates=history=>history.flatMap(r=>r.changes.map(c=>({...c,page:releasePath(r),version:r.version})))
const subnav=(ctx,active='')=>'<nav class="impact-nav" aria-label="'+ctx.t('Разделы исследования')+'">'+
 Object.entries(sections).map(([k,[text]])=>active===k?'<strong aria-current="page">'+ctx.t(text)+'</strong>':ctx.link(k,'',ctx.t(text))).join('')+'</nav>'
const text=n=>n.body.replace(/\[@[\w-]+\]/g,'')
function narrative(ctx,n){
 return n.body.split(/\n\s*\n/).map(s=>'<p>'+ctx.esc(s).replace(/(?:\[@[\w-]+\])+/g,marks=>{
  const keys=marks.match(/[a-z]+-\d{4}/g)
  const links=keys.map(id=>{
   const r=ctx.db[id]
   assert.equal(r.type,'lit')
   return ctx.link('literature',id,r.year)
  })
  return ' <sup class="impact-ref">['+links.join(', ')+']</sup>'
 })+'</p>').join('')
}
export function bioImpact(ctx,section){
 const {db,link,proof,t}=ctx,n=db[ctx.lang+':note-0012']
 const note='<p class="impact-narrative">'+ctx.esc(text(n))+'</p>'
 return section('practice',n.title,note+
  '<details class="impact-basis"><summary>'+t('Документы о Коврове и Иркинской ГТЭС')+'</summary>'+
   proof(unique([...n.body.matchAll(/\[@([a-z]+-\d+)\]/g)].flatMap(m=>db[m[1]].support)))+'</details>'+
  '<p class="impact-guide">'+link('practice','fac-0006',t('Ковров'))+' · '+link('practice','fac-0008',t('Иркинская ГТЭС'))+' · '+link('statistics','totals',t('Что известно о последствиях для людей'))+'</p>'+subnav(ctx))
}
export function bioReading(ctx){
 return narrative(ctx,ctx.db[ctx.lang+':note-0011'])+'<p class="impact-guide">'+ctx.link('literature','',ctx.t('Хронология публикаций и изобретений →'))+'</p>'
}
function byline(c,ctx){
 const a=archive[ctx.lang]
 return c.credits.filter(x=>x.name||x.credit==='anonymous')
 .map(x=>(x.credit==='tool'?a.tool:a[x.role])+' — '+ctx.esc(x.name||a.anonymous)).join(' · ')
}
export function recent(ctx,section){
 const {link,history,esc,t}=ctx
 const list=updates(history).slice(0,3).map(c=>'<li><time>'+c.date+'</time><div>'+esc(c.summary)+' '+link(c.page,c.id,t('Версия')+' '+c.version)+(byline(c,ctx)?'<small>'+byline(c,ctx)+'</small>':'')+'</div></li>').join('')
 return section('recent',t('Последние изменения'),'<ul class="edition-list">'+list+'</ul><p>'+link('history','',t('Вся история публикаций →'))+'</p>')
}
function historyPage(ctx,edition){
 const {history,link,esc,db,t,lang}=ctx,a=archive[lang]
 if(!edition)return '<p class="case-intro">'+a.intro+'</p>'+
  history.map(r=>'<section><h2>'+link(releasePath(r),'',t('Версия')+' '+r.version)+' · '+r.published+'</h2><ul class="edition-list">'+
   r.changes.map(c=>'<li><time>'+c.date+'</time><div>'+link(releasePath(r),c.id,c.summary)+'</div></li>').join('')+'</ul></section>').join('')
 const ext=(url,label)=>url?'<a rel="noreferrer" href="'+esc(url)+'">'+esc(label)+' ↗</a>':''
 const r=edition
 return '<p class="impact-guide">'+t('Опубликовано')+' '+r.published+' · '+
  [ext(r.commitURL,a.commit),ext(r.deploymentURL,a.deployment),ext(r.tagURL,'GitHub Release')].filter(Boolean).join(' · ')+'</p>'+
  r.changes.map(c=>{
   const url=new URL(c.sectionURL),route=url.pathname.split('/'+lang+'/').at(-1).replace(/\/$/,'')
   const target=c.study
   const attribution=byline(c,ctx),label=db[lang+':'+url.hash.slice(1)].title
   return '<section class="edition-change" id="'+c.id+'"><h2>'+(target?link(target.page,target.anchor,target.title):link(route,url.hash.slice(1),label))+'</h2>'+
    '<p class="case-meta">'+[c.date,a[c.proposal],attribution,ext(c.prURL,t('Предложение на GitHub'))].filter(Boolean).join(' · ')+'</p>'+
    '<p>'+esc(c.summary)+'</p>'+(target?'<p class="impact-guide">'+link(route,url.hash.slice(1),a.section+' · '+label)+'</p>':'')+'<h3>'+t('Основания')+'</h3><ul>'+c.sources.map(s=>{
     const [sid,id]=s.id.split('#'),e=locator(db,s.id)
     return '<li>'+link('sources/'+sid,id,db[sid].title)+' · '+ext(s.url,e.locator)+'</li>'
    }).join('')+'</ul></section>'
  }).join('')+'<p>'+link('history','',t('← Все версии'))+'</p>'
}
// Only cite a related work when its role is explicit in the literature record.
export function workReferences(ctx,work,section){
 const {db,lang,link,esc,proof}=ctx
 const t=referenceText[lang]
 const isRule=['w-0005','w-0006'].includes(work)
 const roles=isRule?['citation','method']:['search']
 const rows=timeline(db).filter(r=>r.works.includes(work)&&roles.includes(r.role))
 if(!rows.length)return ''
 const entries=rows.map(r=>'<li>'+link('literature',r.id,r.year+' · '+r.title)+'</li>').join('')
 const slide=work==='w-0006'?'<p>'+esc(t.slide)+'</p>'+proof(['s-0122#e-01','s-0122#e-02'],false)+
  '<p><a rel="noreferrer" href="'+esc(db['s-0009'].url)+'#i45641">'+ctx.t('ВСН 64-86 · п. 2.14')+' ↗</a></p>':''
 return section(isRule?'norm-references':'patent-searches',isRule?t.norm:t.patent,
  (isRule?'<p>'+esc(t.scope)+'</p>':'')+'<ul>'+entries+'</ul>'+slide)
}

function literature(ctx){
 const {link,proof,db,esc,t,labels}=ctx
 const terms=referenceText[ctx.lang]
 const rules=['w-0005','w-0006'].map(id=>link('works/'+db[id].slug,'norm-references',
    id==='w-0005'?labels.relation.standard:labels.relation.rule)).join(' · ')
 const items=timeline(db).map(r=>{
  const works=r.works.map(id=>link('works/'+db[id].slug,'',({'w-0005':labels.relation.standard,'w-0006':labels.relation.rule})[id]||(ctx.lang==='ru'?db[id].number:db[id].number.replace('БТП','BTP')))).join(' · ')
  return '<section class="case-entry" id="'+r.id+'"><p class="case-meta">'+r.year+' · '+t(roles[r.role])+(r.grade==='limited'?' · '+t('неполный текст'):'')+'</p>'+
    '<h2>'+esc(r.title)+'</h2><p>'+esc(r.value)+'</p><p class="case-limit">'+esc(r.limit)+'</p>'+
    (works?'<p class="impact-guide">'+works+'</p>':'')+proof(r.support)+'</section>'
 }).join('')
 return '<p class="case-intro">'+t('Год относится к публикации или утверждению документа. Ссылка в патентной экспертизе и сходство методов сами по себе не доказывают внедрения изобретения.')+'</p>'+
  '<p class="impact-guide">'+link('literature','lit-0014',t('Отраслевая инструкция'))+' · '+link('literature','lit-0016',t('Патентный поиск'))+' · '+link('literature','lit-0026',t('Япония и Gastec'))+'</p>'+
  '<p class="impact-guide"><strong>'+esc(terms.norm)+'</strong> · '+rules+'</p>'+items
}
function patentSupplement(ctx,entries){
 const ids=['lit-0016','lit-0018']
 const note=ctx.db[ctx.lang+':note-0011']
 const parts=note.body.split(/\n\s*\n/).filter(p=>ids.some(id=>p.includes('[@'+id+']')))
 assert(ids.every(id=>parts.join(' ').includes('[@'+id+']')),'Отсутствует ссылка на патентную экспертизу')
 const refs=ids.flatMap(id=>ctx.db[id].support).filter(ref=>!entries.has(ref))
 return '<details class="patent-supplement"><summary>'+ctx.esc(referenceText[ctx.lang].field56)+'</summary>'+
  narrative(ctx,{body:parts.join('\n\n')})+ctx.proof(refs,false)+'</details>'
}
// Web annotations are separate from the dated PDF and its own list of references.
function readingGuide(ctx,slug,entries){
 const {link,lang,esc}=ctx,labels=referenceText[lang]
 if(slug==='patent-searches')return patentSupplement(ctx,entries)
 if(slug==='articles-and-attribution')return '<p class="case-limit">'+esc(labels.indexNote)+' '+
  link('literature','lit-0015',labels.compare)+'</p>'+
  '<p class="impact-guide"><a rel="noreferrer" href="'+esc(locator(ctx.db,'s-0099#e-02').url)+'">'+esc(labels.indexBackup)+' ↗</a></p>'
 if(slug==='standards-and-sensor-placement')return '<p class="case-limit">'+esc(labels.standardNote)+' '+
  link('literature','lit-0019','[708]')+'</p><p class="impact-guide">'+
  link('works/gost','norm-references',labels.otherGOST)+' · '+link('works/gost','b-0105',labels.amendmentShort)+'</p>'
 return ''
}
function briefs(ctx){
 const {notes,link,esc,brief,proof,db,t}=ctx
 return '<p class="case-intro">'+t('Авторские справки на русском языке можно скачать без входа в Google. Ссылки на исходные документы и номера страниц приведены отдельно. Часть публикаций доступна лишь во фрагментах.')+'</p>'+
  notes.map(n=>{
   const entries=new Set(n.refs)
   const cases=ctx.rows.filter(x=>x.observations.some(o=>[...o.support,...o.against].some(ref=>entries.has(ref))))
   const readings=timeline(db).filter(x=>x.support.some(ref=>entries.has(ref)))
   const nav=[...cases.map(x=>link(x.event?'incidents':'practice',x.id,x.title)),...readings.map(x=>link('literature',x.id,x.title))]
   return '<section id="'+n.slug+'" class="brief-entry"><h2>'+brief(n)+'</h2><p class="impact-guide">'+nav.join(' · ')+'</p>'+
    readingGuide(ctx,n.slug,entries)+
    '<details><summary>'+t('Места в источниках')+'</summary>'+proof(n.refs.filter(ref=>!ref.endsWith('#2.14')&&ref!=='s-0099#e-01'),false)+
    (n.refs.includes('s-0009#2.14')?'<p><a href="'+esc(db['s-0009'].url)+'#i45641">'+t('ВСН 64-86 · п. 2.14')+' ↗</a></p>':'')+'</details></section>'
  }).join('')
}
export function createImpact(source,esc,lang='ru',{preview=false}={}){
 const editions=history(source,lang,{preview})
 const paths=[...Object.keys(sections),...editions.map(releasePath)]
 const make=context(source,esc,editions,lang)
 const {rows,notes,db,t,d}=make(String)
 const extra=[]
 const push=(page,label,words,id='',exact=[])=>extra.push({route:page+(id?'#'+id:''),label,words,exact})
 for(const [key,[short,title]] of Object.entries(sections))push(key,t(title),t(short))
 for(const x of rows){
  const f=db[x.facility],org=d.organizations.filter(o=>o.facility===x.facility).map(o=>o.name).join(' ')
  const terms=x.observations.flatMap(o=>[o.id,o.statement,...o.support.map(k=>k.split('#')[0])]).join(' ')
  push(x.event?'incidents':'practice',[x.title,x.year].filter(Boolean).join(' · '),[x.country,x.industry,f.name,source[x.facility].name,source[x.id].name,...f.places.map(p=>p.place),org,terms].join(' '),x.id,[x.id,...x.observations.map(o=>o.id)])
 }
 for(const r of timeline(db))push('literature',r.year+' · '+r.title,[source[r.id].title,r.value,r.limit,...r.support.map(s=>s.split('#')[0])].join(' '),r.id,[r.id])
 push('works/'+db['w-0006'].slug,referenceText[lang].norm,referenceText[lang].slide+' Полисервис Poliservis 64-86','norm-references',['s-0122'])
 for(const n of notes)push('briefs',n.title+' · PDF',n.refs.join(' '),n.slug)
 for(const c of updates(editions))push(c.page,t('Версия')+' '+c.version+' · '+c.date,c.summary,c.id,[c.id])
 push('biography',db[lang+':note-0012'].title,text(db[lang+':note-0012']),'practice')
 return {paths,make,extra,t}
}
export function impactPage(ctx,page){
 const edition=ctx.history.find(r=>releasePath(r)===page)
 const base=edition?'history':page
 assert(sections[base])
 const {t,lang}=ctx
 const title=edition?t('Версия')+' '+edition.version:t(sections[base][1])
 const render={practice:caseList,incidents:caseList,geography,statistics:outcomes,literature,briefs,history:c=>historyPage(c,edition)}
 const back=base==='literature'?'b-0008':base==='history'?'recent':'practice'
 return {title,heading:ui(lang).name,desc:title+' · '+t('Документы и пределы выводов в научной биографии Н. И. Крикунова.'),
  main:subnav(ctx,base)+'<p class="impact-guide">'+ctx.link('biography',back,t('← К биографии'))+'</p>'+render[base](ctx,base)+
    '<p class="impact-guide">'+ctx.link('biography',back,t('← К биографии'))+'</p>'}
}
