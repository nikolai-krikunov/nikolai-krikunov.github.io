import test from 'node:test'
import assert from 'node:assert/strict'
import {languages,load,all,read} from '../tools/model.mjs'
import {assertApproved,checkEdition} from '../site/impact-approval.mjs'
import {createImpact,impactPage} from '../site/impact.mjs'
import {pdfs} from '../site/impact-data.mjs'
import {releaseNotes} from '../tools/history.mjs'

const db=load()
test('review binds the five texts, their evidence and the edition to an independent fingerprint',()=>{
 assertApproved(db)
 const changed=structuredClone(db)
 changed['ja:note-0012'].status='draft'
 assert.throws(()=>assertApproved(changed))
 const altered=structuredClone(db)
 altered['obs-0105'].statement+='!'
 assert.throws(()=>assertApproved(altered))
})
test('each edition links to its evidence, with one PDF per topic in the selected language',()=>{
 const links=new Set()
 for(const lang of languages){
  const site=createImpact(db,String,lang)
  const ctx=site.make(p=>'/'+lang+'/'+p+'/')
  const released=Object.values(db).filter(x=>x.type==='rel'&&x.published!==null)
  assert.deepEqual(site.paths.filter(p=>p.startsWith('history/')).sort(),released.map(x=>'history/'+x.id).sort())
  assert.equal(site.paths.length,7+released.length)
  const page=impactPage(ctx,'briefs').main
  const urls=[...page.matchAll(/class="brief" rel="noreferrer" href="([^"]+)"/g)].map(m=>m[1])
  assert.equal(urls.length,16)
  assert.deepEqual(new Set(urls),pdfs[lang])
  for(const url of urls)links.add(url)
  const notes=releaseNotes(db,lang,'rel-0002')
  const article=impactPage(ctx,'history/rel-0002').main
  for(const c of ctx.history.find(r=>r.id==='rel-0002').changes){
   const {page,anchor,url}=c.study
   assert(notes.includes(url))
   assert(article.includes(new URL(url).pathname+'#'+anchor))
   assert(impactPage(ctx,page).main.includes('id="'+anchor+'"'))
  }
 }
 assert.equal(links.size,80)
})

test('local editorial approval is distinct from a publication and cannot cover a different record',()=>{
 const editions=all(db,'rel'),current=editions.at(-1)
 const decision=JSON.parse(read('site/impact-approved.json'))
 const version=current.version
 checkEdition(decision,editions,version)
 for(const patch of [{version:'99.0.0'},{date:null},{date:'2026-02-30'},{status:'review'},{stage:'pending'}]){
  assert.throws(()=>checkEdition({...decision,...patch},editions,version))
 }
 if(current.published===null){
  assert.equal(decision.stage,'candidate')
  assert.equal(decision.release,current.id)
  for(const patch of [{stage:undefined,release:undefined},{release:'rel-0001'},{date:'2000-01-01'}]){
   assert.throws(()=>checkEdition({...decision,...patch},editions,version))
  }
  for(const field of ['published','tag','commit','deployment']){
   const modified=structuredClone(editions)
   modified.at(-1)[field]='unexpected'
   assert.throws(()=>checkEdition(decision,modified,version))
  }
  for(const lang of languages){
   assert.throws(()=>releaseNotes(db,lang,current.id))
   assert(!JSON.stringify(createImpact(db,String,lang).extra).includes(current.id))
  }
 }
 const unreviewed=structuredClone(db)
 unreviewed['de:b-0105'].status='review'
 assert.throws(()=>assertApproved(unreviewed))
})

test('all three research notes connect to their sources and keep bibliographic reservations visible',()=>{
 const unavailable=db['s-0099'].evidence.find(e=>e.id==='e-01').url
 const copy=db['s-0099'].evidence.find(e=>e.id==='e-02').url
 for(const lang of languages){
  const ctx=createImpact(db,String,lang).make(p=>'/'+lang+'/'+p+'/')
  const page=impactPage(ctx,'briefs').main,lit=impactPage(ctx,'literature').main
  const part=slug=>page.split('id="'+slug+'"')[1].split('</section>')[0]
  assert(part('articles-and-attribution').includes(copy))
  assert(part('articles-and-attribution').includes('#lit-0015'))
  assert(part('articles-and-attribution').includes('#lit-0027'))
  assert(lit.includes(copy)&&!page.includes(unavailable)&&!lit.includes(unavailable))
  assert(part('standards-and-sensor-placement').includes('gost/#norm-references'))
  assert(part('standards-and-sensor-placement').includes('#lit-0019'))
  for(const s of ['#lit-0016','#lit-0018','#page=3','#page=5','#page=7'])assert(part('patent-searches').includes(s))
 }
})
