const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const small = matchMedia('(max-width: 740px)')
const clamp = t => Math.max(0,Math.min(1,t))
const ease = t => { const x=clamp(t); return x*x*(3-2*x) }
const set = (el, name, value) => el.style.setProperty('--'+name,value)

// Generate one small paper grain tile, never a per-frame full-screen filter.
const texture = document.createElement('canvas')
texture.width=texture.height=160
const ctx=texture.getContext('2d'), grain=ctx.createImageData(160,160)
for(let i=0;i<grain.data.length;i+=4){
  grain.data[i]=grain.data[i+1]=grain.data[i+2]=Math.random()*255
  grain.data[i+3]=186
}
ctx.putImageData(grain,0,0)
set(document.documentElement,'noise','url('+texture.toDataURL()+')')

function clock(){
  $('#clock').textContent=new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'})
}
clock();setInterval(clock,15000)

const skills=[
  ['React','I use React for dashboards like DevOS and the two sides of Response HQ.'],
  ['TS','TypeScript keeps task and session data consistent across the DevOS interface.'],
  ['Node','Node.js connects the payment, PDF and email steps in KhudKoJano.'],
  ['Python','I use Python to prepare data, run predictions and build retrieval pipelines.'],
  ['FastAPI','EcoExchange AI runs its machine learning model behind a separate FastAPI endpoint.'],
  ['MongoDB','I use MongoDB to store project sessions, pending tasks and application records.'],
  ['Socket.IO','When an admin publishes an alert, Response HQ updates connected users immediately.'],
  ['RAG','I use embeddings and Qdrant to find relevant passages before asking a model to answer.'],
  ['Git','In DevOS, recent Git changes help reconstruct the previous coding session.'],
  ['Groq','DevOS uses Groq to answer questions about saved sessions and recent Git changes.'],
  ['Razorpay','KhudKoJano verifies payment before preparing a customer’s report.'],
  ['PDF','A server-side template turns each KhudKoJano report into a downloadable PDF.']
]
function chooseSkill(i) {
  $$('.keyboard button').forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
  $('.readout b').textContent='> '+skills[i][0]
  $('.readout span').textContent=skills[i][1]
}
skills.forEach(([name],i)=>{
  const key=document.createElement('button')
  key.innerHTML=`<small>${String(i+1).padStart(2,'0')}</small><b>${name}</b>`
  key.onclick=()=>chooseSkill(i)
  $('.keyboard').append(key)
})
chooseSkill(0)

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
