import {test} from 'node:test'
import assert from 'node:assert/strict'
import {load,languages} from '../tools/model.mjs'
import {jointWorks,peoplePage} from '../site/people.mjs'
import {ui} from '../i18n/ui.mjs'

const db=load()
const link=(id,label)=>'<a href="'+id+'">'+label+'</a>'
const page=(l,p='people')=>peoplePage({
 db,l,p,t:ui(l),esc:v=>v,link,sourceLink:link,
 workLink:(w,text=w.title)=>link('works/'+w.slug,text),
 section:(id,title,body)=>'<section id="'+id+'">'+title+body+'</section>'
})

test('Joint works count each colleague once per document, including the separate VSN lead',()=>{
 const rows=jointWorks(db)
 const people=rows.flatMap(r=>r.ids)
 assert.equal(rows.length,6)
 assert.equal(new Set(people).size,11)
 assert.equal(people.length,17)
 assert(!people.includes('p-0001'))
 assert.equal(people.filter(id=>id==='p-0002').length,3)
 assert.equal(people.filter(id=>id==='p-0003').length,4)
 const groups=rows.flatMap(r=>r.groups)
 assert.equal(groups.filter(g=>g.role!=='lead').flatMap(g=>g.ids).length,16)
 assert.deepEqual(groups.filter(g=>g.role==='lead').map(g=>g.f.id),['f-0031'])
 assert.deepEqual(rows.find(r=>r.w.slug==='vsn').groups.map(g=>[g.role,g.ids]),[
  ['contributors',['p-0009']],['lead',['p-0003']]
 ])
 assert.deepEqual(rows.filter(r=>r.ids.includes('p-0002')&&r.ids.includes('p-0003')).map(r=>r.w.slug),['su593140'])
 assert.deepEqual(rows.filter(r=>r.ids.includes('p-0005')).map(r=>r.w.slug),['su276492'])
 assert.deepEqual(rows.filter(r=>r.ids.includes('p-0008')).map(r=>r.w.slug),['btp1971'])
})

test('Unconfirmed credits, secondary citations and duplicate mentions cannot increase the totals',()=>{
 const edited=structuredClone(db)
 edited['f-0031'].status='draft'
 edited['w-0001'].facts.push('f-0037')
 edited['w-0002'].facts.push('f-0010')
 const rows=jointWorks(edited)
 assert.equal(rows.flatMap(r=>r.ids).length,16)
 assert(!rows.flatMap(r=>r.groups).some(g=>g.role==='lead'||g.f.id==='f-0037'))
})

test('Every language links each work, the colleagues and the evidence for their roles',()=>{
 for(const l of languages){
  const table=page(l).main.split('</table>')[0]
  assert.deepEqual(table.split('<caption>')[1].split('</caption>')[0].match(/\d+/g),['6','11','17'])
  assert.equal(table.match(/<th scope="row">/g).length,6)
  assert.equal(table.match(/href="people\/p-/g).length,17)
  assert(!/undefined|f-0037|s-0011|ИНТАБ/.test(table))
  for(const {w,groups} of jointWorks(db)){
   const row=table.split('href="works/'+w.slug+'"')[1].split('</tr>')[0]
   for(const {f,role,ids} of groups){
    assert(row.includes(link(f.support[0],ui(l)[role])))
    for(const id of ids)assert(row.includes('href="people/'+id+'"'))
   }
  }
  for(const [id,other,n] of [['p-0002','p-0003',3],['p-0003','p-0002',4]]){
   const {main,aside}=page(l,'people/'+id)
   assert(main.includes('('+n+')'))
   const linkToColleague=aside.split('href="people/'+other+'"')[1].split('</li>')[0]
   assert(linkToColleague.includes('href="works/su593140"'))
  }
 }
})
