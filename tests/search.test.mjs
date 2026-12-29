import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {runInNewContext} from 'node:vm'
import {siteSources} from '../tools/evidence.mjs'
import {all,languages,load,publicMedia,read} from '../tools/model.mjs'
import {channels} from '../tools/community.mjs'
import {pagesLocation,searchNames} from '../site/indexing.mjs'
import {build} from '../site/render.mjs'

const db=load()
const settings={githubOwner:'example',repository:'science.archive',issues:false,email:'',telegram:''}
const config={settings,...pagesLocation(settings)}
fs.mkdirSync('.generated',{recursive:true})
const root=fs.mkdtempSync('.generated/search-test-')
test.after(()=>fs.rmSync(root,{recursive:true}))
const preview=root+'/preview'
test.before(()=>build(db,preview,config))

test('project paths accept internal dots, never empty or traversing segments',()=>{
 assert.equal(channels(settings).repo,'https://github.com/example/science.archive')
 assert.equal(config.base,'/science.archive/')
 for(const repository of ['.','..','../escape','sub/../route','%2e%2e','sub\\archive','archive?x','archive#sub']){
  assert.throws(()=>channels({...settings,repository}))
  assert.throws(()=>build(db,root+'/bad',{...config,base:'/'+repository+'/'}))
 }
 assert.throws(()=>build(db,root+'/bad',{...config,base:'/project//site/'}))
})

test('language menu opens biographies from the landing page and preserves the current topic',()=>{
 // Synthetic release only in memory, separate from the real archive.
 const fixture=structuredClone(db),release=root+'/release'
 for(const row of all(fixture,'b'))row.status='approved'
 for(const row of publicMedia(fixture,true))row.rights='approved'
 build(fixture,release,{...config,indexable:true})
 for(const dir of [preview,release]){
  for(const [file,topic] of [['index.html','biography'],['404.html','biography'],['de/contact/index.html','contact'],['ja/sources/s-0001/index.html','sources/s-0001']]){
   const html=read(dir+'/'+file)
   const menu=html.match(/<details class="switch">(.+?)<\/details>/)[1]
   const links=[...menu.matchAll(/href="([^"]+)" hreflang="([a-z]+)"/g)]
   assert.deepEqual(links.map(m=>m[2]),languages)
   for(const [,url,lang] of links){
    const expected=config.base+lang+'/'+topic+'/'+(dir===preview?'index.html':'')
    assert.equal(new URL(url,config.origin+config.base+file).pathname,expected)
   }
  }
 }
})

// Run the shipped search code with the page's own serialized records.
function reader(lang){
 const html=read(preview+'/'+lang+'/biography/index.html')
 const textContent=html.match(/id="records">(.+?)<\/script>/)[1]
 const q={addEventListener(event,cb){this[event]=cb}}
 const hits={replaceChildren(...links){this.results=links.map(li=>li.a)}}
 const stub={showModal(){},addEventListener(){}}
 const nodes={'#records':{textContent},'#hits':hits,'#q':q,'#open':stub,'#count':{},dialog:stub}
 const document={querySelector:key=>nodes[key],createElement:()=>({append(a){this.a=a}}),addEventListener(){}}
 runInNewContext(read(preview+'/search.js'),{document})
 return {rows:JSON.parse(textContent).search,find(value){q.value=value;q.input();return hits.results}}
}

test('across languages, exact author names and work identifiers outrank mentions',()=>{
 for(const l of languages){
  const {find}=reader(l)
  const first=(query,route)=>{
   const path=new URL(find(query)[0]?.href,config.origin+'/'+l+'/biography/index.html').pathname
   assert.equal(path,'/'+l+'/'+route+'/index.html',l+' '+query)
  }
  for(const name of searchNames(db,languages))first(name,'biography')
  for(const w of all(db,'w'))first(w.number,'works/'+w.slug)
  for(const query of ['593140','SU 593140 A1','№ 593140','su593140'])first(query,'works/su593140')
  first('№ 276492','works/su276492')
  first('WSN 64-86','works/vsn')
  first('GOST 12.1.007-76','works/gost')
  first('M. I. Bukovskii','people/p-0003')
  first('Krikunow Kontakt','contact')
  first('Krikunow Biografie ergänzen','contribute')
  assert.equal(find('nonexistent-archive-query').length,0)
 }
})

test('each translated source is searchable by its page heading and original title',()=>{
 for(const l of languages){
  const {rows,find}=reader(l)
  for(const s of [...siteSources(db),...all(db,'r')]){
   const row=rows.find(r=>r.route==='sources/'+s.id)
   const page=read(preview+'/'+l+'/'+row.route+'/index.html')
   const encoded=row.label.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
   assert(page.includes('<h1>'+encoded+'</h1>'),l+' '+s.id)
   for(const query of [s.title,row.label])assert(find(query).some(a=>a.href===row.href),l+' '+query)
  }
  if(l==='ru'){
   const gost=rows.filter(r=>['sources/s-0007','sources/s-0008'].includes(r.route))
   assert.equal(gost.length,2)
   for(const r of gost){
    const edition=db[r.route.split('/')[1]]
    assert(r.label.endsWith(' · '+edition.year))
    assert.equal(find(r.label)[0]?.href,r.href)
   }
  }
  if(l==='de')assert.equal(find('Registereintrag SU593140A1')[0]?.href,'../sources/s-0001/index.html')
 }
})
