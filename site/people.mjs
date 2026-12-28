import {all,locator,summaries,unique} from '../tools/model.mjs'
import {personForms} from '../i18n/person-forms.mjs'
export {personForms}

const labels={
 ru:{
  guide:'Латиница рядом с русским именем помогает искать публикации. Точные написания из источников приведены в карточках.',
  searchNames:'Варианты для поиска, предложенные редакцией',
  title:'Соавторы и разработчики',
  index:'Здесь собраны имена людей, которые вместе с Николаем Крикуновым публиковали статьи, создавали изобретения или разрабатывали нормативные документы. Годы относятся к публикации или утверждению работы.',
  records:'Работы с Николаем Крикуновым',
  names:'Как имя записано в источниках',
  short:'В этих документах указаны только фамилия и инициалы.',
  mixed:'Полное имя приведено в реестре. В других документах встречаются инициалы.',
  context:'Другие упоминания', related:'В тех же документах',
  applicant:'Заявитель', byline:'В подписи к статье', institution:'Организация-разработчик',
  boundary:'В отдельных документах совпадают только фамилия и инициалы. Для проверки личности важны также соавторы, тема и учреждение.'
 },
 en:{
  guide:'The transliterations next to the Russian names are search aids. Each person’s page lists the spellings in the sources.',
  searchNames:'Search spellings suggested by the editors',
  title:'Co-authors and contributors',
  index:'These people published articles, developed inventions or drafted standards and guidelines with Nikolai Krikunov. The years refer to publication or approval.',
  records:'Work with Nikolai Krikunov',
  names:'Names in the sources',
  short:'These records give only the surname and initials.',
  mixed:'The register gives the full name. Other records use initials.',
  context:'Other mentions', related:'In the same documents',
  applicant:'Applicant', byline:'Affiliation in the byline', institution:'Drafting institution',
  boundary:'Some sources give only a surname and initials. Co-authors, subject matter and institutional affiliations help distinguish people with similar names.'
 },
 ja:{
  guide:'ロシア語の氏名に添えた表記は検索用です。資料に記載された表記は各人物のページをご覧ください。',
  searchNames:'検索の参考に編集部が作成した表記',
  title:'共著者・共同開発者',
  index:'ニコライ・クリクノフと共に論文を執筆し、発明に携わり、あるいは規格や指針を作成した人々です。年は公表年または承認年を示します。',
  records:'ニコライ・クリクノフとの共同業績',
  names:'資料に記載された氏名',
  short:'これらの資料には姓とイニシャルのみが記載されています。',
  mixed:'登録簿には氏名が省略せずに記載されています。他の資料ではイニシャルが使われています。',
  context:'その他の記載', related:'同じ資料に登場する人物',
  applicant:'出願人', byline:'論文に記載された所属', institution:'作成機関',
  boundary:'姓とイニシャルしか記載されていない資料もあります。同一人物かどうかを判断するには、共著者、研究テーマ、所属機関も手掛かりになります。'
 },
 de:{
  guide:'Die Umschriften neben den kyrillischen Namen helfen bei der Suche. Die Schreibweisen aus den Quellen finden Sie auf den Personenseiten.',
  searchNames:'Von der Redaktion vorgeschlagene Schreibweisen für die Suche',
  title:'Mitautoren und Mitwirkende',
  index:'Diese Personen veröffentlichten gemeinsam mit Nikolai Krikunow Artikel, arbeiteten an Erfindungen mit oder erarbeiteten Normen und Richtlinien. Die Jahreszahlen beziehen sich auf die Veröffentlichung oder Genehmigung.',
  records:'Gemeinsame Arbeiten mit Nikolai Krikunow',
  names:'Namensformen in den Quellen',
  short:'Diese Dokumente nennen nur den Familiennamen und die Initialen.',
  mixed:'Im Register steht der vollständige Name. Andere Quellen verwenden Initialen.',
  context:'Weitere Erwähnungen', related:'In denselben Dokumenten',
  applicant:'Anmelder', byline:'Institutsangabe im Artikel', institution:'Ausarbeitende Einrichtung',
  boundary:'Manche Quellen nennen nur den Familiennamen und die Initialen. Mitautoren, Themen und Institutionen helfen bei der Zuordnung.'
 },
 es:{
  guide:'Las transcripciones junto a los nombres en ruso sirven de ayuda para la búsqueda. Las fichas personales recogen las grafías de las fuentes.',
  searchNames:'Grafías sugeridas por la redacción para la búsqueda',
  title:'Coautores y colaboradores',
  index:'Estas personas publicaron artículos, desarrollaron inventos o redactaron normas y directrices junto con Nikolái Krikunov. Los años corresponden a la publicación o aprobación de cada trabajo.',
  records:'Trabajos con Nikolái Krikunov',
  names:'El nombre en las fuentes',
  short:'Estos documentos solo indican el apellido y las iniciales.',
  mixed:'El registro indica el nombre completo. Otras fuentes emplean iniciales.',
  context:'Otras menciones', related:'En los mismos documentos',
  applicant:'Solicitante', byline:'Afiliación indicada en el artículo', institution:'Institución responsable de la elaboración',
  boundary:'Algunas fuentes solo indican el apellido y las iniciales. Los coautores, el tema y la institución ayudan a identificar a cada persona.'
 }
}

