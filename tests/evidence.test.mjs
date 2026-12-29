import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {load,validate,languages,read} from '../tools/model.mjs'
import {graph,walk} from '../tools/graph.mjs'
import {historyFiles} from '../tools/history.mjs'
import {validateResearch,noteFingerprint} from '../tools/evidence.mjs'
import {build} from '../site/render.mjs'
const db=load(), copy=()=>structuredClone(db)
const bad=fn=>{
 const d=copy()
 fn(d)
 assert.throws(()=>validate(d))
}

test('ARIA anchors establish activation but no personal attribution or number of rescues',()=>{
 const app=db['app-0001'],obs=db['obs-0001'],s=db['s-0013']
 assert.equal(db[app.incident].occurred,'2006-11-21')
 assert.equal(s.published,null)
 assert.equal(app.citedWork,null)
 assert.equal(db[app.facility].operator,null)
 assert.equal(obs.quantity,null)
 assert.equal(obs.action,'activation')
 assert.equal(obs.grade,'documented')
 assert.equal(app.relation,'analogy')
 const g=graph(db),deps=walk(g,['s-0013#e-02'])
 for(const k of ['obs-0001','ru:note-0001','docs/index/impact.md'])assert(deps.includes(k))
 assert(!deps.some(k=>k.startsWith('/')||k==='CHANGELOG.md'))
 assert(walk(g,['s-0009#e-03']).includes('tech-0001'))
 assert(!walk(g,[app.facility],false).includes('org-0001'))
 for(const [k,n] of Object.entries(g))for(const dep of n.deps)assert(g[dep],k+' → '+dep)
})
test('the evidence must support the action, work and object being described',()=>{
 bad(d=>{d['obs-0001'].action='rescue'})
 bad(d=>{d['obs-0001'].action='preventable'})
 bad(d=>{d['app-0001'].citedWork='w-0006'})
 bad(d=>{d['app-0001'].relation='name'})
 bad(d=>{Object.assign(d['app-0001'],{citedWork:'w-0006',relation:'rule'})})
 bad(d=>{d['app-0001'].incident=null})
 bad(d=>{d['inc-0001'].facility='org-0001'})
 bad(d=>{d['tech-0001'].basis=['f-0035']})
 bad(d=>{d['obs-0001'].support=['s-0013#e-01']})
 bad(d=>{d['s-0013'].coverage='excerpt'})
 bad(d=>{d['s-0013'].evidence[1].locator=' '})
 bad(d=>{d['obs-0001'].support.push('s-0013#e-02#e-03')})
 bad(d=>{d['app-0001'].limit=''})
 bad(d=>{d['s-0013'].rights='denied'})
 bad(d=>{d['s-0013'].sha256=''})
})
test('disputed readings retain both references, outside public statements',()=>{
 const d=copy(),o=d['obs-0001']
 o.against=['s-0013#e-01']
 assert.throws(()=>validateResearch(d),/расхождение/)
 o.grade='disputed'
 validate(d)
 o.against=[o.support[0]]
 assert.throws(()=>validateResearch(d),/возражение/)
 bad(d=>{d['f-0018'].against=['s-0005#e-03']})
 bad(d=>{d['f-0018'].support.push('s-0013#e-02')})
 bad(d=>{d['rel-0001'].changes[0].sources.push('s-0013#e-02')})
 bad(d=>{d['rel-0001'].changes[0].targets.push('obs-0001')})
})
test('a number needs its own evidence and outcome, defaults and invalid dates fail',()=>{
 bad(d=>{d['obs-0001'].quantity={value:0,unit:'people',precision:'exact'}})
 bad(d=>{delete d['obs-0001'].quantity})
 bad(d=>{d['inc-0001'].occurred='2006-02-29'})
 bad(d=>{d['s-0013'].published='2006-11-21'})
 bad(d=>{d['org-0001'].names[0].from='1989';d['org-0001'].names[0].until='1966'})
 bad(d=>{d['fac-0001'].operator=''})
 bad(d=>{delete d['fac-0001'].support})
 const d=copy(),o=d['obs-0001']
 o.action='evacuation'
 o.quantity={value:2,unit:'people',precision:'about'}
 assert.throws(()=>validateResearch(d))
 // Synthetic data for checking the shape of a future source, never saved.
 d['s-0013'].evidence[1].actions.push('evacuation')
 validateResearch(d)
 o.quantity.value=-1
 assert.throws(()=>validateResearch(d))
})
test('repeat occurrences, origins and edition aliases do not create independent evidence',()=>{
 for(const id of ['s-0013','fac-0001','inc-0001','org-0001','tech-0001','app-0001','obs-0001']){
  const d=copy(),id2=id.split('-')[0]+'-9899'
  d[id2]={...d[id],key:id2,id:id2,file:d[id].file.replace(id,id2)}
  assert.throws(()=>validateResearch(d),/дубликат/)
 }
})
test('review of a research note follows its sources and translation references',()=>{
 const d=copy(),r=d['ru:note-0001']
 r.status='review'
 r.fingerprint=noteFingerprint(d,r)
 validate(d)
 d['s-0013'].edition+=' Revision.'
 assert.throws(()=>validateResearch(d),/пересмотреть/)
 bad(d=>{d['ru:note-0001'].status='approved'})
 bad(d=>{d['ru:note-0001'].body='Нет сноски.'})
 bad(d=>{d['de:note-0001']={...d['ru:note-0001'],lang:'de',key:'de:note-0001',original:'ru:note-0001',body:'Text.[@obs-0001]'}})
})
test('one correction feeds the Markdown, local HTML and search without releasing research drafts',t=>{
 const d=copy(),r=d['rel-0001'].changes.find(x=>x.id==='c-0001')
 const text='Проверка единой записи для всех представлений.'
 r.summary.ru+=' '+text
 const files=historyFiles(d)
 assert(files['CHANGELOG.md'].includes(text)&&files['docs/history/ru.md'].includes(text))
 const g=graph(d)
 assert(walk(g,[r.id]).includes('search:ru'))
 assert(walk(g,[r.id]).includes('/ru/corrections/'))
 fs.mkdirSync('.generated',{recursive:true})
 const dir=fs.mkdtempSync('.generated/impact-check-')
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 build(d,dir)
 for(const lang of languages){
  const page=read(dir+'/'+lang+'/corrections/index.html')
  assert(page.includes(r.summary[lang]))
  assert.equal(page.includes(text),lang==='ru')
  assert.equal(read(dir+'/'+lang+'/biography/index.html').includes(text),lang==='ru')
  assert(!fs.existsSync(dir+'/'+lang+'/sources/s-0013'))
 }
 for(const f of fs.readdirSync(dir,{recursive:true}).filter(f=>/\.(xml|html|json|txt|md)$/.test(f))){
  assert.doesNotMatch(read(dir+'/'+f),/s-0013|obs-0001|ARIA 32596|32596_en|Нарбонн/)
 }
})

