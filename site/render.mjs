import {featuredCorrection,validateReleases} from '../tools/releases.mjs'
import {siteSources} from '../tools/evidence.mjs'
import {all,read,write,unique,languages,summaries,locator,readiness,mediaFor,mediaLang,reading,mediaFiles,portraitBytes,load,safeMirror,accessCopy} from '../tools/model.mjs'
import {workBlock} from '../tools/graph.mjs'
import {ui} from '../i18n/ui.mjs'
import {portrait} from '../i18n/portrait.mjs'
import {family} from '../i18n/family.mjs'
import {assertRelease,metaFor,pageVariants,searchNames,sitemap,spellings,verificationTags} from './indexing.mjs'
import {discoveryText} from '../i18n/discovery.mjs'
import {guide} from '../i18n/contribution-guide.mjs'
import {peoplePage,peopleIds,peopleLabel,roster,personForms} from './people.mjs'
import {contributions,invitation,requestLink,emailPage} from './community.mjs'
import {discovery,channels,projectSegment,publication} from '../tools/community.mjs'
import {community} from '../i18n/community.mjs'
import {questions} from '../i18n/research.mjs'
import {referenceText} from '../i18n/impact-ui.mjs'
import {workReferences,bioImpact,bioReading,createImpact,impactPage,recent} from './impact.mjs'
import {pdfs} from './impact-data.mjs'
import {assertApproved} from './impact-approval.mjs'
import {literaturePreview} from './literature.mjs'
import path from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const json=o=>JSON.stringify(o).replaceAll('<','\\u003c')
const items=(xs,fn)=>xs.map(fn).join('')
const iso=(str,l)=> {
 if(!/^\d{4}-\d\d(-\d\d)?$/.test(str))return str
 const date=new Date(str+(str.length===7?'-01':'')+'T00:00:00Z')
 const time=date.toLocaleDateString(l==='en'?'en-GB':l,{year:'numeric',month:'long',day:str.length===7?undefined:'numeric',timeZone:'UTC'})
 return l==='ru'&&str.length===10?time.replace(/\sг\.$/,' года'):time
}
const mark='<svg class="mark" viewBox="0 0 60 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M4 43 28 3h8L12 43zM23 43 47 3h8L31 43z"/><path fill="currentColor" d="M4 43 14 26h8L12 43zM23 43 40 15h8L31 43z"/></svg>'
function kind(w,t){return w.slug.startsWith('su')?t.patent:w.slug.startsWith('btp')?t.journal:w.slug==='gost'?t.standard:t.rule}

const external=(url,title,context='')=>`<a href="${esc(url)}" rel="noreferrer"${context?' aria-label="'+esc(title+' · '+context)+'"':''}>${esc(title)} <span aria-hidden="true">↗</span></a>`
function copyRow(a,t,file){
 const label=mediaLang(a)?a.caption+' · '+mediaLang(a).toUpperCase():['leaf','previewSheet'].includes(a.kind)?t[a.kind]+' '+a.pages:t[a.kind]
 const ext=a.asset.split('.').pop()
 const format=ext==='tif'?'TIFF':ext.toUpperCase()
 const size=Math.ceil(Number(a.bytes)/1024)
 const href=path.posix.relative(path.posix.dirname(file),'documents/'+a.asset)
 const mirror=a.mirror?external(safeMirror(a.mirror),t.mirror,label):''
 return `<li id="${a.id}"><a href="${href}"${ext==='tif'?' download':''}>${esc(label)} <small>${format} · ${size} KiB</small></a><span class="copy-links">${mirror}${external(a.origin,t.originalFile,label)}</span></li>`
}

