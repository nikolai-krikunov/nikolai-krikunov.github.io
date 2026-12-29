import test from 'node:test'
import assert from 'node:assert/strict'
import {load,languages} from '../tools/model.mjs'
import {calculate,outputs,policy} from '../tools/statistics.mjs'
import {graph,walk} from '../tools/graph.mjs'
const db=load(),d=calculate(db),row=id=>d.rows.find(x=>x.id===id)
const metric=(key,r='all')=>d.metrics.find(m=>m.metric===key&&m.relation===r)
const value=(...args)=>metric(...args).value
const field=(id,a)=>d.coverage.find(c=>c.event===id&&c.action===a)
test('one event per incident even for several activations, sites and norms may overlap',()=>{
 for(const [k,n] of Object.entries({events:26,eventSites:24,facilities:37,applications:44,signals:14,signalRecords:21,normSites:15,normFull:12,normPairs:16,design:4,annex:1,review:6,reviewFull:4,operation:1,atExit:11,exitKnown:6}))assert.equal(value(k),n,k)
 assert.equal(value('facilities','standard')+value('facilities','rule'),16)
 assert(metric('operation').ids.every(id=>metric('review').ids.includes(id)))
})
test('losses, actual rescue and conditional findings have different denominators',()=>{
 assert.equal(value('death'),30)
 assert.equal(value('withLoss'),12)
 assert.equal(value('death','analogy'),20)
 assert.equal(value('death','unknown'),10)
 assert.equal(value('gostContext'),3)
 assert(metric('gostContext').context.every(id=>row(id).relation==='standard'))
 assert.equal(value('rescue'),2)
 assert.equal(value('preventable'),1)
 const loss=field('inc-0016','death')
 assert.equal(row('obs-0106').counterfactual.loss,loss.included)
 assert.equal(loss.value,1)
 assert.equal(field('inc-0016','injury').value,8)
 assert.equal(field('inc-0016','shift').value,null)
})
test('zero is different from unknown, figures in conflicting reports remain visible',()=>{
 assert.equal(d.coverage.length,416)
 assert.equal(field('inc-0015','injury').value,0)
 assert.equal(field('inc-0015','rescue').status,'missing')
 assert.equal(field('inc-0015','rescue').value,null)
 assert.equal(field('inc-0006','evacuation').precision,'about')
 assert.equal(field('inc-0006','evacuation').excluded.length,3)
 assert.equal(row('obs-0157').q.precision,'at-least')
 assert.equal(field('inc-0006','hospital').value,null)
 assert.equal(field('inc-0003','self_exit').value,420)
 assert.deepEqual(field('inc-0003','self_exit').excluded,['obs-0162'])
})
test('attribution is not inferred from contextual references or counts',()=>{
 for(const k of ['personalSaved','personalPreventable']){
  assert.equal(value(k),null)
  assert.equal(metric(k).context.length,1)
 }
 for(const r of ['name','work','standard','rule'])for(const k of ['rescue','preventable','death'])assert.equal(value(k,r),null)
 assert.equal(value('directSignal'),0)
 assert.throws(()=>calculate(db,{...policy,credit:['obs-0148']}))
})
test('cross-event links, duplicate primary figures and unreviewed people records fail',()=>{
 for(const edit of [p=>p['obs-0162'].decision='uncertain',p=>p['obs-0032'].related=['obs-0106'],p=>delete p['obs-0149']]){
  const p=structuredClone(policy);edit(p.people);assert.throws(()=>calculate(db,p))
 }
})
test('explicit intervals retain endpoints, invalid counts and estimates beyond deaths fail',()=>{
 const copy=structuredClone(db),q={unit:'people',precision:'range',min:2,max:5}
 copy['obs-0032'].quantity=q
 const alt=calculate(copy)
 assert.notEqual(alt.version,d.version)
 const field=alt.coverage.find(c=>c.included==='obs-0032')
 assert.deepEqual([field.min,field.max,field.value],[2,5,null])
 for(const min of [-1,0.5,5,7]){copy['obs-0032'].quantity={...q,min};assert.throws(()=>calculate(copy))}
 copy['obs-0032'].quantity=q
 copy['obs-0106'].quantity=q
 assert.throws(()=>calculate(copy))
})
test('complete source paths and identical localized exports from the same snapshot',()=>{
 const o=outputs(d)
 assert.deepEqual(o,outputs(calculate(load())))
 for(const l of languages)assert.equal(o[l+'.tsv'].trimEnd().split('\n').map(line=>line.split('\t').slice(2).join('\t')).join('\n')+'\n',o['summary.tsv'])
 for(const x of d.rows)for(const ref of [...x.support,...x.against]){
  const s=d.sources[ref]
  assert(s.locator&&s.url&&s.sha256.length===64)
 }
 const touched=walk(graph(db),['obs-0148'])
 assert(touched.includes('preview:statistics'))
})
