import test from 'node:test'
import assert from 'node:assert/strict'
import {load} from '../tools/model.mjs'
import {briefLinks,briefURL,context} from '../site/impact-data.mjs'
import {caseList} from '../site/case-list.mjs'
import {geography,place} from '../site/geography.mjs'
import {outcomes} from '../site/outcomes.mjs'

const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const href=page=>'/ru/'+page+'/'
const db=load(),ctx=context(db,esc,[])(href)
const {rows,d}=ctx
const row=id=>rows.find(r=>r.id===id)
const pages={
 practice:caseList(ctx,'practice'),incidents:caseList(ctx,'incidents'),
 geography:geography(ctx),statistics:outcomes(ctx)
}
const ids=html=>[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
const facets=html=>JSON.parse(html.match(/data-case="([^"]+)"/)[1]
 .replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&'))
const data=id=>facets(ctx.attrs(row(id)))
const metrics=Object.fromEntries(d.metrics.filter(m=>m.relation==='all').map(m=>[m.metric,m.value]))

test('practice and incident pages partition the observations, with navigable sources',()=>{
 const allRows=rows.flatMap(r=>r.observations.map(o=>o.id)).sort()
 assert.deepEqual(allRows,d.rows.map(o=>o.id).sort())
 assert.equal(rows.length,39)
 assert.equal(rows.filter(r=>r.event).length,26)
 for(const r of rows){
  const page=pages[r.event?'incidents':'practice']
  const article=page.split('<article ').find(x=>x.includes('id="'+r.id+'"'))?.split('</article>')[0]
  assert.ok(article,r.id)
  assert.ok(article.includes(href('geography')+'#'+r.id),r.id)
  if(r.event)assert.ok(article.includes(href('statistics')+'#'+r.id),r.id)
  for(const o of r.observations){
   assert.ok(ids(article).includes(o.id),o.id)
   for(const ref of [...o.support,...o.against]){
    const source=d.sources[ref]
    assert.ok(article.includes(esc(source.url)),ref)
    assert.ok(article.includes(esc(source.locator)),ref)
   }
  }
 }
 assert.throws(()=>caseList(ctx,'invalid'))
})

test('all four pages have the same independent filters and stable links without client rendering',()=>{
 for(const [page,html] of Object.entries(pages)){
  const expected=rows.filter(r=>page==='geography'||Boolean(r.event)===(page!=='practice'))
  assert.equal(ids(html).length,new Set(ids(html)).size,page)
  assert.deepEqual([...html.matchAll(/<select [^>]*name="([^"]+)"/g)].map(m=>m[1]).sort(),
    ['country','industry','relation','stage','year'],page)
  const tags=html.match(/<(?:tr|article) [^>]*data-case="[^"]+"[^>]*>/g)
  assert.equal(tags.length,expected.length,page)
  for(const r of expected){
   const tag=tags.find(tag=>ids(tag).includes(r.id))
   assert.ok(tag,page+' '+r.id)
   assert.deepEqual(facets(tag),data(r.id))
  }
  for(const [,target,id] of html.matchAll(/href="\/ru\/(incidents|practice|geography|statistics)\/#([^"]+)"/g)){
   assert.ok(ids(pages[target]).includes(id),page+' → '+target+'#'+id)
  }
  assert.ok(!/undefined|\[object Object\]/.test(html),page)
 }
})

test('stage and connection are paired per observation, never joined across documents',()=>{
 const site=row('fac-0009')
 assert.deepEqual(data(site.id).pairs.sort(),['rule|design','standard|design'])
 // The real site has two norms, both for design. Vary one stage in a copy to expose a cross product.
 const observations=site.observations.map(o=>o.relation==='standard'?{...o,stage:'review'}:o)
 const varied={...site,stage:['design','review'],observations}
 assert.deepEqual(facets(ctx.attrs(varied)).pairs.sort(),['rule|design','standard|review'])
 assert.deepEqual(data('fac-0037').pairs.sort(),['standard|mention','unknown|finding'])
 for(const r of rows){
  const keys=new Set(r.observations.map(o=>o.relation+'|'+(d.peopleActions.includes(o.stage)?'':o.stage)))
  assert.deepEqual(new Set(data(r.id).pairs),keys,r.id)
 }
})

