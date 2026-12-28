import {test} from 'node:test'
import assert from 'node:assert/strict'
import {load,all,summaries,mediaLang,languages} from '../tools/model.mjs'
import {ui} from '../i18n/ui.mjs'

const db=load()
const terminology={
 en:['monoethanolamine','diethylamine','triethylamine','light blue','closest prior art'],
 ja:['モノエタノールアミン','ジエチルアミン','トリエチルアミン','水色','最も近い先行例'],
 de:['Monoethanolamin','Diethylamin','Triethylamin','hellblau','nächstliegenden Stand der Technik'],
 es:['monoetanolamina','dietilamina','trietilamina','azul claro','antecedente más próximo']
}
const markers=body=>body.match(/\[@f-\d+\]|\{\{value:f-\d+\}\}/g)
test('translations keep fact references and inserted dates in the original order',()=>{
 for(const lang of Object.keys(terminology)){
  for(const b of all(db,'b').filter(x=>x.lang===lang)){
   assert.deepEqual(markers(b.body),markers(db[b.original].body),b.key)
  }
 }
})
test('the identity paragraph keeps the examination reference from 593140 to 276492 in every language',()=>{
 assert(db['f-0039'].support.includes('s-0002#e-05'))
 const examination={ru:/экспертиз/,en:/examination/,de:/Prüfung/,es:/examen/,ja:/審査/}
 for(const lang of languages){
  const block=db[lang+':b-0003']
  const paragraph=block.body.split('\n\n').find(p=>p.includes('[@f-0039]'))
  assert(paragraph,block.key)
  assert.match(paragraph,/\b593140\b.*\b276492\b/u,block.key)
  assert.match(paragraph,examination[lang],block.key)
 }
})
test('biographical name, amines, colour and prior art stay distinct across languages',()=>{
 for(const [l,[mea,dea,tea,colour,prior]] of Object.entries(terminology)){
  const body=id=>db[l+':b-'+id].body
  assert(body('0001').includes(ui(l).name),l)
  assert(body('0003').includes(mea),l)
  const certificate=body('0101')
  for(const word of [dea,tea,colour,prior])assert(certificate.includes(word),l+' '+word)
  assert(certificate.indexOf('276492')>=0 && certificate.indexOf('276492')<certificate.indexOf('133267'),l)
  assert(summaries['s-0002'][l].includes(dea),l)
  assert(summaries['s-0003'][l].includes('593140'),l)
  assert.notEqual(ui(l).contributors,ui(l).lead)
 }
})
test('all editions quote the spelling of the four surnames in FPL-8, entry Bc',()=>{
 const records=all(db,'a').filter(a=>mediaLang(a)&&a.source.split('#')[0]==='s-0011')
 assert.equal(records.length,4)
 for(const m of records){
  assert(m.body.includes('Krikunov, N. I., T. V. Kozhukhova, E. K. Bovkun, and M. I. Bukovskii'),m.id)
 }
})
