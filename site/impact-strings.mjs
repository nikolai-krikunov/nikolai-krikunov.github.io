import {calculate} from '../tools/statistics.mjs'
import {all} from '../tools/model.mjs'

// Canonical, language-neutral order. Each unique text has one translation.
export function passages(db,d=calculate(db)){
 const rows=new Map()
 function add(key,text){
  if(text && !rows.has(text)) rows.set(text,key)
 }
 for(const item of all(db,'fac').sort((a,b)=>a.id.localeCompare(b.id))){
  add(item.id+'.name',item.name)
  for(const [i,p] of item.places.entries())add(item.id+'.place'+i,p.place)
  add(item.id+'.limit',item.limit)
 }
 for(const [i,o] of d.organizations.entries()){
  add(o.org+'.name',o.name)
  add(o.facility+'.'+o.org+'.role'+i,o.role)
 }
 for(const e of d.events){
  add(e.id+'.name',e.name)
  add(e.id+'.limit',e.limit)
 }
 for(const r of d.rows){
  for(const field of ['scope','statement','limit'])add(r.id+'.'+field,r[field])
  for(const field of ['conditions','assessor'])add(r.id+'.'+field,r.counterfactual?.[field])
 }
 for(const item of all(db,'lit').sort((a,b)=>a.id.localeCompare(b.id))){
  for(const field of ['title','value','limit'])add(item.id+'.'+field,item[field])
 }
 return [...rows].map(([text,key])=>[key,text])
}
