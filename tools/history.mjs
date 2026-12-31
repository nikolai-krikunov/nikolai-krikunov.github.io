import assert from 'node:assert/strict'
import {all,languages,locator,publicMedia,read,refs,safeURL,unique,write} from './model.mjs'
import {channels,publication} from './community.mjs'
import {validateReleases} from './releases.mjs'
import {pagesLocation} from '../site/indexing.mjs'
import {ui} from '../i18n/ui.mjs'
import {translator} from '../i18n/impact-ui.mjs'
import {guide} from '../i18n/contribution-guide.mjs'
import {community} from '../i18n/community.mjs'

export const labels={
 ru:{facts:'Связанные факты',tool:'Инструмент сверки',title:'История изменений',intro:'У выпуска указана дата публикации на сайте. У каждой правки стоит дата её внесения.',section:'На сайте',data:'Записи',sources:'Основания',original:'Источник',commit:'Коммит',deployment:'Публикация',editorial:'Правка редакции',contribution:'По предложению читателя',pull:'Предложение',proposer:'Предложение',editor:'Редактура',reviewer:'Проверка',anonymous:'анонимно',unrecorded:'нет сведений'},
 en:{facts:'Related facts',tool:'Verification tool',title:'Change history',intro:'The date for each edition is its publication date on the website. Each change has its own editing date.',section:'On the website',data:'Records',sources:'Evidence',original:'Original source',commit:'Commit',deployment:'Deployment',editorial:'Editorial change',contribution:'Reader suggestion',pull:'Pull request',proposer:'Suggested by',editor:'Edited by',reviewer:'Checked by',anonymous:'anonymous',unrecorded:'not recorded'},
 de:{facts:'Zugehörige Fakten',tool:'Prüfwerkzeug',title:'Änderungsverlauf',intro:'Bei jeder Ausgabe steht das Datum der Veröffentlichung auf der Website. Die einzelnen Änderungen tragen das Bearbeitungsdatum.',section:'Auf der Website',data:'Einträge',sources:'Belege',original:'Originalquelle',commit:'Commit',deployment:'Veröffentlichung',editorial:'Redaktionelle Änderung',contribution:'Hinweis aus der Leserschaft',pull:'Pull Request',proposer:'Vorschlag',editor:'Redaktion',reviewer:'Prüfung',anonymous:'anonym',unrecorded:'nicht vermerkt'},
 es:{facts:'Datos relacionados',tool:'Herramienta de revisión',title:'Historial de cambios',intro:'La fecha de cada edición indica cuándo se publicó en el sitio web. Cada cambio lleva su propia fecha de edición.',section:'En el sitio',data:'Registros',sources:'Referencias',original:'Fuente original',commit:'Commit',deployment:'Publicación',editorial:'Cambio editorial',contribution:'Sugerencia de un lector',pull:'Solicitud de cambios',proposer:'Propuesta',editor:'Edición',reviewer:'Revisión',anonymous:'anónimo',unrecorded:'sin constancia'},
 ja:{facts:'関連する事実',tool:'確認ツール',title:'更新履歴',intro:'各版にはウェブサイトでの公開日を、各項目にはその編集日を示します。',section:'サイト上の該当箇所',data:'関連項目',sources:'根拠',original:'原資料',commit:'コミット',deployment:'公開記録',editorial:'編集による修正',contribution:'読者からの提案',pull:'プルリクエスト',proposer:'提案',editor:'編集',reviewer:'確認',anonymous:'匿名',unrecorded:'記録なし'}
}