test('facility roles have a joint locator and propagate without assigning the operator',()=>{
 const a=db['fac-0004'],b=db['fac-0005']
 assert.deepEqual(a.parties.map(p=>p.organization),b.parties.map(p=>p.organization))
 assert.equal(a.operator,null)
 const downstream=walk(graph(db),['org-0006'])
 for(const id of ['fac-0004','fac-0005','obs-0004','obs-0005','ru:note-0003'])assert(downstream.includes(id))
 assert(!downstream.includes('fac-0006'))
 bad(d=>{d[a.id].parties[0].support=['s-0019#e-01']})
 bad(d=>{d[a.id].parties[0].support=['s-0018#e-02']})
 bad(d=>{d[a.id].parties.push({...a.parties[0]})})
 bad(d=>{d[a.id].parties[0].role=' '})
})
test('two systems on one site, two works in one project and partial copies are distinct',()=>{
 assert.equal(db['obs-0011'].subject,db['obs-0012'].subject)
 assert.equal(db['app-0013'].facility,db['app-0009'].facility)
 assert.notEqual(db['app-0013'].citedWork,db['app-0009'].citedWork)
 for(const k of ['obs-0002','obs-0016'])bad(d=>{d[k].grade='documented'})
})
test('two spills at one site and two language versions of one record remain distinct',()=>{
 assert.equal(db['inc-0001'].facility,db['inc-0007'].facility)
 assert.notEqual(db['inc-0001'].occurred,db['inc-0007'].occurred)
 assert.equal(db['s-0045'].origin_group,db['s-0013'].origin_group)
 assert.equal(db['obs-0025'].grade,'disputed')
 bad(d=>{d['obs-0025'].against=[]})
 bad(d=>{d['app-0014'].relation='rule'})
})
test('movement, shelter, technical intervention, medical exams and lives saved are different claims',()=>{
 for(const [n,action,value] of [[27,'self_exit',3],[32,'self_exit',420],[39,'transfer',92],[51,'evacuation',32000],[67,'evacuation',128],[69,'care',3],[81,'care',13]]){
  const id='obs-'+String(n).padStart(4,'0')
  assert.equal(db[id].action,action)
  assert.equal(db[id].quantity.value,value)
  bad(d=>{d[id].action='rescue'})
 }
 for(const id of ['obs-0022','obs-0059','obs-0079','obs-0098']){
  assert.equal(db[id].quantity,null)
  bad(d=>{d[id].quantity={value:1,unit:'people',precision:'exact'}})
 }
 assert.equal(db['obs-0032'].quantity.precision,'about')
 assert.equal(db['obs-0044'].quantity,null)
 assert.equal(db['obs-0051'].quantity.precision,'about')
 bad(d=>{d['app-0023'].incident=null})
})

test('the CSB estimate needs its own evidence and a loss in the same incident',()=>{
 const estimate=db['obs-0106'],loss=db['obs-0103']
 assert.equal(estimate.action,'preventable')
 assert.equal(estimate.counterfactual.loss,loss.id)
 assert.equal(estimate.quantity.value,1)
 assert.equal(db[estimate.subject].relation,'analogy')
 bad(d=>{delete d[estimate.id].counterfactual})
 bad(d=>{d[estimate.id].counterfactual.conditions=''})
 bad(d=>{d[estimate.id].counterfactual.assessor=''})
 bad(d=>{d[estimate.id].counterfactual.loss='obs-0115'})
 bad(d=>{d[estimate.id].support=loss.support})
 bad(d=>{d[estimate.id].quantity.value=2})
 bad(d=>{d[loss.id].quantity=null})
 bad(d=>{d[estimate.id].action='rescue'})
})
test('one site can have different casualties on successive days',()=>{
 const events=['obs-0138','obs-0140'].map(k=>db[db[k].subject])
 assert.equal(events[0].facility,events[1].facility)
 assert.notEqual(events[0].incident,events[1].incident)
 assert.deepEqual(events.map(a=>db[a.incident].occurred),['2024-07-05','2024-07-06'])
 assert.equal(db['obs-0132'].quantity,null)
 assert.equal(db['obs-0144'].action,'mention')
 assert.equal(db[db['obs-0144'].subject].incident,null)
})
