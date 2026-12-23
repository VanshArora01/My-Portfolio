const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const small = matchMedia('(max-width: 740px)')
const clamp = t => Math.max(0,Math.min(1,t))
const ease = t => { const x=clamp(t); return x*x*(3-2*x) }
const set = (el, name, value) => el.style.setProperty('--'+name,value)

function clock(){
  $('#clock').textContent=new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'})
}
clock();setInterval(clock,15000)

function openDialog(id) {
  const dlg=document.getElementById(id)
  if (dlg instanceof HTMLDialogElement && !dlg.open) dlg.showModal()
}
document.addEventListener('click',e=>{
  const open=e.target.closest('[data-open]')
  if(open) openDialog(open.dataset.open)
  if(e.target.closest('.dismiss')) e.target.closest('dialog').close()
  if(e.target instanceof HTMLDialogElement){
    const b=e.target.getBoundingClientRect()
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) e.target.close()
  }
})
function oldLink(){
  if(location.hash==='#assistant') location.replace('#work')
  if(location.hash==='#resume') location.replace('./public/Vansh_Arora_Resume.pdf')
}
oldLink(); window.addEventListener('hashchange',oldLink)
$('.copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(settings.email);$('#copy-state').textContent='Email copied.'}
  catch{const r=document.createRange();r.selectNodeContents($('.address a'));const selection=window.getSelection();selection.removeAllRanges();selection.addRange(r);$('#copy-state').textContent='Address selected. Copy it to your clipboard.'}
  setTimeout(()=>$('#copy-state').textContent='',2600)
}
$('#email').onsubmit=async e=>{
  e.preventDefault()
  const form=e.target, button=form.querySelector('button'), status=form.querySelector('[role="status"]')
  if(button.disabled) return
  const fields=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]))
  if(Object.values(fields).some(v=>!v)){status.textContent='Please fill in all the fields.';return}
  status.textContent='Sending…';button.disabled=true
  try{
    const response=await fetch(settings.contact,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
      body:JSON.stringify({access_key:settings.formKey,...fields,subject:'Portfolio message from '+fields.name}),signal:AbortSignal.timeout(12000)})
    if(!response.ok||!(await response.json()).success) throw Error('Delivery failed')
    status.textContent='Message sent. Thanks for getting in touch!';form.reset()
  }catch{status.innerHTML='Delivery unconfirmed. <a href="mailto:'+settings.email+'">Email me directly ↗</a>'}
  finally{button.disabled=false}
}