// Only expose fields used by readers. A draft, a byline awaiting consent and a
// restricted attachment cannot be propagated into the Markdown or release notes.
function entries(db,lang,preview=false){
 assert(languages.includes(lang),'Неизвестный язык')
 const {origin,base}=pagesLocation(publication), {repo}=channels()
 assert(repo,'Для истории нужна ссылка на опубликованный проект')
 const site=origin+base+lang+'/'
 const allowed=new Set(publicMedia(db).map(a=>a.key))
 function change(c){
  const section=db[lang+':'+c.section]
  const sectionURL=site+(section.work?'works/'+db[section.work].slug:'biography')+'/#'+section.id
  const targets=c.targets.map(id=>{
   const record=db[id.startsWith('b-')?lang+':'+id:id]
   if(record.type==='a')assert(allowed.has(record.key),id+' · права на приложение')
   if(record.type==='b')assert(record.status==='approved'||(preview&&record.status==='review'),id+' · блок не утверждён')
   return {id,file:record.file}
  })
  const facts=unique(c.targets.filter(id=>id.startsWith('b-')).flatMap(id=>refs(db[lang+':'+id])))
   .map(key=>db[key]).filter(f=>f?.status==='confirmed'&&!c.targets.includes(f.id)&&f.support.some(ref=>c.sources.includes(ref)))
   .map(({id,file})=>({id,file}))
  const sources=c.sources.map(id=>{
   const [sid,eid]=id.split('#'),s=db[sid],e=locator(db,id)
   assert(s.rights==='link'&&e?.locator,id+' · источник или локатор недоступен')
   return {id,url:safeURL(e.url||s.direct||s.url),sectionURL:site+'sources/'+sid+'/#'+eid}
  })
  const credits=c.credits.map(({role,credit,name,consent})=>({role,credit,name:(credit==='named'&&consent)||credit==='tool'?name:null}))
  const page={
   'c-0004':['practice','fac-0006','Применение'],
   'c-0005':['literature','lit-0014','Литература'],
   'c-0006':['statistics','totals','Статистика'],
   'c-0009':['literature','lit-0004','Литература'],
   'c-0011':['briefs','patent-searches','Справки'],
   'c-0013':['literature','lit-0028','Литература']
  }[c.id]
  const study=c.id==='c-0012'?{page:'people',anchor:'by-work',title:community[lang].people,url:site+'people/#by-work'}:
    page?{page:page[0],anchor:page[1],title:translator(lang)(page[2]),url:site+page[0]+'/#'+page[1]}:null
  return {id:c.id,date:c.date,summary:c.summary[lang],study,sectionURL,targets,facts,sources,proposal:c.proposal,
   prURL:c.pr?repo+'/pull/'+c.pr:null,credits}
 }
 return all(db,'rel').filter(r=>r.published!==null)
  .sort((a,b)=>b.published.localeCompare(a.published)||b.id.localeCompare(a.id))
  .map(r=>({id:r.id,version:r.version,published:r.published,
   commitURL:r.commit?repo+'/commit/'+r.commit:null,
   tagURL:r.tag?repo+'/releases/tag/'+r.tag:null,
   deploymentURL:r.deployment?repo+'/actions/runs/'+r.deployment:null,
   changes:r.changes.map(change).sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id))}))
}

export function history(db,lang,{preview=false}={}){
 validateReleases(db,{preview})
 return entries(db,lang,preview)
}
export function recentChanges(db,lang,limit=3){
 assert(Number.isSafeInteger(limit)&&limit>=0,'Неверное число правок')
 return history(db,lang).flatMap(r=>r.changes.map(c=>({...c,version:r.version,published:r.published,release:r.id}))).slice(0,limit)
}

