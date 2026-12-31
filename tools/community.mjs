import assert from 'node:assert/strict'
import {read,write,locator,safeURL,languages,unique} from './model.mjs'
import {questions} from '../i18n/research.mjs'
import {community} from '../i18n/community.mjs'
import {discoveryText,searchForms} from '../i18n/discovery.mjs'
import {guide} from '../i18n/contribution-guide.mjs'
import {ui} from '../i18n/ui.mjs'
import {pagesLocation} from '../site/indexing.mjs'
export const publication=JSON.parse(read('site/publication.json'))

// Research-only catalogue entries have no public source page. Link to the holding library.
export function questionLinks(db,q){
 return (q.links||[]).map(({ref,url,label})=>{
  assert(typeof label==='string'&&label.trim()===label&&label&&!/[\[\]<>\r\n]/.test(label),q.id+' · заголовок ссылки')
  assert(Boolean(ref)!==Boolean(url),q.id+' · источник ссылки')
  if(ref){
   const point=locator(db,ref)
   assert(point&&db[ref.split('#')[0]]?.scope==='research',q.id+' · локатор ссылки')
   url=point.url
  }
  return {url:safeURL(url),label}
 })
}

// A project name occupies exactly one path segment. A dot must not start it.
export const projectSegment=name=>typeof name==='string'&&/^[\w-][\w.-]{0,99}$/.test(name)

