const projects = [
  {
    name:'DevOS', type:'Developer tools', color:'#e2ff59', icon:'terminal',
    intro:'Pick up a coding session with your last commit, open tasks and notes in one place.',
    story:'I built DevOS because I kept wasting the first part of a coding session reconstructing the last one. The dashboard brings GitHub activity and saved notes together. The assistant can pull relevant context when I ask what to work on next.',
    tech:'React · TypeScript · Node.js · MongoDB · Groq',
    demo:'https://dev-os-1.onrender.com/', source:'https://github.com/VanshArora01/Dev-OS'
  },
  {
    name:'KhudKoJano', type:'Client project', color:'#a4ffeb', icon:'sun',
    intro:'A checkout that turns a customer’s birth details into a personalized astrology report, delivered by email.',
    story:'I connected the intake form to Razorpay and made payment verification the trigger for generating the report. The backend formats the model output into a PDF, emails the customer and saves a backup to Cloudinary. The owner no longer has to assemble each report by hand.',
    tech:'React · Node.js · MongoDB · Razorpay · Puppeteer · Cloudinary',
    demo:'https://khudkojano.onrender.com/'
  },
  {
    name:'Response HQ', type:'Hackathon · 1st place', color:'#d9f3ff', icon:'alarm',
    intro:'A dispatcher sends one alert. Everyone connected to the disaster portal sees it immediately.',
    story:'Our team won first place at the 2025 Desh Bhagat University Hackathon. We separated the admin and user interfaces, used JWT for authentication and delivered alerts through Socket.IO. An open browser can receive a new alert without repeatedly refreshing the page.',
    tech:'React · Node.js · Express · MongoDB · Socket.IO · JWT'
  },
  {
    name:'EcoExchange AI', type:'Machine learning', color:'#c1ff85', icon:'leaf',
    intro:'Compare forecasts for industrial emissions and electricity use from the same set of inputs.',
    story:'We connected a React dashboard to a separate Python inference service for this hackathon project. The Node application handles the user workflow, while the FastAPI service turns industrial inputs into model predictions. That split lets the model change independently of the interface.',
    tech:'Python · FastAPI · scikit-learn · React · Node.js',demo:'https://ecoex.onrender.com/'
  },
  {
    name:'ClimX',type:'Climate data',color:'#abdfff',icon:'cloud',
    intro:'A site planning tool that brings weather history and local disaster risks into construction decisions.',
    story:'Our hackathon team used the site location to bring together geographic and weather data. The interface flags environmental hazards and suggests design considerations for a team to investigate before building.',
    tech:'React · Node.js · Weather APIs · Geospatial indexing',demo:'https://climx.onrender.com/'
  },
  {
    name:'Anay',type:'Voice assistant',color:'#a2f7e3',icon:'voice',
    intro:'An assistant that switches between text and speech while keeping the same conversation.',
    story:'We explored how voice could shorten the path from a question to an action. The browser captures speech, the Node service connects to a language model, and WebSockets carry messages between the client and the server.',
    tech:'React · Node.js · WebSockets · Web Speech API · Groq',demo:'https://anay-6p54.onrender.com/'
  },
  {
    name:'KR Heat Treatment',type:'Client website',color:'#edfaff',icon:'gear',
    intro:'A website for an industrial heat-treatment company, organized around the processes customers ask about.',
    story:'I turned technical service information into a mobile-friendly catalogue. Each process has a place in the navigation, with contact details close at hand for prospective customers. I deployed the frontend on Vercel.',
    tech:'React · Tailwind CSS · Framer Motion · Vercel',demo:'https://kr-heat-treatment.vercel.app/'
  },
  {
    name:'EduGenius',type:'Education',color:'#deff5b',icon:'book',
    intro:'An early full-stack build exploring how students and teachers could use AI to plan lessons and practice.',
    story:'I built this as a Google Hackathon entry. The project brought teacher–student communication and personalized learning paths together. It was my first experience connecting a full web interface to a backend for an education product.',
    tech:'MongoDB · Express · React · Node.js · AI APIs',demo:'https://sahilkhurana01.github.io/EduGenius-AI-Powered-Learning-Platfrom/'
  },
  {
    name:'Rangla Punjab',type:'Community website',color:'#a4ffe1',icon:'heart',
    intro:'A photo-led website documenting the Rangla Punjab Society’s community initiatives and contributions.',
    story:'The society needed a way to show supporters what happened on the ground. I organized project stories and photo galleries around its initiatives so visitors can see where contributions go.',
    tech:'React · Tailwind CSS · Framer Motion',demo:'https://rangla-punjab-society-front.onrender.com/'
  }
]

