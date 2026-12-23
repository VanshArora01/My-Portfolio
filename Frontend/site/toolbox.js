// Each sleeve links the technology to a project that uses it.
const toolsUsed=[
  ['React','Interface',0,'#deff5b','In DevOS, the session view brings my last commit, open tasks and notes back onto one screen.',
    [0,60,120].map(r=>`<ellipse cx="12" cy="12" rx="11" ry="4.3" transform="rotate(${r} 12 12)"/>`).join('')+'<circle cx="12" cy="12" r="1.6" fill="currentColor"/>'],
  ['TypeScript','Language',0,'#b8eaff','I use types to keep the structure of tasks and saved sessions consistent across the DevOS dashboard.',
    '<rect x="2" y="2" width="20" height="20" rx="2"/><path d="M5 10h7m-3.5 0v9m10-8c-2-3-7 0-4 3l3 1c3 2-1 6-4 3"/>'],
  ['Node.js','Backend',1,'#70ffd5','After checkout, Node.js coordinates payment verification, report generation and email delivery.',
    '<path d="M12 1 22 6.5v11L12 23 2 17.5v-11ZM6 16q3 2 3-1V8m9 2c0-3-6-3-6 0s6 1 6 4-6 3-6 0"/>'],
  ['Python','Language',3,'#e1f980','The prediction service in EcoExchange uses Python to turn industrial inputs into energy and emissions forecasts.',
    '<path d="M10 5h.1M5 14H3Q1 8 4 8h9M7 8V4Q7 1 12 1t5 3v5q0 3-3 3h-4q-3 0-3 3v5q0 3 5 3t5-3v-4m-6 0h9q3 0 1-6h-2m-5 9h.1"/>'],
  ['FastAPI','API',3,'#c4f9ff','I used FastAPI to expose the model to the web app. The prediction code can change independently of the dashboard.',
    '<circle cx="12" cy="12" r="10"/><path fill="currentColor" d="M14 4 7 13h5l-2 7 7-10h-5Z"/>'],
  ['MongoDB','Database',0,'#99efa6','DevOS stores tasks and session notes in MongoDB so I can come back to the same project context.',
    '<path d="M12 1C4 10 5 15 12 21c7-5 8-12 0-20Z" fill="currentColor"/><path d="M12 23V10" stroke="#46503c"/>'],
  ['Socket.IO','Realtime',2,'#fff8ed','When a dispatcher publishes an alert, Socket.IO pushes the update to every connected browser.',
    '<circle cx="12" cy="12" r="10"/><path d="M7 13 17 5l-4 6h4L7 19l4-6Z" fill="currentColor"/>'],
  ['Git','Version control',0,'#ffa78f','DevOS pairs recent Git changes with my unfinished tasks. A commit tells me what changed, and the note tells me why.',
    '<path d="M12 1 23 12 12 23 1 12ZM8 5l9 9m-5-5v9"/><circle cx="12" cy="9" r="1.5"/><circle cx="17" cy="14" r="1.5"/><circle cx="12" cy="17" r="1.5"/>'],
  ['Groq','Applied AI',0,'#b6fba7','I use Groq to answer questions about a coding session using saved notes and recent GitHub activity.',
    '<circle cx="11" cy="10" r="7"/><path d="M18 10v5q0 7-8 7H7m4-12h7"/>'],
  ['Razorpay','Payments',1,'#a0ceff','KhudKoJano checks the payment on the server before it starts generating the customer’s report.',
    '<path fill="currentColor" d="m9 8 11-6-7 20H8l6-15-6 4Zm-2 6 4-2-4 10H4Z"/>'],
  ['Puppeteer','Automation',1,'#8ff5d3','I use Puppeteer to render the personalized report template as a PDF that the customer receives by email.',
    '<path d="M4 3h16M7 3v5m10-5v5M4 8h16v11H4Zm4 14h8M8 12v2m8-2v2m-6 2h4"/>'],
  ['Cloudinary','Storage',1,'#caebff','The report pipeline keeps a backup of the generated PDF in Cloudinary alongside the emailed copy.',
    '<path d="M7 18a5 5 0 0 1-1-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8M9 14l3-3 3 3m-3-3v10"/>']
]

