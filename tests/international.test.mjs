import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {load,languages,read,all,publicMedia} from '../tools/model.mjs'
import {build,verify} from '../site/render.mjs'
import {portrait} from '../i18n/portrait.mjs'
import {graph,walk} from '../tools/graph.mjs'
import {pagesLocation,pageVariants} from '../site/indexing.mjs'

const db=load()
const settings={githubOwner:'example',repository:'test-archive',issues:false,email:'',telegram:''}
const cfg={settings,...pagesLocation(settings),indexable:true}
fs.mkdirSync('.generated',{recursive:true})
const root=fs.mkdtempSync('.generated/intl-check-')
test.after(()=>fs.rmSync(root,{recursive:true}))
function releaseFixture(){
 // Test eligibility only in memory. Never alter the source records.
 const d=structuredClone(db)
 for(const b of all(d,'b'))b.status='approved'
 for(const a of publicMedia(d,true))a.rights='approved'
 return d
}
test('page alternates stay on the same topic, even if a language is excluded',()=>{
 assert.deepEqual(pageVariants('contact',['ru','de']),[['ru','ru/contact/'],['de','de/contact/'],['x-default','ru/contact/']])
 assert.deepEqual(pageVariants('404',languages),[])
 assert.equal(pageVariants('biography',languages).at(-1)[1],'')
 assert.equal(pagesLocation({...settings,repository:'example.github.io'}).base,'/')
})
test('one unapproved translation blocks release even when all media are approved',()=>{
 const d=releaseFixture(),dir=root+'/blocked-text'
 for(const status of ['review','draft']){
  d['de:b-0003'].status=status
  assert.throws(()=>build(d,dir,cfg),/одобрены/)
  assert(!fs.existsSync(dir))
 }
})
test('one preview-only document blocks release after all texts are approved',()=>{
 const d=releaseFixture(),dir=root+'/blocked-media'
 d['a-0005'].rights='preview'
 assert.throws(()=>build(d,dir,cfg),/права материалов/)
 assert(!fs.existsSync(dir))
})
test('approved fixtures still require a configured owner, correct origin and no local supplement',()=>{
 const d=releaseFixture(),dir=root+'/blocked-location'
 const empty={...settings,githubOwner:'',repository:''}
 assert.throws(()=>build(d,dir,{...cfg,settings:empty,...pagesLocation(empty)}),/адрес Pages/)
 assert.throws(()=>build(d,dir,{...cfg,origin:'https://preview.invalid'}),/адрес Pages/)
 assert.throws(()=>build(d,dir,{...cfg,localBio:'local-only'}),/локальный предпросмотр|семейной вставки/)
 assert(!fs.existsSync(dir))
})
test('synthetic offline release has complete reciprocal language links and a clean sitemap',()=>{
 const d=releaseFixture()
 const dir=root+'/simulated'
 const n=build(d,dir,cfg)
 const sitemap=read(dir+'/sitemap.xml')
 assert.equal(sitemap.match(/<loc>/g).length,n-1)
 assert(!sitemap.includes('404.html')&&!sitemap.includes('preview.invalid'))
 assert(!fs.existsSync(dir+'/robots.txt'))
 const host=cfg.origin+cfg.base
 const pages=fs.readdirSync(dir,{recursive:true}).filter(f=>f.endsWith('index.html'))
 for(const file of pages){
  const html=read(dir+'/'+file)
  const canonical=host+file.slice(0,-10)
  assert(html.includes('rel="canonical" href="'+canonical+'"'))
  assert(html.includes('content="index,follow"')&&!html.includes('id="family"'))
  assert(!html.includes('preview.invalid'))
  const xml=sitemap.split('<loc>'+canonical+'</loc>')[1]?.split('</url>')[0]
  assert(xml,canonical)
  const alt=[...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)]
  assert.equal(alt.length,languages.length+1)
  const route=file==='index.html'?'biography/':file.slice(3,-10)
  for(const [,l,url] of alt){
   const expected=l!=='x-default'?l+'/'+route:route==='biography/'?'':'en/'+route
   assert.equal(url,host+expected)
   assert(xml.includes('hreflang="'+l+'" href="'+url+'"'))
   assert(pages.includes(expected+'index.html'))
  }
 }
 assert(read(dir+'/404.html').includes('content="noindex,nofollow"'))
 const german=p=>read(dir+'/de/'+p+'/index.html')
 assert(german('biography').includes('Nikolai Krikunow')&&german('biography').includes('Nikolai Krikunov'))
 assert(german('contribute').includes('auf Deutsch'))
 assert(german('contact').includes('Kontakt zur Familie'))
 assert(german('sources/s-0001').includes('<title>Registereintrag'))
 assert(german('people/p-0003').includes('<h1>Michail Bukowski</h1>'))
 assert(german('people/p-0003').includes('Михаил Иванович Буковский'))
 assert(german('people/p-0003').includes('href="/test-archive/de/contribute/"'))
})