// Printed motifs in the project index.
const icons = {
  terminal:'<path d="m-60-31 42 31-42 31M-4 32h67"/>',
  sun:'<circle r="29" fill="currentColor"/>' + Array.from({length:12},(_,i)=>`<path d="M0-43V-57" transform="rotate(${i*30})"/>`).join(''),
  alarm:'<path d="M-49 24q14-10 14-38a35 35 0 0 1 70 0q0 28 14 38Z M-14 41q14 19 28 0M-48-48q-15 12-14 29M48-48q15 12 14 29"/>',
  leaf:'<path d="M-44 32Q-83-36 49-48 60 67-37 39m-18 17 79-79M-8 10v-26M-23 24H9"/>',
  cloud:'<path d="M-39 26a26 26 0 0 1-1-52 36 36 0 0 1 70 3 25 25 0 1 1 4 49ZM-25 43l-6 10m31-10-6 10m31-10-6 10"/>',
  voice:'<path d="M-64-15v30m21-48v66m21-82v98M0-26v52m22-64v76m21-54v32m21-24V8"/>',
  gear:'<path d="m0-55 47 27v56L0 55l-47-27v-56Z"/><circle r="20"/>',
  book:'<path d="M0-27q-22-21-59-18v80q39-5 59 15 20-20 59-15v-80q-37-3-59 18v77"/>',
  heart:'<path d="M0-24C-43-89-119-23 0 50 119-23 43-89 0-24Z" fill="currentColor"/>'
}

// The catalog stays in its original order. Only these projects have scenes.
const features = [
  {id:'work', project:0, title:'Dev<span>OS</span>', action:'Restore session', visual:laptop},
  {id:'response', project:2, title:'Response <br>HQ<sup>✳</sup>', action:'Simulate alert', visual:radio}
]

function laptop(){
  const bars=Array.from({length:96},(_,i)=>`<i style="--beat:${i%24};opacity:${.12+Math.abs(Math.sin(i*i+2)*Math.cos(i*.25))}"></i>`).join('')
  return `<div class="laptop">
    <div class="lid">
      <div class="display">
        <div class="statusbar"><span>◉ &nbsp; DevOS &nbsp; / &nbsp; workspace</span><span>⌘ K &nbsp; &nbsp; VA</span></div>
        <div class="terminal">
          <div class="dockside">⌂<br>⌥<br>◫<br>⟳<br>⚙</div>
          <div class="pane">
            <small>● &nbsp; SAMPLE SESSION &nbsp; / &nbsp; 01</small>
            <strong class="session-title">Welcome back, Vansh.</strong>
            <div class="snapshot"><span>⑂ &nbsp; dev-os / main</span><span>3 files changed</span></div>
            <div class="commits">${bars}</div>
            <div class="last-task"><b>Last commit</b> &nbsp; Save editor state</div>
          </div>
        </div>
      </div>
    </div>
    <div class="base"><div class="keys">${Array.from({length:60},()=>'<i></i>').join('')}</div><div class="pad"></div></div>
  </div><div class="shortcut">⌘</div>`
}

function radio(){
  return `<div class="waves"><i></i><i></i><i></i></div>
    <div class="radio">
      <div class="antenna"></div><div class="knob"></div>
      <div class="brand">⚡ RESP / HQ <i></i></div>
      <div class="speaker"></div>
      <div class="lcd">
        <div>▂▄▆█ &nbsp; CH.01 &nbsp; ▣</div>
        <b>STANDBY</b>
        <small>TEST NETWORK</small>
      </div>
      <div class="push"><i></i></div>
      <div class="bolts">⊕ &nbsp; &nbsp; SOS &nbsp; &nbsp; ⊕</div>
    </div>
    <div class="prize"><small>DBU • 2025</small><b>1st</b><small>HACKATHON</small></div>`
}
// Each exhibit has its own engraved background. The shapes are built once.
function field(i){
  const layers=Array.from({length:23},(_,n)=>{
    if(i===0)return `<path d="M-600 ${310-n*24}H-400L${-280+n*9} ${-50+n*9}H${100+n*6}L400 ${-320+n*18}H640"/>`
    if(i===2)return `<path d="M-570 0h152l35 -30 27 80 29 -147 33 ${195+n*5} 54 -155 37 57H160l39 ${90-n*5} 41 -135 54 110 49 -65H590" transform="translate(0,${n*8-85})"/>`
  })
  return `<svg class="field" viewBox="-420 -420 840 840" fill="none" stroke="currentColor" aria-hidden="true">${layers.join('')}</svg>`
}