// Original sleeve prints, drawn at 360 units. No images or WebGL context per record.
function printSleeve(i){
  const repeat=(count,make)=>Array.from({length:count},(_,n)=>make(n)).join('')
  const prints=[
    ()=>repeat(38,n=>`<ellipse rx="155" ry="62" transform="rotate(${n*4.74})"/>`),
    ()=>repeat(19,n=>`<rect x="-105" y="-105" width="210" height="210" transform="rotate(${n*5}) scale(${1.27-.046*n})"/>`),
    ()=>repeat(20,n=>`<path d="M0-160 139-80V80L0 160 -139 80V-80Z" transform="rotate(${n*4}) scale(${1-n*.042})"/>`),
    ()=>repeat(26,n=>`<path d="M-230 ${n*10-128} C -100 -245 65 205 220 ${-152+n*12}"/>`),
    ()=>repeat(48,n=>`<path d="M0-10 42-173 73-168Z" fill="currentColor" stroke="none" transform="rotate(${n*7.5})"/>`),
    ()=>repeat(21,n=>`<ellipse cy="-64" rx="${99-n*4}" ry="111" transform="rotate(${n*8-80})"/>`),
    ()=>repeat(16,n=>`<circle cx="${n*3-19}" r="${168-n*9}"/>`),
    ()=>repeat(22,n=>`<path d="M-202 ${n*11-148}h98l120 86h202" transform="rotate(-35)"/>`),
    ()=>repeat(23,n=>`<circle cx="${n*6-64}" cy="${Math.sin(n/4)*36}" r="${120-n*2}"/>`),
    ()=>repeat(24,n=>`<path d="M-190 ${n*10-176}l145 24 -12 48 240 40" transform="rotate(-14)"/>`),
    ()=>repeat(12,n=>`<rect x="-89" y="-162" width="178" height="324" rx="64" transform="rotate(${n*15})"/>`),
    ()=>repeat(29,n=>`<ellipse cy="${n*9-126}" rx="${63+91*Math.sin(n*Math.PI/28)}" ry="45" transform="rotate(-27)"/>`)
  ]
  return prints[i]()
}
function sleeve([name,category,,tone,,mark],i){
  const serial=String(i+1).padStart(2,'0')
  const ink=['#17211b','#0b2b50','#1d271b','#152933','#191b18','#222620','#292623','#462333','#11322e','#242222','#1a2522','#112544'][i]
  return `<button class="record" style="--paper-ink:${ink};--paper-tone:${tone}" aria-label="${name}">
    <span class="disc" aria-hidden="true"><span></span></span>
    <svg class="sleeve" viewBox="0 0 360 360" aria-hidden="true">
      <text x="17" y="23" font-size="10" letter-spacing="1.4">VA RECORDS</text>
      <path stroke="currentColor" d="M102 19H265"/>
      <text x="344" y="23" text-anchor="end" font-size="10">VOL. ${serial}</text>
      <text x="13" y="84" class="cover-title" font-size="${Math.min(76,620/name.length)}">${name}</text>
      <svg x="15" y="99" width="330" height="218" viewBox="-165 -109 330 218" overflow="hidden">
        <rect x="-165" y="-109" width="330" height="218" fill="currentColor"/>
        <g stroke="currentColor" stroke-width="${i%3===0?1.8:2.7}" fill="none" class="print-ink">${printSleeve(i)}</g>
        <circle r="47" fill="currentColor" stroke="var(--paper-tone)" stroke-width="2"/>
        <g transform="translate(-27 -27) scale(2.25)" class="print-ink" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" fill="none">${mark}</g>
      </svg>
      <text x="16" y="343" font-size="12" letter-spacing="1">${category.toUpperCase()}</text>
      <g transform="translate(266 328)" stroke="currentColor">${Array.from({length:26},(_,n)=>`<path d="M${n*3} 0v18" stroke-width="${n%3===1?2.5:1}"/>`).join('')}</g>
    </svg>
  </button>`
}
function mountTools(){
  const room=$('.tool-room'),shelf=$('.collection'),count=toolsUsed.length
  shelf.innerHTML=toolsUsed.map(sleeve).join('')
  const covers=$$('.record')
  const wrap=n=>(n%count+count)%count
  const distance=(i,p)=>wrap(i-p+count/2)-count/2
  let position=0,target=0,selected=-1,drag=null,moved=false,frame=0,last=0
  function label(i){
    if(i===selected)return
    selected=i
    const [name,type,project,tint,story]=toolsUsed[i]
    set(room,'tint',tint)
    covers.forEach((b,n)=>{
      b.setAttribute('aria-pressed',n===i)
      b.tabIndex=n===i?0:-1
    })
    $('.tool-number').textContent=String(i+1).padStart(2,'0')+' / '+count
    $('.discipline').textContent=type
    $('#tech-name').textContent=name
    $('.used').textContent=story
    $('.tool-link').textContent=projects[project].name+' ↗'
    $('.tool-link').dataset.project=project
  }
  function layout(){
    label(wrap(Math.round(position)))
    covers.forEach((b,i)=>{
      const d=distance(i,position),a=Math.abs(d)
      b.hidden=a>3.75
      if(b.hidden)return
      const side=Math.sign(d), bend=Math.min(1,a)
      const x=(.52*d+.46*side*bend)-.17*(1-bend)
      const y=.115*a+.025*a*a
      const angle=-side*bend*44
      b.style.transform=`translate3d(${100*x}%,${100*y}%,0) perspective(950px) rotateY(${angle}deg) rotateZ(${d*5-2*(1-bend)}deg) scale(${1-.14*bend-.047*a})`
      b.style.opacity=Math.min(1,Math.max(0,3.75-a))
      b.style.zIndex=100-Math.round(a*20)
      set(b,'light',1-.35*bend-.065*a)
      set(b,'reveal',Math.max(0,1-a*1.8))
    })
  }
  function tick(now){
    frame=0
    const delta=Math.min(48,Math.max(1,now-last))
    last=now
    position+=(target-position)*(1-Math.exp(-delta/104))
    if(Math.abs(target-position)<.002||reduceMotion.matches)position=target
    layout()
    if(position!==target)frame=requestAnimationFrame(tick)
  }
  function seek(n,focus=false){
    target=Math.round(n)
    if(reduceMotion.matches||focus){
      position=target
      layout()
      if(focus)covers[selected].focus({preventScroll:true})
    }else if(!frame)frame=requestAnimationFrame(tick)
  }
  covers.forEach((b,i)=>b.onclick=e=>{
    if(e.detail && moved)return
    if(i===selected)$('.tool-link').click()
    else seek(position+distance(i,position))
  })
  $('.tool-prev').onclick=()=>seek(target-1)
  $('.tool-next').onclick=()=>seek(target+1)
  room.onkeydown=e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
    e.preventDefault()
    seek(target+(e.key==='ArrowLeft'?-1:1),shelf.contains(e.target))
  }
  shelf.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    moved=false
    drag={x:e.clientX,y:e.clientY,last:e.clientX,time:e.timeStamp,speed:0,from:position,width:Math.max(106,covers[selected].offsetWidth*.76)}
  }
  shelf.onpointermove=e=>{
    if(!drag||!e.isPrimary)return
    const dx=e.clientX-drag.x
    if(!moved){
      if(Math.abs(dx)<6||Math.abs(dx)<Math.abs(e.clientY-drag.y))return
      moved=true
      shelf.setPointerCapture(e.pointerId)
      cancelAnimationFrame(frame)
      frame=0
      shelf.classList.add('dragging')
    }
    drag.speed=(drag.last-e.clientX)/Math.max(10,e.timeStamp-drag.time)/drag.width
    drag.time=e.timeStamp
    drag.last=e.clientX
    position=drag.from-dx/drag.width
    layout()
  }
  shelf.onpointerup=shelf.onpointercancel=shelf.onlostpointercapture=e=>{
    if(!drag)return
    if(moved){
      const momentum=e.timeStamp-drag.time<75&&!reduceMotion.matches?drag.speed*138:0
      seek(position+Math.max(-1.5,Math.min(1.5,momentum)))
    }
    drag=null
    shelf.classList.remove('dragging')
  }
  shelf.onpointerleave=()=>{if(!moved)drag=null}
  layout()
}
mountTools()
