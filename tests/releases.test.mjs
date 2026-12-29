import test from 'node:test'
import assert from 'node:assert/strict'
import {languages, load, read} from '../tools/model.mjs'
import {checkVersions, releaseDeps, validateReleases} from '../tools/releases.mjs'

const db=load()
const copy=()=>structuredClone(db)
const change=d=>d['rel-0001'].changes[0]
const fails=callback=>{
 const d=copy()
 callback(change(d),d['rel-0001'],d)
 assert.throws(()=>validateReleases(d))
}
test('a release points to localised targets and exact evidence, never just an edition',()=>{
 validateReleases(db)
 const deps=releaseDeps(db['rel-0001'])
 assert(deps.includes('s-0005#e-04'))
 for(const lang of languages)assert(deps.includes(lang+':b-0103'))
 assert.equal(deps.length,new Set(deps).size)
 for(const ref of ['s-0005','s-0005#e-99','s-0005#e-04#e-01','r-1000#e-01','s-0009#e-01'])
  fails(c=>{c.sources=[ref]})
 fails(c=>{c.sources.push('s-0002#e-05')})
 fails(c=>{c.targets.push('b-0103')})
 fails(c=>{c.section='b-0001'})
 fails(c=>{c.targets.push('org-0001')})
 fails((c,r,d)=>{d['s-0005'].scope='research'})
 fails((c,r,d)=>{d['s-0005'].rights='denied'})
 fails((c,r,d)=>{c.targets.push('a-0005');d['a-0005'].rights='withdrawn'})
 const d=copy()
 d['ja:b-0103'].status='withdrawn'
 assert.throws(()=>validateReleases(d))
 validateReleases(d,{preview:true})
})
test('publication, source commit, order, deployment, tag and dates are independently checked',()=>{
 fails((c,r)=>{r.published='2026-02-30'})
 fails(c=>{c.date='2026-13-12'})
 fails(c=>{c.date='2026-12-30'})
 fails((c,r)=>{r.tag='v0.2.0'})
 fails((c,r)=>{r.commit='2ec4920'})
 fails((c,r)=>{r.deployment=null})
 fails((c,r)=>{r.published=null})
 fails((c,r)=>{r.changes.push(structuredClone(c))})
 fails((c,r,d)=>{d['rel-0003']={...r,id:'rel-0003',key:'rel-0003',file:'releases/rel-0003.md'}})
 fails((c,r)=>{r.body='comment'})
})
test('only the tagged 0.5.0 release can omit both deployment anchors',()=>{
 const edition=db['rel-0002']
 assert.equal(edition.tag,'v0.5.0')
 assert.equal(edition.published,'2026-12-30')
 assert.equal(edition.commit,null)
 assert.equal(edition.deployment,null)
 validateReleases(db)
 for(const edit of [
  {tag:null},{tag:'v0.5.1'},{published:null},{published:'2026-12-31'},
  {commit:'a'.repeat(40)},{deployment:1},
  {commit:'0'.repeat(40),deployment:1},
  {commit:db['rel-0001'].commit,deployment:1},
  {commit:'a'.repeat(40),deployment:db['rel-0001'].deployment}
 ])fails((c,r,d)=>Object.assign(d['rel-0002'],edit))
 fails((c,r)=>Object.assign(r,{commit:null,deployment:null,tag:'v'+r.version}))
 fails((c,r,d)=>{
  const next=d['rel-0002']
  delete d['rel-0002']
  d['rel-0003']={...next,id:'rel-0003',key:'rel-0003',file:'releases/rel-0003.md'}
 })
})
test('package, root and top-level lock metadata and citation must agree',()=>{
 const current=JSON.parse(read('package.json')).version
 const manifest={version:current},lock={...manifest,packages:{'':manifest}},cff=read('CITATION.cff')
 checkVersions(current,manifest,lock,cff)
 const wrong={version:'999.9.9'}
 for(const [p,l,c] of [[wrong,lock,cff],[manifest,{...lock,...wrong},cff],[manifest,{...lock,packages:{'':wrong}},cff],[manifest,lock,'version: 999.9.9'],[manifest,lock,cff+cff]])
  assert.throws(()=>checkVersions(current,p,l,c))
})
test('change log rejects missing translations, conflicting figures, private or unrecognised fields',()=>{
 fails(c=>{delete c.summary.de})
 fails(c=>{c.summary.es=' '})
 fails(c=>{c.summary.ja=c.summary.ru})
 fails(c=>{c.summary.es=c.summary.en})
 fails(c=>{c.summary.en=c.summary.en.replace('54','45')})
 fails(c=>{c.letter='test'})
 fails(c=>{c.summary.ja+=' mail@example.org'})
 fails(c=>{c.summary.ru+=' @handle'})
 fails(c=>{c.summary.ru+=' https://example.org/'})
 fails(c=>{c.summary.en+=' (at) example.org'})
 fails(c=>{c.summary.en+=' <script>'})
})
test('anonymous contributions, names with consent and tools have separate roles',()=>{
 const d=copy(),c=change(d)
 c.proposal='pull'
 c.pr=1
 assert.throws(()=>validateReleases(d))
 Object.assign(c.credits[0],{credit:'named',name:'Example',consent:true})
 validateReleases(d)
 Object.assign(c.credits[0],{credit:'anonymous',name:null,consent:false})
 assert.throws(()=>validateReleases(d))
 c.proposal='contribution'
 c.pr=null
 Object.assign(c.credits[1],{credit:'named',name:'A. Example',consent:true})
 validateReleases(d)
 c.credits[1].consent=false
 assert.throws(()=>validateReleases(d))
 fails(c=>{c.credits[0].name='Anonymous'})
 fails(c=>{c.credits[1].role='reviewer'})
 fails(c=>{Object.assign(c.credits[0],{credit:'named',name:'example@example.org',consent:true})})
 fails(c=>{Object.assign(c.credits[2],{credit:'tool',name:'Someone'})})
 fails(c=>{c.proposal='pull'})
 fails(c=>{c.pr=17})
})