function exhibitsMarkup(){
  return features.map(({id,title,action,project:i,visual},n)=>{
    const p=projects[i]
    return `<section id="${id}" class="scene exhibit" aria-label="${p.name}">
      <div class="poster">
        <div class="caption">
          <div class="mono">0${n+1} / 0${features.length} &nbsp; — &nbsp; ${p.type}</div>
          <h2 aria-label="${p.name}">${title}</h2>
          <p>${p.intro}</p>
          <div class="actions">
            <button class="inspect" data-project="${i}">Case study ↗</button>
            ${p.demo?`<a href="${p.demo}" target="_blank" rel="noopener noreferrer">Live site ↗</a>`:''}
          </div>
        </div>
        <button class="model" aria-label="${action}">
          ${field(i)}
          <div class="object" aria-hidden="true">${visual()}</div>
          <span class="prompt">${action}</span>
          <span class="sr output" role="status"></span>
        </button>
      </div>
    </section>`
  }).join('')+`<div class="pager" role="group" aria-label="Project orbit" inert>
    <button class="prev-build" aria-label="Previous scene">←</button>
    <div class="track-line">
      <i aria-hidden="true"></i>
      ${features.map((f,n)=>`<button data-destination="${f.id}" title="${projects[f.project].name}" aria-label="Go to ${projects[f.project].name}">
        <svg aria-hidden="true" viewBox="-82 -82 164 164" stroke="currentColor" fill="none" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">${icons[projects[f.project].icon]}</svg>
      </button>`).join('')}
    </div>
    <button class="next-build" aria-label="Next scene">→</button>
    <a href="#archive">All 9 projects ↗</a>
  </div>`
}

