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

test('the biographical lead gives credit, cites the evidence and leaves technical detail to later sections',()=>{
 const profession={ru:'инженер-изобретатель',en:'engineer and inventor',de:'Ingenieur und Erfinder',es:'ingeniero e inventor',ja:'技術者・発明家'}
 const timing=/4[–〜]5/u
 for(const l of languages){
  const body=n=>db[l+':b-000'+n].body
  const intro=body(1).split('\n\n')
  assert.equal(intro.length,5,l)
  assert(intro[0].includes(profession[l]),l)
  assert.match(intro[1],/12\.1\.007-76.*\[@f-0023\].*\[@f-0029\]/u)
  assert.match(intro[2],/276492.*593140.*\[@f-0039\].*40.*4[–〜]5.*\[@f-0015\]/u)
  assert.match(intro[3],/64-86.*\[@f-0030\].*\[@f-0035\]/u)
  assert.match(intro[4],/1977.*1991.*\[@f-0037\].*\[@f-0036\]/u)
  const rest=[2,3,4,5,6,7,8].map(body).join('\n')
  assert.doesNotMatch(rest,timing)
  assert.match(body(3),/0[.,]25/u)
  assert.match(body(6),/\[@f-0007\]/u)
  assert.match(body(8),/Bc.*334.*335/su)
 }
})