export const peopleLabel=l=>labels[l].title
export const peopleIds=db=>all(db,'p').filter(person=>person.id!=='p-0001').map(person=>person.id)
const surname=name=>name.split(' ').at(-1)

// This describes what a document says about the institution. Employment dates
// and individual posts cannot be inferred from an applicant or a byline.
function affiliation(db,{w,f}){
 const applicant=w.facts.map(id=>db[id]).find(fact=>fact.predicate==='applicant')
 if(applicant)return ['applicant',applicant.value,applicant.support[0]]
 if(w.slug==='vsn')return ['institution',db['f-0032'].value,db['f-0032'].support[0]]
 if(w.slug.startsWith('btp')&&locator(db,f.support[0]).note.includes('ВНИИТБХП'))return ['byline','ВНИИТБХП',f.support[0]]
 return []
}

// A work date is a publication or approval date, not an employment period.
// In the VSN the project lead is credited separately from the two contributors.
function credits(db,person){
 return person.facts.map(id=>db[id])
  .filter(f=>f.work&&f.people.includes(person.id))
  .map(f=>{
   const w=db[f.work],date=db[w.date]
   return {w,f,date,year:date.value.slice(0,4)}
  }).sort((a,b)=>a.date.value.localeCompare(b.date.value))
}

export function roster(db,l){
 return peopleIds(db).map(id=>{
  const person=db[id],names=unique(person.aliases.map(a=>a.text))
  const forms=unique(['en','de','ja','es'].flatMap(k=>personForms(person,k)))
  const reversed=forms.map(name=>name.split(/[ ・]/)).map(parts=>[parts.at(-1),...parts.slice(0,-1)].join(' '))
  const words=unique([...names,...forms,...reversed,...credits(db,person).flatMap(row=>[row.w.number,affiliation(db,row)[1]]),peopleLabel(l)].filter(Boolean))
  return {id,label:person.name,words:words.join(' ')}
 }).sort((a,b)=>surname(a.label).localeCompare(surname(b.label),'ru'))
}

