// Native scrolling controls a continuous path. The keyboard and links can jump to landmarks.
const enterExhibit=setupExhibits()
const stops=[
  ['home','Vansh Arora','Somewhere between a bug and a breakthrough.'],
  ['about','About me','One knight, two threats.'],
  ['work','DevOS','01 / 02   Pick up where you left off.'],
  ['response','Response HQ','02 / 02   From one dispatcher to every screen.'],
  ['archive','Project index','Nine builds, all in one place.'],
  ['nexus','Code Nexus','Currently building Code Nexus.'],
  ['tools','Toolbox','Flip through the records to explore my stack.'],
  ['contact','Contact','Got something in mind?']
]
const lastStop=stops.length-1
const route=$('#route'), scenes=$$('.scene'), stage=$('.stage')
const sceneAt=i=>document.getElementById(stops[i][0])
const nav=$$('nav a'),rail=$('.pager'),markers=$$('.track-line button')
$('.chart').innerHTML=atlas.map()
const pins=$$('.chart g')
const colours=features.map(f=>projects[f.project].color)
const firstFeature=stops.findIndex(([id])=>id===features[0].id)
const lastFeature=firstFeature+features.length-1
$('.prev-build').onclick=()=>go(active-1)
$('.next-build').onclick=()=>go(active+1)
route.innerHTML='<div></div>'.repeat(lastStop)
$('.map-grid').innerHTML=stops.map(([,name],i)=>`<button data-stop="${i}"><small>${String(i+1).padStart(2,'0')}</small> ${name}<span>↗</span></button>`).join('')
$$('.map-grid button').forEach((button,i)=>{
  button.onpointerenter=button.onfocus=()=>pins[i].classList.add('preview')
  button.onpointerleave=button.onblur=()=>pins[i].classList.remove('preview')
})
let stride=route.firstChild.getBoundingClientRect().height
const stepHeight=()=>stride
const limit=n=>Math.max(0,Math.min(n,lastStop))
let active=-1, position=0, target=0, frame=0, priorTime=0, jump=null, jumpGuardUntil=0
function select(i){
  active=i
  if(i===0)$('.cursor').style.opacity=0
  rail.inert=i<firstFeature||i>lastFeature
  if(!rail.inert){
    set(rail,'accent',colours[i-firstFeature])
    markers.forEach((b,n)=>{
      if(n===i-firstFeature)b.setAttribute('aria-current','step')
      else b.removeAttribute('aria-current')
    })
  }
  const current=nav.find(a=>a.hash==='#'+(i>=firstFeature&&i<=lastFeature?'work':stops[i][0]))
  for(const link of nav){
    if(link===current) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  }
  $('#selection').style.transform=`translateX(${current.offsetLeft}px)`
  $('#selection').style.width=current.offsetWidth+'px'
  $('#comment').textContent=stops[i][2]
  $$('.map-grid button').forEach((b,n)=>b.classList.toggle('here',n===i))
  for(const el of scenes)el.inert=el!==sceneAt(i)
  enterExhibit(stops[i][0])
  nexusSculpture(stops[i][0]==='nexus')
  pins.forEach((pin,n)=>pin.classList.toggle('current',n===i))
}
const landmarks=stops.map((_,i)=>sceneAt(i))
function paint(t,fly=0){
  set($('.flight'),'airborne',ease(t/.45))
  const camera=atlas.view(t,fly)
  set(document.documentElement,'handoff',ease((t-.2)/.15)*(1-ease((t-.67)/.23)))
  if(t<1.25){
    // Keep both scenes visible through the handoff, even if scrolling stops midway.
    set(stage,'name-opacity',1-ease((camera.distance-.025)/.15))
    set(stage,'clouds',1-ease((camera.distance-.48)/.49))
  }
  const index=Math.round(camera.distance)
  if(active!==index && (!jump || index===jump.to))select(index)
  cosmos(t,camera)
  guideFlight(t)
  const flying=fly>.18
  landmarks.forEach((el,i)=>{
    if(flying && jump && i!==jump.from && i!==jump.to && Math.abs(i-camera.distance)>1.05){
      if(el.style.visibility!=='hidden'){
        el.style.visibility='hidden'
        el.style.transform='translate3d(175%,0,0)'
      }
      return
    }
    const [x,y]=atlas.project(atlas.points[i],camera,innerWidth,innerHeight)
    const radial=Math.hypot(x/innerWidth,y/innerHeight)
    if(radial>.54+camera.scale*.57){
      if(el.style.visibility!=='hidden'){
        el.style.visibility='hidden'
        el.style.transform='translate3d(175%,0,0)'
      }
      return
    }
    const travel=Math.max(-1,Math.min(1,i-camera.distance))
    el.style.visibility='visible'
    el.style.zIndex=i===index?2:1
    el.style.opacity=1-ease((radial-.44)/.64)
    el.style.transform=`translate3d(${x}px,${y}px,0) rotate(${camera.roll}rad) scale(${camera.scale})`
    set(el,'travel',travel)
    set(el,'rise',1-Math.abs(travel))
  })
  const amount=ease((t-firstFeature+.45)/.4)*ease((lastFeature+.45-t)/.4)*(1-fly)
  rail.style.opacity=amount
  rail.style.visibility=amount===0?'hidden':'visible'
  rail.style.translate='-50% '+(1-amount)*50+'px'
  set(rail,'progress',clamp((t-firstFeature)/(lastFeature-firstFeature)))
  const fraction=t/lastStop
  $('#progress').style.transform='scaleX('+fraction+')'
  $('#percent').textContent=Math.round(100*fraction)+'%'
}
function tick(now){
  frame=0
  const dt=Math.min(36,now-priorTime)
  priorTime=now
  if(reduceMotion.matches){
    jump=null;position=Math.round(target)
  }else if(jump){
    const t=clamp((now-jump.time)/jump.duration)
    if(t<1){
      const origin=jump.fromPos??jump.from
      position=origin+(jump.to-origin)*ease(t)
      paint(position,jump.altitude*Math.sin(t*Math.PI)**2)
      schedule()
      return
    }
    position=jump.to;jump=null
  }else{
    position+=(target-position)*(1-Math.exp(-dt/94))
    if(Math.abs(position-target)<.0003)position=target
  }
  paint(position)
  if(!reduceMotion.matches && target!==position)schedule()
}
function schedule(){if(!frame)frame=requestAnimationFrame(tick)}
function go(n,record=true,instant=false){
  n=limit(n)
  if($('dialog[open]')) $('dialog[open]').close()
  const distance=Math.abs(position-n)
  if(record && location.hash!=='#'+stops[n][0])history.pushState(null,'','#'+stops[n][0])
  jump=(!instant && distance>.01 && !reduceMotion.matches)?
    {from:Math.round(position),to:n,fromPos:position,time:performance.now(),duration:560+Math.sqrt(distance)*165,altitude:clamp((distance-1)/4)*.68}:null
  target=n
  if(jump){
    jumpGuardUntil=performance.now()+220
    if(active!==n)select(n)
  }
  if(instant){position=n;paint(n)}
  window.scrollTo({top:n*stepHeight(),behavior:'instant'})
  schedule()
}
function readHash(){
  const routeName=location.hash==='#lab'?'nexus':location.hash.slice(1)
  if(routeName==='awards'||routeName==='freelance')return 1
  if(routeName==='khudkojano'||routeName==='eco')return stops.findIndex(([id])=>id==='archive')
  const n=stops.findIndex(([id])=>id===(routeName==='origin'?'about':routeName))
  return n<0?0:n
}
history.scrollRestoration='manual'
// Native scroll is the source of truth. A paused gesture holds its exact position.
window.addEventListener('wheel',()=>{jumpGuardUntil=0},{passive:true})
window.addEventListener('scroll',()=>{
  const value=limit(scrollY/stepHeight())
  if(jump){
    if(performance.now()<jumpGuardUntil)return
    if(Math.abs(jump.to-value)>.02)jump=null
  }
  target=Math.abs(value-Math.round(value))<.002?Math.round(value):value
  schedule()
},{passive:true})
function followLocation(instant=false){
  go(readHash(),false,instant)
  if(location.hash==='#awards')openDialog('awards')
}
window.addEventListener('hashchange',()=>followLocation())
window.addEventListener('motionchange',schedule)
window.addEventListener('resize',()=>{
  const size=route.firstChild.getBoundingClientRect().height
  if(stride!==size){
    stride=size
    window.scrollTo({top:target*size,behavior:'instant'})
  }
  select(active);schedule()
})
document.fonts.ready.then(()=>select(active))
document.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented)return
  const item=e.target.closest('a[href^="#"],[data-stop],[data-destination]')
  if(!item)return
  const i=item.dataset.stop!==undefined?+item.dataset.stop:stops.findIndex(([id])=>id===(item.dataset.destination || item.hash.slice(1)))
  if(i<0)return
  e.preventDefault()
  go(i)
})
document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||$('dialog[open]'))return
  const step=['ArrowRight','ArrowDown','PageDown'].includes(e.key)?1:['ArrowLeft','ArrowUp','PageUp'].includes(e.key)?-1:0
  if(step || ['Home','End'].includes(e.key)){
    e.preventDefault()
    if(!e.repeat)go(step?Math.round(target)+step:e.key==='Home'?0:lastStop)
  }
})
let swipe
document.addEventListener('touchstart',e=>{
  swipe=e.touches.length===1&&!e.target.closest('dialog,.collection,#knot')?e.touches[0]:null
},{passive:true})
document.addEventListener('touchend',e=>{
  if(!swipe)return
  const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY
  if(Math.abs(dx)>Math.max(88,innerWidth*.18) && Math.abs(dx)>Math.abs(dy)*2.4)go(active-Math.sign(dx))
  swipe=null
},{passive:true})
document.addEventListener('touchcancel',()=>{swipe=null})
followLocation(true)

