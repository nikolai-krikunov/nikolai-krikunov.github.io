import test from 'node:test'
import assert from 'node:assert/strict'
import {load,languages} from '../tools/model.mjs'
import {recentChanges} from '../tools/history.mjs'
import {bioImpact,createImpact,impactPage,recent} from '../site/impact.mjs'
import {sitemap} from '../site/indexing.mjs'
import {build} from '../site/render.mjs'

const db=load()
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const preview=createImpact(db,esc)
const ctx=preview.make(page=>'/ru/'+page+'/')
const section=(id,title,body)=>body

test('preview guards reject publication and incompatible modes before reading a database',()=>{
 // null deliberately prevents any real rendering, even if a guard regresses.
 const local={impact:true,origin:'https://preview.invalid',base:'/'}
 const dir='.generated/impact-preview'
 for(const [output,patch] of [['dist',{}],[dir,{indexable:true}],[dir,{origin:'https://example.org'}],
  [dir,{base:'/other/'}],[dir,{literature:true}],[dir,{localBio:true}],[dir,{research:ctx}]]){
  assert.throws(()=>build(null,output,{...local,...patch}),{code:'ERR_ASSERTION'})
 }
})

test('Russian research routes have no phantom language versions and fail the public sitemap check',()=>{
 const files=['index.html',...languages.map(l=>l+'/biography/index.html'),...preview.paths.map(p=>'ru/'+p+'/index.html')]
 const args=[files,'https://preview.invalid','/',languages]
 assert.throws(()=>sitemap(...args),{code:'ERR_ASSERTION'})
 const xml=sitemap(...args,true)
 for(const p of preview.paths){
  assert.ok(xml.includes('/ru/'+p+'/</loc>'))
  for(const l of languages.filter(l=>l!=='ru'))assert.ok(!xml.includes('/'+l+'/'+p+'/'))
 }
})

test('the biography keeps its short reading text intact and puts the supporting material alongside',()=>{
 const body=bioImpact(ctx,section)
 const note=db['ru:note-0012'].body.replace(/\[@[\w-]+\]/g,'')
 assert.ok(body.includes('<p class="impact-narrative">'+esc(note)+'</p>'))
 assert.equal(preview.extra.find(x=>x.route==='biography#practice').words,note)
 for(const id of ['fac-0006','fac-0008'])assert.ok(body.includes('/ru/practice/#'+id))
 for(const id of ['obs-0006','obs-0007','obs-0012']){
  for(const ref of db[id].support)assert.ok(body.includes(esc(ctx.d.sources[ref].url)),ref)
 }
})

test('each recent summary leads to the full change, original section and evidence',()=>{
 const latest=recent(ctx,section)
 for(const change of recentChanges(db,'ru')){
  const route='history/'+change.release
  assert.ok(latest.includes(esc(change.summary)),change.id)
  assert.ok(latest.includes('/ru/'+route+'/#'+change.id))
  const detail=impactPage(ctx,route).main
  const url=new URL(change.sectionURL)
  assert.ok(detail.includes('id="'+change.id+'"'))
  assert.ok(detail.includes(url.pathname+url.hash))
  for(const s of change.sources)assert.ok(detail.includes(esc(s.url)),s.id)
 }
})

test('the detector tube correction includes the corrected reading, not just the original error',()=>{
 const edition=ctx.history.find(r=>r.id==='rel-0001')
 const change=edition.changes.find(c=>c.id==='c-0001')
 const html=recent({...ctx,history:[{...edition,changes:[change]}]},section)
 assert.ok(html.includes(esc(change.summary)))
 assert.match(html,/три вида индикаторных трубок/i)
})

test('the combined index counts the laboratory once and links both standards to their evidence',()=>{
 const body=impactPage(ctx,'practice').main.split('id="norms"')[1].split('</details>')[0]
 assert.match(body,/ГОСТ · 15<\/summary>/)
 assert.match(body,/ВСН 64-86 · 11<\/h3>/)
 assert.match(body,/ГОСТ 12\.1\.007-76 · 5<\/h3>/)
 const items=[...body.matchAll(/<li><a href="([^"]+)"/g)].map(m=>m[1])
 assert.equal(items.length,16)
 assert.equal(new Set(items).size,15)
 assert.equal(items.filter(x=>x.endsWith('#fac-0009')).length,2)
})
