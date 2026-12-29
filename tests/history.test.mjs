import {test} from 'node:test'
import assert from 'node:assert/strict'
import {all,languages,load,read} from '../tools/model.mjs'
import {graph,diff} from '../tools/graph.mjs'
import {history,historyFiles,historyDocs,recentChanges,releaseNotes} from '../tools/history.mjs'

const db=load()
const path=lang=>'docs/history/'+lang+'.md'
const first=d=>d['rel-0001'].changes.find(c=>c.id==='c-0001')
test('The five histories link to the appropriate language, passage, supporting fact and source',()=>{
 const docs=historyFiles(db)
 assert.equal(Object.keys(docs).length,languages.length+1)
 for(const lang of languages){
  const r=history(db,lang).find(x=>x.id==='rel-0001')
  const row=r.changes.find(c=>c.id==='c-0001')
  assert.equal(row.summary,first(db).summary[lang])
  assert.equal(row.date,'2026-12-28')
  assert.equal(r.published,'2026-12-29')
  assert.equal(r.tagURL,null)
  assert(row.sectionURL.endsWith('/'+lang+'/works/'+db['w-0003'].slug+'/#b-0103'))
  assert(row.sources.some(s=>s.sectionURL.endsWith('/'+lang+'/sources/s-0005/#e-04')&&s.url.endsWith('#page=56')))
  assert(row.facts.some(f=>f.id==='f-0018'))
  assert(docs[path(lang)].includes('../../content/'+lang+'/works/b-0103.md'))
  const notes=releaseNotes(db,lang,r.id)
  assert(notes.includes('/blob/'+db[r.id].commit+'/facts/btp1971/f-0018.md'))
  assert(!notes.includes('](../'))
 }
 assert.throws(()=>history(db,'xx'))
 assert.throws(()=>recentChanges(db,'ru',-1))
})
test('release notes use the published tag when both deployment anchors are absent',()=>{
 for(const lang of languages){
  const edition=history(db,lang).find(r=>r.id==='rel-0002')
  assert(edition.tagURL.endsWith('/releases/tag/v0.5.0'))
  assert.equal(edition.commitURL,null)
  assert.equal(edition.deploymentURL,null)
  const notes=releaseNotes(db,lang,edition.id)
  assert(notes.includes('/blob/v0.5.0/content/'+lang+'/bio/b-0007.md'))
  assert(notes.includes('/blob/v0.5.0/facts/vsn/f-0035.md'))
  assert(!notes.includes('/commit/')&&!notes.includes('/actions/runs/')&&!notes.includes('](../'))
 }
})
test('One editorial correction refreshes the changelog, full history, latest changes and release notes',()=>{
 const next=structuredClone(db)
 const change=first(next)
 const text=' При сверке учтено примечание к таблице.'
 change.summary.ru+=text
 const files=historyFiles(next)
 const {affected}=diff(graph(db),graph(next))
 for(const key of ['rel-0001','CHANGELOG.md',path('ru')])assert(affected.includes(key),key)
 assert(files['CHANGELOG.md'].includes(text))
 assert(files[path('ru')].includes(text))
 assert(recentChanges(next,'ru',100).find(c=>c.id===change.id).summary.endsWith(text))
 assert(releaseNotes(next,'ru','rel-0001').includes(text))
 assert.equal(files[path('ja')],historyFiles(db)[path('ja')])
 historyDocs(db)
 assert.throws(()=>historyDocs(next),/Обновите .*npm run index/)
})
test('Anonymous corrections stay private while public PRs can credit a consenting contributor',()=>{
 const next=structuredClone(db)
 const change=first(next)
 change.proposal='contribution'
 const proposer=change.credits.find(c=>c.role==='proposer')
 proposer.credit='anonymous'
 const row=history(next,'en').find(r=>r.id==='rel-0001').changes.find(c=>c.id===change.id)
 assert.equal(row.credits.find(c=>c.role==='proposer').name,null)
 assert.equal(row.prURL,null)
 assert(historyFiles(next)[path('en')].includes('Suggested by — anonymous'))
 change.proposal='pull'
 change.pr=123
 assert.throws(()=>historyFiles(next))
 Object.assign(proposer,{credit:'named',name:'Test',consent:true})
 const en=historyFiles(next)[path('en')]
 assert(en.includes('/pull/123)'))
 assert(en.includes('Suggested by — Test'))
})
test('No role, proof, translation or publication-rights fallback when rendering public history',()=>{
 for(const edit of [
  (d,c)=>{delete c.summary.de},
  (d,c)=>{c.credits[0].name='Reader';c.credits[0].credit='named'},
  (d,c)=>{c.sources=['s-0005#e-99']},
  d=>{d['s-0005'].rights='denied'},
  d=>{d['ru:b-0103'].status='withdrawn'}
 ]){
  const next=structuredClone(db)
  edit(next,first(next))
  assert.throws(()=>historyFiles(next))
 }
})
test('Unpublished material is absent from both reader views and release notes',()=>{
 const next=structuredClone(db)
 for(const r of all(next,'rel'))if(r.id!=='rel-0001')delete next[r.id]
 const draft=structuredClone(next['rel-0001'])
 draft.version=JSON.parse(read('package.json')).version
 Object.assign(draft,{key:'rel-9999',id:'rel-9999',file:'releases/rel-9999.md',published:null,commit:null,deployment:null,tag:null})
 next['rel-0001'].version='0.0.9'
 draft.changes=[structuredClone(first(next))]
 draft.changes[0].id='c-9999'
 draft.changes[0].summary.ru+=' Только для будущей редакции.'
 next[draft.id]=draft
 for(const page of Object.values(historyFiles(next)))assert(!page.includes('c-9999')&&!page.includes('rel-9999'))
 assert(!recentChanges(next,'ru',100).some(c=>c.id==='c-9999'))
 assert.throws(()=>releaseNotes(next,'ru',draft.id))
})
