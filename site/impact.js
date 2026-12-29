(() => {
 const main=document.querySelector('main')
 const form=main.querySelector('.impact-filter')
 const rows=Array.from(main.querySelectorAll('[data-case]'),el=>[el,JSON.parse(el.dataset.case)])
 const query=new URLSearchParams(location.search)
 const fields=form?Array.from(form.querySelectorAll('select')):[]
 function apply(save){
  const f=Object.fromEntries(fields.map(el=>[el.name,el.value]))
  let visible=0
  for(const [el,r] of rows){
   const paired=r.pairs.some(pair=>{
    const [relation,stage]=pair.split('|')
    return (!f.relation||relation===f.relation)&&(!f.stage||stage===f.stage)
   })
   el.hidden=!(paired&&['year','country','industry'].every(k=>!f[k]||f[k]===r[k]))
   if(!el.hidden)visible++
  }
  const out=form.querySelector('output')
  out.value=visible?form.dataset.found.replace('{n}',visible).replace('{m}',rows.length):form.dataset.empty
  if(save&&location.protocol!=='file:'){
   const url=new URL(location.href)
   for(const {name,value} of fields)value?url.searchParams.set(name,value):url.searchParams.delete(name)
   url.hash=''
   history.replaceState(null,'',url)
  }
 }
 if(form){
  for(const el of fields)if(Array.from(el.options).some(opt=>opt.value===query.get(el.name)))el.value=query.get(el.name)
  form.hidden=false
  apply(false)
  form.addEventListener('change',()=>apply(true))
  form.addEventListener('submit',e=>e.preventDefault())
  form.addEventListener('reset',e=>{
   e.preventDefault()
   for(const el of fields)el.value=''
   apply(true)
  })
  addEventListener('pageshow',()=>apply(false))
 }
 function reveal(){
  const target=document.getElementById(location.hash.slice(1))
  if(!target||!main.contains(target))return
  const hidden=target.closest('[data-case][hidden]')
  if(hidden){
   for(const el of fields)el.value=''
   apply(false)
   if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+location.hash)
  }
  for(let el=target;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true
  target.scrollIntoView({block:'start'})
 }
 addEventListener('hashchange',reveal)
 if(location.hash)reveal()
 document.querySelector('#hits')?.addEventListener('click',e=>{
  if(e.target.closest('a'))document.querySelector('dialog').close()
 })
 let folded=[]
 addEventListener('beforeprint',()=>{
  folded=Array.from(main.querySelectorAll('details:not([open]):not(.mobile-toc)'))
  for(const d of folded)d.open=true
 })
 addEventListener('afterprint',()=>{for(const d of folded)d.open=false;folded=[]})
})()
