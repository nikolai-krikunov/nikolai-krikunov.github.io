import {test} from 'node:test'
import assert from 'node:assert/strict'
import {load,languages,all} from '../tools/model.mjs'
import {ui} from '../i18n/ui.mjs'
import {peopleIds,peoplePage,roster,personForms} from '../site/people.mjs'

const db=load()
const link=(id,label)=>'<a href="'+id+'">'+label+'</a>'
const page=(l,p)=>peoplePage({
 db,l,p,t:ui(l),esc:s=>s,link,sourceLink:link,
 workLink:w=>link('works/'+w.slug,w.title),
 section:(id,title,body)=>'<section id="'+id+'">'+title+body+'</section>'
})

test('each contributor has a listed page and searchable, sourced names in each language',()=>{
 const ids=peopleIds(db)
 assert.deepEqual(ids,all(db,'p').filter(p=>p.id!=='p-0001').map(p=>p.id))
 for(const l of languages){
  const index=page(l,'people')
  const rows=roster(db,l)
  assert.deepEqual(rows.map(x=>x.id).sort(),ids)
  for(const {id,label,words} of rows){
   const route='people/'+id,person=page(l,route)
   assert.equal(person.title,db[id].name)
   assert.equal(person.title,label)
   assert(index.main.includes('href="'+route+'"'))
   assert(!/undefined|\[object Object\]/.test(person.main))
   assert(person.aside.includes('href="biography"'))
   for(const alias of db[id].aliases){
    assert(words.includes(alias.text))
    assert(person.main.includes(alias.text))
    assert(person.main.includes('href="'+alias.source+'"'))
   }
  }
 }
})

test('project lead, development credits, publication years and later references stay distinct',()=>{
 for(const l of languages){
  const t=ui(l),read=id=>page(l,'people/'+id).main
  assert(read('p-0003').includes(t.lead+' · <bdi lang="ru">М. И. Буковский'))
  assert(read('p-0009').includes(t.contributors+' · <bdi lang="ru">М. И. Колесник'))
  assert(!read('p-0009').includes('Михаил Иосифович'))
  assert(read('p-0010').includes('datetime="1976"'))
  assert(read('p-0010').includes('s-0007#e-01">1999'))
  assert(!read('p-0010').includes('ВНИИТБХП'))
  assert(read('p-0007').includes('id="context"'))
  assert(read('p-0007').includes('s-0012#e-01'))
  assert(read('p-0008').includes('s-0011#e-01'))
  assert(!read('p-0008').includes('datetime="1976"'))
 }
})

test('readers can find co-authors across scripts without changing the names attested in the sources',()=>{
 for(const l of languages){
  const directory=page(l,'people').main
  for(const {id,words} of roster(db,l)){
   const person=db[id],forms=personForms(person,l),body=page(l,'people/'+id).main
   assert(forms.length,id)
   assert(directory.includes(forms[0]),id+' · '+l)
   for(const text of forms){
    assert(body.includes(text),text)
    assert(words.includes(text),text)
    if(!person.aliases.some(a=>a.text===text)){
     assert(body.split('id="search-names"')[1]?.includes(text),text)
    }
   }
   if(person.name.includes('.')){
    for(const form of forms)assert.match(form,/^(?:[A-Z]\. [A-Z]\. |[A-Z]・[A-Z]・)/)
   }
  }
 }
 const german=page('de','people/p-0003').main
 const attested=german.split('id="names"')[1].split('id="search-names"')[0]
 assert(attested.includes('M. I. Bukovskii'))
 assert(!attested.includes('Bukowski'))
 for(const lang of languages){
  const bukovsky=roster(db,lang).find(p=>p.id==='p-0003')
  for(const query of ['Michail Bukowski','Bukowski M. I.','M. I. Bukowskij','Mikhail Bukovsky','M. I. Bukovskii','Mijaíl Bukovski','ミハイル・ブコフスキー'])assert(bukovsky.words.includes(query))
 }
})

test('short editorial names match the reviewed biography and translated GOST notes',()=>{
 for(const [lang,note] of Object.entries({en:'a-7111',de:'a-7211',es:'a-7311',ja:'a-7411'})){
  for(const id of ['p-0002','p-0003','p-0004'])assert(db[lang+':b-0006'].body.includes(personForms(db[id],lang)[0]),id+' '+lang)
  for(const id of ['p-0003','p-0010','p-0011','p-0012']){
   const initial=personForms(db[id],lang)[id==='p-0003'?1:0]
   assert(db[note].body.includes(initial),initial)
  }
 }
})
