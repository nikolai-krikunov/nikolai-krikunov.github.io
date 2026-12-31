import assert from 'node:assert/strict'
import {publicMedia,unique} from '../tools/model.mjs'
import {discoveryText,searchForms} from '../i18n/discovery.mjs'
import {guide} from '../i18n/contribution-guide.mjs'

export function pageVariants(p,locales){
 if(p==='404')return []
 const part=p||'biography'
 const fallback=part==='biography'?'':(locales.includes('en')?'en':locales[0])+'/'+part+'/'
 return [...locales.map(l=>[l,l+'/'+part+'/']),['x-default',fallback]]
}
export function sitemap(files,origin,base,locales,localResearch=false){
 const link=route=>new URL(base+route,origin).href
 const routes=new Set(files.filter(f=>f.endsWith('index.html')).map(f=>f.slice(0,-10)))
 const entries=[...routes].sort().map(route=>{
  const part=route?route.split('/').slice(1,-1).join('/'):''
  const available=localResearch&&part?locales.filter(l=>routes.has(l+'/'+part+'/')):locales
  const alternatives=pageVariants(part,available).map(([lang,dest])=>{
   assert(routes.has(dest),'Нет локализации '+dest)
   return '<xhtml:link rel="alternate" hreflang="'+lang+'" href="'+link(dest)+'"/>'
  })
  return '<url><loc>'+link(route)+'</loc>\n'+alternatives.join('\n')+'\n</url>'
 })
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+entries.join('\n')+'\n</urlset>\n'
}

// Public ownership tags belong only to the released home page on this exact host.
export function verificationTags(canonical,indexable){
 if(!indexable||canonical!=='https://nikolai-krikunov.github.io/')return ''
 return `<meta name="google-site-verification" content="FE5ycEiynCHG2JxL95-8xS3p2U5Yasq8Kmcsb27mFeM" />
<meta name="msvalidate.01" content="23EC5EAE5CDC985C04F9880CD402773E" />
`
}

export function pagesLocation(settings){
 const host=settings.githubOwner?settings.githubOwner.toLowerCase()+'.github.io':'preview.invalid'
 return {origin:'https://'+host,base:settings.repository.toLowerCase()===host?'/':'/'+(settings.repository||'nikolai-krikunov')+'/'}
}

// Local release preparation is deliberately separate from preview and from deployment.
export function assertRelease(db,status,cfg,settings){
 const {origin,base}=pagesLocation(settings)
 assert(settings.githubOwner&&settings.repository&&origin===cfg.origin&&base===cfg.base&&!cfg.localBio,'Нужен подтверждённый адрес Pages без семейной вставки')
 assert(Object.values(status).every(s=>s.approved&&s.preview),'Не все языковые версии одобрены')
 assert.equal(publicMedia(db,true).length,publicMedia(db).length,'Проверьте права материалов до выпуска')
}
export function searchNames(db,locales){
 return unique([db['p-0001'].name,...db['p-0001'].aliases.map(a=>a.text),...locales.flatMap(k=>searchForms[k])])
}
export function spellings({db,l,esc,section,sourceLink},locales){
 const x=discoveryText[l]
 const list=db['p-0001'].aliases.filter(a=>a.text!=='Крикунов Н.И.').map(a=>'<span lang="'+a.lang+'">'+sourceLink(a.source,a.text)+'</span>').join(' · ')
 const other=unique([l,'en','de']).filter(k=>locales.includes(k)&&k!=='ru')
 const variants=other.map(k=>'<li lang="'+k+'">'+esc(searchForms[k].slice(0,2).join(' · '))+'</li>').join('')
 return section('names',x.names,'<h3>'+esc(x.documented)+'</h3><p>'+list+'</p>'+
  (variants?'<h3>'+esc(x.search)+'</h3><p>'+esc(x.note)+'</p><ul class="spellings">'+variants+'</ul>':''))
}
export function metaFor({l,p,t,title,heading,desc,source},personForm){
 const x=discoveryText[l]
 const form=personForm||title
 const regular=form+(p.startsWith('people/')?' · '+heading:'')+(title!==t.name?' · '+t.brand:' · '+t.archive)
 const byPage={
  '':t.name+' · '+t.language,
  'contact':x.contact,
  'corrections':guide[l].correctionTitle,
  'contribute':guide[l].title,
  'research':x.research,
  'biography':t.name+' · '+t.bio+' · '+x.place
 }
 const headline=p.startsWith('sources/r-')?form+' · '+t.further:source?.id==='s-0127'?form+' · '+t.sources:source?.identifier==='ГОСТ 12.1.007-76'?
  (l==='ru'?source.identifier+' · '+source.year+' · '+t.brand:form+' · '+source.year+' · '+t.brand):
  byPage[p]||regular
 const summaries={'':x.summary,contact:x.invitation,contribute:guide[l].intro,about:t.about+' · '+t.brand+' · '+t.method1.split(/(?<=。)|(?<=\.) /,1)[0],works:t.works+' · '+x.summary,sources:t.sources+' · '+x.summary,corrections:guide[l].steps[1][1]}
 const text=(summaries[p]||desc).replace(/\s+/g,' ').trim()
 const clipped=Array.from(text).slice(0,164).join('')
 const summary=p==='biography'||summaries[p]||text===clipped?text:(l==='ja'?clipped:clipped.replace(/\s+\S*$/,'')).replace(/[.,;: ·]+$/,'')+'…'
 return {headline,summary}
}