// Show the actual path of a session, a payment, a broadcast or a prediction.
const flows=[
  [['Collect','Read the latest GitHub activity for the selected project.'],['Reconnect','Pair changes with saved notes and unfinished tasks.'],['Resume','Use that context to answer what to work on next.']],
  [['Verify','Collect the birth details and verify the Razorpay payment on the server.'],['Generate','Format the personalized reading as a PDF with Puppeteer.'],['Deliver','Email the report and keep a backup in Cloudinary.']],
  [['Authorize','Use the signed-in role to separate dispatchers from recipients.'],['Broadcast','Publish the dispatcher’s update to connected Socket.IO clients.'],['Receive','Update the alert feed in the browser without waiting for a refresh.']],
  [['Enter','The React dashboard collects industrial inputs.'],['Predict','Node passes those values to a Python model through FastAPI.'],['Compare','Display emissions and electricity forecasts together for comparison.']]
]
function setupExhibits(){
  $('#exhibits').innerHTML=exhibitsMarkup()
  const dev=$('#work .model'), pager=$('#response .model')
  // Only the current exhibit runs. Interacting hands control to the visitor
  // until they leave the scene. Automatic previews are silent to screen readers.
  let current=null, timer=0, manual=false
  function describe(button,label,description){
    button.querySelector('.prompt').textContent=label
    button.setAttribute('aria-label',label)
    if(manual)button.querySelector('.output').textContent=description
  }
  function session(on){
    dev.classList.toggle('restored',on)
    $('.session-title').textContent=on?'Session restored.':'Welcome back, Vansh.'
    $('.last-task').innerHTML=on?'<b>Next task</b> &nbsp; Reopen tabs on login':'<b>Last commit</b> &nbsp; Save editor state'
    $('.snapshot').innerHTML=on?'<span>⑂ &nbsp; feat / restore</span><span>editor.ts &nbsp; +32</span>':'<span>⑂ &nbsp; dev-os / main</span><span>3 files changed</span>'
    describe(dev,on?'Reset session':'Restore session',on?'Restored. Next task, reopen tabs on login.':'Sample session reset.')
  }
  function transmit(on){
    pager.classList.toggle('transmit',on)
    $('.lcd b').textContent=on?'ALERT!':'STANDBY'
    $('.lcd small').textContent=on?'TEST • SENT':'TEST NETWORK'
    describe(pager,on?'Reset simulation':'Simulate alert',on?'Test alert received.':'Back on standby.')
  }
  const demos=new Map([
    ['work',{button:dev,reset:()=>session(false),next:()=>{
      const on=!dev.classList.contains('restored')
      session(on)
      return on?5800:1700
    }}],
    ['response',{button:pager,reset:()=>transmit(false),next:()=>{
      const on=!pager.classList.contains('transmit')
      transmit(on)
      return on?5400:1700
    }}]
  ])
  function schedule(delay){
    clearTimeout(timer)
    if(!current || manual || reduceMotion.matches || document.hidden || $('dialog[open]'))return
    timer=setTimeout(()=>{
      if(!current || manual || reduceMotion.matches || document.hidden || $('dialog[open]'))return
      schedule(current.next())
    },delay)
  }
  for(const demo of demos.values()){
    demo.button.onclick=()=>{
      clearTimeout(timer)
      manual=true
      demo.next()
    }
  }
  function enter(id){
    current=demos.get(id)
    manual=false
    current?.reset?.()
    schedule(350)
  }
  const resume=()=>schedule(2400)
  document.addEventListener('visibilitychange',resume)
  window.addEventListener('motionchange',resume)
  $$('dialog').forEach(dialog=>dialog.addEventListener('close',resume))
  const entries=$('.entries')
  const groups={All:projects.map((_,i)=>i),AI:[0,1,3,5,7],Client:[1,6,8],Hackathon:[2,3,4]}
  function preview(i){
    const p=projects[i], sample=$('.sample')
    sample.style.backgroundColor=p.color
    sample.innerHTML=`<small>VA / 0${i+1} &nbsp; ✳ &nbsp; ${p.type}</small>
      <svg viewBox="-90 -80 180 160" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">${icons[p.icon]}</svg>
      <b>${p.name}</b>`
  }
  function filter(group){
    const ids=groups[group]
    $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===group))
    entries.innerHTML=ids.map(i=>`<button data-project="${i}" style="--tone:${projects[i].color}">
      <small>0${i+1}</small><b>${projects[i].name}</b><span>${projects[i].type}</span><i>↗</i>
    </button>`).join('')
    $$('.entries button').forEach(b=>b.onfocus=b.onpointerenter=()=>preview(+b.dataset.project))
    preview(ids[0])
  }
  $$('.filters button').forEach(b=>b.onclick=()=>filter(b.textContent))
  filter('All')
  document.addEventListener('click',e=>{
    const target=e.target.closest('[data-project]')
    if(!target) return
    const i=+target.dataset.project,p=projects[i]
    const scene=features.findIndex(feature=>feature.project===i)
    set($('#project'),'case',p.color)
    $('.project-body').innerHTML=`<span class="mono">0${i+1} / ${p.type}</span><h2 id="project-name">${p.name}</h2>
      <p>${p.intro}</p><p>${p.story}</p>
      ${flows[i]?`<section class="pipeline" aria-label="How it works">
        <ol>${flows[i].map(([label],step)=>`<li><button data-phase="${step}"><small>0${step+1}</small>${label}</button></li>`).join('')}</ol>
        <p role="status"></p>
      </section>`:''}
      <b>${p.tech}</b><div>
      ${[[p.demo,'Visit site'],[p.source,'Source code']].filter(([url])=>url).map(([url,label])=>`<a class="pill" href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`).join('')}
      ${scene>=0 && target.closest('#archive,#tools') ? `<button class="pill" data-destination="${features[scene].id}">Explore scene →</button>` : ''}
      </div>`
    if(flows[i]){
      const phases=$$('.pipeline button')
      function explain(step){
        phases.forEach((b,n)=>b.setAttribute('aria-pressed',n===step))
        set($('.pipeline'),'phase',step)
        $('.pipeline p').textContent=flows[i][step][1]
      }
      phases.forEach((b,n)=>b.onclick=()=>explain(n))
      explain(0)
    }
    openDialog('project')
    $('#project').scrollTop=0
  })
  return enter
}