test('accident year is distinct from publication year and a missing date stays unknown',()=>{
 assert.equal(data('fac-0006').year,'2021')
 assert.equal(data('inc-0006').year,'1989')
 assert.equal(row('inc-0017').date,'2017-07')
 assert.ok(row('inc-0025').observations.some(o=>o.support.some(s=>d.sources[s].published?.startsWith('2026'))))
 assert.equal(data('inc-0025').year,'2024')
 const undated=row('inc-0020')
 assert.equal(db[undated.id].occurred,null)
 assert.equal(undated.date,'')
 assert.equal(data(undated.id).year,'unknown')
 for(const p of ['incidents','geography','statistics']){
  const year=pages[p].match(/<select [^>]*name="year"[^>]*>([\s\S]*?)<\/select>/)[1]
  assert.match(year,/<option value="unknown">/)
  const card=pages[p].split(' id="'+undated.id+'"')[1].split(/<\/(?:article|tr)>/)[0]
  assert.doesNotMatch(card,/<time\b/)
 }
})

test('geography counts each site once but lists each dated incident separately',()=>{
 const html=pages.geography
 const distinct=new Set(rows.map(r=>r.facility))
 assert.equal(distinct.size,metrics.facilities)
 assert.equal(new Set(rows.filter(r=>r.event).map(r=>r.facility)).size,metrics.eventSites)
 const bars=[...html.matchAll(/<meter [^>]*value="(\d+)"/g)].map(m=>Number(m[1]))
 assert.equal(bars.reduce((a,b)=>a+b,0),distinct.size)
 assert.equal(bars.length,new Set(rows.map(r=>r.country)).size)
 assert.equal(place(db,'fac-0017').country,'СССР')
 assert.equal(row('inc-0001').facility,row('inc-0007').facility)
 for(const r of rows)assert.ok(html.includes(href(r.event?'incidents':'practice')+'#'+r.id))
})

test('accessible tables carry initial row headers and mobile labels for every cell',()=>{
 for(const [html,count] of [[pages.statistics,metrics.events],[pages.geography,rows.length]]){
  assert.match(html,/<caption\b/)
  assert.equal((html.match(/<th scope="row"/g)||[]).length,count)
  const columns=html.match(/<th scope="col"/g).length
  assert.equal((html.match(/<td data-label=/g)||[]).length,(columns-1)*count)
 }
})

test('statistics use the shared calculation and retain zero, unknown and approximate outcomes',()=>{
 const html=pages.statistics
 const totals=[...html.matchAll(/<dd>(\d+)</g)].map(m=>Number(m[1]))
 assert.deepEqual(totals,['events','signals','atExit','death','rescue','preventable'].map(k=>metrics[k]))
 const anchors=new Set(ids(html))
 for(const c of d.coverage)for(const id of c.observations)assert.ok(anchors.has(id),id)
 for(const e of d.events)for(const id of e.signals)assert.ok(anchors.has(id),id)
 const measure=id=>html.match(new RegExp('href="'+href('incidents')+'#'+id+'">([^<]+)</a>','g'))
 assert.ok(measure('obs-0155').some(x=>/\b0<\/a>/.test(x)))
 assert.ok(measure('obs-0032').some(x=>/≈420/.test(x)))
 assert.ok(measure('obs-0150').some(x=>/—<\/a>/.test(x)))
 const example=html.split('id="columbus"')[1].split('</section>')[0]
 for(const ref of ['s-0062#e-02','s-0062#e-04','s-0062#e-05','s-0062#e-08']){
  assert.ok(example.includes(esc(d.sources[ref].url)),ref)
 }
})

test('a proof keeps distinct source pages but shares a single verified PDF per topic',()=>{
 assert.equal(briefLinks.size,16)
 const refs=['s-0062#e-05','s-0062#e-08']
 const note=ctx.notes.find(n=>refs.every(k=>n.refs.includes(k)))
 const html=ctx.proof([...refs,...refs])
 assert.equal((html.match(/<li>/g)||[]).length,refs.length)
 assert.equal(html.split(briefURL(note)).length-1,1)
 for(const page of Object.values(pages)){
  const urls=[...page.matchAll(/href="(https:\/\/drive\.google\.com\/[^"]+)"/g)].map(m=>m[1])
  assert.ok(urls.length)
  assert.ok(urls.every(u=>briefLinks.has(u)))
 }
 assert.throws(()=>ctx.proof(['s-0062#missing']))
})