test('the agreed family note is confined to biographies and excluded from search and snippets',()=>{
 const dir=root+'/notes'
 build(db,dir)
 const endings={ru:'Пётр и Сергей (усыновлённые)',en:'Pyotr and Sergei (both adopted)',de:'Pjotr und Sergei (beide adoptiert)',es:'Piotr y Serguéi (ambos adoptados)',ja:'（ともに養子）'}
 for(const l of languages){
  const html=read(dir+'/'+l+'/biography/index.html')
  const note=html.match(/<section id="family-note">.*?<div data-nosnippet><p>(.*?)<\/p><\/div>/s)?.[1]
  assert(note?.includes(endings[l]),l)
  assert(!/[0-9@]|https?:/.test(note))
  assert.equal(html.split(endings[l]).length,2)
  assert(!html.split('<main')[0].includes(endings[l]))
  assert(!html.includes('id="family"'))
  assert(read(dir+'/'+l+'/about/index.html').includes('href="../../LICENSE.txt"'))
  const research=read(dir+'/'+l+'/research/index.html')
  assert(research.includes('kinolitopysy-3/')&&research.includes('1966-1975.pdf#page=168'))
  const usda=read(dir+'/'+l+'/sources/s-0011/index.html')
  assert(usda.includes('081579-08.pdf#page=21')&&usda.includes('treesearch/9822')&&usda.includes('title17-chap1-sec105.htm'))
 }
 assert(read(dir+'/LICENSE.txt').includes(read('LICENSES/MIT.md')))
})

test('the approved family crop and AI colorization credit appear only on the five biographies',()=>{
 const dir=root+'/portrait'
 build(releaseFixture(),dir,cfg)
 const pages=languages.map(l=>l+'/biography/index.html').sort()
 assert.deepEqual(walk(graph(db),['portrait']).filter(k=>k.startsWith('/')).sort(),languages.map(l=>'/'+l+'/biography/').sort())
 const target=dir+'/'+portrait.file
 assert(fs.readFileSync(target).equals(fs.readFileSync('assets/'+portrait.file)))
 const illustrated=fs.readdirSync(dir,{recursive:true}).filter(f=>f.endsWith('.html')&&read(dir+'/'+f).includes(portrait.file))
 assert.deepEqual(illustrated.sort(),pages)
 for(const lang of languages){
  const html=read(dir+'/'+lang+'/biography/index.html')
  const about=JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)[1]).about
  assert.equal(about.image.contentUrl,cfg.origin+cfg.base+portrait.file)
  assert.equal(about.image.caption,portrait.caption[lang])
  assert.equal((html.match(/<figure class="portrait">/g)||[]).length,1)
  assert(html.includes('<img src="../../'+portrait.file+'" width="560" height="700" alt="'+about.name+'">'))
  assert(html.includes('<figcaption>'+portrait.caption[lang]+'</figcaption>'))
 }
 fs.appendFileSync(target,'x')
 assert.throws(()=>verify(dir,db,cfg.base),/Изменён портрет/)
 fs.unlinkSync(target)
 assert.throws(()=>verify(dir,db,cfg.base),/Пропущен портрет/)
})

test('an organization site uses the domain root for documents, translations and the sitemap',()=>{
 const dir=root+'/organization'
 const settings={...cfg.settings,repository:'example.github.io',email:'b64:'+Buffer.from('in box@example.org').toString('base64')}
 const location=pagesLocation(settings)
 assert.equal(location.base,'/')
 const count=build(releaseFixture(),dir,{settings,...location,indexable:true})
 const origin='https://example.github.io'
 const map=read(dir+'/sitemap.xml')
 assert.equal((map.match(/<loc>/g)||[]).length,count-2)
 assert(!map.includes('404.html')&&!map.includes('email.html')&&!map.includes(origin+'/example.github.io/'))
 assert.equal(read(dir+'/robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n')
 for(const l of languages){
  const url=origin+'/'+l+'/biography/'
  assert(map.includes('<loc>'+url+'</loc>'))
  const bio=read(dir+'/'+l+'/biography/index.html')
  assert(bio.includes('rel="canonical" href="'+url+'"'))
  for(const t of languages)assert(bio.includes('hreflang="'+t+'" href="'+origin+'/'+t+'/biography/"'))
  assert(read(dir+'/404.html').includes('href="/'+l+'/biography/"'))
 }
 for(const page of ['email.html','404.html'])assert(read(dir+'/'+page).includes('content="noindex,nofollow"'))
})

test('search engine verification is confined to the published home page on the verified domain',()=>{
 const settings={...cfg.settings,githubOwner:'nikolai-krikunov',repository:'nikolai-krikunov.github.io'}
 const site={settings,...pagesLocation(settings),indexable:true}
 const dir=root+'/verification'
 const d=releaseFixture()
 for(const [name,config] of [['release',site],['preview',{...site,indexable:false}],['another-domain',cfg]]){
  const out=dir+'-'+name
  build(d,out,config)
  const hits=[]
  for(const file of fs.readdirSync(out,{recursive:true}).filter(x=>x.endsWith('.html'))){
   const html=read(out+'/'+file)
   if(!/google-site-verification|msvalidate\.01/.test(html))continue
   hits.push(file)
   const head=html.split('</head>')[0]
   assert.match(head,/<meta name="google-site-verification" content="[\w-]+" \/>/)
   assert.match(head,/<meta name="msvalidate\.01" content="[a-f0-9]{32}" \/>/i)
  }
  assert.deepEqual(hits,name==='release'?['index.html']:[])
 }
})
