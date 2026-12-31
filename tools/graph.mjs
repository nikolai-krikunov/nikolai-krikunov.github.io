import {all,accessCopy,unique,hash,summaries,refs,write,read,substitutions,languages,publicMedia,mediaLang} from './model.mjs'
import assert from 'node:assert/strict'
import path from 'node:path'
import {pagesLocation} from '../site/indexing.mjs'
import {researchTypes,researchDeps,siteSources} from './evidence.mjs'
import {releaseDeps} from './releases.mjs'
import {historyDocs} from './history.mjs'
import {communityDocs,publication} from './community.mjs'
import {questions} from '../i18n/research.mjs'
import {portrait} from '../i18n/portrait.mjs'
import {family} from '../i18n/family.mjs'
import {community} from '../i18n/community.mjs'
import {discoveryText,searchForms} from '../i18n/discovery.mjs'
import {personForms} from '../i18n/person-forms.mjs'
import {guide} from '../i18n/contribution-guide.mjs'
export const workBlock=(db,work,lang)=>all(db,'b').find(b=>b.work===work&&b.lang===lang)
export function route(db,b){
 return b.lang+'/'+(b.work?'works/'+db[b.work].slug:'biography')+'/'
}
const briefFiles=['site/impact-notes.json','site/impact-briefs.json']
function impactBriefs(){
 const {notes}=JSON.parse(read(briefFiles[0])),translations=JSON.parse(read(briefFiles[1]))
 assert.deepEqual(notes.map(n=>n.slug).sort(),Object.keys(translations).sort(),'Проверьте состав справок и переводов')
 return notes.map(({slug,title,refs})=>{
  assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug),slug)
  const titles=Object.fromEntries(languages.map(l=>[l,l==='ru'?title:translations[slug][l]?.title]))
  assert(Object.values(titles).every(t=>typeof t==='string'&&t.trim()),'Проверьте названия справки '+slug)
  return {slug,titles,refs}
 })
}
export function graph(db){
 const nodes={}
 function add(key,name,depends,raw){
  const json=JSON.stringify(raw)
  nodes[key]={name,deps:unique(depends.filter(Boolean)),sum:hash(raw),meaning:hash(JSON.parse(json,(k,v)=>['url','direct','checked','reviewer'].includes(k)?undefined:v))}
 }
 for(const r of Object.values(db)){
  let deps=[]
  switch(r.type){
   case 'rel':
    for(const change of r.changes){
     add(change.id,r.file+' · '+change.id,releaseDeps({changes:[change]}),change)
    }
    deps=r.changes.map(c=>c.id)
    break
   case 's':
    for(const e of r.evidence){
     const k=r.key+'#'+e.id
     add(k,r.file+'#'+e.id,[r.key,...(e.works||[]),...(e.people||[])],e)
    }
    break
   case 'p': deps=r.aliases.map(a=>a.source); break
   case 'f': deps=[...r.people,r.subject,...r.support,...r.against];break
   case 'w': deps=[...r.facts,r.date,...r.authors];break
   case 'ev':deps=[...r.facts,r.date];break
   case 'a':deps=[r.parent,r.source];break
   case 'b':deps=[...refs(r),...substitutions(r),r.original];break
  }
  if(researchTypes.includes(r.type))deps=researchDeps(r)
  add(r.key,r.file,deps,r)
 }
 const releases=all(db,'rel').map(r=>r.id)
 const research=Object.values(db).filter(r=>researchTypes.includes(r.type)||r.scope==='research')
 const statsFiles=['tools/statistics.mjs','tools/statistics-policy.json','tools/statistics-view.mjs','i18n/statistics.mjs']
 const impactFiles=[
  'site/impact.mjs','site/impact-data.mjs','site/impact-strings.mjs','site/impact.js','site/impact.css',
  'site/case-list.mjs','site/geography.mjs','site/outcomes.mjs','site/render.mjs','site/indexing.mjs','tools/history.mjs',
  'i18n/impact-ui.mjs','i18n/impact-cases.mjs','i18n/impact-geo.mjs','i18n/impact-outcomes.mjs',
  ...languages.filter(l=>l!=='ru').map(l=>'i18n/impact/'+l+'.json'),
  'site/impact-approval.mjs','tools/evidence.mjs','package.json',
  ...(fs.existsSync('site/impact-approved.json')?['site/impact-approved.json']:[])
 ]
 for(const file of [...statsFiles,...impactFiles,...briefFiles,'site/literature.mjs'])add(file,file,[],read(file))
 const briefs=impactBriefs().map(n=>{
  const key='brief:'+n.slug
  // Clause 2.14 is an external section of the standard, not a catalogue evidence ID.
  const deps=n.refs.map(ref=>ref==='s-0009#2.14'?'s-0009':ref)
  if(n.slug==='articles-and-attribution')deps.push('lit-0015','lit-0013','lit-0027','lit-0008','s-0099#e-02','i18n/impact-ui.mjs')
  if(n.slug==='standards-and-sensor-placement')deps.push('lit-0019','f-0041','i18n/impact-ui.mjs',...languages.map(l=>l+':b-0105'))
  if(n.slug==='patent-searches')deps.push('lit-0016','lit-0018',...languages.map(l=>l+':note-0011'))
  add(key,n.titles.ru,[...briefFiles,...deps],n)
  return key
 })
 add('preview:statistics','Статистика применения и происшествий',
  [...statsFiles,...research.filter(r=>!['lit','note'].includes(r.type)).map(r=>r.key)],statsFiles)
 add('preview:literature','Хронология работ и упоминаний',
  ['site/literature.mjs',...languages.flatMap(l=>[l+':b-0008',l+':note-0011']),...all(db,'lit').map(r=>r.key)],languages)
 add('preview:impact','Применение, происшествия и история на пяти языках',
  ['preview:statistics','preview:literature',...languages.map(l=>'/'+l+'/biography/'),...impactFiles,...briefs,
   ...releases,...research.map(r=>r.key),...publicMedia(db,true).map(m=>m.key)],languages)
 const impactIndex=[...briefs,...research.map(r=>r.key)]
 add('docs/index/impact.md','docs/index/impact.md',['contact-settings',...impactIndex],impactIndex)
 for(const lang of languages){
  const file='docs/history/'+lang+'.md'
  add(file,file,[...releases,'contact-settings'],lang)
 }
 add('CHANGELOG.md','CHANGELOG.md',[...releases,'contact-settings'],releases)
 const {caption,...photo}=portrait
 add('portrait','assets/'+photo.file,[],photo)
 add('software-license','LICENSES/MIT.md',[],read('LICENSES/MIT.md'))
 add('contact-settings','site/publication.json',[],publication)
 if(publication.email)add('/email.html','email.html',['contact-settings',...languages.map(l=>'community:'+l)],'contact fallback')
 for(const file of ['README.md','CITATION.cff'])add(file,file,['contact-settings'],read(file))
 for(const l of languages){
  const text=all(db,'b').filter(b=>b.lang===l)
  const works=all(db,'w')
  const entries=works.map(w=>workBlock(db,w.id,l)?.key)
  const index=[...entries,...works.map(w=>w.key)]
  const page=(p,ids)=>add('/'+l+'/'+p+'/',l+'/'+p+'/index.html',ids,[p,l])
  page('biography',[...text.map(b=>b.key),...all(db,'ev').map(e=>e.key),...index])
  page('works',index)
  for(const w of works)page('works/'+w.slug,[w.key,workBlock(db,w.key,l)?.key,...all(db,'ev').filter(e=>e.work===w.key).map(e=>e.key),...w.related])
  const citations=all(db,'lit').filter(r=>['method','citation','search'].includes(r.role))
  for(const w of works){
   const related=citations.filter(r=>r.works.includes(w.id)&&(['w-0005','w-0006'].includes(w.id)?r.role!=='search':r.role==='search'))
   if(related.length)nodes['/'+l+'/works/'+w.slug+'/'].deps.push(...related.map(r=>r.key),'i18n/impact-ui.mjs',...(l==='ru'?[]:['i18n/impact/'+l+'.json']))
   if(w.id==='w-0006')nodes['/'+l+'/works/'+w.slug+'/'].deps.push('s-0122#e-01','s-0122#e-02','s-0009')
  }
  const sources=siteSources(db)
  const related=all(db,'r')
  const media=all(db,'a').filter(a=>!mediaLang(a)||mediaLang(a)===l)
  page('sources',[...sources,...related,...media].map(s=>s.key))
  for(const r of related)page('sources/'+r.id,[r.id,...media.filter(a=>a.source===r.id).map(a=>a.key)])
  for(const s of sources){
   const key=l+':'+s.id
   const support=all(db,'f').filter(f=>f.support.some(e=>e.startsWith(s.id+'#'))).map(f=>f.key)
   add(key,'i18n/source-summaries.json · '+key,[s.id,...support,...(l==='ru'?[]:['ru:'+s.id])],summaries[s.id][l])
   const copies=media.filter(a=>a.source.split('#')[0]===s.id).map(a=>a.key)
   if(accessCopy(s)){
    const copyKey='access:'+s.id
    if(!nodes[copyKey])add(copyKey,'tools/model.mjs · '+s.id,[s.id],accessCopy(s))
    copies.push(copyKey)
   }
   page('sources/'+s.id,[key,...copies])
   for(const b of text)if(refs(b).some(id=>db[id]?.support.some(e=>e.startsWith(s.id+'#')))){
    const node=nodes['/'+route(db,b)]
    if(node)node.deps=unique([...node.deps,...copies])
   }
  }
  const people=all(db,'p').filter(p=>p.id!=='p-0001')
  const directory=people.map(p=>p.id)
  const group='community:'+l
  add(group,'i18n/community.mjs · '+l,['contact-settings'],[community[l],guide[l],discoveryText[l],searchForms])
  add('names:'+l,'i18n/person-forms.mjs · '+l,directory,people.map(p=>personForms(p,l)))
  add('family-note:'+l,'i18n/family.mjs · '+l,l==='ru'?[]:['family-note:ru'],family[l])
  add('portrait:'+l,'i18n/portrait.mjs · '+l,l==='ru'?['portrait']:['portrait','portrait:ru'],caption[l])
  nodes['/'+l+'/biography/'].deps.push('p-0001','s-0011#e-01','family-note:'+l,'portrait:'+l)
  const open=questions.map(q=>{
   const k=l+':question:'+q.id
   add(k,'i18n/research.mjs · '+q[l][0],[...q.refs,...(q.links||[]).map(x=>x.ref).filter(Boolean)],[q[l],q.years,q.status,q.refs,q.catalogue,...(q.links?[q.links]:[])])
   return k
  })
  page('about',['f-0001','f-0039',group,'software-license'])
  page('contact',[group,...open])
  page('contribute',[group])
  page('corrections',[group,'c-0001'])
  page('research',[group,...open])
  nodes['/'+l+'/sources/s-0127/'].deps.push('i18n/impact-ui.mjs')
  nodes['/'+l+'/sources/r-1007/'].deps.push(l+':question:tube-tests','i18n/impact-ui.mjs')
  page('people',[group,'names:'+l,...directory,...index])
  for(const p of people){
   const records=p.facts.map(id=>db[id]).filter(Boolean)
   const deps=records.flatMap(f=>f.work?[f.work,workBlock(db,f.work,l)?.key]:f.support.map(ref=>l+':'+ref.split('#')[0]))
   page('people/'+p.id,[p.id,...p.facts,...deps,group,'names:'+l])
  }
  for(const p of ['biography',...works.map(w=>'works/'+w.slug)])nodes['/'+l+'/'+p+'/'].deps.push(group)
  add('search:'+l,'Локальный поиск · '+l,[group,'c-0001','names:'+l,...open,...directory,l+':b-0001',...index,...sources.map(s=>s.key),...related.map(s=>s.key),...media.filter(a=>mediaLang(a)).map(a=>a.key)],l)
 }
 return nodes
}
export function walk(g,ids,reverse=true){
 const seen=new Set(ids),adj={}
 for(const [k,v] of Object.entries(g)){
  for(const dep of v.deps){
   const [a,b]=reverse?[dep,k]:[k,dep]
   ;(adj[a]??=[]).push(b)
  }
 }
 for(const k of seen)for(const dep of adj[k]||[])seen.add(dep)
 return [...seen].sort()
}
export function diff(before,after){
 const ids=unique([...Object.keys(before),...Object.keys(after)])
 const delta=ids.filter(i=>before[i]?.sum!==after[i]?.sum)
 return {changes:delta.map(id=>[id,!after[id]?'удалено':!before[id]?'добавлено':before[id].meaning===after[id].meaning?'ссылка или сверка':'содержание']),affected:unique([...walk(before,delta),...walk(after,delta)]).sort()}
}
export function find(db,q){
 const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')
 const term=normalize(q)
 assert(term,'Запрос пуст')
 if(db[q]||graph(db)[q])return [q]
 const hits=[]
 for(const r of Object.values(db)){
  const {evidence,...other}=r
  if(normalize(JSON.stringify(other)).includes(term))hits.push(r.key)
  for(const e of evidence||[])if(normalize(JSON.stringify(e)).includes(term))hits.push(r.key+'#'+e.id)
 }
 return hits
}
const noteIndexes={
 en:{
  title:'Research notes and publication guide',
  intro:'The title opens the catalogue record. Each PDF is available here and on Google Drive. The source link points to the publication or archive record.',
  columns:['English edition','Local file','Public copy','Source','Russian edition'],
  source:'Original source',first:'First listed source',parent:'Russian record',terms:'Terms of use'
 },
 de:{
  title:'Forschungsnotizen und Publikationsverzeichnis',
  intro:'Der Titel führt zum Katalogeintrag. Jede PDF-Datei ist hier und auf Google Drive verfügbar. Der Quellenlink führt zur Publikation oder zum Archiveintrag.',
  columns:['Deutsche Fassung','Lokale Datei','Öffentliche Kopie','Quelle','Russische Fassung'],
  source:'Originalquelle',first:'Erste Quelle',parent:'Russischer Eintrag',terms:'Nutzungsbedingungen'
 },
 es:{
  title:'Fichas de investigación y guía de publicaciones',
  intro:'El título abre la ficha del catálogo. Cada PDF está disponible aquí y en Google Drive. El enlace a la fuente lleva a la publicación o al registro de archivo.',
  columns:['Versión en español','Archivo local','Copia pública','Fuente','Versión en ruso'],
  source:'Fuente original',first:'Primera fuente',parent:'Ficha en ruso',terms:'Condiciones de uso'
 },
 ja:{
  title:'調査ノートと文献案内',
  intro:'表題から資料の詳細を確認できます。各PDFはこの資料集とGoogle ドライブの両方で閲覧できます。出典のリンクからは刊行物または所蔵機関の記録を参照できます。',
  columns:['日本語版','収録ファイル','公開コピー','出典','ロシア語版'],
  source:'原資料',first:'最初の文献',parent:'ロシア語の資料情報',terms:'利用条件'
 }
}
function mediaNav(active){
 return Object.entries({ru:'Русский',en:'English',de:'Deutsch',es:'Español',ja:'日本語'}).map(([lang,name])=>
  lang===active?'**'+name+'**':'['+name+'](media'+(lang==='ru'?'':'-'+lang)+'.md)'
 ).join(' · ')
}
export function indexes(db,save=false,{preview=false}={}){
 communityDocs(db,save)
 historyDocs(db,save,{preview})
 const page=(key,title,rows,nav='[Карта задач](../map.md) · [Начало](../../README.md)')=>{
  const file='docs/index/'+key+'.md'
  const data='# '+title+'\n\n'+nav+'\n\n'+rows.join('\n')+'\n'
  if(save)write(file,data)
  else assert.equal(read(file),data,'Устарел '+file+' · npm run index')
 }
 function link(r,title){return '['+title.replaceAll('[','(').replaceAll(']',')')+'](../../'+r.file+')'}
 for(const [k,type,title,field] of [['works','w','Работы','title'],['people','p','Люди','name'],['sources','s','Источники','title']]){
  page(k,title,(type==='s'?siteSources(db):all(db,type)).map(r=>{
   const copy=type==='s'&&accessCopy(r)
   return '- '+link(r,r.id+' · '+r[field])+(r.year?' ('+r.year+')':'')+(copy?' · [Дополнительная копия, с. 5 (PDF 6)]('+copy+')':'')
  }))
 }
 const sections={org:'Организации',fac:'Объекты',inc:'Происшествия',tech:'Технологии',app:'Применение и аналогии',obs:'Утверждения',lit:'Научные упоминания и аналоги',note:'Редакторские тексты',s:'Источники для проверки'}
 const {origin,base}=pagesLocation(publication)
 const briefLanguages={ru:'Русский оригинал',en:'English',de:'Deutsch',es:'Español',ja:'日本語'}
 page('impact','Практическое значение работ',[
  'Рабочий указатель. [Правила проверки](../impact.md) · [Сборка и сверка пяти языковых версий](../impact-preview.md)\n',
  '## Справки и первоисточники\n',
  'В каждой строке собраны русский оригинал и четыре перевода одной справки. Название ведёт к справке на сайте, где можно открыть PDF и проверить места в источниках. Номера в последнем столбце ведут к карточкам документов.\n',
  '| '+Object.values(briefLanguages).join(' | ')+' | Источники |',
  '|---|---|---|---|---|---|',
  ...impactBriefs().map(({slug,titles,refs})=>{
   const editions=Object.keys(briefLanguages).map(l=>{
    const title=titles[l].replace(/[\[\]|]/g,'\\$&')
    return '['+title+']('+origin+base+l+'/briefs/#'+slug+')'
   })
   const sources=unique(refs.map(ref=>ref.split('#')[0])).map(id=>link(db[id],id))
   return '| '+editions.join(' | ')+' | '+sources.join(' · ')+' |'
  }),'',
  ...Object.entries(sections).flatMap(([t,heading])=>['## '+heading+'\n',
   ...all(db,t).filter(r=>t!=='s'||r.scope==='research').map(r=>{
    const deps=unique(researchDeps(r).filter(Boolean))
    const label=[r.key,r.name||r.title||r.value,r.occurred,r.year&&t==='lit'?r.year:'',r.grade,r.status].filter(Boolean).join(' · ')
    const pointers=deps.map(k=>link(db[k.split('#')[0]],k)).join(' · ')
    return '- '+link(r,label)+(pointers?' — '+pointers:'')+(r.limit?' · '+r.limit:'')
   }), '']).slice(0,-1)
 ])
 page('dates','События',all(db,'ev').sort((a,b)=>db[a.date].value.localeCompare(db[b.date].value)).map(r=>'- '+link(r,db[r.date].value+' · '+r.kind)+' — '+link(db[r.work],db[r.work].number||db[r.work].title)))
 page('languages','Языки и блоки',languages.flatMap(l=>['\n## '+l+'\n',...all(db,'b').filter(b=>b.lang===l).map(b=>'- '+link(b,b.id+' · '+b.title))]))
 const groups=Object.groupBy(all(db,'f'),r=>r.file.split('/')[1])
 const media=publicMedia(db,true)
 const editions=Object.groupBy(media.filter(a=>mediaLang(a)),a=>a.parent)
 const sets=Object.groupBy(media.filter(a=>!mediaLang(a)).sort((a,b)=>a.source.slice(0,6).localeCompare(b.source.slice(0,6),'en',{numeric:true})||a.asset.localeCompare(b.asset)),a=>a.source.split('#')[0])
 const bySource=Object.entries(sets).sort(([a],[b])=>b[0].localeCompare(a[0])||a.localeCompare(b))
 const localized=(a,l)=>editions[a.id]?.find(t=>mediaLang(t)===l)
 const translations=a=>Object.keys(noteIndexes).map(l=>{
  const t=localized(a,l)
  return t?link(t,l.toUpperCase()):''
 }).filter(Boolean).join(' · ')||'—'
 page('media','Копии документов',[
  mediaNav('ru')+'\n',
  'Выберите документ, выдержку или обзор. Ссылка на источник ведёт к публикации или записи держателя. На Google Диске хранится копия файла проекта. [Условия использования](../../LICENSES/documents.md)',
  ...bySource.flatMap(([sid,items])=>[
   '\n## '+db[sid].identifier+' · '+db[sid].title+'\n',
   link(db[sid],sid.startsWith('s-')?'Карточка источника':'Дополнительный материал')+' · '+db[sid].author+'\n',
   '| Лист или фрагмент | Файл проекта | Открытая копия | Первоисточник | Переводы |',
   '|---|---|---|---|---|',
   ...items.map(a=>'| '+link(a,a.caption)+' | ['+a.asset+'](../../assets/documents/'+a.asset+') | '+(a.mirror?'[Google Диск]('+a.mirror+')':'—')+' | [Источник]('+a.origin+') | '+translations(a)+' |')
  ])
 ])
 for(const [l,i] of Object.entries(noteIndexes)){
  const translated=bySource.flatMap(([,items])=>items.map(a=>localized(a,l)).filter(Boolean))
  page('media-'+l,i.title,[
   i.intro+' ['+i.terms+'](../../LICENSES/documents.md)\n',
   '| '+i.columns.join(' | ')+' |',
   '|---|---|---|---|---|',
   ...translated.map(a=>'| '+link(a,a.caption)+' | [PDF](../../assets/documents/'+a.asset+') | '+(a.mirror?'[Google Drive]('+a.mirror+')':'—')+' | ['+(a.kind==='guide'?i.first:i.source)+']('+a.origin+') | '+link(db[a.parent],i.parent)+' |')
  ],mediaNav(l))
 }
 page('topics','Факты по темам',Object.entries(groups).flatMap(([topic,rs])=>['\n## '+topic+'\n',...rs.map(f=>'- '+link(f,f.id+' · '+f.value.slice(0,95)))]))
}
export function checkDocs(){
 function scan(dir){
  for(const f of fs.readdirSync(dir,{withFileTypes:true})){
   if(['node_modules','.generated','.git','dist'].includes(f.name))continue
   const file=path.join(dir,f.name)
   if(f.isDirectory())scan(file)
   else if(file.endsWith('.md')){
    for(const [,target] of read(file).matchAll(/\]\(([^()\s]+)\)/g)){
     if(/^https?:/.test(target))continue
     const [local,anchor]=target.split('#')
     const dest=local?path.resolve(dir,local):path.resolve(file)
     assert(dest.startsWith(process.cwd()+'/')&&fs.existsSync(dest),file+' → '+target)
     if(anchor&&dest.endsWith('.md')){
      const ids=[...read(dest).matchAll(/^#{1,6} (.+)$/gm)].map(m=>m[1].trim().toLowerCase().replace(/[^\p{L}\p{N} _-]/gu,'').replaceAll(' ','-'))
      assert(ids.includes(decodeURIComponent(anchor)),file+' → '+target+' · неверный якорь')
     }
    }
   }
  }
 }
 scan('.')
}
import fs from 'node:fs'