export function peoplePage({db,l,p,link,sourceLink,workLink,section,esc,t}){
 const u=labels[l]
 const personLink=id=>link('people/'+id,db[id].name,'lang="ru"')
 const editorial=(person,compact=false)=>{
  const forms=personForms(person,l)
  // Where a translation coincides with an attested byline, cite the byline once.
  const attested=person.aliases.filter(a=>a.lang==='en').map(a=>a.text)
  const distinct=compact?unique([...forms.slice(0,1),...attested]):forms.filter(text=>!attested.includes(text))
  if(!distinct.length)return ''
  const row=distinct.map(text=>{
   const lang=l==='ru'||attested.includes(text)||personForms(person,'en').includes(text)?'en':l
   return '<bdi lang="'+lang+'">'+esc(text)+'</bdi>'
  }).join(' · ')
  return compact?' · '+row:section('search-names',u.searchNames,'<p>'+row+'</p>')
 }
 const number=({w,year})=>w.slug.startsWith('btp')?w.number:year+' · '+w.number
 if(p==='people'){
  const rows=roster(db,l).map(({id})=>{
   const works=credits(db,db[id]).map(number).join(' / ')
   const form=editorial(db[id],true)
   return '<li>'+personLink(id)+form+'<span lang="ru">'+esc(works)+'</span></li>'
  })
  return {title:u.title,heading:t.archive,desc:u.index,
   main:'<p class="intro">'+esc(u.index)+'</p><p class="detail">'+esc(u.guide)+'</p><ol class="sources">'+rows.join('')+'</ol><p>'+esc(u.boundary)+'</p>'}
 }

 const person=db[p.split('/')[1]]
 const entries=credits(db,person)
 const description=[l==='ru'?'':personForms(person,l)[0],person.name,u.records,entries.map(number).join(' / ')].filter(Boolean).join(' · ')
 const place=ref=>'<span lang="ru">'+sourceLink(ref,db[ref.split('#')[0]].year+' · '+locator(db,ref).locator)+'</span>'
 const byline=entries.map(({w,f,date,year})=>{
  const role=w.slug==='gost'?t.developers:w.slug==='vsn'?(w.authors.includes(f.id)?t.contributors:t.lead):t.author
  const [label,institute,ref]=affiliation(db,{w,f})
  const institution=label?'<span>'+esc(u[label])+' · <bdi lang="ru">'+esc(institute)+'</bdi></span>':''
  const support=unique([f.support[0],ref].filter(Boolean)).map(place).join('')
  return '<li><time datetime="'+esc(year)+'">'+esc(year)+'</time><div>'+workLink(w)
   +'<small>'+sourceLink(date.support[0],t[date.predicate])+' · '+esc(w.number)+'</small>'
   +'<span>'+esc(role)+' · <bdi lang="ru">'+esc(f.value)+'</bdi></span>'
   +institution+support+'</div></li>'
 }).join('')
 let main=section('works',u.records,'<ol class="works">'+byline+'</ol>')
 const spellings=unique(person.aliases.map(a=>a.text)).map(text=>{
  const matches=person.aliases.filter(a=>a.text===text)
  return '<li><bdi lang="'+esc(matches[0].lang)+'">'+esc(text)+'</bdi>'+matches.map(a=>place(a.source)).join('')+'</li>'
 }).join('')
 const note=person.name.includes('.')?u.short:u.mixed
 main+=section('names',u.names,'<p>'+esc(note)+'</p><ol class="sources">'+spellings+'</ol>')+editorial(person)

 // Bibliographies and institutional history provide context, not additional joint works.
 const context=person.facts.map(id=>db[id]).filter(f=>!f.work).flatMap(f=>f.support)
 if(context.length){
  const text=unique(context).map(ref=>{
   const sid=ref.split('#')[0]
   return '<p>'+esc(summaries[sid][l])+'</p><p>'+sourceLink(ref,db[sid].year+' · '+db[sid].title)+'</p>'
  }).join('')
  main+=section('context',u.context,text)
 }
 const others=unique(entries.flatMap(({w})=>w.facts.flatMap(id=>db[id].people)))
  .filter(id=>id!==person.id&&id!=='p-0001')
 const aside='<h2>'+esc(u.related)+'</h2><ul class="rail"><li>'+link('biography',t.name)+'</li>'
  +others.map(id=>'<li>'+personLink(id)+'</li>').join('')+'</ul><p>'+link('people',u.title)+' →</p>'
 return {title:person.name,heading:u.title,main,desc:description,aside}
}
