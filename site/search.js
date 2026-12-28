(() => {
 const dialog=document.querySelector('dialog')
 if(!dialog?.showModal)return
 const open=document.querySelector('#open'), input=document.querySelector('#q')
 const {search,none}=JSON.parse(document.querySelector('#records').textContent)
 const fold=s=>s.replaceAll('№',' ').normalize('NFKC').toLowerCase().replace(/ё/g,'е').replace(/ß/g,'ss').replace(/[áéíóúüñäö]/g,x=>x.normalize('NFD')[0])
 const norm=s=>fold(s).replace(/[^\p{L}\p{N}]/gu,'')
 const index=search.map(({exact=[],...row})=>({...row,key:norm([row.label,...exact,row.words].join(' ')),heading:norm(row.label),exact:exact.map(norm)}))
 const list=document.querySelector('#hits')
 const show=()=>{
  const q=norm(input.value)
  const terms=fold(input.value).split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  const matches=(key,term)=>key.includes(term)||key.includes(term.replace(/([aou])e/g,'$1'))
  const entries=index.filter(row=>matches(row.key,q)||(terms.length>1&&terms.every(term=>matches(row.key,term))))
  if(q){
   const score=row=>Number(row.heading===q)*20+Number(row.heading.includes(q))*10+Number(row.key.includes(q))*2+terms.filter(term=>row.heading.includes(term)).length
   // Give identifiers and name variants precedence only for a complete match.
   entries.sort((a,b)=>Number(b.exact.includes(q))-Number(a.exact.includes(q))||score(b)-score(a))
  }
  const links=entries.map(row=>{
   const li=document.createElement('li'),a=document.createElement('a')
   a.href=row.href
   a.textContent=row.label
   li.append(a)
   return li
  })
  list.replaceChildren(...links)
  document.querySelector('#count').textContent=links.length?String(links.length)+' / '+search.length:none
 }
 open.hidden=false
 open.addEventListener('click',()=>{show();dialog.showModal();input.select()})
 input.addEventListener('input',show)
 input.addEventListener('keydown',e=>{if(e.key==='Enter')list.querySelector('a')?.click()})
 dialog.addEventListener('click',e=>{if(e.target===dialog&&e.clientY<dialog.getBoundingClientRect().top)dialog.close()})
 document.addEventListener('keydown',e=>{
  const details=document.querySelector('.switch')
  if(e.key==='Escape'&&details.open){details.open=false;details.querySelector('summary').focus()}
 })
})()