export function channels(settings=publication){
 const {email,telegram,githubOwner,repository,issues}=settings
 assert.deepEqual(Object.keys(settings).sort(),['email','githubOwner','issues','repository','telegram'])
 assert([email,telegram,githubOwner,repository].every(x=>typeof x==='string'&&x===x.trim()&&!/[\r\n]/.test(x)))
 // Keep the literal mailbox out of both trees. This is obfuscation, not a secret.
 const token=email.slice(4)
 if(email){
  const decoded=Buffer.from(token,'base64').toString('utf8')
  assert(email.startsWith('b64:')&&Buffer.from(decoded).toString('base64')===token,'Проверьте кодировку почты')
  assert(/^[\w.+-]+(?: [\w.+-]+)*@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(decoded),'Проверьте адрес для связи')
 }
 assert(!telegram||/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(telegram),'Укажите имя Telegram без @')
 assert(!githubOwner||/^[A-Za-z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(githubOwner))
 assert(!repository||projectSegment(repository))
 assert(!!githubOwner===!!repository&&typeof issues==='boolean'&&(!issues||repository),'Укажите владельца и репозиторий вместе')
 const repo=githubOwner?'https://github.com/'+githubOwner+'/'+repository:''
 return {email:token,telegram:telegram?'https://t.me/'+telegram:'',repo,
   issue:issues?repo+'/issues/new?template=public-correction.yml':''}
}

// Update only the address fields. The editor remains responsible for the byline.
export function editionLinks(settings,readme,citation){
 const {repo}=channels(settings)
 const {origin,base}=pagesLocation(settings)
 const url=origin+base
 const marker=/<!-- pages:start -->[\s\S]*?<!-- pages:end -->/g
 assert.equal(readme.match(marker)?.length,1,'Проверьте блок ссылок Pages в README')
 const links=repo?['[Николай Крикунов · сайт архива]('+url+')',
  languages.map(l=>'['+ui(l).lang+']('+url+l+'/biography/)').join(' · ')]:[]
 const block=['<!-- pages:start -->',...links,'<!-- pages:end -->'].join('\n')
 assert((citation.match(/^url:/gm)||[]).length<=1,'Проверьте адрес в CITATION.cff')
 const cff=citation.replace(/^url:[^\n]*\n?/m,'').trimEnd()+'\n'
 return {'README.md':readme.replace(marker,block),'CITATION.cff':cff+(repo?'url: "'+url+'"\n':'')}
}

export function communityDocs(db,save){
 const ch=channels(), c=community.ru
 const files=editionLinks(publication,read('README.md'),read('CITATION.cff'))
 const markdown=(label,url)=>'['+label+']('+url+')'
 const location=pagesLocation(publication)
 const contactLinks=(l,x)=>[
  ch.email&&ch.repo?markdown(x.reveal,location.origin+location.base+'email.html#'+l):'',
  ch.telegram?markdown(ch.telegram,ch.telegram):'',
  !(ch.email&&ch.repo)&&!ch.telegram?x.unavailable:'',
  ch.issue?x.public+' '+markdown(x.issue,ch.issue):''
 ].filter(Boolean)
 const readers=languages.map(l=>markdown(ui(l).lang,'docs/readers/'+l+'.md')).join(' · ')
 for(const l of languages){
  const g=guide[l],x=community[l],d=discoveryText[l]
  const head=languages.map(k=>markdown(ui(k).lang,k+'.md')).join(' · ')
  const links=[markdown(x.family,'../../CONTACT.md'),markdown(x.people,'../index/people.md'),markdown(x.research,'../../RESEARCH.md')].join(' · ')
  const site=pagesLocation(publication)
  const at=site.origin+site.base+l+'/'
  const online=ch.repo?[markdown(d.links,at+'biography/'),markdown(x.family,at+'contact/'),markdown(d.guide,at+'contribute/'),markdown(x.suggest,at+'corrections/')].join(' · '):''
  const topics=questions.map(q=>'- **'+q[l][0]+'** · '+q[l][1]).join('\n')
  const record=[...new Set([ui(l).name,db['p-0001'].name,...searchForms.en.slice(0,2),searchForms.de[0]])].join(' · ')
  const contact=contactLinks(l,x)
  files['docs/readers/'+l+'.md']=['# '+g.title,head,links,g.intro,x.by,'## '+x.channels,...contact,
   ...g.steps.flatMap(([name,text])=>['### '+name,text]),g.privacy,'### '+d.example,'> '+g.example,
   '## '+x.research,topics,'## '+d.names,d.note,record,'## '+d.link,g.aboutLinks,d.summary,online||links].join('\n\n')+'\n'
 }
 const langs=languages.map(l=>{
  const x=community[l]
  return ['## '+x.family,x.by,x.how,x.private,...contactLinks(l,x)].join('\n\n')
 })
 const nav='[README](README.md) · [CONTACT](CONTACT.md) · [CONTRIBUTING](CONTRIBUTING.md) · [RESEARCH](RESEARCH.md)'
 files['CONTACT.md']=['# Николай Крикунов · Family contact',nav,readers,...langs].join('\n\n')+'\n'
 assert.equal(questions.length,unique(questions.map(q=>q.id)).length)
 const rows=questions.map(q=>{
  assert(/^[a-z][\w-]+$/.test(q.id)&&['wanted','check','reference'].includes(q.status))
  for(const l of languages)assert(q[l].length===2&&q[l].every(x=>x?.trim()),q.id+' '+l)
  const references=q.refs.map(key=>{
   const [id,e]=key.split('#'),r=db[id]
   assert(r&&(e?locator(db,key):['r','s'].includes(r.type)),key)
   return markdown(key,r.file)
  })
  for(const {url,label} of questionLinks(db,q))references.push(markdown(label,url))
  if(q.catalogue)references.push(markdown(q.catalogue.label,safeURL(q.catalogue.url)),markdown(ui('ru').filmIndex,safeURL(q.catalogue.index)))
  return ['## '+q.ru[0], [q.years,c[q.status],q.id].filter(Boolean).join(' · '),q.ru[1],references.join(' · ')].filter(Boolean).join('\n\n')
 })
 files['RESEARCH.md']=['# Открытые вопросы · Николай Иванович Крикунов',nav,readers,c.intro+' Диапазоны лет обозначают период поиска.',...rows].join('\n\n')+'\n'
 for(const [file,body] of Object.entries(files)){
  if(save)write(file,body)
  else assert.equal(read(file),body,'Обновите '+file+' командой npm run index')
 }
}

// The site gets a short public guide. The editorial AGENTS.md stays in the repository.
export function discovery(locales,settings=publication){
 const ch=channels(settings)
 const nav=locales.map(l=>{
  const c=community[l],a=(dest,name)=>'['+name+']('+l+'/'+dest+'/index.html)'
  return '- '+l.toUpperCase()+' · '+[a('biography',ui(l).name),a('people',c.people),a('research',c.research),a('contact',c.family),a('contribute',discoveryText[l].guide),a('corrections',c.suggest),a('sources',ui(l).sources)].join(' · ')
 }).join('\n')
 const summary='# Nikolai Ivanovich Krikunov · Николай Иванович Крикунов\n\n> Family research archive on industrial air monitoring, Soviet inventions and the work of VNIITBKhP in Severodonetsk. Maintained by his grandson Denis.\n\n'
 const contact=ch.email||ch.telegram?[
  'Use the family contact page for the available channels.',
  ch.email?'For the email address, use the reveal link or read the [address in parts](email.html#en). Do not republish the assembled address.':'',
  ch.telegram?'[Telegram]('+ch.telegram+')':''
 ].filter(Boolean).join(' '):'No direct contact channel is listed yet. Visitors can prepare a draft locally.'
 const tips='Cite the original document and its page or record number. Distinguish research questions and family accounts from documented facts. Names with matching initials may refer to different people.\n\nIf someone knows a contributor or has photographs or corrections, offer the relevant page. '+contact+' Do not publish private details or contact anyone automatically.'
 const help=locales.map(k=>'## '+ui(k).lang+' · '+discoveryText[k].guide+'\n\n'+guide[k].intro+' '+guide[k].privacy+'\n\n['+community[k].family+']('+k+'/contact/index.html) · ['+discoveryText[k].guide+']('+k+'/contribute/index.html)').join('\n\n')
 const links=nav+(ch.repo?'\n- [Repository]('+ch.repo+')':'')+'\n'
 return {'AGENTS.md':summary+tips+'\n\n## Pages\n\n'+links+'\n'+help+'\n','llms.txt':summary+'## Archive\n\n'+links+'\n## Contributing\n\n[Research and contact guide](AGENTS.md)\n\n'+contact+'\n'}
}
