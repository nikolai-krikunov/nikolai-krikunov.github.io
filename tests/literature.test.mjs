import test from 'node:test'
import assert from 'node:assert/strict'
import {load,all} from '../tools/model.mjs'
import {graph,walk} from '../tools/graph.mjs'
import {validateResearch,siteSources} from '../tools/evidence.mjs'
import {literaturePreview} from '../site/literature.mjs'
import {build} from '../site/render.mjs'

const db=load()
function reject(change){
 const d=structuredClone(db)
 change(d)
 assert.throws(()=>validateResearch(d))
}
test('Literature has traceable evidence but no incident, casualties or duplicates',()=>{
 validateResearch(db)
 reject(d=>{d['lit-0003'].support=[]})
 reject(d=>{d['lit-0005'].quantity=1})
 reject(d=>{d['obs-0001'].subject='lit-0012'})
 reject(d=>{d['lit-0015'].grade='documented'})
 reject(d=>{d['lit-0018'].group='ru2480745';d['lit-0018'].works=['w-0001'];d['lit-0018'].support=['s-0091#e-01']})
})
test('A foreign parallel or a bare reference cannot establish adoption of a method',()=>{
 for(const role of ['method','search'])reject(d=>{d['lit-0026'].role=role})
 reject(d=>{d['lit-0012'].support=['s-0010#e-03']})
 reject(d=>{d['lit-0014'].works=['w-0005']})
 reject(d=>{d['lit-0016'].works=['w-0002']})
 reject(d=>{d['lit-0016'].role='parallel'})
})
test('The local preview tracks both its approved section and each research locator',()=>{
 const g=graph(db)
 for(const ref of ['ru:b-0008','s-0091#e-01','s-0010#e-04','s-0106#e-01','ru:note-0011']){
  assert(walk(g,[ref]).includes('preview:literature'),ref)
 }
 const v=literaturePreview(db,s=>s)
 assert.match(v.summary,/#lit-0019/)
 assert.equal(v.timeline.match(/<li id=/g).length,all(db,'lit').length)
 assert(!siteSources(db).some(s=>s.scope==='research'))
 for(const opts of [{indexable:true},{localBio:'private'},{base:'/other/'}]){
  assert.throws(()=>build(db,'.generated/literature-preview',{origin:'https://preview.invalid',base:'/',literature:true,...opts}),/Черновик/)
 }
})
