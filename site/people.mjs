import {all,locator,summaries,unique} from '../tools/model.mjs'
import {personForms} from '../i18n/person-forms.mjs'
export {personForms}

const labels={
 ru:{
  byName:'Указатель имён',document:'Документ',participants:'Участники и роли',
  totals:(works,names,mentions)=>`Работ — ${works} · Коллег — ${names} · Упоминаний — ${mentions}`,
  count:'Каждого коллегу учитываем один раз на работу. Название роли ведёт к источнику, имя — к карточке человека.',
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
  byName:'Index of names',document:'Document',participants:'Contributors and roles',
  totals:(works,names,mentions)=>`${works} works · ${names} colleagues · ${mentions} credits`,
  count:'Each colleague is counted once per work. Roles link to the sources and names to individual profiles.',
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
  byName:'人名索引',document:'資料',participants:'参加者と役割',
  totals:(works,names,mentions)=>`共同業績 ${works}件 · 共同執筆・開発者 ${names}人 · 延べ ${mentions}人`,
  count:'各資料につき同じ人は1回だけ数えています。役割からは出典を、氏名からは人物のページを開けます。',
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
  byName:'Namensverzeichnis',document:'Dokument',participants:'Mitwirkende und Aufgaben',
  totals:(works,names,mentions)=>`${works} Werke · ${names} Mitwirkende · ${mentions} Nennungen`,
  count:'Jede Person zählt einmal je Werk. Die Aufgaben führen zur Quelle, die Namen zur jeweiligen Personenseite.',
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
  byName:'Índice de nombres',document:'Documento',participants:'Participantes y funciones',
  totals:(works,names,mentions)=>`${works} trabajos · ${names} colaboradores · ${mentions} menciones`,
  count:'Cada colaborador se cuenta una sola vez por trabajo. Las funciones enlazan a las fuentes y los nombres a las fichas personales.',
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

// Start with the joint works. A bibliography or a variant spelling on a person
// card is not another work. Keep the VSN project lead in a separate source row.
export function jointWorks(db){
 const works=[]
 for(const w of all(db,'w')){
  const date=db[w.date]
  const rows=unique(w.facts).map(id=>db[id]).filter(f=>f.status==='confirmed'&&f.work===w.id&&
   (w.authors.includes(f.id)||(w.slug==='vsn'&&f.predicate==='role')))
  if(!rows.some(f=>f.people.includes('p-0001')))continue
  const groups=rows.map(f=>{
   const role=w.slug==='gost'?'developers':w.slug==='vsn'?(w.authors.includes(f.id)?'contributors':'lead'):'author'
   return {f,role,ids:f.people.filter(id=>id!=='p-0001')}
  }).filter(g=>g.ids.length)
  if(groups.length)works.push({w,date,year:date.value.slice(0,4),groups,ids:unique(groups.flatMap(g=>g.ids))})
 }
 return works.sort((a,b)=>a.date.value.localeCompare(b.date.value))
}
const credits=(works,id)=>works.flatMap(({groups,...work})=>
 groups.filter(g=>g.ids.includes(id)).map(({f,role})=>({...work,f,role})))

function contributionTable(works,{db,l,sourceLink,workLink,link,esc,t}){
 const u=labels[l],people=works.flatMap(row=>row.ids)
 const totals=u.totals(works.length,unique(people).length,people.length)
 const body=works.map(({w,year,groups})=>{
  const lines=groups.map(({f,role,ids})=>{
   const byline=f.value.split(', ')
   const names=ids.map(id=>{
    const label=l==='ru'?byline[f.people.indexOf(id)]:personForms(db[id],l)[0]
    return link('people/'+id,label)
   })
   return '<div><small>'+sourceLink(f.support[0],t[role])+'</small>'+names.join(l==='ja'?'、':', ')+'</div>'
  })
  const date=w.slug.startsWith('btp')?'':'<time datetime="'+esc(year)+'">'+esc(year)+'</time>'
  return '<tr><th scope="row">'+workLink(w,w.number)+date+'</th><td>'+lines.join('')+'</td></tr>'
 })
 return '<table id="by-work" class="joint-works"><caption>'+esc(totals)+'</caption><thead><tr>'+
  '<th scope="col">'+esc(u.document)+'</th><th scope="col">'+esc(u.participants)+'</th></tr></thead>'+
  '<tbody>'+body.join('')+'</tbody></table><p class="detail">'+esc(u.count)+'</p>'
}

export function roster(db,l){
 const works=jointWorks(db)
 return peopleIds(db).map(id=>{
  const person=db[id],names=unique(person.aliases.map(a=>a.text))
  const forms=unique(['en','de','ja','es'].flatMap(k=>personForms(person,k)))
  const reversed=forms.map(name=>name.split(/[ ・]/)).map(parts=>[parts.at(-1),...parts.slice(0,-1)].join(' '))
  const words=unique([...names,...forms,...reversed,...credits(works,id).flatMap(row=>[row.w.number,affiliation(db,row)[1]]),peopleLabel(l)].filter(Boolean))
  return {id,label:person.name,words:words.join(' ')}
 }).sort((a,b)=>surname(a.label).localeCompare(surname(b.label),'ru'))
}

export function peoplePage(ctx){
 const {db,l,p,link,sourceLink,workLink,section,esc,t}=ctx
 const u=labels[l],works=jointWorks(db)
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
  const rows=roster(db,l).map(({id})=>'<li>'+personLink(id)+editorial(db[id],true)+'</li>')
  return {title:u.title,heading:t.archive,desc:u.index,
   main:'<p class="intro">'+esc(u.index)+'</p>'+contributionTable(works,ctx)+
    '<section id="by-name"><h2>'+esc(u.byName)+'</h2><p class="detail">'+esc(u.guide)+'</p>'+
    '<ol class="sources">'+rows.join('')+'</ol><p>'+esc(u.boundary)+'</p></section>'}
 }

 const person=db[p.split('/')[1]]
 const entries=credits(works,person.id)
 const description=[l==='ru'?'':personForms(person,l)[0],person.name,u.records,entries.map(number).join(' / ')].filter(Boolean).join(' · ')
 const place=ref=>'<span lang="ru">'+sourceLink(ref,db[ref.split('#')[0]].year+' · '+locator(db,ref).locator)+'</span>'
 const byline=entries.map(({w,f,date,year,role})=>{
  const [label,institute,ref]=affiliation(db,{w,f})
  const institution=label?'<span>'+esc(u[label])+' · <bdi lang="ru">'+esc(institute)+'</bdi></span>':''
  const support=unique([f.support[0],ref].filter(Boolean)).map(place).join('')
  return '<li><time datetime="'+esc(year)+'">'+esc(year)+'</time><div>'+workLink(w)
   +'<small>'+sourceLink(date.support[0],t[date.predicate])+' · '+esc(w.number)+'</small>'
   +'<span>'+esc(t[role])+' · <bdi lang="ru">'+esc(f.value)+'</bdi></span>'
   +institution+support+'</div></li>'
 }).join('')
 const shared=works.filter(row=>row.ids.includes(person.id))
 let main=section('works',u.records+' ('+shared.length+')','<ol class="works">'+byline+'</ol>')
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
 const others=unique(shared.flatMap(row=>row.ids)).filter(id=>id!==person.id)
 const aside='<h2>'+esc(u.related)+'</h2><ul class="rail"><li>'+link('biography',t.name)+'</li>'
  +others.map(id=>{
   const common=shared.filter(row=>row.ids.includes(id)).map(({w})=>workLink(w,w.number))
   return '<li><div>'+personLink(id)+'<small class="joint-links">'+common.join(' · ')+'</small></div></li>'
  }).join('')+'</ul><p>'+link('people',u.title)+' →</p>'
 return {title:person.name,heading:u.title,main,desc:description,aside}
}
