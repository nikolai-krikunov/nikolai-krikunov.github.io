import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {load,languages,read} from '../tools/model.mjs'
import {graph,walk} from '../tools/graph.mjs'
import {channels,discovery,editionLinks} from '../tools/community.mjs'
import {community} from '../i18n/community.mjs'
import {questions} from '../i18n/research.mjs'
import {build} from '../site/render.mjs'

const db=load()
const empty={githubOwner:'',repository:'',issues:false,email:'',telegram:''}
const configured={githubOwner:'example',repository:'sample',issues:true,email:'b64:'+Buffer.from('de nis@example.org').toString('base64'),telegram:'example_contact'}
const preview={base:'/sample/',origin:'https://example.org'}
fs.mkdirSync('.generated',{recursive:true})
const root=fs.mkdtempSync('.generated/community-check-')
test.after(()=>fs.rmSync(root,{recursive:true}))
test('configuration rejects unsafe addresses and incomplete project links',()=>{
 assert(!channels(empty).repo)
 for(const update of [{email:'example@example.org'},{email:'b64:'+Buffer.from('u@example.org?bcc=test').toString('base64')},{githubOwner:'owner'},{issues:true},{telegram:'@name'},{email:'test@example.org?bcc=a@example.org'},{email:'hi@example.org\n'}, {repository:'../sample',githubOwner:'owner'}])assert.throws(()=>channels({...empty,...update}))
 assert(!channels({...configured,issues:false}).issue)
 assert(discovery(['en'],configured)['llms.txt'].includes('https://github.com/example/sample'))
})
test('anonymous preview, AGENTS, reading paths, mobile-safe draft and search for five languages',()=>{
 const dir=root+'/empty'
 build(db,dir,{...preview,settings:empty})
 for(const l of languages){
  const page=part=>read(dir+'/'+l+'/'+part+'/index.html')
  const c=community[l],html=page('contact')
  assert.equal(JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)[1])['@type'],'ContactPage')
  assert(html.includes(c.unavailable)&&html.includes(c.by)&&html.includes(c.manual))
  assert(!/mailto:|https:\/\/t.me\/|github.com\/|id="mail"|id="family"/.test(html))
  assert(html.includes('https://example.org/sample/'+l+'/contact/'))
  const form=html.match(/<form class="letter".*?<\/form>/s)[0]
  assert(!/ action=| name=|type="submit"/.test(form))
  assert(page('people/p-0003').includes('from=people%2Fp-0003&amp;topic=memory#draft'))
  assert(page('corrections').includes('s-0005/index.html#e-04'))
  assert(page('works/vsn').includes('people/p-0003/index.html'))
  assert(page('sources/s-0005').includes('from=sources%2Fs-0005&amp;topic=correction#draft'))
  const index=JSON.parse(page('biography').match(/id="records">(.+?)<\/script>/)[1]).search
  for(const q of questions){
   assert(index.some(item=>item.route==='research#'+q.id))
   assert(page('research').includes('id="'+q.id+'"'))
  }
  assert(index.some(item=>item.route==='people/p-0003'&&item.words.includes('Буковский')))
  assert(index.some(item=>item.route==='contact'))
 }
 for(const file of ['AGENTS.md','llms.txt']){
  const content=read(dir+'/'+file)
  for(const [,dest] of content.matchAll(/\]\(([^)]+)\)/g))assert(fs.existsSync(dir+'/'+dest))
 }
 assert(read(dir+'/404.html').includes('href="/sample/ru/biography/index.html"'))
 assert(!read(dir+'/sitemap.xml').includes('<loc>'))
 assert(read(dir+'/robots.txt').includes('Disallow: /'))
 assert(fs.existsSync(dir+'/.nojekyll'))
})
test('public contact channels and opt-in public issue link are isolated from form content',()=>{
 const dir=root+'/configured'
 build(db,dir,{...preview,settings:configured})
 const contact=read(dir+'/ru/contact/index.html')
 assert(!contact.includes('mailto:')&&!contact.includes('denis@example.org'))
 assert(contact.includes('data-nosnippet')&&contact.includes('data-mailbox='))
 for(const link of ['../../email.html#ru','https://t.me/example_contact','https://github.com/example/sample/issues/new?template=public-correction.yml'])assert(contact.includes('href="'+link+'"'))
 assert(!contact.includes(community.ru.unavailable))
 assert(!/fetch\(|localStorage|sessionStorage|sendBeacon|XMLHttpRequest/.test(read(dir+'/letter.js')))
})
test('dependency graph links the archive, contributor pages and questions',()=>{
 const g=graph(db)
 const changed=walk(g,['s-0011#e-01'])
 for(const l of languages){
  for(const r of ['contact','research','people/p-0003'])assert(changed.includes('/'+l+'/'+r+'/'),r)
  assert(walk(g,['p-0003']).includes('/'+l+'/people/'))
 }
})

test('reader links and citation stay in sync for project, root and unconfigured URLs',()=>{
 const readme='Archive\n<!-- pages:start -->\n<!-- pages:end -->\nEnd'
 const cff='authors:\n  - name: "Editor"\n'
 const run=(settings,input)=>editionLinks(settings,input['README.md'],input['CITATION.cff'])
 const start={'README.md':readme,'CITATION.cff':cff}
 for(const repo of ['sample','example.github.io']){
  const prefix='https://example.github.io/'+(repo==='sample'?'sample/':'')
  const settings={...configured,repository:repo}
  const output=run(settings,start)
  assert.equal(output['CITATION.cff'],cff+'url: "'+prefix+'"\n')
  for(const l of languages)assert(output['README.md'].includes('('+prefix+l+'/biography/)'))
  assert.deepEqual(run(settings,output),output)
  assert.deepEqual(run(empty,output),start)
 }
 assert.throws(()=>editionLinks(configured,'missing',cff))
 assert.throws(()=>editionLinks(configured,readme+readme,cff))
})

test('all locales link directly to Telegram and keep the mailbox out of static links and indexes',()=>{
 const dir=root+'/privacy'
 build(db,dir,{...preview,settings:configured})
 const fallback=read(dir+'/email.html')
 assert(fallback.includes('content="noindex,nofollow"')&&fallback.includes('<code>de nis</code><code>example . org</code>'))
 for(const l of languages){
  assert(fallback.includes('id="'+l+'" lang="'+l+'"'))
  const page=read(dir+'/'+l+'/contact/index.html')
  assert(page.includes('id="reveal-email" href="../../email.html#'+l+'"'))
  for(const text of [page,read(dir+'/'+l+'/biography/index.html')]){
   assert(text.includes('href="https://t.me/example_contact" target="_blank" rel="noopener noreferrer"'))
  }
 }
 for(const name of fs.readdirSync(dir,{recursive:true})){
  if(!/\.(?:html|txt|md|js|json|xml)$/.test(name))continue
  assert(!read(dir+'/'+name).toLowerCase().includes('denis@example.org'),name)
 }
})
