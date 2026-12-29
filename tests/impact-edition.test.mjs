import test from 'node:test'
import assert from 'node:assert/strict'
import {languages,load} from '../tools/model.mjs'
import {assertApproved} from '../site/impact-approval.mjs'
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
  assert.equal(site.paths.length,9)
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
