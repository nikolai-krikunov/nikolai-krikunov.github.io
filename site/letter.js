// No network submission or storage. A draft leaves the tab only on a user action.
(()=>{
 const by=id=>document.getElementById(id)
 const form=by('letter')
 if(!form)return
 const status=by('feedback'),fallback=by('fallback')
 const params=new URLSearchParams(location.search)
 const from=params.get('from')||''
 const data=JSON.parse(by('records').textContent).search
 // Pick the label from this page's own index. Do not echo arbitrary URL parameters.
 const item=data.find(x=>x.route===from)
 if(item)by('reference').value=item.label
 const topic=by('topic')
 if(Array.from(topic.options).some(o=>o.value===params.get('topic')))topic.value=params.get('topic')
 form.addEventListener('submit',event=>event.preventDefault())
 form.addEventListener('input',()=>{
  status.textContent=''
  fallback.value=''
  fallback.hidden=true
  by('message').setCustomValidity('')
 })
 const draft=()=>{
  const message=by('message')
  if(!message.value.trim())message.value=''
  if(!form.reportValidity())return ''
  return [document.querySelector('.cap').textContent,...['topic','reference','message','evidence-source','choice'].map(id=>{
   const el=by(id),value=el.selectedOptions?el.selectedOptions[0].textContent:el.value.trim()
   const origin=id==='reference'&&item&&value===item.label?' · '+document.documentElement.lang+'/'+from:''
   return value?el.labels[0].textContent.replace(/ \([^)]*\)$/,'')+'\n'+value+origin:''
  })].filter(Boolean).join('\n\n')
 }
 by('copy').addEventListener('click',async()=>{
  const value=draft()
  if(!value)return
  try{
   await navigator.clipboard.writeText(value)
   status.textContent=status.dataset.copy
  }catch{
   fallback.hidden=false
   fallback.value=value
   fallback.focus()
   fallback.select()
   status.textContent=status.dataset.fallback
  }
 })
 by('save').addEventListener('click',()=>{
  const value=draft()
  if(!value)return
  const link=document.createElement('a')
  link.download='krikunov-'+topic.value+'.txt'
  link.href=URL.createObjectURL(new Blob(['\ufeff',value],{type:'text/plain;charset=utf-8'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  status.textContent=status.dataset.save
 })
 // Decode only when the reader explicitly requests the mailbox or opens a draft.
 const reveal=by('reveal-email')
 const address=()=>atob(reveal.dataset.mailbox).replaceAll(' ','')
 reveal?.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return
  event.preventDefault()
  const link=document.createElement('a')
  link.textContent=address()
  link.href='mailto:'+link.textContent
  reveal.replaceWith(link)
  link.focus()
 })
 by('mail')?.addEventListener('click',()=>{
  const value=draft()
  if(value)location.href='mailto:'+address()+'?subject='+encodeURIComponent(topic.selectedOptions[0].textContent+' · '+document.querySelector('.cap').textContent)+'&body='+encodeURIComponent(value)
 })
 form.hidden=false
 by('manual').hidden=true
})()