function makePage(db,l,p,locales,cfg){
 const t=ui(l), titleOf=w=>workBlock(db,w.id,l).title
 const itemsOf=all(db,'b').filter(b=>b.lang===l&&!b.work)
 const allWorks=all(db,'w').sort((a,b)=>db[a.date].value.localeCompare(db[b.date].value))
 const studies=siteSources(db)
 const copies=Object.groupBy(mediaFor(db,l),a=>a.source.split('#')[0])
 const translation=s=>copies[s.id]?.find(a=>mediaLang(a))
 const languagesPage=p===''
 const notFound=p==='404'
 const route=languagesPage?'':notFound?'404.html':l+'/'+p+'/'
 const file=notFound?route:route+'index.html'
 const rel=dest=>notFound?cfg.base+dest:path.posix.relative(path.posix.dirname(file),dest)
 const href=(part='',lang=l)=>{
  const to=part?lang+'/'+part+'/':''
  return cfg.indexable?cfg.base+to:rel(to+'index.html')
 }
 const absolute=part=>new URL(cfg.base+part,cfg.origin).href
 const c=community[l],settings=cfg.settings||publication,x=discoveryText[l]
 const localSourceTitle=s=>{
  if(l==='ru')return s.identifier==='ГОСТ 12.1.007-76'?s.title+' · '+s.year:s.title
  if(s.id==='s-0127')return referenceText[l].amendment
  const caption=translation(s)?.caption
  if(caption)return caption
  const slug=({'s-0001':'su593140','s-0002':'su593140','s-0003':'su276492','s-0004':'su276492','s-0009':'vsn'})[s.id]
  const work=allWorks.find(w=>w.slug===slug)
  if(!work)return s.title
  const label=slug==='vsn'?'':(s.id==='s-0001'||s.id==='s-0003'?x.record:x.scan)+' · '
  return label+work.number+' · '+titleOf(work)
 }
 const localResearch=!notFound&&!languagesPage&&cfg.research?.[l]
 const extra=localResearch&&localResearch.paths.includes(p)
 const nav=[['biography',t.bio],['works',t.works],['people',c.people],['sources',t.sources],['research',c.research],['about',t.about],['contact',c.contact]]
 if(localResearch&&!languagesPage&&!notFound)nav.splice(2,0,['practice',localResearch.t('Применение')])
 const toc=[],notes=[],pins=new Map()
 const link=(part,title,extra='')=>`<a href="${href(part)}" ${extra}>${esc(title)}</a>`
 const documents=s=>{
  const group=copies[s.id]
  const order=['booklet','leaf','previewSheet','extract','entry','method','report','codeFull','codePage','inventory','research','analysis','guide']
  const sorted=group.toSorted((a,b)=>Number(!!mediaLang(b))-Number(!!mediaLang(a))||order.indexOf(a.kind)-order.indexOf(b.kind)||Number(a.pages)-Number(b.pages))
  const first=sorted.find(a=>!mediaLang(a)),fips=first.scope==='fips-unaltered-noncommercial'
  const usda=s.id==='s-0011',info=fips?t.sheetInfo:usda?t.usExtract:first.kind.startsWith('code')?t.archiveCaution:t.aboutNote
  const rows=items(sorted,a=>copyRow(a,t,file))
  const bases=items(unique(group.map(a=>a.basis)),u=>' · '+external(u,t.conditions))
  const origin=first.kind==='inventory'?' · '+external(s.url,'Офіційний сайт Сєвєродонецької міської ради'):usda?' · '+external(s.url,'USDA Treesearch')+' · '+external('https://www.govinfo.gov/content/pkg/USCODE-2022-title17/html/USCODE-2022-title17-chap1-sec105.htm',t.lawUs):''
  return '<div class="facsimiles"><p>'+info+'</p><ul>'+rows+'</ul><p class="imprint"><span lang="'+(s.language||'ru')+'">'+esc(first.credit)+'</span>'+origin+bases+'</p></div>'
 }
 const workLink=(w,label=titleOf(w))=>link('works/'+w.slug,label)
 const sourceLink=(key,title)=>{
  const [s,e]=key.split('#')
  return `<a href="${href('sources/'+s)}${e?'#'+e:''}">${esc(title)}</a>`
 }
 const plain=b=>b.body.replace(/\[@f-\d+\]/g,'').replace(/\{\{value:(f-\d+)\}\}/g,(_,id)=>iso(db[id].value,l))
 const cite=ids=>{
  const spots=unique(ids.flatMap(id=>db[id].support))
  const key=spots.join('|')
  if(!pins.has(key)){pins.set(key,notes.length);notes.push({spots,back:[]})}
  const n=pins.get(key)+1
  const back=notes[n-1].back
  const id='ref-'+n+'-'+(back.length+1)
  back.push(id)
  return `<sup><a role="doc-noteref" id="${id}" href="#note-${n}" aria-label="${t.noteNo} [${n}]" title="${esc(locator(db,spots[0]).locator)}">[${n}]</a></sup>`
 }
 const body=b=>items(b.body.split(/\n\s*\n/),a=>'<p>'+esc(a).replace(/\{\{value:(f-\d{4})\}\}/g,(_,id)=>esc(iso(db[id].value,l))).replace(/(?:\[@f-\d{4}\]\s*)+/g,match=>cite(match.match(/f-\d{4}/g))+(match.endsWith(' ')?' ':''))+'</p>')
 const section=(id,heading,html)=>{
  toc.push([id,heading])
  return `<section id="${id}"><h2>${esc(heading)}</h2>${html}</section>`
 }
 const resultList=()=>section('notes',t.notes,`<ol class="notes">${items(notes,({spots,back},i)=>{
   const grouped=Object.groupBy(spots,k=>k.split('#')[0])
   const lines=items(Object.entries(grouped),([sid,entries])=>{
     const s=db[sid]
     const places=entries.map(ref=>{
      const e=locator(db,ref)
      return external(e.url||s.direct||s.url,e.locator)
     }).join(' · ')
     const backup=copies[sid]?' · '+sourceLink(sid+'#copies',t.copies):''
     return `<span class="note-source"><b lang="${s.language}">${esc(s.title)}</b> (${s.year}). ${sourceLink(entries[0],t.link)}${backup}<br><span lang="ru">${places}</span></span>`
   })
   return `<li id="note-${i+1}">${lines}<span class="footlinks">${items(back,(key,j)=>`<a class="back" href="#${key}"><span aria-hidden="true">↩ </span>${t.back} ${i+1}.${j+1}</a>`)}</span></li>`
 })}</ol>`)
 const years=w=>db[w.date].value.slice(0,4)
 
 const credits=ids=>ids.map(id=>{
  const f=db[id],names=f.value.split(', ')
  assert.equal(names.length,f.people.length,'Проверить подписи '+id)
  return f.people.map((person,i)=>link(person==='p-0001'?'biography':'people/'+person,names[i])).join(', ')
 }).join(' · ')
 const workIndex=(ws,short=false)=>`<ol class="works${short?' compact':''}">${items(ws,w=>`<li><time>${years(w)}</time><div>${workLink(w)}<small>${esc(kind(w,t))}${w.number?' · '+esc(w.number):''}</small>${short?'':'<span lang="ru">'+credits(w.authors)+'</span>'}</div></li>`)}</ol>`
 const events=all(db,'ev').sort((a,b)=>db[a.date].value.localeCompare(db[b.date].value))
 const timeline=w=>`<ol class="times">${items(events.filter(e=>!w||e.work===w.id),e=>{
   const f=db[e.date],wr=db[e.work]
   return `<li><time datetime="${f.value}">${esc(iso(f.value,l))}</time><div>${esc(t[f.predicate]||e.kind)}${w?'':' · '+workLink(wr,wr.number||titleOf(wr))}${cite([f.key])}</div></li>`
 })}</ol>`
 const languageTarget=k=>languagesPage||notFound?'biography':p
 const langs=()=>items(locales,k=>`<a href="${href(languageTarget(k),k)}" hreflang="${k}" lang="${k}"${k===l&&languageTarget(k)===p?' aria-current="page"':''}>${ui(k).lang}</a>`)
 const ctx={db,l,p,settings,link,sourceLink,workLink,section,esc,href,rel,t,external}
 const research=localResearch&&localResearch.make(href)
 const subject=ui(l).name
 let title=subject,heading=t.intro,main='',aside='',desc=t.field,article=false
 if(languagesPage||notFound){
  title=notFound?'404':t.name
  heading=t.archive
  main=`<p class="intro">${esc(t.field)}</p><ul class="choose">${items(locales,k=>`<li><a lang="${k}" href="${href('biography',k)}"><b>${ui(k).lang}</b><span>${ui(k).name}</span><span aria-hidden="true">→</span></a></li>`)}</ul>`
 }else if(extra){
  ;({title,heading,desc,main}=impactPage(research,p))
 }else if(p==='biography'){
  article=true
  desc=plain(itemsOf[0]).split(/\n\s*\n/,1)[0]
  main=`<div id="${itemsOf[0].id}" class="intro">${body(itemsOf[0])}</div>`
  const draft=cfg.literature&&l==='ru'?literaturePreview(db,esc):null
  for(const b of itemsOf.slice(1)){
   const reading=b.id==='b-0008'?(research?bioReading(research):draft?.summary||''):''
   main+=section(b.id,b.title,body(b)+reading)
   if(research&&b.id==='b-0007')main+=bioImpact(research,section)
  }
  if(draft)main+=section('literature',draft.title,draft.timeline)
  main+=spellings(ctx,locales)
  if(l==='ru'&&cfg.localBio){
   const [headline,...paragraphs]=cfg.localBio.trim().split(/\r?\n\s*\r?\n/)
   assert(/^# [^\n]+$/.test(headline)&&paragraphs.length,'Нужны заголовок и текст дополнения')
   main+=section('family',headline.slice(2),'<div data-nosnippet>'+items(paragraphs,p=>'<p>'+esc(p)+'</p>')+'</div>')
  }else{
   const note=family[l]
   main+=section('family-note',note.heading,'<div data-nosnippet><p>'+esc(note.text)+'</p></div>')
  }
  main+=section('works',t.works,workIndex(allWorks,true))+section('dates',t.timeline,timeline())+resultList()
  aside=`<h2>${esc(t.info)}</h2><dl><dt>${esc(t.original)}</dt><dd lang="ru">${esc(db['p-0001'].name)}${citeStatic(db['f-0001'])}</dd><dt>${t.indexes}</dt><dd>${esc(t.field)}</dd></dl><h3>${t.works}</h3><ul class="rail">${items(allWorks,w=>`<li><span>${years(w)}</span>${workLink(w,w.number||kind(w,t))}</li>`)}</ul><p>${link('sources',t.sources+' ('+studies.length+')')} →</p>`
 }else if(p==='people'||p.startsWith('people/')){
  ;({title,heading,desc,main,aside=''}=peoplePage(ctx))
 }else if(['research','contact','corrections','contribute'].includes(p)){
  ;({title,heading,desc,main,aside=''}=contributions(ctx))
 }else if(p==='works'){
  title=t.works;heading=t.archive;main=workIndex(allWorks)
 }else if(p.startsWith('works/')){
  article=true
  const w=allWorks.find(w=>'works/'+w.slug===p),b=workBlock(db,w.id,l)
  title=b.title;heading=[kind(w,t),w.number].filter(Boolean).join(' · ')
  desc=plain(b)
  main=`<div class="intro" id="${b.id}">${body(b)}</div>`
  const group=w.slug==='gost'?t.developers:w.slug==='vsn'?t.contributors:t.author
  const ppl=`<h3>${group}</h3><p lang="ru">${credits(w.authors)}${cite(w.authors)}</p>`
  const lead=w.slug==='vsn'?`<h3>${t.lead}</h3><p lang="ru">${credits(['f-0031'])}${cite(['f-0031'])}</p>`:''
  main+=section('roles',t.roles,ppl+lead)
  if(research)main+=workReferences(research,w.id,section)
  main+=section('dates',t.dates,timeline(w))
  if(w.related.length)main+=section('related',t.links,'<ul>'+items(w.related,id=>'<li>'+workLink(db[id])+'</li>')+'</ul>')
  main+=resultList()
  aside=`<h2>${t.full}</h2><p lang="ru">${esc(w.title)}</p><p>${link('works',t.works)} →</p>`
 }else if(p==='sources'){
  title=t.sources;heading=t.archive
  const list=rows=>'<ol class="sources">'+items(rows,s=>{
   const a=translation(s)
   return '<li><small>'+esc(s.id)+' · '+esc(s.year)+'</small>'+sourceLink(s.id,a?.caption||localSourceTitle(s))+'<span>'+esc(a?s.title:s.publisher||s.edition)+'</span>'+(copies[s.id]?sourceLink(s.id+'#copies',t.copies+' ('+copies[s.id].length+')'):'')+'</li>'
  })+'</ol>'
  main='<p>'+t.sourceText+(l==='ja'?'。':'.')+'</p>'+list(studies)
  main+=section('further',t.further,'<p>'+t.background+'</p>'+list(all(db,'r')))
 }else if(p.startsWith('sources/r-')){
  const s=db[p.split('/')[1]]
  const local=translation(s),r=local?reading(local):s
  title=local?.caption||s.title;heading=t.further+' · '+s.id
  const tubes=s.id==='r-1007'?questions.find(q=>q.id==='tube-tests')[l]:null
  desc=tubes?referenceText[l].tubes:local?r.note:[s.author,s.edition,s.locator].join(' · ')
  main='<p class="intro">'+t.background+'</p><div lang="'+(local?l:'ru')+'"><p>'+esc(local?.credit||s.author+' · '+s.edition)+'</p><p>'+esc(local?.pages||s.locator)+'</p><p>'+esc(tubes&&local?referenceText[l].tubeNote:r.note)+'</p><p>'+esc(r.limit+(tubes&&local?' '+referenceText[l].tubeLimit:''))+'</p></div><p>'+external(s.url,t.open)+'</p>'
  if(tubes)main+='<p><a href="'+esc(href('research')+'#tube-tests')+'">'+esc(tubes[0])+'</a></p>'
  if(copies[s.id])main+=section('copies',t.copies,documents(s))
  aside='<h2>'+t.further+'</h2><p>'+link('sources',t.sources)+'</p><p>'+t.verified+' · '+iso(s.checked,l)+'</p>'
 }else if(p.startsWith('sources/')){
  const s=db[p.split('/')[1]]
  title=s.title;heading=t.link+' · '+s.id
  desc=summaries[s.id][l]
  const cited=allWorks.filter(w=>w.facts.some(f=>db[f].support.some(z=>z.startsWith(s.id+'#'))))
  const sheets=unique([s.direct,...s.evidence.map(e=>e.url)].filter(u=>u&&/\.tiff?$/i.test(u))).sort()
  const pdfAlternative=/\.html?$/i.test(new URL(s.url).pathname)&&/\.pdf(?:#.*)?$/i.test(s.direct)
  const primary=(sheets.length||pdfAlternative)?s.url:(s.direct||s.url)
  const files=pdfAlternative?' · '+external(s.direct,'PDF'):items(sheets,u=>' · '+external(u,'TIFF '+Number(u.match(/(\d+)\.tiff?$/i)?.[1]||sheets.indexOf(u)+1)))
  const alternate=accessCopy(s)
  const localName=localSourceTitle(s)
  const translatedTitle=l==='ru'||localName===s.title?'':'<p lang="'+s.language+'">'+esc(s.title)+'</p>'
  title=localName
  main=`<p class="intro">${esc(desc)}</p>${translatedTitle}<p lang="${s.language}">${esc([s.author,s.publisher,s.year,s.edition,s.identifier].filter(Boolean).join(' · '))}</p><p class="original-links">${external(primary,s.id==='s-0011'?t.fullDbca:sheets.length?t.fips:t.open)}${files}${alternate?' · '+external(alternate,t.copyGost):''}</p>`
  if(copies[s.id])main+=section('copies',t.copies,documents(s))
  const translated=translation(s)
  if(translated){
   const r=reading(translated)
   main+='<details class="reading"><summary>'+esc(r.what)+'</summary><p>'+esc(translated.pages)+'</p><p>'+esc(r.note)+'</p><h3>'+esc(r.scope)+'</h3><p>'+esc(r.limit)+'</p></details>'
  }
  if(cited.length)main+=section('links',t.links,workIndex(cited,true))
  else main+=`<p>${link('biography',t.bio)}</p>`
  main+=section('places',t.cited,`<p>${t.locators}${l==='ja'?'。':'.'}</p><div lang="ru">${items(s.evidence,e=>`<section id="${esc(e.id)}"><h3>${esc(e.locator)}</h3><p>${esc(e.note)}</p>${e.limit?'<p>'+esc(e.limit)+'</p>':''}<p>${external(e.url||s.direct||s.url,t.open)}</p></section>`)}</div>`)
  aside=`<h2>${t.link}</h2><p lang="ru">${esc(s.access)} · ${esc(s.independence)}</p><p>${t.verified} · ${iso(s.checked,l)}</p>`
 }else if(p==='about'){
  title=t.about;heading=t.archive;desc=c.by
  main='<p class="intro">'+esc(c.by)+'</p><p>'+esc(t.method1)+' '+cite(['f-0001','f-0039'])+'</p><p>'+esc(t.method2)+'</p>'
  main+=section('contribute',c.help,'<p>'+esc(c.ask)+'</p><p class="actions">'+link('contact',c.family)+link('research',c.research)+link('corrections',t.issue)+'</p>')+resultList()
  main+=section('rights',t.rightsHeading,'<p>'+esc(t.codeOnly)+' <a href="'+rel('LICENSE.txt')+'">MIT License</a></p>')
  aside='<h2>'+esc(peopleLabel(l))+'</h2><p>'+link('people',c.people)+'</p><p><a href="'+rel('AGENTS.md')+'">AGENTS.md</a> · <a href="'+rel('llms.txt')+'">llms.txt</a></p>'
 }else throw Error(p)
 if(p==='biography'||p.startsWith('people/')||p.startsWith('works/'))main+=invitation(ctx)
 if(['about','research','contact','corrections'].includes(p))main+='<p class="actions">'+link('contribute',x.guide)+' →</p>'
 if(p.startsWith('sources/'))main+='<p class="actions">'+requestLink(ctx,'correction',c.suggest)+'</p>'
 if(research&&p==='biography')main+=recent(research,section)
 if(research&&p==='corrections')main+='<p>'+link('history',research.t('История изменений')+' →')+'</p>'
 if(research&&p.startsWith('works/'))main+='<p class="impact-guide">'+link('practice',research.t('Применение'))+' · '+link('literature',research.t('Публикации и аналоги'))+'</p>'
 function citeStatic(f){return ' '+sourceLink(f.support[0],'↗')}
 const menu=items(nav,([dest,label])=>link(dest,label,(p===dest||p.startsWith(dest+'/'))?'aria-current="page"':''))
 const tocHtml=items(toc,([id,name])=>`<li><a href="#${id}">${esc(name)}</a></li>`)
 const canonical=absolute(route)
 const person=p.startsWith('people/')?db[p.split('/')[1]]:null
 const form=person&&l!=='ru'?personForms(person,l)[0]:''
 const {headline,summary}=metaFor({l,p,t,title,heading,desc,source:p.startsWith('sources/')?db[p.split('/')[1]]:null},form)
 const about=p.startsWith('sources/r-')||p==='sources/s-0127'?{'@type':'CreativeWork',name:title,url:db[p.split('/')[1]].url}:person?{'@type':'Person','@id':absolute('ru/'+p+'/#person'),name:person.name,alternateName:unique(person.aliases.map(a=>a.text))}:
  {'@type':'Person','@id':absolute('ru/biography/#person'),name:t.name,alternateName:unique([db['p-0001'].name,...db['p-0001'].aliases.map(a=>a.text),...locales.map(k=>ui(k).name)]).filter(n=>n!==t.name)}
 const ld={'@context':'https://schema.org','@type':article?'Article':'WebPage',name:form||title,url:canonical,inLanguage:l,about,...(article?{headline:title}:{}),isPartOf:{'@type':'WebSite','@id':absolute('#site'),url:absolute(''),name:t.name+' · '+t.archive}}
 let photo=''
 if(p==='biography'){
  const {file,width,height,caption}=portrait
  const credit=caption[l]
  assert(credit,l+' · подпись к портрету')
  const src=rel(file)
  photo=`<figure class="portrait"><a href="${src}"><img src="${src}" width="${width}" height="${height}" alt="${esc(t.name)}"></a><figcaption>${esc(credit)}</figcaption></figure>`
  about.image={'@type':'ImageObject',contentUrl:absolute(file),name:t.name,caption:credit,width,height}
 }
 if(p==='contact'||p==='contribute'){
  if(p==='contact')ld['@type']='ContactPage'
  ld.maintainer={'@type':'Person',name:c.name,url:absolute(l+'/contact/')}
 }
 if(p==='people'||p==='research')ld['@type']='CollectionPage'
 const alts=items(pageVariants(p,locales),([lang,to])=>'<link rel="alternate" hreflang="'+lang+'" href="'+absolute(to)+'">')
 const search=searchData(db,l,href,locales,localSourceTitle,translation)
 if(research&&!notFound&&!languagesPage)for(const r of localResearch.extra){
  const [to,id]=r.route.split('#')
  search.push({...r,href:href(to)+(id?'#'+id:'')})
 }
 const assets=research&&(!languagesPage&&!notFound)?'<link rel="stylesheet" href="'+rel('impact.css')+'"><script defer src="'+rel('impact.js')+'"></script>':''
 return {file,html:`<!doctype html>
<html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(headline)}</title><meta name="description" content="${esc(summary)}"><meta name="robots" content="${cfg.indexable&&!notFound?'index,follow':'noindex,nofollow'}">
${verificationTags(canonical,cfg.indexable)}<link rel="canonical" href="${canonical}">${alts}
<meta property="og:type" content="${article?'article':'website'}"><meta property="og:title" content="${esc(headline)}"><meta property="og:description" content="${esc(summary)}"><meta property="og:url" content="${canonical}">
<script type="application/ld+json">${json(ld)}</script>
<link rel="icon" href="${rel('mark.svg')}"><link rel="stylesheet" href="${rel('style.css')}"><script defer src="${rel('search.js')}"></script>${assets}</head>
<body id="top"><a class="skip" href="#main">${t.skip}</a>
<header><div class="mast wrap"><a href="${href('biography')}" class="brand">${mark}<span>${esc(t.brand)}<small>${esc(t.archive)}</small></span></a>
<nav class="menu" aria-label="${t.nav}">${menu}</nav>
<div class="controls">
<details class="switch"><summary>◎  ${l.toUpperCase()}</summary><nav aria-label="${t.language}">${langs()}</nav></details>
<button type="button" id="open" hidden aria-label="${t.search}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15 22 22"/></svg><span>${t.search}</span></button></div></div></header>
<dialog aria-labelledby="search-title"><form method="dialog"><h2 id="search-title">${t.search}</h2><button aria-label="${t.back}">×</button></form>
<label for="q">${t.hint}</label><input id="q" type="search" autofocus autocomplete="off" placeholder="SU593140A1"><p id="count" role="status"></p><ul id="hits"></ul></dialog>
<script type="application/json" id="records">${json({search,none:t.noresults})}</script>
<main class="wrap grid${toc.length?'':' simple'}${photo?' with-portrait':''}${extra?' impact-page':''}" id="main"><div class="hero"><div class="cap">${esc(heading)}</div><h1>${esc(form||title)}</h1>${form?'<p lang="ru" class="record-name">'+esc(title)+'</p>':''}</div>
${photo}${toc.length?`<nav aria-label="${t.contents}" class="toc"><div><h2>${t.contents}</h2><ol>${tocHtml}</ol></div></nav>`:''}
<article>${toc.length?`<details class="mobile-toc"><summary>${t.contents}</summary><ol>${tocHtml}</ol></details>`:''}${main}</article>
${aside?`<aside>${aside}</aside>`:''}</main>
<footer><div class="wrap"><span>${esc(cfg.indexable?t.archive:t.draft)}</span>${link('contribute',x.guide)}${p==='corrections'?link('about',t.about):link('corrections',t.issue)}${p==='contact'?link('research',c.research):link('contact',c.family)}<a href="#top">${t.top} ↑</a></div></footer>
</body></html>\n`}
}
function workIdentifiers(w){
 const patent=w.number.match(/^SU(\d+)A1$/)
 if(patent)return [w.number,w.slug,patent[1]]
 if(w.slug==='gost')return [w.number,w.number.replace(/^ГОСТ/,'GOST')]
 if(w.slug==='vsn')return [w.number,...['VSN','WSN'].map(prefix=>w.number.replace(/^ВСН/,prefix))]
 return [w.number]
}
function searchData(db,l,href,locales,localSourceTitle,translation){
 const t=ui(l)
 const exact=unique([...searchNames(db,locales),...locales.map(k=>ui(k).brand)])
 const names=exact.join(' ')
 const across=fn=>locales.flatMap(k=>fn(k)).join(' ')
 const d=discoveryText[l]
 const index=[{route:'biography',label:t.name,href:href('biography'),exact,words:['ВНИИТБХП Северодонецк Severodonetsk Sewerodonezk VNIITBKhP',d.abbreviation,t.field].join(' ')}]
 index[0].words+=' '+db[l+':b-0001'].body.replace(/\[@.*?\]|\{\{.*?\}\}/g,'')
 const c=community[l]
 for(const [route,label,words] of [
  ['people',peopleLabel(l),c.people],
  ['contact',c.family,[c.by,d.invitation,names,across(k=>[community[k].family,discoveryText[k].contact,discoveryText[k].place])]],
  ['contribute',d.guide,[guide[l].intro,names,across(k=>[guide[k].title,discoveryText[k].guide])]],
  ['corrections',t.issue,[c.standards,c.changed,featuredCorrection(db,l).summary,names,across(k=>[community[k].suggest,ui(k).issue])]],
  ['research',c.research,[c.intro,names,across(k=>discoveryText[k].research)]],
  ['about',t.about,t.method1]
 ])index.push({route,label,words:[words].flat().join(' '),href:href(route)})
 for(const {id,label,words} of roster(db,l))index.push({label:l==='ru'?label:[personForms(db[id],l)[0],label].filter(Boolean).join(' · '),words,route:'people/'+id,href:href('people/'+id)})
 for(const q of questions)index.push({label:q[l][0],words:[q.years,q[l][1],names,across(k=>q[k][0]),q.id==='photos'?across(k=>community[k].ask):''].join(' '),route:'research#'+q.id,href:href('research')+'#'+q.id})
 for(const w of all(db,'w')){
  const b=workBlock(db,w.id,l)
  const people=w.authors.flatMap(f=>db[f].people.flatMap(k=>[db[k].name,...personForms(db[k],l)]))
  index.push({route:'works/'+w.slug,label:b.title,href:href('works/'+w.slug),exact:workIdentifiers(w),words:[w.title,w.slug,names,across(k=>workBlock(db,w.id,k).title),b.body.replace(/\[@.*?\]|\{\{.*?\}\}/g,''),...people].join(' ')})
 }
 for(const s of [...siteSources(db),...all(db,'r')]){
  index.push({route:'sources/'+s.id,label:localSourceTitle(s),href:href('sources/'+s.id),exact:[s.id],words:[s.title,s.identifier,s.year,s.publisher||s.edition,s.author,translation(s)?.credit].join(' ')})
 }
 return index
}
export function build(db,output='dist',cfg={origin:'https://preview.invalid',base:'/'}){
 assert(!cfg.research,'Рабочие данные формируются только в локальном режиме')
 if(cfg.impact)assert(!cfg.indexable&&!cfg.localBio&&!cfg.literature&&cfg.origin==='https://preview.invalid'&&cfg.base==='/'&&
  output==='.generated/impact-preview','Раздел применения доступен только в локальном предпросмотре')
 if(cfg.literature)assert(!cfg.indexable&&!cfg.localBio&&cfg.origin==='https://preview.invalid'&&cfg.base==='/'&&
  output==='.generated/literature-preview','Черновик литературы доступен только в отдельной локальной сборке')
 if(cfg.localBio)assert(cfg.origin==='https://preview.invalid'&&cfg.base==='/', 'Только локальный предпросмотр')
 assert(/^https:\/\/[a-z0-9.-]+$/i.test(cfg.origin))
 assert(cfg.base==='/'||cfg.base.startsWith('/')&&cfg.base.endsWith('/')&&cfg.base.slice(1,-1).split('/').every(projectSegment))
 const status=readiness(db)
 if(cfg.indexable){
  assertRelease(db,status,cfg,cfg.settings||publication)
  validateReleases(db)
 }
 assert(status.ru.preview,'Нужна сверка исходного текста')
 const locales=languages.filter(l=>status[l].preview)
 const paths=['biography','works','sources','about','corrections','research','contact','contribute','people',...peopleIds(db).map(id=>'people/'+id),...all(db,'w').map(w=>'works/'+w.slug),...[...siteSources(db),...all(db,'r')].map(s=>'sources/'+s.id)]
 const pages=[...locales.flatMap(l=>paths.map(p=>[l,p])),['ru',''],['ru','404']]
 const showResearch=cfg.impact||cfg.edition
 if(showResearch){
  if(cfg.edition){
   assert(!cfg.impact&&!cfg.literature&&!cfg.localBio&&locales.length===languages.length)
   assertApproved(db)
  }
  cfg={...cfg,research:Object.fromEntries(locales.map(l=>[l,createImpact(db,esc,l,{preview:cfg.impact===true})]))}
  for(const l of locales)for(const name of cfg.research[l].paths)pages.push([l,name])
 }
 const rendered=pages.map(([l,p])=>makePage(db,l,p,locales,cfg))
 const temp=fs.mkdtempSync('.generated/bundle-')
 for(const {file,html} of rendered)write(path.join(temp,file),html)
 const settings=cfg.settings||publication
 const {email}=channels(settings)
 if(email)write(temp+'/email.html',emailPage(email,locales,esc,cfg.indexable))
 for(const [file,body] of Object.entries(discovery(locales,settings)))write(path.join(temp,file),body)
 write(temp+'/.nojekyll','')
 write(temp+'/LICENSE.txt','Only original software is licensed under MIT. Editorial content, translations, the project emblem, photographs and documents are excluded.\n\n'+read('LICENSES/MIT.md'))
 if(!cfg.indexable)write(temp+'/robots.txt','User-agent: *\nDisallow: /\n')
 else if(cfg.base==='/')write(temp+'/robots.txt','User-agent: *\nAllow: /\nSitemap: '+cfg.origin+'/sitemap.xml\n')
 for(const asset of ['style.css','search.js','letter.js',...(showResearch?['impact.js','impact.css']:[])])write(path.join(temp,asset),'/*! MIT · Copyright (c) 2026 Nikolai Krikunov Archive contributors · LICENSE.txt */\n'+read('site/'+asset))
 write(temp+'/mark.svg',read('assets/mark.svg'))
 fs.writeFileSync(path.join(temp,portrait.file),portraitBytes())
 write(temp+'/sitemap.xml',cfg.indexable?sitemap(rendered.map(r=>r.file),cfg.origin,cfg.base,locales):'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>\n')
 const assets=mediaFiles(db)
 for(const [asset,bytes] of assets){
  fs.mkdirSync(path.join(temp,'documents'),{recursive:true})
  fs.writeFileSync(path.join(temp,'documents',path.basename(asset)),bytes)
 }
 verify(temp,db,cfg.base,showResearch)
 assert(output==='dist'||output.startsWith('.generated/')&&!output.includes('..'))
 if(fs.existsSync(output)){
  assert(!fs.lstatSync(output).isSymbolicLink())
  const old=temp+'-old'
  fs.renameSync(output,old)
  try{fs.renameSync(temp,output)}catch(error){fs.renameSync(old,output);throw error}
  fs.rmSync(old,{recursive:true})
 }else fs.renameSync(temp,output)
 return rendered.length+(email?1:0)
}
export function verify(folder,db=load(),basePath='/',impact=false){
 let bytes=0
 const documents=mediaFiles(db)
 const mirrors=Object.fromEntries(languages.map(l=>[l,Object.groupBy(mediaFor(db,l).filter(a=>a.mirror),a=>a.source.split('#')[0])]))
 const files=fs.readdirSync(folder,{recursive:true}).filter(f=>fs.statSync(path.join(folder,f)).isFile())
 const pages=new Map()
 assert(files.includes(portrait.file),'Пропущен портрет')
 for(const f of files){
  if(f===portrait.file){
   const photo=path.join(folder,f)
   assert(fs.lstatSync(photo).isFile()&&portraitBytes().equals(fs.readFileSync(photo)),'Изменён портрет')
   bytes+=fs.statSync(photo).size
   continue
  }
  if(f.startsWith('documents/')){
   const key='assets/'+f,data=fs.readFileSync(path.join(folder,f))
   assert(documents.get(key)?.equals(data),f+' · непроверенная копия')
   documents.delete(key)
   bytes+=data.length
   continue
  }
  const src=read(path.join(folder,f))
  bytes+=Buffer.byteLength(src)
  assert(!/\/Users\/|file:\/\/|private\/|\/archive\/|(?:undefined|\[object Object\])|(?:\[@f-|\{\{value:)/.test(src),f+' · остаточные данные')
  // Only the exact mirrored link in its own file row can refer to Drive.
  const card=f.match(/^([a-z]{2})\/sources\/([sr]-\d{4})\/index\.html$/)
  let checked=src
  if(card&&mirrors[card[1]]?.[card[2]]){
   const copies=src.match(/<section id="copies">.*?<\/section>/s)?.[0]
   assert(copies,f+' · раздел копий')
   let clean=copies
   for(const a of mirrors[card[1]][card[2]]){
    const row=copyRow(a,ui(card[1]),f)
    assert(clean.includes(row),f+' · неверная ссылка Google Drive '+a.id)
    clean=clean.replace(row,()=>row.replace('href="'+esc(a.mirror)+'"',''))
   }
   checked=src.replace(copies,()=>clean)
  }
  if(impact&&/^(?:ru|en|de|es|ja)\/(biography|practice|incidents|statistics|geography|literature|briefs)\/index\.html$/.test(f)){
   checked=checked.replace(/<a class="brief" rel="noreferrer" href="([^"]+)">/g,(tag,u)=>{
    assert(pdfs[f.split('/')[0]].has(u),f+' · неизвестная справка')
    return '<a>'
   })
  }
  assert(!/(?:drive|docs)\.google\.com/i.test(checked),f+' · посторонняя ссылка Google Drive')
  if(!f.endsWith('.html'))continue
  const ids=[...src.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
  assert.equal(unique(ids).length,ids.length,f+' · якоря')
  assert.equal((src.match(/<h1>/g)||[]).length,1)
  pages.set(f,{src,ids})
 }
 assert(!documents.size,'Пропущены документы')
 assert(bytes<100000000)
 for(const [file,{src}] of pages)for(const [,ref] of src.matchAll(/(?:href|src)="([^"]*)"/g)){
  if(/^https?:/.test(ref)||/^mailto:[\w.+-]+@[\w.-]+$/.test(ref))continue
  const [url,a]=ref.split('#'),p=url.split('?')[0]
  const root=file==='404.html'?new URL(src.match(/<link rel="canonical" href="([^"]+)"/)[1]).pathname.replace(/404\.html$/,''):''
  if(file==='404.html'&&p)assert(p.startsWith(root),p)
  const prefix=root||basePath
  if(p.startsWith('/'))assert(p.startsWith(prefix)&&!p.startsWith('//'),p)
  let dest=p.startsWith('/')?p.slice(prefix.length):p?path.posix.join(path.posix.dirname(file),p):file
  if(!dest||dest.endsWith('/'))dest+='index.html'
  assert(files.includes(dest)&&(!a||pages.get(dest)?.ids.includes(a)),file+' → '+ref)
 }
 return {bytes,pages:pages.size}
}