const links=items=>items.filter(Boolean).join(' · ')
const link=(text,url)=>'['+text+']('+url.replaceAll('(','%28').replaceAll(')','%29')+')'
const escape=text=>text.replace(/[\\*_`[\]<>~|]/g,'\\$&')
function heading(r,t){
 return ['## '+r.version+' · '+r.published,links([
  r.commitURL&&link(t.commit+' '+r.commitURL.split('/').at(-1).slice(0,7),r.commitURL),
  r.deploymentURL&&link(t.deployment,r.deploymentURL),r.tagURL&&link('GitHub Release',r.tagURL)
 ])]
}
function detail(r,t,root,record){
 const body=heading(r,t)
 if(record)body.push(link(r.id,root+record))
 for(const c of r.changes){
  const proposal=c.prURL?link(t.pull+' #'+c.prURL.split('/').at(-1),c.prURL):t[c.proposal]
  const by=c.credits.map(x=>t[x.credit==='tool'?'tool':x.role]+' — '+(x.name?escape(x.name):t[x.credit]))
  body.push('### '+c.id,links([c.date,link(t.section,c.sectionURL),c.study&&link(c.study.title,c.study.url),proposal]),escape(c.summary),
   '**'+t.data+'** · '+links(c.targets.map(x=>link(x.id,root+x.file))),
   c.facts.length&&'**'+t.facts+'** · '+links(c.facts.map(x=>link(x.id,root+x.file))),
   '**'+t.sources+'** · '+links(c.sources.map(x=>link(x.id,x.sectionURL)+' ('+link(t.original,x.url)+')')),
   links(by))
 }
 return body.filter(Boolean).join('\n\n')
}

// Markdown for a published edition, ready for manual review. No API calls.
export function releaseNotes(db,lang,id){
 const r=history(db,lang).find(entry=>entry.id===id)
 assert(r,'Нет опубликованной редакции '+id)
 assert(r.commitURL||r.tagURL,'Нужен коммит или тег редакции')
 const revision=(r.commitURL||r.tagURL).replace(/\/(?:commit|releases\/tag)\//,'/blob/')+'/'
 return detail(r,labels[lang],revision)+'\n'
}
function nav(path){
 return links(languages.map(l=>link(ui(l).lang,path+l+'.md')))
}
export function historyFiles(db,{preview=false}={}){
 validateReleases(db,{preview})
 const files={}
 for(const lang of languages){
  const t=labels[lang],editions=entries(db,lang,preview)
  files['docs/history/'+lang+'.md']=['# '+t.title,nav(''),
   link('CHANGELOG','../../CHANGELOG.md')+' · '+link(guide[lang].title,'../readers/'+lang+'.md'),
   t.intro,...editions.map(r=>detail(r,t,'../../',db[r.id].file))].join('\n\n')+'\n'
  if(lang==='ru'){
   const log=['# Изменения в научной биографии Н. И. Крикунова',nav('docs/history/'),
    '[Предложить исправление](CONTRIBUTING.md) · [Проверка правок](docs/corrections.md) · [Формат выпуска](docs/releases.md)',t.intro]
   for(const r of editions){
    log.push(...heading(r,t),link(r.id,db[r.id].file),
     r.changes.map(c=>'- '+link(c.id,'docs/history/ru.md#'+c.id)+' · '+c.date+' · '+escape(c.summary)+' '+link('На сайте',c.sectionURL)).join('\n'))
   }
   files['CHANGELOG.md']=log.filter(Boolean).join('\n\n')+'\n'
  }
 }
 return files
}
export function historyDocs(db,save=false,{preview=false}={}){
 // When an earlier release links to a passage under review, verify its history
 // byte for byte. A working draft must never rewrite a published changelog.
 const frozen=preview&&all(db,'b').some(b=>b.status!=='approved')
 const rules=read('docs/corrections.md')
 for(const [file,text] of Object.entries(historyFiles(db,{preview:frozen}))){
  const target=file.startsWith('docs/')?file.slice(5):'../'+file
  assert(rules.includes(']('+target+')'),'В docs/corrections.md отсутствует ссылка на '+target)
  if(save&&!frozen)write(file,text)
  else assert.equal(read(file),text,'Обновите '+file+' командой npm run index')
 }
}

// Verify the actual Pages output offline, including the fragment after #.
export function checkHistoryTargets(db,folder){
 const {origin,base}=pagesLocation(publication)
 let count=0
 for(const lang of languages){
  for(const edition of history(db,lang))for(const change of edition.changes){
   for(const url of [change.sectionURL,...change.sources.map(s=>s.sectionURL)]){
    const link=new URL(url)
    assert(link.origin===origin&&link.pathname.startsWith(base+lang+'/')&&/^#(?:b-\d{4}|e-\d{2})$/.test(link.hash),url)
    const page=read(folder+'/'+link.pathname.slice(base.length)+'index.html')
    assert.equal(page.split('id="'+link.hash.slice(1)+'"').length,2,'Утерян или повторён якорь '+url)
    count++
   }
  }
 }
 return count
}