const cursor=$('.cursor')
window.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||reduceMotion.matches)return
  const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5
  cursor.style.opacity=active===0||e.target.closest('dialog')?0:1
  cursor.style.scale=e.target.closest('button,a')?'1.25':'1'
  cursor.style.transformOrigin='center'
  cursor.style.translate=`${e.clientX}px ${e.clientY}px`
  if(active===0){
    set(stage,'mx',x*14+'px');set(stage,'my',y*9+'px')
  }else if(active>=firstFeature && active<=lastFeature){
    const obj=sceneAt(active).querySelector('.object')
    set(obj,'tilt',x*12+'deg');set(obj,'pitch',y*-10+'deg')
  }
},{passive:true})
document.documentElement.addEventListener('pointerleave',()=>cursor.style.opacity=0)

// A draggable, two-sided identity card hangs from the top of the frame.
const badge=$('.credential'),holder=$('.pass-holder')
let pull,dragged
badge.onpointerdown=e=>{
  badge.setPointerCapture(e.pointerId)
  pull=e.clientX;dragged=false
  holder.classList.add('held')
}
badge.onpointermove=e=>{
  if(pull==null)return
  const dist=e.clientX-pull
  if(Math.abs(dist)>6)dragged=true
  set(holder,'swing',Math.max(-25,Math.min(25,-dist*.15))+'deg')
}
badge.onpointercancel=badge.onpointerup=()=>{
  pull=null;holder.classList.remove('held');set(holder,'swing','0deg')
}
badge.onclick=e=>{
  if(e.detail && dragged)return
  badge.setAttribute('aria-pressed',badge.getAttribute('aria-pressed')!=='true')
}
