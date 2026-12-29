import {all,locator} from '../tools/model.mjs'
import assert from 'node:assert/strict'

export const roles={
 publication:'Работа коллектива', citation:'Упоминание в литературе', search:'Патентный поиск',
 method:'Методика или проектирование', parallel:'Технологическая параллель', context:'Для сопоставления'
}

// This editorial reading view is available only through --literature-preview.
export function literaturePreview(db,esc){
 const draft=db['ru:note-0011']
 const rows=all(db,'lit').sort((a,b)=>a.year.localeCompare(b.year)||a.id.localeCompare(b.id))
 assert(rows.length&&draft,'Нужны карточки литературы и русский черновик')
 const summary=draft.body.split(/\n\s*\n/).map(p=>'<p>'+esc(p).replace(/\[@(lit-\d{4})\]/g,(_,id)=>{
  const r=db[id]
  return ' <a href="#'+id+'" aria-label="'+esc(r.year+' · '+r.title)+'">['+(rows.indexOf(r)+1)+']</a>'
 })+'</p>').join('')
 const timeline=rows.map(r=>{
  const refs=r.support.map(ref=>{
   const e=locator(db,ref),s=db[ref.split('#')[0]]
   return '<a href="'+esc(e.url||s.direct||s.url)+'">'+esc(s.identifier+' · '+e.locator)+'</a>'
  })
  const caveat=r.grade==='limited'?' · неполный текст':''
  return '<li id="'+r.id+'"><h3>'+r.year+' · '+esc(r.title)+'</h3><small>'+roles[r.role]+caveat+'</small>'+
   '<p>'+esc(r.value)+'</p><p>'+esc(r.limit)+'</p><p class="note-source">'+refs.join(' · ')+'</p></li>'
 }).join('')
 return {title:draft.title,summary,timeline:'<p>Рабочая хронология. Год относится к публикации или утверждению документа. Зарубежные аналоги сопоставлены по задаче или принципу измерения. Передача технологии не подтверждена.</p><ol class="notes">'+timeline+'</ol>'}
}
