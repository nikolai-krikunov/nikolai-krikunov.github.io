import {featuredCorrection} from '../tools/releases.mjs'
import {community} from '../i18n/community.mjs'
import {questions} from '../i18n/research.mjs'
import {locator} from '../tools/model.mjs'
import {channels,questionLinks} from '../tools/community.mjs'
import {guide} from '../i18n/contribution-guide.mjs'
import {discoveryText} from '../i18n/discovery.mjs'

const route=(from,topic,href)=>href('contact')+'?from='+encodeURIComponent(from)+'&amp;topic='+topic+'#draft'
export function requestLink({l,p,href,esc},topic,label){
 return '<a href="'+route(p,topic,href)+'">'+esc(label||community[l].share)+'</a>'
}
function telegram(url){
 return url?'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+url.slice(8)+' <span aria-hidden="true">↗</span></a>':''
}

// Without JavaScript the visitor can read the address on a separate, non-indexed page.
export function emailPage(token,locales,esc,indexable){
 const [local,domain]=Buffer.from(token,'base64').toString('utf8').split('@')
 const labels=locales.map(l=>{
  const c=community[l]
  return `<section id="${l}" lang="${l}"><h2>${esc(c.emailTitle)}</h2><p>${esc(c.assemble)}</p><a href="${l}/contact/${indexable?'':'index.html'}#channels">${esc(c.family)}</a></section>`
 }).join('')
 return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer">
<title>Denis · Email</title>
<link rel="stylesheet" href="style.css"><link rel="icon" href="mark.svg"></head>
<body><main class="address-card wrap"><h1>Denis · Email</h1>
<div data-nosnippet dir="ltr"><code>${esc(local)}</code><code>${esc(domain.replaceAll('.',' . '))}</code></div>
${labels}</main></body></html>\n`
}

export function invitation(ctx){
 const {l,p,link,esc}=ctx,c=community[l]
 const person=p.startsWith('people/')
 const contact=p==='biography'?channels(ctx.settings):null
 const direct=contact?.telegram?telegram(contact.telegram):''
 return '<div class="invitation"><h2>'+esc(person?c.colleague:c.invite)+'</h2><p>'+esc(c.by)+'</p><p>'+esc(c.ask)+'</p><p class="actions">'
 +requestLink(ctx,'memory')+link('research',c.research)+requestLink(ctx,'correction',c.suggest)+link('contribute',discoveryText[l].guide)+direct+'</p></div>'
}
export function contributions(ctx){
 const {db,l,p,link,href,section,sourceLink,external,esc,t,settings}=ctx,c=community[l]
 const ch=channels(settings), para=s=>'<p>'+esc(s)+'</p>'
 const toIssue=ch.issue?para(c.public)+'<p>'+external(ch.issue,c.issue)+'</p>':''
 const family=link('contact',c.family)
 const heading=t.name
 if(p==='contribute'){
  const g=guide[l],x=discoveryText[l]
  const [who,edit,how]=g.steps
  const main='<p class="intro">'+esc(g.intro)+'</p>'+
    section('identity',who[0],para(who[1])+'<p class="actions">'+link('people',c.people)+link('research',c.research)+'</p>')+
    section('changes',edit[0],para(edit[1])+'<p class="actions">'+link('corrections',g.correctionTitle)+'</p>'+toIssue)+
    section('privacy',how[0],para(how[1])+para(g.privacy)+'<p class="actions">'+family+'</p>')+
    section('example',x.example,'<blockquote>'+esc(g.example)+'</blockquote><p class="actions">'+requestLink(ctx,'memory',c.compose)+'</p>')+
    section('link',x.link,para(g.aboutLinks)+'<blockquote>'+esc(x.summary)+'</blockquote><p class="actions">'+link('biography',x.links)+link('sources',t.sources)+family+'</p>')
  const aside='<h2>'+esc(c.family)+'</h2>'+para(c.by)+'<p>'+family+' →</p>'+(!ch.email&&!ch.telegram?para(c.unavailable):'')
  return {main,title:g.title,heading,desc:g.intro,aside}
 }
 if(p==='research'){
  const main='<p class="intro">'+esc(c.intro)+'</p>'+questions.map(q=>{
   const evidence=q.refs.map(ref=>{
    const s=db[ref.split('#')[0]]
    const label=s.year+' · '+(locator(db,ref)?.locator||s.locator)
    return '<span lang="ru">'+sourceLink(ref,label)+'</span>'
   })
   for(const {url,label} of questionLinks(db,q))evidence.push(external(url,label))
   if(q.catalogue)evidence.push(external(q.catalogue.url,q.catalogue.label),external(q.catalogue.index,t.filmIndex))
   const sources=evidence.length?'<p class="detail">'+esc(c.evidence)+' · '+evidence.join(' · ')+'</p>':''
   return section(q.id,q[l][0],'<p class="detail">'+esc([q.years,c[q.status]].filter(Boolean).join(' · '))+'</p>'+para(q[l][1])+sources+
    '<p class="actions">'+requestLink({...ctx,p:'research#'+q.id},['photos','albums','institute','film','intab','formaldehyde','applications','battery','gost-005','tube-tests'].includes(q.id)?'document':'memory',c.respond)+'</p>')
  }).join('')
  return {main,title:c.research,heading,desc:c.intro,aside:'<h2>'+esc(c.help)+'</h2>'+para(c.by)+'<p>'+family+'</p>'}
 }
 if(p==='corrections'){
  const change=featuredCorrection(db,l)
  const levels=c.level.map((level,i)=>'<dt>'+esc(level)+'</dt><dd>'+esc(c.meaning[i])+'</dd>').join('')
  const main='<p class="intro">'+esc(t.correction)+'</p>'+para(c.review)+'<p class="actions">'+requestLink(ctx,'correction',c.suggest)+'</p>'+toIssue+
    section('evidence',c.standards,'<dl class="levels">'+levels+'</dl>')+
    section('history',c.history,'<p class="detail"><time datetime="'+esc(change.date)+'">'+esc(change.date)+'</time> · '+sourceLink(change.ref,c.changed)+'</p>'+para(change.summary)+'<p>'+external(locator(db,change.ref).url,'PDF · 54')+'</p>')
  return {main,heading,title:t.issue,desc:t.correction,aside:'<h2>'+esc(c.family)+'</h2>'+para(c.private)+'<p>'+family+'</p>'}
 }
 const reveal=ch.email?`<span data-nosnippet><a id="reveal-email" href="${ctx.rel('email.html')}#${l}" data-mailbox="${ch.email}">${esc(c.reveal)}</a></span>`:''
 const links=[reveal,telegram(ch.telegram)].filter(Boolean)
 const hints=[ch.email?c.mailHint:'',ch.telegram?c.telegramHint:''].filter(Boolean).join(' ')
 const where=links.length?'<p class="actions">'+links.join('')+'</p>':para(c.unavailable)
 const topics=['memory','document','correction','suggestion']
 const field=(name,label,control)=>'<label for="'+name+'">'+esc(label)+'</label>'+control
 const options=(a,keys)=>a.map((v,i)=>'<option value="'+(keys?keys[i]:i)+'">'+esc(v)+'</option>').join('')
 const form='<form class="letter" id="letter" hidden autocomplete="off">'+
  field('topic',c.topic,'<select id="topic">'+options(c.topics,topics)+'</select>')+
  field('reference',c.page+' ('+c.optional+')','<input id="reference" maxlength="320">')+
  field('message',c.message,'<textarea id="message" rows="6" required></textarea>')+
  field('evidence-source',c.source+' ('+c.optional+')','<input id="evidence-source" maxlength="700">')+
  field('choice',c.policy,'<select id="choice">'+options(c.choices)+'</select>')+
  '<div class="actions"><button type="button" id="copy">'+esc(c.copy)+'</button><button type="button" id="save">'+esc(c.save)+'</button>'+
  (ch.email?'<button type="button" id="mail">'+esc(c.mail)+'</button>':'')+'</div>'+
  (hints?'<p class="detail">'+esc(hints)+(ch.telegram?' '+telegram(ch.telegram):'')+'</p>':'')+
  '<p id="feedback" role="status" data-save="'+esc(c.saved)+'" data-copy="'+esc(c.copied)+'" data-fallback="'+esc(c.fallback)+'"></p>'+
  '<textarea id="fallback" aria-label="'+esc(c.message)+'" readonly hidden></textarea></form>'+
  '<p id="manual">'+esc(c.manual)+'</p><script src="'+esc(ctx.rel('letter.js'))+'" defer></script>'
 const main='<p class="intro">'+esc(c.by)+'</p>'+
  section('channels',c.channels,where+toIssue)+
  section('draft',c.compose,para(c.local)+form+'<p class="detail">'+link('corrections',t.issue)+'</p>')+
  section('sharing',c.welcome,para(c.how)+para(c.private)+'<p>'+link('corrections',c.suggest)+'</p>')
 const aside='<h2>'+esc(c.help)+'</h2>'+para(c.ask)+'<p>'+link('research',c.research)+'</p><p>'+link('people',c.people)+'</p>'+(ch.repo?'<p>'+external(ch.repo,c.project)+'</p>':'')
 return {main,title:c.title,heading,desc:c.by,aside}
}
